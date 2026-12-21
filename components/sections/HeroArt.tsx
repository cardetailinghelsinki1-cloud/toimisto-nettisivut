"use client";

import dynamic from "next/dynamic";
import { useDeviceTier, useIdleMount } from "@/hooks/useDeviceTier";
import type { HeroArtKind } from "@/components/three/HeroGlass";

const HeroGlass = dynamic(() => import("@/components/three/HeroGlass"), { ssr: false });

/**
 * Alasivujen heron oikean reunan 3D-lasiesine otsikon takana.
 * Ladataan vasta, kun sivu on piirretty; ilman WebGL:ää jätetään pois.
 */
export default function HeroArt({ kind = "diamond" }: { kind?: HeroArtKind }) {
  const { tier, reduced, webgl } = useDeviceTier();
  const ready = useIdleMount(150);
  if (!tier || !webgl || !ready) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute right-[-14vw] top-[calc(var(--nav-h)-2vh)] h-[72vw] w-[72vw] opacity-60 md:right-[-2vw] md:top-[calc(var(--nav-h)-4vh)] md:h-[min(52vw,46rem)] md:w-[min(52vw,46rem)] md:opacity-100"
    >
      <HeroGlass kind={kind} tier={tier} still={reduced} />
    </div>
  );
}
