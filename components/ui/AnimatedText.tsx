"use client";

import { diagOff } from "@/lib/diag";
import { useRef, type ElementType, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { motion, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export type TextVariant = "mask" | "shine" | "blur" | "counter";

type Props = {
  /** mask = rivit maskin takaa, shine = metallinen kiilto, blur = sanat terävöityvät, counter = rullaavat numerot */
  variant: TextVariant;
  as?: ElementType;
  className?: string;
  children?: ReactNode;
  /** counter: lukuarvo */
  value?: number;
  /** counter: pääte, esim. "+" tai " %" */
  suffix?: string;
  /** counter: etuliite, esim. "1–" */
  prefix?: string;
  delay?: number;
  /** "scroll" (oletus) käynnistää näkyviin tultaessa, "load" heti, "manual" ei lainkaan (ohjataan ulkoa) */
  trigger?: "scroll" | "load" | "manual";
  id?: string;
  /** counter: näytettävä muoto, esim. "1 619" (oletus: value sellaisenaan) */
  display?: string;
};

/**
 * Yksi uudelleenkäytettävä tekstianimaatiokomponentti.
 * Teksti on aina oikeaa HTML-tekstiä (hakukoneet ja ruudunlukijat näkevät sen).
 */
export default function AnimatedText({
  variant,
  as: Tag = "div",
  className = "",
  children,
  value = 0,
  suffix = "",
  prefix = "",
  delay = 0,
  trigger = "scroll",
  id,
  display,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const el = ref.current;
      if (!el || trigger === "manual" || !contextSafe) return;
      if (diagOff("text")) {
        gsap.set(el, { visibility: "visible" });
        return;
      }
      const run = contextSafe(() => {
        // Vähennetty liike: pelkkä häivytys
        if (prefersReducedMotion()) {
          gsap.set(el, { visibility: "visible" });
          // Laskurin numerot suoraan oikeaan kohtaan ilman rullausta
          if (variant === "counter")
            el.querySelectorAll<HTMLElement>("[data-digit]").forEach((col) =>
              gsap.set(col, { yPercent: -5 * (Number(col.dataset.digit) + 10) }),
            );
          gsap.from(el, { opacity: 0, duration: 0.6, delay });
          return;
        }

        if (variant === "mask") {
          gsap.set(el, { visibility: "visible" });
          SplitText.create(el, {
            type: "lines",
            // Rivit ja sanat pysyvät ehjinä, joten ruudunlukija lukee tekstin sellaisenaan
            aria: "none",
            mask: "lines",
            linesClass: "split-line",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 115,
                duration: motion.duration.slow,
                ease: motion.ease.out,
                stagger: motion.stagger.line,
                delay,
              }),
          });
        }

        if (variant === "blur") {
          gsap.set(el, { visibility: "visible" });
          SplitText.create(el, {
            type: "words",
            aria: "none",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.words, {
                opacity: 0,
                filter: "blur(10px)",
                y: 8,
                duration: motion.duration.base,
                ease: motion.ease.soft,
                stagger: motion.stagger.word,
                delay,
              }),
          });
        }

        if (variant === "shine") {
          gsap.set(el, { visibility: "visible" });
          gsap
            .timeline({ delay })
            .fromTo(
              el,
              { clipPath: "inset(0 100% 0 0)" },
              {
                clipPath: "inset(0 0% 0 0)",
                duration: motion.duration.shine,
                ease: motion.ease.inOut,
              },
            )
            .fromTo(
              el,
              { backgroundPosition: "100% 50%" },
              {
                backgroundPosition: "0% 50%",
                duration: motion.duration.shine * 1.4,
                ease: motion.ease.soft,
              },
              0,
            );
        }

        if (variant === "counter") {
          const cols = el.querySelectorAll<HTMLElement>("[data-digit]");
          cols.forEach((col, i) => {
            const d = Number(col.dataset.digit);
            gsap.fromTo(
              col,
              { yPercent: 0 },
              {
                // Sarake on 20 numeroa korkea → yksi numero = 5 % sarakkeesta
                yPercent: -5 * (d + 10),
                duration: motion.duration.slow + i * 0.15,
                ease: motion.ease.out,
                delay,
              },
            );
          });
        }
      });

      if (trigger === "load") return run();

      // "scroll": teksti pilkotaan ja animoidaan vasta, kun se on tulossa näkyviin
      // (vastaa ScrollTriggerin "top 85%"). Näin sivun käynnistys ei pakota satoja
      // asettelulaskentoja kerralla, mikä pitää mobiilin pääsäikeen vapaana.
      const io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
          io.disconnect();
          run();
        },
        { rootMargin: "0px 0px -15% 0px" },
      );
      io.observe(el);
      return () => io.disconnect();
    },
    { scope: ref, dependencies: [variant, value, trigger, delay, display] },
  );

  if (variant === "counter") {
    const digits = (display ?? String(value)).split("");
    return (
      <Tag
        ref={ref}
        id={id}
        className={`inline-flex tabular-nums ${className}`}
      >
        <span className="sr-only">
          {prefix}
          {display ?? value}
          {suffix}
        </span>
        {/* Näkyvä versio piirretään kokonaan CSS:llä: sivun tekstiin jää vain yllä oleva oikea luku */}
        <span aria-hidden className="inline-flex overflow-hidden leading-none">
          {prefix && <span data-ch={prefix} className="ch-css whitespace-pre" />}
          {digits.map((ch, i) =>
            /\d/.test(ch) ? (
              <span
                key={i}
                className="relative inline-block h-[1em] overflow-hidden"
              >
                {/* Rullan numerot (kaksi kierrosta 0–9) piirretään CSS:llä, jotta sivun tekstissä
                    (hakukoneet, tekoälyt) näkyy vain oikea luku eikä rullan numerosarjaa */}
                <span data-digit={ch} className="digit-reel block" />
              </span>
            ) : (
              <span key={i} data-ch={ch} className="ch-css whitespace-pre" />
            ),
          )}
          {suffix && <span data-ch={suffix} className="ch-css ml-[0.05em] whitespace-pre" />}
        </span>
      </Tag>
    );
  }

  return (
    <Tag
      ref={ref}
      id={id}
      className={`${variant === "shine" ? "text-shine" : ""} ${className}`}
    >
      {children}
    </Tag>
  );
}
