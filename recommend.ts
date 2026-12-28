export type SpaceType = "home" | "office" | "workshop" | "warehouse";

export interface SpaceRequirement {
  spaceType: SpaceType;
  areaM2: number;
  ceilingHeightM: number;
  minCadrM3h: number;
  hasPets: boolean;
  highThreshold: boolean;
  wantsQuiet: boolean;
}

export function parseTurkishPrompt(input: string): SpaceRequirement {
  const t = input.toLowerCase();
  const areaMatch = t.match(/(\d{2,3})\s*(m2|m²|metrekare)/);
  let spaceType: SpaceType = "home";
  if (/(depo|geniş alan|genis alan|hol)/.test(t)) spaceType = "warehouse";
  else if (/(atölye|atolye|marangoz|talaş|talas|stüdyo|study)/.test(t)) spaceType = "workshop";
  else if (/(ofis|kafe|mekan|mağaza|magaza|toplantı)/.test(t)) spaceType = "office";

  const defaultArea: Record<SpaceType, number> = { home: 85, office: 120, workshop: 160, warehouse: 280 };
  const areaM2 = areaMatch ? Math.min(600, Math.max(15, Number(areaMatch[1]))) : defaultArea[spaceType];
  const ceilingHeightM = spaceType === "warehouse" ? 4.2 : spaceType === "workshop" ? 3.4 : 2.8;
  const ach = spaceType === "workshop" ? 5 : 4;

  return {
    spaceType,
    areaM2,
    ceilingHeightM,
    minCadrM3h: Math.round(areaM2 * ceilingHeightM * ach),
    hasPets: /(kedi|köpek|kopek|tüy|tuy|hayvan)/.test(t),
    highThreshold: /(eşik|esik|halı|hali|3\s*cm|4\s*cm)/.test(t),
    wantsQuiet: /(sessiz|gece|bebek|yatak|toplantı)/.test(t),
  };
}
