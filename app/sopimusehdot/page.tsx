import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";
import PageHero from "@/components/sections/PageHero";
import LegalDocument, { type LegalBlock } from "@/components/sections/LegalDocument";

export const metadata = pageMetadata({
  title: "Yleiset sopimusehdot",
  description:
    "Northglass Digitalin yleiset sopimusehdot: tilaus, palvelun sisältö, laskutus, sopimuskausi ja irtisanominen, vastuut ja muut ehdot.",
  path: "/sopimusehdot",
});

// [TÄYDENNÄ] Ehdot ovat luonnos. Tarkista ne ennen käyttöönottoa, mieluiten juristin kanssa.
const updated = "2.1.2027";

const blocks: LegalBlock[] = [
  {
    title: "Sopimuksen syntyminen",
    body: (
      <>
        <p>
          Sopimus syntyy, kun asiakas hyväksyy yhtiön tarjouksen tai tilausvahvistuksen kirjallisesti, esimerkiksi sähköpostitse.
          Tilausvahvistuksessa sovitaan valittu paketti, maksutapa (kuukausi- tai vuosimaksu) ja palvelun aloitusajankohta.
        </p>
        <p>Yhtiöllä on oikeus tarkistaa asiakkaan luottotiedot ennen sopimuksen tekemistä.</p>
      </>
    ),
  },
  {
    title: "Palvelun sisältö",
    body: (
      <>
        <p>
          Palvelu on jatkuva verkkosivupalvelu, jossa yhtiö suunnittelee, toteuttaa, julkaisee ja ylläpitää asiakkaan verkkosivuston.
          Palvelun tarkka sisältö määräytyy asiakkaan valitseman paketin ja tilausvahvistuksen mukaan. Pakettien ajantasaiset
          kuvaukset löytyvät <Link href="/palvelut">Palvelut-sivulta</Link>.
        </p>
        <p>Kaikkiin paketteihin sisältyvät:</p>
        <ul>
          <li>asiakkaan tarpeisiin räätälöity suunnittelu ja toteutus</li>
          <li>verkkosivuston ylläpito, hosting, tietoturva- ja ohjelmistopäivitykset sekä varmuuskopiointi</li>
          <li>verkkotunnus ja sen uusiminen sopimuksen voimassaoloaikana</li>
          <li>tekninen hakukoneoptimointi</li>
          <li>yhteydenottojen ohjaus asiakkaan ilmoittamaan sähköpostiosoitteeseen</li>
          <li>sivustolle tehtävät muutokset asiakkaan pyynnöstä (kohta 4)</li>
        </ul>
        <p>
          Base-paketissa sivustolla käytetään asiakkaan olemassa olevaa kuva- ja videomateriaalia. Peak-paketti sisältää lisäksi
          muun muassa räätälöidyt animaatiot ja 3D-elementit, ajanvaraus- ja arvostelupalvelun käyttöönoton, kuvaukset paikan päällä (kohta 5), tekoälyhakunäkyvyyden, kävijätietojen raportoinnin ja
          evästeasetukset. Maximum-paketti sisältää Peakin sisällön lisäksi muun muassa suomen- ja englanninkielisen version, täyden
          brändi-ilmeen, kattavan raportoinnin, konversio-optimoinnin, laajemman videotuotannon (esittelyvideo palvelusta tai
          tiloista) ja prioriteettituen. Sivujen enimmäismäärä on Base-paketissa 5 ja Peak-paketissa 10; Maximum-paketissa
          sivumäärää ei ole rajattu. Yhtiö ei tarjoa yrityssähköpostipalvelua.
        </p>
        <p>
          Yhtiö ei toteuta verkkokauppoja eikä maksutoimintoja. Palvelun ulkopuoliset työt, kuten painotuotteet tai erilliset
          kampanjat, sovitaan ja hinnoitellaan aina erikseen ennen työn aloittamista.
        </p>
      </>
    ),
  },
  {
    title: "Toteutus ja julkaisu",
    body: (
      <>
        <p>
          Projekti alkaa aloituspalaverilla, jossa kartoitetaan asiakkaan tavoitteet ja tarpeet. Yhtiö laatii aikataulun, joka on
          suuntaa antava. Tyypillinen toteutus kestää 1–3 viikkoa.
        </p>
        <p>
          Asiakas toimittaa yhtiölle sovitussa aikataulussa tarvittavat tiedot, kuten palvelu- ja hintatiedot, aukioloajat ja
          mahdolliset olemassa olevat logot ja aineistot. Asiakkaasta johtuvat viivästykset siirtävät aikataulua vastaavasti.
        </p>
        <p>
          Yhtiö esittelee sivuston asiakkaalle ennen julkaisua, ja sivustoa muokataan asiakkaan palautteen perusteella ilman
          rajattua määrää palautekierroksia. Sivusto julkaistaan vasta, kun asiakas on hyväksynyt sen sisällön. Jos asiakas ei vastaa
          30 päivän kuluessa sivuston esittelystä, osapuolet sopivat jatkosta erikseen.
        </p>
        <p>
          Yhtiö laatii asiakkaan sivustolle ehdotuksen sopimusehdoista, jos sivustolle tulee sellaiset. Asiakas tarkistaa ehdot,
          varmistaa niiden paikkansapitävyyden ja hyväksyy ne ennen julkaisua. Asiakas vastaa ehtojen sisällöstä.
          Tietosuojaselosteesta sovitaan kohdassa 15.
        </p>
      </>
    ),
  },
  {
    title: "Muutokset ja ylläpito",
    body: (
      <>
        <p>
          Yhtiö tekee kaikki sivuston muutokset asiakkaan puolesta. Asiakas voi pyytää muutoksia puhelimitse, tekstiviestillä tai
          sähköpostitse. Pienet muutokset, kuten aukioloaikojen, hintojen, tekstien ja kuvien päivitykset, tehdään viipymättä,
          pääsääntöisesti saman tai seuraavan arkipäivän aikana.
        </p>
        <p>
          Näissä ehdoissa arkipäivällä tarkoitetaan maanantaita–perjantaita klo 9–17. Arkipyhät, kuten juhlapyhät, juhannusaatto,
          jouluaatto ja itsenäisyyspäivä, eivät ole arkipäiviä. Arkipäivän klo 17 jälkeen tai muuna päivänä saapunut pyyntö katsotaan
          saapuneeksi seuraavana arkipäivänä.
        </p>
        <p>
          Maximum-paketissa asiakkaan muutospyynnöt käsitellään ensisijaisesti, ja pienet muutokset tehdään saman arkipäivän aikana,
          kun pyyntö on saapunut arkipäivänä viimeistään klo 12. Myöhemmin saapuneet pyynnöt tehdään seuraavan arkipäivän aikana.
        </p>
        <p>
          Muutokset tehdään ensin erilliseen esikatseluversioon, eikä julkaistu sivusto muutu ennen kuin muutos on tarkistettu.
          Pienet muutokset, kuten aukioloaikojen, hintojen, tekstien ja kuvien päivitykset, yhtiö tarkistaa itse ja julkaisee.
          Laajemmat muutokset, kuten uudet sivut tai ulkoasun muutokset, asiakas hyväksyy esikatselulinkin kautta ennen julkaisua.
          Asiakas voi halutessaan pyytää minkä tahansa muutoksen nähtäväkseen ennen julkaisua.
        </p>
        <p>
          Pienet muutokset julkaistaan asiakkaan pyynnöstä, ja pyyntö katsotaan hyväksynnäksi. Yhtiön omasta aloitteestaan
          ehdottamat sisällölliset muutokset, kuten konversio-optimointiin tai raportointiin perustuvat parannukset, julkaistaan vasta
          asiakkaan hyväksynnän jälkeen. Sisältöön vaikuttamattomat tekniset päivitykset, kuten tietoturva- ja ohjelmistopäivitykset,
          yhtiö tekee ilman erillistä hyväksyntää.
        </p>
        <p>
          Muutokset sisältyvät palvelun hintaan kohtuullisen käytön puitteissa. Laajemmat kokonaisuudet, kuten uudet sivukokonaisuudet,
          sivuston täydellinen uudistus tai paketin sisällön ylittävät ominaisuudet, sovitaan erikseen. Yhtiö kertoo aina etukäteen,
          jos pyydetty muutos ei sisälly asiakkaan pakettiin.
        </p>
        <p>
          Asiakkaalle ei anneta sivuston ylläpitotunnuksia. Tämä on osa palvelumallia, jossa yhtiö vastaa sivuston teknisestä
          toimivuudesta ja laadusta.
        </p>
      </>
    ),
  },
  {
    title: "Kuvaukset",
    body: (
      <>
        <p>
          Kuvaukset paikan päällä sisältyvät Peak- ja Maximum-pakettien hintaan kohtuullisen käytön puitteissa pääkaupunkiseudulla (Helsinki, Espoo,
          Vantaa ja Kauniainen). Kuvaus voidaan tehdä projektin alussa ja aina, kun asiakas haluaa päivittää sivuston kuva- tai
          videosisältöä. Kuvausten ajankohdasta sovitaan yhdessä.
          Base-paketti ei sisällä kuvauksia.
        </p>
        <p>Pääkaupunkiseudun ulkopuolella tehtävien kuvausten matka- ja muista kustannuksista sovitaan erikseen.</p>
        <p>
          Asiakas voi siirtää sovittua kuvausta maksutta, kun siitä ilmoitetaan viimeistään 24 tuntia ennen sovittua aikaa. Jos
          kuvausta ei voida toteuttaa asiakkaasta johtuvasta syystä ilman ennakkoilmoitusta, kuvauskerta katsotaan käytetyksi.
        </p>
        <p>
          Asiakas antaa yhtiölle luvan kuvata ja videoida asiakkaan liiketiloja, tuotteita, palveluja ja niiden toteutusta sekä asiakkaan
          henkilökuntaa sovitusti joko asiakkaan tiloissa tai muussa yhdessä sovitussa paikassa. Asiakas vastaa siitä, että kuvattaviin
          tiloihin on pääsy sovittuna aikana, ja ilmoittaa etukäteen, jos jotain tiloja, laitteita, asiakirjoja tai muuta
          luottamuksellista ei saa kuvata.
        </p>
        <p>
          Asiakas huolehtii siitä, että kuvattavissa tiloissa on turvallista työskennellä. Yhtiöllä on oikeus keskeyttää kuvaus, jos
          tiloissa on vaara kuvaajan terveydelle tai kalustolle. Uudesta ajasta sovitaan tällöin yhdessä.
        </p>
        <p>
          Yhtiöllä on oikeus muokata ja julkaista kuvaamiaan kuvia ja videoita asiakkaan sivustolla. Asiakas huolehtii siitä, että
          kuvissa esiintyvät henkilöt, kuten henkilökunta tai asiakkaat, ovat antaneet luvan kuvaamiseen ja kuvien julkaisemiseen.
          Yhtiö pyrkii välttämään tunnistettavia sivullisia kuvissa, ja kuva poistetaan pyynnöstä, jos siinä esiintyvä henkilö sitä
          vaatii.
        </p>
        <p>
          Yhtiöllä on oikeus käyttää kuvaamiaan kuvia ja videoita omassa markkinoinnissaan, kuten verkkosivuillaan ja sosiaalisessa
          mediassa, esimerkkeinä tekemästään työstä, ellei asiakkaan kanssa ole toisin sovittu. Tunnistettavia henkilöitä sisältäviä
          kuvia yhtiö käyttää omassa markkinoinnissaan vain henkilön luvalla.
        </p>
      </>
    ),
  },
  {
    title: "Hinnat, laskutus ja maksut",
    body: (
      <>
        <p>
          Palvelun hinta on kiinteä ja määräytyy valitun paketin mukaan. Erillistä aloitusmaksua ei ole. Hinnat ilmoitetaan ilman
          arvonlisäveroa, ja laskuun lisätään kulloinkin voimassa oleva arvonlisävero.
        </p>
        <p>
          Kuukausimaksu laskutetaan kuukausittain etukäteen. Vuosimaksu laskutetaan kerran vuodessa etukäteen, ja se on
          kuukausimaksua edullisempi. Ensimmäinen laskutusjakso alkaa sivuston julkaisupäivästä. Toteutusvaiheesta ennen julkaisua ei
          laskuteta erikseen.
        </p>
        <p>
          Laskun maksuehto on 14 päivää netto. Viivästyneestä maksusta peritään korkolain mukainen viivästyskorko ja
          kohtuulliset perintäkulut. Jos lasku on maksamatta yli 30 päivää eräpäivästä, yhtiöllä on oikeus keskeyttää palvelu,
          kunnes erääntyneet maksut on suoritettu. Keskeytyksestä ilmoitetaan asiakkaalle etukäteen.
        </p>
      </>
    ),
  },
  {
    title: "Sopimuskausi, paketin vaihtaminen ja irtisanominen",
    body: (
      <>
        <p>
          Sopimus on voimassa valitun laskutusjakson kerrallaan: vuosimaksussa vuoden ja kuukausimaksussa kuukauden kerrallaan
          sivuston julkaisupäivästä alkaen. Sopimus uusiutuu automaattisesti seuraavalle samanpituiselle jaksolle, ellei asiakas irtisano sitä.
        </p>
        <p>
          Asiakas voi vaihtaa laajempaan pakettiin milloin tahansa ilmoittamalla siitä kirjallisesti, esimerkiksi sähköpostitse.
          Uuden paketin sisältöjen käyttöönotto, kuten kuvaukset, uudet sivut, kieliversio tai brändi-ilme, vaatii suunnittelua ja
          toteutusta, ja yhtiö kertoo vaihdon yhteydessä arvion sen aikataulusta. Laajemman paketin hinta laskutetaan siitä alkaen,
          kun uuden paketin mukainen sivusto on julkaistu; siihen asti laskutetaan aiemman paketin hinnan mukaan. Vuosimaksussa
          laskutetaan pakettien hintaero kuluvan vuoden jäljellä olevalta ajalta, eikä sopimuskauden päättymispäivä muutu.
        </p>
        <p>
          Suppeampaan pakettiin vaihtaminen tulee voimaan seuraavan laskutusjakson alusta, kun siitä ilmoitetaan kirjallisesti ennen
          jakson alkua. Yhtiö muokkaa sivuston uuden paketin mukaiseksi, ja sivut tai toiminnot, jotka eivät sisälly suppeampaan
          pakettiin, poistetaan tai yhdistetään yhdessä sovitulla tavalla. Muokkaukseen voi kulua aikaa, ja siihen asti sivusto
          pysyy käytössä entisellään ilman lisämaksua. Yhtiön aiemmin kuvaamia kuvia ja videoita voidaan käyttää sivustolla edelleen.
        </p>
        <p>
          Paketin vaihtaminen ei katkaise asiakkuutta, joten se ei vaikuta kohdassa 8 tarkoitetun asiakkuuden keston laskemiseen.
        </p>
        <p>
          Asiakas voi irtisanoa sopimuksen milloin tahansa ilmoittamalla siitä kirjallisesti, esimerkiksi sähköpostitse, ennen
          seuraavan laskutusjakson alkua. Sopimus päättyy tällöin kuluvan jakson lopussa. Jo maksettua jaksoa ei hyvitetä.
        </p>
        <p>
          Yhtiöllä on oikeus purkaa sopimus päättymään välittömästi, jos asiakas olennaisesti rikkoo sopimusta eikä korjaa
          laiminlyöntiään kohtuullisessa ajassa kirjallisesta huomautuksesta huolimatta, jos sivustolle pyydetään lainvastaista
          sisältöä tai jos asiakas uhkaa yhtiön edustajan terveyttä tai turvallisuutta.
        </p>
        <p>
          Asiakkaalla on oikeus purkaa sopimus päättymään välittömästi, jos yhtiö olennaisesti rikkoo sopimusta, esimerkiksi ei
          korjaa sivuston olennaista virhettä, eikä korjaa laiminlyöntiään kohtuullisessa ajassa kirjallisesta huomautuksesta
          huolimatta. Tällöin yhtiö hyvittää jo maksetun laskutusjakson käyttämättä jääneen osuuden.
        </p>
      </>
    ),
  },
  {
    title: "Sopimuksen päättyminen",
    body: (
      <>
        <p>
          Verkkotunnus rekisteröidään asiakkaan nimiin, ja asiakas omistaa sen myös sopimuksen päätyttyä. Yhtiö avustaa
          verkkotunnuksen siirrossa asiakkaan valitsemalle palveluntarjoajalle.
        </p>
        <p>
          Sivusto sekä sen ulkoasu, rakenne ja tekninen toteutus ovat yhtiön tuottamia, ja ne säilyvät yhtiöllä myös sopimuksen
          päätyttyä. Sivusto poistetaan julkisesta käytöstä sopimuskauden päättyessä, eikä sivustoa, sen lähdekoodia tai tiedostoja
          luovuteta asiakkaalle.
        </p>
        <p>Asiakkaan toimittamat aineistot, kuten tekstit, kuvat ja logot, palautetaan asiakkaalle pyynnöstä maksutta.</p>
        <p>
          Jos asiakkuus on kestänyt yhtäjaksoisesti vähintään 12 kuukautta, asiakas saa sopimuksen päätyttyä pysyvän ja maksuttoman
          oikeuden käyttää yhtiön sopimuskauden aikana asiakkaalle kuvaamia kuvia ja videoita omassa liiketoiminnassaan ja
          markkinoinnissaan. Yhtiö toimittaa ne asiakkaalle pyynnöstä. Jos asiakkuus on kestänyt alle 12 kuukautta, käyttöoikeus
          päättyy sopimuksen mukana. Tekijänoikeus kuviin ja videoihin säilyy kummassakin tapauksessa yhtiöllä.
        </p>
        <p>
          Yhtiö säilyttää sivustosta varmuuskopion 30 päivän ajan sopimuksen päättymisestä. Jos asiakas jatkaa sopimusta tänä aikana,
          sivusto palautetaan käyttöön ilman uutta suunnittelua. Tämän jälkeen sivusto ja sen varmuuskopiot poistetaan.
        </p>
        <p>Sivustosta kerättyjen tietojen ja raporttien säilyttämisestä sopimuksen päätyttyä sovitaan kohdassa 12.</p>
      </>
    ),
  },
  {
    title: "Asiakkaan vastuut",
    body: (
      <>
        <p>Asiakas vastaa siitä, että:</p>
        <ul>
          <li>yhtiölle annetut tiedot palveluista, hinnoista ja yrityksestä ovat oikeita ja ajantasaisia</li>
          <li>asiakkaan toimittamien tai asiakkaan nykyisiltä sivuilta käytettävien tekstien, kuvien, logojen ja muiden aineistojen käyttöoikeudet ovat kunnossa</li>
          <li>sivuston sisältö ja asiakkaan liiketoiminta ovat lain ja hyvän tavan mukaisia</li>
          <li>asiakkaan oma henkilötietojen käsittely on lainmukaista ja sivuston tietosuojaseloste vastaa sitä (kohta 15)</li>
          <li>asiakkaalla on nimetty yhteyshenkilö, joka voi hyväksyä sivuston ja vastata yhtiön kysymyksiin</li>
        </ul>
      </>
    ),
  },
  {
    title: "Tekijänoikeudet ja käyttöoikeudet",
    body: (
      <>
        <p>
          Asiakkaan toimittamien aineistojen oikeudet säilyvät asiakkaalla. Yhtiön tuottamien suunnitelmien, koodin, kuvien ja videoiden
          tekijänoikeudet säilyvät yhtiöllä. Asiakas saa sopimuksen voimassaoloaikana käyttöoikeuden yhtiön tuottamiin kuviin ja
          videoihin sivustollaan ja muussa omassa markkinoinnissaan, kuten sosiaalisessa mediassa. Käyttöoikeudesta sopimuksen päätyttyä
          sovitaan kohdassa 8.
        </p>
        <p>
          Asiakas antaa yhtiölle sopimuksen voimassaoloaikana oikeuden käyttää, muokata ja julkaista asiakkaan sivustolla asiakkaan
          toimittamia sekä asiakkaan nykyisillä verkkosivuilla tai muissa kanavissa olevia tekstejä, kuvia, videoita, logoja ja muita
          aineistoja. Yhtiö voi muun muassa rajata, käsitellä ja optimoida kuvia sekä muokata ja lyhentää tekstejä. Asiakas vastaa
          siitä, että sillä on oikeus näiden aineistojen käyttöön ja että aineistoissa esiintyvät henkilöt ovat antaneet luvan niiden
          julkaisemiseen.
        </p>
        <p>
          Yhtiöllä on oikeus esitellä toteuttamaansa sivustoa referenssinä omassa markkinoinnissaan, ellei asiakkaan kanssa ole toisin
          sovittu.
        </p>
      </>
    ),
  },
  {
    title: "Kolmannen osapuolen palvelut",
    body: (
      <p>
        Sivustolla voidaan käyttää kolmannen osapuolen palveluja, kuten ajanvaraus- ja arvostelupalveluja sekä kävijätietojen analytiikkaa (kohta 12).
        Näihin palveluihin sovelletaan myös niiden tarjoajien omia ehtoja. Yhtiö ottaa sovitut palvelut käyttöön ja huolehtii niiden
        toimivuudesta sivustolla, mutta ei vastaa kolmansien osapuolten palveluiden katkoksista, muutoksista tai hinnoittelun
        muutoksista. Jos jokin palvelu lakkaa tai muuttuu olennaisesti, yhtiö ehdottaa asiakkaalle korvaavaa ratkaisua.
      </p>
    ),
  },
  {
    title: "Sivuston tiedot ja raportointi",
    body: (
      <>
        <p>
          Yhtiöllä on sopimuksen voimassaoloaikana oikeus kerätä, nähdä ja käsitellä asiakkaan sivustoa koskevia tietoja palvelun
          toteuttamista, ylläpitoa, raportointia ja sivuston kehittämistä varten. Tietoja kerätään kaikissa paketeissa. Raportit
          sisältyvät Peak- ja Maximum-paketteihin.
        </p>
        <p>Näitä tietoja ovat:</p>
        <ul>
          <li>kävijätiedot: käyntien ja sivulatausten määrät, katsotut sivut sekä kävijöiden lähteet, maat ja laitteet</li>
          <li>
            yhteydenotot: puhelinnumeron, sähköpostiosoitteen sekä yhteydenotto- ja ajanvarauspainikkeiden painallukset ja
            lomakkeiden aloitusten, lähetysten ja perille menneiden viestien määrät
          </li>
          <li>näkyvyys: hakusanat, sijainnit, näyttökerrat ja klikkaukset hakukoneissa sekä näkyvyys tekoälyhauissa</li>
          <li>tekniset tiedot: sivuston nopeus, käytettävyys, virheet, lokitiedot ja hakukoneiden ilmoitukset</li>
          <li>julkiset tiedot: asiakkaan Google-yritysprofiilin tiedot sekä arvostelujen määrä ja keskiarvo</li>
        </ul>
        <p>
          Asiakas antaa yhtiölle tähän tarvittavat käyttöoikeudet, kuten pääsyn Google Search Consoleen ja Bing Webmaster Toolsiin,
          tai luvan ottaa ne käyttöön asiakkaan sivustolle. Jos käyttöoikeus puuttuu, kyseiset tiedot jäävät pois raportista.
        </p>
        <p>
          Kävijätiedot kerätään ensisijaisesti ilman evästeitä ja koostettuina lukuina, joista yksittäistä kävijää ei tunnisteta. Jos
          sivustolla käytetään palvelua, joka vaatii kävijän suostumuksen, se otetaan käyttöön vasta, kun suostumus pyydetään.
          Henkilötietojen käsittelystä sovitaan kohdassa 15.
        </p>
        <p>
          Tiedot ovat luottamuksellisia. Niitä ei luovuteta ulkopuolisille muille kuin palvelun tuottamiseen käytettäville
          palveluntarjoajille, kuten hosting-, analytiikka- ja sähköpostipalveluille sekä sivuston rakentamisessa,
          ylläpidossa ja raporttien laatimisessa käytettäville tekoälytyökaluille, kuten Anthropicin Claudelle. Yhtiö käyttää asiakkaan lukuja omassa markkinoinnissaan vain asiakkaan luvalla.
        </p>
        <p>
          Luvut perustuvat kolmansien osapuolten mittauksiin ja ovat suuntaa antavia. Yhtiö ei takaa tiettyä kävijämäärää, sijaintia
          hakutuloksissa, näkyvyyttä tekoälyhauissa tai yhteydenottojen määrää.
        </p>
        <p>
          Tietojen kerääminen päättyy, kun sopimus päättyy. Asiakas saa pitää saamansa raportit ja voi pyytää ne PDF-tiedostoina 30
          päivän kuluessa sopimuksen päättymisestä. Tämän jälkeen yhtiö sulkee asiakkaan raporttisivun ja poistaa sivuston
          kävijätiedot hallinnoimistaan palveluista. Palveluntarjoajien omat varmuuskopiot poistuvat niiden omien säilytysaikojen
          mukaisesti. Yhtiö säilyttää laatimansa raportit enintään 12 kuukautta sopimuksen päättymisestä mahdollisten kysymysten
          varalta. Yhtiö luopuu asiakkaan palveluihin saamistaan käyttöoikeuksista. Jos yhtiö on avannut seurannan asiakkaan
          sivustolle omalla tilillään, asiakas saa siihen pyynnöstä omistajan oikeudet, jos palvelu sallii sen.
        </p>
      </>
    ),
  },
  {
    title: "Palvelun saatavuus ja virheet",
    body: (
      <>
        <p>
          Yhtiö tekee muutokset ensin erilliseen esikatseluversioon, ja ne julkaistaan oikealle sivustolle vasta tarkistuksen
          jälkeen, joten päivitykset eivät katkaise sivuston toimintaa. Sivuston saatavuus riippuu kuitenkin myös palveluntarjoajista,
          kuten palvelin-, nimipalvelu- ja verkkotunnuspalveluista. Yhtiö ei vastaa niiden häiriöistä eikä takaa keskeytyksetöntä
          toimintaa, mutta seuraa sivuston toimintaa ja korjaa yhtiöstä johtuvat virheet viipymättä.
        </p>
        <p>
          Jos sivustossa on yhtiöstä johtuva virhe, asiakkaan tulee ilmoittaa siitä yhtiölle kirjallisesti viimeistään 14 päivän
          kuluessa virheen havaitsemisesta. Yhtiö korjaa virheen maksutta. Palvelu ei ole virheellinen, jos poikkeama johtuu asiakkaan antamista
          tiedoista tai ohjeista.
        </p>
      </>
    ),
  },
  {
    title: "Vastuunrajoitus",
    body: (
      <p>
        Yhtiö vastaa vain välittömistä vahingoista, jotka ovat aiheutuneet yhtiön tuottamuksesta. Yhtiö ei vastaa välillisistä
        vahingoista, kuten saamatta jääneestä tulosta tai liikevaihdon menetyksestä. Yhtiön vastuu on kaikissa tapauksissa rajattu
        enintään kolmen (3) kuukauden palvelumaksuja vastaavaan määrään. Vastuunrajoitus ei koske vahinkoa, joka on aiheutettu
        tahallisesti tai törkeällä huolimattomuudella.
      </p>
    ),
  },
  {
    title: "Luottamuksellisuus ja tietosuoja",
    body: (
      <>
        <p>
          Osapuolet sitoutuvat pitämään luottamuksellisina toistensa liikesalaisuudet ja muut luottamukselliset tiedot. Yhtiö käsittelee
          henkilötietoja tietosuojalainsäädännön mukaisesti. Lisätietoja yhtiön omasta käsittelystä on{" "}
          <Link href="/tietosuoja">tietosuojaselosteessa</Link>.
        </p>
        <p>
          Asiakas on sivustonsa kautta kerättävien henkilötietojen rekisterinpitäjä, ja yhtiö käsittelee niitä asiakkaan lukuun
          esimerkiksi silloin, kun sivuston lomakkeella lähetetty viesti välitetään asiakkaalle. Käsittelystä sovitaan
          henkilötietojen käsittelysopimuksessa, jonka osapuolet hyväksyvät tilausvahvistuksen yhteydessä ja joka on osa
          sopimusta. Jos se on ristiriidassa näiden ehtojen tai tilausvahvistuksen kanssa, henkilötietojen käsittelyyn sovelletaan
          käsittelysopimusta.
        </p>
        <p>
          Yhtiö laatii asiakkaan sivustolle tietosuojaselosteen luonnoksen, joka kuvaa sivuston lomakkeet, kävijätietojen
          analytiikan ja muut sivustolla käytettävät palvelut. Asiakas täydentää siihen muun henkilötietojen käsittelynsä, tarkistaa
          selosteen ja hyväksyy sen ennen sivuston julkaisua. Yhtiö ehdottaa selosteeseen päivitystä, kun sen tekemä muutos
          sivustolla vaikuttaa henkilötietojen käsittelyyn. Asiakas vastaa rekisterinpitäjänä selosteen sisällöstä ja ilmoittaa
          yhtiölle, jos sen oma käsittely muuttuu. Evästeilmoitus sisältyy Peak- ja Maximum-paketteihin.
        </p>
      </>
    ),
  },
  {
    title: "Ylivoimainen este",
    body: (
      <p>
        Osapuoli ei ole vastuussa viivästyksestä tai vahingosta, joka johtuu sen vaikutusmahdollisuuksien ulkopuolella olevasta
        esteestä, jota se ei ole voinut kohtuudella ottaa huomioon sopimusta tehtäessä. Tällaisia ovat esimerkiksi laajat
        tietoliikenne- tai sähkökatkot, palveluntarjoajien vakavat häiriöt, luonnonilmiöt ja viranomaisten toimet. Esteestä on
        ilmoitettava toiselle osapuolelle viipymättä.
      </p>
    ),
  },
  {
    title: "Ehtojen ja hintojen muuttaminen",
    body: (
      <p>
        Yhtiöllä on oikeus muuttaa näitä ehtoja ja palvelun hintoja. Muutoksista ilmoitetaan asiakkaalle kirjallisesti vähintään 30
        päivää ennen niiden voimaantuloa. Jos asiakas ei hyväksy muutosta, hänellä on oikeus irtisanoa sopimus päättymään ennen
        muutoksen voimaantuloa. Hinnanmuutokset tulevat voimaan aikaisintaan seuraavan laskutusjakson alusta.
      </p>
    ),
  },
  {
    title: "Sovellettava laki ja erimielisyydet",
    body: (
      <p>
        Sopimukseen sovelletaan Suomen lakia. Osapuolet pyrkivät ratkaisemaan erimielisyydet ensisijaisesti neuvottelemalla. Jos
        sopuun ei päästä, riidat ratkaistaan Helsingin käräjäoikeudessa.
      </p>
    ),
  },
];

export default function Page() {
  return (
    <>
      <PageHero
        index="01"
        label="Sopimusehdot"
        title="Yleiset sopimusehdot."
        intro="Selkeät pelisäännöt kumppanuudellemme: tilaus, palvelun sisältö, laskutus, sopimuskausi ja irtisanominen."
        meta={[["Voimassa", `${updated} alkaen`]]}
      />
      <LegalDocument
        blocks={blocks}
        label="Sopimusehtojen sisältö"
        intro={
          <p>
            Näitä yleisiä sopimusehtoja sovelletaan Northglass Digitalin (Y-tunnus {site.contact.businessId}, jäljempänä ”yhtiö”) ja sen
            asiakkaiden (jäljempänä ”asiakas”) välisiin sopimuksiin. Palvelu on tarkoitettu yrityksille ja muille
            elinkeinonharjoittajille. Jos tilausvahvistuksessa on sovittu näistä ehdoista poikkeavasti, sovelletaan
            tilausvahvistuksen ehtoja.
          </p>
        }
      />
    </>
  );
}
