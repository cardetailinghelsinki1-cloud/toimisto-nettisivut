import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Meistä",
  description: "Northglass Digital on suomalainen web-toimisto, joka tekee elokuvamaisia ja nopeita verkkosivuja. Tutustu tarinaamme ja tiimiin.",
  path: "/meista",
});

export default function Page() {
  return (
    <section className="container-x flex min-h-dvh flex-col justify-center gap-6">
      <p className="label">04 — Meistä</p>
      <h1 className="display text-[clamp(3rem,10vw,9rem)]">Meistä</h1>
    </section>
  );
}
