// Eerst het net, zodat iedereen de nieuwste versie krijgt. Zonder internet opent de laatst geladen versie.
const KAST='veiling-d00c099ed86d',VAST=['./','app.bin','icoon-192.png','manifest.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(KAST).then(c=>c.addAll(VAST.map(x=>new Request(x,{cache:'no-cache'})))).then(()=>skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(x=>x.startsWith('veiling-')&&x!==KAST).map(x=>caches.delete(x)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/versie.txt'))return
 const sleutel=e.request.mode==='navigate'?'./':e.request
 e.respondWith((async()=>{
  const c=await caches.open(KAST),oud=()=>c.match(sleutel)
  // Bij slecht bereik niet eindeloos wachten als er een bewaarde versie is.
  const net=fetch(e.request).then(r=>{if(r.ok)e.waitUntil(c.put(sleutel,r.clone()));return r})
  const traag=new Promise(k=>setTimeout(k,6000)).then(oud)
  try{return await Promise.race([net,traag])||await net}catch{return await oud()||Response.error()}
 })())
})
