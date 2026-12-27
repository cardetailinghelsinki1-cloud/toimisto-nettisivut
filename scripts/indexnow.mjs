// IndexNow: ilmoittaa Bingille (ja sitä kautta ChatGPT:n haulle) sekä muille IndexNow-hakukoneille sivuston osoitteet heti.
// Aja julkaisun jälkeen, kun sisältö on muuttunut: node scripts/indexnow.mjs
const host = "northglassdigital.fi";
const key = "7f58013f1a5e8ddedcad403939e56e8e"; // julkinen avain, sama kuin tiedostossa public/7f58013f1a5e8ddedcad403939e56e8e.txt
const xml = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const r = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log(`IndexNow: ${urlList.length} osoitetta, vastaus ${r.status}`);
