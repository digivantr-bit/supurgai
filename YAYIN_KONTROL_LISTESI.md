# Canlı Yayın Kontrol Listesi

Bu liste, `supurgai_system_v5.zip` paketini gerçek bir alan adında yayına almak için gereken son adımları özetler.

## 1. Marka & Alan Adı
- [ ] Seçilen isim için `.com`, `.com.tr` ve `.ai` müsaitliğini domain kayıt firmasından doğrulayın.
- [ ] TÜRKPATENT üzerinden marka sınıfı çakışma kontrolünü tamamlayın.
- [ ] `.env` içine `NEXT_PUBLIC_SITE_NAME` ve `NEXT_PUBLIC_SITE_URL` değerlerini girin.

## 2. Sunucu & Veritabanı
- [ ] Supabase projesi açıp `db/schema.sql`, `db/migrations/002_*.sql`, `db/migrations/003_*.sql` ve `db/seed.sql` dosyalarını sırayla çalıştırın.
- [ ] Vercel'e depoyu bağlayın ve `.env.example` içindeki tüm gizli anahtarları (`CRON_SECRET`, Supabase anahtarları, AI API) ekleyin.

## 3. Teknik SEO & Analitik
- [ ] `src/components/JsonLd.tsx` ve `src/components/CookieBanner.tsx` bileşenlerini `src/app/layout.tsx` içine dahil edin.
- [ ] Google Search Console ve Bing Webmaster Tools doğrulamasını yapıp `/sitemap.xml` adresini gönderin.
- [ ] Gizlilik dostu analitik (Plausible / GA4 + çerez onayı) bağlayın.

## 4. Yasal & Gelir Bağlantıları
- [ ] `docs/KVKK_VE_AFFILIATE_METINLERI.md` dosyasını gerçek şirket unvanı, adres ve iletişim bilgileriyle güncelleyin.
- [ ] Affiliate (satış ortaklığı) linklerini ürün tablosuna bağlayın.
- [ ] Sigorta/ek garanti yönlendirmeleri için lisanslı (SEDDK uyumlu) iş ortağı sözleşmesini tamamlayın.
