import { pageMetadata } from "@/lib/metadata";
import { services } from "@/lib/site";
import { faqs, processSteps } from "@/lib/content";
import PageHero from "@/components/sections/PageHero";
import ServicesGrid from "@/components/sections/ServicesGrid";
import Pricing from "@/components/sections/Pricing";
import ProcessTimeline from "@/components/sections/ProcessTimeline";
import Faq from "@/components/sections/Faq";
import JsonLd from "@/components/ui/JsonLd";

export const metadata = pageMetadata({
  title: "Palvelut ja hinnat",
  description:
    "Verkkosivut, brändi, hakukone- ja tekoälyoptimointi, tilakuvaukset ja avaimet käteen -toteutukset. Paketit alkaen 129 €/kk tai 1 119 € kertamaksuna.",
  path: "/palvelut",
});

export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <PageHero
        index="01"
        label="Palvelut"
        title="Kaikki mitä sivusi tarvitsevat."
        intro="Suunnittelusta ja kuvauksista hakunäkyvyyteen ja ylläpitoon. Valitse yksittäinen palvelu tai anna meidän hoitaa koko kokonaisuus avaimet käteen."
        meta={[
          ["Palvelua", "6"],
          ["Pakettia", "3"],
        ]}
      />
      <ServicesGrid
        services={services}
        index="02"
        title="Palvelut tarkemmin."
        text="Jokainen palvelu toimii yksinään, mutta parhaimmillaan ne ovat yhdessä."
        detailed
      />
      <Pricing index="03" />
      <ProcessTimeline steps={processSteps} index="04" />
      <Faq items={faqs} index="05" />
    </>
  );
}
