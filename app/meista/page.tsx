import { pageMetadata } from "@/lib/metadata";
import PageHero from "@/components/sections/PageHero";
import DepthField from "@/components/depth/DepthField";
import SpaceJourney from "@/components/depth/SpaceJourney";
import StoryValues from "@/components/sections/StoryValues";
import WhyUs from "@/components/sections/WhyUs";

export const metadata = pageMetadata({
  title: "Meistä",
  description:
    "Northglass Digital on helsinkiläinen verkkosivutoimisto palveluyrityksille. Tiedämme, miltä kiireisen palveluyrityksen arki tuntuu – siksi teemme verkkosivuista toimivan kasvukanavan ja hoidamme ne puolestasi.",
  path: "/meista",
});

const story = [
  "Tiedämme, miltä kiireisen palveluyrityksen arki tuntuu – koska olemme eläneet sitä itse.",
  "Perustajamme on työskennellyt palvelualalla vuosia ja pyörittänyt kiireistä palveluyritystä. Päivät täyttyivät asiakkaista ja kaikesta, mitä yrityksen pyörittäminen vaatii. Oma aika oli rajallista, ja verkkosivut jäivät aina listan hännille – vaikka juuri niiden kautta moni uusi asiakas teki ensimmäisen päätöksensä.",
  "Sama tilanne toistuu monessa yrityksessä. Aikaa, osaamista tai resursseja ei ole suunnitella sivuja, jotka oikeasti tuovat varauksia ja yhteydenottoja – saati pitää niitä ajan tasalla. Silti sivusto on usein ensimmäinen paikka, jossa asiakas kohtaa yrityksesi. Vanhentunut sivusto kertoo kävijälle, että yrityskin on jäänyt ajastaan, vaikka todellisuus olisi päinvastainen.",
  "Siksi Northglass on olemassa. Suunnittelemme, rakennamme ja hoidamme palveluyritysten verkkosivut niin, että ne näyttävät yhtä hyvältä kuin palvelusi on – ja ohjaavat kävijän varaamaan, soittamaan tai pyytämään tarjousta. Sinä pyörität yritystä, me teemme sivuistasi toimivan kasvukanavan.",
];

const values = [
  { title: "Selkeys", text: "Puhumme suoraan ja ymmärrettävästi, ilman vaikeita teknisiä termejä. Yksi kiinteä hinta, ei piilokuluja eikä yllätyslaskuja." },
  { title: "Huolellisuus", text: "Viimeistelemme jokaisen yksityiskohdan, ja sivusto julkaistaan vasta, kun olet hyväksynyt kaiken. Muokkaamme niin kauan, että olet tyytyväinen." },
  { title: "Rohkeus", text: "Emme kopioi kilpailijoita emmekä käytä valmispohjia. Etsimme ratkaisun, joka erottaa sinut ja jää asiakkaan mieleen." },
  { title: "Kumppanuus", text: "Julkaisu ei ole loppu vaan alku. Olemme aina puhelun tai viestin päässä ja kehitämme sivujasi tulosten perusteella." },
];

const reasons = [
  { title: "Yksi kumppani, ei viittä", text: "Suunnittelu, tekstit, kuvaukset, sivut, ylläpito ja jokainen muutos hoituvat meiltä. Sinulla on yksi yhteyshenkilö, eikä asioita tarvitse pallotella eri toimittajien välillä." },
  { title: "Suunniteltu juuri sinulle", text: "Jokainen sivusto suunnitellaan alusta asti sinun yrityksellesi ja asiakkaillesi. Siksi se myös erottuu." },
  { title: "Et maksa ennen julkaisua", text: "Ei aloitusmaksua, ja laskutus alkaa vasta, kun olet hyväksynyt sivusi ja ne on julkaistu. Kiinteä kuukausi- tai vuosimaksu kattaa kaiken muun." },
  { title: "Lähellä, kun tarvitset", text: "Toimimme pääkaupunkiseudulla, joten tapaamme sinut ja kuvaamme tilasi tarvittaessa paikan päällä. Muutokset hoituvat soitolla tai viestillä." },
];

export default function Page() {
  return (
    <>
      <PageHero
        index="01"
        label="Meistä"
        title="Enemmän kuin nettisivut."
        intro="Olemme helsinkiläinen verkkosivutoimisto. Teemme palveluyritysten verkkosivuista toimivan kasvukanavan – ja hoidamme ne puolestasi, koska tiedämme, ettei kiireisen yrittäjän päivässä ole siihen ylimääräisiä tunteja."
        meta={[
          ["Kotipaikka", "Helsinki"],
          ["Tiimisi", "2–3 henkeä"],
        ]}
      />
      {/* Koneella tarina, arvot ja syyt yhtenä avaruusmatkana; puhelimella tavallinen asettelu etusivun syvyysefekteillä.
          Tiimiosio piilotettu toistaiseksi – palauta: <Team team={team} index="03" /> (lib/team.ts) */}
      <DepthField extras density={2.4}>
        <SpaceJourney
          story={story}
          values={values}
          reasons={reasons}
          fallback={
            <>
              <StoryValues paragraphs={story} values={values} index="02" />
              <WhyUs reasons={reasons} index="03" />
            </>
          }
        />
      </DepthField>
    </>
  );
}
