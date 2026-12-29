"use client";

import { useEffect, useRef } from "react";

/** Piirtokuvan koko: kuva toistuu vaakasuunnassa saumattomasti, joten sitä voi liu'uttaa loputtomasti */
const TW = 512;
const TH = 72;

/**
 * Yksi revontuliverho valmiiksi piirrettynä: terävä vihreä alareuna, ylöspäin violettiin häipyvä hehku ja
 * pystysuorat säteet. Kaikki aaltomuodot ovat kuvan leveyden suhteen jaksollisia.
 */
function curtain(seed: number, base: number, amp: number, str: number) {
  const c = document.createElement("canvas");
  c.width = TW;
  c.height = TH;
  const g = c.getContext("2d");
  if (!g) return null;
  const img = g.createImageData(TW, TH);
  const px = img.data;
  const P = Math.PI * 2;
  for (let x = 0; x < TW; x++) {
    const u = x / TW;
    const edge = (base + amp * Math.sin(u * P * 2 + seed) + amp * 0.45 * Math.sin(u * P * 5 + seed * 2.3)) * TH;
    const rays = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(u * P * 23 + Math.sin(u * P * 3 + seed) * 2.4), 1.6);
    const fade = Math.pow(0.5 + 0.5 * Math.sin(u * P * 2 + seed * 1.7 + Math.sin(u * P + seed) * 1.3), 1.4);
    for (let y = 0; y < TH; y++) {
      const dy = edge - y;
      if (dy < -10) continue;
      const a = dy < 0 ? Math.exp(-(dy * dy) / 14) : Math.exp(-dy / (TH * 0.3)) * Math.min(1, 0.55 + dy / 6);
      const k = Math.min(1, a * rays * fade * str);
      const v = Math.min(1, Math.max(0, dy / (TH * 0.5)));
      const o = (y * TW + x) * 4;
      px[o] = 50 + 110 * v;
      px[o + 1] = 255 - 140 * v;
      px[o + 2] = 160 + 90 * v;
      px[o + 3] = k * 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL();
}

/**
 * Talvi: kevyet revontulet logon ja Aloita projekti -painikkeen tasolla. Verhot piirretään kerran, ja selain
 * hoitaa liikkeen pelkillä siirroilla ja läpinäkyvyydellä, joten ruudunpäivitys ei kuormitu.
 */
export default function NorthernLights() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const layers = [
      { seed: 0.4, base: 0.6, amp: 0.07, str: 0.75, dur: 70000, op: [0.75, 0.4, 0.85], odur: 11000, dir: 1 },
      { seed: 2.7, base: 0.46, amp: 0.09, str: 0.55, dur: 110000, op: [0.35, 0.7, 0.3], odur: 15000, dir: -1 },
    ];
    const anims: Animation[] = [];
    for (const l of layers) {
      const url = curtain(l.seed, l.base, l.amp, l.str);
      if (!url) continue;
      const d = document.createElement("div");
      Object.assign(d.style, {
        position: "absolute",
        top: "0",
        left: "0",
        width: "200%",
        height: "100%",
        backgroundImage: `url(${url})`,
        backgroundSize: "50% 100%",
        backgroundRepeat: "repeat-x",
        transformOrigin: "50% 0%",
        willChange: "transform, opacity",
      });
      host.appendChild(d);
      const from = l.dir > 0 ? "0%" : "-50%";
      const to = l.dir > 0 ? "-50%" : "0%";
      anims.push(
        d.animate([{ transform: `translateX(${from})` }, { transform: `translateX(${to})` }], { duration: l.dur, iterations: Infinity }),
        d.animate(
          l.op.map((o) => ({ opacity: o })),
          { duration: l.odur, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
        ),
      );
    }
    anims.push(host.animate([{ opacity: 0 }, { opacity: 0.8 }], { duration: 3000, fill: "forwards", easing: "ease-out" }));
    return () => {
      anims.forEach((a) => a.cancel());
      host.replaceChildren();
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[39] h-[120px] overflow-hidden opacity-0 mix-blend-screen md:h-[150px]"
      style={{
        maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, #000 45%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, #000 45%, transparent 100%)",
      }}
    />
  );
}
