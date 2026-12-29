"use client";

import { useEffect, useRef } from "react";

const DURATION = 15000;

/**
 * Revontulet taivaalla noin 15 sekunnin ajan. Piirretään hyvin pienelle kankaalle, jonka selain venyttää
 * koko näytön kokoiseksi: venytys pehmentää kuvan luonnostaan ilman raskasta sumennussuodatinta.
 */
export default function Aurora({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const W = 160;
    const H = Math.max(60, Math.round((W * window.innerHeight) / window.innerWidth));
    cv.width = W;
    cv.height = H;
    const img = ctx.createImageData(W, H);
    const px = img.data;
    const t0 = performance.now();
    let raf = 0;
    // Kolme verhoa eri korkeuksilla, nopeuksilla ja sävyillä
    const bands = [
      { base: 0.3, amp: 0.07, k1: 2.1, k2: 5.3, sp: 0.18, ph: 0, str: 1 },
      { base: 0.42, amp: 0.05, k1: 3.4, k2: 7.9, sp: -0.13, ph: 2.1, str: 0.75 },
      { base: 0.22, amp: 0.06, k1: 1.6, k2: 4.2, sp: 0.1, ph: 4.4, str: 0.6 },
    ];

    const frame = (now: number) => {
      const e = now - t0;
      if (e > DURATION) {
        done.current();
        return;
      }
      // Häivytys sisään 2,5 s ja ulos 3 s
      const env = Math.min(1, e / 2500, (DURATION - e) / 3000);
      const t = e / 1000;
      for (let x = 0; x < W; x++) {
        const u = x / W;
        // Pystysuorat säteet: verhon kirkkaus vaihtelee sivusuunnassa
        const rays = 0.55 + 0.45 * Math.sin(u * 38 + t * 0.9 + Math.sin(u * 9 - t * 0.4) * 2.2);
        const centers = bands.map((b) => (b.base + b.amp * Math.sin(u * b.k1 * Math.PI + t * b.sp * 6 + b.ph) + b.amp * 0.5 * Math.sin(u * b.k2 + t * b.sp * 9)) * H);
        for (let y = 0; y < H; y++) {
          let g = 0;
          let v = 0;
          for (let i = 0; i < bands.length; i++) {
            const dy = centers[i] - y; // > 0: verhon alareunan yläpuolella
            if (dy < -2.5) continue;
            // Terävä alareuna, pitkä häivähdys ylöspäin
            const a = dy < 0 ? Math.exp(-(dy * dy) / 2.2) : Math.exp(-dy / (H * 0.12));
            const s = a * bands[i].str * rays;
            g += s;
            // Verhon yläosa taittuu violettiin
            v += s * Math.min(1, Math.max(0, dy / (H * 0.18)));
          }
          const o = (y * W + x) * 4;
          const k = Math.min(1, g) * env;
          const vv = Math.min(1, v);
          px[o] = 40 + 120 * vv;
          px[o + 1] = 255 - 150 * vv;
          px[o + 2] = 150 + 105 * vv;
          px[o + 3] = k * 170;
        }
      }
      ctx.putImageData(img, 0, 0);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full opacity-70" />;
}
