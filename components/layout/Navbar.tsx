"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { navLinks, site } from "@/lib/site";
import { useLenis } from "@/components/providers/SmoothScroll";
import Logo from "./Logo";
import MagneticButton from "@/components/ui/MagneticButton";

export default function Navbar() {
  const pathname = usePathname();
  const lenis = useLenis();
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // Piiloutuu alas skrollatessa, palaa ylös skrollatessa
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 160);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Sulje valikko sivua vaihdettaessa
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reitin vaihtuessa
    setOpen(false);
  }, [pathname]);

  // Mobiilivalikon animaatio + skrollin lukitus
  useGSAP(
    () => {
      const el = menu.current;
      if (!el) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (open) {
        lenis?.stop();
        document.body.style.overflow = "hidden";
        gsap.set(el, { display: "flex" });
        const tl = gsap.timeline();
        tl.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: reduced ? 0.01 : 0.7, ease: "expo.inOut" })
          .fromTo(el.querySelectorAll("[data-menu-item]"), { yPercent: 110 }, { yPercent: 0, duration: reduced ? 0.01 : 0.8, ease: "expo.out", stagger: 0.07 }, "-=0.25")
          .fromTo(el.querySelectorAll("[data-menu-fade]"), { opacity: 0 }, { opacity: 1, duration: 0.5 }, "-=0.4");
        el.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
      } else if (getComputedStyle(el).display !== "none") {
        lenis?.start();
        document.body.style.overflow = "";
        gsap.to(el, {
          clipPath: "inset(0 0 100% 0)",
          duration: reduced ? 0.01 : 0.55,
          ease: "expo.inOut",
          onComplete: () => { gsap.set(el, { display: "none" }); },
        });
      }
    },
    { dependencies: [open, lenis] },
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        ref={bar}
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-out-expo)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${scrolled && !open ? "border-b border-line bg-ink/55 backdrop-blur-xl" : "border-b border-transparent"}`}
      >
        <nav aria-label="Päävalikko" className="container-x flex h-[var(--nav-h)] items-center justify-between gap-6">
          <Logo />
          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map((l) => {
              const active = isActive(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`group relative inline-flex px-3.5 py-2 text-[0.92rem] transition-colors ${
                      active ? "text-fg" : "text-muted hover:text-fg"
                    }`}
                  >
                    {l.label}
                    <span
                      aria-hidden
                      className={`absolute inset-x-3.5 bottom-1 h-px origin-left bg-fg transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <MagneticButton href="/yhteystiedot" variant="solid" className="!px-5 !py-2.5 text-[0.88rem]">
                Aloita projekti <span aria-hidden>→</span>
              </MagneticButton>
            </div>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobiilivalikko"
              aria-label={open ? "Sulje valikko" : "Avaa valikko"}
              className="relative grid h-11 w-11 place-items-center rounded-full border border-line-strong lg:hidden"
            >
              <span className={`absolute h-px w-5 bg-fg transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-[4px]"}`} />
              <span className={`absolute h-px w-5 bg-fg transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-[4px]"}`} />
            </button>
          </div>
        </nav>
      </header>

      <div
        ref={menu}
        id="mobiilivalikko"
        role="dialog"
        aria-modal="true"
        aria-label="Valikko"
        className="fixed inset-0 z-40 hidden flex-col justify-between bg-ink-2 px-[var(--gutter)] pb-10 pt-[calc(var(--nav-h)+2rem)] lg:!hidden"
      >
        <ul className="flex flex-col gap-1">
          {navLinks.map((l, i) => (
            <li key={l.href} className="overflow-hidden">
              <Link
                href={l.href}
                data-menu-item
                onClick={() => setOpen(false)}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`flex items-baseline gap-4 py-1 font-serif text-[clamp(2.6rem,11vw,4.5rem)] leading-[1.05] ${
                  isActive(l.href) ? "text-fg" : "text-muted"
                }`}
              >
                <span className="font-mono text-xs tracking-[0.2em] text-dim">0{i + 1}</span>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div data-menu-fade className="flex flex-col gap-6 border-t border-line pt-6">
          <MagneticButton href="/yhteystiedot" onClick={() => setOpen(false)} className="w-full">
            Aloita projekti <span aria-hidden>→</span>
          </MagneticButton>
          <div className="flex flex-col gap-1 text-sm text-muted">
            <a href={site.contact.phoneHref}>{site.contact.phone}</a>
            <a href={`mailto:${site.contact.email}`} className="break-all">{site.contact.email}</a>
          </div>
        </div>
      </div>
    </>
  );
}
