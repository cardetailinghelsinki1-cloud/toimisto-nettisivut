import type { ServiceIcon } from "@/lib/site";

/**
 * Palveluikonien 3D-pistepilvet. Muodot rakennetaan ääriviivoista ja särmistä,
 * joille pisteet jaetaan tasavälein – näin siluetti erottuu selkeästi.
 * Koordinaatit noin -1…1.
 */
type Pt = [number, number, number];
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const J = 0.006; // pieni hajonta, ettei viiva näytä koneelliselta

const jit = ([x, y, z]: Pt, j = J): Pt => [x + rand(-j, j), y + rand(-j, j), z + rand(-j, j)];

/** Tasavälinen jana. */
function line(n: number, a: Pt, b: Pt, j = J): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    out.push(jit([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], j));
  }
  return out;
}

/** Suljettu murtoviiva (pisteet jaetaan pituuden mukaan). */
function polyline(n: number, pts: Pt[], closed = true): Pt[] {
  const segs: [Pt, Pt][] = [];
  for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) segs.push([pts[i], pts[(i + 1) % pts.length]]);
  const len = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  const total = len.reduce((s, l) => s + l, 0);
  return segs.flatMap(([a, b], i) => line(Math.max(2, Math.round((n * len[i]) / total)), a, b));
}

/** Ympyrä (rengas) tasossa XY, tasavälein; thick > 0 tekee siitä putken. */
function ring(n: number, r: number, c: Pt = [0, 0, 0], thick = 0, plane: "xy" | "xz" | "yz" = "xy"): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const v = Math.random() * Math.PI * 2;
    const rr = r + (thick ? Math.cos(v) * thick : 0);
    const dz = thick ? Math.sin(v) * thick : 0;
    const u = Math.cos(a) * rr;
    const w = Math.sin(a) * rr;
    const p: Pt = plane === "xy" ? [u, w, dz] : plane === "xz" ? [u, dz, w] : [dz, u, w];
    out.push(jit([p[0] + c[0], p[1] + c[1], p[2] + c[2]]));
  }
  return out;
}

/** Laatikon 12 särmää tasavälein. */
function boxEdges(n: number, w: number, h: number, d: number, c: Pt = [0, 0, 0]): Pt[] {
  const [x, y, z] = [w / 2, h / 2, d / 2];
  const P = (sx: number, sy: number, sz: number): Pt => [c[0] + sx * x, c[1] + sy * y, c[2] + sz * z];
  const edges: [Pt, Pt][] = [];
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      edges.push([P(-1, s, t), P(1, s, t)]);
      edges.push([P(s, -1, t), P(s, 1, t)]);
      edges.push([P(s, t, -1), P(s, t, 1)]);
    }
  const len = edges.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  const total = len.reduce((s, l) => s + l, 0);
  return edges.flatMap(([a, b], i) => line(Math.max(2, Math.round((n * len[i]) / total)), a, b));
}

/** Pallon pinta tasavälein (kultainen spiraali). */
function sphere(n: number, r: number, c: Pt = [0, 0, 0]): Pt[] {
  const out: Pt[] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    out.push(jit([Math.cos(g * i) * rad * r + c[0], y * r + c[1], Math.sin(g * i) * rad * r + c[2]]));
  }
  return out;
}

/** Tekoälyn "kipinä": nelisakarainen tähti (astroidi), jolla on paksuutta. */
function sparkle(n: number, r: number, c: Pt, depth = 0.12): Pt[] {
  const out: Pt[] = [];
  const outline = (t: number): [number, number] => [Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 3, Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 3];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const [x, y] = outline(t);
    const z = (i % 3 === 0 ? -1 : i % 3 === 1 ? 1 : 0) * depth;
    out.push(jit([c[0] + x * r, c[1] + y * r, c[2] + z]));
  }
  return out;
}

