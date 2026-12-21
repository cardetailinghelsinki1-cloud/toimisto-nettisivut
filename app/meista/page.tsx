import { pageMetadata } from "@/lib/metadata";
import { team } from "@/lib/team";
import PageHero from "@/components/sections/PageHero";
import StoryValues from "@/components/sections/StoryValues";
import Team from "@/components/sections/Team";
import WhyUs from "@/components/sections/WhyUs";

export const metadata = pageMetadata({
  title: "Meistä",
  description:
    "Tiedämme, miltä kiireisen palveluyrityksen arki tuntuu. Siksi teemme palveluyritysten verkkosivuista toimivan kasvukanavan – ja hoidamme ne puolestasi.",
  path: "/meista",
});

const story = [
  "Tiedämme, miltä kiireisen palveluyrityksen arki tuntuu – koska olemme eläneet sitä itse.",
  "Perustajamme on työskennellyt palvelualalla vuosia ja pyörittänyt kiireistä palveluyritystä. Päivät täyttyivät asiakkaista ja kaikesta, mitä yrityksen pyörittäminen vaatii. Oma aika oli rajallista, ja verkkosivut jäivät aina listan hännille – vaikka juuri niiden kautta moni uusi asiakas teki ensimmäisen päätöksensä.",
  "Sama tilanne toistuu monessa yrityksessä. Aikaa, osaamista tai resursseja ei ole suunnitella sivuja, jotka oikeasti tuovat varauksia ja yhteydenottoja – saati pitää niitä ajan tasalla. Silti sivusto on usein ensimmäinen paikka, jossa asiakas kohtaa yrityksesi. Vanhentunut sivusto kertoo kävijälle, että yrityskin on jäänyt ajastaan, vaikka todellisuus olisi päinvastainen.",
  "Siksi Northglass on olemassa. Suunnittelemme, rakennamme ja hoidamme palveluyritysten verkkosivut niin, että ne näyttävät yhtä hyvältä kuin palvelusi on – ja ohjaavat kävijän varaamaan, soittamaan tai pyytämään tarjousta. Sinä pyörität yritystä, me teemme sivuistasi toimivan kasvukanavan.",
];

const values = [
  { title: "Selkeys", text: "Puhumme suoraan, hinnoittelemme läpinäkyvästi ja teemme sivuja, joista kävijä löytää olennaisen heti." },
  { title: "Laatu", text: "Viimeistelemme yksityiskohdat – typografiasta latausaikaan. Hyvä ei riitä, kun erinomainen on mahdollista." },
  { title: "Rohkeus", text: "Emme kopioi kilpailijoita. Etsimme ratkaisun, joka erottaa sinut ja jää mieleen." },
  { title: "Kumppanuus", text: "Olemme aina puhelun tai viestin päässä. Julkaisu ei ole loppu – kehitämme sivuja kanssasi tulosten perusteella." },
];

const reasons = [
  { title: "Osaava tiimi hoitaa kaiken", text: "Suunnittelu, tekstit, kuvat, sivut, ylläpito ja jokainen muutos – puolestasi. Yksi yhteyshenkilö, ei pallottelua eri toimittajien välillä." },
  { title: "Räätälöity, ei pohjaa", text: "Jokainen sivusto suunnitellaan alusta asti sinun yrityksellesi. Siksi se myös erottuu." },
  { title: "Nopeat ja löydettävät", text: "Tekninen laatu, hakukoneoptimointi ja tekoälyoptimointi kuuluvat jokaiseen projektiin – eivät ole lisämaksullisia jälkiajatuksia." },
  { title: "Yksi hinta, kaikki mukana", text: "Kiinteä kuukausi- tai vuosimaksu sisältää suunnittelun, ylläpidon, verkkotunnuksen ja tarvittavat palvelut. Ei aloitusmaksua." },
];

export default function Page() {
  return (
    <>
      <PageHero
        index="01"
        label="Meistä"
        title="Yrittäjältä yrittäjälle."
        intro="Teemme palveluyritysten verkkosivuista toimivan kasvukanavan – ja hoidamme ne puolestasi, koska tiedämme, ettei kiireisen yrittäjän päivässä ole siihen ylimääräisiä tunteja."
        meta={[
          ["Kotipaikka", "Helsinki"],
          ["Tiimi", "2–3 henkeä"],
        ]}
      />
      <StoryValues paragraphs={story} values={values} index="02" />
      <Team team={team} index="03" />
      <WhyUs reasons={reasons} index="04" />
    </>
  );
}
