# Tam Altyapı Başlangıç Paketi (v2 — Marka Bağımsız)

Marka adını seçtiğinde yalnızca `.env.local` içindeki `NEXT_PUBLIC_SITE_NAME` ve `NEXT_PUBLIC_SITE_URL` değerlerini değiştirmen tüm siteyi günceller.

## Dahil Olan Modüller
- `db/schema.sql` — PostgreSQL + `pgvector`, RLS ve Data Flywheel (`user_feedback_signals`) tabloları
- `db/seed.sql` — 11 doğrulanmış Türkiye pazarı modeli + buy-back kuralları
- `src/lib/config.ts` — Tek noktadan marka / domain yapılandırması
- `src/lib/scoring.ts` — Sponsorluktan izole bağımsız skor motoru
- `src/lib/seo.ts` — `Product` / `AggregateRating` Schema.org JSON-LD üreticisi
- `src/app/sitemap.ts` — Dinamik ürün + otomatik `X vs Y` SEO site haritası
- `src/app/llms.txt/route.ts` — ChatGPT / Gemini / Perplexity (GEO) için makine okunabilir özet endpoint'i
- `src/app/robot-supurge/[slug]/page.tsx` — SSR/ISR ürün detay şablonu
- `src/app/karsilastir/[pair]/page.tsx` — Dinamik programmatic SEO `X vs Y` şablonu
- `src/app/go/[offerId]/route.ts` — SubID'li, tıklama loglayan, `noindex` affiliate köprüsü
- `src/app/api/analyze-home/route.ts` — KVKK dostu (sıfır saklama) Vision AI endpoint'i
- `src/app/api/alerts/route.ts` — Üyelikli fiyat alarmı kayıt endpoint'i
- `src/app/api/buyback/estimate/route.ts` — Buy-back ön değerleme & partner lead API'si
- `src/app/api/garage/feedback/route.ts` — Satış sonrası öğrenen veri döngüsü (Data Flywheel) API'si
- `workers/feed_sync.ts` — XML/JSON feed ingest, SKU eşleştirme, fiyat geçmişi, gerçek indirim skoru ve e-posta alarmı
- `.github/workflows/daily-feed-sync.yml` — Ücretsiz günlük otomatik fiyat güncelleme cron'u
- `docs/KVKK_VE_AFFILIATE_METINLERI.md` — KVKK, şeffaf affiliate ve sponsorluk metin taslakları
