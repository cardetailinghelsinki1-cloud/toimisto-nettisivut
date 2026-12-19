/** Northglass-logon partikkelinäytteistys (käytetään tunnelin lopun partikkelilogossa). */

/**
 * Piirtää logon (lasisärö + Northglass-sanamerkki) piilotettuun 2D-canvasiin
 * ja poimii pikseleistä partikkeleiden kotipaikat.
 */
export function sampleLogo(count: number): Float32Array {
  const W = 1000;
  const H = 840;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);

  // Tunnusmerkki (timantti / lasisärö), fasetit eri tiheyksillä
  const cx = W / 2;
  const top = 20;
  const s = 13.5; // 32 px viewBox → ~480 px
  const P = (x: number, y: number) => [cx + (x - 16) * s, top + y * s] as const;
  const poly = (pts: (readonly [number, number])[], alpha: number) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fill();
  };
  poly([P(16, 2), P(27, 16), P(16, 16)], 0.9);
  poly([P(16, 16), P(5, 16), P(16, 30)], 0.38);
  poly([P(16, 2), P(16, 16), P(5, 16)], 0.14);
  poly([P(27, 16), P(16, 30), P(16, 16)], 0.14);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 7;
  ctx.beginPath();
  [P(16, 2), P(27, 16), P(16, 30), P(5, 16)].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.stroke();

  // Sanamerkki sivuston serif-fontilla
  const family =
    getComputedStyle(document.documentElement).getPropertyValue("--font-instrument-serif").trim() || "serif";
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = `236px ${family}`;
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#fff";
  ctx.fillText("Northglass", cx, 780);
  ctx.strokeText("Northglass", cx, 780);

  const data = ctx.getImageData(0, 0, W, H).data;
  const candidates: number[] = [];
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      const a = data[(y * W + x) * 4] / 255;
      if (a > 0.05 && Math.random() < a) candidates.push(x, y);
    }
  }
  const out = new Float32Array(count * 3);
  const n = candidates.length / 2;
  const scale = 7.4 / W;
  for (let i = 0; i < count; i++) {
    const k = Math.floor(Math.random() * n) * 2;
    out[i * 3] = (candidates[k] - W / 2 + (Math.random() - 0.5) * 2) * scale;
    out[i * 3 + 1] = -(candidates[k + 1] - H / 2 + (Math.random() - 0.5) * 2) * scale;
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.16;
  }
  return out;
}
