"use client";

import { useId, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { included, packageNote, packages, terms, yearlySaving } from "@/lib/site";
import { motion, prefersReducedMotion } from "@/lib/motion";
import SectionHeader from "@/components/ui/SectionHeader";
import MagneticButton from "@/components/ui/MagneticButton";

gsap.registerPlugin(useGSAP);

const eur = (n: number) => new Intl.NumberFormat("fi-FI").format(n);

type Props = { index?: string };

/**
 * Paketit Base / Peak / Maximum, kytkin kuukausimaksun ja vuosimaksun välillä,
 * sekä kaikkiin paketteihin sisältyvät peruspilarit ja tilauksen ehdot.
 */
export default function Pricing({ index = "03" }: Props) {
  const [mode, setMode] = useState<"monthly" | "yearly">("yearly");
  const maxSaving = Math.max(...packages.map(yearlySaving));
  const root = useRef<HTMLElement>(null);
  const id = useId();

  // Hinnat vaihtuvat pienellä rullauksella
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo("[data-price]", { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: motion.ease.out, stagger: 0.06 });
    },
    { scope: root, dependencies: [mode] },
  );

  return (
    <section ref={root} aria-labelledby="paketit-otsikko" className="section-y border-t border-line">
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
                  <span className="hidden sm:inline">Säästä jopa </span>
                  <span className="sm:hidden">jopa −</span>
                  {maxSaving} %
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

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {packages.map((pkg) => {
            const hl = "highlighted" in pkg && pkg.highlighted;
            const saving = yearlySaving(pkg);
            return (
              <article
                key={pkg.name}
                aria-labelledby={`${id}-${pkg.name}`}
                className={`card-lift flex flex-col rounded-[1.75rem] border p-8 md:p-10 ${
                  hl ? "border-fg/40 bg-ink-3 shadow-[0_0_80px_-30px_rgba(255,255,255,0.35)]" : "border-line bg-ink-2"
                }`}
              >
                {hl && (
                  <span className="absolute right-6 top-6 rounded-full bg-fg px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-ink">
                    Suosituin
                  </span>
                )}
                <h3 id={`${id}-${pkg.name}`} className="display text-5xl">
                  {pkg.name}
                </h3>
                <p className="mt-3 min-h-[3em] text-muted">{pkg.summary}</p>
                <div className="mt-8 overflow-hidden border-y border-line py-6" aria-live="polite">
                  <p data-price className="flex items-baseline gap-2">
                    <span className="font-serif text-6xl tabular-nums">{eur(mode === "monthly" ? pkg.monthly : pkg.yearly)} €</span>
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
                <p className="mt-8 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-dim">{pkg.includesLabel}</p>
                <ul className="mt-4 grid gap-3" aria-label={`${pkg.name} sisältää`}>
                  {pkg.features.map((f) => (
                    <li key={f} className="flex gap-3">
                      <svg viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-fg" aria-hidden>
                        <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-10">
                  <MagneticButton href={`/yhteystiedot?paketti=${pkg.name.toLowerCase()}`} variant={hl ? "solid" : "outline"} className="w-full">
                    Valitse {pkg.name} <span aria-hidden>→</span>
                  </MagneticButton>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted">{packageNote}</p>

        {/* Kaikkiin paketteihin sisältyvät peruspilarit */}
        <div className="mt-6 rounded-[1.75rem] border border-line bg-ink-2 p-8 md:p-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)]">
            <div>
              <p className="label">Kaikki paketit sisältävät</p>
              <h3 className="display mt-4 text-[clamp(2.2rem,3.6vw,3.2rem)]">Yksi hinta. Kaikki mukana.</h3>
              <p className="mt-4 max-w-sm leading-relaxed text-muted">
                Osaava tiimimme hoitaa sivustosi puolestasi. Sinun tarvitsee vain kertoa, mitä tarvitset.
              </p>
            </div>
            <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
              {included.map((item, i) => (
                <li key={item.title} className="border-t border-line pt-5">
                  <p className="font-mono text-[0.68rem] tracking-[0.16em] text-dim">0{i + 1}</p>
                  <p className="mt-2 text-lg text-fg">{item.title}</p>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <ul aria-label="Tilauksen ehdot" className="mt-10 flex flex-wrap gap-3 border-t border-line pt-8">
            {terms.map((t) => (
              <li key={t} className="flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm">
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" aria-hidden>
                  <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
