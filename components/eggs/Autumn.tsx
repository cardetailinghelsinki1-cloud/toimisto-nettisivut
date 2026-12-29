"use client";

import { useEffect, useRef } from "react";
import { createStage, drawWheel, fullCanvas, lin, SIDE, UP, DOWN } from "./barStage";

/**
 * Syksy: ruskan lehdet leijuvat alas ja kertyvät alapalkin päälle. Kun lehtiä on tarpeeksi, pieni
 * traktori, jonka eteen on kiinnitetty turbiinilehtipuhallin, ajaa palkin yli pyöristettyjä reunoja pitkin ja puhaltaa lehdet pyörteenä alas.
 * Välillä tuulenpuuska pyöräyttää muutaman lehden palkilta.
 */

const BLOW_AT = 22;
const SPEED = 48;
const REAR = 40;
const FRONT = 17;
/** Puhaltimen koko */
const K = 0.88;
const REACH = 52;
const COLORS = ["#d9481c", "#e8861a", "#f2c230", "#a8431f", "#c99a22"];

type Falling = {
  x: number;
  y: number;
  vy: number;
  sw: number;
  ph: number;
  rot: number;
  vr: number;
  fp: number;
  vf: number;
  k: number;
  s: number;
};
type Rest = {
  x: number;
  lift: number;
  rot: number;
  k: number;
  s: number;
  flip: number;
};
type Air = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  fp: number;
  vf: number;
  k: number;
  s: number;
  ph: number;
};
type Blower = { u: number; dir: 1 | -1 };

