import AnimatedText from "@/components/ui/AnimatedText";
import SectionHeader from "@/components/ui/SectionHeader";

type Props = { reasons: { title: string; text: string }[]; index?: string };

/** Miksi valita meidät: iso numeroitu lista, rivi korostuu hoverissa. */
export default function WhyUs({ reasons, index = "04" }: Props) {
  return (
    <section aria-labelledby="miksi-otsikko" className="section-y border-t border-line">
      <div className="container-x">
        <SectionHeader index={index} label="Miksi me" title="Miksi valita meidät." id="miksi-otsikko" />
        <ol className="mt-16 border-t border-line">
          {reasons.map((r, i) => (
            <li
              key={r.title}
              data-depth
              className="group grid gap-4 border-b border-line py-10 transition-colors duration-500 hover:bg-white/[0.02] md:grid-cols-[6rem_minmax(0,1fr)_minmax(0,1fr)] md:items-baseline md:gap-10"
            >
              <span className="font-mono text-xs tracking-[0.16em] text-dim">{String(i + 1).padStart(2, "0")}</span>
              <AnimatedText as="h3" variant="mask" className="display text-[clamp(2rem,4vw,3.4rem)] transition-transform duration-700 ease-[var(--ease-out-expo)] md:group-hover:translate-x-3">
                {r.title}
              </AnimatedText>
              <p className="max-w-md leading-relaxed text-muted">{r.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
