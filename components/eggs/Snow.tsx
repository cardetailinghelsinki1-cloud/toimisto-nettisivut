"use client";

import { useEffect, useRef } from "react";

/** Lumikerroksen sarakkeen leveys (px) */
const COL = 3;
/** Kun lunta on palkilla keskimäärin näin paljon (px), lumiaura lähtee liikkeelle */
const PLOW_AT = 6;
/** Lumiauran 3D-renderöity kuvasarja: 8 pyörän asentoa majakka pois + 8 majakka päällä */
const SPRITE = { src: "/media/aura.webp", fw: 152, fh: 120, frames: 8, ground: 115, blade: 146, beacon: [58, 3] as const, h: 40 };
const PLOW_SPEED = 70;
/** Hangen suurin kaltevuus sarakkeiden välillä (px): pieni arvo = pehmeä, tasainen kerros */
const SLOPE = 0.45;
const SPREAD = 7;
const WTS = (() => {
  const w = Array.from({ length: SPREAD * 2 + 1 }, (_, k) => Math.exp(-((k - SPREAD) ** 2) / (2 * (SPREAD / 2) ** 2)));
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map((v) => v / sum);
})();

type Flake = { x: number; y: number; r: number; vy: number; sw: number; ph: number; a: number };
type Chunk = { x: number; y: number; vx: number; vy: number; r: number };
type Bar = { l: number; r: number; top: number; R: number };
type Plow = { x: number; dir: 1 | -1; carry: number; dumped: boolean; dist: number };

/**
 * Hiljainen lumisade (joulu). Puhelimella lumi kertyy alapalkin päälle kerrokseksi, joka valuu reunoilta.
 * Kun kerros on tarpeeksi paksu, pieni lumiaura ajaa palkin yli ja puskee lumen reunalta alas.
 * Kevyt 2D-piirto; pysähtyy, kun välilehti ei ole näkyvissä.
 */
