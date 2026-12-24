"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zoomNavigate } from "@/lib/zoomNavigate";
import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

type Props = {
  /** Linkin osoite; ilman sitä painike on tavallinen <button> */
  href?: string;
  children: ReactNode;
  variant?: "solid" | "outline" | "ghost";
  className?: string;
  strength?: number;
  onClick?: () => void;
  ariaLabel?: string;
  ariaExpanded?: boolean;
  /** Lomakkeen lähetyspainike */
  type?: "button" | "submit";
  disabled?: boolean;
  /** Sisäinen linkki avautuu "painikkeen läpi" -siirtymällä */
  zoom?: boolean;
};

const styles = {
  solid:
    "bg-fg text-ink hover:bg-white shadow-[0_0_40px_-12px_rgba(255,255,255,0.45)]",
  outline: "border border-line-strong text-fg hover:border-fg hover:bg-white/5",
  ghost: "text-fg hover:bg-white/5",
};

/** Magneettinen painike: seuraa hiirtä hienovaraisesti. Toimii linkkinä (sisäinen, tel:, mailto:) tai ilman href:iä tavallisena painikkeena. */
export default function MagneticButton({
  href,
  children,
  variant = "solid",
  className = "",
  strength = 0.35,
  onClick,
  ariaLabel,
  ariaExpanded,
  type = "button",
  disabled,
  zoom = false,
}: Props) {
  const router = useRouter();
  const wrap = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = wrap.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const ixTo = gsap.quickTo(inner.current, "x", { duration: 0.6, ease: "power3.out" });
    const iyTo = gsap.quickTo(inner.current, "y", { duration: 0.6, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * strength);
      yTo(dy * strength);
      ixTo(dx * strength * 0.35);
      iyTo(dy * strength * 0.35);
    };
    const leave = () => {
      xTo(0); yTo(0); ixTo(0); iyTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, { scope: wrap });

  const cls = `inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-[0.95rem] font-medium transition-colors duration-300 ${styles[variant]} ${className}`;
  const content = <span ref={inner} className="inline-flex items-center gap-2">{children}</span>;
  const external = href !== undefined && /^(tel:|mailto:|https?:)/.test(href);

  return (
    <span ref={wrap} className={`${className.includes("w-full") ? "block" : "inline-block"} will-change-transform`}>
      {href === undefined ? (
        <button type={type} disabled={disabled} className={`${cls} disabled:opacity-60`} onClick={onClick} aria-label={ariaLabel} aria-expanded={ariaExpanded}>
          {content}
        </button>
      ) : external ? (
        <a href={href} className={cls} onClick={onClick} aria-label={ariaLabel}>{content}</a>
      ) : (
        <Link
          href={href}
          className={cls}
          aria-label={ariaLabel}
          onClick={(e) => {
            onClick?.();
            if (!zoom || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            e.preventDefault();
            zoomNavigate(e.currentTarget, href, router);
          }}
        >
          {content}
        </Link>
      )}
    </span>
  );
}
