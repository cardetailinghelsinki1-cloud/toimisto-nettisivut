"use client";

import { useEffect, useRef } from "react";
import { createStage, fullCanvas, SIDE, UP, DOWN } from "./barStage";

/**
 * Kevät: kevyt kevätsade ja pääskyset. Pääskyset laskeutuvat yksitellen istumaan alapalkin päälle kuin
 * sähkölangalle, nokkivat ja heilauttavat pyrstöään. Nopea vieritys tai palkin napautus pelästyttää parven
 * lentoon; linnut palaavat hetken päästä. Sadepisarat roiskuvat palkista ja valuvat pyöristetyiltä reunoilta.
 */

const BIRDS = 4;
const DROPS = 46;
/** Linnun koko */
const K = 1.25;

type Drop = { x: number; y: number; v: number; len: number };
type Splash = { x: number; y: number; vx: number; vy: number; life: number };
type Drip = {
  side: 0 | 1;
  u: number;
  v: number;
  free: boolean;
  x: number;
  y: number;
};
type P = { x: number; y: number };
type Bird = {
  state: "away" | "in" | "perch" | "out";
  t: number;
  dur: number;
  p: [P, P, P, P];
  x: number;
  face: 1 | -1;
  back: number;
  flap: number;
  next: number;
  act: "" | "peck" | "tail";
  actT: number;
};

const bez = (p: [P, P, P, P], t: number): P => {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * p[0].x + b * p[1].x + c * p[2].x + d * p[3].x,
    y: a * p[0].y + b * p[1].y + c * p[2].y + d * p[3].y,
  };
};

