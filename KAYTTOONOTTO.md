# Northglass Digital – käyttöönotto ja täydennettävät asiat

Tämä tiedosto kertoo, mitä sivustolla on vielä paikkamerkkinä, miten yhteydenottolomake
otetaan käyttöön ja miten oma domain kytketään Verceliin.

Tuotanto: https://toimisto-nettisivut.vercel.app (päivittyy automaattisesti, kun `main`-haaraan
pusketaan muutoksia).

---

## 1. Täydennettävät paikkamerkit

Merkinnät `[TÄYDENNÄ: …]` ovat puuttuvaa tietoa. Merkinnät `[ESIMERKKI]` ovat keksittyä
esimerkkisisältöä, jota **ei saa esittää todellisena** ennen kuin se vaihdetaan oikeaan.
Kaikki löytyvät haulla `TÄYDENNÄ` tai `ESIMERKKI`.

### Meistä-sivu
| Mitä | Missä |
|---|---|
| Perustamisvuosi ja tausta (tarinan ensimmäinen kappale) | `app/meista/page.tsx` |
| Tiimin jäsenten nimet, roolit ja 1–2 lauseen esittelyt | `lib/team.ts` |
| Tiimikuvat (oikeat valokuvat, ei tekoälyllä tehtyjä) → `public/media/tiimi/`, polku kenttään `image` | `lib/team.ts` |

### Asiakaskertomukset-sivu ja etusivu
| Mitä | Missä |
|---|---|
| Asiakaskertomukset: lainaus, nimi, rooli, yritys (vain luvan kanssa) | `lib/testimonials.ts` |
| Asiakaslogot (SVG, luvan kanssa) – nyt "[ESIMERKKI] Asiakas 1–8" | `app/asiakaskertomukset/page.tsx` |
| Projektit: 7 kuvitteellista konseptia ("Konsepti"-merkintä). Vaihda oikeisiin referensseihin, kun niitä on. Kuvat 3 kokoa: `.webp` (2048 px), `-tex.webp` (1344 px), `-sm.webp` (672 px) | `lib/projects.ts`, `public/media/projektit/` |

### Palvelut-sivu
| Mitä | Missä |
|---|---|
| Pakettien sisällöt (hinnat ovat oikeat, sisältölistat luonnoksia) | `lib/site.ts` → `packages` |
| Mitä sivuille tapahtuu sopimuksen päättyessä (UKK) | `lib/content.ts` → UKK |
| Pakettien lopulliset sisällöt | `lib/site.ts` → `packages` |
| Usein kysytyt kysymykset – tarkista vastaukset | `lib/content.ts` → `faqs` |
| Työprosessin kestot (1 vko / 1–3 vko / 2–4 vko) | `lib/content.ts` → `processSteps` |

### Yhteystiedot ja juridiikka
| Mitä | Missä |
|---|---|
| Yleiset sopimusehdot: luonnos. Täydennä ensimmäisen laskutusjakson alku ja mitä sivustolle tapahtuu sopimuksen päättyessä. Tarkista ehdot mieluiten juristin kanssa. | `app/sopimusehdot/page.tsx` |
| Tietosuojaseloste: postiosoite, yhteyshenkilö ja säilytysaika. Tarkista myös palveluntarjoajat (esim. jos vaihdat Resendin Formspreehen tai otat analytiikan käyttöön). | `app/tietosuoja/page.tsx` |
| Sähköpostiosoite: nyt `cardetailing.helsinki1@gmail.com`. Suositus: oma osoite domainista (esim. `hei@northglass.fi`) | `lib/site.ts` → `contact` |

### Tarkista, että lupaukset pitävät
Etusivun luvut ovat lupauksia, eivät mitattuja tuloksia: "90+ Lighthouse", "24 h vastausaika",
"0 valmispohjaa". Muuta niitä tiedostossa `app/page.tsx`, jos ne eivät pidä paikkaansa.

---

## 2. Yhteydenottolomake

Lomake toimii jo (validointi, virheilmoitukset), mutta **viestit eivät lähde ennen kuin
lähetyspalvelu on asetettu**. Siihen asti käyttäjälle tarjotaan valmiiksi täytettyä
sähköpostilinkkiä.

Valitse **toinen** vaihtoehdoista ja lisää muuttujat Verceliin:
Vercel → projekti *toimisto-nettisivut* → Settings → Environment Variables → Production.

**A) Formspree** (helpoin, ilmainen taso)
1. Luo lomake osoitteessa formspree.io ja kopioi sen osoite (`https://formspree.io/f/xxxx`).
2. Lisää `CONTACT_FORM_ENDPOINT` = tuo osoite.

