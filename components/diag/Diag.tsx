"use client";

import { useEffect, useState } from "react";
import { DIAG_PLAN } from "@/lib/diag";

type Stats = { n: number; p50: number; p90: number; p99: number; max: number; over25: number; over50: number; perSec: number[] };

/** Mittaa ruutuvälit annetun ajan (ms) */
function sample(ms: number): Promise<Stats> {
  return new Promise((res) => {
    const iv: number[] = [];
    const per: number[] = [];
    const t0 = performance.now();
    let prev = t0;
    const f = (now: number) => {
      const d = now - prev;
      prev = now;
      iv.push(d);
      const sec = Math.floor((now - t0) / 1000);
      if (d > 25) per[sec] = (per[sec] ?? 0) + 1;
      if (now - t0 < ms) requestAnimationFrame(f);
      else {
        const s = [...iv].sort((a, b) => a - b);
        const q = (p: number) => Math.round(s[Math.min(s.length - 1, Math.floor(s.length * p))] * 10) / 10;
        res({
          n: iv.length,
          p50: q(0.5),
          p90: q(0.9),
          p99: q(0.99),
          max: Math.round(s[s.length - 1]),
          over25: iv.filter((x) => x > 25).length,
          over50: iv.filter((x) => x > 50).length,
          perSec: Array.from({ length: Math.ceil(ms / 1000) }, (_, i) => per[i] ?? 0),
        });
      }
    };
    requestAnimationFrame(f);
  });
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** VÄLIAIKAINEN mittausajo (?diag=1) */
export default function Diag() {
  const [step, setStep] = useState<number | null>(null);
  useEffect(() => {
    const d = document.documentElement.dataset.diag;
    if (d === undefined) return;
    const i = Number(d);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- luetaan vain selaimessa
    setStep(i);
    if (i >= DIAG_PLAN.length) return;
    let cancelled = false;
    (async () => {
      const next = () => {
        sessionStorage.setItem("dg", String(i + 1));
        location.reload();
      };
      if (DIAG_PLAN[i][0] === "prime") {
        await wait(2500);
        if (!cancelled) next();
        return;
      }
      while (document.getElementById("lataus")) await wait(100);
      window.scrollTo(0, 0);
      const load = await sample(6000);
      const gem = document.querySelector("canvas")?.closest("div.absolute.inset-0")?.className.includes("opacity-100") ?? false;
      window.scrollTo(0, Math.round(window.innerHeight * 1.6));
      await wait(1500);
      window.scrollTo(0, 0);
      await wait(700);
      const after = await sample(4000);
      if (cancelled) return;
      const body = {
        step: i,
        off: DIAG_PLAN[i],
        page: location.pathname,
        ua: navigator.userAgent,
        dpr: window.devicePixelRatio,
        vw: window.innerWidth,
        vh: window.innerHeight,
        gem,
        load,
        after,
      };
      try {
        await fetch("/api/diag", { method: "POST", body: JSON.stringify(body), keepalive: true });
      } catch {}
      next();
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  if (step === null) return null;
  const done = step >= DIAG_PLAN.length;
  return (
    <div className="pointer-events-none fixed left-2 top-2 z-[300] rounded bg-black/70 px-2 py-1 font-mono text-[10px] text-white">
      {done ? "Mittaus valmis – kiitos!" : `Mittaus ${step + 1}/${DIAG_PLAN.length} – älä koske puhelimeen`}
    </div>
  );
}
