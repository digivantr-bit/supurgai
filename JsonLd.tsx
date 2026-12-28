export function JsonLd() {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "SupurgAI";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://supurgai.com.tr";
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: siteName,
        url: siteUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web",
        inLanguage: "tr",
        description: "Ev, ofis, atölye ve depo için cihaz içi alan ölçümü, 4,8 ACH CADR hesabı ve 3 yıllık TCO karşılaştırma platformu."
      },
      {
        "@type": "Organization",
        name: siteName,
        url: siteUrl,
        areaServed: "TR"
      }
    ]
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
