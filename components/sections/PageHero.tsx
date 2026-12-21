import AnimatedText from "@/components/ui/AnimatedText";
import HeroArt from "@/components/sections/HeroArt";
import type { HeroArtKind } from "@/components/three/HeroGlass";

type Props = {
  index: string;
  label: string;
  title: string;
  intro: string;
  /** Oikean reunan pienet tiedot, esim. [["Palveluita", "6"], ...] */
  meta?: [string, string][];
  /** Oikean reunan 3D-lasiesine */
  art?: HeroArtKind;
};

/** Alasivujen hero: iso maskin takaa nouseva otsikko, terävöityvä johdanto ja hienovarainen hehku. */
export default function PageHero({ index, label, title, intro, meta, art = "diamond" }: Props) {
  return (
    <section aria-labelledby="sivu-otsikko" className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[20vw] -top-[30vw] h-[70vw] w-[70vw] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.07),transparent_60%)]"
      />
      <div aria-hidden className="hero-lines pointer-events-none absolute inset-0 opacity-40" />
      <HeroArt kind={art} />
      <div className="container-x relative flex min-h-[88svh] flex-col justify-end pb-16 pt-[calc(var(--nav-h)+4rem)] md:pb-24">
        <p className="label flex items-center gap-3">
          <span className="text-fg">{index}</span>
          <span aria-hidden className="h-px w-8 bg-line-strong" />
          {label}
        </p>
        <AnimatedText
          as="h1"
          id="sivu-otsikko"
          variant="mask"
          trigger="load"
          delay={0.15}
          className="display mt-8 max-w-[14ch] text-[clamp(3.4rem,11vw,10.5rem)]"
        >
          {title}
        </AnimatedText>
        <div className="mt-10 grid gap-10 border-t border-line pt-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <AnimatedText as="p" variant="blur" trigger="load" delay={0.5} className="max-w-xl text-[1.08rem] leading-relaxed text-muted md:text-lg">
            {intro}
          </AnimatedText>
          {meta && (
            <dl className="flex gap-10">
              {meta.map(([k, v]) => (
                <div key={k}>
                  <dt className="label">{k}</dt>
                  <dd className="mt-2 font-serif text-4xl">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
