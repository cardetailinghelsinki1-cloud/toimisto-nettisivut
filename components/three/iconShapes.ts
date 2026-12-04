import type { ServiceIcon } from "@/lib/site";

/**
 * Palveluikonien 3D-pistepilvet. Jokainen muoto rakennetaan yksinkertaisista
 * pinnoista (torus, laatikko, sylinteri, pallo), joten mitään malleja ei tarvitse ladata.
 * Koordinaatit noin -1…1.
 */
type Pt = [number, number, number];
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function torus(n: number, R: number, r: number, c: Pt = [0, 0, 0], rotX = 0): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const u = Math.random() * Math.PI * 2;
    const v = Math.random() * Math.PI * 2;
    const x = (R + r * Math.cos(v)) * Math.cos(u);
    let y = (R + r * Math.cos(v)) * Math.sin(u);
    let z = r * Math.sin(v);
    if (rotX) {
      const cy = y * Math.cos(rotX) - z * Math.sin(rotX);
      const cz = y * Math.sin(rotX) + z * Math.cos(rotX);
      y = cy;
      z = cz;
    }
    out.push([x + c[0], y + c[1], z + c[2]]);
  }
  return out;
}

/** Laatikon pinta (tai vain reunat, kun edges = true) */
function box(n: number, w: number, h: number, d: number, c: Pt = [0, 0, 0], edges = false): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    let x = rand(-w / 2, w / 2);
    let y = rand(-h / 2, h / 2);
    let z = rand(-d / 2, d / 2);
    const axis = Math.floor(Math.random() * 3);
    if (edges) {
      // Kiinnitä kaksi koordinaattia reunaan → särmät
      const sx = Math.random() < 0.5 ? -1 : 1;
      const sy = Math.random() < 0.5 ? -1 : 1;
      if (axis === 0) { y = (sx * h) / 2; z = (sy * d) / 2; }
      if (axis === 1) { x = (sx * w) / 2; z = (sy * d) / 2; }
      if (axis === 2) { x = (sx * w) / 2; y = (sy * h) / 2; }
    } else {
      const s = Math.random() < 0.5 ? -1 : 1;
      if (axis === 0) x = (s * w) / 2;
      if (axis === 1) y = (s * h) / 2;
      if (axis === 2) z = (s * d) / 2;
    }
    out.push([x + c[0], y + c[1], z + c[2]]);
  }
  return out;
}

function cylinder(n: number, r: number, len: number, c: Pt = [0, 0, 0], axis: "x" | "y" | "z" = "z", caps = true): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const cap = caps && Math.random() < 0.3;
    const rr = cap ? r * Math.sqrt(Math.random()) : r;
    const t = cap ? (Math.random() < 0.5 ? -len / 2 : len / 2) : rand(-len / 2, len / 2);
    const p: Pt =
      axis === "z" ? [Math.cos(a) * rr, Math.sin(a) * rr, t] : axis === "y" ? [Math.cos(a) * rr, t, Math.sin(a) * rr] : [t, Math.cos(a) * rr, Math.sin(a) * rr];
    out.push([p[0] + c[0], p[1] + c[1], p[2] + c[2]]);
  }
  return out;
}

function sphere(n: number, r: number, c: Pt = [0, 0, 0], fill = false): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    const rr = fill ? r * Math.cbrt(Math.random()) : r;
    out.push([rr * Math.sin(ph) * Math.cos(th) + c[0], rr * Math.sin(ph) * Math.sin(th) + c[1], rr * Math.cos(ph) + c[2]]);
  }
  return out;
}

function octahedron(n: number, r: number, stretchY = 1.4): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    // Satunnainen piste |x|+|y|+|z| = 1 -pinnalla
    let a = Math.random();
    let b = Math.random();
    if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const c = 1 - a - b;
    const s = () => (Math.random() < 0.5 ? -1 : 1);
    out.push([a * s() * r, b * s() * r * stretchY, c * s() * r]);
  }
  return out;
}

