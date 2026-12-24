import gsap from "gsap";

type Router = { push: (href: string) => void };

/**
 * "Painikkeen läpi" -siirtymä: painike laajenee täyttämään ruudun (samassa muodossa),
 * seuraava sivu ladataan sen alla ja avautuu keskeltä laajenevan aukon läpi.
 * Elementti luodaan suoraan bodyyn, jotta se säilyy sivunvaihdon yli.
 */
export function zoomNavigate(el: HTMLElement, href: string, router: Router) {
  const r = el.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const radius = r.height / 2;

  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  Object.assign(overlay.style, {
    position: "fixed",
    inset: "0",
    zIndex: "200",
    pointerEvents: "auto",
    background: "radial-gradient(ellipse at center, #17171a 0%, #08080a 70%)",
  } satisfies Partial<CSSStyleDeclaration>);
  // Painikkeen reunaviiva, joka kulkee laajenevan muodon mukana
  const rim = document.createElement("div");
  Object.assign(rim.style, {
    position: "fixed",
    zIndex: "201",
    pointerEvents: "none",
    border: "1px solid rgba(255,255,255,0.55)",
    boxShadow: "0 0 60px -10px rgba(255,255,255,0.35), inset 0 0 40px -10px rgba(255,255,255,0.2)",
    boxSizing: "border-box",
  } satisfies Partial<CSSStyleDeclaration>);
  document.body.appendChild(rim);
  document.body.appendChild(overlay);

  // Laajeneva muoto: clip-path inset painikkeen reunoista koko ruutuun
  const s = { t: r.top, rr: vw - r.right, b: vh - r.bottom, l: r.left, rad: radius, hole: 0 };
  const applyClip = () => {
    overlay.style.clipPath = `inset(${s.t}px ${s.rr}px ${s.b}px ${s.l}px round ${s.rad}px)`;
    Object.assign(rim.style, {
      top: `${s.t}px`,
      left: `${s.l}px`,
      width: `${vw - s.l - s.rr}px`,
      height: `${vh - s.t - s.b}px`,
      borderRadius: `${s.rad}px`,
    });
  };
  applyClip();

  const target = new URL(href, window.location.href).pathname;
  const maxR = Math.hypot(vw, vh) / 2 + 40;

  const reveal = () => {
    const main = document.querySelector("main");
    overlay.style.clipPath = "none";
    const applyHole = () => {
      const m = `radial-gradient(circle at 50% 50%, transparent ${s.hole}px, #000 ${s.hole + 1.5}px)`;
      overlay.style.maskImage = m;
      overlay.style.webkitMaskImage = m;
    };
    applyHole();
    const tl = gsap.timeline({
      onComplete: () => {
        overlay.remove();
        if (main) gsap.set(main, { clearProps: "transform,filter,transformOrigin" });
      },
    });
    if (main) {
      tl.fromTo(
        main,
        { scale: 1.08, filter: "blur(6px)", transformOrigin: `50% ${window.scrollY + vh / 2}px` },
        { scale: 1, filter: "blur(0px)", duration: 0.9, ease: "expo.out" },
        0,
      );
    }
    tl.to(s, { hole: maxR, duration: 0.85, ease: "expo.inOut", onUpdate: applyHole }, 0);
  };

  const waitForPage = () => {
    const started = performance.now();
    const check = () => {
      if (window.location.pathname === target || performance.now() - started > 4000) {
        // Kaksi ruutua, jotta uusi sivu on varmasti piirretty
        requestAnimationFrame(() => requestAnimationFrame(reveal));
      } else {
        requestAnimationFrame(check);
      }
    };
    check();
  };

  gsap
    .timeline()
    .to(el, { scale: 1.12, duration: 0.25, ease: "power2.out" }, 0)
    .to(rim, { opacity: 0, duration: 0.3, ease: "power1.in" }, 0.6)
    .to(s, {
      t: 0,
      rr: 0,
      b: 0,
      l: 0,
      rad: 0,
      duration: 0.75,
      ease: "expo.inOut",
      onUpdate: applyClip,
      onComplete: () => {
        rim.remove();
        gsap.set(el, { clearProps: "scale" });
        router.push(href);
        waitForPage();
      },
    }, 0.08);
}
