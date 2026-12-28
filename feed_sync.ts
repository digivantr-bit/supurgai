/**
 * Gece Çalışan Affiliate Feed & Fiyat Takip Worker'ı
 * Çalıştırma: npm run sync:feeds
 *
 * Görevleri:
 * 1. İzinli XML/JSON affiliate feed'ini indirir
 * 2. SKU / üretici model koduyla kanonik product_id eşleştirmesi yapar
 * 3. Fiyat değiştiyse price_history'e yeni satır ekler
 * 4. 90 günlük medyanın %12+ altını "doğrulanmış indirim" olarak işaretler
 * 5. price_alerts eşleşmelerinde Resend üzerinden e-posta alarmı tetikler
 */

import { XMLParser } from 'fast-xml-parser';
import { Resend } from 'resend';
import { getSupabaseAdmin } from '../src/lib/supabaseAdmin';

interface FeedItem {
  externalId: string;
  sku: string;
  merchant: string;
  priceTry: number;
  inStock: boolean;
  affiliateUrl: string;
  warrantyType: 'official' | 'importer' | 'unknown';
}

function normalizeSku(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '-');
}

async function fetchFeedItems(url: string): Promise<FeedItem[]> {
  const res = await fetch(url, { headers: { 'User-Agent': 'SupurgAI-FeedSync/1.0' } });
  if (!res.ok) throw new Error(`Feed fetch failed: ${res.status}`);
  const text = await res.text();

  const parser = new XMLParser({ ignoreAttributes: false });
  const parsed = parser.parse(text);
  const rawList = parsed?.products?.product ?? parsed?.rss?.channel?.item ?? [];
  const items = Array.isArray(rawList) ? rawList : [rawList];

  return items
    .map((it: Record<string, unknown>): FeedItem | null => {
      const externalId = String(it.id ?? it.guid ?? '').trim();
      const sku = normalizeSku(String(it.sku ?? it.mpn ?? ''));
      const priceTry = Number(String(it.price ?? '0').replace(/[^\d.]/g, ''));
      const affiliateUrl = String(it.url ?? it.link ?? '').trim();
      if (!externalId || !sku || priceTry <= 0 || !affiliateUrl) return null;

      return {
        externalId,
        sku,
        merchant: String(it.merchant ?? 'partner_feed'),
        priceTry,
        inStock: String(it.stock ?? 'in_stock').toLowerCase() !== 'out_of_stock',
        affiliateUrl,
        warrantyType: String(it.warranty ?? '').toLowerCase().includes('distrib')
          ? 'official'
          : 'unknown',
      };
    })
    .filter((x): x is FeedItem => x !== null);
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

async function main() {
  const feedUrl = process.env.AFFILIATE_FEED_URL;
  if (!feedUrl) throw new Error('AFFILIATE_FEED_URL is missing');

  const supabase = getSupabaseAdmin();
  const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
  const items = await fetchFeedItems(feedUrl);

  console.log(`[feed_sync] ${items.length} feed kaydı okundu.`);

  for (const item of items) {
    const { data: product } = await supabase
      .from('products')
      .select('id, name, slug')
      .eq('sku', item.sku)
      .single();

    if (!product) continue;

    const { data: prevOffer } = await supabase
      .from('offers')
      .select('id, price_try')
      .eq('merchant', item.merchant)
      .eq('external_id', item.externalId)
      .maybeSingle();

    const { data: savedOffer, error: offerErr } = await supabase
      .from('offers')
      .upsert(
        {
          product_id: product.id,
          merchant: item.merchant,
          external_id: item.externalId,
          price_try: item.priceTry,
          in_stock: item.inStock,
          warranty_type: item.warrantyType,
          raw_affiliate_url: item.affiliateUrl,
          last_checked_at: new Date().toISOString(),
        },
        { onConflict: 'merchant,external_id' }
      )
      .select('id')
      .single();

    if (offerErr || !savedOffer) continue;

    const priceChanged = !prevOffer || Number(prevOffer.price_try) !== item.priceTry;
    if (priceChanged) {
      await supabase.from('price_history').insert({
        offer_id: savedOffer.id,
        product_id: product.id,
        price_try: item.priceTry,
      });

      // Gerçek indirim tespiti (son 90 gün medyanının %12+ altı)
      const since = new Date(Date.now() - 90 * 86400 * 1000).toISOString();
      const { data: history } = await supabase
        .from('price_history')
        .select('price_try')
        .eq('product_id', product.id)
        .gte('recorded_at', since);

      const med = median((history ?? []).map((h) => Number(h.price_try)));
      if (med > 0 && item.priceTry <= med * 0.88) {
        const dropPct = Math.round((1 - item.priceTry / med) * 100);
        await supabase.from('campaigns').insert({
          product_id: product.id,
          merchant: item.merchant,
          title: `${product.name} için %${dropPct} doğrulanmış fiyat düşüşü`,
          discount_pct: dropPct,
          is_verified_drop: true,
          is_sponsored: false,
          expires_at: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
        });
      }

      // Fiyat alarmı eşleşmeleri
      const { data: alerts } = await supabase
        .from('price_alerts')
        .select('id, user_id, target_price_try')
        .eq('product_id', product.id)
        .eq('is_active', true)
        .gte('target_price_try', item.priceTry);

      if (alerts?.length && resend) {
        for (const alert of alerts) {
          const { data: userRes } = await supabase.auth.admin.getUserById(alert.user_id);
          const email = userRes?.user?.email;
          if (!email) continue;

          await resend.emails.send({
            from: process.env.ALERT_FROM_EMAIL || 'alarm@supurgai.com.tr',
            to: email,
            subject: `Fiyat Alarmı: ${product.name} düştü`,
            text: `${product.name} fiyatı ${item.priceTry.toLocaleString('tr-TR')} TL seviyesine indi.`,
          });

          await supabase
            .from('price_alerts')
            .update({ is_active: false, last_notified_at: new Date().toISOString() })
            .eq('id', alert.id);
        }
      }
    }
  }

  console.log('[feed_sync] Tamamlandı.');
}

main().catch((err) => {
  console.error('[feed_sync] Hata:', err);
  process.exit(1);
});