function line(n: number, from: Pt, to: Pt, jitter = 0.015): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const t = Math.random();
    out.push([
      from[0] + (to[0] - from[0]) * t + rand(-jitter, jitter),
      from[1] + (to[1] - from[1]) * t + rand(-jitter, jitter),
      from[2] + (to[2] - from[2]) * t + rand(-jitter, jitter),
    ]);
  }
  return out;
}

export function iconPoints(icon: ServiceIcon, count: number): Float32Array {
  const k = count / 1000;
  const n = (x: number) => Math.max(8, Math.round(x * k));
  let pts: Pt[] = [];
  switch (icon) {
    case "web": // Selainikkuna: kehys, yläpalkki ja sisältölohkot
      pts = [
        ...box(n(360), 1.9, 1.3, 0.08, [0, 0, 0], true),
        ...line(n(90), [-0.95, 0.42, 0], [0.95, 0.42, 0]),
        ...sphere(n(30), 0.035, [-0.82, 0.54, 0], true),
        ...sphere(n(30), 0.035, [-0.7, 0.54, 0], true),
        ...box(n(170), 0.8, 0.42, 0.04, [-0.4, 0.05, 0.12]),
        ...box(n(160), 0.6, 0.62, 0.04, [0.5, -0.05, 0.22]),
        ...line(n(60), [-0.8, -0.35, 0.05], [0.05, -0.35, 0.05]),
        ...line(n(50), [-0.8, -0.48, 0.05], [-0.2, -0.48, 0.05]),
      ];
      break;
    case "brand": // Fasetoitu lasisärö
      pts = [...octahedron(n(700), 0.95, 1.35), ...line(n(80), [0, -1.28, 0], [0, 1.28, 0]), ...line(n(80), [-0.95, 0, 0], [0.95, 0, 0])];
      break;
    case "seo": // Suurennuslasi
      pts = [...torus(n(560), 0.55, 0.07, [-0.2, 0.2, 0]), ...cylinder(n(280), 0.08, 0.85, [0.45, -0.45, 0], "z").map(([x, y, z]) => {
        // Kallista varsi 45°
        const a = -Math.PI / 4;
        return [z * Math.cos(a) * -1 + 0.45 + x * 0.2, z * Math.sin(a) * 1 - 0.45 + y, x * 0.8] as Pt;
      }), ...sphere(n(120), 0.42, [-0.2, 0.2, 0], true).map(([x, y]) => [x, y, 0] as Pt)];
      break;
    case "ai": // Neuroverkko: pallon pinta + sisäsolmut + yhteydet
      {
        const nodes = sphere(14, 0.6, [0, 0, 0], true);
        pts = [...sphere(n(520), 0.95)];
        nodes.forEach((node) => pts.push(...sphere(n(14), 0.05, node, true)));
        for (let i = 0; i < nodes.length; i++) {
          pts.push(...line(n(18), nodes[i], nodes[(i + 3) % nodes.length], 0.008));
        }
      }
      break;
    case "camera": // Kamera: runko, objektiivi ja etsin
      pts = [
        ...box(n(480), 1.6, 1.0, 0.6, [0, -0.08, 0]),
        ...cylinder(n(280), 0.34, 0.5, [0, -0.08, 0.5], "z"),
        ...torus(n(110), 0.22, 0.02, [0, -0.08, 0.76]),
        ...box(n(110), 0.5, 0.22, 0.4, [-0.35, 0.53, 0]),
      ];
      break;
    case "key": // Avain: rengas, varsi ja lovet
      pts = [
        ...torus(n(420), 0.38, 0.09, [-0.6, 0, 0]),
        ...cylinder(n(300), 0.08, 1.25, [0.38, 0, 0], "x"),
        ...box(n(80), 0.12, 0.3, 0.1, [0.75, -0.18, 0]),
        ...box(n(80), 0.12, 0.22, 0.1, [0.52, -0.14, 0]),
        ...box(n(60), 0.12, 0.34, 0.1, [0.98, -0.2, 0]),
      ];
      break;
  }
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = pts[i % pts.length];
    out[i * 3] = p[0];
    out[i * 3 + 1] = p[1];
    out[i * 3 + 2] = p[2];
  }
  return out;
}
