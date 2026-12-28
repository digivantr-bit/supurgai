import type { MetadataRoute } from 'next';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { SITE_CONFIG } from '@/lib/config';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = getSupabaseAdmin();
  const { data: products } = await supabase
    .from('products')
    .select('slug, category, updated_at')
    .eq('is_active', true);

  const list = products ?? [];
  const entries: MetadataRoute.Sitemap = [
    { url: SITE_CONFIG.url, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
  ];

  // Tekil ürün sayfaları
  for (const p of list) {
    const folder = p.category === 'robot' ? 'robot-supurge' : 'hava-temizleyici';
    entries.push({
      url: `${SITE_CONFIG.url}/${folder}/${p.slug}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    });
  }

  // Aynı kategori içinde otomatik X vs Y karşılaştırma URL'leri
  for (const cat of ['robot', 'air'] as const) {
    const group = list.filter((p) => p.category === cat);
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        entries.push({
          url: `${SITE_CONFIG.url}/karsilastir/${group[i].slug}-vs-${group[j].slug}`,
          lastModified: new Date(),
          changeFrequency: 'weekly',
          priority: 0.8,
        });
      }
    }
  }

  return entries;
}
