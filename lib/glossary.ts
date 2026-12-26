/**
 * Tietopankin sanakirja: verkkosivujen termit selkokielellä.
 * Lisää uusi termi mihin kohtaan tahansa – lista järjestetään aakkosiin automaattisesti.
 * `see` viittaa muihin termeihin niiden `term`-nimellä.
 */

export const termCategories = ["Perusteet", "Näkyvyys", "Tekniikka", "Sisältö", "Myynti"] as const;
export type TermCategory = (typeof termCategories)[number];

export type Term = {
  term: string;
  /** Englanninkielinen nimi tai lyhenne */
  en?: string;
  cat: TermCategory;
  def: string;
  example?: string;
  see?: string[];
};

export const glossary: Term[] = [
  { term: "Alt-teksti", en: "Alt text", cat: "Sisältö", def: "Kuvan lyhyt sanallinen kuvaus, jonka ruudunlukija lukee näkövammaiselle käyttäjälle ja jonka hakukoneet lukevat ymmärtääkseen kuvan sisällön.", example: "”Kampaaja leikkaa asiakkaan hiuksia valoisassa liikkeessä Kalliossa.”", see: ["Saavutettavuus", "Hakukoneoptimointi"] },
  { term: "Analytiikka", en: "Web analytics", cat: "Perusteet", def: "Työkalu, joka kertoo, montako kävijää sivuilla käy, mistä he tulevat ja mitä he tekevät sivuilla. Ilman analytiikkaa sivujen kehittäminen on arvailua.", see: ["Konversio"] },
  { term: "Brändi-ilme", en: "Visual identity", cat: "Sisältö", def: "Yrityksen tunnistettava ulkoasu: logo, värit, fontit ja kuvien tyyli. Yhtenäinen ilme saa yrityksen näyttämään samalta sivuilla, somessa ja painotuotteissa." },
  { term: "CMS", en: "Content Management System", cat: "Tekniikka", def: "Sisällönhallintajärjestelmä eli työkalu, jolla sivujen tekstejä ja kuvia voi muokata ilman ohjelmointia.", example: "WordPress on maailman tunnetuin sisällönhallintajärjestelmä." },
  { term: "DNS", en: "Domain Name System", cat: "Tekniikka", def: "Internetin ”puhelinluettelo”, joka kertoo, mille palvelimelle verkkotunnus ohjaa. DNS-asetuksilla määritetään myös, minne yrityksen sähköpostit menevät.", see: ["Verkkotunnus", "Palvelin"] },
  { term: "GDPR", en: "General Data Protection Regulation", cat: "Perusteet", def: "EU:n tietosuoja-asetus, joka määrää, miten henkilötietoja saa kerätä ja käsitellä. Verkkosivuilla se koskee esimerkiksi yhteydenottolomakkeita ja evästeitä.", example: "Sivuilla on tietosuojaseloste, joka kertoo, mitä lomakkeen tiedoille tapahtuu.", see: ["Yhteydenottolomake"] },
  { term: "Google-yritysprofiili", en: "Google Business Profile", cat: "Näkyvyys", def: "Ilmainen yritysesittely, joka näkyy Googlen hauissa ja kartoissa: osoite, aukioloajat, kuvat ja arvostelut.", see: ["Paikallinen hakukoneoptimointi"] },
  { term: "Hakukoneoptimointi", en: "SEO", cat: "Näkyvyys", def: "Toimenpiteet, joilla sivusto saadaan näkymään paremmin Googlen tavallisissa hakutuloksissa: sisältö, tekniikka ja muilta sivustoilta tulevat linkit.", see: ["Hakusana", "Indeksointi", "Metakuvaus"] },
  { term: "Hakusana", en: "Keyword", cat: "Näkyvyys", def: "Sana tai sanayhdistelmä, jolla asiakas etsii palvelua hakukoneesta. Sivujen teksteissä kannattaa käyttää samoja sanoja kuin asiakkaat.", example: "”Kattoremontti Espoo” tai ”kotisiivous hinta”.", see: ["Hakukoneoptimointi"] },
  { term: "Indeksointi", en: "Indexing", cat: "Näkyvyys", def: "Prosessi, jossa hakukone tallentaa sivun tietokantaansa. Vain indeksoitu sivu voi näkyä hakutuloksissa.", see: ["Sivukartta"] },
  { term: "Konversio", en: "Conversion", cat: "Myynti", def: "Kävijän tekemä toivottu toimenpide, kuten soitto, ajanvaraus tai yhteydenottolomakkeen lähettäminen.", see: ["Toimintakehote"] },
  { term: "Käyttäjäkokemus", en: "UX", cat: "Perusteet", def: "Se, miltä sivuston käyttäminen tuntuu: löytyykö tieto helposti, onko sivu selkeä ja toimiiko kaikki odotetusti." },
  { term: "Latausnopeus", en: "Page speed", cat: "Tekniikka", def: "Aika, jossa sivu avautuu kävijän laitteella. Hidas sivu karkottaa kävijöitä ja heikentää näkyvyyttä hauissa, erityisesti puhelimella." },
  { term: "Metakuvaus", en: "Meta description", cat: "Näkyvyys", def: "Lyhyt sivun kuvaus, joka näkyy usein hakutuloksessa otsikon alla. Se ei suoraan nosta sijoitusta, mutta vaikuttaa siihen, klikkaako hakija sivulle.", see: ["Otsikkotunniste", "Hakukoneoptimointi"] },
  { term: "Mobiili ensin", en: "Mobile first", cat: "Perusteet", def: "Suunnittelutapa, jossa sivu suunnitellaan ensin puhelimelle ja vasta sitten suuremmille näytöille. Suuri osa palveluyritysten kävijöistä tulee puhelimella.", see: ["Responsiivisuus"] },
  { term: "Otsikkotunniste", en: "Title tag", cat: "Näkyvyys", def: "Sivun nimi, joka näkyy selaimen välilehdellä ja hakutuloksen sinisenä otsikkona. Yksi tärkeimmistä kohdista hakukonenäkyvyydessä.", example: "”Kotisiivous Helsingissä – kiinteä hinta | Yritys Oy”", see: ["Metakuvaus"] },
  { term: "Paikallinen hakukoneoptimointi", en: "Local SEO", cat: "Näkyvyys", def: "Näkyvyys hauissa, joissa haetaan palvelua tietyltä alueelta, kuten ”parturi Kallio” tai ”sähkömies lähellä”.", see: ["Google-yritysprofiili", "Hakukoneoptimointi"] },
  { term: "Palvelin", en: "Hosting", cat: "Tekniikka", def: "Tietokone, jolla sivustosi tiedostot sijaitsevat ja josta ne näytetään kävijöille ympäri vuorokauden. Palvelusta käytetään myös nimeä webhotelli.", see: ["DNS", "Verkkotunnus"] },
  { term: "Rakenteinen data", en: "Structured data", cat: "Tekniikka", def: "Koneiden luettavassa muodossa oleva kuvaus yrityksestä ja sivun sisällöstä. Auttaa hakukoneita ja tekoälyä ymmärtämään sivut oikein.", see: ["Tekoälynäkyvyys"] },
  { term: "Responsiivisuus", en: "Responsive design", cat: "Perusteet", def: "Sivun kyky mukautua eri näyttöihin, niin että se toimii puhelimella, tabletilla ja tietokoneella.", see: ["Mobiili ensin"] },
  { term: "Saavutettavuus", en: "Accessibility", cat: "Perusteet", def: "Se, että sivusto toimii kaikille, myös näkövammaisille, näppäimistöllä liikkuville ja ruudunlukijaa käyttäville. Riittävät kontrastit, selkeä rakenne ja alt-tekstit ovat perusta.", see: ["Alt-teksti"] },
  { term: "Sivukartta", en: "Sitemap", cat: "Näkyvyys", def: "Luettelo sivuston kaikista sivuista hakukoneita varten. Se auttaa hakukonetta löytämään ja indeksoimaan sivut nopeammin.", see: ["Indeksointi"] },
  { term: "SSL-varmenne", en: "SSL/TLS", cat: "Tekniikka", def: "Suojaus, joka salaa kävijän ja sivuston välisen liikenteen. Näkyy osoitteen alussa https-merkintänä. Ilman sitä selain varoittaa kävijää.", see: ["Palvelin"] },
  { term: "Takaisinlinkki", en: "Backlink", cat: "Näkyvyys", def: "Toiselta sivustolta sinun sivuillesi osoittava linkki. Luotettavien sivustojen linkit kertovat hakukoneille, että sivusi ovat luotettavia.", example: "Paikallinen yrittäjäyhdistys linkittää jäsenyrityksensä sivuille.", see: ["Hakukoneoptimointi"] },
  { term: "Tekoälynäkyvyys", en: "AI visibility", cat: "Näkyvyys", def: "Se, mainitaanko yrityksesi, kun asiakas kysyy suositusta tekoälypalvelulta, kuten ChatGPT:ltä tai Googlen tekoälyvastauksista.", see: ["Rakenteinen data"] },
  { term: "Toimintakehote", en: "Call to action, CTA", cat: "Myynti", def: "Painike tai linkki, joka ohjaa kävijää seuraavaan askeleeseen. Yksi selkeä kehote toimii paremmin kuin monta samanarvoista.", example: "”Varaa aika”, ”Pyydä tarjous” tai ”Soita nyt”.", see: ["Konversio"] },
  { term: "Uudelleenohjaus", en: "Redirect", cat: "Tekniikka", def: "Asetus, joka ohjaa vanhasta osoitteesta uuteen. Tärkeä sivuston uudistuksessa, jotta vanhat linkit ja hakunäkyvyys eivät katoa." },
  { term: "Verkkotunnus", en: "Domain", cat: "Perusteet", def: "Sivustosi osoite, esimerkiksi yrityksesi.fi. Verkkotunnus rekisteröidään ja uusitaan vuosittain. Kannattaa varmistaa, että se on rekisteröity yrityksesi nimiin.", see: ["DNS"] },
  { term: "Yhteydenottolomake", en: "Contact form", cat: "Myynti", def: "Sivulla oleva lomake, jolla kävijä voi lähettää viestin tai tarjouspyynnön. Mitä vähemmän pakollisia kenttiä, sitä useampi lähettää sen.", see: ["GDPR"] },
  { term: "Ylläpito", en: "Maintenance", cat: "Perusteet", def: "Sivuston päivitykset, tietoturva, varmuuskopiot ja vikojen korjaus julkaisun jälkeen. Ilman ylläpitoa sivusto vanhenee ja altistuu murroille.", see: ["SSL-varmenne"] },
];

export const termSlug = (s: string) =>
  "termi-" +
  s
    .toLowerCase()
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/å/g, "a")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Termin aakkosryhmä: numeroilla alkavat ryhmään #. */
export const termLetter = (s: string) => {
  const c = s[0].toUpperCase();
  return /[0-9]/.test(c) ? "#" : c;
};

export const alphabet = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ"];
