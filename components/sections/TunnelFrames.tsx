"use client";

import { useEffect, useRef } from "react";
import type { TunnelState } from "@/components/three/TunnelScene";
import { TUNNEL, smooth } from "@/lib/tunnel";

/** Valmiiksi renderöidyt tunnelikuvat: kone 16:9, puhelin pysty (sama kamera ja valaistus kuin 3D-tunnelissa). */
const SETS = {
  d: { count: 150, w: 1280, h: 720 },
  m: { count: 120, w: 487, h: 1055 },
} as const;

const src = (set: keyof typeof SETS, i: number) => `/media/tunneli/${set}/${String(i).padStart(3, "0")}.webp`;

/** Latausjärjestys: ensin alku ja jokainen pysähdyspaikka, sitten harvasta tiheään, jotta liike on heti mahdollista. */
function loadOrder(n: number) {
  const seen = new Set<number>();
  const out: number[] = [];
  const add = (i: number) => {
    const k = Math.max(0, Math.min(n - 1, Math.round(i)));
    if (!seen.has(k)) {
      seen.add(k);
      out.push(k);
    }
  };
  // Alku: ensimmäiseen lauseeseen asti kaikki ruudut
  const first = Math.ceil(TUNNEL.stops[1] * (n - 1)) + 2;
  for (let i = 0; i <= first; i++) add(i);
  TUNNEL.stops.forEach((s) => add(s * (n - 1)));
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < n; i += step) add(i);
  return out;
}

/**
 * Etusivun tunneli kuvasarjana: vieritys valitsee ruudun ja vierekkäiset ruudut sulautetaan toisiinsa,
 * jolloin liike on pehmeä. Näytönohjaimen ei tarvitse laskea 3D:tä, ja kun vieritys on paikallaan,
 * mitään ei piirretä. Hiiren parallaksi tehdään siirtämällä kuvaa.
 */
export default function TunnelFrames({
  state,
  phone,
  active,
  onReady,
}: {
  state: React.RefObject<TunnelState>;
  phone: boolean;
  active: boolean;
  onReady?: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const set = phone ? "m" : "d";
  const ready = useRef(onReady);
  useEffect(() => {
    ready.current = onReady;
  }, [onReady]);

  // Kuvien lataus
  const frames = useRef<(HTMLImageElement | null)[]>([]);
  const dirty = useRef(true);
  useEffect(() => {
    const { count } = SETS[set];
    frames.current = Array(count).fill(null);
    dirty.current = true;
    let cancelled = false;
    const order = loadOrder(count);
    const firstBatch = new Set(order.slice(0, Math.ceil(TUNNEL.stops[1] * (count - 1)) + 3));
    let firstLeft = firstBatch.size;
    let next = 0;
    const worker = async () => {
      while (!cancelled && next < order.length) {
        const i = order[next++];
        const img = new Image();
        img.decoding = "async";
        // Alun ruudut ensin, muut taustalla
        if (!firstBatch.has(i)) img.fetchPriority = "low";
        img.src = src(set, i);
        try {
          await img.decode();
        } catch {
          continue;
        }
        if (cancelled) return;
        frames.current[i] = img;
        dirty.current = true;
        if (firstBatch.has(i) && --firstLeft === 0) ready.current?.();
      }
    };
    for (let k = 0; k < 6; k++) void worker();
    return () => {
      cancelled = true;
    };
  }, [set]);

  // Piirto: vain kun edistyminen tai parallaksi muuttuu
  useEffect(() => {
    const cv = canvas.current;
    if (!cv || !active) return;
    const ctx = cv.getContext("2d", { alpha: false });
    if (!ctx) return;
    const { count, w, h } = SETS[set];
    cv.width = w;
    cv.height = h;
    ctx.imageSmoothingQuality = "high";
    let raf = 0;
    let lastF = -1;
    const par = { x: 0, y: 0 };
    let lastT = "";

    const nearest = (i: number) => {
      const f = frames.current;
      if (f[i]) return f[i];
      for (let d = 1; d < count; d++) {
        if (f[i - d]) return f[i - d];
        if (f[i + d]) return f[i + d];
      }
      return null;
    };

    const tick = () => {
      const s = state.current;
      const p = s?.progress ?? 0;
      const fpos = Math.min(count - 1, Math.max(0, p * (count - 1)));
      if (fpos !== lastF || dirty.current) {
        lastF = fpos;
        dirty.current = false;
        const i = Math.floor(fpos);
        const frac = fpos - i;
        const a = nearest(i);
        if (a) {
          ctx.globalAlpha = 1;
          ctx.drawImage(a, 0, 0, w, h);
          const b = frac > 0.01 && i + 1 < count ? frames.current[i + 1] : null;
          if (b) {
            ctx.globalAlpha = frac;
            ctx.drawImage(b, 0, 0, w, h);
            ctx.globalAlpha = 1;
          }
        }
      }
      // Hiiren parallaksi (sama vaimennus logon kohdalla kuin 3D-kamerassa)
      const calm = 1 - 0.7 * smooth(TUNNEL.form, TUNNEL.arrive, p);
      const tx = (s?.px ?? 0) * calm;
      const ty = (s?.py ?? 0) * calm;
      par.x += (tx - par.x) * 0.06;
      par.y += (ty - par.y) * 0.06;
      const t = `translate3d(${(-par.x * 1.2).toFixed(3)}%,${(par.y * 1).toFixed(3)}%,0) scale(1.04)`;
      if (t !== lastT) {
        lastT = t;
        cv.style.transform = t;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, set, state]);

  return <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full object-cover" />;
}
