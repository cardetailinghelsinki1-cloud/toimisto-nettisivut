"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import AnimatedText from "@/components/ui/AnimatedText";

const ParticleLogo = dynamic(() => import("@/components/three/ParticleLogo"), { ssr: false });

type Props = {
  title: string;
  text: string;
};

/**
 * Partikkelilogo: tuhannet pienet 3D-pallot muodostavat logon.
 * Hiiri hajottaa partikkelit, vetämällä logoa voi pyörittää.
 */
export default function ParticleLogoSection({ title, text }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { tier, reduced, webgl } = useDeviceTier();
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [fonts, setFonts] = useState(false);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- luetaan vain selaimessa
    setTouch(!window.matchMedia("(hover: hover) and (pointer: fine)").matches);
    document.fonts.ready.then(() => setFonts(true));
    const el = ref.current;
    if (!el) return;
    // Ladataan etukäteen, kun osio lähestyy, ja renderöidään vain näkyvissä
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "150% 0px" });
    const vis = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 });
    pre.observe(el);
    vis.observe(el);
    return () => {
      pre.disconnect();
      vis.disconnect();
    };
  }, []);

  return (
    <section ref={ref} aria-labelledby="logo-otsikko" className="relative overflow-hidden border-t border-line">
      <div className="container-x relative flex min-h-[100svh] flex-col justify-between py-[var(--section-y)] md:py-16">
        <div className="flex items-start justify-between gap-6">
          <p className="label">Northglass Digital</p>
          <p className="label text-right">60.17° N · 24.94° E</p>
        </div>

        <div className="relative mx-auto aspect-[10/9] w-full max-w-[56rem] md:aspect-[16/10]">
          {webgl && tier && near && fonts ? (
            <div className="absolute inset-0">
              <ParticleLogo tier={tier} formed={visible || reduced} active={visible} still={reduced} />
            </div>
          ) : (
            <div aria-hidden className="absolute inset-0 grid place-items-center">
              <div className="h-24 w-24 rounded-full bg-white/5 blur-2xl" />
            </div>
          )}
        </div>

        <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <AnimatedText as="h2" variant="mask" id="logo-otsikko" className="display max-w-[18ch] text-[clamp(2.4rem,5vw,4.6rem)]">
              {title}
            </AnimatedText>
            <AnimatedText as="p" variant="blur" className="mt-5 max-w-xl text-muted md:text-lg">
              {text}
            </AnimatedText>
          </div>
          <p className="label flex items-center gap-3" aria-hidden>
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-fg" />
            {touch ? "Kosketa hajottaaksesi · Vedä pyörittääksesi" : "Vie hiiri päälle hajottaaksesi · Vedä pyörittääksesi"}
          </p>
        </div>
      </div>
    </section>
  );
}
