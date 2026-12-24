/**
 * Etusivun tunnelin aikajana skrollin edistymisen mukaan (0–1).
 * Sama aikajana ohjaa sekä 3D-näkymää että sen päällä olevaa tekstiä.
 * Tämä tiedosto ei tuo three.js:ää, joten sen voi tuoda myös kevyisiin komponentteihin.
 */
export const TUNNEL = {
  /** Lauseiden 01–04 näkyvyysikkunat */
  phrases: [
    [0.09, 0.24],
    [0.28, 0.42],
    [0.46, 0.6],
    [0.64, 0.77],
  ] as [number, number][],
  /** Logon partikkelit ladataan, kun tästä on ohitettu */
  logoMount: 0.3,
  /** Partikkelit alkavat kerääntyä logoksi */
  form: 0.67,
  /** Kamera saapuu renkaan eteen */
  arrive: 0.79,
  /**
   * Askelluksen pysähdyspaikat: alku, jokaisen lauseen keskikohta ja logo.
   * Yksi skrollaus (kuinka suuri tahansa) vie vain seuraavaan pysähdykseen.
   * Viimeisen pysähdyksen jälkeen skrollaus on taas vapaata.
   */
  stops: [0, 0.165, 0.35, 0.53, 0.705, 0.85] as number[],
  /** Logo reagoi hiireen / kosketukseen tällä välillä */
  interactive: [0.74, 0.91] as [number, number],
  /** "Vie hiiri päälle" -vihje */
  hint: [0.79, 0.89] as [number, number],
  /** Lopetus: tunneli häipyy, logo kasvaa ja himmenee – päättyy täsmälleen heron loppuun, jotta seuraava osio alkaa heti */
  outro: [0.915, 1] as [number, number],
};

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Pehmeä siirtymä välillä a–b (0 → 1). */
export function smooth(a: number, b: number, x: number) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
