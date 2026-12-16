"use client";

import { useEffect, useState } from "react";
import type { Tier } from "@/components/three/TunnelScene";

/** Päättelee, ajetaanko 3D kevyenä (mobiili / heikko laite) vai täytenä versiona. */
export function useDeviceTier() {
  const [tier, setTier] = useState<Tier | null>(null);
  const [reduced, setReduced] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [small, setSmall] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const isSmall = window.matchMedia("(max-width: 767px)").matches;
    const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
    let ok = true;
    try {
      const c = document.createElement("canvas");
      ok = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      ok = false;
    }
    /* eslint-disable react-hooks/set-state-in-effect -- luetaan vain selaimessa */
    setTier(isSmall || weak ? "low" : "high");
    setSmall(isSmall);
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setWebgl(ok);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  return { tier, reduced, webgl, small };
}

const INPUT_EVENTS = ["pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;

/**
 * Odottaa, että selain on ensin piirtänyt sivun, ja kutsuu sitten vapaa-ajalla.
 * `waitForInput`: kevyillä laitteilla raskas 3D ladataan vasta ensimmäisestä
 * vuorovaikutuksesta (vieritys, kosketus, näppäin), jotta sivu on heti käytettävä.
 */
export function useIdleMount(delay = 200, waitForInput = false) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let id: number | undefined;
    const schedule = () => {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
      if (w.requestIdleCallback) id = w.requestIdleCallback(() => setReady(true), { timeout: 1500 });
      else id = window.setTimeout(() => setReady(true), delay);
    };
    const onInput = () => {
      INPUT_EVENTS.forEach((e) => window.removeEventListener(e, onInput));
      schedule();
    };
    const go = () => {
      if (!waitForInput) return schedule();
      INPUT_EVENTS.forEach((e) => window.addEventListener(e, onInput, { passive: true, once: true }));
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      INPUT_EVENTS.forEach((e) => window.removeEventListener(e, onInput));
      if (id === undefined) return;
      const w = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (w.cancelIdleCallback) w.cancelIdleCallback(id);
      window.clearTimeout(id);
    };
  }, [delay, waitForInput]);
  return ready;
}
