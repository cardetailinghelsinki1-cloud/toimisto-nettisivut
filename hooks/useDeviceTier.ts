"use client";

import { useEffect, useState } from "react";
import type { Tier } from "@/components/three/TunnelScene";

/** Päättelee, ajetaanko 3D kevyenä (mobiili / heikko laite) vai täytenä versiona. */
export function useDeviceTier() {
  const [tier, setTier] = useState<Tier | null>(null);
  const [reduced, setReduced] = useState(false);
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const small = window.matchMedia("(max-width: 767px)").matches;
    const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
    let ok = true;
    try {
      const c = document.createElement("canvas");
      ok = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      ok = false;
    }
    /* eslint-disable react-hooks/set-state-in-effect -- luetaan vain selaimessa */
    setTier(small || weak ? "low" : "high");
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setWebgl(ok);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  return { tier, reduced, webgl };
}

/** Odottaa, että selain on ensin piirtänyt sivun, ja kutsuu sitten vapaa-ajalla. */
export function useIdleMount(delay = 200) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let id: number | undefined;
    const go = () => {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
      if (w.requestIdleCallback) id = w.requestIdleCallback(() => setReady(true), { timeout: 1500 });
      else id = window.setTimeout(() => setReady(true), delay);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      if (id) window.clearTimeout(id);
    };
  }, [delay]);
  return ready;
}
