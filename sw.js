const CACHE='uf27-v54';
const optional=['manifest.webmanifest','icon-192.png','icon-512.png',
  'sunset-stadium.mp3','calm-horizon.mp3','evening-lights.mp3'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.add(new Request('./index.html',{cache:'reload'}));
  await Promise.allSettled(optional.map(file=>cache.add(new Request('./'+file,{cache:'reload'}))));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('uf27-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  const response=fetch(req,{cache:'no-store'});
  event.waitUntil(response.then(r=>{
    if(r.ok&&r.status!==206){
      const copy=r.clone();
      return caches.open(CACHE).then(cache=>cache.put(req,copy));
    }
  }).catch(()=>{}));
  event.respondWith(response.catch(async()=>{
    const cache=await caches.open(CACHE);
    return await cache.match(req)||(req.mode==='navigate'&&await cache.match('./index.html'))||Response.error();
  }));
});
