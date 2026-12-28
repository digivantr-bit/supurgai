// On-device (KVKK zero-retention) floor trapezoid detector using Sobel edges + BFS region growing.
export type QuadPoint = [number, number];
export interface FloorDetectionResult {
  corners: [QuadPoint, QuadPoint, QuadPoint, QuadPoint];
  confidence: number;
  usedFallback: boolean;
}

export function detectFloorPolygon(img: HTMLImageElement, W = 160, H = 120): FloorDetectionResult {
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return { corners: [[100, 540], [700, 540], [565, 265], [235, 265]], confidence: 50, usedFallback: true };
  }

  const iw = img.naturalWidth || W;
  const ih = img.naturalHeight || H;
  const targetAR = W / H;
  const imgAR = iw / ih;
  let sx = 0, sy = 0, sw = iw, sh = ih;
  if (imgAR > targetAR) { sw = ih * targetAR; sx = (iw - sw) / 2; }
  else { sh = iw / targetAR; sy = (ih - sh) / 2; }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
  const data = ctx.getImageData(0, 0, W, H).data;

  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    lum[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  }
  const edge = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const idx = y * W + x;
      const gx = -lum[idx - W - 1] + lum[idx - W + 1] - 2 * lum[idx - 1] + 2 * lum[idx + 1] - lum[idx + W - 1] + lum[idx + W + 1];
      const gy = -lum[idx - W - 1] - 2 * lum[idx - W] - lum[idx - W + 1] + lum[idx + W - 1] + 2 * lum[idx + W] + lum[idx + W + 1];
      edge[idx] = Math.hypot(gx, gy);
    }
  }

  let sr = 0, sg = 0, sb = 0, sc = 0;
  for (let y = Math.floor(H * 0.78); y < Math.floor(H * 0.94); y++) {
    for (let x = Math.floor(W * 0.34); x < Math.floor(W * 0.66); x++) {
      const p = (y * W + x) * 4;
      sr += data[p]; sg += data[p + 1]; sb += data[p + 2]; sc++;
    }
  }
  sr /= sc; sg /= sc; sb /= sc;

  let varSum = 0;
  for (let y = Math.floor(H * 0.78); y < Math.floor(H * 0.94); y++) {
    for (let x = Math.floor(W * 0.34); x < Math.floor(W * 0.66); x++) {
      const p = (y * W + x) * 4;
      varSum += Math.hypot(data[p] - sr, data[p + 1] - sg, data[p + 2] - sb);
    }
  }
  const colorTol = Math.max(36, Math.min(78, (varSum / sc) * 2.4 + 28));
  const visited = new Uint8Array(W * H);
  const mask = new Uint8Array(W * H);
  const queue: number[] = [];
  const seedX = Math.floor(W * 0.5), seedY = Math.floor(H * 0.88);
  for (let dx = -12; dx <= 12; dx += 4) {
    const i = seedY * W + (seedX + dx);
    visited[i] = 1; mask[i] = 1; queue.push(seedX + dx, seedY);
  }

  let head = 0, count = 0;
  while (head < queue.length) {
    const x = queue[head++], y = queue[head++];
    count++;
    for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
      if (nx < 2 || nx >= W - 2 || ny < Math.floor(H * 0.24) || ny >= H - 2) continue;
      const ni = ny * W + nx;
      if (visited[ni]) continue;
      visited[ni] = 1;
      const p = ni * 4;
      const cd = Math.hypot((data[p] - sr) * 0.9, (data[p + 1] - sg), (data[p + 2] - sb) * 0.85);
      if (cd <= colorTol && edge[ni] < 95) {
        mask[ni] = 1;
        queue.push(nx, ny);
      }
    }
  }

  const rows: { y: number; minX: number; maxX: number }[] = [];
  for (let y = Math.floor(H * 0.25); y < H - 3; y++) {
    let minX = W, maxX = -1, rowCnt = 0;
    for (let x = 2; x < W - 2; x++) {
      if (mask[y * W + x]) { rowCnt++; if (x < minX) minX = x; if (x > maxX) maxX = x; }
    }
    if (rowCnt >= W * 0.14) rows.push({ y, minX, maxX });
  }

  if (rows.length < 16) {
    return { corners: [[100, 540], [700, 540], [565, 265], [235, 265]], confidence: 55, usedFallback: true };
  }

  const topRow = rows[Math.floor(rows.length * 0.08)];
  const botRow = rows[Math.min(rows.length - 1, Math.floor(rows.length * 0.92))];
  const sxMap = (x: number) => Math.max(24, Math.min(776, (x / W) * 800));
  const syMap = (y: number) => Math.max(120, Math.min(568, (y / H) * 600));
  let blX = sxMap(botRow.minX), brX = sxMap(botRow.maxX), botY = syMap(botRow.y);
  let tlX = sxMap(topRow.minX), trX = sxMap(topRow.maxX), topY = syMap(topRow.y);

  if (brX - blX < 260) { const cx = (blX + brX) / 2; blX = Math.max(36, cx - 260); brX = Math.min(764, cx + 260); }
  if (trX - tlX > (brX - blX) * 0.95) { const cx = (tlX + trX) / 2, hw = (brX - blX) * 0.4; tlX = Math.max(48, cx - hw); trX = Math.min(752, cx + hw); }
  if (botY - topY < 130) topY = Math.max(150, botY - 220);

  const confidence = Math.min(94, Math.max(68, Math.round(58 + (count / (W * H)) * 75)));
  return { corners: [[blX, botY], [brX, botY], [trX, topY], [tlX, topY]], confidence, usedFallback: false };
}