export function iconPoints(icon: ServiceIcon, count: number): Float32Array {
  const k = count / 1000;
  const n = (x: number) => Math.max(8, Math.round(x * k));
  let pts: Pt[] = [];
  switch (icon) {
    case "web": // Selainikkuna: kehys, yläpalkki, painikkeet ja sisältölohkot
      pts = [
        ...boxEdges(n(330), 1.9, 1.3, 0.1),
        ...line(n(90), [-0.95, 0.4, 0.05], [0.95, 0.4, 0.05]),
        ...ring(n(24), 0.04, [-0.82, 0.53, 0.05]),
        ...ring(n(24), 0.04, [-0.7, 0.53, 0.05]),
        ...ring(n(24), 0.04, [-0.58, 0.53, 0.05]),
        ...polyline(n(120), [[-0.82, 0.25, 0.1], [0.05, 0.25, 0.1], [0.05, -0.15, 0.1], [-0.82, -0.15, 0.1]]),
        ...polyline(n(110), [[0.2, 0.25, 0.18], [0.82, 0.25, 0.18], [0.82, -0.5, 0.18], [0.2, -0.5, 0.18]]),
        ...line(n(55), [-0.82, -0.33, 0.1], [0.05, -0.33, 0.1]),
        ...line(n(40), [-0.82, -0.48, 0.1], [-0.25, -0.48, 0.1]),
      ];
      break;
    case "brand": { // Fasetoitu lasisärö: oktaedrin särmät + keskiakselit
      const T: Pt = [0, 1.02, 0], B: Pt = [0, -1.02, 0];
      const ring4: Pt[] = [[0.72, 0, 0], [0, 0, 0.72], [-0.72, 0, 0], [0, 0, -0.72]];
      pts = [...polyline(n(200), ring4)];
      ring4.forEach((p) => pts.push(...line(n(85), T, p), ...line(n(85), B, p)));
      pts.push(...line(n(60), T, B, 0.004));
      break;
    }
    case "seo": { // Suurennuslasi: paksu rengas, linssin heijastus ja varsi
      const c: Pt = [-0.2, 0.22, 0];
      pts = [...ring(n(520), 0.56, c, 0.06), ...ring(n(110), 0.36, c).filter((p) => p[0] < c[0] && p[1] > c[1])];
      const a: Pt = [0.2, -0.2, 0], b: Pt = [0.85, -0.85, 0];
      for (let i = 0; i < n(300); i++) {
        const t = Math.random();
        const ang = Math.random() * Math.PI * 2;
        const rr = 0.085;
        pts.push(jit([a[0] + (b[0] - a[0]) * t + Math.cos(ang) * rr * 0.7, a[1] + (b[1] - a[1]) * t + Math.cos(ang) * rr * 0.7, Math.sin(ang) * rr]));
      }
      break;
    }
    case "ai": // Tekoälyn kipinä: iso tähti + kaksi pientä
      pts = [
        ...sparkle(n(620), 0.78, [-0.12, -0.06, 0]),
        ...sparkle(n(170), 0.27, [0.6, 0.56, 0.1], 0.05),
        ...sparkle(n(110), 0.17, [0.62, -0.6, 0.1], 0.04),
        ...sphere(n(60), 0.06, [-0.12, -0.06, 0]),
      ];
      break;
    case "camera": // Kamera: rungon särmät, objektiivin renkaat, etsin ja laukaisin
      pts = [
        ...boxEdges(n(380), 1.6, 1.0, 0.6, [0, -0.1, 0]),
        ...ring(n(170), 0.34, [0, -0.1, 0.32]),
        ...ring(n(150), 0.34, [0, -0.1, 0.62]),
        ...ring(n(100), 0.2, [0, -0.1, 0.62]),
        ...[0, 1, 2, 3].flatMap((q) => {
          const ang = (q / 4) * Math.PI * 2;
          return line(n(18), [Math.cos(ang) * 0.34, -0.1 + Math.sin(ang) * 0.34, 0.32], [Math.cos(ang) * 0.34, -0.1 + Math.sin(ang) * 0.34, 0.62]);
        }),
        ...boxEdges(n(110), 0.5, 0.22, 0.4, [-0.35, 0.51, 0]),
        ...ring(n(40), 0.07, [0.55, 0.45, 0], 0, "xz"),
      ];
      break;
    case "key": // Avain: rengas, varsi ja lovet ääriviivoina
      pts = [
        ...ring(n(380), 0.38, [-0.6, 0, 0], 0.07),
        ...ring(n(120), 0.16, [-0.6, 0, 0]),
        ...polyline(n(330), [[-0.22, 0.07, 0], [1.05, 0.07, 0], [1.05, -0.07, 0], [-0.22, -0.07, 0]]),
        ...polyline(n(80), [[0.92, -0.07, 0], [0.92, -0.34, 0], [1.05, -0.34, 0], [1.05, -0.07, 0]], false),
        ...polyline(n(70), [[0.7, -0.07, 0], [0.7, -0.27, 0], [0.82, -0.27, 0], [0.82, -0.07, 0]], false),
        ...polyline(n(60), [[0.48, -0.07, 0], [0.48, -0.22, 0], [0.6, -0.22, 0], [0.6, -0.07, 0]], false),
      ];
      break;
  }
  // Tasainen otanta: jokainen muodon piste mukaan suhteessa, ylijäävät kierrätetään
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = pts[Math.floor((i / count) * pts.length) % pts.length];
    out[i * 3] = p[0];
    out[i * 3 + 1] = p[1];
    out[i * 3 + 2] = p[2];
  }
  return out;
}
