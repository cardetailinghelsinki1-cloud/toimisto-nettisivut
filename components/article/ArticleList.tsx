"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { categories, type Article, type Category } from "@/lib/articles";
import SectionHeader from "@/components/ui/SectionHeader";
import ArticleCard from "./ArticleCard";

/**
 * Korttien leveydet niin, ettei viimeiselle riville jää yksittäistä korttia:
 * uusin artikkeli koko leveydeltä, sitten puolikkaat ja kolmannekset (xl, 6 saraketta).
 * Tabletilla (2 saraketta) pariton viimeinen kortti venyy koko leveydelle.
 */
function spanFor(i: number, n: number, featured: boolean) {
  if (featured && i === 0) return "md:col-span-2 xl:col-span-6";
  const j = featured ? i - 1 : i;
  const rest = featured ? n - 1 : n;
  const halves = rest % 3 === 0 ? 0 : rest % 3 === 2 ? 2 : rest >= 4 ? 4 : rest;
  const xl = j < halves ? "xl:col-span-3" : "xl:col-span-2";
  const md = rest % 2 === 1 && j === rest - 1 ? "md:col-span-2" : "";
  return `${md} ${xl}`;
}

/** Tietopankin artikkelilistaus: aihesuodattimet ja korttiruudukko, uusin artikkeli isona. */
export default function ArticleList({ articles, index = "02" }: { articles: Article[]; index?: string }) {
  const [active, setActive] = useState<Category | "Kaikki">("Kaikki");
  const used = categories.filter((c) => articles.some((a) => a.category === c));
  const shown = active === "Kaikki" ? articles : articles.filter((a) => a.category === active);

  // Suodatus muuttaa sivun korkeutta: päivitä skrollausanimaatioiden kohdat
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [active]);

  return (
    <section id="artikkelit" aria-labelledby="artikkelit-otsikko" className="section-y scroll-mt-20">
      <div className="container-x">
        <SectionHeader
          index={index}
          label="Artikkelit"
          id="artikkelit-otsikko"
          title="Selkeät vastaukset."
          text="Vastauksia kysymyksiin, jotka tulevat vastaan, kun palveluyritys hankkii tai uudistaa verkkosivujaan: mitä sivut maksavat, miten asiakas löytää sinut ja mikä saa kävijän ottamaan yhteyttä."
        />

        <div role="group" aria-label="Suodata aiheen mukaan" className="mt-14 flex flex-wrap gap-2.5">
          {(["Kaikki", ...used] as const).map((c) => {
            const count = c === "Kaikki" ? articles.length : articles.filter((a) => a.category === c).length;
            const on = active === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(c)}
                className={`rounded-full border px-4 py-2 text-[0.9rem] transition-colors duration-300 ${
                  on ? "border-fg bg-fg text-ink" : "border-line-strong text-muted hover:border-fg hover:text-fg"
                }`}
              >
                {c} <span className={on ? "text-ink/60" : "text-dim"}>{count}</span>
              </button>
            );
          })}
        </div>

        <ul className="mt-8 grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-6">
          {shown.map((a, i) => (
            <li key={a.slug} className={spanFor(i, shown.length, active === "Kaikki")}>
              <ArticleCard article={a} index={articles.indexOf(a)} featured={i === 0 && active === "Kaikki"} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
