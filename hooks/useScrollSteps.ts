"use client";

import { useEffect, useRef, type RefObject } from "react";
import { scrollGates, useLenis, type ScrollGateData } from "@/components/providers/SmoothScroll";

type Options = {
  /** Pysähdyskohdat osion vieritysmatkan osuuksina (0 = osion alku, 1 = loppu) */
  stops: number[];
  enabled: boolean;
  /**
   * Vapaa vieritys osion sisällä (esim. puhelimen heittoliike) käännetään yhdeksi askeleeksi,
   * ja osioon saavuttaessa pysähdytään ensimmäiseen kohtaan.
   */
  guardFree?: boolean;
  /** Näytettävä kohta siirtymän ja heittoliu'un ajan (null = vierityksen mukaan) */
  onHold?: (i: number | null) => void;
};

/**
 * Askellus: yksi skrollaus, pyyhkäisy tai näppäinpainallus vie aina vain seuraavaan
 * pysähdyskohtaan riippumatta siitä, kuinka suuri liike on. Käytössä etusivun tunnelissa
 * ja Tietopankin esimerkkisivustossa. Palauttaa funktion, jolla voi siirtyä tiettyyn kohtaan.
 */
export function useScrollSteps(section: RefObject<HTMLElement | null>, { stops, enabled, guardFree = false, onHold }: Options) {
  const holdCb = useRef(onHold);
  useEffect(() => {
    holdCb.current = onHold;
  }, [onHold]);
  const lenis = useLenis();
  const goRef = useRef<(i: number) => void>(() => {});
  const key = stops.join(",");

  useEffect(() => {
    if (!lenis || !enabled) return;
    const el = section.current;
    if (!el) return;
    const fr = key.split(",").map(Number);
    const QUIET = 180; // ms ilman rullatapahtumia = uusi ele
    const s = { animating: false, needQuiet: false, lastWheel: 0, touchAcc: 0, touchFired: false, cur: -1, enteredAt: 0, settling: false };
    // Kosketusnäytöllä heittoliukua ei voi pysäyttää kesken (iPhone jatkaa sitä joka tapauksessa). Siksi liu'un ajan
    // näytetään pysähdyskohtaa, ja kun liuku on loppunut, vieritys palaa siihen pehmeästi.
    const touch = window.matchMedia("(pointer: coarse)").matches;
    let settleTimer = 0;
    const hold = (i: number | null) => holdCb.current?.(i);
    const settle = (i: number) => {
      s.cur = i;
      s.settling = true;
      hold(i);
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        s.settling = false;
        goTo(i);
      }, 160);
    };
    const stopsPx = () => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      const range = el.offsetHeight - window.innerHeight;
      return fr.map((p) => Math.round(top + range * p));
    };
    const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const goTo = (i: number) => {
      window.clearTimeout(settleTimer);
      s.settling = false;
      const px = stopsPx();
      const idx = Math.max(0, Math.min(px.length - 1, i));
      const target = px[idx];
      const dist = Math.abs(target - lenis.animatedScroll);
      s.cur = idx;
      if (dist < 2) {
        hold(null);
        return;
      }
      s.animating = true;
      hold(idx);
      lenis.scrollTo(target, {
        duration: Math.min(1.5, 0.7 + dist / 1800),
        easing: easeInOut,
        lock: true,
        force: true,
        onComplete: () => {
          s.animating = false;
          hold(null);
          s.needQuiet = true;
        },
      });
    };
    goRef.current = goTo;

    /** Palauttaa "free", jos skrollaus saa jatkua normaalisti, muuten käsittelee askeleen. */
    const decide = (dir: number, predicted: number): "free" | "handled" => {
      const px = stopsPx();
      const first = px[0];
      const last = px[px.length - 1];
      const y = lenis.animatedScroll;
      if (dir > 0) {
        if (y >= last - 2) return "free";
        if (y < first - 2) {
          // Osioon saavutaan ylhäältä: pysähdytään ensimmäiseen kohtaan
          if (guardFree && predicted > first) {
            s.enteredAt = performance.now();
            goTo(0);
            return "handled";
          }
          return "free";
        }
      } else {
        if (y <= first + 2) return "free";
        if (y > last + 2 && predicted > last) return "free";
      }
      const idx = dir > 0 ? px.findIndex((v) => v > y + 2) : px.length - 1 - [...px].reverse().findIndex((v) => v < y - 2);
      if (idx < 0 || idx >= px.length) return "free";
      goTo(idx);
      return "handled";
    };

    const gate = ({ deltaX, deltaY, event }: ScrollGateData) => {
      if (event.ctrlKey) return true;
      const swallow = () => {
        if (event.cancelable) event.preventDefault();
        return false;
      };
      if (event.type === "wheel") {
        if (Math.abs(deltaX) > Math.abs(deltaY) || deltaY === 0) return true;
        const now = performance.now();
        const gap = now - s.lastWheel;
        s.lastWheel = now;
        if (s.animating) return swallow();
        if (s.needQuiet) {
          if (gap < QUIET) return swallow();
          s.needQuiet = false;
        }
        return decide(Math.sign(deltaY), lenis.targetScroll + deltaY) === "free" ? true : swallow();
      }
      // Kosketus: yksi pyyhkäisy = yksi askel
      if (event.type === "touchstart") {
        s.touchAcc = 0;
        s.touchFired = false;
        return true;
      }
      if (event.type === "touchmove") {
        if (s.animating || s.touchFired) return swallow();
        s.touchAcc += deltaY;
        const dir = Math.sign(s.touchAcc);
        const px = stopsPx();
        const y = window.scrollY;
        const inZone = dir > 0 ? y >= px[0] - 2 && y < px[px.length - 1] - 2 : y > px[0] + 2 && y <= px[px.length - 1] + 2;
        if (!inZone) return true;
        if (Math.abs(s.touchAcc) < 30) return swallow();
        s.touchFired = true;
        decide(dir, y + s.touchAcc);
        return swallow();
      }
      return true;
    };
    scrollGates.add(gate);

    // Vapaa liike osion sisällä (heittoliike, vierityspalkki) → yksi askel kerrallaan
    const onScroll = () => {
      if (!guardFree || s.animating) return;
      // Liuku jatkuu: odotetaan, että se loppuu, ja palataan sitten pysähdyskohtaan
      if (s.settling) {
        settle(s.cur);
        return;
      }
      const px = stopsPx();
      const y = lenis.animatedScroll;
      if (y < px[0] - 4 || y > px[px.length - 1] + 4) {
        s.cur = -1;
        return;
      }
      if (s.cur < 0) {
        // Saavuttiin osioon: pysähdytään lähimpään kohtaan liikkeen suunnassa, vaikka liike olisi kuinka suuri
        const dir = Math.sign(lenis.velocity || 1);
        s.enteredAt = performance.now();
        if (touch) settle(dir > 0 ? 0 : px.length - 1);
        else goTo(dir > 0 ? 0 : px.length - 1);
        return;
      }
      const off = y - px[s.cur];
      // Heti saapumisen jälkeen jatkuva liuku palautetaan samaan kohtaan (ei hypätä eteenpäin)
      if (performance.now() - s.enteredAt < 1200) {
        if (Math.abs(off) > 2) {
          if (touch) settle(s.cur);
          else goTo(s.cur);
        }
        return;
      }
      const gapPx = (px[px.length - 1] - px[0]) / Math.max(1, px.length - 1);
      if (Math.abs(off) > gapPx * 0.35) goTo(s.cur + Math.sign(off));
    };
    lenis.on("scroll", onScroll);

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName))) return;
      const down = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
      const up = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (!down && !up) return;
      if (s.animating) {
        e.preventDefault();
        return;
      }
      const dir = down ? 1 : -1;
      if (decide(dir, lenis.animatedScroll + dir * window.innerHeight) === "handled") e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(settleTimer);
      hold(null);
      scrollGates.delete(gate);
      lenis.off("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      goRef.current = () => {};
    };
  }, [lenis, enabled, key, guardFree, section]);

  return goRef;
}