**B) Resend** (valittu – viesti suoraan omaan postilaatikkoon)
1. Luo tili osoitteessa resend.com.
2. Resend → API Keys → Create API Key (oikeus: *Sending access*). Kopioi avain talteen,
   se näytetään vain kerran.
3. Lisää Verceliin (Production):
   - `RESEND_API_KEY` = avain (merkitse *Sensitive*)
   - `CONTACT_TO_EMAIL` = osoite, johon viestit tulevat
4. **Testitilan rajoitus:** ennen kuin oma domain on vahvistettu Resendissä, viestejä voi
   lähettää vain siihen osoitteeseen, jolla Resend-tili luotiin. Laita siis
   `CONTACT_TO_EMAIL`-arvoksi sama sähköposti kuin Resend-tilissä.
5. Kun oma domain on käytössä: Resend → Domains → Add Domain, lisää Resendin näyttämät
   DNS-tietueet (SPF, DKIM) domainin hallintaan ja odota vahvistusta. Lisää sitten
   `CONTACT_FROM_EMAIL` = esim. `Northglass Digital <lomake@northglass.fi>`.
   Ilman sitä lähettäjänä on Resendin testiosoite `onboarding@resend.dev`.

Viestin "Vastaa"-painike vastaa suoraan lomakkeen täyttäjälle (reply-to).

Tallenna ja tee uusi julkaisu (Deployments → … → Redeploy), jotta muuttujat tulevat voimaan.

> Älä koskaan kirjoita avaimia koodiin tai commitoi `.env*`-tiedostoja. Muuttujien nimet
> ovat tiedostossa `.env.example`. Paikallisesti arvot laitetaan tiedostoon `.env.local`.

---

## 3. Oman domainin kytkeminen (esim. northglass.fi)

1. **Hanki domain.** `.fi`-domainit myyvät suomalaiset välittäjät (esim. Louhi, Zoner,
   Domainkeskus). Muut päätteet (`.com`, `.digital`) voi ostaa myös suoraan Vercelistä.
2. **Lisää domain Verceliin:** projekti → Settings → Domains → Add. Lisää sekä
   `northglass.fi` että `www.northglass.fi` ja valitse, kumpi on pääosoite (toinen ohjautuu siihen).
3. **Aseta DNS-tietueet välittäjän hallintapaneelissa** täsmälleen niin kuin Vercel näyttää
   Domains-sivulla. Tyypillisesti:
   - juuridomain `northglass.fi`: **A**-tietue → Vercelin antama IP-osoite
   - `www`: **CNAME**-tietue → Vercelin antama osoite (päättyy `vercel-dns.com`)

   Vaihtoehtoisesti nimipalvelimet voi vaihtaa Vercelin omiin.
4. Odota, että Vercel näyttää domainin tilaksi *Valid Configuration* (yleensä minuutteja,
   joskus muutama tunti). HTTPS-varmenne tulee automaattisesti.
5. **Päivitä osoite sivustolle:** lisää Verceliin ympäristömuuttuja
   `NEXT_PUBLIC_SITE_URL` = `https://northglass.fi` ja tee uusi julkaisu. Tämä päivittää
   sivukartan, kanonisen osoitteen, jakokuvat ja rakenteisen datan.
6. Lisää sivusto Google Search Consoleen ja lähetä sivukartta `https://northglass.fi/sitemap.xml`.

---

## 4. Vercel-paketti: Hobby → Pro

Vercelin ilmainen **Hobby**-paketti on tarkoitettu vain henkilökohtaiseen,
**ei-kaupalliseen** käyttöön. Yrityksen sivusto on kaupallista käyttöä, joten ennen kuin
sivusto otetaan oikeaan käyttöön, projekti on siirrettävä **Pro**-pakettiin
(Vercel → Settings → Billing; tarkista ajantasainen hinta Vercelin hinnastosta).

---

## 5. Kehitys

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build    # tuotantobuild
```

Rakenne lyhyesti:
- `lib/site.ts` – yrityksen tiedot, navigaatio, palvelut ja paketit
- `lib/` – projektit, kertomukset, tiimi, prosessi ja UKK
- `components/sections/` – sivujen osiot, `components/three/` – 3D-elementit
- `app/` – sivut, metatiedot, jakokuvat (`opengraph-image.tsx`), sivukartta ja lomakkeen API
- `app/globals.css` – värit, fontit ja muut design-tokenit
