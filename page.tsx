import { notFound } from 'next/navigation';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { buildProductJsonLd } from '@/lib/seo';
import { SITE_CONFIG } from '@/lib/config';

export const revalidate = 3600;

export default async function RobotProductPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const supabase = getSupabaseAdmin();

  const { data: product } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .eq('category', 'robot')
    .eq('is_active', true)
    .single();

  if (!product) notFound();

  const { data: offers } = await supabase
    .from('offers')
    .select('id, merchant, price_try, in_stock, warranty_type')
    .eq('product_id', product.id)
    .eq('in_stock', true)
    .order('price_try', { ascending: true });

  const bestOffer = offers?.[0];
  const jsonLd = buildProductJsonLd({
    name: product.name,
    brand: product.brand,
    slug: product.slug,
    category: 'robot',
    rating: Number(product.rating),
    reviewCount: Number(product.review_count || 1),
    lowestPriceTry: bestOffer ? Number(bestOffer.price_try) : undefined,
    inStock: Boolean(bestOffer),
  });

  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: '2rem 1rem', fontFamily: 'Inter, sans-serif' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1>{product.name}</h1>
      <p>
        Puan: {product.rating}/5 · Emiş: {product.suction_pa ?? '—'} Pa · Yükseklik:{' '}
        {product.height_mm ?? '—'} mm · Eşik: {product.threshold_mm ?? '—'} mm
      </p>

      <section>
        <h2>Güncel Satıcı Teklifleri</h2>
        {offers?.length ? (
          <ul>
            {offers.map((o) => (
              <li key={o.id}>
                {o.merchant} — {Number(o.price_try).toLocaleString('tr-TR')} TL ({o.warranty_type}){' '}
                <a href={`/go/${o.id}?src=product_${product.slug}`} rel="sponsored nofollow">
                  Satıcıya Git
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p>Şu an aktif teklif bulunmuyor.</p>
        )}
      </section>

      <p style={{ fontSize: 12, color: '#666', marginTop: 24 }}>{SITE_CONFIG.affiliateDisclosure}</p>
    </main>
  );
}
