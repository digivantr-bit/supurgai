"use client";
import { useEffect, useState } from "react";

const STORAGE_KEY = "site_cookie_pref";

export function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) setOpen(true);
    } catch {}
  }, []);

  if (!open) return null;

  const save = (value: "essential" | "all") => {
    try { window.localStorage.setItem(STORAGE_KEY, value); } catch {}
    setOpen(false);
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-[420px] z-50 rounded-lg border border-slate-300 bg-white/95 p-4 shadow-xl">
      <p className="font-mono text-[10px] font-semibold tracking-widest text-[#144235] mb-1">KVKK &amp; ÇEREZ TERCİHİ</p>
      <p className="text-xs text-slate-600 leading-relaxed mb-3">
        Ölçüm fotoğraflarınız cihazınızdan çıkmaz. Analitik ve affiliate bağlantılarını ölçmek için isteğe bağlı çerezleri onaylayabilirsiniz.
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={() => save("essential")} className="flex-1 rounded border border-slate-300 py-1.5 text-xs font-semibold text-slate-800">
          Sadece Zorunlu
        </button>
        <button type="button" onClick={() => save("all")} className="flex-1 rounded bg-[#144235] py-1.5 text-xs font-semibold text-white">
          Tümünü Kabul Et
        </button>
      </div>
    </div>
  );
}
