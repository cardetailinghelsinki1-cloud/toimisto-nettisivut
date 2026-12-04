/**
 * Animaatioiden keskitetyt ajoitukset ja easingit.
 * Muuta täältä, niin koko sivuston liike muuttuu yhtenäisesti.
 */
export const motion = {
  ease: {
    out: "expo.out",
    inOut: "power3.inOut",
    soft: "power2.out",
  },
  duration: {
    fast: 0.45,
    base: 0.9,
    slow: 1.4,
    shine: 1.6,
    page: 0.7,
  },
  stagger: {
    line: 0.08,
    word: 0.035,
    item: 0.1,
  },
  /** ScrollTriggerin oletusalku: elementin yläreuna 85 %:n kohdalla ruutua */
  start: "top 85%",
  lenis: {
    duration: 1.15,
    wheelMultiplier: 1,
  },
} as const;

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
