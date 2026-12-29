"use client";

import type { RefObject } from "react";
import { useGSAP } from "@gsap/react";

type Cleanup = void | (() => void);

/**
 * Kuten useGSAP, mutta animaatiot luodaan vasta, kun kohde lähestyy näkymää (noin näytön korkeuden päässä).
 * Sivun käynnistys ei siis joudu luomaan kaikkien alempien osioiden vieritysefektejä yhdellä kertaa, mikä
 * piti puhelimen pääsäikeen varattuna heti latauksen jälkeen. Jo ohitetut osiot alustetaan heti.
 * Ei kiinnittyville (pin) osioille: niiden myöhäinen luonti siirtäisi alempaa sisältöä.
 */
export function useGSAPNear(
  callback: () => Cleanup,
  { scope, target, dependencies = [] }: { scope?: RefObject<HTMLElement | null>; target?: RefObject<HTMLElement | null>; dependencies?: unknown[] },
) {
  useGSAP(
    (_ctx, contextSafe) => {
      const el = (target ?? scope)?.current;
      if (!el || !contextSafe) return;
      let cleanup: Cleanup;
      let done = false;
      const run = contextSafe(() => {
        cleanup = callback();
      });
      const io = new IntersectionObserver(
        ([e]) => {
          if (done || (!e.isIntersecting && e.boundingClientRect.bottom > 0)) return;
          done = true;
          io.disconnect();
          run();
        },
        { rootMargin: "120% 0px" },
      );
      io.observe(el);
      return () => {
        io.disconnect();
        if (typeof cleanup === "function") cleanup();
      };
    },
    { scope, dependencies },
  );
}
