"use client";

import { useEffect } from "react";
import LostInSpace from "@/components/sections/LostInSpace";
import MagneticButton from "@/components/ui/MagneticButton";

/** Virhesivu: jos sivu kaatuu latauksen aikana, kävijä voi yrittää uudelleen tai palata etusivulle. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <LostInSpace
      code="Virhe"
      title={
        <>
          Jokin meni <em className="text-shine [background-position:0%_50%]">kiertoradalta.</em>
        </>
      }
      text="Sivun lataamisessa tapahtui virhe. Yritä uudelleen – yleensä se auttaa. Jos ongelma toistuu, soita tai lähetä viesti, niin korjaamme asian."
    >
      <MagneticButton onClick={() => retry()} variant="solid">
        Yritä uudelleen
      </MagneticButton>
      <MagneticButton href="/" variant="outline">
        Etusivulle
      </MagneticButton>
    </LostInSpace>
  );
}
