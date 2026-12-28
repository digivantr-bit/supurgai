# SupurgAI — Uçtan Uca Kurulum ve İşleyiş Rehberi (v4)

## 1. Mimari Özet
- **Ön Yüz (Next.js App Router + Tailwind):** Beyaz zemin + metalik krom / füme / koyu yeşil / bordo donanım dili (`src/app/globals.css`).
- **Veri Katmanı (Supabase / PostgreSQL):** Sıralı migration dosyaları:
  1. `db/schema.sql`
  2. `db/seed.sql`
  3. `db/migrations/002_panels_and_sponsors.sql`
  4. `db/migrations/003_insurance_and_maintenance.sql`
- **API Katmanı:** Ürün & sponsor yönetimi, Vision kalibrasyon hesabı, `/go/[offerId]` affiliate yönlendirme, bakım logları, günlük filtre hatırlatma cron'u, stoksuz Buy-Back talepleri ve SEDDK uyumlu sigorta yönlendirme lead'leri.

## 2. Ortam Değişkenleri (`.env.local`)
- `NEXT_PUBLIC_SITE_NAME` (geçici: `SupurgAI`)
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_API_SECRET` (Yönetim paneli ve API koruması)
- `PARTNER_READ_TOKEN` (Sponsor salt-okunur analitik erişimi)
- `CRON_SECRET` (Günlük filtre hatırlatma görevi)

## 3. Uyumluluk Kuralları
- **KVKK (Fotoğraf İşleme):** Oda fotoğrafları tarayıcıda işlenir; `vision_calibration_sessions` tablosu yalnızca sayısal ölçü (`m²`, `m³`, `CADR`) tutar.
- **SEDDK (Sigorta / Ek Garanti):** Doğrudan poliçe satışı yapılmaz; `insurance_leads` üzerinden lisanslı sigorta partnerine izinli yönlendirme yapılır.
- **Bağımsız AI Puanı:** Sponsorlu yerleşim (`sponsors`) ile teknik uyum puanı (`src/lib/scoring.ts`) ayrı tutulur.

## 4. Günlük İşleyiş
1. `workers/feed_sync.ts` günlük fiyat ve stok güncellemelerini çeker.
2. Kullanıcılar **Vision 4-köşe kalibrasyonu**, **Hızlı Profil** veya **Cümleyle Sor** ile cihaz eşleştirir.
3. `/evim` panelinden filtre değişimi kaydedilir; `/api/cron/filter-reminders` 14 gün kala bildirim listesi üretir.
4. Buy-Back talepleri ve sigorta lead'leri `/admin` kuyruğunda incelenip iş ortaklarına yönlendirilir.
