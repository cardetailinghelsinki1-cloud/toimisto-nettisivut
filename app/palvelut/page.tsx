import { pageMetadata } from "@/lib/metadata";
import { services } from "@/lib/site";
import { faqs, processSteps } from "@/lib/content";
import PageHero from "@/components/sections/PageHero";
import ServicesGrid from "@/components/sections/ServicesGrid";
import Pricing from "@/components/sections/Pricing";
import PriceComparison from "@/components/sections/PriceComparison";
import ProcessTimeline from "@/components/sections/ProcessTimeline";
import Faq from "@/components/sections/Faq";
import JsonLd from "@/components/ui/JsonLd";

export const metadata = pageMetadata({
  title: "Palvelut ja hinnat",
  description:
    "Verkkosivut, brändi, hakukone- ja tekoälyoptimointi ja kuvaukset kiinteällä kuukausi- tai vuosihinnalla. Ei aloitusmaksua – paketit alkaen 139 €/kk tai 1 409 €/vuosi.",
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
        intro="Suunnittelusta hakunäkyvyyteen ja ylläpitoon – osaava tiimimme hoitaa kaiken puolestasi yhdellä kiinteällä hinnalla, ilman aloitusmaksua."
        meta={[
          ["Palvelua", "6"],
          ["Pakettia", "3"],
        ]}
      />
      <ServicesGrid
        services={services}
        index="02"
        title="Palvelut tarkemmin."
        text="Kaikki tämä kuuluu kumppanuuteemme. Valitsemasi paketti määrää, kuinka laajasti."
        detailed
      />
      <Pricing index="03" />
      <PriceComparison index="04" />
      <ProcessTimeline steps={processSteps} index="05" />
      <Faq items={faqs} index="06" />
    </>
  );
}
