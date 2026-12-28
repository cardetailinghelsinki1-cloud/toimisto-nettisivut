"use client";

import { diagOff } from "@/lib/diag";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

export type ScrollGateData = { deltaX: number; deltaY: number; event: WheelEvent | TouchEvent };
/**
 * Portit Lenisin syötteelle: osio (esim. etusivun tunneli tai demosivusto) voi lisätä tähän funktion,
 * joka palauttaa false, kun se käsittelee skrollauksen itse. Jokainen portti näkee jokaisen syötteen.
 */
export const scrollGates = new Set<(d: ScrollGateData) => boolean>();

/**
 * Pehmeä skrollaus (Lenis), joka on synkronoitu GSAP:n ScrollTriggerin kanssa.
 * Ei käytössä, jos käyttäjä on pyytänyt vähemmän liikettä.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const pathname = usePathname();

  // iOS Safari näyttää :active-tilan (painalluspalautteen) vain, jos sivulla on kosketuskuuntelija
  useEffect(() => {
    const noop = () => {};
    document.addEventListener("touchstart", noop, { passive: true });
    return () => document.removeEventListener("touchstart", noop);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || diagOff("lenis")) return;
    const instance = new Lenis({
      duration: motion.lenis.duration,
      wheelMultiplier: motion.lenis.wheelMultiplier,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      virtualScroll: (d) => {
        let free = true;
        for (const g of scrollGates) if (!g(d)) free = false;
        return free;
      },
    });
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Lenis luodaan vain selaimessa
    setLenis(instance);
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  // Sivunvaihdossa takaisin ylös ja merkintä sivunvaihtoanimaatiota varten
  const initialPath = useRef(pathname);
  useEffect(() => {
    if (pathname !== initialPath.current) document.documentElement.dataset.navigated = "true";
  }, [pathname]);

  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname, lenis]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
