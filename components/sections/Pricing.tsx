"use client";

import { useId, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useGSAPNear } from "@/hooks/useGSAPNear";
import { depthCam } from "@/lib/depth";
import { packages, yearlySaving } from "@/lib/site";
import { motion, prefersReducedMotion } from "@/lib/motion";
import SectionHeader from "@/components/ui/SectionHeader";
import MagneticButton from "@/components/ui/MagneticButton";
import AnimatedText from "@/components/ui/AnimatedText";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const eur = (n: number) => new Intl.NumberFormat("fi-FI").format(n);

type Props = {
  index?: string;
  /** Syvyys: kortit saapuvat syvyydestä vinosti ja kamera liukuu oikealle (etusivu). "mobile" = vain puhelimella. */
  depth?: boolean | "mobile";
};

/**
 * Paketit Base / Peak / Maximum, kytkin kuukausimaksun ja vuosimaksun välillä,
 * (Kaikkiin paketteihin sisältyvät peruspilarit: IncludedAll, Tietopankki-sivun lopussa.)
 */
export default function Pricing({ index = "03", depth = false }: Props) {
  const [mode, setMode] = useState<"monthly" | "yearly">("yearly");
  const maxSaving = Math.max(...packages.map(yearlySaving));
  const root = useRef<HTMLElement>(null);
  const id = useId();

  // Hintojen lisätiedot vaihtuvat pienellä nousulla (itse hinta rullaa numeroina)
  const priceShown = useRef(false);
  useGSAP(
    () => {
      // Ensimmäisellä kerralla ei animoida: hinnat näkyvät valmiina, eikä käynnistykseen tule turhaa työtä
      if (!priceShown.current) {
        priceShown.current = true;
        return;
      }
      if (prefersReducedMotion()) return;
      gsap.fromTo("[data-price]", { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: motion.ease.out, stagger: 0.06 });
    },
    { scope: root, dependencies: [mode] },
  );

  // Syvyys: kortit liukuvat syvältä paikoilleen, ja avaruus taustalla kääntyy samalla sivulle
  useGSAPNear(
    () => {
      if (!depth || prefersReducedMotion() || !root.current) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-pkg]", root.current);
      const grid = root.current.querySelector("[data-pkg-grid]");
      const mm = gsap.matchMedia();
      if (depth === true) mm.add("(min-width: 1024px)", () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: grid, start: "top 95%", end: "top 30%", scrub: 0.8 } });
        cards.forEach((c, i) => {
          tl.fromTo(
            c,
            { z: -1100, x: [-380, 0, 380][i] ?? 0, rotateY: [22, 0, -22][i] ?? 0, opacity: 0 },
            { z: 0, x: 0, rotateY: 0, opacity: 1, ease: "power2.out", duration: 1 },
            i * 0.12,
          );
        });
        // Kamera kääntyy osion aikana oikealle ja palaa: liike on samalla sisään ja sivulle
        gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 1 } })
          .to(depthCam, { x: 0.7, y: -0.15, ease: "sine.inOut", duration: 1 })
          .to(depthCam, { x: 0, y: 0, ease: "sine.inOut", duration: 1 });
        return () => {
          depthCam.x = 0;
          depthCam.y = 0;
        };
      });
      mm.add("(max-width: 1023px)", () => {
        cards.forEach((c) =>
          gsap.fromTo(c, { z: -400, opacity: 0 }, { z: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: c, start: "top 98%", end: "top 65%", scrub: 0.6 } }),
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [depth] },
  );

  return (
    <section ref={root} id="paketit" aria-labelledby="paketit-otsikko" className="section-y scroll-mt-20 border-t border-line">
      <div className="container-x">
        <SectionHeader
          index={index}
          label="Paketit"
          title="Valitse sopiva paketti."
          text="Yksi kiinteä hinta, joka sisältää kaiken – ei aloitusmaksua, ei yllätyslaskuja. Valitse kuukausi- tai vuosimaksu."
          id="paketit-otsikko"
        />

        {/* Kytkin */}
        <div role="radiogroup" aria-label="Maksutapa" className="mt-12 inline-flex rounded-full border border-line-strong p-1">
          {(
            [
              ["yearly", "Vuosimaksu"],
              ["monthly", "Kuukausimaksu"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={mode === value}
              onClick={() => setMode(value)}
              className={`relative flex items-center gap-2.5 whitespace-nowrap rounded-full px-4 py-2.5 text-sm sm:px-5 transition-colors duration-300 ${
                mode === value ? "bg-fg text-ink" : "text-muted hover:text-fg"
              }`}
            >
              {label}
              {value === "yearly" && maxSaving > 0 && (
                <span
                  className={`whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[0.62rem] uppercase tracking-[0.12em] ${
                    mode === value ? "bg-ink text-fg" : "border border-line-strong text-fg"
                  }`}
                >
                  {/* Puhelimella lyhyempi muoto; tekstissä (hakukoneet, ruudunlukijat) vain yksi versio */}
                  <span className="sr-only">Säästä jopa {maxSaving} %</span>
                  <span aria-hidden data-ch="Säästä jopa " className="ch-css hidden whitespace-pre sm:inline" />
                  <span aria-hidden data-ch="jopa −" className="ch-css sm:hidden" />
                  <span aria-hidden data-ch={`${maxSaving} %`} className="ch-css" />
                </span>
              )}
            </button>
          ))}
        </div>
        <p id={`${id}-note`} className="mt-4 text-sm text-dim">
          {mode === "monthly"
            ? "Kuukausimaksu veloitetaan kuukausittain ja uusiutuu automaattisesti – voit perua ennen seuraavaa kuukautta. Hinnat alv 0 %."
            : "Vuosimaksu veloitetaan kerran vuodessa ja on aina kuukausimaksua edullisempi. Säästö on laskettu verrattuna 12 kuukausimaksuun. Uusiutuu automaattisesti – voit perua ennen seuraavaa vuotta. Hinnat alv 0 %."}
        </p>

        <div data-pkg-grid className={`mt-12 grid gap-4 lg:mt-8 lg:grid-cols-3 ${depth === true ? "[perspective:1600px] [transform-style:preserve-3d]" : depth ? "max-lg:[perspective:1600px]" : ""}`}>
          {packages.map((pkg) => {
            const hl = "highlighted" in pkg && pkg.highlighted;
            const saving = yearlySaving(pkg);
            return (
              <article
                key={pkg.name}
                aria-labelledby={`${id}-${pkg.name}`}
                data-box={depth === true ? undefined : true}
                data-box-phone-off={depth === "mobile" ? true : undefined}
                data-pkg
                className={`card-lift flex flex-col rounded-[1.5rem] border p-6 md:p-8 lg:p-7 ${
                  hl ? "border-fg/40 bg-ink-3 shadow-[0_0_80px_-30px_rgba(255,255,255,0.35)]" : "border-line bg-ink-2"
                }`}
              >
                {hl && (
                  <span className="absolute right-6 top-6 rounded-full bg-fg px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-ink">
                    Suosituin
                  </span>
                )}
                <h3 id={`${id}-${pkg.name}`} className="display text-4xl">
                  {pkg.name}
                </h3>
                <p className="mt-2 text-sm text-muted lg:min-h-[3em]">{pkg.summary}</p>
                <div className="mt-5 overflow-hidden border-y border-line py-4" aria-live="polite">
                  <p className="flex items-baseline gap-2">
                    {/* Rullaavat numerot kuten Numeroina-osiossa; pyörähtää aina maksutavan vaihtuessa */}
                    <AnimatedText
                      key={mode}
                      as="span"
                      variant="counter"
                      value={mode === "monthly" ? pkg.monthly : pkg.yearly}
                      display={eur(mode === "monthly" ? pkg.monthly : pkg.yearly)}
                      suffix=" €"
                      className="font-serif text-5xl"
                    />
                    <span className="text-sm text-muted">{mode === "monthly" ? "/ kk" : "/ vuosi"}</span>
                  </p>
                  {mode === "yearly" ? (
                    <p data-price className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                      {saving > 0 && (
                        <span className="rounded-full bg-fg px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink">
                          Säästä {saving} %
                        </span>
                      )}
                      <span className="text-muted">
                        vs. <s className="text-dim">{eur(pkg.monthly * 12)} €</s> kuukausimaksulla
                      </span>
                    </p>
                  ) : (
                    saving > 0 && (
                      <p data-price className="mt-3 text-sm text-muted">
                        Vuosimaksulla säästät {saving} % – {eur(pkg.yearly)} € / vuosi.
                      </p>
                    )
                  )}
                </div>
                <ul className="mt-5 grid gap-2 text-[0.92rem] leading-snug lg:text-[0.9rem]" aria-label={`${pkg.name} sisältää`}>
                  {pkg.features.map((f) => (
                    <li key={f} className="flex gap-3">
                      <svg viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-fg" aria-hidden>
                        <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  <MagneticButton href={`/yhteystiedot?paketti=${pkg.name.toLowerCase()}`} variant={hl ? "solid" : "outline"} className="w-full">
                    Valitse {pkg.name} <span aria-hidden>→</span>
                  </MagneticButton>
                </div>
              </article>
            );
          })}
        </div>

      </div>
    </section>
  );
}
