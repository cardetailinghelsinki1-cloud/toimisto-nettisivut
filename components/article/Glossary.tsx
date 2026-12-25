import { slugify } from "@/lib/articles";
import SectionHeader from "@/components/ui/SectionHeader";

/** Sanasto: verkkosivujen termit selkokielellä, aakkosjärjestyksessä. */
export default function Glossary({ items, index = "03" }: { items: { term: string; def: string }[]; index?: string }) {
  const sorted = [...items].sort((a, b) => a.term.localeCompare(b.term, "fi"));
  return (
    <section id="sanasto" aria-labelledby="sanasto-otsikko" className="section-y scroll-mt-20 border-t border-line">
      <div className="container-x">
        <SectionHeader
          index={index}
          label="Sanasto"
          id="sanasto-otsikko"
          title="Termit suomeksi."
          text="Verkkosivuihin liittyy paljon sanoja, joita harva käyttää arjessa. Tässä ne selitettynä lyhyesti ja ymmärrettävästi."
        />
        <dl className="mt-14 grid border-t border-line md:grid-cols-2 md:gap-x-12">
          {sorted.map((g) => (
            <div key={g.term} id={`termi-${slugify(g.term)}`} data-box className="scroll-mt-28 border-b border-line py-7">
              <dt className="font-serif text-[1.75rem] leading-tight">{g.term}</dt>
              <dd className="mt-3 max-w-lg leading-relaxed text-muted">{g.def}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
