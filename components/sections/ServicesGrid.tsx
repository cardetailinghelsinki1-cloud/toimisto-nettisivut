"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Service } from "@/lib/site";
import { useDeviceTier, useIdleMount } from "@/hooks/useDeviceTier";
import SectionHeader from "@/components/ui/SectionHeader";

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
};

function ServiceCard({
  service,
  i,
  detailed,
  show3d,
  tier,
  still,
}: {
  service: Service;
  i: number;
  detailed?: boolean;
  show3d: boolean;
  tier: "low" | "high";
  still: boolean;
}) {
  const hovered = useRef(false);
  return (
    <article
      id={service.slug}
      data-card
      data-box
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
      onFocus={() => (hovered.current = true)}
      onBlur={() => (hovered.current = false)}
      className="card-lift group flex scroll-mt-28 flex-col overflow-hidden rounded-[1.75rem] border border-line bg-ink-2 p-7 hover:border-line-strong hover:bg-ink-3 md:p-9"
    >
      {/* Kiilto reunalla hoverissa */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px rounded-[1.75rem] opacity-0 transition-opacity duration-700 group-hover:opacity-100 [background:radial-gradient(600px_circle_at_80%_0%,rgba(255,255,255,0.07),transparent_45%)]"
      />
      <div className="relative flex items-start justify-between gap-4">
        <span className="label">{String(i + 1).padStart(2, "0")}</span>
        <div className="relative -mr-5 -mt-5 h-40 w-40 md:h-48 md:w-48" aria-hidden>
          {show3d ? (
            <IconCanvas
              icon={service.icon}
              count={tier === "high" ? 2600 : 1400}
              hovered={hovered}
              still={still}
              dpr={tier === "high" ? [1, 1.75] : [1, 1.25]}
            />
          ) : (
            <div className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.12),transparent_65%)]" />
          )}
        </div>
      </div>
      <h3 className="display relative mt-4 text-[clamp(2.1rem,3.4vw,3.1rem)]">{service.title}</h3>
      <p className="relative mt-4 max-w-md leading-relaxed text-muted">{detailed ? service.description : service.short}</p>

      {detailed && (
        <div className="relative mt-8 border-t border-line pt-6">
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

      <ul className="relative mt-auto flex flex-wrap gap-2 pt-8" aria-label="Tunnisteet">
        {service.tags.map((t) => (
          <li key={t} className="rounded-full border border-line px-3.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted">
            {t}
          </li>
        ))}
      </ul>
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
}: Props) {
  const root = useRef<HTMLElement>(null);
  const { tier, reduced, webgl } = useDeviceTier();
  const idle = useIdleMount(200, tier !== "high");
  const show3d = Boolean(webgl && tier && idle);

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
        <div className={`mt-16 grid gap-4 md:mt-20 md:grid-cols-2 ${detailed ? "" : "xl:grid-cols-3"}`}>
          {services.map((s, i) => (
            <ServiceCard key={s.slug} service={s} i={i} detailed={detailed} show3d={show3d} tier={tier ?? "low"} still={reduced} />
          ))}
        </div>
      </div>
    </section>
  );
}