/** Lehtikuvat valmiiksi: vaahtera ja koivu viidessä ruskan sävyssä */
function leafSprites(dpr: number) {
  const out: HTMLCanvasElement[] = [];
  const S = 20;
  for (let shape = 0; shape < 2; shape++)
    for (const col of COLORS) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = Math.ceil(S * dpr);
      const c = cv.getContext("2d");
      if (!c) continue;
      c.setTransform(dpr * S * 0.45, 0, 0, dpr * S * 0.45, (S * dpr) / 2, (S * dpr) / 2);
      const g = c.createLinearGradient(-1, -1, 1, 1);
      g.addColorStop(0, col);
      g.addColorStop(1, shade(col, -0.28));
      c.fillStyle = g;
      c.beginPath();
      if (shape === 0) {
        // Vaahtera: kolme isoa ja kaksi pientä liuskaa, sahalaitainen reuna
        const pts = 90;
        for (let i = 0; i <= pts; i++) {
          const a = -Math.PI / 2 + (i / pts) * Math.PI * 2;
          const th = a + Math.PI / 2;
          let r = 0.42 + 0.58 * Math.abs(Math.cos(2.5 * th)) ** 0.7;
          r += 0.07 * Math.abs(Math.sin(12.5 * th));
          r *= 1 - 0.38 * Math.max(0, Math.sin(a));
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r * 0.92 - 0.05;
          if (i === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
      } else {
        // Koivu: soikea, suippo
        c.moveTo(0, -1);
        c.quadraticCurveTo(0.78, -0.25, 0, 0.9);
        c.quadraticCurveTo(-0.78, -0.25, 0, -1);
      }
      c.closePath();
      c.fill();
      c.strokeStyle = shade(col, -0.4);
      c.lineWidth = 0.07;
      c.beginPath();
      c.moveTo(0, 1.05);
      c.lineTo(0, -0.6);
      if (shape === 0) {
        c.moveTo(0, 0.1);
        c.lineTo(-0.6, -0.4);
        c.moveTo(0, 0.1);
        c.lineTo(0.6, -0.4);
      }
      c.stroke();
      out.push(cv);
    }
  return out;
}
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 + k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/** Kompakti traktori, jonka eteen on kiinnitetty turbiinilehtipuhallin: etupää maassa (0,0), katse +x */
function drawTractorBody(c: CanvasRenderingContext2D) {
  const paint = (y0: number, y1: number) =>
    lin(c, 0, y0, 0, y1, [
      [0, "#7cc264"],
      [0.4, "#3f8a3a"],
      [1, "#1f4d24"],
    ]);
  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  };
  // Varjo
  const sh = c.createRadialGradient(-22, 0, 0, -22, 0, 32);
  sh.addColorStop(0, "rgba(0,0,0,0.45)");
  sh.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = sh;
  c.beginPath();
  c.ellipse(-22, 0, 32, 2.4, 0, 0, Math.PI * 2);
  c.fill();
  // Runko
  c.fillStyle = lin(c, 0, -12, 0, -6, [
    [0, "#3a3e46"],
    [1, "#15171b"],
  ]);
  rr(-47, -12, 40, 5.5, 1.2);
  c.fill();
  // Pakoputki
  c.fillStyle = lin(c, -32, 0, -30, 0, [
    [0, "#8d939b"],
    [0.5, "#f2f4f7"],
    [1, "#6f757d"],
  ]);
  rr(-32.2, -33, 1.7, 13, 0.6);
  c.fill();
  // Ohjaamon alaosa ja takalokasuoja
  c.fillStyle = paint(-22, -10);
  rr(-50, -22, 19, 12, 2);
  c.fill();
  // Ohjaamo: ohuet pilarit, lasi joka puolella
  c.fillStyle = lin(c, -48, -40, -34, -22, [
    [0, "#cfe6f7"],
    [0.45, "#5f88a8"],
    [1, "#1b2a3a"],
  ]);
  c.beginPath();
  c.moveTo(-48.5, -40);
  c.lineTo(-34.5, -40);
  c.lineTo(-32, -22);
  c.lineTo(-48.5, -22);
  c.closePath();
  c.fill();
  // Ohjaamon sisällä: penkki ja ratti
  c.fillStyle = "rgba(15,18,22,0.75)";
  rr(-46.5, -31, 3, 9, 1);
  c.fill();
  c.strokeStyle = "rgba(15,18,22,0.85)";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(-38, -23);
  c.lineTo(-36.2, -29);
  c.moveTo(-38, -30.2);
  c.lineTo(-34.6, -28);
  c.stroke();
  // Heijastus lasissa
  c.fillStyle = "rgba(255,255,255,0.28)";
  c.beginPath();
  c.moveTo(-44, -40);
  c.lineTo(-41.5, -40);
  c.lineTo(-47, -29);
  c.lineTo(-48.5, -31);
  c.closePath();
  c.fill();
  // Pilarit ja katto
  c.fillStyle = "#16181c";
  c.fillRect(-49, -40, 1.3, 18);
  c.beginPath();
  c.moveTo(-35.2, -40);
  c.lineTo(-34, -40);
  c.lineTo(-31.3, -22);
  c.lineTo(-32.5, -22);
  c.closePath();
  c.fill();
  c.fillStyle = paint(-43, -39);
  rr(-50.5, -43, 18.5, 3.4, 1.4);
  c.fill();
  // Konepelti
  c.fillStyle = paint(-20, -9);
  c.beginPath();
  c.moveTo(-32, -10);
  c.lineTo(-32, -19);
  c.lineTo(-15, -19.5);
  c.quadraticCurveTo(-11, -19.5, -10.5, -15.5);
  c.lineTo(-10.5, -10);
  c.closePath();
  c.fill();
  c.fillStyle = "rgba(220,255,210,0.35)";
  rr(-30.5, -18.8, 14, 0.9, 0.45);
  c.fill();
  // Pellin säleet ja ajovalo
  c.fillStyle = "rgba(0,0,0,0.35)";
  for (let i = 0; i < 4; i++) c.fillRect(-27 + i * 3, -15.5, 1.6, 3.8);
  c.fillStyle = "#fffbe8";
  rr(-12.2, -18.4, 1.7, 2.4, 0.6);
  c.fill();
  const hl = c.createRadialGradient(-11.4, -17.2, 0, -11.4, -17.2, 5);
  hl.addColorStop(0, "rgba(255,250,225,0.6)");
  hl.addColorStop(1, "rgba(255,250,225,0)");
  c.fillStyle = hl;
  c.beginPath();
  c.arc(-11.4, -17.2, 5, 0, Math.PI * 2);
  c.fill();
  // Etunostolaite
  c.fillStyle = "#1c1e22";
  rr(-11, -12, 4.5, 2.2, 0.6);
  c.fill();
  rr(-8, -15, 1.6, 7, 0.5);
  c.fill();
  // Turbiinipuhaltimen kotelo
  c.fillStyle = lin(c, 0, -18, 0, -4, [
    [0, "#f6f7f9"],
    [0.5, "#b9bfc7"],
    [1, "#6c737c"],
  ]);
  c.beginPath();
  c.arc(-1, -11.5, 6.8, 0, Math.PI * 2);
  c.fill();
  // Suutin: kaartuu alas ja eteen
  c.beginPath();
  c.moveTo(1.5, -17);
  c.quadraticCurveTo(8.5, -15, 9, -5.2);
  c.lineTo(9.2, -1.8);
  c.lineTo(3.6, -1.8);
  c.quadraticCurveTo(4, -7, -1, -8);
  c.closePath();
  c.fill();
  c.fillStyle = "#14161a";
  rr(3.6, -2.6, 5.8, 1.4, 0.4);
  c.fill();
  // Kotelon reunus ja imuaukko
  c.strokeStyle = "#5a6068";
  c.lineWidth = 0.7;
  c.beginPath();
  c.arc(-1, -11.5, 6.8, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = "#1b1d22";
  c.beginPath();
  c.arc(-1, -11.5, 4.4, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#e8862a";
  c.beginPath();
  c.arc(-1, -11.5, 0.9, 0, Math.PI * 2);
  c.fill();
}

/** Liikkuvat osat: pyörät, puhaltimen siivet, majakka ja ilmavirta */
function drawTractor(c: CanvasRenderingContext2D, body: HTMLCanvasElement, dpr: number, dist: number, t: number) {
  c.drawImage(body, -54, -46, body.width / dpr / K, body.height / dpr / K);
  drawWheel(c, -REAR, 8.6, dist / 8.6, "#e0b93a");
  drawWheel(c, -FRONT, 5.6, dist / 5.6, "#e0b93a");
  // Lokasuojat
  c.strokeStyle = "#1f4d24";
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(-REAR, -8.6, 10.2, Math.PI * 1.05, Math.PI * 1.95);
  c.stroke();
  c.beginPath();
  c.arc(-FRONT, -5.6, 7, Math.PI * 1.1, Math.PI * 1.9);
  c.stroke();
  // Puhaltimen siivet
  c.strokeStyle = "#9aa1aa";
  c.lineWidth = 0.8;
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const k = t * 30 + (i / 6) * Math.PI * 2;
    c.moveTo(-1 + Math.cos(k) * 1.1, -11.5 + Math.sin(k) * 1.1);
    c.lineTo(-1 + Math.cos(k + 0.5) * 3.9, -11.5 + Math.sin(k + 0.5) * 3.9);
  }
  c.stroke();
  // Majakka
  const on = Math.floor(t / 0.34) % 2 === 1;
  c.fillStyle = on ? "#ff9d1a" : "#7a4a0c";
  c.beginPath();
  c.roundRect(-44, -45.4, 5, 2.4, 0.9);
  c.fill();
  if (on) {
    const g = c.createRadialGradient(-41.5, -44.2, 0, -41.5, -44.2, 8);
    g.addColorStop(0, "rgba(255,150,30,0.55)");
    g.addColorStop(1, "rgba(255,120,0,0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(-41.5, -44.2, 8, 0, Math.PI * 2);
    c.fill();
  }
  // Ilmavirta suuttimesta maata pitkin
  c.strokeStyle = "rgba(255,255,255,0.4)";
  c.lineWidth = 0.6;
  c.beginPath();
  for (let k = 0; k < 6; k++) {
    const off = (t * 180 + k * 9) % 46;
    const y = -0.8 - (k % 3) * 1.1 - off * 0.04;
    c.moveTo(10 + off, y);
    c.lineTo(15 + off, y - 0.2);
  }
  c.globalAlpha = 0.8;
  c.stroke();
  c.globalAlpha = 1;
}

export default function Autumn() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const full = fullCanvas(cv, ctx, dpr);
    const st = createStage(dpr);
    const sprites = leafSprites(dpr);
    // Traktorin runko piirretään kerran valmiiksi
    const body = document.createElement("canvas");
    {
      const bc = body.getContext("2d");
      body.width = Math.ceil(66 * K * dpr);
      body.height = Math.ceil(48 * K * dpr);
      if (bc) {
        bc.setTransform(K * dpr, 0, 0, K * dpr, 54 * K * dpr, 46 * K * dpr);
        drawTractorBody(bc);
      }
    }

    const falling: Falling[] = [];
    const rest: Rest[] = [];
    const air: Air[] = [];
    let blower: Blower | null = null;
    let nextDir: 1 | -1 = 1;
    let nextLeaf = 0;
    let prefill = true;
    let nextGust = 14 + Math.random() * 10;

    const leaf = (c: CanvasRenderingContext2D, x: number, y: number, rot: number, flip: number, k: number, s: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.scale(flip, 1);
      c.drawImage(sprites[k], -s / 2, -s / 2, s, s);
      c.restore();
    };
    const flat = (x: number) => !!st && x > st.inset && x < st.bw - st.inset;
    const toAir = (r: Rest, vx: number, vy: number) => {
      air.push({
        x: r.x,
        y: -r.lift - 1,
        vx,
        vy,
        rot: r.rot,
        vr: (Math.random() - 0.5) * 14,
        fp: Math.random() * 6,
        vf: 4 + Math.random() * 6,
        k: r.k,
        s: r.s,
        ph: Math.random() * 6,
      });
    };

    let prev = performance.now();
    let raf = 0;
    const frame = (nowMs: number) => {
      const dt = Math.min(0.05, (nowMs - prev) / 1000);
      prev = nowMs;
      const t = nowMs / 1000;
      const { w, h } = full.s;
      ctx.clearRect(0, 0, w, h);
      const rect = st && st.bw > 80 ? st.host.getBoundingClientRect() : null;
      const onBar = !!rect && rect.width > 80 && !!st;

      // Putoavat lehdet
      nextLeaf -= dt;
      if (nextLeaf <= 0 && falling.length < 26) {
        nextLeaf = prefill ? 0 : 0.25 + Math.random() * 0.4;
        falling.push({
          x: Math.random() * w,
          y: prefill ? Math.random() * h : -14,
          vy: 42 + Math.random() * 26,
          sw: 14 + Math.random() * 26,
          ph: Math.random() * 6,
          rot: Math.random() * 6,
          vr: (Math.random() - 0.5) * 3,
          fp: Math.random() * 6,
          vf: 1.5 + Math.random() * 2.5,
          k: (Math.random() * sprites.length) | 0,
          s: 11 + Math.random() * 5,
        });
        if (prefill && falling.length >= 14) prefill = false;
      }
      for (let i = falling.length - 1; i >= 0; i--) {
        const f = falling[i];
        f.y += f.vy * dt;
        f.rot += f.vr * dt;
        f.fp += f.vf * dt;
        const x = f.x + Math.sin(t * 1.2 + f.ph) * f.sw;
        if (onBar && rect && st) {
          const lx = x - rect.left;
          if (lx > 0 && lx < st.bw && f.y >= rect.top + st.surf(lx) - 2 && f.y < rect.top + st.R) {
            falling.splice(i, 1);
            if (flat(lx) && rest.length < 90) {
              const near = rest.reduce((n, r) => n + (Math.abs(r.x - lx) < 6 ? 1 : 0), 0);
              rest.push({
                x: lx,
                lift: Math.min(5, near * 0.8) + Math.random() * 0.8,
                rot: (Math.random() - 0.5) * 1.2 + (Math.random() < 0.5 ? 0 : Math.PI),
                k: f.k,
                s: f.s,
                flip: Math.random() < 0.5 ? 1 : -1,
              });
            } else {
              // Pyöristetylle reunalle osuva lehti liukuu ja putoaa
              const out = lx < st.bw / 2 ? -1 : 1;
              air.push({
                x: lx,
                y: st.surf(lx) - 1,
                vx: out * (20 + Math.random() * 20),
                vy: 10,
                rot: f.rot,
                vr: f.vr * 2,
                fp: f.fp,
                vf: f.vf,
                k: f.k,
                s: f.s,
                ph: f.ph,
              });
            }
            continue;
          }
        }
        if (f.y > h + 20) {
          falling.splice(i, 1);
          continue;
        }
        leaf(ctx, x, f.y, f.rot, Math.cos(f.fp), f.k, f.s);
      }

      if (onBar && rect && st && st.begin()) {
        const lc = st.lc;
        // Tuulenpuuska
        nextGust -= dt;
        if (nextGust <= 0) {
          nextGust = 16 + Math.random() * 12;
          const cx = st.inset + Math.random() * (st.bw - 2 * st.inset);
          const dir = Math.random() < 0.5 ? -1 : 1;
          for (let i = rest.length - 1; i >= 0; i--) {
            if (Math.abs(rest[i].x - cx) < 28 && Math.random() < 0.7) {
              toAir(rest[i], dir * (40 + Math.random() * 60), -30 - Math.random() * 50);
              rest.splice(i, 1);
            }
          }
        }
        if (!blower && rest.length >= BLOW_AT) {
          blower = { u: REAR * K, dir: nextDir };
          nextDir = nextDir > 0 ? -1 : 1;
        }
        const b = blower as Blower | null;
        if (b) {
          b.u += SPEED * dt;
          const { ox, oy } = st.pose(b.u, REAR * K, FRONT * K);
          if (oy < 0.6) {
            for (let i = rest.length - 1; i >= 0; i--) {
              const r = rest[i];
              const tx = b.dir > 0 ? r.x : st.bw - r.x;
              const d = tx - ox;
              if (d > -24 * K && d < REACH) {
                const k = 1 - Math.max(0, d) / (REACH + 20);
                toAir(r, b.dir * (70 + Math.random() * 90) * k, -(40 + Math.random() * 80) * k);
                rest.splice(i, 1);
              }
            }
          }
          if (b.u - FRONT * K > st.total()) blower = null;
        }
        // Palkilla lepäävät lehdet
        for (const r of rest) leaf(lc, SIDE + r.x, UP - r.lift - 1.5, r.rot, r.flip * 0.9, r.k, r.s);
        // Ilmassa pyörivät lehdet (pyörre)
        for (let i = air.length - 1; i >= 0; i--) {
          const a = air[i];
          a.vx *= Math.exp(-0.9 * dt);
          a.vy += 150 * dt;
          a.vy *= Math.exp(-1.6 * dt);
          a.x += (a.vx + Math.cos(t * 7 + a.ph) * 22) * dt;
          a.y += (a.vy + Math.sin(t * 7 + a.ph) * 18) * dt;
          a.rot += a.vr * dt;
          a.fp += a.vf * dt;
          if (a.vy > 0 && a.y >= -1 && a.y < 3 && flat(a.x) && rest.length < 90) {
            rest.push({
              x: a.x,
              lift: Math.random() * 0.8,
              rot: a.rot,
              k: a.k,
              s: a.s,
              flip: Math.random() < 0.5 ? 1 : -1,
            });
            air.splice(i, 1);
            continue;
          }
          if (a.y > st.bh + DOWN || a.x < -SIDE || a.x > st.bw + SIDE || a.y < -UP - 10) {
            air.splice(i, 1);
            continue;
          }
          leaf(lc, SIDE + a.x, UP + a.y, a.rot, Math.cos(a.fp), a.k, a.s);
        }
        if (b && blower) {
          const { ox, oy, ang } = st.pose(b.u, REAR * K, FRONT * K);
          const fade = Math.max(0, Math.min(1, Math.min(b.u - REAR * K, st.total() - (b.u - FRONT * K)) / 16));
          lc.save();
          lc.globalAlpha = fade;
          lc.translate(SIDE + (b.dir > 0 ? 0 : st.bw), UP);
          lc.scale(b.dir, 1);
          lc.translate(ox, oy);
          lc.rotate(ang);
          lc.scale(K, K);
          drawTractor(lc, body, dpr, b.u / K, t);
          lc.restore();
        }
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      st?.dispose();
      full.dispose();
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}
