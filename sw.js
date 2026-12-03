hereconst V='dubai-v5',CORE=['./','index.html','manifest.json','icon.svg'],
LIBS=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(async c=>{await c.addAll(CORE);
 await Promise.all(LIBS.map(u=>fetch(new Request(u,{mode:'no-cors'})).then(r=>c.put(u,r)).catch(()=>{})))}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
 if(new URL(q.url).origin===location.origin){
  e.respondWith(fetch(q).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(q,cp));return r}).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))
 }else{
  e.respondWith(caches.match(q).then(r=>r||fetch(q).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(q,cp));return res})))}});
