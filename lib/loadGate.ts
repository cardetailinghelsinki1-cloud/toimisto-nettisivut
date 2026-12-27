/**
 * Latausportti: raskaat 3D-näkymät ilmoittavat, että ne ovat tulossa (expect) ja kun ne ovat
 * valmiita (palautettu funktio). Latausanimaatio odottaa, kunnes kaikki ovat valmiita, jotta
 * varjostimet ja tekstuurit on käsitelty latausruudun takana eikä sivu nyi sen jälkeen.
 */
let pending = 0;
let lastChange = 0;

export const loadGate = {
  expect() {
    pending++;
    lastChange = performance.now();
    let done = false;
    return () => {
      if (done) return;
      done = true;
      pending = Math.max(0, pending - 1);
      lastChange = performance.now();
    };
  },
  /** Ei odottavia näkymiä, ja tilanne on pysynyt samana hetken (myöhemmin liittyvät ehtivät mukaan) */
  settled(now: number, quietMs = 400) {
    return pending === 0 && now - lastChange > quietMs;
  },
  get pending() {
    return pending;
  },
};
