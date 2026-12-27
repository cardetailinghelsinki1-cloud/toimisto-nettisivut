import type { ReactNode } from "react";
import HeroArt from "@/components/sections/HeroArt";
import DepthField from "@/components/depth/DepthField";

/**
 * 404- ja virhesivun yhteinen asettelu: avaruusteema tähtipölyineen ja kulkijoineen,
 * 3D-lasitimantti ja selkeä ohjaus eteenpäin.
 */
export default function LostInSpace({ code, title, text, children }: { code: string; title: ReactNode; text: string; children: ReactNode }) {
  return (
    <DepthField density={2.4}>
      <section aria-labelledby="virhe-otsikko" className="relative overflow-hidden">
        <div aria-hidden className="hero-lines pointer-events-none absolute inset-0 opacity-40" />
        <HeroArt />
        <div className="container-x relative flex min-h-[92svh] flex-col justify-center pb-24 pt-[calc(var(--nav-h)+3rem)] max-md:text-center md:pb-28">
          <p className="label flex items-center gap-3 max-md:justify-center">
            <span className="text-fg">{code}</span>
            <span aria-hidden className="h-px w-8 bg-line-strong" />
            <span>Eksyit avaruuteen</span>
          </p>
          <h1 id="virhe-otsikko" className="display mt-6 max-w-[14ch] text-[clamp(3rem,8vw,7.5rem)] max-md:mx-auto">
            {title}
          </h1>
          <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-muted max-md:mx-auto md:text-lg">{text}</p>
          <div className="mt-10 flex flex-wrap gap-3 max-md:justify-center">{children}</div>
        </div>
      </section>
    </DepthField>
  );
}
