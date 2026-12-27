"use client";

import { useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/lib/site";
import { prefersReducedMotion } from "@/lib/motion";
import DepthField from "@/components/depth/DepthField";
import CrystalJourney from "@/components/depth/CrystalJourney";
import MagneticButton from "@/components/ui/MagneticButton";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Lomake tallentaa lähettäjän nimen ja sähköpostin istuntoon, jotta kiitossivu voi puhutella häntä. */
export const CONTACT_SESSION_KEY = "ng-yhteydenotto";

const steps = [
  {
    when: "Nyt",
    title: "Viestisi on perillä",
    text: "Viesti tuli suoraan meille, ja luemme sen itse. Sinun ei tarvitse tehdä mitään ennen kuin olemme yhteydessä.",
  },
  {
    when: "Yhden arkipäivän sisällä",
    title: "Otamme yhteyttä",
    text: "Soitamme tai vastaamme sähköpostilla. Kysymme pari tarkentavaa kysymystä ja sovimme kartoituksen ajan, kun se sinulle sopii.",
  },
  {
    when: "1–2 päivää",
    title: "Kartoitus",
    text: "Tapaamme paikan päällä tai etänä. Käymme läpi yrityksesi, asiakkaasi ja tavoitteesi. Kysymme oikeat kysymykset, joten valmistelua ei tarvita.",
  },
  {
    when: "Kartoituksen jälkeen",
    title: "Ehdotus ja hinta",
    text: "Saat ehdotuksen sopivasta paketista, kiinteästä hinnasta ja aikataulusta. Päätät vasta tämän jälkeen, eikä yhteydenotto sido sinua mihinkään.",
  },
  {
    when: "1–3 viikkoa",
    title: "Suunnittelu, toteutus ja julkaisu",
    text: "Suunnittelemme, kirjoitamme ja rakennamme sivusi. Muokkaamme niitä, kunnes olet tyytyväinen, ja julkaisemme vasta hyväksyntäsi jälkeen. Laskutus alkaa vasta julkaisusta.",
  },
];

const read = () => {
  try {
    return sessionStorage.getItem(CONTACT_SESSION_KEY) ?? "";
  } catch {
    return "";
  }
};

/** Kiitossivu: vahvistus, seuraavat askeleet aikajanana ja tekemistä odotellessa. */
export default function ThankYou() {
  const raw = useSyncExternalStore(() => () => {}, read, () => "");
  let firstName = "";
  let email = "";
  try {
    const d = raw ? (JSON.parse(raw) as { name?: string; email?: string }) : {};
    firstName = d.name?.trim().split(/\s+/)[0] ?? "";
    email = d.email ?? "";
  } catch {}

  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      const path = root.current?.querySelector<SVGPathElement>("[data-check]");
      const tl = gsap.timeline({ delay: 0.15 });
      tl.from(q("[data-ring]"), { scale: 0.6, opacity: 0, duration: 0.9, ease: "expo.out" });
      if (path) {
        const len = path.getTotalLength();
        tl.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" }, 0.35);
      }
      tl.from(q("[data-hero]"), { yPercent: 40, opacity: 0, filter: "blur(8px)", duration: 1, ease: "expo.out", stagger: 0.1, clearProps: "all" }, 0.3);

      // Aikajanan viiva piirtyy vierityksen mukana, vaiheet nousevat yksi kerrallaan
      gsap.fromTo(
        q("[data-line]"),
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: q("[data-steps]")[0], start: "top 70%", end: "bottom 60%", scrub: 0.6 } },
      );
      q("[data-step]").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 40,
          filter: "blur(6px)",
          duration: 0.9,
          ease: "expo.out",
          clearProps: "all",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
        gsap.fromTo(
          el.querySelector("[data-dot]"),
          { backgroundColor: "rgba(255,255,255,0)" },
          { backgroundColor: "#f4f4f2", duration: 0.4, scrollTrigger: { trigger: el, start: "top 60%", toggleActions: "play none none reverse" } },
        );
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <section aria-labelledby="kiitos-otsikko" className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-[20vw] -top-[30vw] h-[70vw] w-[70vw] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.08),transparent_60%)]"
        />
        <div aria-hidden className="hero-lines pointer-events-none absolute inset-0 opacity-40" />
        <div className="container-x relative pb-20 pt-[calc(var(--nav-h)+5rem)] md:pb-28 md:pt-[calc(var(--nav-h)+7rem)]">
          <div data-ring className="grid h-20 w-20 place-items-center rounded-full border border-line-strong bg-ink-2 md:h-24 md:w-24">
            <svg viewBox="0 0 24 24" className="h-9 w-9 md:h-11 md:w-11" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
              <path data-check d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p data-hero className="label mt-10">Viesti lähetetty</p>
          <h1 id="kiitos-otsikko" data-hero className="display mt-5 max-w-4xl text-[clamp(3rem,7.5vw,7rem)]">
            Kiitos{firstName ? `, ${firstName}` : ""}!
            <br />
            <span className="text-muted">Viestisi on perillä.</span>
          </h1>
          <p data-hero className="mt-8 max-w-xl text-lg leading-relaxed text-muted md:text-xl">
            Palaamme asiaan yhden arkipäivän sisällä{email ? <> osoitteeseen <span className="whitespace-nowrap text-fg [overflow-wrap:anywhere] max-sm:whitespace-normal">{email}</span></> : null} tai
            puhelimitse. Alta näet, miten projektisi etenee seuraavaksi.
          </p>
        </div>
      </section>

      <DepthField extras density={2.4}>
      <CrystalJourney>
      <section aria-labelledby="askeleet-otsikko" className="section-y border-t border-line">
        <div className="container-x grid gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="label">
              <span className="text-fg">01</span> <span aria-hidden className="mx-2 inline-block h-px w-8 bg-line-strong align-middle" /> Seuraavat askeleet
            </p>
            <h2 id="askeleet-otsikko" className="display mt-6 text-[clamp(2.4rem,4.5vw,4.2rem)]">
              Näin tästä jatketaan.
            </h2>
            <p className="mt-6 max-w-sm leading-relaxed text-muted">
              Hoidamme jokaisen vaiheen puolestasi. Sinulta tarvitaan vain kartoitukseen osallistuminen, palautteesi ja lopuksi hyväksyntä.
            </p>
          </div>

          <ol data-steps className="relative">
            <span aria-hidden className="absolute bottom-6 left-[0.6875rem] top-3 w-px bg-line" />
            <span aria-hidden data-line className="absolute bottom-6 left-[0.6875rem] top-3 w-px origin-top bg-fg" />
            {steps.map((s, i) => (
              <li key={s.title} data-step className="relative grid grid-cols-[1.5rem_minmax(0,1fr)] gap-6 pb-14 last:pb-0 md:gap-10">
                <span
                  aria-hidden
                  data-dot
                  className={`relative z-10 mt-2 h-[1.375rem] w-[1.375rem] rounded-full border border-fg ${i === 0 ? "bg-fg" : "bg-ink"}`}
                />
                <div>
                  <p className="font-mono text-[0.75rem] uppercase tracking-[0.16em] text-dim">
                    <span className="text-fg">{String(i + 1).padStart(2, "0")}</span> <span aria-hidden>·</span> {s.when}
                  </p>
                  <h3 className="mt-3 font-serif text-[clamp(1.8rem,3vw,2.6rem)] leading-tight">{s.title}</h3>
                  <p className="mt-4 max-w-xl leading-relaxed text-muted md:text-lg">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="odotellessa-otsikko" className="section-y border-t border-line">
        <div className="container-x">
          <p className="label">
            <span className="text-fg">02</span> <span aria-hidden className="mx-2 inline-block h-px w-8 bg-line-strong align-middle" /> Odotellessa
          </p>
          <h2 id="odotellessa-otsikko" className="display mt-6 text-[clamp(2.4rem,4.5vw,4.2rem)]">
            Valmistaudu halutessasi.
          </h2>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              { href: "/tietopankki/verkkosivujen-hinta", label: "Tietopankki", title: "Mistä verkkosivujen hinta koostuu?", text: "Selkokielinen opas hinnoista ennen kartoitusta." },
              { href: "/palvelut#paketit", label: "Palvelut", title: "Vertaile paketteja", text: "Base, Peak ja Maximum rinnakkain. Valinta tehdään yhdessä." },
              { href: site.contact.phoneHref, label: "Kiireellinen asia", title: site.contact.phone, text: "Soita suoraan, jos asia ei voi odottaa." },
            ].map((c) => {
              const Tag = c.href.startsWith("tel:") ? "a" : Link;
              return (
              <Tag
                key={c.title}
                href={c.href}
                data-depth
                className="card-lift card-lift-sm group flex flex-col rounded-[1.5rem] border border-line-strong bg-ink-2 p-7 md:p-8"
              >
                <p className="label">{c.label}</p>
                <p className="mt-6 font-serif text-[1.7rem] leading-tight">{c.title}</p>
                <p className="mt-3 text-muted">{c.text}</p>
                <span className="mt-8 text-sm">
                  Avaa <span aria-hidden className="inline-block transition-transform duration-500 group-hover:translate-x-1">→</span>
                </span>
              </Tag>
              );
            })}
          </div>
          <div className="mt-14">
            <MagneticButton href="/" variant="outline">
              Takaisin etusivulle
            </MagneticButton>
          </div>
        </div>
      </section>
      </CrystalJourney>
      </DepthField>
    </div>
  );
}
