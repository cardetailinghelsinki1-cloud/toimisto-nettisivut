/**
 * Syvyyskameran jaettu tila. Osiot voivat ohjata sitä (esim. GSAP:lla scrubattuna):
 *  - x, y: kameran sivuttais- ja pystysiirtymä (-1…1), jolloin avaruus liukuu sivulle
 *  - boost: lisävauhti eteenpäin (0…1), jolloin tähdet venyvät viiruiksi
 * DepthField lukee arvot joka ruudunpäivityksessä.
 */
export const depthCam = { x: 0, y: 0, boost: 0 };
