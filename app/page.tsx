import Faq from "@/components/sections/Faq";
import HeroTunnel from "@/components/sections/HeroTunnel";
import ServicesGrid from "@/components/sections/ServicesGrid";
import Pricing from "@/components/sections/Pricing";
import ProcessTimeline from "@/components/sections/ProcessTimeline";
import SelectedWorks from "@/components/sections/SelectedWorks";
import Stats from "@/components/sections/Stats";
import TestimonialsPreview from "@/components/sections/TestimonialsPreview";
import { projects } from "@/lib/projects";
import { services } from "@/lib/site";
import { testimonials } from "@/lib/testimonials";
import { faqs, processSteps } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Premium-verkkosivut yrityksille",
  description:
    "Northglass Digital suunnittelee, rakentaa ja hoitaa verkkosivujasi puolestasi ja tekee niistä toimivan kasvukanavan – yhdellä kiinteällä hinnalla, ilman aloitusmaksua.",
  path: "/",
});

const phrases = [
  {
    title: "Avaimet käteen.",
    text: "Hoidamme sivustosi suunnittelusta toteutukseen ja ylläpitoon yhdellä kiinteällä hinnalla – ilman aloitusmaksua. Et siis maksa erikseen ylläpidosta, verkkotunnuksista, sisältöpäivityksistä tai mistään muusta. Lisäksi verkkotunnus pysyy aina omissa nimissäsi.",
  },
  {
    title: "Ensivaikutelma ratkaisee.",
    text: "Kävijä muodostaa mielikuvansa sekunneissa. Siksi jokainen sivusto suunnitellaan visuaalisesti alusta loppuun, animaatioineen ja 3D-elementteineen, ilman valmispohjia.",
  },
  {
    title: "Design, joka myy.",
    text: "Meille kaunis ei riitä. Jokainen osio ohjaa kävijää kohti varausta tai yhteydenottoa, ja sinut löydetään hakukoneiden lisäksi myös tekoälyhauista.",
  },
  {
    title: "Lasinkirkasta suunnittelua pohjoisesta.",
    text: "Jokainen yksityiskohta on harkittu – typografiasta latausaikaan. Kuvaamme liiketilasi tai palvelusi itse, ja siksi sivumme näyttävät hyvältä ja toimivat vielä paremmin.",
  },
];

// Valitut työt -osiossa näytetään neljä projektia (kaikki seitsemän näkyvät Asiakaskertomukset-sivulla)
const featured = ["saaristo-bistro", "nordvik-motors", "hotel-kaarna", "studio-sade"]
  .map((slug) => projects.find((p) => p.slug === slug))
  .filter((p) => p !== undefined);

// Lupaukset, eivät keksittyjä tuloksia
const stats = [
  { value: 0, suffix: " €", label: "Aloitusmaksu", note: "Ei aloitusmaksua – vain kiinteä kuukausi- tai vuosihinta, joka sisältää kaiken." },
  { value: 3, prefix: "1–", suffix: " vk", label: "Valmis sivusto", note: "Tyypillinen projekti aloituspalaverista julkaisuun." },
  { value: 24, suffix: " h", label: "Vastausaika", note: "Olemme puhelun tai viestin päässä – myös äkillisissä muutoksissa." },
  { value: 0, label: "Valmispohjaa", note: "Jokainen sivusto suunnitellaan alusta asti juuri sinulle." },
];

export default function Home() {
  return (
    <>
      <HeroTunnel
        eyebrow="Verkkokumppani palveluyrityksille — ilman aloitusmaksua"
        title={
          <>
            Sivut, jotka <em className="text-shine [background-position:0%_50%]">jäävät mieleen.</em>
          </>
        }
        intro="Osaava tiimimme suunnittelee, rakentaa ja hoitaa verkkosivujasi puolestasi – yhdellä kiinteällä hinnalla. Sinä pyörität yritystä, me teemme sivuistasi toimivan kasvukanavan."
        phrases={phrases}
        images={{ high: projects.map((p) => p.texture), low: projects.map((p) => p.imageSm) }}
      />
      <ServicesGrid
        services={services}
        title="Mitä teemme."
        text="Brändistä ja kuvauksista sivuihin, hakunäkyvyyteen ja ylläpitoon – osaava tiimimme hoitaa kaiken puolestasi."
        link={{ href: "/palvelut", label: "Kaikki palvelut ja paketit" }}
      />
      <ProcessTimeline steps={processSteps} index="03" />
      <Pricing index="04" />
      <SelectedWorks
        projects={featured}
        index="05"
        text="Konsepteja eri toimialoille – näin ajattelemme. Oikeat asiakasreferenssit päivittyvät tähän pian."
      />
      <Stats stats={stats} />
      <TestimonialsPreview testimonials={testimonials} index="06" />
      <Faq items={faqs} index="07" />
    </>
  );
}
