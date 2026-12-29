/**
 * Tietopankin artikkelit ja sanasto. Lisää uusi artikkeli taulukon alkuun,
 * niin se näkyy listauksessa ensimmäisenä ja saa oman sivunsa osoitteeseen /tietopankki/[slug].
 * Lukuaika lasketaan tekstin pituudesta automaattisesti.
 */

/** Listan kohta: pelkkä teksti tai [lihavoitu alku, loput]. */
export type ListItem = string | [string, string];

export type Block =
  | { t: "p"; text: string }
  | { t: "h2"; text: string }
  | { t: "h3"; text: string }
  | { t: "ul"; items: ListItem[] }
  | { t: "ol"; items: ListItem[] }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "tip"; title: string; text: string }
  | { t: "dodont"; dont: string; doo: string };

export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  category: Category;
  /** Julkaisupäivä muodossa VVVV-KK-PP */
  date: string;
  /** Lyhyt vastaus artikkelin kysymykseen heti alussa */
  short: string;
  body: Block[];
  faq: { q: string; a: string }[];
};

export const categories = ["Hinnat", "Verkkosivut", "Hakukoneet", "Tekoälynäkyvyys", "Sisältö"] as const;
export type Category = (typeof categories)[number];

export const author = {
  name: "Hermanni Karvinen",
  initials: "HK",
  role: "Perustaja, Northglass Digital",
  text: "Northglass Digital on helsinkiläinen verkkosivutoimisto, joka suunnittelee, kuvaa, rakentaa ja hoitaa palveluyritysten verkkosivut yhdellä kiinteällä hinnalla. Ei aloitusmaksua – laskutus alkaa vasta, kun sivusi on julkaistu.",
};

