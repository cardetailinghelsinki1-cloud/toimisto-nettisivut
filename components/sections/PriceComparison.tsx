"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "@/lib/motion";
import SectionHeader from "@/components/ui/SectionHeader";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Hintavertailu: mitä asiakas joutuisi hankkimaan erikseen vs. mitä kiinteä hinta kattaa. */
const rows: [string, string][] = [
  ["Graafinen suunnittelija", "Sisältyy"],
  ["Verkkosivujen tekijä", "Sisältyy"],
  ["Valokuvaaja ja videokuvaaja", "Sisältyy (Peak ja Maximum)"],
  ["Verkkotunnus ja webhotelli", "Sisältyy"],
  ["Ylläpito, päivitykset ja varmuuskopiot", "Sisältyy"],
  ["Muutokset ja päivitykset tuntihinnalla", "Sisältyy – viesti riittää"],
];

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" aria-hidden>
      <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export default function PriceComparison({ index = "04" }: { index?: string }) {
  const table = useRef<HTMLDivElement>(null);

  // Taulukko tulee esiin rivi kerrallaan: kehys ensin, sitten rivit ylhäältä alas
  useGSAP(
    () => {
      if (prefersReducedMotion() || !table.current) return;
      const rows = table.current.querySelectorAll("tr");
      // Hover-siirtymät pois animaation ajaksi, jotta ne eivät hidasta sisääntuloa
      gsap.set(rows, { transition: "none" });
      gsap
        .timeline({ scrollTrigger: { trigger: table.current, start: "top 82%", once: true } })
        .fromTo(table.current, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" })
        .fromTo(
          rows,
          { opacity: 0, y: 22, filter: "blur(6px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.75, ease: "power3.out", stagger: 0.14, clearProps: "transform,filter,opacity,transition" },
          0.1,
        );
    },
    { scope: table },
  );

  return (
    <section aria-labelledby="vertailu-otsikko" className="section-y border-t border-line">
      <div className="container-x">
        <SectionHeader
          index={index}
          label="Mistä hinta koostuu"
          title="Yksi kumppani, ei viittä."
          text="Hinta kattaa työn, jonka tavallisesti hankkisit 4–5 eri toimittajalta – ja jokaisen muutoksen, jonka tarvitset sivustosi elinkaaren aikana."
          id="vertailu-otsikko"
        />
        <div ref={table} className="card-lift card-lift-sm mt-16 overflow-hidden rounded-[1.75rem] border border-line hover:border-line-strong">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Vertailu: palvelut erikseen hankittuna ja Northglassilla</caption>
            <thead>
              <tr className="bg-ink-2">
                <th scope="col" className="label w-1/2 px-5 py-5 font-normal md:px-10">Jos hankit itse</th>
                <th scope="col" className="label w-1/2 border-l border-line px-5 py-5 font-normal text-fg md:px-10">Northglassilla</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([own, ours]) => (
                <tr key={own} className="row-hover border-t border-line">
                  <td className="px-5 py-5 text-muted md:px-10 md:py-6 md:text-lg">{own}</td>
                  <td className="border-l border-line px-5 py-5 md:px-10 md:py-6 md:text-lg">
                    <span className="flex items-start gap-3">
                      <span className="mt-1.5 md:mt-2">
                        <Check />
                      </span>
                      {ours}
                    </span>
                  </td>
                </tr>
              ))}
              <tr className="row-hover border-t border-line-strong bg-ink-2">
                <td className="px-5 py-6 text-muted md:px-10 md:py-8 md:text-lg">Monta laskua ja monta yhteyshenkilöä</td>
                <td className="border-l border-line px-5 py-6 md:px-10 md:py-8">
                  <span className="font-serif text-[clamp(1.4rem,2.6vw,2.2rem)] leading-tight">Yksi kiinteä hinta, yksi yhteyshenkilö</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