export default function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    const chunks: Chunk[] = [];

    const make = (top: boolean): Flake => ({
      x: Math.random() * w,
      y: top ? -5 : Math.random() * h,
      r: 1 + Math.random() ** 2 * 2.4,
      vy: 14 + Math.random() * 26,
      sw: 6 + Math.random() * 14,
      ph: Math.random() * 6.3,
      a: 0.4 + Math.random() * 0.45,
    });
    const size = () => {
      const nw = window.innerWidth;
      h = window.innerHeight;
      cv.width = Math.round(nw * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Puhelimen osoitepalkin piiloutuminen muuttaa vain korkeutta: hiutaleita ei luoda uudelleen
      if (nw !== w) {
        w = nw;
        const n = Math.min(220, Math.round((w * h) / 4500));
        flakes = Array.from({ length: n }, () => make(false));
      }
    };
    size();
    window.addEventListener("resize", size);

    // --- Lumikerros alapalkin päällä ---
    let bar: Bar | null = null;
    let snow = new Float32Array(0); // lumen korkeus sarakkeittain (px)
    let base = new Float32Array(0); // palkin pyöreiden päiden kaarevuus (px alaspäin yläreunasta)
    let spill = 0;
    const readBar = () => {
      const el = document.querySelector<HTMLElement>(".tabbar");
      const r = el?.getBoundingClientRect();
      if (!r || r.width < 80 || r.height < 20) {
        bar = null;
        return;
      }
      const n = Math.floor(r.width / COL);
      if (!bar || n !== snow.length) {
        snow = new Float32Array(n);
        base = new Float32Array(n);
      }
      const R = r.height / 2;
      for (let i = 0; i < n; i++) {
        const dx = Math.min(i * COL + COL / 2, r.width - i * COL - COL / 2);
        base[i] = dx < R ? R - Math.sqrt(Math.max(0, R * R - (R - dx) ** 2)) : 0;
      }
      bar = { l: r.left, r: r.right, top: r.top, R };
    };
    readBar();
    const barTimer = window.setInterval(readBar, 1000);

    const deposit = (x: number, area: number) => {
      if (!bar) return;
      // Hiutale levitetään leveälle alueelle, jolloin kerros kasvaa tasaisena hankena eikä piikkeinä
      const c = Math.round((x - bar.l) / COL);
      for (let k = -SPREAD; k <= SPREAD; k++) {
        const i = c + k;
        if (i >= 0 && i < snow.length) snow[i] += (area * WTS[k + SPREAD]) / COL;
      }
    };
    // Lumi valuu, jos rinne on liian jyrkkä; palkin päistä se putoaa alas
    const relax = () => {
      const n = snow.length;
      for (let i = 0; i < n - 1; i++) {
        const a = snow[i] - base[i];
        const b = snow[i + 1] - base[i + 1];
        const d = a - b;
        if (d > SLOPE && snow[i] > 0) {
          const m = Math.min(snow[i], (d - SLOPE) / 2);
          snow[i] -= m;
          snow[i + 1] += m;
        } else if (d < -SLOPE && snow[i + 1] > 0) {
          const m = Math.min(snow[i + 1], (-d - SLOPE) / 2);
          snow[i + 1] -= m;
          snow[i] += m;
        }
      }
      for (const i of [0, n - 1]) {
        if (snow[i] > 0.4) {
          spill += snow[i] * COL;
          snow[i] = 0;
          if (spill > 14 && bar) {
            spill = 0;
            const left = i === 0;
            chunks.push({ x: left ? bar.l + 1 : bar.r - 1, y: bar.top + bar.R * 0.9, vx: (left ? -1 : 1) * (8 + Math.random() * 14), vy: 10, r: 1.4 + Math.random() * 1.2 });
          }
        }
      }
    };
    const avg = () => {
      if (!snow.length) return 0;
      let s = 0;
      for (let i = 0; i < snow.length; i++) s += snow[i];
      return s / snow.length;
    };

    // --- Lumiaura ---
    let plow: Plow | null = null;
    let nextDir: 1 | -1 = 1;
    const startPlow = () => {
      if (!bar) return;
      plow = { x: nextDir > 0 ? -12 : w + 12, dir: nextDir, carry: 0, dumped: false, dist: 0 };
      nextDir = nextDir > 0 ? -1 : 1;
    };
    const sprite = new Image();
    sprite.decoding = "async";
    sprite.src = SPRITE.src;
    const sc = SPRITE.h / SPRITE.fh;
    const plowLen = SPRITE.fw * sc;
    // Piirretään auran terän etureunan alakulmasta (p.x, palkin yläreuna); vasemmalle ajettaessa peilikuvana
    const drawPlow = (p: Plow, t: number) => {
      if (!bar) return;
      const pile = Math.min(16, Math.sqrt(p.carry) * 0.55);
      const pileW = Math.min(30, 5 + Math.sqrt(p.carry) * 0.9);
      ctx.save();
      ctx.translate(p.x, bar.top);
      ctx.scale(p.dir, 1);
      // Lumikasa terän edessä
      if (pile > 0.5) {
        ctx.fillStyle = "#eef3f9";
        ctx.beginPath();
        ctx.moveTo(-2, 0);
        ctx.quadraticCurveTo(pileW * 0.15, -pile * 1.7, pileW, 0);
        ctx.closePath();
        ctx.fill();
      }
      const on = Math.floor(t / 0.32) % 2 === 1;
      if (sprite.complete && sprite.naturalWidth) {
        const wheel = Math.floor(p.dist / 0.6) % SPRITE.frames;
        const f = (on ? SPRITE.frames : 0) + wheel;
        ctx.drawImage(sprite, f * SPRITE.fw, 0, SPRITE.fw, SPRITE.fh, -SPRITE.blade * sc, -SPRITE.ground * sc, SPRITE.fw * sc, SPRITE.fh * sc);
        // Majakan hehku
        if (on) {
          const bx = (SPRITE.beacon[0] - SPRITE.blade) * sc;
          const by = (SPRITE.beacon[1] - SPRITE.ground) * sc;
          const g = ctx.createRadialGradient(bx, by, 0, bx, by, 9);
          g.addColorStop(0, "rgba(255,140,20,0.55)");
          g.addColorStop(1, "rgba(255,120,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, 9, 0, 6.283);
          ctx.fill();
        }
      }
      ctx.restore();
    };

    let prev = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);

      // Hiutaleet
      ctx.fillStyle = "#fff";
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt * (0.6 + f.r * 0.25);
        const x = f.x + Math.sin(t * 0.6 + f.ph) * f.sw;
        if (bar && x > bar.l && x < bar.r) {
          const c = Math.max(0, Math.min(snow.length - 1, Math.floor((x - bar.l) / COL)));
          if (f.y >= bar.top + base[c] - snow[c] && f.y < bar.top + bar.R) {
            deposit(x, 20 + f.r * 14);
            flakes[i] = make(true);
            continue;
          }
        }
        if (f.y > h + 5) flakes[i] = make(true);
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, 6.283);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (bar) {
        for (let k = 0; k < 4; k++) relax();

        // Aura lähtee, kun lunta on kertynyt tarpeeksi
        if (!plow && avg() > PLOW_AT) startPlow();
        const p = plow as Plow | null;
        if (p) {
          const front = p.x;
          p.x += p.dir * PLOW_SPEED * dt;
          p.dist += PLOW_SPEED * dt;
          const nf = p.x;
          // Auran edestä lumi siirtyy kasaan
          const a = Math.floor((Math.min(front, nf) - bar.l) / COL);
          const b = Math.ceil((Math.max(front, nf) - bar.l) / COL);
          for (let i = Math.max(0, a); i <= Math.min(snow.length - 1, b); i++) {
            p.carry += snow[i] * COL;
            snow[i] = 0;
          }
          // Palkin päässä kasa putoaa alas
          const past = p.dir > 0 ? nf > bar.r : nf < bar.l;
          if (past && !p.dumped) {
            p.dumped = true;
            const n = Math.min(45, Math.round(p.carry / 18));
            for (let k = 0; k < n; k++) {
              chunks.push({
                x: (p.dir > 0 ? bar.r : bar.l) + p.dir * Math.random() * 10,
                y: bar.top - Math.random() * 12,
                vx: p.dir * (25 + Math.random() * 55),
                vy: -10 - Math.random() * 40,
                r: 1.2 + Math.random() * 2.4,
              });
            }
            p.carry = 0;
          }
          if (p.dir > 0 ? p.x - plowLen > w + 10 : p.x + plowLen < -10) plow = null;
        }

        // Lumikerros
        const n = snow.length;
        let any = false;
        for (let i = 0; i < n; i++) if (snow[i] > 0.3) any = true;
        if (any) {
          const g = ctx.createLinearGradient(0, bar.top - 18, 0, bar.top);
          g.addColorStop(0, "#ffffff");
          g.addColorStop(1, "#dbe4ef");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(bar.l, bar.top + base[0]);
          let px = bar.l;
          let py = bar.top + base[0] - snow[0];
          ctx.lineTo(px, py);
          for (let i = 1; i < n; i++) {
            const x = bar.l + i * COL + COL / 2;
            const y = bar.top + base[i] - snow[i];
            ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
            px = x;
            py = y;
          }
          ctx.lineTo(bar.l + n * COL, bar.top + base[n - 1]);
          for (let i = n - 1; i >= 0; i--) ctx.lineTo(bar.l + i * COL + COL / 2, bar.top + base[i]);
          ctx.closePath();
          ctx.fill();
        }
        if (plow) drawPlow(plow, t);
      }

      // Palkilta putoavat lumipaakut
      if (chunks.length) {
        ctx.fillStyle = "#eef3f9";
        for (let i = chunks.length - 1; i >= 0; i--) {
          const c = chunks[i];
          c.vy += 520 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          if (c.y > h + 10) {
            chunks.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.r, 0, 6.283);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(barTimer);
      window.removeEventListener("resize", size);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}
