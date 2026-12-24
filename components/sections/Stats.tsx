import AnimatedText from "@/components/ui/AnimatedText";

export type Stat = { value: number; prefix?: string; suffix?: string; label: string; note: string };

type Props = { stats: Stat[]; label?: string; title?: string };

/** Lukuja, jotka laskevat ylöspäin rullamittarin tapaan. */
export default function Stats({ stats, label = "Lupauksemme", title = "Numeroina." }: Props) {
  return (
    <section aria-labelledby="luvut-otsikko" className="section-y border-y border-line">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <AnimatedText as="h2" variant="mask" id="luvut-otsikko" className="display text-[clamp(2.4rem,5vw,4.4rem)]">
            {title}
          </AnimatedText>
          <p className="label">{label}</p>
        </div>
        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.label} className="stat-item border-t border-line-strong pt-6">
              <dt className="label">{String(i + 1).padStart(2, "0")} — {s.label}</dt>
              <dd className="mt-6">
                <AnimatedText
                  as="span"
                  variant="counter"
                  value={s.value}
                  prefix={s.prefix}
                  suffix={s.suffix}
                  delay={i * 0.08}
                  className="stat-num font-serif text-[clamp(3.6rem,8vw,7.5rem)] leading-none"
                />
                <p className="stat-note mt-4 max-w-[22ch] text-sm leading-relaxed text-muted">{s.note}</p>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
