'use strict';
const prefix='au-fil-du-mois-'+new URL(self.registration.scope).pathname+'-';
const cacheName=prefix+'05e0c689de98';
const files=["DMSans_400Regular.ttf", "DMSans_700Bold.ttf", "LICENCE-Apache.txt", "OFL.txt", "PDFjs-LICENSE.txt", "app.js", "demarrer.html", "depart.js", "cadrage.js", "coffre.js", "francais-fin.bin", "francais.bin", "icon-192.png", "icon-512.png", "index.html", "lecteur.js", "lecture.js", "manifest.webmanifest", "marque.svg", "maskable.png", "moteur.js", "outils.js", "pdf.min.js", "pdf.worker.min.js", "pwa.js", "quotidien.js", "scanner.js", "style.css", "tesseract-core-lstm.js", "tesseract-core-lstm.wasm", "ticket.svg", "afdm-version.json", "courses.css", "courses.js", "courses.html", "ouvrir-courses.js", "releves.js", "prix-fr.json"];
const base=self.registration.scope;
const known=new Set(files.map(path=>new URL(path,base).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 for(let start=0;start<files.length;start+=5){
  const jobs=files.slice(start,start+5).map(async file=>{
   const url=new URL(file,base).href,r=await fetch(url,{cache:'reload',credentials:'omit'});
   if(!r.ok||r.redirected)throw Error('Fichier absent · '+file);
   if(file==='francais-fin.bin'||file==='francais.bin'||file.endsWith('.wasm')){
    const expected=file.endsWith('.wasm')?2855361:file==='francais-fin.bin'?3972885:1248107;
    if((await r.clone().arrayBuffer()).byteLength!==expected)throw Error('Moteur incomplet');
   }
   await cache.put(url,r)
  });
  await Promise.all(jobs)
 }
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('message',e=>{if(e.data?.type==='apply')self.skipWaiting()});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||!req.url.startsWith(base))return;
 u.search='';u.hash='';
 let key=u.href===base?new URL('index.html',base).href:u.href;
 if(!known.has(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName),r=await cache.match(key);
  if(r)return r;
  const response=await fetch(req);
  if(response.ok&&!response.redirected)await cache.put(key,response.clone());
  return response
 })())
});

