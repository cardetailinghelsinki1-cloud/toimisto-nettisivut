import Link from "next/link";

/** Tunnusmerkki: pohjoiseen osoittava, fasetoitu lasisärö. */
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <path d="M16 2 27 16 16 30 5 16 16 2Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M16 2v28M5 16h22" stroke="currentColor" strokeWidth="0.8" opacity="0.45" />
      <path d="M16 2 27 16H16V2Z" fill="currentColor" opacity="0.85" />
      <path d="M16 16 5 16 16 30V16Z" fill="currentColor" opacity="0.25" />
    </svg>
  );
}

/** Sanamerkki: Northglass serifillä + DIGITAL monospacella. */
export default function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="group inline-flex items-center gap-3"
    >
      <LogoMark className="h-7 w-7 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:rotate-90" />
      <span className="flex items-baseline gap-2">
        <span className="font-serif text-[1.6rem] leading-none tracking-tight">Northglass</span>
        <span className="font-mono text-[0.6rem] tracking-[0.3em] text-muted max-[379px]:hidden">
          {" "}
          DIGITAL
        </span>
        <span className="sr-only"> – etusivu</span>
      </span>
    </Link>
  );
}
