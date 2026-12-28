/** Onko latausruutu vielä näkyvissä (täysi lataus). Alasivujen 3D-timantin intro odottaa sen poistumista. */
export const preloaderState = {
  covering: false,
  /** Hetki (performance.now), jolloin latausruudun häivytys on valmis */
  clearAt: 0,
};
/** Peittääkö latausruutu vielä sivua (myös häivytyksen aikana) */
export const preloaderBusy = () => preloaderState.covering || performance.now() < preloaderState.clearAt;
