/**
 * Hakee kuvan ja purkaa sen bittikartaksi selaimen taustasäikeessä. Tiedostosta (Blob) purettu bittikartta ei
 * kuormita pääsäiettä, toisin kuin jo puretusta <img>-elementistä tehty, jonka selain kopioi pääsäikeellä.
 * Vanhemmissa selaimissa palautetaan tavallinen kuva.
 */
export async function loadBitmap(src: string): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      const res = await fetch(src);
      if (res.ok) return await createImageBitmap(await res.blob());
    } catch {
      /* kokeillaan tavallista kuvaa */
    }
  }
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}
