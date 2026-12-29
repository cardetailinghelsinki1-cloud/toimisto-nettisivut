"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useGSAPNear } from "@/hooks/useGSAPNear";
import { footerLinks, services, site } from "@/lib/site";
import { motion, prefersReducedMotion } from "@/lib/motion";
import AnimatedText from "@/components/ui/AnimatedText";
import MagneticButton from "@/components/ui/MagneticButton";
import { LogoMark } from "@/components/layout/Logo";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Props = {
  /** Kehotusotsikko oikeassa palstassa */
  ctaTitle?: string;
  ctaText?: string;
};

/**
 * Lopetusosio jokaisen sivun lopussa: yhteystiedot + yhteydenottokehotus + alatunniste.
 */
export default function ContactFooter({
  ctaTitle = "Aloitetaan – ilman aloitusmaksua.",
  ctaText = "Kerro lyhyesti yrityksestäsi ja siitä, mitä tarvitset. Palaamme asiaan yhden arkipäivän sisällä ja ehdotamme sopivinta ratkaisua.",
}: Props) {
  const root = useRef<HTMLElement>(null);
  // Vuosi päivitetään selaimessa (staattinen sivu ei vanhene vuodenvaihteessa)
  const [year, setYear] = useState<number>(site.copyrightYear);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- luetaan vasta selaimessa
    setYear(new Date().getFullYear());
  }, []);

  useGSAPNear(
    () => {
      const items = gsap.utils.toArray<HTMLElement>("[data-rise]");
      if (prefersReducedMotion()) {
        gsap.from(items, { opacity: 0, duration: 0.6, stagger: 0.05 });
        return;
      }
      gsap.set(items, { y: 40, opacity: 0 });
      ScrollTrigger.batch(items, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { y: 0, opacity: 1, duration: motion.duration.base, ease: motion.ease.out, stagger: motion.stagger.item }),
      });
      gsap.fromTo(
        "[data-divider]",
        { scaleX: 0 },
        { scaleX: 1, duration: motion.duration.slow, ease: motion.ease.inOut, scrollTrigger: { trigger: "[data-divider]", start: "top 98%", once: true } },
      );
    },
    { scope: root },
  );

  const contactItems = [
    { label: "Soita meille", value: site.contact.phone, href: site.contact.phoneHref },
    { label: "Sähköposti", value: site.contact.email, href: `mailto:${site.contact.email}` },
    { label: "Y-tunnus", value: site.contact.businessId },
  ];

  return (
    <footer ref={root} className="relative overflow-hidden border-t border-line bg-ink" aria-labelledby="yhteystiedot-otsikko">
      {/* Hienovarainen hehku */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[40rem] w-[70rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.035)_70%,rgba(255,255,255,0.017)_86%,transparent)]"
      />

      {/* Ylempi osa: kaksi palstaa */}
      <div className="container-x relative grid gap-16 pb-20 pt-[var(--section-y)] md:grid-cols-2 md:gap-10">
        <div>
          <AnimatedText as="h2" variant="mask" id="yhteystiedot-otsikko" className="display text-[clamp(3rem,7vw,6.5rem)]">
            Yhteystiedot
          </AnimatedText>
          <dl className="mt-12 flex flex-col gap-9">
            {contactItems.map((item) => (
              <div key={item.label} data-rise>
                <dt className="label">{item.label}</dt>
                <dd className="mt-2 text-[clamp(1.25rem,2.2vw,1.75rem)] font-medium tracking-tight">
                  {item.href ? (
                    <a href={item.href} className="break-all underline-offset-[6px] transition-colors hover:text-silver hover:underline sm:break-normal">
                      {item.value}
                    </a>
                  ) : (
                    item.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="md:pt-6">
          <AnimatedText as="p" variant="mask" className="display text-[clamp(2.6rem,5.5vw,5rem)]" delay={0.1}>
            {ctaTitle}
          </AnimatedText>
          <AnimatedText as="p" variant="blur" className="mt-6 max-w-lg text-[1.08rem] leading-relaxed text-muted" delay={0.2}>
            {ctaText}
          </AnimatedText>
          <div data-rise className="mt-10 flex flex-wrap gap-4">
            <MagneticButton href={site.contact.phoneHref} variant="solid">
              Soita nyt
            </MagneticButton>
            <MagneticButton href="/yhteystiedot" variant="outline">
              Pyydä tarjous <span aria-hidden>→</span>
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Alatunniste */}
      <div className="container-x relative pb-10 pt-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.3fr]">
          <div data-rise className="max-w-sm">
            <div className="flex items-center gap-3">
              <LogoMark className="h-9 w-9" />
              <span className="flex items-baseline gap-2">
                <span className="font-serif text-2xl">Northglass</span>
                <span className="font-mono text-[0.6rem] tracking-[0.3em] text-muted">DIGITAL</span>
              </span>
            </div>
            <p className="mt-5 leading-relaxed text-muted">
              Verkkosivut, jotka tuovat palveluyrityksellesi uusia varauksia ja yhteydenottoja. Me hoidamme kaiken, sinä keskityt asiakkaisiisi.
            </p>
          </div>

          <nav data-rise aria-label="Sivut">
            <h3 className="label !text-fg">Sivut</h3>
            <ul className="mt-6 flex flex-col gap-3.5">
              {footerLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-muted transition-colors hover:text-fg">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div data-rise>
            <h3 className="label !text-fg">Palvelut</h3>
            <ul className="mt-6 flex flex-col gap-3.5">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/palvelut#${s.slug}`} className="text-muted transition-colors hover:text-fg">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div data-rise>
            <h3 className="label !text-fg">Yhteys</h3>
            <ul className="mt-6 flex flex-col gap-3.5 text-muted">
              <li>
                <a href={site.contact.phoneHref} className="transition-colors hover:text-fg">{site.contact.phone}</a>
              </li>
              <li>
                <a href={`mailto:${site.contact.email}`} className="break-all transition-colors hover:text-fg">{site.contact.email}</a>
              </li>
              <li>{site.contact.area}</li>
            </ul>
          </div>
        </div>

        <div data-divider className="mt-16 h-px origin-left bg-line-strong" />
        <div className="mt-8 flex flex-col justify-between gap-3 text-sm text-dim sm:flex-row">
          <p>© {year} {site.name}. Kaikki oikeudet pidätetään.</p>
          <p>Y-tunnus {site.contact.businessId}</p>
        </div>
      </div>
    </footer>
  );
}
