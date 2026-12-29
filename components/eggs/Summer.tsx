"use client";

import { useEffect, useRef } from "react";
import { createStage, drawWheel, fullCanvas, lin, SIDE, UP, DOWN } from "./barStage";

/**
 * Kesä: alapalkin päälle kasvaa nurmikkoa ja voikukkia. Kun ruoho on tarpeeksi pitkää, robottiruohonleikkuri
 * ajaa palkin päästä päähän pyöristettyjä reunoja pitkin. Leikattu ruoho lentää silppuna, ja voikukkien
 * haituvat irtoavat leijumaan. Kesäperhoset lepattavat näytöllä ja käyvät istumassa voikukissa.
 */

const COL = 3;
const MOW_AT = 3.8;
const SPEED = 46;
const REAR = 22;
const FRONT = 5;
/** Leikkurin koko */
const K = 1.35;

type Clip = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  col: string;
  life: number;
  rest: boolean;
};
type Flower = { x: number; h: number; age: number; hx: number; hy: number };
type Fly = {
  sp: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ph: number;
  state: "fly" | "land" | "sit";
  target: Flower | null;
  until: number;
  wx: number;
  wy: number;
};

/** Kesäperhoset ylhäältä katsottuna: siivet oikealle puolelle, ruumis x = 0, pää ylöspäin */
const SPECIES = [
  // Sitruunaperhonen
  { fore: "#f6e45a", hind: "#efd94a", edge: "#c9b23a", spot: "#e88a2a", band: null, tip: null, body: "#4a4420" },
  // Nokkosperhonen
  { fore: "#e8692c", hind: "#d9572a", edge: "#2a1a14", spot: "#1a1410", band: null, tip: "#f1e6c8", body: "#2a1e18" },
  // Amiraali
  { fore: "#1d1a1c", hind: "#211d20", edge: "#0e0c0d", spot: null, band: "#e8452c", tip: "#f2efe8", body: "#151214" },
];
function wingSprite(sp: (typeof SPECIES)[number], dpr: number) {
  const S = 14;
  const c = document.createElement("canvas");
  c.width = Math.ceil(S * dpr);
  c.height = Math.ceil(S * 2 * dpr);
  const g = c.getContext("2d");
  if (!g) return c;
  g.setTransform(dpr, 0, 0, dpr, 0, S * dpr);
  // Takasiipi
  g.fillStyle = sp.hind;
  g.beginPath();
  g.moveTo(0.4, 0.5);
  g.bezierCurveTo(5, 0, 10, 2.5, 9.5, 6);
  g.bezierCurveTo(9, 9.5, 4.5, 10.5, 1.2, 7);
  g.closePath();
  g.fill();
  // Etusiipi
  g.fillStyle = sp.fore;
  g.beginPath();
  g.moveTo(0.4, 0.8);
  g.bezierCurveTo(2, -4, 8, -10, 12.5, -10);
  g.bezierCurveTo(13.5, -6, 11, -1, 7, 1.2);
  g.bezierCurveTo(4.5, 2, 2, 1.8, 0.4, 0.8);
  g.closePath();
  g.fill();
  if (sp.band) {
    g.strokeStyle = sp.band;
    g.lineWidth = 1.7;
    g.beginPath();
    g.moveTo(4.5, -6.2);
    g.quadraticCurveTo(8, -3.5, 10, -0.2);
    g.stroke();
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(3.5, 8.6);
    g.quadraticCurveTo(8, 8.4, 9.2, 5);
    g.stroke();
  }
  if (sp.spot) {
    g.fillStyle = sp.spot;
    const spots = sp.tip
      ? [
          [5, -4, 1.1],
          [7.6, -6.4, 0.9],
          [4, -1, 0.8],
        ]
      : [
          [6.5, -4.5, 0.7],
          [5, 4.5, 0.6],
        ];
    for (const [x, y, r] of spots) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  }
  if (sp.tip) {
    g.fillStyle = sp.tip;
    for (const [x, y] of [
      [11.2, -8.6],
      [10, -7.6],
      [11.9, -6.8],
    ]) {
      g.beginPath();
      g.arc(x, y, 0.5, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Reunat ja juurivarjo
  g.strokeStyle = sp.edge;
  g.lineWidth = 0.5;
  g.beginPath();
  g.moveTo(12.5, -10);
  g.bezierCurveTo(13.5, -6, 11, -1, 7, 1.2);
  g.moveTo(9.5, 6);
  g.bezierCurveTo(9, 9.5, 4.5, 10.5, 1.2, 7);
  g.stroke();
  const root = g.createRadialGradient(0, 0.5, 0, 0, 0.5, 5);
  root.addColorStop(0, "rgba(0,0,0,0.35)");
  root.addColorStop(1, "rgba(0,0,0,0)");
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = root;
  g.fillRect(0, -10, 6, 20);
  return c;
}
type Seed = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ph: number;
  life: number;
  /** Koon indeksi (0–2) */
  sc: number;
};
type Mower = { u: number; dir: 1 | -1 };

/** Robottileikkuri: etupää (0,0), katse +x */
function drawMower(c: CanvasRenderingContext2D, a: number, t: number) {
  const sh = c.createRadialGradient(-14, 0, 0, -14, 0, 18);
  sh.addColorStop(0, "rgba(0,0,0,0.45)");
  sh.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = sh;
  c.beginPath();
  c.ellipse(-14, 0, 18, 2, 0, 0, Math.PI * 2);
  c.fill();
  // Helma
  c.fillStyle = "#1c1f24";
  c.beginPath();
  c.roundRect(-29, -4.6, 28.5, 2.6, 1);
  c.fill();
  // Kuori: matala, virtaviivainen
  c.fillStyle = lin(c, 0, -12, 0, -3, [
    [0, "#ffffff"],
    [0.45, "#e7eaee"],
    [1, "#9aa3ad"],
  ]);
  c.beginPath();
  c.moveTo(-29.5, -3.6);
  c.quadraticCurveTo(-30, -9.5, -23, -11);
  c.lineTo(-10, -11.4);
  c.quadraticCurveTo(-3.5, -11.2, -0.6, -6.2);
  c.lineTo(0, -3.6);
  c.closePath();
  c.fill();
  // Kiiltoheijastus
  c.fillStyle = "rgba(255,255,255,0.7)";
  c.beginPath();
  c.moveTo(-24, -10.2);
  c.quadraticCurveTo(-16, -11.2, -9, -10.6);
  c.lineTo(-10, -9.8);
  c.quadraticCurveTo(-17, -10.3, -24, -9.4);
  c.closePath();
  c.fill();
  // Lime-raita
  c.strokeStyle = "#8fdc3c";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(-28.8, -5.6);
  c.lineTo(-1.2, -5.6);
  c.stroke();
  // Kansi-ikkuna, LED-palkki ja stop-painike
  c.fillStyle = "#23272e";
  c.beginPath();
  c.roundRect(-20, -12.6, 9, 1.8, 0.9);
  c.fill();
  const on = 0.6 + 0.4 * Math.sin(t * 3);
  c.fillStyle = `rgba(80,255,170,${on})`;
  c.beginPath();
  c.roundRect(-19, -12.2, 7 * (0.4 + 0.6 * ((t * 0.5) % 1)), 1, 0.5);
  c.fill();
  c.fillStyle = "#e5322d";
  c.beginPath();
  c.arc(-7.5, -11, 1.3, 0, Math.PI * 2);
  c.fill();
  // Etutunnistin
  c.fillStyle = "#14171b";
  c.beginPath();
  c.roundRect(-2.6, -8, 1.6, 2.6, 0.6);
  c.fill();
  // Pyörät: iso taka, pieni etu
  drawWheel(c, -REAR, 4.4, a, "#9aa3ad");
  drawWheel(c, -FRONT, 2.4, a * 1.8, "#9aa3ad");
}

export default function Summer() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const full = fullCanvas(cv, ctx, dpr);
    const st = createStage(dpr);

    let grass = new Float32Array(0);
    let rate = new Float32Array(0);
    let maxG = new Float32Array(0);
    let cols = 0;
    const flowers: Flower[] = [];
    const clips: Clip[] = [];
    const seeds: Seed[] = [];
    let mower: Mower | null = null;
    let nextDir: 1 | -1 = 1;
    let nextFlower = 3;
    // Haituva valmiiksi piirrettynä: hento hahtuvasäteikkö, varsi ja siemen
    const SP = 40;
    const seedImg = document.createElement("canvas");
    seedImg.width = seedImg.height = SP * 2;
    {
      const g = seedImg.getContext("2d");
      if (g) {
        g.scale(2, 2);
        const cx = SP / 2;
        const cy = SP * 0.34;
        const halo = g.createRadialGradient(cx, cy, 0, cx, cy, 9);
        halo.addColorStop(0, "rgba(255,255,255,0.22)");
        halo.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = halo;
        g.beginPath();
        g.arc(cx, cy, 9, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "rgba(255,255,255,0.8)";
        g.lineWidth = 0.35;
        g.beginPath();
        for (let i = 0; i < 22; i++) {
          const an = -Math.PI / 2 + (i / 21 - 0.5) * Math.PI * 1.25;
          const L = 7 + (i % 3) * 0.6;
          g.moveTo(cx, cy);
          g.lineTo(cx + Math.cos(an) * L, cy + Math.sin(an) * L);
        }
        g.stroke();
        g.fillStyle = "rgba(255,255,255,0.9)";
        for (let i = 0; i < 22; i++) {
          const an = -Math.PI / 2 + (i / 21 - 0.5) * Math.PI * 1.25;
          const L = 7 + (i % 3) * 0.6;
          g.beginPath();
          g.arc(cx + Math.cos(an) * L, cy + Math.sin(an) * L, 0.45, 0, Math.PI * 2);
          g.fill();
        }
        g.strokeStyle = "rgba(240,240,230,0.85)";
        g.lineWidth = 0.4;
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(cx, cy + 8);
        g.stroke();
        g.fillStyle = "#b08a52";
        g.beginPath();
        g.ellipse(cx, cy + 9.6, 0.7, 1.8, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    // Valmiit kuvat kolmessa koossa ja yhdeksässä kulmassa: ruudussa vain kopioidaan, ei käännetä eikä skaalata
    const SIZES = [0.75, 1.0, 1.3];
    const ANG = 9;
    const variants = SIZES.map((sc) =>
      Array.from({ length: ANG }, (_, k) => {
        const rot = (k / (ANG - 1) - 0.5) * 0.9;
        const n = Math.ceil(SP * sc * dpr);
        const c = document.createElement("canvas");
        c.width = c.height = n;
        const g = c.getContext("2d");
        if (g) {
          g.translate(n / 2, n * 0.34);
          g.rotate(rot);
          g.drawImage(seedImg, -n / 2, -n * 0.34, n, n);
        }
        return c;
      }),
    );

    const ensure = () => {
      if (!st) return;
      const n = Math.max(0, Math.floor(st.bw / COL));
      if (n === cols) return;
      cols = n;
      grass = new Float32Array(n);
      rate = new Float32Array(n);
      maxG = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        rate[i] = 0.25 + Math.random() * 0.4;
        maxG[i] = 6 + Math.random() * 3.5;
      }
    };
    // Kesäperhoset
    const wings = SPECIES.map((sp) => wingSprite(sp, dpr));
    const now0 = performance.now() / 1000;
    const flies: Fly[] = [0, 1, 2, 0].map((sp, i) => ({
      sp,
      x: -30,
      y: 0,
      vx: 0,
      vy: 0,
      ph: Math.random() * 6.3,
      state: "fly",
      target: null,
      until: now0 + 1 + i * 2.5,
      wx: 0,
      wy: 0,
    }));
    const flat = (x: number) => !!st && x > st.inset + 2 && x < st.bw - st.inset - 2;
    const releaseSeeds = (sx: number, sy: number, n: number) => {
      for (let k = 0; k < n && seeds.length < 60; k++)
        seeds.push({
          x: sx,
          y: sy,
          vx: 10 + Math.random() * 25,
          vy: -10 - Math.random() * 18,
          ph: Math.random() * 6,
          life: 7 + Math.random() * 4,
          sc: Math.floor(Math.random() * 2),
        });
    };

    // Ruoho piirretään omalle pinnalleen joka toisessa ruudussa (huojunta näyttää silti sulavalta)
    const gcv = document.createElement("canvas");
    const gc = gcv.getContext("2d");
    let fn = 0;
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
      const wind = Math.sin(t * 0.7) * 0.6 + Math.sin(t * 1.9) * 0.4;

      if (onBar && rect && st && st.begin()) {
        ensure();
        const lc = st.lc;
        // Kasvu
        let sum = 0;
        let cnt = 0;
        for (let i = 0; i < cols; i++) {
          const x = i * COL + COL / 2;
          if (!flat(x)) continue;
          grass[i] = Math.min(maxG[i], grass[i] + rate[i] * dt);
          sum += grass[i];
          cnt++;
        }
        nextFlower -= dt;
        if (nextFlower <= 0) {
          nextFlower = 5 + Math.random() * 4;
          if (flowers.length < 3)
            flowers.push({
              x: st.inset + 10 + Math.random() * (st.bw - 2 * st.inset - 20),
              h: 0,
              age: 0,
              hx: 0,
              hy: 0,
            });
        }
        if (!mower && cnt && sum / cnt > MOW_AT) {
          mower = { u: REAR * K, dir: nextDir };
          nextDir = nextDir > 0 ? -1 : 1;
        }

        // Leikkuri
        const m = mower as Mower | null;
        if (m) {
          m.u += SPEED * dt;
          const { ox, oy } = st.pose(m.u, REAR * K, FRONT * K);
          if (oy < 0.6) {
            const a = ox - 27 * K;
            const b = ox;
            const r0 = m.dir > 0 ? a : st.bw - b;
            const r1 = m.dir > 0 ? b : st.bw - a;
            for (let i = Math.max(0, Math.floor(r0 / COL)); i <= Math.min(cols - 1, Math.ceil(r1 / COL)); i++) {
              const cut = grass[i] - 0.7;
              if (cut <= 0) continue;
              grass[i] = 0.7;
              const x = i * COL + COL / 2;
              if (Math.random() < cut * 0.35 && clips.length < 160) {
                clips.push({
                  x,
                  y: -2,
                  vx: -m.dir * (15 + Math.random() * 45) + (Math.random() - 0.5) * 20,
                  vy: -45 - Math.random() * 55,
                  r: 0.6 + Math.random() * 0.6,
                  col: ["#5aa845", "#3f8f3a", "#7cc456"][(Math.random() * 3) | 0],
                  life: 1.4,
                  rest: false,
                });
              }
            }
            for (let k = flowers.length - 1; k >= 0; k--) {
              const fl = flowers[k];
              if (fl.x < r0 - 1 || fl.x > r1 + 1) continue;
              if (fl.age > 16) releaseSeeds(rect.left + fl.x, rect.top - fl.h, 12);
              else if (fl.age > 4)
                for (let q = 0; q < 6; q++)
                  clips.push({
                    x: fl.x,
                    y: -fl.h * 0.6,
                    vx: (Math.random() - 0.5) * 60,
                    vy: -40 - Math.random() * 40,
                    r: 0.8,
                    col: "#ffd21f",
                    life: 1.4,
                    rest: false,
                  });
              flowers.splice(k, 1);
            }
          }
          if (m.u - FRONT * K > st.total()) mower = null;
        }

        // Ruoho: kolme sävyä, korret huojuvat tuulessa
        const gw = (st.bw + SIDE * 2) * dpr;
        const gh = (UP + 2) * dpr;
        if (gc && (gcv.width !== Math.round(gw) || gcv.height !== Math.round(gh))) {
          gcv.width = Math.round(gw);
          gcv.height = Math.round(gh);
          fn = 0;
        }
        if (gc && fn++ % 2 === 0) {
          gc.setTransform(dpr, 0, 0, dpr, 0, 0);
          gc.clearRect(0, 0, st.bw + SIDE * 2, UP + 2);
          const shades = ["#3d8a37", "#57a443", "#2e7230"];
          gc.lineWidth = 1.2;
          for (let s = 0; s < 3; s++) {
            gc.strokeStyle = shades[s];
            gc.beginPath();
            for (let i = s; i < cols; i += 3) {
              const g = grass[i];
              if (g < 0.4) continue;
              const x = SIDE + i * COL + COL / 2;
              const sw = (Math.sin(t * 1.6 + i * 0.35) * 0.6 + wind) * g * 0.18;
              gc.moveTo(x, UP);
              gc.lineTo(x + sw, UP - g);
              gc.moveTo(x + 1.4, UP);
              gc.lineTo(x + 1.4 + sw * 0.8, UP - g * 0.75);
            }
            gc.stroke();
          }
        }
        if (gc) lc.drawImage(gcv, 0, 0, st.bw + SIDE * 2, UP + 2);
        // Voikukat: nuppu → keltainen kukka → haituvapallo
        for (let k = flowers.length - 1; k >= 0; k--) {
          const fl = flowers[k];
          fl.age += dt;
          fl.h = Math.min(12 + (k % 3), fl.h + dt * 5);
          const sw = wind * 1.2 + Math.sin(t * 1.3 + fl.x) * 0.5;
          const x = SIDE + fl.x;
          const tx = x + sw;
          const ty = UP - fl.h;
          fl.hx = tx - SIDE;
          fl.hy = ty - UP;
          lc.strokeStyle = "#4d8f2f";
          lc.lineWidth = 0.9;
          lc.beginPath();
          lc.moveTo(x, UP);
          lc.quadraticCurveTo(x, UP - fl.h * 0.5, tx, ty);
          lc.stroke();
          if (fl.age < 4) {
            lc.fillStyle = "#5c9c34";
            lc.beginPath();
            lc.ellipse(tx, ty, 1.3, 2, 0, 0, Math.PI * 2);
            lc.fill();
          } else if (fl.age < 16) {
            const g = lc.createRadialGradient(tx, ty, 0, tx, ty, 2.9);
            g.addColorStop(0, "#f0a000");
            g.addColorStop(0.5, "#ffcc14");
            g.addColorStop(1, "#ffe066");
            lc.fillStyle = g;
            lc.beginPath();
            for (let p = 0; p < 12; p++) {
              const an = (p / 12) * Math.PI * 2;
              const rr = p % 2 ? 2.2 : 2.9;
              lc.lineTo(tx + Math.cos(an) * rr, ty + Math.sin(an) * rr);
            }
            lc.closePath();
            lc.fill();
          } else {
            lc.strokeStyle = "rgba(255,255,255,0.75)";
            lc.lineWidth = 0.4;
            lc.beginPath();
            for (let p = 0; p < 14; p++) {
              const an = (p / 14) * Math.PI * 2;
              lc.moveTo(tx, ty);
              lc.lineTo(tx + Math.cos(an) * 3.4, ty + Math.sin(an) * 3.4);
            }
            lc.stroke();
            lc.fillStyle = "rgba(255,255,255,0.35)";
            lc.beginPath();
            lc.arc(tx, ty, 3.4, 0, Math.PI * 2);
            lc.fill();
            // Tuuli irrottaa haituvat lopulta itsestään
            if (fl.age > 26) {
              releaseSeeds(rect.left + fl.x, rect.top - fl.h, 12);
              flowers.splice(k, 1);
            }
          }
        }
        // Leikkuri ruohon edessä
        if (m && mower) {
          const { ox, oy, ang } = st.pose(m.u, REAR * K, FRONT * K);
          const fade = Math.max(0, Math.min(1, Math.min(m.u - REAR * K, st.total() - (m.u - FRONT * K)) / 16));
          lc.save();
          lc.globalAlpha = fade;
          lc.translate(SIDE + (m.dir > 0 ? 0 : st.bw), UP);
          lc.scale(m.dir, 1);
          lc.translate(ox, oy);
          lc.rotate(ang);
          lc.scale(K, K);
          drawMower(lc, m.u / (4.4 * K), t);
          lc.restore();
        }
        // Silppu: lentää, laskeutuu nurmelle ja haalistuu; reunoilta putoaa alas
        for (let i = clips.length - 1; i >= 0; i--) {
          const c = clips[i];
          if (!c.rest) {
            c.vy += 380 * dt;
            c.x += c.vx * dt;
            c.y += c.vy * dt;
            if (c.vy > 0 && c.y >= 0 && flat(c.x)) {
              c.y = 0;
              c.rest = true;
            }
          } else c.life -= dt;
          if (c.life <= 0 || c.y > st.bh + DOWN) {
            clips.splice(i, 1);
            continue;
          }
          lc.globalAlpha = Math.min(1, c.life);
          lc.fillStyle = c.col;
          lc.fillRect(SIDE + c.x - c.r, UP + c.y - c.r * 0.5, c.r * 2, c.r);
        }
        lc.globalAlpha = 1;
      }

      // Haituvat (koko näytöllä)
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = seeds.length - 1; i >= 0; i--) {
        const s = seeds[i];
        s.life -= dt;
        s.vx += (wind * 14 - (s.vx - 20) * 0.3) * dt;
        s.vy += (-4 - s.vy) * 0.4 * dt;
        s.x += (s.vx + Math.sin(t * 1.3 + s.ph) * 9) * dt;
        s.y += (s.vy + Math.cos(t * 1.1 + s.ph) * 7) * dt;
        if (s.life <= 0 || s.x > w + 30 || s.y < -30) {
          seeds.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.min(1, s.life / 1.5) * (0.6 + 0.15 * s.sc);
        const rot = Math.sin(t * 1.6 + s.ph) * 0.35 + (s.vx - 20) * 0.01;
        const k = Math.max(0, Math.min(ANG - 1, Math.round((rot / 0.9 + 0.5) * (ANG - 1))));
        const img = variants[s.sc][k];
        ctx.drawImage(img, Math.round(s.x * dpr - img.width / 2), Math.round(s.y * dpr - img.height * 0.34));
      }
      ctx.globalAlpha = 1;

      // Kesäperhoset: lepattavat näytöllä ja käyvät istumassa palkin keltaisissa voikukissa
      const bloom = (fl: Flower | null) => !!fl && flowers.includes(fl) && fl.age > 4 && fl.age < 16;
      for (const f of flies) {
        if (f.state === "fly" && f.x < -20) {
          if (t < f.until || w === 0) continue;
          f.x = Math.random() < 0.5 ? -15 : w + 15;
          f.y = h * (0.2 + Math.random() * 0.5);
          f.wx = w * (0.15 + Math.random() * 0.7);
          f.wy = h * (0.15 + Math.random() * 0.65);
        }
        if (f.state === "fly" && (Math.hypot(f.wx - f.x, f.wy - f.y) < 30 || Math.random() < 0.004)) {
          // Uusi kohde: välillä keltainen voikukka palkilla
          const open = flowers.filter((fl) => bloom(fl) && !flies.some((o) => o !== f && o.target === fl));
          if (onBar && open.length && Math.random() < 0.45) {
            f.target = open[(Math.random() * open.length) | 0];
            f.state = "land";
          } else {
            f.wx = w * (0.1 + Math.random() * 0.8);
            f.wy = h * (0.12 + Math.random() * 0.68);
          }
        }
        let tx = f.wx;
        let ty = f.wy;
        if (f.state !== "fly") {
          if (!rect || !bloom(f.target) || (f.state === "sit" && t > f.until)) {
            f.state = "fly";
            f.target = null;
            f.vy = -40;
            f.wx = w * (0.1 + Math.random() * 0.8);
            f.wy = h * (0.15 + Math.random() * 0.5);
            tx = f.wx;
            ty = f.wy;
          } else if (f.target) {
            tx = rect.left + f.target.hx;
            ty = rect.top + f.target.hy - 2.5;
          }
        }
        if (f.state === "sit") {
          f.x = tx;
          f.y = ty;
          f.vx = f.vy = 0;
        } else {
          // Lepattava lento: ohjaus kohti kohdetta ja epäsäännöllinen pomppiminen
          const dx = tx - f.x;
          const dy = ty - f.y;
          const d = Math.hypot(dx, dy) || 1;
          const v = f.state === "land" ? Math.min(70, 20 + d) : 55;
          f.vx += ((dx / d) * v - f.vx) * 2.2 * dt;
          f.vy += ((dy / d) * v - f.vy) * 2.2 * dt + (f.state === "land" && d < 40 ? 0 : Math.sin(t * 7 + f.ph) * 160 * dt);
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          if (f.state === "land" && d < 3) {
            f.state = "sit";
            f.until = t + 3 + Math.random() * 4;
          }
        }
        // Siipien asento: lennossa nopea lyönti, istuessa hidas avautuminen
        const flap = f.state === "sit" ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.8 + f.ph)) : 0.15 + 0.85 * Math.abs(Math.sin(t * 13 + f.ph));
        const ang = f.state === "sit" ? 0 : Math.atan2(f.vy, f.vx) + Math.PI / 2;
        const img = wings[f.sp];
        const sc = 1.05;
        const co = Math.cos(ang) * dpr * sc;
        const si = Math.sin(ang) * dpr * sc;
        const W = img.width / dpr;
        const H = img.height / dpr;
        for (const side of [1, -1]) {
          const k = side * flap;
          ctx.setTransform(co * k, si * k, -si, co, f.x * dpr, f.y * dpr);
          ctx.drawImage(img, 0, -H / 2, W, H);
        }
        // Ruumis ja tuntosarvet
        const sp = SPECIES[f.sp];
        ctx.setTransform(co, si, -si, co, f.x * dpr, f.y * dpr);
        ctx.fillStyle = sp.body;
        ctx.beginPath();
        ctx.ellipse(0, 1.5, 0.9, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = sp.body;
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.moveTo(-0.3, -3.2);
        ctx.lineTo(-2, -7);
        ctx.moveTo(0.3, -3.2);
        ctx.lineTo(2, -7);
        ctx.stroke();
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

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
