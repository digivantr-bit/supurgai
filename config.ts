// Tek noktadan marka / domain yapılandırması.
// İsim seçildiğinde yalnızca .env içindeki NEXT_PUBLIC_SITE_NAME / URL güncellenir.
export const SITE_CONFIG = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || 'SupurgAI',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com.tr').replace(/\/$/, ''),
  tagline: 'Bağımsız Robot Süpürge & Hava Temizleyici Karar Motoru',
  affiliateDisclosure:
    'Bu sayfada yer alan bazı bağlantılar iş ortaklığı (affiliate) bağlantısıdır. Satın alma işleminizde ek bir ücret ödemezsiniz; sıralama skorlarımız sponsorluklardan tamamen bağımsız hesaplanır.',
};
