import { SITE_CONFIG } from '@/lib/config';

export const dynamic = 'force-dynamic';

export default function PartnerPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <p className="text-xs font-semibold tracking-widest text-zinc-500">
        {SITE_CONFIG.name} &bull; MARKA &amp; SPONSOR PANELI (SALT-OKUNUR)
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950">
        Sponsor Performans &amp; Anonim Talep Ozeti
      </h1>
      <p className="mt-2 text-sm text-zinc-600">
        <code>/api/partner/analytics?partner=mova&amp;days=30</code> verisini salt-okunur gosterir.
        Organik AI eslesme skoru bu panelden degistirilemez.
      </p>
      <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-5 text-xs text-zinc-700">
        Vitrin gosterimleri, <code>/go/</code> cikis tiklamalari ve anonim ev profili etiketleri burada raporlanir.
      </div>
    </main>
  );
}
