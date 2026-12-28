import { SITE_CONFIG } from '@/lib/config';

export const dynamic = 'force-dynamic';

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <p className="text-xs font-semibold tracking-widest text-zinc-500">
        {SITE_CONFIG.name} &bull; OPERASYON PANELI
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950">
        Katalog, 3 Yil TCO ve Sponsor Yonetimi
      </h1>
      <p className="mt-2 text-sm text-zinc-600">
        Bu rota <code>/api/admin/products</code> ve <code>/api/admin/sponsors</code> uc noktalarina baglanir.
        Organik AI skorlama motoru sponsor bayraklarindan bagimsizdir.
      </p>
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
          <h2 className="text-sm font-semibold text-zinc-950">Katalog &amp; Sarf</h2>
          <p className="mt-1 text-xs text-zinc-600">Cihaz fiyati ve 3 yillik HEPA/torba maliyeti guncelleme.</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
          <h2 className="text-sm font-semibold text-zinc-950">Sponsorlu Vitrin</h2>
          <p className="mt-1 text-xs text-zinc-600">Etiketli ana sponsor kampanyalarini yonetme.</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
          <h2 className="text-sm font-semibold text-zinc-950">Buy-Back Kuyrugu</h2>
          <p className="mt-1 text-xs text-zinc-600">Stoksuz geri alim taleplerini yenileme partnerine iletme.</p>
        </div>
      </section>
    </main>
  );
}
