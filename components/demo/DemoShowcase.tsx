"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionHeader from "@/components/ui/SectionHeader";
import MagneticButton from "@/components/ui/MagneticButton";
import { useScrollSteps } from "@/hooks/useScrollSteps";
import DemoPhone from "./DemoPhone";
import { demoBrand, demoFeatures } from "./demoContent";

const N = demoFeatures.length;
const STOPS = demoFeatures.map((_, i) => i / (N - 1));

function Pkg({ name }: { name: string }) {
  return (
    <span className="rounded-full border border-line-strong px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted">
      {name === "Base" ? "Kaikissa paketeissa" : name === "Peak" ? "Peak ja Maximum" : "Maximum"}
    </span>
  );
}

/**
 * Demosivusto (etusivu ja Meistä): puhelin pysyy paikallaan, kun kävijä vierittää,
 * ja kuvitteellisen Hoitola Iltakasteen sivut etenevät sen näytöllä. Vieressä
 * kerrotaan, mikä ominaisuus on käytössä ja missä paketissa se on mukana.
 */
export default function DemoShowcase({ index = "02" }: { index?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  // Siirtymän ja puhelimen heittoliu'un ajan näytetään pysähdyskohtaa (ei välissä vilahtavia näkymiä)
  const held = useRef<number | null>(null);
  const progress = useRef(0);
  const onHold = useCallback((i: number | null) => {
    held.current = i;
    setActive(i ?? Math.round(progress.current * (N - 1)));
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        progress.current = self.progress;
        const i = held.current ?? Math.round(self.progress * (N - 1));
        setActive((a) => (a === i ? a : i));
        // Kallistus vain koneella: puhelimella jokaisen vieritysruudun uudelleenpiirto nykisi
        if (phone.current && desktop) {
          const p = self.progress - 0.5;
          phone.current.style.transform = `perspective(1800px) rotateY(${(-p * 14).toFixed(2)}deg) rotateX(${(2 - Math.abs(p) * 2).toFixed(2)}deg)`;
        }
      },
      onToggle: (self) => setLive(self.isActive),
    });
    // Animaatiot käyntiin myös, kun osio on näkyvissä mutta puhelin ei vielä ole kiinnittynyt
    const io = new IntersectionObserver(([e]) => setLive((l) => (e.isIntersecting ? true : st.isActive ? l : false)), { threshold: 0.35 });
    io.observe(el);
    return () => {
      st.kill();
      io.disconnect();
    };
  }, []);

  // Yksi skrollaus tai pyyhkäisy = yksi näkymä, kuten etusivun tunnelissa
  const go = useScrollSteps(track, { stops: STOPS, enabled: true, guardFree: true, onHold });

  const f = demoFeatures[active];

  return (
    <section id="esimerkkisivusto" aria-labelledby="esimerkki-otsikko" className="scroll-mt-20 border-t border-line pt-[var(--section-y)]">
      <div className="container-x">
        <SectionHeader
          index={index}
          label="Ominaisuudet käytännössä"
          id="esimerkki-otsikko"
          title="Katso, mitä sivuillesi voi rakentaa."
          text="Teimme kuvitteelliselle helsinkiläiselle kauneushoitolalle sivuston näyttääksemme, millaisia ominaisuuksia rakennamme asiakkaidemme sivuille. Vieritä ja katso, mitä kukin osa tekee."
        />
      </div>

      {/* Vieritysalue: jokaiselle näkymälle oma matka */}
      <div ref={track} data-quiet-bg className="relative mt-10 md:mt-16" style={{ height: `calc(${N} * 75svh + 100svh)` }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <div className="container-x grid h-full grid-rows-[minmax(0,1fr)_auto] items-center gap-3 pt-[4.3rem] pb-[6rem] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:grid-rows-1 md:gap-10 md:pt-[4.5rem] md:pb-4">
            {/* Ominaisuuslista (tietokone) */}
            <ol className="hidden md:block md:max-w-xl">
              {demoFeatures.map((x, i) => {
                const on = i === active;
                return (
                  <li key={x.screen} className="border-t border-line last:border-b">
                    <button
                      type="button"
                      onClick={() => go.current(i)}
                      aria-current={on ? "step" : undefined}
                      className="group flex w-full items-baseline gap-5 py-3.5 text-left xl:py-4"
                    >
                      <span className={`relative shrink-0 font-mono text-[0.7rem] transition-[color,padding] duration-500 ease-[var(--ease-out-expo)] ${on ? "pl-8 text-fg" : "text-dim group-hover:pl-5 group-hover:text-muted"}`}>
                        <span aria-hidden className={`absolute top-1/2 left-0 h-px bg-fg transition-all duration-500 ease-[var(--ease-out-expo)] ${on ? "w-6" : "w-0 group-hover:w-3"}`} />
                        {String(i + 1).padStart(2, "0")}</span>
                      <span className="flex-1">
                        <span className={`block text-[1.05rem] transition-colors duration-500 xl:text-[1.15rem] ${on ? "text-fg" : "text-dim group-hover:text-fg"}`}>{x.title}</span>
                        <span className="grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ gridTemplateRows: on ? "1fr" : "0fr" }}>
                          <span className="overflow-hidden">
                            <span className="block pt-2.5 text-[0.95rem] leading-relaxed text-muted">{x.text}</span>
                            <span className="mt-3 mb-1 inline-block"><Pkg name={x.pkg} /></span>
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* Puhelin */}
            <div className="flex h-full min-h-0 flex-col items-center justify-center md:h-[min(90svh,940px)]">
              <div ref={phone} className="h-full min-h-0 md:drop-shadow-[0_40px_60px_rgba(0,0,0,0.6)] md:will-change-transform">
                <DemoPhone features={demoFeatures} active={active} live={live} />
              </div>
              <p className="mt-3 hidden max-w-[22rem] text-center text-[0.75rem] leading-snug text-dim md:block">
                {demoBrand.name} on keksitty esimerkkiyritys. Kyseessä ei ole oikea yhtiö.
              </p>
            </div>

            {/* Selityskortti (puhelin) */}
            <div className="relative h-[7.9rem] md:hidden" aria-live="polite">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.68rem] text-dim">
                  <span className="text-fg">{String(active + 1).padStart(2, "0")}</span> / {String(N).padStart(2, "0")}
                </span>
                <Pkg name={f.pkg} />
              </div>
              <div key={f.screen} className="demo-card-in">
                <p className="mt-1.5 text-[0.98rem] leading-snug text-fg">{f.title}</p>
                <p className="mt-1 text-[0.78rem] leading-snug text-muted">{f.text}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="container-x -mt-[4rem] text-center text-[0.75rem] text-dim md:hidden">
        {demoBrand.name} on keksitty esimerkkiyritys. Kyseessä ei ole oikea yhtiö.
      </p>

      {/* Lopetus */}
      <div className="container-x section-y text-center">
        <h3 className="display mx-auto max-w-[18ch] text-[clamp(2.2rem,5vw,4rem)]">Haluatko tällaiset sivut omalle yrityksellesi?</h3>
        <p className="mx-auto mt-5 max-w-xl text-[1.02rem] leading-relaxed text-muted md:text-lg">
          Kerro yrityksestäsi, niin ehdotamme, mitkä ominaisuudet sopivat juuri sinulle. Aloitus ilman aloitusmaksua.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <MagneticButton href="/yhteystiedot" variant="solid">Aloita projekti</MagneticButton>
          <MagneticButton href="/palvelut#paketit" variant="outline">Vertaa paketteja</MagneticButton>
        </div>
      </div>
    </section>
  );
}
