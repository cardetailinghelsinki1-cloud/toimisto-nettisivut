"use client";

import { useEffect, useRef } from "react";

/** Lumikerroksen sarakkeen leveys (px) */
const COL = 3;
/** Kun lunta on palkilla keskimäärin näin paljon (px), lumiaura lähtee liikkeelle */
const PLOW_AT = 2.5;
const PLOW_SPEED = 70;
/** Hangen suurin kaltevuus sarakkeiden välillä (px): pieni arvo = pehmeä, tasainen kerros */
const SLOPE = 0.45;
const SPREAD = 7;
const WTS = (() => {
  const w = Array.from({ length: SPREAD * 2 + 1 }, (_, k) => Math.exp(-((k - SPREAD) ** 2) / (2 * (SPREAD / 2) ** 2)));
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map((v) => v / sum);
})();
/** Lumikerroksen piirtopinta palkin sisällä: tilaa palkin yläpuolella, sivuilla ja alapuolella */
const UP = 60;
const SIDE = 70;
const DOWN = 40;
/** Auran mittakaava (piirrosyksikkö -> px) */
const S = 0.9;

type Flake = { x: number; y: number; r: number; vy: number; sw: number; ph: number; a: number };
type Chunk = { x: number; y: number; vx: number; vy: number; r: number };
/** u = matka palkin ääriviivaa pitkin ajosuunnassa, bx = terän kärjen paikka (ajosuunnan koordinaateissa) */
type Plow = { u: number; dir: 1 | -1; carry: number; dumped: boolean; bx: number; acc: number };

