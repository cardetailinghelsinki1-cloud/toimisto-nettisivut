import Link from "next/link";
import AnimatedText from "./AnimatedText";
import DepthTitle from "@/components/depth/DepthTitle";

type Props = {
  index: string;
  label: string;
  title: string;
  text?: string;
  link?: { href: string; label: string };
  id?: string;
  as?: "h1" | "h2";
};

/** Osion yläotsikko: numero + tunniste monospacella, iso serif-otsikko, kuvaus ja linkki. */
export default function SectionHeader({ index, label, title, text, link, id, as = "h2" }: Props) {
  return (
    <DepthTitle className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
      <div>
        <p className="label flex items-center gap-3">
          <span className="text-fg">{index}</span>
          <span aria-hidden className="h-px w-8 bg-line-strong" />
          {label}
        </p>
        <AnimatedText as={as} id={id} variant="mask" className="display mt-6 max-w-[16ch] text-[clamp(2.8rem,7vw,6.5rem)]">
          {title}
        </AnimatedText>
        {text && (
          <AnimatedText as="p" variant="blur" className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-muted md:text-lg">
            {text}
          </AnimatedText>
        )}
      </div>
      {link && (
        <Link
          href={link.href}
          className="group inline-flex items-center gap-3 self-start border-b border-line-strong pb-2 text-[0.95rem] transition-colors hover:border-fg md:self-end"
        >
          {link.label}
          <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1">→</span>
        </Link>
      )}
    </DepthTitle>
  );
}
