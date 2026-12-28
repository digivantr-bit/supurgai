// Programmatic SEO için Schema.org JSON-LD üreticileri

export function buildProductJsonLd(input: {
  name: string;
  brand: string;
  slug: string;
  category: 'robot' | 'air';
  rating: number;
  reviewCount: number;
  lowestPriceTry?: number;
  inStock?: boolean;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://supurgai.com.tr';
  const basePath = input.category === 'robot' ? 'robot-supurge' : 'hava-temizleyici';

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: input.name,
    brand: { '@type': 'Brand', name: input.brand },
    url: `${siteUrl}/${basePath}/${input.slug}`,
  };

  if (input.reviewCount > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: input.rating,
      reviewCount: input.reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  if (input.lowestPriceTry && input.lowestPriceTry > 0) {
    schema.offers = {
      '@type': 'Offer',
      priceCurrency: 'TRY',
      price: input.lowestPriceTry,
      availability: input.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: `${siteUrl}/${basePath}/${input.slug}`,
    };
  }

  return schema;
}
