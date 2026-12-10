import { pageMetadata } from "@/lib/metadata";
import { team } from "@/lib/team";
import PageHero from "@/components/sections/PageHero";
import StoryValues from "@/components/sections/StoryValues";
import Team from "@/components/sections/Team";
import WhyUs from "@/components/sections/WhyUs";

export const metadata = pageMetadata({
  title: "Meistä",
  description:
    "Northglass Digital on helsinkiläinen web-toimisto, joka tekee elokuvamaisia, nopeita ja hakukoneystävällisiä verkkosivuja. Tutustu tarinaamme, arvoihimme ja tiimiin.",
  path: "/meista",
});

// [TÄYDENNÄ] Tarina on luonnos – tarkista ja täydennä omilla tiedoilla.
const story = [
  "Northglass syntyi ajatuksesta, että pienelläkin yrityksellä pitää olla varaa näyttää isolta.",
  "[TÄYDENNÄ: perustamisvuosi ja tausta] Näimme, kuinka moni hyvä yritys hukkui verkossa vanhentuneiden pohjien ja hitaiden sivujen alle. Halusimme tehdä toisin: yhdistää elokuvamaisen ilmeen, nopean tekniikan ja selkeän viestin – ja hoitaa kaiken niin, ettei asiakkaan tarvitse huolehtia mistään teknisestä.",
  "Nimi kertoo, mihin pyrimme: pohjoista selkeyttä ja lasinkirkasta suunnittelua. Ei turhaa koristelua, vain se mikä toimii – tehtynä huolella.",
];

const values = [
  { title: "Selkeys", text: "Puhumme suoraan, hinnoittelemme läpinäkyvästi ja teemme sivuja, joista kävijä löytää olennaisen heti." },
  { title: "Laatu", text: "Viimeistelemme yksityiskohdat – typografiasta latausaikaan. Hyvä ei riitä, kun erinomainen on mahdollista." },
  { title: "Rohkeus", text: "Emme kopioi kilpailijoita. Etsimme ratkaisun, joka erottaa sinut ja jää mieleen." },
  { title: "Kumppanuus", text: "Julkaisu ei ole loppu. Kehitämme sivuja kanssasi tulosten perusteella niin kauan kuin teemme yhteistyötä." },
];

const reasons = [
  { title: "Kaikki yhdeltä tekijältä", text: "Brändi, kuvaukset, tekstit, sivut ja ylläpito. Yksi yhteyshenkilö, ei pallottelua eri toimittajien välillä." },
  { title: "Räätälöity, ei pohjaa", text: "Jokainen sivusto suunnitellaan alusta asti sinun yrityksellesi. Siksi se myös erottuu." },
  { title: "Nopeat ja löydettävät", text: "Tekninen laatu, hakukoneoptimointi ja tekoälyoptimointi kuuluvat jokaiseen projektiin – eivät ole lisämaksullisia jälkiajatuksia." },
  { title: "Selkeä hinta", text: "Kolme pakettia, kuukausi- tai kertamaksu. Saat kiinteän tarjouksen ennen kuin mitään aloitetaan." },
];

export default function Page() {
  return (
    <>
      <PageHero
        index="01"
        label="Meistä"
        title="Pohjoista selkeyttä."
        intro="Olemme helsinkiläinen web-toimisto. Teemme verkkosivuja, jotka näyttävät premiumilta, latautuvat hetkessä ja tuovat yhteydenottoja."
        meta={[["Kotipaikka", "Helsinki"]]}
      />
      <StoryValues paragraphs={story} values={values} index="02" />
      <Team team={team} index="03" />
      <WhyUs reasons={reasons} index="04" />
    </>
  );
}