/** Auran runko piirrosyksiköissä: etu oikealla, terän etureunan alakulma (0,0), maa y = 0 */
function drawBody(c: CanvasRenderingContext2D) {
  const lg = (x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    return g;
  };
  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  };
  const paint = (y0: number, y1: number) =>
    lg(0, y0, 0, y1, [
      [0, "#ffb347"],
      [0.35, "#f08a12"],
      [1, "#b85a00"],
    ]);

  // Varjo maassa
  const sh = c.createRadialGradient(-28, 0, 0, -28, 0, 30);
  sh.addColorStop(0, "rgba(0,0,0,0.45)");
  sh.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = sh;
  c.beginPath();
  c.ellipse(-28, 0, 30, 2.6, 0, 0, Math.PI * 2);
  c.fill();

  // Runko ja työntökehys
  c.fillStyle = lg(0, -13, 0, -7, [
    [0, "#3a3e46"],
    [1, "#17191d"],
  ]);
  rr(-52, -13, 42, 5.5, 1.2);
  c.fill();
  c.strokeStyle = "#1c1e22";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(-14, -9);
  c.lineTo(-5, -5);
  c.stroke();

  // Pakoputki
  c.fillStyle = lg(-50, 0, -48, 0, [
    [0, "#8d939b"],
    [0.5, "#f2f4f7"],
    [1, "#6f757d"],
  ]);
  rr(-50.2, -31, 1.8, 10, 0.6);
  c.fill();
  c.fillStyle = "#2a2c30";
  rr(-50.6, -31.8, 2.6, 1.4, 0.5);
  c.fill();

  // Moottoritila takana
  c.fillStyle = paint(-23, -11);
  rr(-55, -23, 19, 12, 2.4);
  c.fill();
  c.fillStyle = "rgba(0,0,0,0.35)";
  for (let i = 0; i < 4; i++) c.fillRect(-53 + i * 3.2, -20, 1.6, 5);

  // Ohjaamo
  c.fillStyle = paint(-38, -17);
  rr(-41, -38, 18, 21, 3);
  c.fill();
  // Ikkuna: taivaan heijastus ylhäällä, tummuu alaspäin
  c.fillStyle = lg(-39, -36, -27, -21, [
    [0, "#cfe6f7"],
    [0.45, "#5f88a8"],
    [1, "#1b2a3a"],
  ]);
  c.beginPath();
  c.moveTo(-39, -36);
  c.lineTo(-28, -36);
  c.quadraticCurveTo(-25.4, -36, -25.2, -33);
  c.lineTo(-24.8, -21.5);
  c.lineTo(-39, -21.5);
  c.closePath();
  c.fill();
  // Heijastusjuova lasissa
  c.fillStyle = "rgba(255,255,255,0.32)";
  c.beginPath();
  c.moveTo(-36, -36);
  c.lineTo(-33.2, -36);
  c.lineTo(-38.4, -25);
  c.lineTo(-39, -27.5);
  c.closePath();
  c.fill();
  // Ovenkarmi ja kahva
  c.fillStyle = "#1d2026";
  c.fillRect(-32.4, -36, 0.9, 14.5);
  c.fillRect(-30, -19.6, 3, 0.9);
  // Katto
  c.fillStyle = lg(0, -40, 0, -37, [
    [0, "#3b3f47"],
    [1, "#15171b"],
  ]);
  rr(-42.2, -40, 20.4, 2.6, 1.2);
  c.fill();
  // Peili
  c.fillStyle = "#1d2026";
  c.fillRect(-23.2, -31, 2.6, 0.8);
  rr(-21.2, -33.4, 1.6, 4.2, 0.6);
  c.fill();

  // Konepelti
  c.fillStyle = paint(-21, -11);
  rr(-31, -20.5, 20, 9.5, 2.6);
  c.fill();
  // Pellin valoheijastus
  c.fillStyle = "rgba(255,240,210,0.35)";
  rr(-29.5, -19.8, 15, 1.1, 0.5);
  c.fill();
  // Säleikkö ja ajovalo
  c.fillStyle = "#1a1c20";
  rr(-12.6, -18.6, 1.8, 7, 0.6);
  c.fill();
  c.fillStyle = "#fffbe8";
  rr(-12.9, -19.2, 2.2, 2.2, 0.7);
  c.fill();
  const hl = c.createRadialGradient(-11.6, -18.1, 0, -11.6, -18.1, 6);
  hl.addColorStop(0, "rgba(255,250,225,0.7)");
  hl.addColorStop(1, "rgba(255,250,225,0)");
  c.fillStyle = hl;
  c.beginPath();
  c.arc(-11.6, -18.1, 6, 0, Math.PI * 2);
  c.fill();

  // Hydrauliikka: tumma sylinteri ja kromattu mäntä
  c.lineCap = "round";
  c.strokeStyle = "#202227";
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(-13, -13);
  c.lineTo(-9, -11);
  c.stroke();
  c.strokeStyle = "#e6e9ee";
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(-9.5, -11.2);
  c.lineTo(-5.5, -9.6);
  c.stroke();

  // Aurausterä: kaareva levy
  c.fillStyle = lg(-9, -18, 0, 0, [
    [0, "#ffbf5a"],
    [0.5, "#ef860f"],
    [1, "#a85000"],
  ]);
  c.beginPath();
  c.moveTo(0.6, 0);
  c.quadraticCurveTo(-7.5, -8.5, -0.6, -18);
  c.lineTo(-3.6, -18.6);
  c.quadraticCurveTo(-10.8, -8.5, -4, 0);
  c.closePath();
  c.fill();
  // Varoitusraidat terän yläreunassa
  c.save();
  c.beginPath();
  c.moveTo(-0.6, -18);
  c.lineTo(-3.6, -18.6);
  c.lineTo(-4.6, -15.6);
  c.lineTo(-1.8, -15.2);
  c.closePath();
  c.clip();
  c.fillStyle = "#16171a";
  for (let i = -3; i < 3; i++) {
    c.beginPath();
    c.moveTo(-6 + i * 2.4, -15);
    c.lineTo(-4.8 + i * 2.4, -15);
    c.lineTo(-2.4 + i * 2.4, -19);
    c.lineTo(-3.6 + i * 2.4, -19);
    c.fill();
  }
  c.restore();
  // Teräksinen leikkuuterä
  c.fillStyle = lg(0, -1.6, 0, 0, [
    [0, "#d9dde3"],
    [1, "#6b7179"],
  ]);
  rr(-4.6, -1.6, 6, 1.6, 0.4);
  c.fill();
}

