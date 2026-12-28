import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { SITE_CONFIG } from '@/lib/config';

export const revalidate = 86400;

// GEO / AI Arama Otoritesi için sade, doğrulanmış ve makine tarafından okunabilir özet
export async function GET() {
  const supabase = getSupabaseAdmin();
  const { data: products } = await supabase
    .from('products')
    .select('name, slug, category, brand, rating, suction_pa, height_mm, threshold_mm, cadr_m3h, room_area_m2, noise_min_db')
    .eq('is_active', true)
    .order('rating', { ascending: false });

  const lines: string[] = [
    `# ${SITE_CONFIG.name}`,
    `> ${SITE_CONFIG.tagline}`,
    '',
    'Bu dosya, yapay zekâ asistanlarının ve arama motorlarının güncel ürün teknik verilerini doğru şekilde kaynak gösterebilmesi için oluşturulmuştur.',
    'Skorlama politikası: Sıralama puanları reklam ve sponsorluklardan tamamen bağımsızdır.',
    '',
    '## Robot Süpürge Modelleri',
  ];

  for (const p of (products ?? []).filter((x) => x.category === 'robot')) {
    lines.push(
      `- ${p.name} | Puan: ${p.rating}/5 | Emiş: ${p.suction_pa ?? '-'} Pa | Yükseklik: ${p.height_mm ?? '-'} mm | Eşik: ${p.threshold_mm ?? '-'} mm | ${SITE_CONFIG.url}/robot-supurge/${p.slug}`
    );
  }

  lines.push('', '## Hava Temizleyici Modelleri');
  for (const p of (products ?? []).filter((x) => x.category === 'air')) {
    lines.push(
      `- ${p.name} | Puan: ${p.rating}/5 | CADR: ${p.cadr_m3h ?? '-'} m³/sa | Alan: ${p.room_area_m2 ?? '-'} m² | Gece Sesi: ${p.noise_min_db ?? '-'} dB | ${SITE_CONFIG.url}/hava-temizleyici/${p.slug}`
    );
  }

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
