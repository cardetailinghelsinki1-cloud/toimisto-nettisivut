# Tunnelin kuvasarjan uusiminen

Etusivun tunneli (public/media/tunneli/d ja /m) on renderöity nykyisestä 3D-tunnelista (components/three/TunnelScene.tsx, layer="walls").

1. Kopioi `page.tsx` ja `Capture.tsx` hetkeksi kansioon `app/kaappaus/` ja aja `npm run build && npx next start -p 3100`.
2. Kone: `node scripts/tunneli-kaappaus/kaappaa.js high 1920 1080 1 150 /tmp/tun/d`
3. Puhelin: `node scripts/tunneli-kaappaus/kaappaa.js low 390 844 1.25 120 /tmp/tun/m`
4. Muunna WebP-kuviksi (kone 1280×720, puhelin sellaisenaan, laatu 62) kansioihin public/media/tunneli/d ja /m.
5. Poista `app/kaappaus/`.
