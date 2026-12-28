"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Service } from "@/lib/site";
import { useDeviceTier, useIdleMount } from "@/hooks/useDeviceTier";
import SectionHeader from "@/components/ui/SectionHeader";
import { prefersReducedMotion } from "@/lib/motion";
import { loadGate } from "@/lib/loadGate";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const IconCanvas = dynamic(() => import("@/components/three/IconCanvas"), { ssr: false });

type Props = {
  services: Service[];
  index?: string;
  title?: string;
  text?: string;
  /** Näytä "Mitä saat" -lista (Palvelut-sivu) */
  detailed?: boolean;
  link?: { href: string; label: string };
  headingAs?: "h1" | "h2";
  /** Lisäluokat osiolle (esim. pienempi yläväli tunnelin jälkeen) */
  className?: string;
  /** Etusivu: osio nousee tunnelin päälle himmeänä logon häipyessä ja kirkastuu täyteen, kun logo on poissa */
  emerge?: boolean;
  /** Kortit ovat tiiviitä myös tietokoneella ja avautuvat plus-painikkeesta (Palvelut-sivu) */
  collapseDesktop?: boolean;
};

function ServiceCard({
  service,
  i,
  detailed,
  show3d,
  tier,
  still,
  all,
  onReady,
}: {
  service: Service;
  i: number;
  detailed?: boolean;
  show3d: boolean;
  tier: "low" | "high";
  still: boolean;
  all: boolean;
  onReady: () => void;
}) {
  const hovered = useRef(false);
  // Puhelimella kortti on aluksi tiivis: vain numero, otsikko ja pieni symboli
  const [open, setOpen] = useState(false);
  const collapsed = !open;
  const body = useRef<HTMLDivElement>(null);
  const opening = useRef(false);
  const bodyId = `${service.slug}-sisalto`;

  useEffect(() => {
    if (!opening.current || !body.current) return;
    opening.current = false;
    if (prefersReducedMotion()) return;
    gsap.fromTo(body.current, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: 0.7, ease: "expo.out", clearProps: "height,opacity" });
  }, [open]);

  // Syvälinkki (esim. /palvelut#verkkosivut) avaa kortin valmiiksi
  useEffect(() => {
    if (location.hash === `#${service.slug}`) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- osoitteen ankkuri luetaan vain selaimessa
      setOpen(true);
    }
  }, [service.slug]);

  const toggle = () => {
    if (!open) {
      opening.current = true;
      setOpen(true);
      return;
    }
    const el = body.current;
    if (!el || prefersReducedMotion()) return setOpen(false);
    gsap.to(el, { height: 0, opacity: 0, duration: 0.45, ease: "power3.inOut", onComplete: () => { gsap.set(el, { clearProps: "height,opacity" }); setOpen(false); } });
  };

  return (
    <article
      id={service.slug}
      data-card
      data-box
      // Symbolin hajoamisefekti vain hiirellä: puhelimella napautus ei jätä sitä päälle
      onPointerEnter={(e) => { if (e.pointerType === "mouse") hovered.current = true; }}
      onPointerLeave={() => (hovered.current = false)}
      onFocus={(e) => {
        // Avaa/sulje-painike ei käynnistä symbolin hover-efektiä
        if (!(e.target as HTMLElement).closest("[data-toggle]")) hovered.current = true;
      }}
      onBlur={() => (hovered.current = false)}
      // Tiiviin kortin voi avata klikkaamalla mitä tahansa kohtaa (painike hoitaa näppäimistön)
      onClick={(e) => {
        if (all && collapsed && !(e.target as HTMLElement).closest("[data-toggle]")) toggle();
      }}
      className={`card-lift group grid scroll-mt-28 content-start overflow-hidden rounded-[1.75rem] border border-line bg-ink-2 hover:border-line-strong hover:bg-ink-3 ${
        all
          ? collapsed
            ? "cursor-pointer grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 px-5 py-4 md:h-[19.5rem] md:items-start md:gap-x-6 md:py-8 md:pl-9 md:pr-7"
            : "grid-cols-[minmax(0,1fr)_auto] p-7 md:p-9"
          : `md:grid-cols-[minmax(0,1fr)_auto] md:grid-rows-[auto_auto_1fr] md:gap-x-0 md:p-9 ${
              collapsed ? "max-md:grid-cols-[minmax(0,1fr)_auto_auto] max-md:items-center max-md:gap-x-3 max-md:px-5 max-md:py-4" : "grid-cols-[minmax(0,1fr)_auto] p-7"
            }`
      }`}
    >
      {/* Kiilto reunalla hoverissa */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px rounded-[1.75rem] opacity-0 transition-opacity duration-700 group-hover:opacity-100 [background:radial-gradient(600px_circle_at_80%_0%,rgba(255,255,255,0.07),transparent_45%)]"
      />
      <span className={`label relative col-start-1 row-start-1 ${all ? (collapsed ? "self-end md:self-start" : "self-start") : `md:self-start ${collapsed ? "max-md:self-end" : ""}`}`}>{String(i + 1).padStart(2, "0")}</span>
      <div
        aria-hidden
        className={`relative col-start-2 row-start-1 transition-[width,height,margin] duration-500 ${
          all
            ? collapsed
              ? "row-span-2 h-[5.5rem] w-[5.5rem] md:row-span-3 md:h-[8rem] md:w-[8rem]"
              : "-mr-5 -mt-5 h-40 w-40 self-start md:h-48 md:w-48"
            : `md:row-span-1 md:-mr-5 md:-mt-5 md:h-48 md:w-48 md:self-start ${
                collapsed ? "max-md:row-span-2 max-md:h-[5.5rem] max-md:w-[5.5rem]" : "-mr-5 -mt-5 h-40 w-40"
              }`
        }`}
      >
        {/* Canvas pysyy aina samankokoisena; tiivis kortti pienentää sen vain mittakaavalla */}
        <div
          className={`absolute right-0 top-0 h-40 w-40 origin-top-right transition-transform duration-500 md:h-48 md:w-48 ${
            all ? (collapsed ? "scale-[0.55] md:scale-[0.667]" : "scale-100") : `md:scale-100 ${collapsed ? "max-md:scale-[0.55]" : "scale-100"}`
          }`}
        >
          {show3d ? (
            <IconCanvas
              icon={service.icon}
              count={tier === "high" ? 2600 : 1400}
              hovered={hovered}
              still={still}
              dpr={tier === "high" ? [1, 1.75] : [1, 1.25]}
              onReady={onReady}
            />
          ) : (
            <div className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.12),transparent_65%)]" />
          )}
        </div>
      </div>
      <h3
        className={`display relative row-start-2 ${
          all
            ? collapsed
              ? "col-span-1 mt-0.5 self-start text-[1.6rem] leading-[1.05] md:mt-3 md:text-[clamp(2rem,2.8vw,2.6rem)]"
              : "col-span-2 mt-4 text-[clamp(2.1rem,3.4vw,3.1rem)]"
            : `md:col-span-2 md:mt-4 md:self-auto md:text-[clamp(2.1rem,3.4vw,3.1rem)] ${
                collapsed ? "max-md:col-span-1 max-md:mt-0.5 max-md:self-start max-md:text-[1.6rem] max-md:leading-[1.05]" : "col-span-2 mt-4 text-[clamp(2.1rem,3.4vw,3.1rem)]"
              }`
        }`}
      >
        {service.title}
      </h3>
      {/* Tietokoneella tiivis kortti näyttää alun kuvauksesta, joka häivytetään loppua kohti */}
      {all && collapsed && (
        <p
          aria-hidden
          className="relative col-start-1 row-start-3 mt-4 hidden max-w-lg leading-relaxed text-muted [mask-image:linear-gradient(to_bottom,black_45%,transparent)] md:line-clamp-3"
        >
          {detailed ? service.description : service.short}
        </p>
      )}

      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={toggle}
        data-toggle
        className={`relative flex items-center justify-between gap-4 text-left text-[0.95rem] text-muted transition-colors hover:text-fg ${
          all
            ? collapsed
              ? "col-start-3 row-span-2 row-start-1 md:row-span-1 md:self-start"
              : "col-span-2 mt-5 border-t border-line pt-4"
            : `md:hidden ${collapsed ? "max-md:col-start-3 max-md:row-span-2 max-md:row-start-1" : "col-span-2 mt-5 border-t border-line pt-4"}`
        }`}
      >
        {/* Tiiviissä kortissa näkyy vain plus-painike; teksti jää ruudunlukijoille */}
        <span className={collapsed ? (all ? "sr-only" : "max-md:sr-only") : ""}>{open ? "Näytä vähemmän" : `Lue lisää: ${service.title}`}</span>
        <span aria-hidden className={`relative grid shrink-0 place-items-center rounded-full border border-line-strong transition-colors duration-300 group-hover:border-fg ${all ? "h-9 w-9 md:h-11 md:w-11" : "h-9 w-9"}`}>
          <span className="absolute h-px w-3 bg-fg" />
          <span className={`absolute h-px w-3 bg-fg transition-transform duration-500 ${open ? "rotate-0" : "rotate-90"}`} />
        </span>
      </button>

      <div ref={body} id={bodyId} className={`relative col-span-2 flex-col overflow-hidden ${all ? (collapsed ? "hidden" : "flex") : `md:flex md:overflow-visible ${collapsed ? "max-md:hidden" : "flex"}`}`}>
        <p className="mt-4 max-w-md leading-relaxed text-muted">{detailed ? service.description : service.short}</p>

        {detailed && (
          <div className="mt-8 border-t border-line pt-6">
            <p className="label">Mitä saat</p>
            <ul className="mt-4 grid gap-2.5">
              {service.deliverables.map((d) => (
                <li key={d} className="flex gap-3 text-[0.97rem]">
                  <span aria-hidden className="mt-[0.6em] h-px w-3 shrink-0 bg-fg/60" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        )}

        <ul className="mt-auto flex flex-wrap gap-2 pt-8" aria-label="Tunnisteet">
          {service.tags.map((t) => (
            <li key={t} className="rounded-full border border-line px-3.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/** Palvelukortit: iso serif-nimi, numero, kuvaus, tagit ja partikkeleista tehty 3D-ikoni (oma canvas kortin sisällä). */
export default function ServicesGrid({
  services,
  index = "02",
  title = "Mitä teemme.",
  text,
  detailed,
  link,
  headingAs = "h2",
  className = "",
  emerge = false,
  collapseDesktop = false,
}: Props) {
  const root = useRef<HTMLElement>(null);
  const { tier, reduced, webgl } = useDeviceTier();
  // 3D-ikonit luodaan jo latausruudun aikana (ei vasta ensimmäisestä kosketuksesta), jotta niiden
  // valmistelu ei nyi heroa, kun kävijä alkaa vierittää
  const idle = useIdleMount(200);
  // Puhelimella (ja heikoilla laitteilla) ikonit luodaan vasta latausruudun jälkeen ja vasta, kun kortit
  // lähestyvät näkymää: lataus pysyy kevyenä. Tehokkaalla koneella ne valmistellaan jo latauksen aikana.
  const lazy = tier === "low";
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!lazy) return;
    const done = () => setLoaded(true);
    if (!document.getElementById("lataus")) done();
    else window.addEventListener("ng-lataus-valmis", done, { once: true });
    const el = root.current;
    const io = el
      ? new IntersectionObserver(([e]) => {
          if (e.isIntersecting) {
            setNear(true);
            io?.disconnect();
          }
        }, { rootMargin: "120% 0px" })
      : null;
    if (el) io?.observe(el);
    return () => {
      window.removeEventListener("ng-lataus-valmis", done);
      io?.disconnect();
    };
  }, [lazy]);
  const show3d = Boolean(webgl && tier && idle && (!lazy || (near && loaded)));

  // Latausruutu odottaa, että kaikki ikonit on valmisteltu
  const readyCount = useRef(0);
  const gateDone = useRef<(() => void) | null>(null);
  useEffect(() => {
    const done = loadGate.expect();
    gateDone.current = done;
    const safety = window.setTimeout(done, 7000);
    return () => {
      clearTimeout(safety);
      done();
    };
  }, []);
  useEffect(() => {
    // Ei 3D:tä tällä laitteella: ei odotettavaa
    // Puhelimella ikonit tulevat vasta latauksen jälkeen, joten latausruudun ei tarvitse odottaa niitä
    if (tier && (!webgl || reduced || tier === "low")) gateDone.current?.();
  }, [tier, webgl, reduced]);
  const iconReady = () => {
    readyCount.current += 1;
    if (readyCount.current >= services.length) gateDone.current?.();
  };

  useGSAP(
    () => {
      if (!emerge || reduced || !root.current) return;
      gsap.fromTo(
        root.current,
        { opacity: 0.25 },
        // Täysi kirkkaus juuri, kun tunneli päästää irti (osion yläreuna on silloin ~55 % kohdalla)
        { opacity: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 58%", scrub: true } },
      );
    },
    { dependencies: [emerge, reduced] },
  );


  return (
    <section ref={root} aria-labelledby="palvelut-otsikko" className={`relative section-y ${emerge ? "z-10" : ""} ${className}`}>
      <div className="container-x relative">
        <SectionHeader index={index} label="Palvelut" title={title} text={text} link={link} id="palvelut-otsikko" as={headingAs} />
        <div className={`mt-16 grid gap-4 md:mt-20 md:grid-cols-2 ${collapseDesktop ? "items-start" : ""} ${detailed ? "" : "xl:grid-cols-3"}`}>
          {services.map((s, i) => (
            <ServiceCard key={s.slug} service={s} i={i} detailed={detailed} show3d={show3d} tier={tier ?? "low"} still={reduced} all={collapseDesktop} onReady={iconReady} />
          ))}
        </div>
      </div>
    </section>
  );
}
