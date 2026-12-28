export type Point2D = [number, number];
// Order: [Bottom-Left, Bottom-Right, Top-Right, Top-Left]
export type FloorQuad = [Point2D, Point2D, Point2D, Point2D];

const dist = (a: Point2D, b: Point2D) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export function bilinearQuadPoint(quad: FloorQuad, u: number, v: number): Point2D {
  const [bl, br, tr, tl] = quad;
  const bx = bl[0] + (br[0] - bl[0]) * u;
  const by = bl[1] + (br[1] - bl[1]) * u;
  const tx = tl[0] + (tr[0] - tl[0]) * u;
  const ty = tl[1] + (tr[1] - tl[1]) * u;
  return [bx + (tx - bx) * v, by + (ty - by) * v];
}

export function estimateDimensionsFromQuad(
  quad: FloorQuad,
  ceilingHeightM = 2.8,
  referenceFrontWidthM?: number
) {
  const frontPx = Math.max(40, dist(quad[0], quad[1]));
  const backPx = Math.max(20, dist(quad[2], quad[3]));
  const avgSidePx = (dist(quad[0], quad[3]) + dist(quad[1], quad[2])) / 2;

  const taper = Math.max(0.28, Math.min(1.0, backPx / frontPx));
  const depthMultiplier = 1.15 / Math.sqrt(taper);

  const widthM = Math.min(20, Math.max(1.6, Number((referenceFrontWidthM ?? frontPx / 113.5).toFixed(1))));
  const lengthM = Math.min(25, Math.max(1.6, Number((widthM * (avgSidePx / frontPx) * depthMultiplier).toFixed(1))));
  const areaM2 = Number((widthM * lengthM).toFixed(1));
  const volumeM3 = Number((areaM2 * ceilingHeightM).toFixed(1));
  const minCadrM3h = Math.round(volumeM3 * 4);

  return { widthM, lengthM, ceilingHeightM, areaM2, volumeM3, minCadrM3h };
}
