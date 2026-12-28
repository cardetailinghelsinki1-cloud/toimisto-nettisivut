/** Esimerkkisivusto-osion sisältö: kuvitteellinen Hoitola Iltakaste ja sen sivuilla esitellyt ominaisuudet. */

export type DemoFeature = {
  /** Puhelimen näkymän tunniste */
  screen: "etusivu" | "3d" | "hinnasto" | "ajanvaraus" | "haku" | "tekoaly" | "kieli" | "laitteet";
  title: string;
  text: string;
  /** Paketti, josta alkaen ominaisuus on mukana */
  pkg: "Base" | "Peak" | "Maximum";
};

export const demoBrand = {
  name: "Hoitola Iltakaste",
  short: "Iltakaste",
  place: "Kallio, Helsinki",
  domain: "iltakaste.fi",
};

export const demoFeatures: DemoFeature[] = [
  {
    screen: "etusivu",
    title: "Konvertoiva rakenne",
    text: "Kävijä näkee heti, mitä yritys tekee ja missä se toimii. Varaa aika -painike on aina käden ulottuvilla, joten varaaminen ei vaadi etsimistä.",
    pkg: "Base",
  },
  {
    screen: "3d",
    title: "Räätälöidyt animaatiot ja 3D-elementit",
    text: "Pyörivä tuotepullo ja pehmeät siirtymät antavat sivulle oman tunnelman. Liike suunnitellaan brändin mukaan ja pidetään kevyenä, jotta sivu latautuu nopeasti puhelimellakin.",
    pkg: "Peak",
  },
  {
    screen: "hinnasto",
    title: "Räätälöity suunnittelu ilman valmispohjia",
    text: "Hoidot, kestot ja hinnat yhdellä silmäyksellä. Ulkoasu, värit ja fontit suunnitellaan yrityksen omaan tyyliin, ei valmiin pohjan päälle.",
    pkg: "Base",
  },
  {
    screen: "ajanvaraus",
    title: "Ajanvaraus",
    text: "Asiakas valitsee hoidon ja vapaan ajan suoraan sivulta, ja vahvistus lähtee sähköpostiin. Varauksia voi tulla silloinkin, kun puhelimeen ei ehdi vastata.",
    pkg: "Peak",
  },
  {
    screen: "haku",
    title: "Tekninen hakukoneoptimointi ja rakenteinen data",
    text: "Sivuille lisätään koneluettavat tiedot palveluista, aukioloajoista ja usein kysytyistä kysymyksistä. Niiden avulla Google ymmärtää sivut ja voi näyttää tiedot suoraan hakutuloksessa.",
    pkg: "Base",
  },
  {
    screen: "tekoaly",
    title: "Tekoälyhakunäkyvyys",
    text: "Yhä useampi kysyy suosituksia ChatGPT:ltä tai Googlen tekoälyltä. Kirjoitamme sivut ja niiden taustatiedot niin, että tekoäly löytää yrityksen ja osaa kertoa siitä oikein.",
    pkg: "Peak",
  },
  {
    screen: "kieli",
    title: "Kieliversiot: suomi ja englanti",
    text: "Yhdellä napautuksella sivut vaihtuvat englanniksi. Kumpikin kieliversio näkyy hakukoneissa omana sivunaan.",
    pkg: "Maximum",
  },
  {
    screen: "laitteet",
    title: "Toimii kaikilla laitteilla ja on suojattu",
    text: "Sama sivusto toimii puhelimella, tabletilla ja tietokoneella. Suojattu yhteys ja säännölliset päivitykset pitävät sivut ja kävijöiden tiedot turvassa.",
    pkg: "Base",
  },
];
