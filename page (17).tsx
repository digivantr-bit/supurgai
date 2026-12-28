import { SITE_CONFIG } from '@/lib/config';

export const dynamic = 'force-dynamic';

export default function EvimPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <p className="text-xs font-semibold tracking-widest text-zinc-500">
        {SITE_CONFIG.name} &bull; EVIM / GARAJ
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950">
        Kayitli Cihazlar ve Filtre Hatirlaticilari
      </h1>
      <p className="mt-2 text-sm text-zinc-600">
        <code>/api/garage/devices</code> ve <code>/api/alerts</code> uzerinden HEPA/toz torbasi degisim tarihleri,
        fiyat dusus alarmlari ve tahmini buy-back degeri takip edilir.
      </p>
    </main>
  );
}
