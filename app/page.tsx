import JsonLd from "@/components/ui/JsonLd";
import { site } from "@/lib/site";
import Faq from "@/components/sections/Faq";
import HeroTunnel from "@/components/sections/HeroTunnel";
import ServicesGrid from "@/components/sections/ServicesGrid";
import Pricing from "@/components/sections/Pricing";
import ProcessTimeline from "@/components/sections/ProcessTimeline";
import SelectedWorks from "@/components/sections/SelectedWorks";
import Stats from "@/components/sections/Stats";
import CrystalJourney from "@/components/depth/CrystalJourney";
import DepthField from "@/components/depth/DepthField";
import DemoShowcase from "@/components/demo/DemoShowcase";
import { projects } from "@/lib/projects";
import { services } from "@/lib/site";
import { faqs, processSteps } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

const base = pageMetadata({
  title: "Verkkosivut palveluyrityksille – ilman aloitusmaksua",
  description:
    "Northglass Digital suunnittelee, rakentaa ja hoitaa verkkosivujasi puolestasi ja tekee niistä toimivan kasvukanavan – yhdellä kiinteällä hinnalla, ilman aloitusmaksua.",
  path: "/",
});
// Etusivulla otsikkopohja ei ole käytössä, joten brändi lisätään itse.
export const metadata = { ...base, title: { absolute: "Verkkosivut palveluyrityksille – ilman aloitusmaksua | Northglass Digital" } };

const phrases = [
  {
    title: "Avaimet käteen.",
    text: "Hoidamme sivustosi suunnittelusta ylläpitoon yhdellä kiinteällä hinnalla – ilman aloitusmaksua ja erillisiä kuluja päivityksistä tai ylläpidosta. Verkkotunnus pysyy aina sinun nimissäsi.",
  },
  {
    title: "Ensivaikutelma ratkaisee.",
    text: "Kävijä muodostaa mielikuvansa sekunneissa. Siksi jokainen sivusto suunnitellaan visuaalisesti alusta loppuun ilman valmispohjia. Peak- ja Maximum-paketeissa mukana ovat myös räätälöidyt animaatiot ja 3D-elementit.",
  },
  {
    title: "Design, joka myy.",
    text: "Meille kaunis ei kuitenkaan riitä. Jokainen osio ohjaa kävijää kohti varausta tai yhteydenottoa, ja sinut löydetään hakukoneiden lisäksi myös tekoälyhauista.",
  },
  {
    title: "Lasinkirkasta suunnittelua pohjoisesta.",
    text: "Jokainen yksityiskohta on harkittu – typografiasta latausaikaan. Kuvaamme liiketilasi tai palvelusi itse, ja siksi sivumme näyttävät hyvältä ja toimivat vielä paremmin.",
  },
];

// Valitut työt -osiossa näytetään neljä projektia (kaikki näkyvät Tietopankki-sivun lopussa)
const featured = ["saaristo-bistro", "hohde-siivous", "vire-sahko", "studio-sade"]
  .map((slug) => projects.find((p) => p.slug === slug))
  .filter((p) => p !== undefined);

// Lupaukset, eivät keksittyjä tuloksia. Sama lista näkyy Numeroina-osiossa ja heron pienoismallissa:
// muuta tätä, niin molemmat päivittyvät.
const stats = [
  { value: 100, suffix: " %", label: "Tehty Suomessa", note: "Suunnittelu, tekstit, kuvaus ja tuki tehdään Suomessa suomalaisella tiimillä." },
  { value: 0, suffix: " €", label: "Aloitusmaksu", note: "Ei aloitusmaksua – vain kiinteä kuukausi- tai vuosihinta, joka sisältää kaiken." },
  { value: 3, prefix: "1–", suffix: " vk", label: "Valmis sivusto", note: "Tyypillinen projekti aloituspalaverista julkaisuun." },
  { value: 24, suffix: " h", label: "Vastausaika", note: "Olemme puhelun tai viestin päässä – myös äkillisissä muutoksissa." },
];
const heroStats = stats.map((s) => ({ value: `${s.prefix ?? ""}${s.value}${s.suffix ?? ""}`, label: s.label }));

export default function Home() {
  return (
    <>
      {/* Sivuston nimi Googlen hakutuloksiin (vain etusivulle) */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${site.url}/#sivusto`,
          name: site.name,
          url: `${site.url}/`,
          inLanguage: "fi",
          publisher: { "@id": `${site.url}/#yritys` },
        }}
      />
      <HeroTunnel
        eyebrow="Verkkokumppani palveluyrityksille — ilman aloitusmaksua"
        title={
          <>
            Sivut, jotka <br className="md:hidden" />
            <em className="text-shine [background-position:0%_50%]">jäävät mieleen.</em>
          </>
        }
        intro="Suunnittelemme, rakennamme ja hoidamme verkkosivusi puolestasi – yksi kumppani, yksi kiinteä hinta. Sinä pyörität yritystä, me teemme sivuistasi toimivan kasvukanavan."
        phrases={phrases}
        stats={heroStats}
        mobile={{ line: "0 € aloitus · valmis 1–3 vk · 100 % tehty Suomessa" }}
        images={{ high: projects.map((p) => p.texture), low: projects.map((p) => p.imageSm) }}
      />
      {/* Tunnelin jälkeen sisältö leijuu avaruudessa: vieritys liikuttaa kameraa syvemmälle */}
      <DepthField density={2.4}>
      {/* Koneella osioiden takana lasitimantti kiertoratoineen; vieritys lennättää kameraa sen ympäri */}
      <CrystalJourney home>
      <ServicesGrid
        emerge
        className="!pt-10 md:!pt-14"
        services={services}
        title="Mitä teemme."
        text="Brändistä ja kuvauksista sivuihin, hakunäkyvyyteen ja ylläpitoon – hoidamme kaiken puolestasi, eikä sinun tarvitse koordinoida viittä eri tekijää."
        link={{ href: "/palvelut", label: "Kaikki palvelut ja paketit" }}
      />
      <DemoShowcase index="03" />
      <ProcessTimeline steps={processSteps} index="04" depth />
      <Pricing index="05" depth />
      <SelectedWorks
        projects={featured}
        index="06"
        text="Konsepteja eri toimialoille – näin ajattelemme. Oikeat asiakasreferenssit päivittyvät tähän pian."
      />
      <Stats stats={stats} depth />
      {/* Asiakaskertomukset piilotettu, kunnes oikeita on – palauta: <TestimonialsPreview testimonials={testimonials} index="06" /> */}
      <Faq items={faqs} index="07" />
      </CrystalJourney>
      </DepthField>
    </>
  );
}
