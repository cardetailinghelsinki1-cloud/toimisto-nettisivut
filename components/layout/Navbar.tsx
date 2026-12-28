"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navLinks } from "@/lib/site";
import Logo from "./Logo";
import MagneticButton from "@/components/ui/MagneticButton";

export default function Navbar() {
  const pathname = usePathname();
  const bar = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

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

  return (
    <>
      <header
        ref={bar}
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-out-expo)] ${
          hidden ? "-translate-y-full" : "translate-y-0"
        } ${scrolled ? "border-b border-line bg-ink/55 backdrop-blur-xl" : "border-b border-transparent"}`}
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
            {/* Puhelimella sivut ovat alapalkissa (TabBar); tässä vain Aloita projekti. Etusivulla se on puhelimella heron keskellä. */}
            <div className={pathname === "/" ? "max-md:hidden" : ""}>
              <MagneticButton href="/yhteystiedot" variant="solid" className="!px-5 !py-2.5 text-[0.88rem] whitespace-nowrap max-sm:!px-4 max-sm:!py-2 max-sm:text-[0.8rem]">
                Aloita projekti
              </MagneticButton>
            </div>
          </div>
        </nav>
      </header>

    </>
  );
}
