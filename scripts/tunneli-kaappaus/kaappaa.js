/* eslint-disable @typescript-eslint/no-require-imports -- Node-apuskripti */
const {chromium}=require('playwright');const fs=require('fs');
const [,,tier,w,h,dsf,n,out,only]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+dsf});
await p.goto('http://localhost:3100/kaappaus?tier='+tier);await p.waitForFunction(()=>window.__ready===true,null,{timeout:180000});
fs.mkdirSync(out,{recursive:true});const N=+n;const t0=Date.now();
const idx=only?only.split(',').map(Number):[...Array(N).keys()];
// rengasrotaatio kertyy edistymisen mukaan: käydään kaikki ruudut järjestyksessä
for(let i=0;i<N;i++){const pr=i/(N-1);const url=await p.evaluate(([pr])=>window.__frame(pr,4+pr*10),[pr]);
 if(idx.includes(i))fs.writeFileSync(`${out}/${String(i).padStart(3,'0')}.png`,Buffer.from(url.split(',')[1],'base64'));}
console.log('ms/frame',(Date.now()-t0)/N);await b.close()})()
