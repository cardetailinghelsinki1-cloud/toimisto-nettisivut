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
    "Verkkosivut, brändi, hakukone- ja tekoälyoptimointi ja kuvaukset yhdellä kiinteällä hinnalla. Ei aloitusmaksua – paketit alkaen 129 €/kk tai 1 299 €/vuosi.",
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
        intro="Suunnittelusta ja kuvauksista hakunäkyvyyteen ja ylläpitoon – osaava tiimimme hoitaa kaiken puolestasi yhdellä kiinteällä hinnalla, ilman aloitusmaksua."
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
      <ProcessTimeline steps={processSteps} index="04" />
      <Faq items={faqs} index="05" />
    </>
  );
}
