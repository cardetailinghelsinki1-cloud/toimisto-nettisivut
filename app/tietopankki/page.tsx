import { pageMetadata } from "@/lib/metadata";
import { projects } from "@/lib/projects";
import { articles, glossary } from "@/lib/articles";
import { site } from "@/lib/site";
import PageHero from "@/components/sections/PageHero";
import ArticleList from "@/components/article/ArticleList";
import Glossary from "@/components/article/Glossary";
import ProjectsGrid from "@/components/sections/ProjectsGrid";
import IncludedAll from "@/components/sections/IncludedAll";
import JsonLd from "@/components/ui/JsonLd";

export const metadata = pageMetadata({
  title: "Tietopankki",
  description:
    "Selkeät vastaukset palveluyrittäjän kysymyksiin verkkosivuista: hinnat, näkyvyys Googlessa ja tekoälyhauissa, sisältö ja uudistus. Lisäksi sanasto ja työnäytteemme.",
  path: "/tietopankki",
});

const tabs = [
  { href: "#artikkelit", label: "Artikkelit", count: articles.length },
  { href: "#sanasto", label: "Sanasto", count: glossary.length },
  { href: "#tyonaytteet", label: "Työnäytteet", count: projects.length },
];

/*
 * Tietopankki korvasi Työt-sivun (/tyot ohjautuu tänne). Työnäytteet ja
 * "Kaikki paketit sisältävät" -osio ovat sivun lopussa.
 */
export default function Page() {
  return (
    <>
      <PageHero
        index="01"
        label="Tietopankki"
        title="Tietoa ennen päätöstä."
        intro="Oppaita ja vastauksia palveluyrittäjälle: mitä verkkosivut maksavat, miten asiakas löytää sinut ja mikä saa kävijän ottamaan yhteyttä. Selkokielellä, ilman teknisiä termejä."
        meta={[
          ["Artikkelia", String(articles.length)],
          ["Termiä", String(glossary.length)],
        ]}
      />

      {/* Välilehdet sivun osioihin */}
      <nav aria-label="Tietopankin osiot" className="container-x">
        <ul className="flex flex-wrap gap-2.5 border-b border-line pb-8">
          {tabs.map((t) => (
            <li key={t.href}>
              <a
                href={t.href}
                className="inline-flex items-center gap-2.5 rounded-full border border-line-strong px-5 py-2.5 text-[0.95rem] transition-colors duration-300 hover:border-fg hover:bg-white/5"
              >
                {t.label}
                <span className="font-mono text-[0.75rem] text-dim">{t.count}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <ArticleList articles={articles} index="02" />
      <Glossary items={glossary} index="03" />
      <div id="tyonaytteet" className="scroll-mt-20 border-t border-line">
        <ProjectsGrid projects={projects} index="04" />
      </div>
      <IncludedAll />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: `${site.name} – Tietopankki`,
          url: `${site.url}/tietopankki`,
          inLanguage: "fi",
          blogPost: articles.map((a) => ({
            "@type": "BlogPosting",
            headline: a.title,
            url: `${site.url}/tietopankki/${a.slug}`,
            datePublished: a.date,
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "DefinedTermSet",
          name: "Verkkosivujen sanasto",
          hasDefinedTerm: glossary.map((g) => ({ "@type": "DefinedTerm", name: g.term, description: g.def })),
        }}
      />
    </>
  );
}
