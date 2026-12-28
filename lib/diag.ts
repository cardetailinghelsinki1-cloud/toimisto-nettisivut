/**
 * VÄLIAIKAINEN mittaustila (?diag=1): sivu ladataan useita kertoja uudelleen, ja joka kerralla yksi
 * epäilty kuormittaja kytketään pois. Kytkimet asetetaan html-elementtiin ennen ensimmäistä piirtoa.
 */
export const diagOff = (k: string) => typeof document !== "undefined" && document.documentElement.hasAttribute(`data-d-${k}`);

/** Mittauksen vaiheet: ensimmäinen vain lämmittää (ei mitata), sitten kytkimet yksi kerrallaan */
export const DIAG_PLAN: string[][] = [
  ["prime"],
  [],
  ["blur"],
  ["decor"],
  ["depth"],
  ["text"],
  ["lenis"],
  ["gemlite"],
  ["warm"],
  ["blur", "decor", "depth", "text", "lenis"],
  ["gem"],
  [],
];

export const diagInitScript = `try{var P=${JSON.stringify(DIAG_PLAN)};var s=sessionStorage;var q=new URLSearchParams(location.search);if(q.get("diag")==="1"&&s.getItem("dg")===null)s.setItem("dg","0");var i=s.getItem("dg");if(i!==null){i=+i;if(i<P.length){var r=document.documentElement;r.dataset.diag=String(i);P[i].forEach(function(k){r.setAttribute("data-d-"+k,"1")})}else{s.removeItem("dg");document.documentElement.dataset.diag=String(P.length)}}}catch(e){}`;
