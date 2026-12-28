import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ offerId: string }> }
) {
  const { offerId } = await context.params;
  const supabase = getSupabaseAdmin();

  const { data: offer, error } = await supabase
    .from('offers')
    .select('id, product_id, merchant, raw_affiliate_url, affiliate_network')
    .eq('id', offerId)
    .single();

  if (error || !offer?.raw_affiliate_url) {
    return NextResponse.redirect(new URL('/', req.url), 302);
  }

  const sourcePage = req.nextUrl.searchParams.get('src') || 'direct';
  const utmSource = req.nextUrl.searchParams.get('utm_source') || 'supurgai';
  const subId = `tai_${crypto.randomBytes(6).toString('hex')}`;

  // Tıklama kaydı (hata olursa kullanıcı yönlendirmesini engellemez)
  await supabase.from('affiliate_clicks').insert({
    offer_id: offer.id,
    product_id: offer.product_id,
    source_page: sourcePage.slice(0, 120),
    sub_id: subId,
    utm_source: utmSource.slice(0, 60),
    user_agent: (req.headers.get('user-agent') || '').slice(0, 200),
  });

  // Güvenli SubID ekleme
  let targetUrl: URL;
  try {
    targetUrl = new URL(offer.raw_affiliate_url);
    targetUrl.searchParams.set('subid', subId);
  } catch {
    return NextResponse.redirect(new URL('/', req.url), 302);
  }

  const res = NextResponse.redirect(targetUrl.toString(), 302);
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
