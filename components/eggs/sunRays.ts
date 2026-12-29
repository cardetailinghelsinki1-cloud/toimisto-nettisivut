/** Auringonsäteet vasemmasta yläkulmasta (kevät ja kesä) */
/** Kevätauringon säteet vasemmasta yläkulmasta: piirretään kerran pieneen kuvaan, jota venytetään (pehmeä reuna) */
export const RW = 160;
export const RH = 280;
const BEAMS = [
  { a: 0.62, w: 0.07, k: 1 },
  { a: 0.8, w: 0.045, k: 0.7 },
  { a: 0.95, w: 0.09, k: 0.9 },
  { a: 1.12, w: 0.05, k: 0.6 },
  { a: 1.25, w: 0.035, k: 0.5 },
];
function renderRays() {
  const c = document.createElement("canvas");
  c.width = RW;
  c.height = RH;
  const g = c.getContext("2d");
  if (!g) return null;
  const sx = -RW * 0.12;
  const sy = -RH * 0.08;
  const L = Math.hypot(RW, RH) * 1.1;
  g.globalCompositeOperation = "lighter";
  for (const b of BEAMS)
    for (const soft of [1.9, 1.35, 1]) {
      const gr = g.createLinearGradient(sx, sy, sx + Math.cos(b.a) * L, sy + Math.sin(b.a) * L);
      const al = (0.07 * b.k) / soft;
      gr.addColorStop(0, `rgba(255,238,200,${al})`);
      gr.addColorStop(0.45, `rgba(255,236,195,${al * 0.55})`);
      gr.addColorStop(1, "rgba(255,236,195,0)");
      g.fillStyle = gr;
      const hw = b.w * soft;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(sx + Math.cos(b.a - hw) * L, sy + Math.sin(b.a - hw) * L);
      g.lineTo(sx + Math.cos(b.a + hw) * L, sy + Math.sin(b.a + hw) * L);
      g.closePath();
      g.fill();
    }
  return c;
}

/**
 * Lisää säteet omaksi kerroksekseen annetun elementin taakse. Vain läpinäkyvyys ja hidas kääntö animoidaan,
 * joten näytönohjain hoitaa liikkeen. Palauttaa säteiden kirkkauskartan (alfa) hiukkasten valaisua varten.
 */
export function mountSunRays(before: HTMLElement) {
  const raysCv = renderRays();
  if (!raysCv) return null;
  const rays = document.createElement("div");
  Object.assign(rays.style, {
    position: "fixed",
    inset: "0",
    pointerEvents: "none",
    zIndex: "39",
    backgroundImage: `url(${raysCv.toDataURL()})`,
    backgroundSize: "100% 100%",
    transformOrigin: "-12% -8%",
    opacity: "0",
  });
  rays.setAttribute("aria-hidden", "true");
  before.parentElement?.insertBefore(rays, before);
  rays.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2500, fill: "forwards", easing: "ease-out" }).finished.then(
    () => {
      rays.animate(
        [
          { opacity: 1, transform: "rotate(0deg)" },
          { opacity: 0.55, transform: "rotate(1.6deg)" },
          { opacity: 1, transform: "rotate(-0.8deg)" },
        ],
        { duration: 14000, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
      );
    },
    () => {},
  );
  const lit = raysCv.getContext("2d")?.getImageData(0, 0, RW, RH).data ?? null;
  return { lit, dispose: () => rays.remove() };
}
