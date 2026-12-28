import { pageMetadata } from "@/lib/metadata";
import { projects } from "@/lib/projects";
import { articles } from "@/lib/articles";
import { glossary } from "@/lib/glossary";
import { site } from "@/lib/site";
import DepthField from "@/components/depth/DepthField";
import CrystalJourney from "@/components/depth/CrystalJourney";
import PageHero from "@/components/sections/PageHero";
import ArticleList from "@/components/article/ArticleList";
import Dictionary from "@/components/article/Dictionary";
import ProjectsGrid from "@/components/sections/ProjectsGrid";
import IncludedAll from "@/components/sections/IncludedAll";
import JsonLd from "@/components/ui/JsonLd";
import DemoShowcase from "@/components/demo/DemoShowcase";

export const metadata = pageMetadata({
  title: "Tietopankki",
  description:
    "Selkeät vastaukset palveluyrittäjän kysymyksiin verkkosivuista: hinnat, näkyvyys Googlessa ja tekoälyhauissa, sisältö ja uudistus. Lisäksi sanasto ja työnäytteemme.",
  path: "/tietopankki",
});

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
      />
      <DepthField extras density={2.4}>
      <DemoShowcase index="02" />
      <CrystalJourney dim={0.6}>
      <ArticleList articles={articles} index="03" />
      <Dictionary index="04" />
      <div id="tyonaytteet" className="scroll-mt-20 border-t border-line">
        <ProjectsGrid projects={projects} index="05" hideOnDesktop={["rakennus-vahva"]} />
      </div>
      <IncludedAll />
      </CrystalJourney>
      </DepthField>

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
          name: "Verkkosivujen sanakirja",
          hasDefinedTerm: glossary.map((g) => ({ "@type": "DefinedTerm", name: g.term, description: g.def })),
        }}
      />
    </>
  );
}
