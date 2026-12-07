const V='prontuarios-v1';
const SHELL=['./','./index.html','./manifest.webmanifest','./jszip.min.js','./icon-192.png','./icon-512.png','./icon-180.png'];
const CDN=['https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Source+Serif+4:wght@400;600&display=swap'];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(V);
    await c.addAll(SHELL);
    await Promise.allSettled(CDN.map(u=>fetch(u).then(r=>{if(r.ok||r.type==='opaque')return c.put(u,r)})));
    self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k!==V)await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const ok=url.origin===location.origin||/(^|\.)cdnjs\.cloudflare\.com$|fonts\.googleapis\.com$|fonts\.gstatic\.com$/.test(url.hostname);
  if(!ok)return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const hit=await c.match(req,{ignoreSearch:false})||(req.mode==='navigate'?await c.match('./index.html'):null);
    const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const r=await net;
    return r||new Response('Sem conexão e recurso ainda não guardado.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
  })());
});