export const articles: Article[] = [
  {
    slug: "miten-verkkosivut-rakennetaan",
    title: "Miten verkkosivut rakennetaan vuonna 2026 – ja miten me sen teemme",
    excerpt:
      "WordPress, sivustotyökalu, tekoälygeneraattori vai koodattu sivu? Vertailemme tavat nopeuden, tietoturvan, ylläpidon ja omistajuuden kannalta ja kerromme avoimesti, millä tekniikalla ja työtavalla rakennamme asiakkaidemme sivut.",
    category: "Verkkosivut",
    date: "2026-12-29",
    short:
      "Palveluyrityksen esittelysivu kannattaa rakentaa valmiiksi HTML-sivuiksi, jotka eivät vaadi kävijän puhelimelta raskasta laskentaa. Me rakennamme asiakkaidemme sivut Astro-nimisellä työkalulla, koodaamme tekoälyn avulla ja tarkistamme jokaisen muutoksen itse ennen julkaisua. Muutokset teemme puolestasi, joten sinun ei tarvitse opetella mitään järjestelmää.",
    body: [
      { t: "p", text: "Kun yrittäjä hankkii uudet verkkosivut, tekniikka jää yleensä tekijän päätettäväksi. Valinta vaikuttaa kuitenkin pitkään: siihen, kuinka nopeasti sivut aukeavat puhelimella, kuinka helposti ne murretaan, paljonko ylläpito maksaa ja mitä tapahtuu, jos haluat joskus vaihtaa tekijää." },
      { t: "p", text: "Tässä artikkelissa käymme läpi yleisimmät tavat rakentaa verkkosivut, selitämme ilman jargonia, mitä niiden erot tarkoittavat käytännössä, ja kerromme avoimesti, miten me rakennamme asiakkaidemme sivut." },
      { t: "h2", text: "Neljä tapaa rakentaa verkkosivut" },
      {
        t: "ul",
        items: [
          ["Julkaisujärjestelmä, kuten WordPress. ", "Maailman yleisin tapa. Sivu kootaan teemasta ja lisäosista, ja sisältöä muokataan hallintapaneelista. Joustava, mutta jokainen lisäosa on oma ohjelmansa, jota pitää päivittää."],
          ["Sivustotyökalu, kuten Wix tai Squarespace. ", "Sivu kootaan valmiista palikoista selaimessa kuukausimaksulla. Nopea aloittaa itse, mutta ulkoasu ja tekniikka ovat työkalun rajaamia, eikä sivua voi siirtää muualle."],
          ["Tekoälygeneraattori. ", "Kirjoitat ohjeen, ja palvelu tekee sivun minuuteissa. Erinomainen luonnosten tekoon, mutta kukaan ei vastaa siitä, onko lopputulos turvallinen, löydettävä ja toimiva kaikilla laitteilla."],
          ["Koodattu sivu. ", "Tekijä rakentaa sivun ohjelmointityökaluilla juuri sinun tarpeisiisi. Vaatii osaajan, mutta lopputulos on kevyin, nopein ja vapain rajoitteista."],
        ],
      },
      {
        t: "table",
        head: ["", "WordPress", "Wix ym.", "Tekoälyllä", "Koodattu"],
        rows: [
          ["Nopeus puhelimella", "Vaihtelee, lisäosat hidastavat", "Kohtalainen", "Vaihtelee", "Nopein"],
          ["Tietoturva", "Vaatii jatkuvat päivitykset", "Palvelun vastuulla", "Kukaan ei tarkista", "Vähiten hyökkäyspintaa"],
          ["Ulkoasun vapaus", "Teeman rajoissa", "Palikoiden rajoissa", "Vaihtelee", "Täysi"],
          ["Ylläpito", "Säännöllistä työtä", "Kuukausimaksu", "Jää käyttäjälle", "Kevyttä"],
          ["Siirrettävyys", "Siirrettävissä", "Ei siirrettävissä", "Vaihtelee", "Siirrettävissä"],
        ],
      },
      { t: "h2", text: "Miksi valmis HTML-sivu on nopea" },
      { t: "p", text: "Selain näyttää verkkosivun HTML-tiedostosta, joka on ikään kuin painettu esite: teksti, kuvat ja asettelu ovat valmiina. Moni nykyaikainen sivu lähettää esitteen lisäksi myös ison määrän ohjelmakoodia (JavaScriptiä), joka puhelimen täytyy ajaa ennen kuin sivu on täysin käyttövalmis. Kalliilla puhelimella sitä tuskin huomaa, mutta edullisemmalla laitteella sivu voi tuntua pari sekuntia jähmeältä: napautus ei reagoi, eikä vieritys kulje." },
      { t: "p", text: "Esittelysivulla, jossa kerrotaan palvelut, hinnat ja yhteystiedot, raskaalle ohjelmakoodille ei ole tarvetta. Siksi kevein ratkaisu on rakentaa sivut valmiiksi HTML:ksi ja lisätä ohjelmakoodia vain kohtiin, jotka sitä oikeasti tarvitsevat, kuten yhteydenottolomakkeeseen." },
      { t: "h3", text: "Mitä Googlen PageSpeed-mittari kertoo" },
      { t: "p", text: "Googlen ilmainen PageSpeed Insights -työkalu antaa sivulle pisteet 0–100. Se simuloi hidasta puhelinta ja mittaa, kuinka nopeasti sisältö tulee näkyviin, pysyykö asettelu paikallaan ja kuinka kauan puhelin on latauksen aikana jumissa. Pisteet ovat hyödyllinen laatumittari, mutta niitä kannattaa tulkita oikein:" },
      {
        t: "ul",
        items: [
          ["Pisteet ovat laboratoriomittaus. ", "Ne kuvaavat hidasta testipuhelinta, eivät kävijöidesi todellista kokemusta."],
          ["Hakusijoitukseen vaikuttavat oikeiden kävijöiden mittaukset. ", "Google käyttää sijoituksissa todellisten käyttäjien kokemaa nopeutta, ja sekin on vain yksi tekijä monien joukossa."],
          ["Nopeus ei yksin tuo asiakkaita. ", "Se poistaa esteen. Yhteydenotot syntyvät selkeästä viestistä, luottamuksesta ja helposta seuraavasta askeleesta."],
        ],
      },
      { t: "h2", text: "Tietoturva: missä riskit syntyvät" },
      { t: "p", text: "Pienen yrityksen sivuja ei yleensä murreta kohdistetusti. Murrot tehdään automaattisilla ohjelmilla, jotka etsivät päivittämättömiä järjestelmiä ja lisäosia tuhansilta sivuilta kerrallaan. Riskit syntyvät kolmesta paikasta:" },
      {
        t: "ul",
        items: [
          ["Päivittämättömät lisäosat. ", "Jokainen julkaisujärjestelmän lisäosa on mahdollinen sisäänpääsy, jos sitä ei päivitetä."],
          ["Hallintapaneeli ja salasanat. ", "Kirjautumissivu on aina hyökkäyskohde, ja heikot tai kierrätetyt salasanat ovat yleinen murron syy."],
          ["Tarkistamaton koodi. ", "Tekoäly tuottaa toimivan näköistä koodia nopeasti, mutta ei itsestään huolehdi tietoturvasta. Joku osaava pitää tarkistaa lopputulos ennen julkaisua."],
        ],
      },
      { t: "p", text: "Valmiiksi HTML:ksi rakennetulla sivulla ei ole tietokantaa, lisäosia eikä kävijöille näkyvää kirjautumissivua, joten murtautujalla on huomattavasti vähemmän tarttumapintaa." },
      { t: "h2", text: "Omistajuus: kuka omistaa mitä" },
      { t: "p", text: "Ennen sopimusta kannattaa selvittää kolme asiaa, jotka usein sekoittuvat keskenään:" },
      {
        t: "ol",
        items: [
          ["Verkkotunnus (yrityksesi.fi). ", "Tärkein omaisuus, koska asiakkaat ja Google tuntevat yrityksesi sen kautta. Sen pitää aina olla rekisteröity yrityksesi nimiin, ei tekijän."],
          ["Sisältö. ", "Tekstit, kuvat ja logot, jotka olet toimittanut. Nämä kuuluvat sinulle."],
          ["Itse sivusto ja sen koodi. ", "Tämä riippuu sopimuksesta. Kertahintaisessa toteutuksessa koodi siirtyy yleensä asiakkaalle, kuukausihintaisessa palvelussa se on tyypillisesti palveluntarjoajan. Kumpikaan ei ole väärin, kunhan asia on sovittu selvästi."],
        ],
      },
      { t: "h2", text: "Näin me rakennamme asiakkaidemme sivut" },
      { t: "p", text: "Palveluyrityksen sivun tehtävä on kertoa selkeästi, mitä teet, ja tehdä yhteydenotosta helppoa. Siihen ei tarvita raskasta tekniikkaa, joten olemme valinneet kevyimmän tavan, joka silti antaa täyden vapauden ulkoasuun." },
      {
        t: "ul",
        items: [
          ["Astro. ", "Rakennamme sivut Astro-nimisellä avoimen lähdekoodin työkalulla. Se tekee sivuista valmiita HTML-sivuja ja lisää ohjelmakoodia vain niihin kohtiin, jotka sitä tarvitsevat. Tavoittelemme, että sivut aukeavat nopeasti myös edullisella puhelimella."],
          ["Oma ulkoasu, ei valmispohjaa. ", "Jokainen sivusto suunnitellaan yrityksesi mukaan. Koska koodaamme sivut itse, emme ole teeman tai palikoiden rajoissa."],
          ["Tekoäly työkaluna, ihminen vastuussa. ", "Koodaamme Claude Code -tekoälyavustajan avulla. Se nopeuttaa työtä selvästi, ja säästö näkyy hinnassa ja aikataulussa. Suunnittelemme kuitenkin jokaisen sivun itse ja käymme jokaisen muutoksen läpi ennen kuin se julkaistaan."],
          ["Testaus ennen julkaisua. ", "Tarkistamme sivut puhelimella, tabletilla ja tietokoneella, mittaamme nopeuden ja varmistamme, että hakukoneet ja tekoälypalvelut pystyvät lukemaan sisällön."],
          ["Muutokset teemme puolestasi. ", "Sinun ei tarvitse opetella hallintapaneelia tai muistaa salasanoja. Kun haluat vaihtaa tekstin, kuvan tai hinnan, riittää viesti tai soitto."],
          ["Palvelin, päivitykset ja varmuuskopiot. ", "Sivut julkaistaan maailmanlaajuisen palvelinverkon kautta, joka näyttää sivun kävijää lähimmältä palvelimelta. Hoidamme päivitykset, tietoturvan ja varmuuskopiot."],
          ["Verkkotunnus sinun nimiisi. ", "Rekisteröimme verkkotunnuksen aina yrityksesi nimiin. Se on sinun myös silloin, jos sopimus joskus päättyy."],
        ],
      },
      { t: "tip", title: "Entä jos tarvitsen enemmän kuin esittelysivun?", text: "Jos tarvitset esimerkiksi ajanvarausjärjestelmän, asiakkaiden kirjautumisen tai muun sovellusmaisen toiminnon, rakennamme sen tarvittaessa raskaammalla Next.js-tekniikalla, joka on tehty juuri sellaiseen. Valitsemme työkalun tarpeen mukaan, emme tottumuksesta." },
      { t: "dodont", dont: "Valitset tekijän pelkän hinnan perusteella ja huomaat vasta myöhemmin, ettei verkkotunnus ole nimissäsi, lisäosat ovat päivittämättä eikä kukaan vastaa muutoksista.", doo: "Kysyt ennen sopimusta, millä tekniikalla sivut tehdään, kuka ne päivittää, kenen nimissä verkkotunnus on ja mitä tapahtuu, jos haluat lopettaa." },
    ],
    faq: [
      { q: "Miksi ette käytä WordPressiä?", a: "WordPress sopii tilanteisiin, joissa asiakas haluaa muokata sivuja itse paljon tai tarvitsee laajan valikoiman valmiita toimintoja. Koska me teemme muutokset asiakkaan puolesta, hallintapaneelista ja lisäosista olisi lähinnä ylläpitotyötä ja tietoturvariskejä. Koodattu sivu on kevyempi, nopeampi ja vähemmän altis murroille." },
      { q: "Tekeekö tekoäly sivuni?", a: "Ei yksin. Tekoäly kirjoittaa koodia nopeasti, mutta me suunnittelemme sivuston rakenteen, ulkoasun ja tekstit, ja tarkistamme jokaisen muutoksen ennen julkaisua. Tekoäly on työkalu samalla tavalla kuin kamera on kuvaajalle." },
      { q: "Voinko päivittää sivuja itse?", a: "Palvelumme lähtökohta on, että sinun ei tarvitse. Kaikki muutokset kuuluvat pakettiin, ja ne hoituvat viestillä tai soitolla. Näin sivut pysyvät yhtenäisinä ja tekniikka kunnossa." },
      { q: "Mitä tapahtuu sivuille, jos lopetan sopimuksen?", a: "Verkkotunnus on sinun nimissäsi ja jää sinulle, ja autamme sen siirrossa. Saat toimittamasi tekstit, kuvat ja logot takaisin. Itse sivusto on kuukausihintaisessa palvelussamme meidän tuottamamme, joten se poistetaan käytöstä sopimuksen päättyessä. Säilytämme siitä varmuuskopion 30 päivää, jos haluat vielä jatkaa." },
      { q: "Takaako nopea sivu paremman hakusijoituksen?", a: "Ei yksin. Nopeus on yksi Googlen monista tekijöistä, ja hidas sivu voi heikentää sijoitusta ja karkottaa kävijöitä. Sijoitukseen vaikuttavat kuitenkin enemmän sisältö, sivun rakenne, Google-yritysprofiili ja se, kuinka selkeästi sivu kertoo, mitä teet ja missä." },
    ],
  },
  {
    slug: "mita-verkkokumppani-tuo-palveluyritykselle",
    title: "Mitä verkkokumppani tuo palveluyritykselle – ja mitä jää saamatta ilman",
    excerpt:
      "Millaisista tilanteista palveluyritykset tulevat asiakkaiksemme, mitä muutamme ja mihin muutokset voivat parhaimmillaan johtaa. Kerromme myös, mitä menetät, jos sivut jäävät hoitamatta.",
    category: "Verkkosivut",
    date: "2026-12-26",
    short:
      "Verkkokumppani hoitaa sivut, näkyvyyden ja muutokset puolestasi yhdellä kiinteällä hinnalla. Parhaimmillaan sivut tuovat yhteydenottoja, saavat yrityksen näyttämään siltä tasolta kuin työ on ja vapauttavat sinun aikasi asiakkaille. Ilman toimivia sivuja asiakkaita menetetään huomaamatta: ne valitsevat kilpailijan, eikä siitä jää jälkeä mihinkään.",
    body: [
      { t: "p", text: "Useimmat palveluyrittäjät eivät halua verkkosivuja. He haluavat lisää oikeanlaisia asiakkaita, vähemmän turhaa työtä ja yrityksen, joka näyttää ulospäin yhtä ammattimaiselta kuin se on. Verkkosivut ovat keino, eivät tavoite." },
      { t: "p", text: "Tässä artikkelissa kerromme suoraan, millaisista tilanteista yritykset tulevat asiakkaiksemme, mitä teemme ja mihin muutokset voivat parhaimmillaan johtaa. Kerromme myös, mitä menetät, jos sivut jäävät hoitamatta. Tulosta emme voi luvata, koska siihen vaikuttavat myös palvelusi, hintasi ja kilpailutilanne. Polun voimme kertoa." },
      { t: "h2", text: "Millaisista tilanteista asiakkaamme tulevat?" },
      { t: "p", text: "Lähtötilanteet toistuvat yllättävän samanlaisina alasta riippumatta. Moni tunnistaa itsensä useammasta kohdasta." },
      {
        t: "ul",
        items: [
          ["Sivuja ei ole tai on vain somesivu. ", "Asiakkaat tulevat suosittelujen kautta, mutta uusi asiakas ei löydä yritystä hakemalla eikä voi tarkistaa palveluita tai hintoja."],
          ["Sivut ovat vuosia vanhat. ", "Joku teki ne aikanaan, eikä kukaan enää osaa tai ehdi päivittää niitä. Puhelimella ne näyttävät rikkinäisiltä, ja osa tiedoista on vanhentunut."],
          ["Sivut on tehty itse. ", "Sivustotyökalulla syntyi jotain, mutta siihen kului iltoja, eikä tulos tuo yhteydenottoja. Jokainen muutos jää taas omalle vastuulle."],
          ["Tekijöitä on liikaa. ", "Verkkotunnus on yhdellä, sivut toisella, kuvat kolmannella ja sähköposti neljännellä. Kun jotain pitää muuttaa, kukaan ei tiedä, kenelle soittaa."],
          ["Yritys on kasvanut sivujen ohi. ", "Palvelut, hinnat ja laatu ovat kehittyneet, mutta sivut kertovat yhä aloittavasta yrityksestä."],
        ],
      },
      { t: "h2", text: "Mitä käytännössä muutamme?" },
      { t: "p", text: "Emme vaihda pelkkää ulkoasua. Käymme läpi koko polun siitä hetkestä, kun asiakas etsii palvelua, siihen, kun hän soittaa tai varaa ajan." },
      {
        t: "ol",
        items: [
          ["Viesti ja rakenne. ", "Sivun yläosa kertoo heti, mitä teet, kenelle ja missä. Palvelut, hinnat ja yhteystiedot löytyvät muutamalla painalluksella."],
          ["Tekstit asiakkaan kielellä. ", "Kirjoitamme tekstit puolestasi ja käytämme samoja sanoja, joilla asiakkaasi palvelua hakevat."],
          ["Aidot kuvat. ", "Peak- ja Maximum-paketeissa kuvaamme tilasi, tiimisi ja työsi paikan päällä, jotta asiakas näkee, mihin on tulossa."],
          ["Selkeä seuraava askel. ", "Soita, varaa aika tai pyydä tarjous. Jokaisella sivulla on yksi selkeä toimintakehote."],
          ["Tekniikka kuntoon. ", "Sivut toimivat puhelimella, latautuvat nopeasti, ovat suojattuja ja hakukoneiden ymmärrettävissä."],
          ["Kaikki yhteen paikkaan. ", "Verkkotunnus, palvelin, ylläpito, varmuuskopiot ja muutokset ovat meillä. Sinulla on yksi kumppani, ei viittä."],
        ],
      },
      { t: "h2", text: "Mihin muutokset voivat parhaimmillaan johtaa?" },
      { t: "p", text: "Alla on tyypillisiä lähtötilanteita ja sitä, mitä muutokset voivat niissä tarkoittaa. Kyse on suunnasta, ei takuusta: lopputulos riippuu aina myös yrityksen palvelusta ja markkinasta." },
      {
        t: "table",
        head: ["Lähtötilanne", "Mitä teemme", "Parhaimmillaan"],
        rows: [
          ["Asiakkaat vain suosittelujen kautta", "Sivut, jotka löytyvät palvelua ja aluetta hakemalla", "Uusia asiakkaita myös heiltä, jotka eivät vielä tunne sinua"],
          ["Vanhat sivut, joita ei kehtaa näyttää", "Uusi ilme, tekstit ja omat kuvat", "Sivut, joihin voit ohjata asiakkaan ylpeänä"],
          ["Puhelin soi hinnoista ja aukioloista", "Selkeät palvelu- ja hintatiedot sivuille", "Vähemmän toistuvia kysymyksiä, enemmän valmiita päätöksiä"],
          ["Sivujen päivitys jää aina huomiseen", "Muutokset hoidetaan viestillä tai soitolla", "Ajantasaiset sivut ilman omaa työtä"],
          ["Hinta tuntuu asiakkaasta kalliilta", "Sivut, jotka näyttävät työn laadun ja tekijät", "Asiakas ymmärtää, mistä maksaa, ennen kuin soittaa"],
        ],
      },
      { t: "h2", text: "Miten arvoa syntyy?" },
      {
        t: "ul",
        items: [
          ["Aikaa vapautuu. ", "Et opettele sivustotyökaluja, etsi kuvia tai kirjoita tekstejä iltaisin. Se aika palaa asiakastyöhön tai vapaa-aikaan."],
          ["Asiakas valitsee sinut helpommin. ", "Kun tieto löytyy nopeasti ja yritys näyttää luotettavalta, kynnys ottaa yhteyttä madaltuu."],
          ["Oikeat asiakkaat. ", "Kun sivut kertovat selkeästi, mitä teet ja mitä se maksaa, yhteydenotot tulevat niiltä, jotka oikeasti etsivät juuri sinun palveluasi."],
          ["Ennustettavat kulut. ", "Kiinteä hinta kattaa suunnittelun, ylläpidon ja muutokset. Yllätyslaskuja ei tule, eikä aloitusmaksua ole."],
          ["Vähemmän riippuvuutta yhdestä kanavasta. ", "Suosittelut ja some ovat arvokkaita, mutta omat sivut ovat kanava, jota mikään algoritmi ei voi viedä sinulta."],
        ],
      },
      { t: "h2", text: "Mitä menetät, jos sivut jäävät hoitamatta?" },
      { t: "p", text: "Puuttuvien tai vanhentuneiden sivujen hinta on hankala nähdä, koska se ei näy laskuna. Se näkyy asiakkaina, joita ei koskaan tullut." },
      {
        t: "ul",
        items: [
          ["Näkymättömät menetykset. ", "Asiakas, joka ei löydä puhelinnumeroa tai hintaa, ei jätä viestiä. Hän soittaa kilpailijalle, eikä siitä jää jälkeä mihinkään raporttiin."],
          ["Ensivaikutelma ratkaisee. ", "Vanhentunut sivu saa yrityksen näyttämään vanhentuneelta, vaikka työ olisi huippuluokkaa."],
          ["Näkyvyys valuu muille. ", "Hauissa ja tekoälyvastauksissa näkyvät ne, joiden sivut kertovat selkeästi, mitä he tekevät ja missä."],
          ["Oma aika kuluu väärään paikkaan. ", "Itse tehty ylläpito vie iltoja, ja tärkeät päivitykset jäävät silti tekemättä."],
          ["Riskit kasvavat. ", "Päivittämättömät sivut altistuvat tietoturvaongelmille, ja vanhat tiedot voivat johtaa asiakasta harhaan."],
          ["Uudistus tulee myöhemmin isompana. ", "Mitä pidempään odotat, sitä enemmän on korjattavaa kerralla."],
        ],
      },
      { t: "dodont", dont: "Odotat, että asiakkaat löytävät sinut joskus, ja korjaat sivut sitten kun ehdit.", doo: "Annat sivut kumppanin hoidettavaksi ja keskityt itse asiakkaisiin. Sivut kehittyvät jatkuvasti ilman omaa työtäsi." },
      { t: "h2", text: "Milloin emme ole oikea valinta?" },
      { t: "p", text: "Rehellisyyden nimissä: verkkokumppanuus ei sovi kaikille. Jos haluat muokata sivuja itse joka päivä, tarvitset verkkokaupan tai kalenterisi on täynnä vuosiksi eteenpäin etkä halua uusia asiakkaita, jokin muu ratkaisu palvelee sinua paremmin. Tällaiset tilanteet ovat palveluyrityksillä kuitenkin harvinaisia: harvan yrityksen sivuja tarvitsee päivittää joka päivä, ja vielä harvemman kalenteri on täynnä kolmeksi vuodeksi eteenpäin. Jos tunnistat itsesi tästä, kerromme sen kyllä jo ensimmäisessä keskustelussa." },
      { t: "tip", title: "Aloita kysymyksellä", text: "Mieti, mistä nykyiset asiakkaasi löysivät sinut ja mistä uudet voisivat löytää. Jos vastaus on ”suosittelut” ja ”en tiedä”, verkkosivut ovat todennäköisesti suurin käyttämätön mahdollisuutesi." },
    ],
    faq: [
      { q: "Mikä on minun roolini, ja kuinka paljon aikaa tämä minulta vie?", a: "Mahdollisimman vähän. Periaatteemme on, että me teemme mahdollisimman paljon ja sinä mahdollisimman vähän. Sinulta tarvitaan kolme asiaa: osallistut kartoitukseen, kerrot palautteesi luonnoksista ja hyväksyt sivut ennen julkaisua. Kaiken muun hoidamme me: suunnittelun, tekstit, kuvaukset, tekniikan, julkaisun ja ylläpidon. Julkaisun jälkeen muutoksiin riittää viesti tai soitto, eikä sinun tarvitse opetella mitään järjestelmää tai muistaa salasanoja." },
      { q: "Voitteko luvata tietyn määrän uusia asiakkaita?", a: "Emme. Tulokseen vaikuttavat myös palvelusi, hintasi, alueesi ja kilpailutilanne. Lupaamme tehdä työn, joka antaa yrityksellesi parhaat edellytykset tulla valituksi." },
      { q: "Entä jos minulla on jo sivut?", a: "Voimme hyödyntää nykyisten sivujen tekstejä ja kuvia, ja hoidamme uudelleenohjaukset, jotta vanhat linkit ja hakunäkyvyys eivät katoa." },
      { q: "Kuinka nopeasti uudet sivut ovat valmiit?", a: "Tyypillisesti 1–3 viikossa kartoituksesta. Laskutus alkaa vasta, kun olet hyväksynyt sivut ja ne on julkaistu." },
      { q: "Mitä tapahtuu, jos haluan lopettaa?", a: "Verkkotunnus on sinun nimissäsi ja jää sinulle. Saat toimittamasi tekstit ja kuvat takaisin, ja autamme siirrossa." },
    ],
  },
  {
    slug: "verkkosivujen-hinta",
    title: "Paljonko verkkosivut maksavat palveluyritykselle?",
    excerpt:
      "Kertahinta, kuukausimaksu vai tee se itse? Avaamme, mistä verkkosivujen hinta koostuu ja mitkä kulut jäävät usein huomaamatta.",
    category: "Hinnat",
    date: "2026-12-25",
    short:
      "Hinta riippuu siitä, mitä kaikkea sivuihin kuuluu. Pelkkä sivujen rakentaminen on vain osa kokonaisuutta: tekstit, kuvat, ylläpito, palvelin, verkkotunnus ja muutokset maksavat myös. Vertaa siksi aina kokonaiskustannusta muutaman vuoden ajalta, älä pelkkää aloitushintaa.",
    body: [
      { t: "p", text: "Verkkosivujen hintaa on vaikea verrata, koska tarjoukset sisältävät keskenään aivan eri asioita. Yksi tarjous kattaa pelkän ulkoasun, toinen myös tekstit, kuvat ja vuosien ylläpidon. Tässä artikkelissa käymme läpi, mistä hinta koostuu ja miten vertaat tarjouksia reilusti." },
      { t: "h2", text: "Mistä verkkosivujen hinta koostuu?" },
      { t: "p", text: "Palveluyrityksen sivusto koostuu useammasta osasta. Kaikki eivät näy tarjouksessa omana rivinään, mutta jokainen niistä maksaa jollekulle – joko sinulle rahana tai omana aikanasi." },
      {
        t: "ul",
        items: [
          ["Suunnittelu: ", "ulkoasu, sivujen rakenne ja se, miten kävijä ohjataan ottamaan yhteyttä."],
          ["Toteutus: ", "sivujen rakentaminen niin, että ne toimivat puhelimella, tabletilla ja tietokoneella."],
          ["Tekstit: ", "palveluiden kuvaukset, etusivu ja yhteystiedot. Jos kirjoitat ne itse, maksat omalla ajallasi."],
          ["Kuvat: ", "kuvapankin kuvat, omat kuvat tai valokuvaaja."],
          ["Palvelin ja verkkotunnus: ", "sivujen säilytys verkossa ja oma osoite, kuten yrityksesi.fi."],
          ["Ylläpito: ", "päivitykset, tietoturva, varmuuskopiot ja vikojen korjaus."],
          ["Muutokset: ", "uudet palvelut, hinnat, aukioloajat ja kuvat sivuston julkaisun jälkeen."],
        ],
      },
      {t:  "h2", "text": "Mitä vaihtoehtoja palveluyrityksellä on?"},
      {t:  "p", "text": "Verkkosivut voi hankkia neljällä tavalla. Jokaisessa on omat hyötynsä, ja oikea valinta riippuu siitä, paljonko sinulla on aikaa, osaamista ja halua hoitaa sivuja itse."},
      {t:  "h3", "text": "Tee itse sivustotyökalulla"},
      {t:  "p", "text": "Sivustotyökaluissa valitset valmiin pohjan ja täytät sen omilla teksteilläsi ja kuvillasi. Rahallinen kustannus on pieni, mutta kaikki työ jää sinulle: suunnittelu, tekstit, kuvat, hakukonenäkyvyys ja päivitykset. Lopputulos näyttää helposti samalta kuin muiden samaa pohjaa käyttävien sivut."},
      {t:  "h3", "text": "Freelancer"},
      {t:  "p", "text": "Yksittäinen tekijä on usein joustava ja edullisempi kuin isompi toimisto. Kannattaa kuitenkin varmistaa, kuka hoitaa sivuja julkaisun jälkeen, ja mitä tapahtuu, jos tekijä vaihtaa alaa tai sairastuu. Tekstit ja kuvat jäävät usein asiakkaan tehtäviksi."},
      {t:  "h3", "text": "Mainostoimisto"},
      {t:  "p", "text": "Toimistolla on yleensä laaja osaaminen suunnittelusta markkinointiin. Projektit ovat kuitenkin usein suurempia ja hinnoiteltu sen mukaan, ja pienet muutokset julkaisun jälkeen laskutetaan tyypillisesti erikseen."},
      {t:  "h3", "text": "Kuukausimaksullinen kumppani"},
      {t:  "p", "text": "Tässä mallissa sama kumppani suunnittelee, rakentaa ja hoitaa sivut, ja kaikki maksetaan kiinteänä kuukausi- tai vuosimaksuna. Aloituskustannus on pieni, ja muutokset sekä ylläpito kuuluvat hintaan. Sopimusehdot kannattaa lukea huolella: mitä hintaan kuuluu ja miten yhteistyön voi lopettaa."},
      {t:  "table", "head": ["", "Aikaa sinulta", "Rahaa alussa", "Ylläpito"], "rows": [["Tee itse", "Paljon", "Vähän", "Sinä"], ["Freelancer", "Kohtalaisesti", "Kohtalaisesti", "Sovittava erikseen"], ["Mainostoimisto", "Kohtalaisesti", "Paljon", "Usein erikseen laskutettava"], ["Kuukausimaksullinen kumppani", "Vähän", "Vähän tai ei lainkaan", "Kuuluu hintaan"]]},
      { t: "h2", text: "Kertahinta vai kuukausimaksu?" },
      { t: "p", text: "Verkkosivuja myydään yleensä kahdella tavalla. Kertahinnassa maksat sivuston rakentamisesta kerralla, ja ylläpito laskutetaan erikseen tai jää sinun vastuullesi. Kuukausimaksussa sama kokonaisuus maksetaan tasaisina erinä, ja ylläpito sekä muutokset kuuluvat usein hintaan." },
      {
        t: "table",
        head: ["", "Kertahinta", "Kuukausimaksu"],
        rows: [
          ["Maksu alussa", "Suuri", "Pieni tai ei lainkaan"],
          ["Ylläpito ja päivitykset", "Usein erikseen", "Usein mukana"],
          ["Muutokset julkaisun jälkeen", "Laskutetaan tunneittain", "Usein mukana"],
          ["Kulujen ennustettavuus", "Vaihtelee", "Tasainen"],
          ["Sopii, kun", "Haluat omistaa ja hoitaa itse", "Haluat, että joku muu hoitaa"],
        ],
      },
      { t: "p", text: "Kumpikaan malli ei ole automaattisesti edullisempi. Kertahinta näyttää usein pienemmältä, kun vertaat sitä yhden vuoden kuukausimaksuihin, mutta muutokset ja ylläpito tulevat sen päälle. Laske siksi, mitä kokonaisuus maksaa esimerkiksi kolmen vuoden aikana." },
      { t: "h2", text: "Mitkä kulut jäävät usein huomaamatta?" },
      {
        t: "ol",
        items: [
          ["Oma aika. ", "Tekstien kirjoittaminen, kuvien etsiminen ja palaverit vievät yrittäjältä usein enemmän aikaa kuin hän arvioi."],
          ["Pienet muutokset. ", "Jos jokainen hinnan tai aukioloajan päivitys laskutetaan erikseen, vuodessa kertyy yllättävän monta laskua."],
          ["Lisäosat ja lisenssit. ", "Julkaisualustan maksulliset lisäosat, teemat ja varauspalvelut voivat maksaa kuukausittain."],
          ["Tietoturva. ", "Päivittämätön sivusto on alttiimpi murroille, ja korjaaminen maksaa enemmän kuin ennaltaehkäisy."],
          ["Uudistus. ", "Jos sivustoa ei kehitetä, se vanhenee muutamassa vuodessa ja koko työ tehdään uudelleen."],
        ],
      },
      { t: "h2", text: "Miten vertaat tarjouksia?" },
      { t: "p", text: "Pyydä jokaiselta tarjoajalta vastaus samoihin kysymyksiin. Silloin näet, mitä hintaan oikeasti kuuluu." },
      {
        t: "ul",
        items: [
          "Kuuluvatko tekstit ja kuvat hintaan?",
          "Kuka päivittää sivuston ja kuinka nopeasti?",
          "Mitä pieni muutos, kuten uusi palvelu tai hinta, maksaa?",
          "Kuuluvatko palvelin, verkkotunnus ja tietoturva hintaan?",
          "Mitä tapahtuu, jos haluat lopettaa yhteistyön?",
          "Milloin laskutus alkaa?",
        ],
      },
      {t:  "h2", "text": "Mikä vaikuttaa hintaan?"},
      {t:  "p", "text": "Kaksi palveluyrityksen sivustoa voivat näyttää päällepäin samanlaisilta, mutta niiden hinnassa voi olla suuri ero. Hintaan vaikuttavat erityisesti nämä asiat:"},
      {t:  "ul", "items": [["Sivujen määrä: ", "yhden sivun esittely on nopeampi tehdä kuin sivusto, jossa jokaisella palvelulla on oma sivunsa."], ["Tekstit: ", "kirjoitetaanko tekstit puolestasi vai toimitatko ne itse."], ["Kuvat: ", "käytetäänkö kuvapankkia vai kuvataanko tilasi, tiimisi ja työsi."], ["Toiminnot: ", "ajanvaraus, tarjouspyyntölomake, karttanäkymä tai liittymät muihin järjestelmiin."], ["Ilme: ", "tarvitaanko uusi logo, värit ja fontit vai käytetäänkö olemassa olevaa ilmettä."], ["Kielet: ", "jokainen kieliversio tarkoittaa käännettyjä tekstejä ja lisää sivuja ylläpidettäväksi."], ["Näkyvyys: ", "tehdäänkö hakukoneoptimointi ja tekoälynäkyvyys huolella vai jätetäänkö ne pois."]]},
      {t:  "h2", "text": "Kannattaako valita halvin vaihtoehto?"},
      {t:  "p", "text": "Halvin tarjous on houkutteleva, mutta verkkosivujen tehtävä on tuoda asiakkaita. Jos sivu ei tuo yhteydenottoja, se on kallis hinnasta riippumatta. Kysy siksi hinnan lisäksi, miten tarjoaja varmistaa, että kävijä löytää sivuillesi ja ottaa yhteyttä."},
      {t:  "p", "text": "Toinen huomioitava asia on aika. Jos käytät kymmeniä tunteja tekstien kirjoittamiseen ja sivujen säätämiseen, se on aikaa pois asiakastyöstä. Laske oma tuntihintasi mukaan, kun vertaat vaihtoehtoja."},
      {t:  "dodont", "dont": "Valitset tarjouksen pelkän aloitushinnan perusteella.", "doo": "Vertaat kokonaishintaa, omaa ajankäyttöäsi ja sitä, miten sivut tuovat asiakkaita."},
      { t: "h2", text: "Mitä verkkosivut maksavat Northglassilla?" },
      { t: "p", text: "Meillä on kolme pakettia, joissa on yksi kiinteä hinta: Base 159 €/kk, Peak 309 €/kk ja Maximum 519 €/kk (alv 0 %). Vuosimaksulla hinta on edullisempi. Aloitusmaksua ei ole, ja laskutus alkaa vasta, kun olet hyväksynyt sivusi ja ne on julkaistu. Suunnittelu, toteutus, palvelin, ylläpito ja muutokset kuuluvat jokaiseen pakettiin." },
      { t: "tip", title: "Vinkki", text: "Kun vertaat hintoja, laske jokaiselle tarjoukselle kolmen vuoden kokonaishinta: aloitusmaksu, kuukausi- tai vuosimaksut, arvioidut muutokset ja oma aikasi." },
    ],
    faq: [
      {"q": "Mitä verkkotunnus maksaa?", "a": "Suomalainen .fi-verkkotunnus maksaa tyypillisesti muutamia kymmeniä euroja vuodessa. Monessa kuukausimaksullisessa palvelussa se kuuluu hintaan."},
      {"q": "Ovatko verkkosivujen hinnat yleensä arvonlisäverottomia?", "a": "Yrityksille suunnatut hinnat ilmoitetaan usein ilman arvonlisäveroa. Tarkista tämä aina tarjouksesta, jotta vertaat samoja lukuja."},
      { q: "Onko kuukausimaksullinen sivusto kalliimpi kuin kertahintainen?", a: "Ei välttämättä. Kertahintaan lisätään usein ylläpito ja muutokset erikseen. Vertaa kokonaishintaa muutaman vuoden ajalta." },
      { q: "Omistanko sivuston, jos maksan kuukausimaksua?", a: "Se riippuu sopimuksesta. Kysy aina, mitä tapahtuu verkkotunnukselle, teksteille ja kuville, jos yhteistyö päättyy." },
      { q: "Voinko tehdä sivut itse sivustotyökalulla?", a: "Voit. Silloin maksat vähemmän rahaa mutta enemmän omaa aikaa, ja suunnittelu, tekstit sekä hakukonenäkyvyys jäävät sinun vastuullesi." },
    ],
  },
  {
    slug: "miksi-kavija-ei-ota-yhteytta",
    title: "Miksi kävijä ei ota yhteyttä? 7 yleistä syytä palveluyrityksen sivuilla",
    excerpt:
      "Sivuilla käy ihmisiä, mutta puhelin ei soi. Käymme läpi seitsemän yleistä syytä ja kerromme, miten korjaat ne.",
    category: "Verkkosivut",
    date: "2026-12-25",
    short:
      "Kävijä lähtee yleensä siksi, että hän ei heti ymmärrä, mitä tarjoat, ei löydä hintaa tai yhteystietoja, tai sivu toimii huonosti puhelimella. Kun sivu vastaa kolmeen kysymykseen – mitä teet, kenelle ja miten varaan – yhteydenottoja tulee useammin.",
    body: [
      { t: "p", text: "Palveluyrityksen verkkosivujen tärkein tehtävä on saada kävijä soittamaan, varaamaan tai pyytämään tarjousta. Jos se ei toteudu, syy löytyy yleensä muutamasta toistuvasta kohdasta. Alla on seitsemän yleistä syytä ja korjaus jokaiseen." },
      {t:  "h2", "text": "Miten tiedät, missä kohtaa kävijät lähtevät?"},
      {t:  "p", "text": "Ennen kuin korjaat mitään, kannattaa selvittää, missä vika on. Kävijäanalytiikka kertoo, montako kävijää sivuilla käy, miltä sivuilta he poistuvat ja kuinka moni painaa soita- tai lomakepainiketta. Jos analytiikkaa ei ole, se kannattaa ottaa käyttöön ensimmäisenä."},
      {t:  "ul", "items": [["Paljon kävijöitä, vähän yhteydenottoja: ", "ongelma on todennäköisesti sivujen sisällössä tai rakenteessa."], ["Vähän kävijöitä: ", "ongelma on näkyvyydessä, eli sivut eivät löydy hauista."], ["Kävijät poistuvat heti: ", "etusivu ei vastaa siihen, mitä kävijä etsi, tai sivu latautuu hitaasti."]]},
      {t:  "p", "text": "Pyydä myös muutamaa tuttavaa etsimään puhelimella yrityksesi hinta ja yhteystiedot. Seuraa sivusta, missä kohtaa he epäröivät. Tämä yksinkertainen testi paljastaa usein enemmän kuin mikään työkalu."},
      { t: "h2", text: "1. Etusivu ei kerro heti, mitä teet" },
      { t: "p", text: "Kävijä päättää muutamassa sekunnissa, onko hän oikeassa paikassa. Jos etusivun ylin osa on pelkkä iskulause tai kaunis kuva, hän ei vielä tiedä, mitä tarjoat." },
      { t: "dodont", dont: "”Laatua ja intohimoa vuodesta 2010.”", doo: "”Kattoremontit ja peltikatot Espoossa ja Vantaalla. Ilmainen arviointikäynti.”" },
      { t: "h2", text: "2. Yhteystiedot ovat piilossa" },
      { t: "p", text: "Puhelinnumero vain alatunnisteessa tai erillisellä yhteystietosivulla tarkoittaa ylimääräistä etsimistä. Jokainen ylimääräinen askel vähentää yhteydenottoja." },
      { t: "dodont", dont: "Puhelinnumero löytyy vain Yhteystiedot-sivulta.", doo: "Soita- tai varaa-painike näkyy jokaisella sivulla, myös puhelimella." },
      { t: "h2", text: "3. Hintoja ei ole lainkaan" },
      { t: "p", text: "Kaikkea ei voi hinnoitella etukäteen, mutta pelkkä ”pyydä tarjous” saa monen kävijän epäröimään. Suuntaa-antava hinta tai ”alkaen”-hinta kertoo, että olet kävijän budjetissa." },
      { t: "dodont", dont: "”Hinnat sopimuksen mukaan.”", doo: "”Kotisiivous alkaen 45 €/h. Tarkka hinta arviointikäynnin jälkeen.”" },
      { t: "h2", text: "4. Sivu toimii huonosti puhelimella" },
      { t: "p", text: "Suuri osa palveluyritysten kävijöistä tulee puhelimella. Jos teksti on pientä, painikkeet osuvat sormen alle huonosti tai sivu latautuu hitaasti, kävijä palaa hakutuloksiin ja valitsee kilpailijan." },
      { t: "dodont", dont: "Sivu on suunniteltu tietokoneelle ja pienennetty puhelimeen.", doo: "Sivu suunnitellaan ensin puhelimelle, ja jokainen painike on helppo painaa peukalolla." },
      { t: "h2", text: "5. Luottamusta herättävät asiat puuttuvat" },
      { t: "p", text: "Ennen yhteydenottoa kävijä haluaa varmistua, että yritys on oikea ja luotettava. Aidot kuvat tiloista ja tekijöistä, Y-tunnus, toiminta-alue ja asiakkaiden palaute auttavat." },
      { t: "dodont", dont: "Kuvapankin hymyilevä ihminen kuulokkeet päässä.", doo: "Oikea kuva sinusta, tiimistäsi tai työmaalta." },
      { t: "h2", text: "6. Yhteydenottolomake on liian pitkä" },
      { t: "p", text: "Jokainen pakollinen kenttä on syy jättää lomake kesken. Kysy vain se, mitä tarvitset ensimmäiseen vastaukseen." },
      { t: "dodont", dont: "Kaksitoista kenttää, joista yhdeksän on pakollisia.", doo: "Nimi, puhelin tai sähköposti ja lyhyt viesti. Loput kysytään puhelimessa." },
      { t: "h2", text: "7. Sivusto näyttää vanhalta" },
      { t: "p", text: "Vanhentunut ulkoasu, vanhat tarjoukset tai viime vuoden aukioloajat saavat kävijän epäilemään, onko yritys yhä toiminnassa." },
      { t: "dodont", dont: "Etusivulla mainostetaan joulutarjousta, joka päättyi kaksi vuotta sitten.", doo: "Tiedot ovat ajan tasalla, ja joku vastaa niiden päivittämisestä." },
      {t:  "h2", "text": "Pienet asiat, joilla on suuri vaikutus"},
      {t:  "p", "text": "Kaikki korjaukset eivät vaadi uutta sivustoa. Nämä onnistuvat usein muutamassa tunnissa:"},
      {t:  "ul", "items": [["Puhelinnumero, joka soittaa: ", "puhelimella numeroa napauttamalla puhelu käynnistyy suoraan."], ["Aukioloajat näkyvillä: ", "kävijä näkee heti, voiko soittaa nyt."], ["Vastausaika lomakkeen vieressä: ", "esimerkiksi ”Vastaamme saman arkipäivän aikana” madaltaa kynnystä lähettää viesti."], ["Kartta ja pysäköinti: ", "jos asiakas tulee luoksesi, kerro miten perille pääsee."], ["Kiitossivu: ", "lomakkeen lähettämisen jälkeen kerro, mitä seuraavaksi tapahtuu."], ["Selkeä painikkeen teksti: ", "”Varaa aika” tai ”Pyydä tarjous” toimii paremmin kuin ”Lähetä”."]]},
      {t:  "h2", "text": "Missä järjestyksessä korjaukset kannattaa tehdä?"},
      {t:  "ol", "items": [["Ensin yhteystiedot ja painikkeet. ", "Ne ovat nopeimpia korjata ja vaikuttavat suoraan yhteydenottoihin."], ["Sitten etusivun ylin osa. ", "Kirjoita uudelleen otsikko ja ensimmäinen kappale niin, että ne kertovat mitä, kenelle ja missä."], ["Seuraavaksi hinnat ja luottamus. ", "Lisää alkaen-hinnat, aidot kuvat ja asiakaspalautteet."], ["Lopuksi tekniikka. ", "Puhelinkäyttö ja latausnopeus voivat vaatia suurempia muutoksia tai uudistuksen."]]},
      {t:  "tip", "title": "Muista mitata", "text": "Kirjaa ylös yhteydenottojen määrä kuukaudessa ennen muutoksia. Silloin näet, mitkä korjaukset oikeasti toimivat."},
      { t: "h2", text: "Tarkistuslista" },
      {
        t: "ol",
        items: [
          "Etusivun ylin osa kertoo, mitä teet, kenelle ja missä.",
          "Soita- tai varaa-painike näkyy jokaisella sivulla.",
          "Hinnat tai alkaen-hinnat ovat näkyvillä.",
          "Sivu toimii ja latautuu nopeasti puhelimella.",
          "Kuvat ovat aitoja, ja yrityksen tiedot löytyvät helposti.",
          "Lomakkeessa on vain välttämättömät kentät.",
          "Kaikki tiedot ovat ajan tasalla.",
        ],
      },
    ],
    faq: [
      {"q": "Kannattaako sivuille lisätä chat?", "a": "Chat voi auttaa, jos joku vastaa siihen nopeasti. Vastaamaton chat heikentää luottamusta enemmän kuin sen puuttuminen. Usein selkeä puhelinnumero ja lyhyt lomake riittävät."},
      {"q": "Pitäisikö jokaisella palvelulla olla oma sivu?", "a": "Usein kyllä. Oma sivu jokaiselle palvelulle auttaa kävijää löytämään juuri hänen tarvitsemansa tiedon ja parantaa näkyvyyttä hauissa."},
      { q: "Kuinka nopeasti muutokset näkyvät yhteydenotoissa?", a: "Se riippuu kävijämääristä. Kun kävijöitä on paljon, eron huomaa usein muutamassa viikossa. Seuraa yhteydenottoja ennen muutosta ja sen jälkeen." },
      { q: "Pitääkö kaikki hinnat näyttää sivuilla?", a: "Ei. Jo suuntaa-antava hinta tai alkaen-hinta auttaa kävijää päättämään, kannattaako ottaa yhteyttä." },
    ],
  },
  {
    slug: "nakyvyys-tekoalyhauissa",
    title: "Näin yrityksesi löytyy, kun asiakas kysyy tekoälyltä",
    excerpt:
      "Yhä useampi kysyy suosituksia ChatGPT:ltä tai Googlen tekoälyvastauksista. Kerromme, miten tekoäly valitsee suosittelemansa yritykset ja mitä voit tehdä.",
    category: "Tekoälynäkyvyys",
    date: "2026-12-25",
    short:
      "Tekoälypalvelut kokoavat vastauksensa verkosta löytyvästä tiedosta. Ne suosittelevat yrityksiä, joista on tarjolla selkeää, johdonmukaista ja ajantasaista tietoa: mitä yritys tekee, missä ja millä hinnalla. Selkeät verkkosivut, Google-yritysprofiili ja samat tiedot kaikkialla ovat paras pohja.",
    body: [
      { t: "p", text: "Kun asiakas kysyy tekoälyltä ”suosittele luotettavaa putkiliikettä Espoossa”, vastaus ei ole mainos vaan yhteenveto tiedosta, jonka tekoäly löytää. Siksi tekoälynäkyvyys rakentuu samoista asioista kuin luottamus muutenkin: selkeästä ja ajantasaisesta tiedosta." },
      { t: "h2", text: "Mistä tekoäly saa tietonsa yrityksistä?" },
      { t: "p", text: "Tekoälypalvelut hakevat ja yhdistelevät tietoa monesta lähteestä. Yleisimpiä ovat:" },
      {
        t: "ul",
        items: [
          ["Yrityksen omat verkkosivut: ", "palvelut, hinnat, toiminta-alue ja yhteystiedot."],
          ["Google-yritysprofiili ja kartat: ", "sijainti, aukioloajat ja arvostelut."],
          ["Hakemistot ja palvelut: ", "esimerkiksi toimialahakemistot ja ajanvarauspalvelut."],
          ["Muut sivustot: ", "artikkelit, keskustelut ja maininnat, joissa yrityksesi nimi esiintyy."],
        ],
      },
      { t: "h2", text: "Mitä tekoäly arvostaa?" },
      { t: "p", text: "Tekoäly ei tiedä, kuka tekee parasta työtä. Se suosittelee yrityksiä, joista se löytää selkeän ja ristiriidattoman kuvan. Käytännössä tämä tarkoittaa kolmea asiaa:" },
      {
        t: "ol",
        items: [
          ["Selkeys. ", "Sivuilla kerrotaan suoraan, mitä teet, kenelle ja millä alueella. Tekoäly ymmärtää lauseen ”Teemme kylpyhuoneremontteja Vantaalla” paremmin kuin iskulauseen."],
          ["Johdonmukaisuus. ", "Nimi, osoite, puhelinnumero ja palvelut ovat samat sivuillasi, Google-profiilissa ja hakemistoissa."],
          ["Ajantasaisuus. ", "Vanhentuneet hinnat tai aukioloajat heikentävät luotettavuutta myös tekoälyn silmissä."],
        ],
      },
      {t:  "h2", "text": "Miten tekoälyhaku eroaa Google-hausta?"},
      {t:  "p", "text": "Googlen tavallinen haku näyttää listan linkkejä, joista kävijä valitsee. Tekoäly antaa yleensä yhden valmiin vastauksen, jossa mainitaan muutama yritys. Jos yrityksesi ei ole niiden joukossa, asiakas ei välttämättä koskaan näe sitä."},
      {t:  "table", "head": ["", "Google-haku", "Tekoälyhaku"], "rows": [["Mitä käyttäjä näkee", "Listan linkkejä", "Valmiin vastauksen ja muutaman suosituksen"], ["Miten valinta tehdään", "Käyttäjä vertaa itse", "Tekoäly tiivistää ja suosittelee"], ["Mikä auttaa näkymään", "Sisältö, tekniikka ja linkit", "Selkeät, johdonmukaiset tiedot monessa lähteessä"], ["Kysymysten muoto", "Lyhyitä hakusanoja", "Pidempiä, puhekielisiä kysymyksiä"]]},
      {t:  "h2", "text": "Millainen sisältö toimii tekoälylle?"},
      {t:  "p", "text": "Tekoälylle kysytään kokonaisia kysymyksiä, kuten ”paljonko kylpyhuoneremontti maksaa Espoossa” tai ”mikä kampaamo Kalliossa tekee balayage-värjäyksiä”. Sisältö, joka vastaa tällaisiin kysymyksiin suoraan, päätyy todennäköisemmin vastauksiin."},
      {t:  "dodont", "dont": "”Tarjoamme laadukkaita palveluita asiakkaidemme tarpeisiin.”", "doo": "”Teemme kylpyhuoneremontteja Espoossa ja Kauniaisissa. Tyypillinen remontti kestää 3–4 viikkoa, ja annamme kiinteän hinnan ennen aloitusta.”"},
      {t:  "p", "text": "Hyödyllisiä sisältöjä ovat esimerkiksi palvelukuvaukset hintoineen, usein kysytyt kysymykset, oppaat ja esimerkit tehdyistä töistä. Ne kertovat sekä asiakkaalle että tekoälylle, mitä teet ja kenelle."},
      {t:  "h2", "text": "Mitä tietoja jokaiselta palvelulta pitäisi löytyä?"},
      {t:  "p", "text": "Kun kirjoitat palvelusivua, ajattele kysymyksiä, joita asiakas esittäisi tekoälylle. Jokaiselta palvelusivulta kannattaa löytyä vastaukset ainakin näihin:"},
      {t:  "ul", "items": ["Mitä palvelu sisältää ja mitä se ei sisällä?", "Kenelle palvelu sopii?", "Missä palvelua tarjotaan?", "Mitä palvelu maksaa, tai mistä hinta muodostuu?", "Kauanko palvelu kestää, ja miten se etenee?", "Miten palvelun voi varata tai tilata?"]},
      {t:  "p", "text": "Kun nämä tiedot löytyvät selkeinä lauseina, tekoäly voi poimia ne vastaukseensa sellaisenaan ja mainita yrityksesi lähteenä."},
      { t: "h2", text: "Mitä voit tehdä jo tänään?" },
      {
        t: "ul",
        items: [
          "Kirjoita jokaisesta palvelusta oma, selkeä kuvaus: mitä se sisältää, kenelle se sopii ja mitä se maksaa.",
          "Lisää sivuille usein kysytyt kysymykset ja vastaa niihin lyhyesti ja suoraan.",
          "Tarkista, että Google-yritysprofiilisi tiedot ovat samat kuin verkkosivuillasi.",
          "Pyydä tyytyväisiä asiakkaita jättämään arvostelu.",
          "Mainitse toiminta-alueesi selvästi, esimerkiksi ”Helsinki, Espoo ja Vantaa”.",
        ],
      },
      { t: "h2", text: "Mitä tekninen puoli vaatii?" },
      { t: "p", text: "Verkkosivuille voi lisätä niin sanottua rakenteista dataa. Se on näkymätön, koneiden luettavaan muotoon kirjoitettu kuvaus yrityksestä: nimi, palvelut, toiminta-alue ja yhteystiedot. Se auttaa hakukoneita ja tekoälyä ymmärtämään sivujesi sisällön oikein. Lisäksi sivujen pitää latautua nopeasti ja olla avoimia hakukoneille." },
      {t:  "h2", "text": "Mitä virheitä kannattaa välttää?"},
      {t:  "ul", "items": [["Ristiriitaiset tiedot: ", "eri puhelinnumero tai osoite eri palveluissa saa tekoälyn epäröimään."], ["Tieto vain kuvissa: ", "hinnasto tai ruokalista pelkkänä kuvana tai PDF:nä on vaikeampi lukea kuin tavallinen teksti."], ["Epämääräinen toiminta-alue: ", "jos et kerro, missä toimit, tekoäly ei osaa suositella sinua paikallisesti."], ["Vanhentunut sisältö: ", "lopetetut palvelut tai vanhat hinnat näkyvät helposti vastauksissa vielä pitkään."], ["Pelkkä iskulause: ", "yleiset mainoslauseet eivät kerro tekoälylle mitään konkreettista."]]},
      {t:  "h2", "text": "Miten seuraat näkyvyyttäsi?"},
      {t:  "ol", "items": [["Kysy säännöllisesti. ", "Esitä tekoälypalveluille samat kysymykset esimerkiksi kerran kuukaudessa ja kirjaa, mainitaanko yrityksesi."], ["Vaihtele kysymyksiä. ", "Kysy eri palveluista ja alueista, sillä asiakkaatkin kysyvät eri tavoin."], ["Seuraa liikennettä. ", "Analytiikka voi näyttää, tuleeko sivuillesi kävijöitä tekoälypalveluista."], ["Kysy asiakkailta. ", "Kun uusi asiakas ottaa yhteyttä, kysy, mistä hän löysi sinut."]]},
      { t: "tip", title: "Kokeile itse", text: "Kysy ChatGPT:ltä tai muulta tekoälypalvelulta suositusta omalle toimialallesi ja alueellesi. Katso, mainitaanko yrityksesi, ja mistä lähteistä vastaus on koottu." },
    ],
    faq: [
      {"q": "Kuinka nopeasti muutokset näkyvät tekoälyn vastauksissa?", "a": "Se vaihtelee palvelusta riippuen. Osa palveluista hakee tietoa verkosta reaaliajassa, osa päivittää tietojaan harvemmin. Johdonmukainen ja ajantasainen sisältö kantaa pitkällä aikavälillä."},
      {"q": "Tarvitseeko pienen yrityksen välittää tekoälynäkyvyydestä?", "a": "Kyllä, erityisesti paikallisessa palveluliiketoiminnassa. Kun asiakas kysyy suositusta omalta alueeltaan, pienikin yritys voi päätyä vastaukseen, jos sen tiedot ovat selkeät."},
      { q: "Voiko tekoälyn suosituksiin ostaa näkyvyyttä?", a: "Tekoälypalveluiden tavallisiin vastauksiin ei voi ostaa paikkaa samalla tavalla kuin hakukonemainontaan. Näkyvyys rakentuu selkeästä ja luotettavasta tiedosta." },
      { q: "Onko tekoälynäkyvyys eri asia kuin hakukoneoptimointi?", a: "Ne menevät pitkälti päällekkäin. Kumpikin perustuu selkeään sisältöön, toimivaan tekniikkaan ja luotettaviin tietoihin. Tekoälynäkyvyydessä korostuvat suorat vastaukset kysymyksiin ja tietojen johdonmukaisuus eri lähteissä." },
    ],
  },
  {
    slug: "google-yritysprofiili",
    title: "Google-yritysprofiili kuntoon: opas paikalliselle palveluyritykselle",
    excerpt:
      "Google-yritysprofiili on usein ensimmäinen asia, jonka asiakas näkee yrityksestäsi. Näin otat sen käyttöön ja pidät sen ajan tasalla.",
    category: "Hakukoneet",
    date: "2026-12-25",
    short:
      "Google-yritysprofiili on ilmainen, ja se näyttää yrityksesi Googlen hauissa ja kartoissa. Vahvista profiili, täytä kaikki tiedot, lisää aitoja kuvia, valitse oikeat palveluluokat ja vastaa arvosteluihin. Pidä tiedot samoina kuin verkkosivuillasi.",
    body: [
      { t: "p", text: "Kun joku hakee ”parturi Kallio” tai ”sähkömies lähellä”, Google näyttää usein ensimmäisenä kartan ja kolme paikallista yritystä. Ne tulevat Google-yritysprofiileista. Profiili on ilmainen ja yksi helpoimmista tavoista näkyä paikallisesti." },
      { t: "h2", text: "Miten otan yritysprofiilin käyttöön?" },
      {
        t: "ol",
        items: [
          ["Etsi yrityksesi Googlesta. ", "Profiili voi olla jo olemassa, jolloin voit ottaa sen hallintaasi."],
          ["Luo tai ota profiili hallintaan ", "Googlen yritysprofiilipalvelussa omalla Google-tililläsi."],
          ["Vahvista omistajuus. ", "Google pyytää vahvistuksen esimerkiksi videolla, puhelimella tai sähköpostilla."],
          ["Täytä perustiedot: ", "nimi, osoite tai toiminta-alue, puhelinnumero, verkkosivut ja aukioloajat."],
        ],
      },
      { t: "h2", text: "Mitkä tiedot ovat tärkeimpiä?" },
      {
        t: "ul",
        items: [
          ["Pääluokka: ", "valitse luokka, joka kuvaa yritystäsi tarkimmin, esimerkiksi ”Kampaamo” eikä pelkkä ”Kauneudenhoito”."],
          ["Lisäluokat ja palvelut: ", "lisää kaikki palvelut, joita tarjoat, mielellään hintoineen."],
          ["Toiminta-alue: ", "jos käyt asiakkaan luona, määritä alueet, joilla toimit."],
          ["Kuvaus: ", "kerro selkeästi, mitä teet ja kenelle. Vältä pelkkiä hakusanalistoja."],
          ["Kuvat: ", "aidot kuvat tiloista, tiimistä ja töistä. Lisää uusia kuvia säännöllisesti."],
        ],
      },
      {t:  "h2", "text": "Miten profiili valitaan hakutuloksiin?"},
      {t:  "p", "text": "Google kertoo itse, että paikallisiin hakutuloksiin vaikuttavat kolme asiaa: kuinka tarkasti profiili vastaa hakua, kuinka lähellä yritys on hakijaa ja kuinka tunnettu yritys on. Sijaintiin et voi vaikuttaa, mutta kahteen muuhun voit."},
      {t:  "ul", "items": [["Vastaavuus: ", "täydelliset tiedot, oikeat luokat ja palvelut auttavat Googlea ymmärtämään, mihin hakuihin profiilisi sopii."], ["Tunnettuus: ", "arvostelut, maininnat muualla verkossa ja verkkosivujesi näkyvyys kertovat, että yritys on aktiivinen ja luotettava."], ["Etäisyys: ", "Google huomioi hakijan sijainnin. Siksi toiminta-alue kannattaa määrittää tarkasti."]]},
      {t:  "h2", "text": "Mitä kuvia profiiliin kannattaa lisätä?"},
      {t:  "p", "text": "Kuvat ovat usein ensimmäinen asia, johon profiilia katsova kiinnittää huomiota. Ne kertovat, millainen paikka on ja keitä siellä työskentelee."},
      {t:  "ul", "items": [["Ulkokuva: ", "auttaa asiakasta tunnistamaan paikan perille tullessaan."], ["Sisätilat: ", "odotustila, työtila tai myymälä sellaisena kuin asiakas sen näkee."], ["Tiimi: ", "kuvat ihmisistä, jotka palvelevat asiakasta."], ["Työt: ", "valmiit työt, ennen ja jälkeen -kuvat tai annokset."], ["Logo ja kansikuva: ", "yhtenäiset verkkosivujen ja muiden kanavien kanssa."]]},
      {t:  "h2", "text": "Julkaisut, tarjoukset ja kysymykset"},
      {t:  "p", "text": "Profiiliin voi lisätä julkaisuja, kuten uutisia, tarjouksia ja tapahtumia. Ne näkyvät profiilissa ja kertovat, että yritys on aktiivinen. Lyhyt julkaisu uudesta palvelusta, kausitarjouksesta tai poikkeavista aukioloajoista riittää."},
      {t:  "p", "text": "Profiilissa on myös kysymysosio, johon kuka tahansa voi kysyä ja vastata. Seuraa sitä ja vastaa itse, jotta vastaukset pitävät paikkansa. Voit myös lisätä itse yleisimmät kysymykset ja vastata niihin valmiiksi."},
      { t: "h2", text: "Miten hoidan arvosteluja?" },
      { t: "p", text: "Arvostelut vaikuttavat sekä näkyvyyteen että siihen, valitseeko asiakas sinut. Pyydä arvostelua tyytyväisiltä asiakkailta esimerkiksi työn päätteeksi tai viestillä, jossa on suora linkki." },
      { t: "dodont", dont: "Jätät kriittisen arvostelun vastaamatta tai vastaat tunteella.", doo: "Kiität palautteesta, pahoittelet tilannetta ja kerrot, miten asia korjataan." },
      { t: "h2", text: "Kuinka usein profiilia pitää päivittää?" },
      { t: "p", text: "Tarkista tiedot aina, kun jokin muuttuu: aukioloajat, pyhäpäivät, hinnat tai palvelut. Lisää uusia kuvia ja päivityksiä muutaman kerran kuukaudessa, niin profiili pysyy elävänä." },
      {t:  "h2", "text": "Mitä virheitä kannattaa välttää?"},
      {t:  "ul", "items": [["Hakusanat yrityksen nimessä: ", "nimen pitää olla sama kuin todellisuudessa. Ylimääräiset hakusanat voivat johtaa profiilin jäädyttämiseen."], ["Väärä pääluokka: ", "liian yleinen luokka heikentää näkyvyyttä juuri niissä hauissa, joilla asiakkaat sinua etsivät."], ["Unohdetut aukioloajat: ", "pyhäpäivien ja lomien poikkeavat ajat kannattaa päivittää etukäteen."], ["Useampi profiili samalle yritykselle: ", "päällekkäiset profiilit hajauttavat arvostelut ja hämmentävät asiakkaita."], ["Linkki etusivulle ilman tietoja: ", "varmista, että verkkosivuilta löytyvät samat palvelut ja yhteystiedot kuin profiilista."]]},
      {t:  "h2", "text": "Miten yritysprofiili ja verkkosivut tukevat toisiaan?"},
      {t:  "p", "text": "Yritysprofiili tuo näkyvyyttä hauissa ja kartoissa, mutta päätöksen asiakas tekee usein vasta verkkosivuilla. Siellä hän tarkistaa palvelut, hinnat ja sen, millainen yritys on. Siksi profiilin ja sivujen tietojen pitää vastata toisiaan, ja profiilista kannattaa linkittää suoraan oikealle sivulle, esimerkiksi ajanvaraukseen tai palvelusivulle."},
      { t: "tip", title: "Muista", text: "Yrityksen nimi, osoite ja puhelinnumero kannattaa kirjoittaa täsmälleen samalla tavalla yritysprofiilissa, verkkosivuilla ja hakemistoissa. Se auttaa sekä Googlea että tekoälypalveluita yhdistämään tiedot oikeaan yritykseen." },
    ],
    faq: [
      {"q": "Kuinka nopeasti profiili alkaa näkyä hauissa?", "a": "Vahvistettu profiili voi näkyä hauissa melko pian, mutta sijoitus paranee yleensä vähitellen, kun tiedot ovat täydelliset ja arvosteluja kertyy."},
      {"q": "Voinko antaa profiilin hallinnan jollekin toiselle?", "a": "Voit lisätä profiiliin muita hallinnoijia omistajuutta luovuttamatta. Näin esimerkiksi verkkosivukumppanisi voi päivittää tietoja puolestasi."},
      { q: "Maksaako Google-yritysprofiili jotain?", a: "Ei. Profiili on ilmainen. Googlen mainonta on erillinen, maksullinen palvelu." },
      { q: "Tarvitsenko profiilin, jos minulla ei ole toimitilaa?", a: "Kyllä. Voit piilottaa osoitteen ja määrittää toiminta-alueen, jos käyt asiakkaiden luona." },
      { q: "Voiko huonon arvostelun poistaa?", a: "Vain, jos se rikkoo Googlen sääntöjä, esimerkiksi on asiaton tai ei liity yritykseesi. Muuten paras keino on vastata asiallisesti." },
    ],
  },
  {
    slug: "kuvapankki-vai-omat-kuvat",
    title: "Kuvapankki vai omat kuvat? Mitä palveluyrityksen sivuilla kannattaa käyttää",
    excerpt:
      "Kuvapankin kuva on nopea ja edullinen, mutta kertooko se mitään yrityksestäsi? Vertailimme vaihtoehdot.",
    category: "Sisältö",
    date: "2026-12-25",
    short:
      "Palveluyrityksen sivuilla omat, aidot kuvat ovat lähes aina parempi valinta. Ne näyttävät, millainen yritys, tila ja tiimi oikeasti on, ja rakentavat luottamusta. Kuvapankkia voi käyttää taustoissa ja yleiskuvissa, mutta ei ihmisten tai töiden esittelyyn.",
    body: [
      { t: "p", text: "Palveluyrityksen asiakas ostaa usein ihmisiltä: kampaajalta, remonttimieheltä tai hierojalta. Siksi kuvilla on verkkosivuilla suuri merkitys. Ne vastaavat kysymykseen, jota kävijä ei sano ääneen: millaiseen paikkaan olen tulossa ja keitä siellä on?" },
      { t: "h2", text: "Mitä eroa on kuvapankin ja omien kuvien välillä?" },
      {
        t: "table",
        head: ["", "Kuvapankki", "Omat kuvat"],
        rows: [
          ["Hinta", "Edullinen tai ilmainen", "Kuvaus maksaa aikaa tai rahaa"],
          ["Nopeus", "Heti käytössä", "Vaatii kuvauksen"],
          ["Aitous", "Sama kuva voi olla kilpailijallakin", "Ainutlaatuinen"],
          ["Luottamus", "Kävijä tunnistaa usein kuvapankin", "Näyttää oikean yrityksen ja tiimin"],
          ["Sopii", "Taustoihin ja tunnelmaan", "Ihmisiin, tiloihin ja töihin"],
        ],
      },
      { t: "h2", text: "Milloin kuvapankki toimii?" },
      {
        t: "ul",
        items: [
          "Taustakuvissa ja tekstuureissa, joissa ei esitellä ihmisiä tai töitä.",
          "Artikkeleissa ja blogikirjoituksissa havainnollistamaan aihetta.",
          "Väliaikaisesti, kunnes omat kuvat on otettu.",
        ],
      },
      { t: "h2", text: "Miksi omat kuvat tuovat luottamusta?" },
      { t: "p", text: "Kun kävijä näkee oikean kuvan tilasta, tiimistä tai valmiista työstä, hän pystyy kuvittelemaan itsensä asiakkaaksi. Aidot kuvat myös erottavat sinut kilpailijoista, joiden sivuilla on samoja kuvapankin kuvia." },
      { t: "dodont", dont: "Kuvapankin kuva hymyilevästä kampaajasta, joka ei työskentele liikkeessäsi.", doo: "Kuva sinusta työssäsi omassa liikkeessäsi." },
      { t: "h2", text: "Miten saat onnistuneet omat kuvat?" },
      {
        t: "ol",
        items: [
          ["Siivoa ja valmistele tila. ", "Pieni järjestely ennen kuvausta näkyy kuvissa."],
          ["Hyödynnä luonnonvaloa. ", "Kuvaa päivällä ja ikkunan läheltä."],
          ["Kuvaa ihmisiä työssään. ", "Toiminta kertoo enemmän kuin poseeraus."],
          ["Kuvaa töitä ennen ja jälkeen. ", "Erityisesti remontti-, siivous- ja kauneusalalla."],
          ["Harkitse ammattilaista. ", "Yksi kuvauspäivä riittää usein koko sivuston kuviin."],
        ],
      },
      {t:  "h2", "text": "Miten valmistaudut kuvauspäivään?"},
      {t:  "p", "text": "Kuvauspäivä menee sujuvimmin, kun se on suunniteltu etukäteen. Kuvaaja saa enemmän aikaan, eikä tärkeitä kuvia unohdu."},
      {t:  "ol", "items": [["Tee kuvalista. ", "Kirjaa, mitä kuvia tarvitset ja mille sivulle."], ["Valitse ajankohta. ", "Kuvaa silloin, kun tila on parhaimmillaan ja valoa on riittävästi, mutta asiakkaita ei ole liikaa."], ["Sovi pukeutumisesta. ", "Yhtenäiset tai rauhalliset vaatteet näyttävät kuvissa siistiltä ja tukevat yrityksen ilmettä."], ["Pyydä luvat etukäteen. ", "Jos kuviin tulee asiakkaita tai työntekijöitä, kysy heiltä lupa ennen kuvausta."], ["Varaa aikaa yksityiskohdille. ", "Työkalut, materiaalit ja lopputulokset lähikuvina tuovat sivuille elävyyttä."]]},
      {t:  "dodont", "dont": "Kuvaat kiireessä asiakkaiden välissä ilman suunnitelmaa.", "doo": "Varaat kuvaukselle oman ajan, ja kuvalista on valmiina."},
      {t:  "h2", "text": "Mitä kuvia eri sivuille tarvitaan?"},
      {t:  "p", "text": "Kuvauspäivä kannattaa suunnitella sivuston rakenteen mukaan. Silloin jokaiselle sivulle on valmiina oikeanlaiset kuvat."},
      {t:  "ul", "items": [["Etusivu: ", "yksi vahva kuva, joka kertoo heti, mitä teet. Esimerkiksi tila, työ tai sinä asiakkaan kanssa."], ["Palvelusivut: ", "kuva jokaisesta palvelusta tai sen lopputuloksesta."], ["Meistä-sivu: ", "kuvat tiimistä, yksin ja yhdessä, mieluiten työympäristössä."], ["Yhteystiedot: ", "ulkokuva tai sisäänkäynti, jotta asiakas löytää perille."], ["Some ja yritysprofiili: ", "samasta kuvauksesta saa kuvat myös muihin kanaviin, jolloin ilme pysyy yhtenäisenä."]]},
      {t:  "h2", "text": "Mitä kuvien teknisestä puolesta pitää tietää?"},
      {t:  "p", "text": "Kuva voi olla upea mutta silti hidastaa sivua tai jäädä hakukoneilta huomaamatta. Nämä asiat kannattaa hoitaa kuntoon:"},
      {t:  "ul", "items": [["Koko ja pakkaus: ", "kamerasta tuleva kuva on usein moninkertainen siihen nähden, mitä sivu tarvitsee. Liian suuret kuvat hidastavat latautumista erityisesti puhelimella."], ["Nykyaikaiset kuvamuodot: ", "uudet tiedostomuodot pienentävät kuvien kokoa ilman näkyvää laadun heikkenemistä."], ["Vaihtoehtoinen teksti: ", "lyhyt kuvaus kuvan sisällöstä auttaa ruudunlukijaa käyttäviä kävijöitä ja hakukoneita."], ["Kuvan rajaus: ", "sama kuva näkyy eri tavalla puhelimella ja tietokoneella. Tärkein asia kannattaa pitää kuvan keskellä."]]},
      {t:  "h2", "text": "Kuka omistaa kuvat?"},
      {t:  "p", "text": "Kuvien käyttöoikeudet unohtuvat helposti. Kuvapankin kuvilla on lisenssiehdot, jotka määräävät, missä ja miten kuvaa saa käyttää. Kun valokuvaaja kuvaa yrityksellesi, sovi kirjallisesti, saatko käyttää kuvia verkkosivuilla, somessa ja mainonnassa. Jos kuvissa näkyy tunnistettavia ihmisiä, kuten työntekijöitä tai asiakkaita, pyydä heiltä lupa kuvien julkaisuun."},
      { t: "tip", title: "Meillä", text: "Kuvaamme tilasi tai palvelusi paikan päällä osana sivustoprojektia, joten sivuillasi on alusta asti aidot kuvat yrityksestäsi." },
    ],
    faq: [
      {"q": "Kuinka usein sivujen kuvat kannattaa päivittää?", "a": "Kun tila, tiimi tai palvelut muuttuvat. Vanhentuneet kuvat antavat väärän kuvan yrityksestä, joten esimerkiksi uusi työntekijä tai remontoitu tila kannattaa kuvata."},
      {"q": "Saako kilpailijan tai netistä löytyneitä kuvia käyttää?", "a": "Ei ilman lupaa. Verkosta löytyvät kuvat ovat lähes aina tekijänoikeuden suojaamia, vaikka niissä ei olisi merkintää siitä."},
      { q: "Voiko tekoälyllä luotuja kuvia käyttää?", a: "Taustoissa ja kuvituksissa kyllä. Älä kuitenkaan esitä tekoälyllä luotuja ihmisiä tiiminäsi tai asiakkainasi, koska se johtaa kävijää harhaan." },
      { q: "Riittävätkö puhelimella otetut kuvat?", a: "Nykyisillä puhelimilla saa toimivia kuvia, kun valo on riittävä ja kuvat otetaan huolella. Yhtenäinen kuvaustyyli on tärkeämpää kuin kallis kamera." },
    ],
  },
  {
    slug: "milloin-uudistaa-verkkosivut",
    title: "Milloin verkkosivut kannattaa uudistaa? 8 merkkiä",
    excerpt:
      "Vanhat sivut voivat maksaa sinulle asiakkaita huomaamatta. Näistä kahdeksasta merkistä tunnistat, että uudistus on ajankohtainen.",
    category: "Verkkosivut",
    date: "2026-12-25",
    short:
      "Uudistus on ajankohtainen, kun sivut toimivat huonosti puhelimella, latautuvat hitaasti, eivät tuo yhteydenottoja, näyttävät vanhoilta tai niiden päivittäminen on hankalaa. Jos tunnistat kolme tai useamman alla olevista merkeistä, uudistus maksaa todennäköisesti itsensä takaisin.",
    body: [
      { t: "p", text: "Verkkosivut eivät vanhene yhdessä yössä. Siksi niiden ongelmia on helppo olla huomaamatta. Alla on kahdeksan merkkiä, joista tunnistat, että sivusto kaipaa uudistusta." },
      {
        t: "ol",
        items: [
          ["Sivu toimii huonosti puhelimella. ", "Teksti on pientä, kuvat venyvät tai painikkeita on vaikea painaa."],
          ["Sivu latautuu hitaasti. ", "Jos sivun avautuminen kestää, moni kävijä palaa hakutuloksiin."],
          ["Yhteydenottoja ei tule. ", "Sivuilla käy ihmisiä, mutta harva soittaa tai lähettää viestin."],
          ["Ulkoasu näyttää vanhalta. ", "Sivut eivät enää vastaa sitä, millainen yrityksesi on nyt."],
          ["Päivittäminen on hankalaa. ", "Pieni muutos vaatii osaajan, maksaa tai jää tekemättä."],
          ["Tiedot ovat vanhentuneita. ", "Palvelut, hinnat tai tiimi ovat muuttuneet, mutta sivut eivät."],
          ["Sivusto ei löydy hauista. ", "Kilpailijat näkyvät Googlessa ja tekoälyvastauksissa, sinä et."],
          ["Selain varoittaa sivusta. ", "Puuttuva suojaus tai vanhentunut julkaisualusta on myös tietoturvariski."],
        ],
      },
      {t:  "h2", "text": "Miten tarkistat oman sivustosi?"},
      {t:  "p", "text": "Voit arvioida sivustosi tilan itse muutamassa minuutissa. Tee nämä tarkistukset puhelimella, sillä suuri osa kävijöistä tulee juuri sillä."},
      {t:  "ol", "items": [["Avaa etusivu ja laske. ", "Kuinka kauan kestää, ennen kuin sivu on käytettävissä? Jos joudut odottamaan, kävijäkin joutuu."], ["Etsi hinta ja puhelinnumero. ", "Löytyvätkö ne muutamassa sekunnissa ilman zoomaamista?"], ["Lue etusivun ensimmäinen lause. ", "Kertooko se, mitä teet ja missä?"], ["Hae yritystäsi Googlesta. ", "Löytyykö sivusto omalla nimelläsi ja palvelusi nimellä omalta alueeltasi?"], ["Katso osoiterivi. ", "Näkyykö selaimessa varoitus suojaamattomasta yhteydestä?"]]},
      {t:  "p", "text": "Jos löydät ongelmia useammasta kohdasta, korjaaminen yksi kerrallaan tulee usein kalliimmaksi kuin uudistus."},
      {t:  "h2", "text": "Miksi vanhat sivut maksavat?"},
      {t:  "p", "text": "Vanhat sivut eivät lähetä laskua, mutta ne voivat maksaa silti. Jos kävijä ei löydä hintaa, sivu ei toimi puhelimella tai yritys näyttää vanhentuneelta, hän valitsee kilpailijan. Menetetyt asiakkaat eivät näy missään raportissa, joten kustannus jää helposti huomaamatta."},
      {t:  "p", "text": "Kun arvioit uudistuksen kannattavuutta, mieti, kuinka monta uutta asiakasta sivujen pitäisi tuoda kuukaudessa, jotta ne maksavat itsensä takaisin. Palveluyrityksessä yksikin uusi vakioasiakas voi kattaa sivujen kulut pitkäksi aikaa."},
      { t: "h2", text: "Uudistus vai korjaus?" },
      { t: "p", text: "Kaikki ongelmat eivät vaadi kokonaan uutta sivustoa. Vanhentuneet tekstit ja kuvat voi usein päivittää nykyiseen sivustoon. Jos ongelmia on monessa kohdassa, erityisesti puhelinkäytössä, nopeudessa ja päivitettävyydessä, uudistus on yleensä järkevämpi kuin jatkuva paikkailu." },
      { t: "h2", text: "Miten uudistus etenee?" },
      {
        t: "ol",
        items: [
          ["Kartoitus: ", "mikä nykyisissä sivuissa toimii ja mikä ei, ja ketkä asiakkaasi ovat."],
          ["Suunnittelu: ", "sivujen rakenne, tekstit ja ulkoasu."],
          ["Toteutus: ", "sivujen rakentaminen ja testaus eri laitteilla."],
          ["Julkaisu: ", "vanhat osoitteet ohjataan uusille, jotta hakunäkyvyys säilyy."],
        ],
      },
      {t:  "h2", "text": "Mitä vanhoista sivuista kannattaa säilyttää?"},
      {t:  "ul", "items": [["Toimivat tekstit: ", "jos jokin sivu tuo kävijöitä hauista, sen sisältö kannattaa säilyttää ja päivittää, ei poistaa."], ["Verkkotunnus: ", "sama osoite säilyttää hakukonenäkyvyyden ja sen, että asiakkaat löytävät sinut."], ["Asiakaspalautteet ja referenssit: ", "ne siirretään uusille sivuille."], ["Analytiikan tiedot: ", "vanhat kävijätiedot auttavat vertaamaan tuloksia uudistuksen jälkeen."]]},
      {t:  "h2", "text": "Kauanko uudistus kestää?"},
      {t:  "p", "text": "Palveluyrityksen sivuston uudistus kestää tyypillisesti muutamasta viikosta pariin kuukauteen. Aikatauluun vaikuttavat erityisesti tekstien ja kuvien valmistuminen sekä se, kuinka nopeasti palautteet kulkevat. Meillä sivusto on yleensä valmis 1–3 viikossa, kun kirjoitamme tekstit ja kuvaamme itse."},
      {t:  "h2", "text": "Näin valmistaudut uudistukseen"},
      {t:  "ol", "items": [["Kirjaa tavoitteet. ", "Mitä haluat sivujen tekevän: lisää ajanvarauksia, tarjouspyyntöjä vai puheluita?"], ["Kerää esimerkit. ", "Listaa sivustoja, joista pidät, ja kerro miksi."], ["Tunnista asiakkaasi. ", "Keitä he ovat ja mitä he kysyvät useimmin ennen ostopäätöstä?"], ["Selvitä tunnukset. ", "Varmista, että tiedät, kenen nimissä verkkotunnus on ja kuka pääsee nykyisiin sivuihin."], ["Varaa aikaa palautteelle. ", "Nopea palaute pitää aikataulun lyhyenä."]]},
      {t:  "h2", "text": "Mitä julkaisun jälkeen?"},
      {t:  "p", "text": "Julkaisu ei ole projektin loppu. Ensimmäisten viikkojen aikana kannattaa seurata, toimivatko lomakkeet, löytyvätkö sivut hauista ja tuleeko yhteydenottoja. Sen jälkeen sivuja kehitetään tulosten perusteella: lisätään sisältöä, päivitetään kuvia ja parannetaan kohtia, joissa kävijät epäröivät."},
      { t: "tip", title: "Tärkeää", text: "Kun sivusto uudistetaan, vanhat sivuosoitteet kannattaa ohjata vastaaville uusille sivuille. Muuten hakukoneista ja vanhoista linkeistä tulevat kävijät päätyvät virhesivulle." },
    ],
    faq: [
      {"q": "Voiko vanhat sivut pitää auki uudistuksen ajan?", "a": "Kyllä. Uudet sivut rakennetaan erilliseen esikatseluosoitteeseen, ja ne vaihdetaan vanhojen tilalle vasta, kun kaikki on valmista ja hyväksyttyä."},
      {"q": "Pitääkö minun kirjoittaa uudet tekstit itse?", "a": "Ei välttämättä. Moni kumppani kirjoittaa tekstit puolestasi haastattelun perusteella. Sinä tarkistat, että ne pitävät paikkansa."},
      { q: "Kuinka usein verkkosivut pitää uudistaa?", a: "Kiinteää aikaväliä ei ole. Jos sivustoa päivitetään ja kehitetään jatkuvasti, suurta uudistusta tarvitaan harvemmin." },
      { q: "Menetänkö hakukonenäkyvyyden uudistuksessa?", a: "Et, kun uudistus tehdään huolella: sisältö säilytetään tai parannetaan ja vanhat osoitteet ohjataan uusille sivuille." },
    ],
  },
];

const wordsIn = (b: Block): string => {
  switch (b.t) {
    case "ul":
    case "ol":
      return b.items.map((i) => (typeof i === "string" ? i : i.join(""))).join(" ");
    case "table":
      return [...b.head, ...b.rows.flat()].join(" ");
    case "tip":
      return `${b.title} ${b.text}`;
    case "dodont":
      return `${b.dont} ${b.doo}`;
    default:
      return b.text;
  }
};

/** Lukuaika minuutteina (noin 160 sanaa minuutissa: suomen sanat ovat pitkiä). */
export function readingMinutes(a: Article) {
  const text = [a.short, ...a.body.map(wordsIn), ...a.faq.map((f) => `${f.q} ${f.a}`)].join(" ");
  return Math.max(2, Math.round(text.split(/\s+/).length / 160));
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}.${m}.${y}`;
}

/** Otsikosta ankkuri sisällysluetteloa varten. */
export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/å/g, "a")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);

/** Lue myös: ensin saman kategorian artikkelit, sitten muut. */
export function relatedArticles(a: Article, n = 3) {
  const others = articles.filter((x) => x.slug !== a.slug);
  return [...others.filter((x) => x.category === a.category), ...others.filter((x) => x.category !== a.category)].slice(0, n);
}
