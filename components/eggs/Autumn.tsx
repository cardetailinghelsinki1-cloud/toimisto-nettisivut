"use client";

import { useEffect, useRef } from "react";
import { createStage, drawWheel, fullCanvas, lin, SIDE, UP, DOWN } from "./barStage";

/**
 * Syksy: ruskan lehdet leijuvat alas ja kertyvät alapalkin päälle. Kun lehtiä on tarpeeksi, pieni
 * lehtipuhallinrobotti ajaa palkin yli pyöristettyjä reunoja pitkin ja puhaltaa lehdet pyörteenä alas.
 * Välillä tuulenpuuska pyöräyttää muutaman lehden palkilta.
 */

const BLOW_AT = 22;
const SPEED = 48;
const REAR = 20;
const FRONT = 7;
/** Puhaltimen koko */
const K = 1.25;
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

/** Lehtipuhallinrobotti: etupää maassa (0,0), katse +x */
function drawBlower(c: CanvasRenderingContext2D, a: number, t: number) {
  const sh = c.createRadialGradient(-12, 0, 0, -12, 0, 16);
  sh.addColorStop(0, "rgba(0,0,0,0.45)");
  sh.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = sh;
  c.beginPath();
  c.ellipse(-12, 0, 16, 2, 0, 0, Math.PI * 2);
  c.fill();
  // Runko
  c.fillStyle = lin(c, 0, -16, 0, -4, [
    [0, "#ffae55"],
    [0.4, "#f07614"],
    [1, "#a8460a"],
  ]);
  c.beginPath();
  c.roundRect(-25, -16, 19.5, 11.5, 3.2);
  c.fill();
  c.fillStyle = "rgba(255,235,210,0.45)";
  c.beginPath();
  c.roundRect(-23.5, -15.4, 15, 1, 0.5);
  c.fill();
  // Puhallinkotelo ja pyörivä siipipyörä
  c.fillStyle = "#1d2026";
  c.beginPath();
  c.arc(-15.5, -10.2, 4.3, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "#3a3e46";
  c.lineWidth = 0.8;
  c.stroke();
  c.strokeStyle = "#9aa1aa";
  c.lineWidth = 0.9;
  c.beginPath();
  for (let i = 0; i < 4; i++) {
    const k = t * 40 + (i / 4) * Math.PI * 2;
    c.moveTo(-15.5, -10.2);
    c.lineTo(-15.5 + Math.cos(k) * 3.4, -10.2 + Math.sin(k) * 3.4);
  }
  c.stroke();
  c.strokeStyle = "rgba(40,44,52,0.9)";
  c.lineWidth = 0.5;
  c.beginPath();
  c.arc(-15.5, -10.2, 2.4, 0, Math.PI * 2);
  c.stroke();
  // Antenni ja tilavalo
  c.strokeStyle = "#2a2d33";
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(-21.5, -16);
  c.lineTo(-22.5, -20);
  c.stroke();
  c.fillStyle = `rgba(90,255,150,${0.55 + 0.45 * Math.sin(t * 4)})`;
  c.beginPath();
  c.arc(-22.6, -20.3, 0.9, 0, Math.PI * 2);
  c.fill();
  // Puhallusputki
  c.lineCap = "round";
  c.strokeStyle = "#2a2d33";
  c.lineWidth = 3.2;
  c.beginPath();
  c.moveTo(-7, -10.5);
  c.quadraticCurveTo(0, -9, 6, -3);
  c.stroke();
  c.strokeStyle = "#6b7079";
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(-6.5, -11.4);
  c.quadraticCurveTo(0, -10, 5.6, -4.4);
  c.stroke();
  c.fillStyle = "#f07614";
  c.beginPath();
  c.arc(6.2, -2.8, 1.8, 0, Math.PI * 2);
  c.fill();
  // Ilmavirta
  c.strokeStyle = "rgba(255,255,255,0.35)";
  c.lineWidth = 0.7;
  c.beginPath();
  for (let k = 0; k < 5; k++) {
    const off = (t * 170 + k * 11) % 50;
    const y = -2.5 - (k % 3) * 1.6 + off * 0.03;
    c.globalAlpha = 1 - off / 50;
    c.moveTo(8 + off, y);
    c.lineTo(13 + off, y + 0.2);
  }
  c.stroke();
  c.globalAlpha = 1;
  // Pyörät
  drawWheel(c, -REAR, 3.6, a, "#c9cdd3");
  drawWheel(c, -FRONT, 3.6, a, "#c9cdd3");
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
          drawBlower(lc, b.u / (3.6 * K), t);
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
