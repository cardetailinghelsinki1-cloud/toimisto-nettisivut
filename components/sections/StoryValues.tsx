import AnimatedText from "@/components/ui/AnimatedText";
import SectionHeader from "@/components/ui/SectionHeader";

type Props = {
  paragraphs: string[];
  values: { title: string; text: string }[];
  index?: string;
};

/** Tarina (teksti nousee rivi kerrallaan) ja arvot numeroituna listana. */
export default function StoryValues({ paragraphs, values, index = "02" }: Props) {
  return (
    <section aria-labelledby="tarina-otsikko" className="section-y">
      <div className="container-x">
        <SectionHeader index={index} label="Tarina" title="Miksi Northglass?" id="tarina-otsikko" />
        <div className="mt-16 grid gap-10 lg:grid-cols-[minmax(0,0.35fr)_minmax(0,1fr)]">
          <p className="label lg:pt-3">Tarinamme</p>
          <div className="grid gap-10">
            {paragraphs.map((p, i) => (
              <AnimatedText
                key={i}
                as="p"
                variant="mask"
                className={i === 0 ? "font-serif text-[clamp(1.9rem,3.6vw,3.3rem)] leading-[1.12]" : "max-w-2xl text-[1.08rem] leading-relaxed text-muted md:text-lg"}
              >
                {p}
              </AnimatedText>
            ))}
          </div>
        </div>

        <h3 className="label mt-28">Arvomme</h3>
        <ol className="mt-8 grid border-t border-line md:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <li key={v.title} data-depth className="value-item border-b border-line py-10 md:pr-10 lg:border-b-0 lg:border-r lg:pl-8 lg:first:pl-0 lg:last:border-r-0">
              <span className="value-num font-mono text-xs tracking-[0.16em] text-dim">{String(i + 1).padStart(2, "0")}</span>
              <AnimatedText as="h4" variant="shine" className="value-title display mt-5 text-[2.6rem]">
                {v.title}
              </AnimatedText>
              <p className="value-text mt-4 leading-relaxed text-muted">{v.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
