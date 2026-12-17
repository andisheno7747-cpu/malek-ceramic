const V='app-202612172003', OFF='offline.html';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll([OFF,'icons/icon-192.png','fonts/Vazirmatn-Regular.woff2'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request, u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(/\/modir-|\.php|post\.html|post-data\.json|\.apk$/.test(u.pathname))return;
  const nav=r.mode==='navigate';
  e.respondWith(fetch(nav?new Request(r,{cache:'no-cache'}):r).then(res=>{
    if(res.ok&&res.type==='basic'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}
    return res;
  }).catch(()=>caches.match(r).then(m=>m||(nav?caches.match(OFF):Response.error()))));
});
