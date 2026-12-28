// Bağımsız Skorlama Motoru — Sponsorluk / Reklam tablosundan tamamen izole çalışır.

export interface ScorableProduct {
  category: 'robot' | 'air';
  rating: number;
  feature_tags: string[];
  height_mm?: number | null;
  threshold_mm?: number | null;
  room_area_m2?: number | null;
  noise_min_db?: number | null;
  id?: string;
}

export function computeIndependentMatchScore(
  product: ScorableProduct,
  activeTags: string[],
  roomAreaM2: number
): number {
  let score = 62 + (Number(product.rating || 0) - 4.0) * 18;
  if (activeTags.length === 0) return Math.max(50, Math.min(99, Math.round(score)));

  const matched = activeTags.filter((tag) => product.feature_tags.includes(tag)).length;
  score += (matched / activeTags.length) * 26;

  if (product.category === 'air') {
    if (product.room_area_m2 && product.room_area_m2 >= roomAreaM2) score += 6;
    else if (product.room_area_m2 && product.room_area_m2 < roomAreaM2) score -= 8;
    if (activeTags.includes('quiet') && product.noise_min_db && product.noise_min_db <= 25) score += 7;
  } else {
    if (activeTags.includes('low_sofa') && product.height_mm && product.height_mm <= 85) score += 6;
    if (activeTags.includes('threshold') && product.threshold_mm && product.threshold_mm >= 35) score += 5;
  }

  return Math.max(58, Math.min(99, Math.round(score)));
}
