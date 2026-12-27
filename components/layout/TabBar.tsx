"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { navLinks } from "@/lib/site";

/** Alapalkin sivut: Yhteystiedot jää pois, koska yläpalkin Aloita projekti -painike vie sinne. */
const tabs = navLinks.filter((l) => l.href !== "/yhteystiedot");

/** Välilehtien kuvakkeet (24 × 24, viiva). Aktiivinen täytetään kevyesti. */
const icons: Record<string, (active: boolean) => ReactNode> = {
  "/": (a) => <path d="M3.5 10.2 12 3.5l8.5 6.7v9.3a1 1 0 0 1-1 1h-4.8v-6.2H9.3v6.2H4.5a1 1 0 0 1-1-1z" fill={a ? "currentColor" : "none"} fillOpacity={0.18} />,
  "/palvelut": (a) => (
    <g fill={a ? "currentColor" : "none"} fillOpacity={0.18}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <path d="M17 13.2l1.1 2.7 2.7 1.1-2.7 1.1L17 20.8l-1.1-2.7-2.7-1.1 2.7-1.1z" />
    </g>
  ),
  "/tietopankki": (a) => (
    <g fill={a ? "currentColor" : "none"} fillOpacity={0.18}>
      <path d="M12 6.6C9.8 5 6.8 4.6 3.5 5v13.4c3.3-.4 6.3 0 8.5 1.6 2.2-1.6 5.2-2 8.5-1.6V5c-3.3-.4-6.3 0-8.5 1.6z" />
      <path d="M12 6.6V20" />
    </g>
  ),
  "/meista": (a) => (
    <g fill={a ? "currentColor" : "none"} fillOpacity={0.18}>
      <circle cx="9" cy="8.2" r="3.3" />
      <path d="M2.8 20c.3-3.5 2.9-6 6.2-6s5.9 2.5 6.2 6z" />
      <circle cx="17.2" cy="9.2" r="2.5" />
      <path d="M16.4 14.1c2.7.2 4.6 2.5 4.8 5.4h-4" />
    </g>
  ),
};

/**
 * Puhelimen ja tabletin alapalkki (iOS-tyylinen välilehtipalkki): neljä pääsivua kuvakkeineen
 * lasisessa palkissa. Valinta liukuu joustavasti uuden sivun kohdalle heti napautuksesta.
 * Koneella ei näy (koneella on yläpalkin valikko).
 */
export default function TabBar() {
  const pathname = usePathname();
  // Napautettu välilehti näytetään valittuna heti, vaikka sivu vielä latautuu
  const [pending, setPending] = useState<string | null>(null);
  // Kun sivu vaihtuu millä tahansa tavalla (linkki, painike, selaimen takaisin), palkki seuraa
  // todellista sivua eikä enää muista aiempaa napautusta
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setPending(null);
  }

  // Koko palkki on kuin yksi iso painike: painettaessa se kasvaa kimmoisasti ja palaa pomppien
  const [pressed, setPressed] = useState(false);
  const pressStart = useRef(0);
  const releaseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const press = () => {
    if (releaseTimer.current) clearTimeout(releaseTimer.current);
    pressStart.current = performance.now();
    setPressed(true);
  };
  const release = () => {
    // Nopeassakin napautuksessa palkki ehtii kasvaa ennen kuin se pomppaa takaisin
    const wait = Math.max(0, 200 - (performance.now() - pressStart.current));
    releaseTimer.current = setTimeout(() => setPressed(false), wait);
  };

  const current = tabs.findIndex((l) => (l.href === "/" ? pathname === "/" : pathname.startsWith(l.href)));
  const pendingIndex = pending ? tabs.findIndex((l) => l.href === pending) : -1;
  const active = pendingIndex >= 0 ? pendingIndex : current;

  return (
    <nav
      aria-label="Alapalkki"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <div
        onPointerDown={press}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={() => pressed && release()}
        className={`tabbar pointer-events-auto relative ${pressed ? "is-pressed" : ""} mx-auto flex max-w-[30rem] rounded-full border border-white/[0.2] bg-gradient-to-b from-[rgba(60,60,68,0.06)] to-[rgba(20,20,24,0.07)] p-1.5 shadow-[0_12px_40px_-10px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-1px_0_rgba(255,255,255,0.04)] backdrop-blur-[2px] backdrop-saturate-[1.9] backdrop-brightness-[1.08] [text-shadow:0_1px_8px_rgba(0,0,0,0.8)]`}
      >
        {/* Liukuva lasinen valinta */}
        <span
          aria-hidden
          className={`tab-pill absolute inset-y-1.5 left-1.5 rounded-full border border-white/[0.12] bg-gradient-to-b from-white/[0.08] to-white/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-[transform,opacity] duration-[750ms] ease-[cubic-bezier(0.3,1.75,0.45,1)] motion-reduce:transition-none ${
            active < 0 ? "opacity-0" : "opacity-100"
          }`}
          style={{ width: `calc((100% - 0.75rem) / ${tabs.length})`, transform: `translateX(${Math.max(active, 0) * 100}%)` }}
        />
        {tabs.map((l, i) => {
          const on = i === active;
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={i === current ? "page" : undefined}
              onClick={() => setPending(l.href === pathname ? null : l.href)}
              className={`tab-item relative z-[1] flex min-w-0 flex-1 flex-col items-center gap-[3px] rounded-full pb-1.5 pt-2 transition-colors duration-300 ${
                on ? "text-fg" : "text-muted"
              }`}
            >
              <svg
                key={on ? "on" : "off"}
                aria-hidden
                viewBox="0 0 24 24"
                className={`h-[1.35rem] w-[1.35rem] ${on ? "tab-pop" : ""}`}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {icons[l.href](on)}
              </svg>
              <span className="whitespace-nowrap text-[0.625rem] font-medium leading-none tracking-[-0.01em]">{l.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
