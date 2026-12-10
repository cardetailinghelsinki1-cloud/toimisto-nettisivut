type Props = { logos: string[]; label?: string };

/** Asiakaslogot juoksevana nauhana. Pysähtyy hoverissa; vähennetyssä liikkeessä paikallaan. */
export default function LogoMarquee({ logos, label = "He luottavat meihin" }: Props) {
  const row = [...logos, ...logos];
  return (
    <section aria-label="Asiakkaiden logot" className="overflow-hidden border-y border-line py-14">
      <p className="label container-x">{label}</p>
      <div className="marquee group relative mt-10 flex [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <ul className="marquee-track flex shrink-0 items-center gap-16 pr-16 group-hover:[animation-play-state:paused]">
          {row.map((l, i) => (
            <li key={i} aria-hidden={i >= logos.length} className="whitespace-nowrap font-serif text-4xl italic text-dim transition-colors hover:text-fg md:text-5xl">
              {l}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
