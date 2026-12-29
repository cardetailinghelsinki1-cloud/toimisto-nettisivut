import type { Step } from "@/components/sections/ProcessTimeline";
import type { FaqItem } from "@/components/sections/Faq";

/** Työprosessin vaiheet (Palvelut-sivu). Kestot ovat arvioita. */
export const processSteps: Step[] = [
  {
    title: "Kartoitus",
    duration: "1–2 päivää",
    text: "Selvitämme yrityksesi tilanteen, tavoitteet ja toiveet joko paikan päällä tai etänä, kumpi sinulle sopii paremmin. Kysymme oikeat kysymykset, joten sinun ei tarvitse valmistella mitään. Vastaustesi pohjalta rakennamme suunnitelman sivuista, jotka tuovat sinulle asiakkaita.",
    points: ["Tapaaminen paikan päällä tai etänä", "Tavoitteet, toiveet ja kohdeasiakkaat", "Sivukartta ja sisältösuunnitelma", "Sopiva paketti ja aikataulu"],
  },
  {
    title: "Suunnittelu",
    duration: "2–5 päivää",
    text: "Suunnittelemme ilmeen ja kirjoitamme tekstit. Voimme hyödyntää vanhojen sivujesi tekstejä tai kirjoittaa kaiken alusta, ja ohjeesi kulkevat aina mukana. Peak- ja Maximum-paketeissa kuvaamme lisäksi tilasi tai palvelusi paikan päällä. Pidämme sinut ajan tasalla projektin etenemisestä automaattisilla sähköpostiviesteillä.",
    points: ["Ilme ja ulkoasu puhelimelle ja tietokoneelle", "Tekstit, uudet tai vanhoja hyödyntäen", "Hakukoneoptimoitu sisältö", "Kuvaukset paikan päällä (Peak ja Maximum)"],
  },
  {
    title: "Toteutus",
    duration: "1–2 viikkoa",
    text: "Rakennamme sivuston ja kytkemme mukaan tarvittavat palvelut, kuten yhteydenottolomakkeen sekä Peak- ja Maximum-paketeissa ajanvarauksen. Testaamme jokaisen sivun puhelimella ja tietokoneella ennen kuin näytämme sen sinulle. Muokkaamme sivuja niin kauan, että olet tyytyväinen, eikä palautekierroksia ole rajattu.",
    points: ["Rajattomasti palautekierroksia", "Testaus eri laitteilla ja selaimilla", "Nopea lataus myös puhelimella", "Lomakkeet ja tarvittavat palvelut"],
  },
  {
    title: "Julkaisu ja tuki",
    duration: "Jatkuva",
    text: "Julkaisemme sivuston vasta, kun olet hyväksynyt kaiken sisällön. Laskutus alkaa vasta julkaisusta. Sen jälkeen hoidamme sivut puolestasi: teemme muutokset, päivitämme sisältöä ja kehitämme sivuja tulosten perusteella.",
    points: ["Julkaisu hyväksyntäsi jälkeen, laskutus vasta silloin", "Muutokset soitolla tai viestillä", "Ylläpito, tietoturva ja varmuuskopiot", "Raportointi ja kehitysehdotukset (Peak ja Maximum)"],
  },
];