/** Pyörä (pyörii ajomatkan mukaan) */
function drawWheel(c: CanvasRenderingContext2D, x: number, a: number) {
  const y = -7;
  const t = c.createRadialGradient(x - 1.5, y - 1.5, 1, x, y, 7.4);
  t.addColorStop(0, "#3a3b40");
  t.addColorStop(1, "#0c0c0e");
  c.fillStyle = t;
  c.beginPath();
  c.arc(x, y, 7.2, 0, Math.PI * 2);
  c.fill();
  // Renkaan kuviointi
  c.fillStyle = "#050506";
  for (let i = 0; i < 14; i++) {
    const k = a + (i / 14) * Math.PI * 2;
    c.save();
    c.translate(x + Math.cos(k) * 7, y + Math.sin(k) * 7);
    c.rotate(k);
    c.fillRect(-0.7, -0.9, 1.4, 1.8);
    c.restore();
  }
  // Vanne
  const r = c.createLinearGradient(x, y - 4, x, y + 4);
  r.addColorStop(0, "#e3e6ea");
  r.addColorStop(1, "#7b818a");
  c.fillStyle = r;
  c.beginPath();
  c.arc(x, y, 4, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#3b3e44";
  for (let i = 0; i < 5; i++) {
    const k = a + (i / 5) * Math.PI * 2;
    c.beginPath();
    c.arc(x + Math.cos(k) * 2.4, y + Math.sin(k) * 2.4, 0.55, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "#2a2c31";
  c.beginPath();
  c.arc(x, y, 1.1, 0, Math.PI * 2);
  c.fill();
}

/**
 * Talvi: hiljainen lumisade. Puhelimella lumi kertyy alapalkin päälle kerrokseksi; palkin pyöristetyltä
 * reunalta lumi putoaa heti alas. Kun kerros on tarpeeksi paksu, pieni lumiaura puskee lumen palkilta.
 * Lumikerros ja aura piirretään omalle pinnalleen alapalkin sisään, joten ne liikkuvat aina palkin mukana.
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

    // Hiutaleet valmiiksi piirrettyinä kuvina (koko ja läpinäkyvyys porrastettuina): yksi kuvan kopiointi per hiutale
    // on paljon kevyempi kuin ympyräpolku, täyttö ja läpinäkyvyyden vaihto joka ruudussa
    const RS = 8;
    const AS = 4;
    const sprites: HTMLCanvasElement[] = [];
    for (let ri = 0; ri < RS; ri++) {
      const r = 1 + (ri / (RS - 1)) * 2.4;
      for (let ai = 0; ai < AS; ai++) {
        const a = 0.4 + (ai / (AS - 1)) * 0.45;
        const c = document.createElement("canvas");
        const px = Math.ceil(r * 2 * dpr) + 2;
        c.width = c.height = px;
        const g = c.getContext("2d");
        if (g) {
          g.fillStyle = `rgba(255,255,255,${a})`;
          g.beginPath();
          g.arc(px / 2, px / 2, r * dpr, 0, 6.283);
          g.fill();
        }
        sprites.push(c);
      }
    }
    const spriteFor = (f: Flake) => {
      const ri = Math.round(((f.r - 1) / 2.4) * (RS - 1));
      const ai = Math.round(((f.a - 0.4) / 0.45) * (AS - 1));
      return sprites[ri * AS + ai];
    };

    // --- Lumikerros alapalkin sisällä ---
    const host = document.querySelector<HTMLElement>(".tabbar");
    const layer = host ? document.createElement("canvas") : null;
    const lc = layer?.getContext("2d") ?? null;
    let bw = 0;
    let bh = 0;
    let R = 0;
    let snow = new Float32Array(0);
    let base = new Float32Array(0);
    let flatA = 0;
    let flatB = 0;
    const chunks: Chunk[] = [];
    const spill = [0, 0];
    const fit = () => {
      if (!host || !layer || !lc) return;
      const nw = host.offsetWidth;
      const nh = host.offsetHeight;
      if (nw === bw && nh === bh) return;
      bw = nw;
      bh = nh;
      R = bh / 2;
      // Palkilla on 1 px reunus: piirtopinnan origo asetetaan palkin ulkoreunan kohdalle
      Object.assign(layer.style, {
        position: "absolute",
        left: `${-SIDE - 1}px`,
        top: `${-UP - 1}px`,
        width: `${bw + SIDE * 2}px`,
        height: `${UP + bh + DOWN}px`,
        pointerEvents: "none",
        zIndex: "2",
      });
      layer.width = Math.round((bw + SIDE * 2) * dpr);
      layer.height = Math.round((UP + bh + DOWN) * dpr);
      const n = Math.max(0, Math.floor(bw / COL));
      snow = new Float32Array(n);
      base = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const dx = Math.min(i * COL + COL / 2, bw - i * COL - COL / 2);
        base[i] = dx < R ? R - Math.sqrt(Math.max(0, R * R - (R - dx) ** 2)) : 0;
      }
      // Tasainen osa: kaarevalla reunalla lumi ei pysy, vaan putoaa
      flatA = 0;
      while (flatA < n && base[flatA] > 0.6) flatA++;
      flatB = n - 1;
      while (flatB > 0 && base[flatB] > 0.6) flatB--;
    };
    if (host && layer) {
      layer.setAttribute("aria-hidden", "true");
      host.appendChild(layer);
      fit();
    }
    const ro = host ? new ResizeObserver(fit) : null;
    if (host) ro?.observe(host);

    const deposit = (lx: number, area: number) => {
      // Hiutale levitetään leveälle alueelle, jolloin kerros kasvaa tasaisena hankena eikä piikkeinä
      const c = Math.round(lx / COL);
      for (let k = -SPREAD; k <= SPREAD; k++) {
        const i = c + k;
        if (i >= 0 && i < snow.length) snow[i] += (area * WTS[k + SPREAD]) / COL;
      }
    };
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
    };
    /** Kaarevalle reunalle valunut lumi putoaa painovoiman mukana alas */
    const dropEdges = () => {
      const n = snow.length;
      for (let i = 0; i < n; i++) {
        if (i >= flatA && i <= flatB) continue;
        if (snow[i] <= 0.05) continue;
        const left = i < flatA;
        const s = left ? 0 : 1;
        spill[s] += snow[i] * COL;
        const x = i * COL + COL / 2;
        const y = base[i] - snow[i];
        snow[i] = 0;
        while (spill[s] > 5) {
          spill[s] -= 5;
          chunks.push({ x, y, vx: (left ? -1 : 1) * (14 + Math.random() * 22), vy: 4 + Math.random() * 10, r: 1 + Math.random() * 1.3 });
        }
      }
    };
    const avg = () => {
      let s = 0;
      for (let i = flatA; i <= flatB; i++) s += snow[i];
      return flatB > flatA ? s / (flatB - flatA + 1) : 0;
    };

    // --- Lumiaura ---
    // Aura ajaa palkin ääriviivaa pitkin: nousee vasemman pyöristetyn pään kaarta ylös, ajaa tasaisen osan ja laskeutuu
    // toisen pään kaarta alas. Laskenta tehdään aina "vasemmalta oikealle" ja piirto peilataan oikealta lähdettäessä.
    let plow: Plow | null = null;
    let nextDir: 1 | -1 = 1;
    const RW = 44 * S;
    const FW = 19 * S;
    const arcLen = () => (Math.PI * R) / 2;
    const total = () => 2 * arcLen() + Math.max(0, bw - 2 * R);
    const pt = (u: number) => {
      const L1 = arcLen();
      const Lf = Math.max(0, bw - 2 * R);
      if (u < L1) {
        const f = Math.PI + u / R;
        return { x: R + R * Math.cos(f), y: R + R * Math.sin(f) };
      }
      if (u < L1 + Lf) return { x: R + (u - L1), y: 0 };
      const f = 1.5 * Math.PI + (u - L1 - Lf) / R;
      return { x: bw - R + R * Math.cos(f), y: R + R * Math.sin(f) };
    };
    /** Auran asento: terän kärki (ox, oy) ja kallistus, pyörät ääriviivalla */
    const pose = (u: number) => {
      const r = pt(u - RW);
      const f = pt(u - FW);
      const ang = Math.atan2(f.y - r.y, f.x - r.x);
      return { ox: f.x + Math.cos(ang) * FW, oy: f.y + Math.sin(ang) * FW, ang };
    };
    // Runko piirretään kerran valmiiksi, joka ruudussa vain pyörät ja majakka
    const body = document.createElement("canvas");
    {
      const bc = body.getContext("2d");
      body.width = Math.ceil(64 * S * dpr);
      body.height = Math.ceil(46 * S * dpr);
      if (bc) {
        bc.setTransform(S * dpr, 0, 0, S * dpr, 58 * S * dpr, 43 * S * dpr);
        drawBody(bc);
      }
    }
    const drawPlow = (c: CanvasRenderingContext2D, p: Plow, t: number) => {
      const { ox, oy, ang } = pose(p.u);
      const fade = Math.max(0, Math.min(1, Math.min(p.u - RW, total() - (p.u - FW)) / 18));
      if (fade <= 0) return;
      const pile = Math.min(16, Math.sqrt(p.carry) * 0.55);
      const pileW = Math.min(30, 5 + Math.sqrt(p.carry) * 0.9);
      c.save();
      c.globalAlpha = fade;
      c.translate(SIDE + (p.dir > 0 ? 0 : bw), UP);
      c.scale(p.dir, 1);
      c.translate(ox, oy);
      c.rotate(ang);
      if (pile > 0.5) {
        c.fillStyle = "#eef3f9";
        c.beginPath();
        c.moveTo(-2, 0);
        c.quadraticCurveTo(pileW * 0.15, -pile * 1.7, pileW, 0);
        c.closePath();
        c.fill();
      }
      c.drawImage(body, -58 * S, -43 * S, body.width / dpr, body.height / dpr);
      c.scale(S, S);
      const a = p.u / (7.2 * S);
      drawWheel(c, -44, a);
      drawWheel(c, -19, a);
      c.strokeStyle = "#121316";
      c.lineWidth = 1.8;
      for (const x of [-44, -19]) {
        c.beginPath();
        c.arc(x, -7, 8.8, Math.PI * 1.08, Math.PI * 1.92);
        c.stroke();
      }
      const on = Math.floor(t / 0.32) % 2 === 1;
      c.fillStyle = on ? "#ff9d1a" : "#7a4a0c";
      c.beginPath();
      c.roundRect(-36, -42.6, 7, 2.8, 1);
      c.fill();
      if (on) {
        const g = c.createRadialGradient(-32.5, -41.2, 0, -32.5, -41.2, 10);
        g.addColorStop(0, "rgba(255,150,30,0.6)");
        g.addColorStop(1, "rgba(255,120,0,0)");
        c.fillStyle = g;
        c.beginPath();
        c.arc(-32.5, -41.2, 10, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    };
    /** Vapauttaa lunta kasan kärjestä (ajosuunnan koordinaateissa) putoamaan */
    const release = (p: Plow, amount: number, xt: number, h: number) => {
      p.carry -= amount;
      p.acc += amount;
      while (p.acc > 14) {
        p.acc -= 14;
        const x = xt + Math.random() * 3;
        chunks.push({
          x: p.dir > 0 ? x : bw - x,
          y: -Math.random() * h,
          vx: p.dir * (30 + Math.random() * 45),
          vy: Math.random() * 15,
          r: 1.2 + Math.random() * 2.2,
        });
      }
    };

    let prev = performance.now();
    let raf = 0;
    // Palkin sijainti luetaan vain vierityksen ja koon muutoksen aikana (sekä varmuuden vuoksi puolen sekunnin
    // välein): jokainen luku pakottaa selaimen laskemaan asettelun, ja joka ruudussa se kuormitti pääsäiettä
    let rect: DOMRect | null = null;
    let readUntil = 0;
    let readAt = 0;
    const wake = () => (readUntil = performance.now() + 700);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);
      // Palkin sijainti luetaan joka ruudussa, joten laskeutuminen osuu oikeaan kohtaan vierittäessäkin
      if (host && bw > 80 && (!rect || now < readUntil || now - readAt > 500)) {
        rect = host.getBoundingClientRect();
        readAt = now;
      }
      const onBar = !!rect && rect.width > 80;

      // Hiutaleet
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt * (0.6 + f.r * 0.25);
        const x = f.x + Math.sin(t * 0.6 + f.ph) * f.sw;
        if (onBar && rect) {
          const lx = x - rect.left;
          const c = Math.floor(lx / COL);
          if (c >= flatA && c <= flatB && f.y >= rect.top - snow[c] && f.y < rect.top + R) {
            deposit(lx, 20 + f.r * 14);
            flakes[i] = make(true);
            continue;
          }
        }
        if (f.y > h + 5) flakes[i] = make(true);
        const sp = spriteFor(f);
        const d = sp.width / dpr;
        ctx.drawImage(sp, x - d / 2, f.y - d / 2, d, d);
      }

      if (lc && layer && onBar) {
        for (let k = 0; k < 4; k++) relax();
        dropEdges();

        if (!plow && avg() > PLOW_AT) {
          plow = { u: RW, dir: nextDir, carry: 0, dumped: false, bx: 0, acc: 0 };
          nextDir = nextDir > 0 ? -1 : 1;
        }
        const p = plow as Plow | null;
        if (p) {
          p.u += PLOW_SPEED * dt;
          const { ox, oy } = pose(p.u);
          // Lunta kerätään vain, kun terä on tasaisella osalla
          if (oy < 0.5 && ox > 0 && ox < bw) {
            const x0 = Math.min(p.bx, ox);
            const x1 = Math.max(p.bx, ox);
            const r0 = p.dir > 0 ? x0 : bw - x1;
            const r1 = p.dir > 0 ? x1 : bw - x0;
            for (let i = Math.max(flatA, Math.floor(r0 / COL)); i <= Math.min(flatB, Math.ceil(r1 / COL)); i++) {
              p.carry += snow[i] * COL;
              snow[i] = 0;
            }
          }
          p.bx = ox;
          // Kasan kärki ei saa ulottua tasaisen osan yli: yli menevä osa putoaa heti painovoiman mukana
          if (!p.dumped && p.carry > 0) {
            const edge = p.dir > 0 ? (flatB + 1) * COL : bw - flatA * COL;
            const room = edge - ox;
            const h = Math.min(16, Math.sqrt(p.carry) * 0.55);
            if (room <= 5) {
              release(p, p.carry, edge, h);
              p.carry = 0;
              p.dumped = true;
            } else {
              const max = ((room - 5) / 0.9) ** 2;
              if (p.carry > max) release(p, p.carry - max, edge, h);
            }
          }
          if (p.u - FW > total()) plow = null;
        }

        // Piirto palkin omalle pinnalle (origo: palkin vasen yläkulma siirrettynä reunavarojen verran)
        lc.setTransform(dpr, 0, 0, dpr, 0, 0);
        lc.clearRect(0, 0, bw + SIDE * 2, UP + bh + DOWN);
        const n = snow.length;
        let any = false;
        for (let i = flatA; i <= flatB; i++) if (snow[i] > 0.3) any = true;
        if (any) {
          const g = lc.createLinearGradient(0, UP - 18, 0, UP);
          g.addColorStop(0, "#ffffff");
          g.addColorStop(1, "#dbe4ef");
          lc.fillStyle = g;
          lc.beginPath();
          const X = (i: number) => SIDE + i * COL + COL / 2;
          lc.moveTo(X(0), UP + base[0]);
          let px = X(0);
          let py = UP + base[0] - snow[0];
          lc.lineTo(px, py);
          for (let i = 1; i < n; i++) {
            const x = X(i);
            const y = UP + base[i] - snow[i];
            lc.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
            px = x;
            py = y;
          }
          lc.lineTo(X(n - 1), UP + base[n - 1]);
          for (let i = n - 1; i >= 0; i--) lc.lineTo(X(i), UP + base[i]);
          lc.closePath();
          lc.fill();
        }
        if (plow) drawPlow(lc, plow, t);

        // Putoavat lumipaakut
        if (chunks.length) {
          lc.fillStyle = "#eef3f9";
          for (let i = chunks.length - 1; i >= 0; i--) {
            const c = chunks[i];
            c.vy += 520 * dt;
            c.x += c.vx * dt;
            c.y += c.vy * dt;
            if (c.y > bh + DOWN) {
              chunks.splice(i, 1);
              continue;
            }
            lc.beginPath();
            lc.arc(SIDE + c.x, UP + c.y, c.r, 0, 6.283);
            lc.fill();
          }
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      layer?.remove();
      window.removeEventListener("resize", size);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}
