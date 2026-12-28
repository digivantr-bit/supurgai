import { notFound } from 'next/navigation';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export const revalidate = 3600;

export default async function ComparePage(props: {
  params: Promise<{ pair: string }>;
}) {
  const { pair } = await props.params;
  const parts = pair.split('-vs-');
  if (parts.length !== 2) notFound();

  const [slugA, slugB] = parts;
  const supabase = getSupabaseAdmin();

  const { data: items } = await supabase
    .from('products')
    .select('*')
    .in('slug', [slugA, slugB])
    .eq('is_active', true);

  const a = items?.find((x) => x.slug === slugA);
  const b = items?.find((x) => x.slug === slugB);
  if (!a || !b) notFound();

  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: '2rem 1rem', fontFamily: 'Inter, sans-serif' }}>
      <h1>{a.name} vs {b.name}</h1>
      <table border={1} cellPadding={8} style={{ width: '100%', borderCollapse: 'collapse', marginTop: 16 }}>
        <thead>
          <tr>
            <th>Özellik</th>
            <th>{a.name}</th>
            <th>{b.name}</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Puan</td><td>{a.rating}/5</td><td>{b.rating}/5</td></tr>
          <tr><td>Emiş / CADR</td><td>{a.suction_pa ? `${a.suction_pa} Pa` : `${a.cadr_m3h ?? '—'} m³/sa`}</td><td>{b.suction_pa ? `${b.suction_pa} Pa` : `${b.cadr_m3h ?? '—'} m³/sa`}</td></tr>
          <tr><td>Yükseklik / Alan</td><td>{a.height_mm ? `${a.height_mm} mm` : `${a.room_area_m2 ?? '—'} m²`}</td><td>{b.height_mm ? `${b.height_mm} mm` : `${b.room_area_m2 ?? '—'} m²`}</td></tr>
          <tr><td>Eşik / Gece Sesi</td><td>{a.threshold_mm ? `${a.threshold_mm} mm` : `${a.noise_min_db ?? '—'} dB`}</td><td>{b.threshold_mm ? `${b.threshold_mm} mm` : `${b.noise_min_db ?? '—'} dB`}</td></tr>
        </tbody>
      </table>
    </main>
  );
}