/** Usein kysytyt kysymykset (Palvelut-sivu ja etusivu). [TÄYDENNÄ] tarkista vastaukset. */
export const faqs: FaqItem[] = [
  {
    q: "Kenelle palvelunne sopii?",
    a: "Palveluyrityksille, jotka haluavat näyttävän ja ennen kaikkea asiakkaita tuovan sivuston yhdeltä kumppanilta – ei viideltä eri tekijältä. Me hoidamme suunnittelun, toteutuksen, verkkotunnuksen ja ylläpidon, eikä sinun tarvitse käyttää sivuihin omaa aikaasi. Sopii esimerkiksi remontti- ja siivousyrityksille, kahviloille, kampaamoille ja asiantuntijoille.",
  },
  {
    q: "Mitä kiinteään hintaan sisältyy?",
    a: "Jokaisessa paketissa on räätälöity suunnittelu ilman valmispohjia, sivujen rakentaminen, tekninen hakukoneoptimointi, verkkotunnus, hosting, ylläpito, tietoturva ja varmuuskopiointi. Myös kaikki muutokset teemme puolestasi. Peak lisää räätälöidyt animaatiot ja 3D-elementit, ajanvarauksen ja arvostelut, kuvaukset paikan päällä, tekoälyhakunäkyvyyden, kävijäraportoinnin ja evästeasetukset. Maximum lisää rajattoman sivumäärän, suomen- ja englanninkielisen version, täyden brändi-ilmeen, kattavan raportoinnin, konversio-optimoinnin, laajemman videotuotannon ja prioriteettituen, jolloin muutokset tehdään saman arkipäivän aikana.",
  },
  {
    q: "Paljonko verkkosivut maksavat?",
    a: "Paketit alkavat 159 €/kk tai 1 619 €/vuosi (alv 0 %). Hinta on kiinteä, eikä erillistä aloitusmaksua ole – maksat vain valitsemasi paketin kuukausi- tai vuosimaksun.",
  },
  {
    q: "Mitä eroa on kuukausimaksulla ja vuosimaksulla?",
    a: "Palvelu on sama. Kuukausimaksussa maksat kuukausittain, vuosimaksussa koko vuoden kerralla – ja edullisemmin. Esimerkiksi suosituin pakettimme Peak maksaa vuosimaksuna 2 959 €, kun kuukausimaksulla vuosi maksaa 12 × 309 € = 3 708 € – säästät 20 %.",
  },
  {
    q: "Miten tilaus uusiutuu ja voiko sen perua?",
    a: "Vuosimaksulla hoidamme sivujasi vuoden maksupäivästä alkaen, kuukausimaksulla kuukauden kerrallaan. Tilaus uusiutuu automaattisesti, ja voit perua sen milloin tahansa ennen seuraavan jakson alkua. Aloitusmaksua ei ole.",
  },
  {
    q: "Voiko pakettia vaihtaa myöhemmin?",
    a: "Voi. Laajempaan pakettiin voit siirtyä milloin tahansa. Uuden paketin sisällöt, kuten kuvaukset, uudet sivut tai kieliversio, vaativat suunnittelua ja toteutusta, joten kerromme vaihdon yhteydessä arvion aikataulusta. Uutta hintaa laskutetaan vasta, kun uuden paketin mukaiset sivut on julkaistu. Suppeampaan pakettiin voit vaihtaa seuraavan laskutusjakson alusta, ja muokkaamme sivut sen sisällön mukaisiksi yhdessä sopien.",
  },
  {
    q: "Mitä sivuilleni tapahtuu, jos lopetan?",
    a: "Verkkotunnus on sinun nimissäsi, joten se jää sinulle, ja autamme sen siirrossa. Saat myös toimittamasi tekstit, kuvat ja logot takaisin maksutta. Itse sivusto on meidän tuottamamme, joten se poistetaan käytöstä sopimuksen päättyessä. Säilytämme siitä varmuuskopion 30 päivää, joten voit vielä palata ilman uutta suunnittelua. Jos asiakkuutesi on kestänyt vähintään 12 kuukautta, saat pitää kuvaamamme kuvat ja videot pysyvästi omaan käyttöösi.",
  },
  {
    q: "Pitääkö minun päivittää sivuja itse?",
    a: "Ei tarvitse. Ei hallintapaneeleja, ei salasanoja, ei opeteltavaa – laita viesti tai soita, niin teemme muutoksen puolestasi, pienet muutokset yleensä saman tai seuraavan arkipäivän aikana. Olemme tavoitettavissa myös äkillisissä muutoksissa, kuten poikkeavissa aukioloajoissa.",
  },
  {
    q: "Mistä hinta koostuu?",
    a: "Hinta sisältää kaiken, mitä sivustosi tarvitsee: suunnittelun, toteutuksen, verkkotunnuksen, hostingin, ylläpidon, varmuuskopiot ja kaikki muutokset – Peak- ja Maximum-paketeissa myös kuvaukset paikan päällä. Erillistä aloitusmaksua ei ole, koska suunnittelu- ja toteutustyö on jaettu kuukausi- tai vuosimaksuun. Saat yhdeltä kumppanilta sen, mihin tavallisesti tarvittaisiin 4–5 eri toimittajaa.",
  },
  {
    q: "Miksi kuukausihinta eikä kertamaksu?",
    a: "Kertamaksulla tehdyt sivut jäävät usein heti julkaisun jälkeen ilman päivityksiä, ja jokainen muutos maksaa erikseen. Meillä sivut pysyvät ajan tasalla, koska hoidamme niitä jatkuvasti – eikä alussa tarvitse maksaa isoa summaa kerralla. Vuosimaksulla saat lisäksi selvän alennuksen kuukausimaksuun verrattuna.",
  },
  {
    q: "Kuvaatteko myös liiketilamme?",
    a: "Peak- ja Maximum-paketeissa kyllä – ilman lisäkustannuksia. Kuvaamme liiketilasi, palvelusi ja tunnelman paikan päällä projektin alussa ja aina, kun haluat päivittää sivujen kuvia tai videoita (kohtuullisen käytön puitteissa pääkaupunkiseudulla). Base-paketissa käytämme kuvia ja videoita, jotka sinulla on jo esimerkiksi nykyisillä sivuillasi.",
  },
  {
    q: "Hoidatteko verkkotunnuksen?",
    a: "Kyllä. Jos sinulla on jo verkkotunnus ja sivut, rakennamme uudet sivut samaan osoitteeseen vanhojen tilalle. Jos verkkotunnusta ei ole, hankimme sen ja rekisteröimme sen sinun nimiisi – omistat sen aina, mutta hoidamme kaiken teknisen puolestasi. Hosting ja varmuuskopiointi sisältyvät hintaan. Yrityssähköpostia emme tarjoa, mutta ohjaamme lomakkeet ja muut yhteydenotot haluamaasi sähköpostiosoitteeseen.",
  },
  {
    q: "Kauanko sivuston tekeminen kestää?",
    a: "Tyypillinen projekti valmistuu 1–3 viikossa aloituspalaverista julkaisuun. Pienet sivustot valmistuvat nopeimmin, laajemmat kokonaisuudet, kieliversiot ja brändityö vievät hieman enemmän aikaa. Sovimme aikataulun yhdessä heti alussa.",
  },
  {
    q: "Mitä tekoälyoptimointi tarkoittaa?",
    a: "Yhä useampi etsii palveluita ChatGPT:n, Clauden tai Googlen tekoälyvastausten kautta. Rakennamme sisällön, rakenteisen datan ja usein kysytyt kysymykset niin, että tekoälyt ymmärtävät, mitä teet ja kenelle – ja osaavat suositella sinua. Tekoälyhakunäkyvyys sisältyy Peak- ja Maximum-paketteihin.",
  },
  {
    q: "Teettekö verkkokauppoja?",
    a: "Emme. Keskitymme palveluyritysten sivustoihin, joiden tavoitteena on saada kävijä varaamaan, soittamaan tai pyytämään tarjousta. Verkkokauppaa pyörittävät yritykset haluavat yleensä hallita sivujaan itse – meidän mallissamme taas hoidamme kaiken puolestasi.",
  },
  {
    q: "Missä toimitte?",
    a: "Toimimme pääkaupunkiseudulla (Helsinki, Espoo, Vantaa ja Kauniainen). Toteutamme projekteja myös muualla Suomessa – silloin paikan päällä tehtävistä kuvauksista ja niiden kustannuksista sovitaan erikseen.",
  },
];
