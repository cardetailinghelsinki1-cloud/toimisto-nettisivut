import type { Metadata } from "next";
import LostInSpace from "@/components/sections/LostInSpace";
import MagneticButton from "@/components/ui/MagneticButton";

export const metadata: Metadata = {
  title: "Sivua ei löytynyt",
  robots: { index: false },
};

/** Oma 404-sivu: väärä tai vanhentunut osoite ohjataan takaisin sivustolle. */
export default function NotFound() {
  return (
    <LostInSpace
      code="404"
      title={
        <>
          Tämä sivu <em className="text-shine [background-position:0%_50%]">leijui avaruuteen.</em>
        </>
      }
      text="Etsimääsi sivua ei löytynyt. Osoite voi olla kirjoitettu väärin, tai sivu on siirtynyt. Palaa etusivulle tai jatka suoraan palveluihin."
    >
      <MagneticButton href="/" variant="solid">
        Etusivulle
      </MagneticButton>
      <MagneticButton href="/palvelut" variant="outline">
        Palvelut
      </MagneticButton>
      <MagneticButton href="/yhteystiedot" variant="outline">
        Ota yhteyttä
      </MagneticButton>
    </LostInSpace>
  );
}