/** Istuva pääskynen: jalat (0,0), katse +x */
function drawPerched(c: CanvasRenderingContext2D, peck: number, tail: number) {
  // Pyrstö (haarainen)
  c.save();
  c.translate(-2.5, -3.6);
  c.rotate(-0.1 + tail * 0.35);
  c.fillStyle = "#121a33";
  c.beginPath();
  c.moveTo(0, -0.6);
  c.lineTo(-10, 2.4);
  c.lineTo(-6.2, 1.2);
  c.lineTo(-10.4, 4.2);
  c.lineTo(0.4, 1);
  c.closePath();
  c.fill();
  c.restore();
  // Jalat
  c.strokeStyle = "#2a2a2e";
  c.lineWidth = 0.6;
  c.beginPath();
  c.moveTo(-0.4, -1.4);
  c.lineTo(-0.4, 0);
  c.moveTo(1, -1.4);
  c.lineTo(1, 0);
  c.stroke();
  // Vatsa
  c.fillStyle = "#f2ede3";
  c.beginPath();
  c.ellipse(0.4, -3.4, 3.9, 2.4, -0.15, 0, Math.PI * 2);
  c.fill();
  // Selkä ja siipi (sinimusta kiilto)
  const g = c.createLinearGradient(0, -8, 0, -3);
  g.addColorStop(0, "#5a7fd0");
  g.addColorStop(0.5, "#253a7c");
  g.addColorStop(1, "#0d1230");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(4, -6.4);
  c.quadraticCurveTo(-0.5, -8, -6.5, -3.6);
  c.lineTo(-7.5, -2.6);
  c.quadraticCurveTo(-2, -3.2, 1.5, -4.3);
  c.quadraticCurveTo(3.5, -4.8, 4.6, -5.2);
  c.closePath();
  c.fill();
  // Pää (nokkii)
  c.save();
  c.translate(3.6, -5.6);
  c.rotate(peck * 0.9);
  c.fillStyle = "#17214a";
  c.beginPath();
  c.arc(0.8, -0.9, 2.2, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#b8492e";
  c.beginPath();
  c.arc(1.8, 0.2, 1.25, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.arc(2.4, -1.7, 0.6, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#000";
  c.beginPath();
  c.arc(1.6, -1.3, 0.5, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.8)";
  c.beginPath();
  c.arc(1.75, -1.45, 0.18, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#1c1c1f";
  c.beginPath();
  c.moveTo(2.8, -1.1);
  c.lineTo(4.2, -0.7);
  c.lineTo(2.8, -0.3);
  c.closePath();
  c.fill();
  c.restore();
}

/** Lentävä pääskynen: keskipiste (0,0), katse +x; f = siiven asento -1…1 */
function drawFlying(c: CanvasRenderingContext2D, f: number) {
  c.fillStyle = "#0f1631";
  // Kauempi siipi
  c.beginPath();
  c.moveTo(1.5, -0.4);
  c.quadraticCurveTo(-1, -3 - 6 * f, -6.5, -1.5 - 8.5 * f);
  c.lineTo(-2.5, 0);
  c.closePath();
  c.fill();
  // Pyrstö
  c.fillStyle = "#121a33";
  c.beginPath();
  c.moveTo(-3.5, -0.3);
  c.lineTo(-12, -2.2);
  c.lineTo(-8, -0.1);
  c.lineTo(-12, 2.2);
  c.lineTo(-3.5, 0.8);
  c.closePath();
  c.fill();
  // Runko
  const g = c.createLinearGradient(0, -2, 0, 2);
  g.addColorStop(0, "#4f72c4");
  g.addColorStop(0.55, "#141d45");
  g.addColorStop(0.56, "#efe9de");
  g.addColorStop(1, "#d9d3c8");
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(0, 0, 5.2, 1.9, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#17214a";
  c.beginPath();
  c.arc(4.6, -0.3, 1.9, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#b8492e";
  c.beginPath();
  c.arc(5.4, 0.6, 1, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#1c1c1f";
  c.beginPath();
  c.moveTo(6.3, -0.5);
  c.lineTo(7.6, -0.2);
  c.lineTo(6.3, 0.2);
  c.fill();
  // Lähempi siipi
  const w = c.createLinearGradient(0, -8, 0, 2);
  w.addColorStop(0, "#4a6cc0");
  w.addColorStop(1, "#0d1230");
  c.fillStyle = w;
  c.beginPath();
  c.moveTo(2, 0);
  c.quadraticCurveTo(0, -2.5 - 7 * f, -5.5, -1 - 9.5 * f);
  c.quadraticCurveTo(-3, -0.5 - 2 * f, -2, 0.4);
  c.closePath();
  c.fill();
}

export default function Spring() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let drops: Drop[] = [];
    const mk = (top: boolean, w: number, h: number): Drop => ({
      x: Math.random() * (w + 60),
      y: top ? -20 - Math.random() * 40 : Math.random() * h,
      v: 380 + Math.random() * 160,
      len: 9 + Math.random() * 6,
    });
    const full = fullCanvas(cv, ctx, dpr, (w, h) => {
      drops = Array.from({ length: DROPS }, () => mk(false, w, h));
    });
    const st = createStage(dpr);

    const splashes: Splash[] = [];
    const drips: Drip[] = [];
    const wet = [0, 0];
    const now0 = performance.now() / 1000;
    const birds: Bird[] = Array.from({ length: BIRDS }, (_, i) => ({
      state: "away",
      t: 0,
      dur: 1,
      p: [
        { x: 0, y: 0 },
        { x: 0, y: 0 },
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ],
      x: 0,
      face: 1,
      back: now0 + 3 + i * 2.2 + Math.random() * 1.5,
      flap: Math.random() * 6,
      next: 0,
      act: "",
      actT: 0,
    }));

    const scare = () => {
      const t = performance.now() / 1000;
      const rect = st?.host.getBoundingClientRect();
      if (!rect) return;
      for (const b of birds) {
        if (b.state !== "perch") continue;
        const dir = b.face;
        const off = dir > 0 ? window.innerWidth - rect.left + 40 : -rect.left - 40;
        b.state = "out";
        b.t = -Math.random() * 0.25;
        b.dur = 1.3 + Math.random() * 0.4;
        b.p = [
          { x: b.x, y: -3 },
          { x: b.x + dir * 18, y: -36 },
          { x: b.x + dir * 120, y: -rect.top * 0.35 },
          { x: off, y: -rect.top * (0.45 + Math.random() * 0.35) },
        ];
        b.back = t + 4 + Math.random() * 6;
      }
    };
    const onDown = () => scare();
    st?.host.addEventListener("pointerdown", onDown, { passive: true });
    let lastY = window.scrollY;

    const launch = (b: Bird, rect: DOMRect) => {
      if (!st) return;
      const lo = st.inset + 12;
      const hi = st.bw - st.inset - 12;
      let x = lo + Math.random() * (hi - lo);
      for (let k = 0; k < 12; k++) {
        if (birds.every((o) => o === b || o.state === "away" || o.state === "out" || Math.abs(o.x - x) > 22)) break;
        x = lo + Math.random() * (hi - lo);
      }
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const sx = dir > 0 ? -rect.left - 30 : window.innerWidth - rect.left + 30;
      const sy = -rect.top * (0.25 + Math.random() * 0.4);
      b.state = "in";
      b.x = x;
      b.face = dir;
      b.t = 0;
      b.dur = 1.7 + Math.abs(x - sx) / 700;
      b.p = [
        { x: sx, y: sy },
        { x: sx + dir * Math.abs(x - sx) * 0.45, y: -10 + Math.random() * 30 },
        { x: x - dir * 50, y: -45 },
        { x, y: -3 },
      ];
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

      // Nopea vieritys pelästyttää linnut
      const sy = window.scrollY;
      if (dt > 0 && Math.abs(sy - lastY) / dt > 450) scare();
      lastY = sy;

      // Sade
      ctx.strokeStyle = "rgba(190,212,240,0.32)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        const py = d.y;
        d.y += d.v * dt;
        d.x -= d.v * 0.12 * dt;
        if (onBar && rect && st && py < rect.top && d.y >= rect.top) {
          const lx = d.x - rect.left;
          if (lx > 0 && lx < st.bw) {
            if (lx < st.inset || lx > st.bw - st.inset) {
              wet[lx < st.bw / 2 ? 0 : 1] += 1;
            } else if (Math.random() < 0.7) {
              for (let k = 0; k < 2; k++)
                splashes.push({
                  x: lx,
                  y: 0,
                  vx: (Math.random() - 0.5) * 50,
                  vy: -30 - Math.random() * 40,
                  life: 0.35,
                });
            }
            drops[i] = mk(true, w, h);
            continue;
          }
        }
        if (d.y > h + 20) drops[i] = mk(true, w, h);
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.len * 0.12, d.y - d.len);
      }
      ctx.stroke();

      if (onBar && rect && st && st.begin()) {
        const lc = st.lc;
        // Roiskeet
        lc.fillStyle = "rgba(210,228,250,0.75)";
        for (let i = splashes.length - 1; i >= 0; i--) {
          const s = splashes[i];
          s.life -= dt;
          s.vy += 600 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          if (s.life <= 0 || s.y > 0.5) {
            splashes.splice(i, 1);
            continue;
          }
          lc.beginPath();
          lc.arc(SIDE + s.x, UP + s.y, 0.7, 0, 6.283);
          lc.fill();
        }
        // Pyöristetyiltä reunoilta valuvat pisarat
        const L1 = (Math.PI * st.R) / 2;
        for (const s of [0, 1] as const) {
          if (wet[s] >= 4 && drips.filter((d) => d.side === s).length < 2) {
            wet[s] = 0;
            drips.push({ side: s, u: L1 * 0.8, v: 4, free: false, x: 0, y: 0 });
          }
        }
        for (let i = drips.length - 1; i >= 0; i--) {
          const d = drips[i];
          if (!d.free) {
            d.v += 70 * dt;
            d.u -= d.v * dt;
            const p = st.pt(d.u);
            d.x = d.side ? st.bw - p.x : p.x;
            d.y = p.y;
            // Pisara irtoaa, kun kaari kääntyy alapuolelle
            if (d.u < -L1 * 0.3) d.free = true;
          } else {
            d.v += 700 * dt;
            d.y += d.v * dt;
            if (d.y > st.bh + DOWN) {
              drips.splice(i, 1);
              continue;
            }
          }
          const n = st.pt(d.u);
          const nx = ((d.side ? -1 : 1) * (n.x - st.R)) / st.R;
          const ny = (n.y - st.R) / st.R;
          const px = SIDE + d.x + (d.free ? 0 : nx * 1.2);
          const py = UP + d.y + (d.free ? 0 : ny * 1.2);
          lc.fillStyle = "rgba(205,225,250,0.85)";
          lc.beginPath();
          lc.ellipse(px, py, 1.3, d.free ? 2 : 1.4, 0, 0, 6.283);
          lc.fill();
          lc.fillStyle = "rgba(255,255,255,0.9)";
          lc.beginPath();
          lc.arc(px - 0.4, py - 0.5, 0.4, 0, 6.283);
          lc.fill();
        }
      }

      // Pääskyset
      for (const b of birds) {
        if (b.state === "away") {
          if (onBar && rect && t > b.back) launch(b, rect);
          continue;
        }
        if (!onBar || !rect || !st) continue;
        if (b.state === "perch") {
          if (t > b.next) {
            const r = Math.random();
            if (r < 0.45) b.act = "peck";
            else if (r < 0.85) b.act = "tail";
            else b.face = (b.face * -1) as 1 | -1;
            b.actT = 0;
            b.next = t + 0.9 + Math.random() * 2.4;
          }
          let peck = 0;
          let tail = 0;
          if (b.act) {
            b.actT += dt;
            const d = b.act === "peck" ? 0.36 : 0.26;
            const k = Math.sin(Math.min(1, b.actT / d) * Math.PI);
            if (b.act === "peck") peck = k;
            else tail = k;
            if (b.actT > d) b.act = "";
          }
          const lc = st.lc;
          lc.save();
          lc.translate(SIDE + b.x, UP);
          lc.scale(b.face * K, K);
          drawPerched(lc, peck, tail);
          lc.restore();
          continue;
        }
        // Lento (sisään tai ulos)
        b.t += dt / b.dur;
        if (b.t < 0) {
          const lc = st.lc;
          lc.save();
          lc.translate(SIDE + b.x, UP);
          lc.scale(b.face * K, K);
          drawPerched(lc, 0, 0);
          lc.restore();
          continue;
        }
        const tt = Math.min(1, b.t);
        const e = b.state === "in" ? 1 - (1 - tt) * (1 - tt) : tt * tt * (3 - 2 * tt);
        const p = bez(b.p, e);
        const q = bez(b.p, Math.min(1, e + 0.02));
        const ang = Math.atan2(q.y - p.y, Math.abs(q.x - p.x) + 0.001);
        // Liito laskeutumisen lopussa, siivet ylös juuri ennen laskeutumista
        const gliding = b.state === "in" && tt > 0.7;
        b.flap += dt * (gliding ? 0 : 22);
        const f = gliding ? (tt > 0.92 ? -0.9 : 0.15) : Math.sin(b.flap);
        ctx.save();
        ctx.translate(rect.left + p.x, rect.top + p.y - 3);
        ctx.scale(b.face * K, K);
        ctx.rotate(ang * 0.8);
        drawFlying(ctx, f);
        ctx.restore();
        if (b.t >= 1) {
          if (b.state === "in") {
            b.state = "perch";
            b.next = t + 0.6 + Math.random();
          } else b.state = "away";
        }
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      st?.host.removeEventListener("pointerdown", onDown);
      st?.dispose();
      full.dispose();
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}
