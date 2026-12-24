const V='gochang-3d-2',F=['./','index.html','app.js','places.js','library.js','data.js','three.min.js','OrbitControls.js','manifest.json','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('gochang-3d-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// 새 판을 먼저 찾고, 연결이 없을 때만 저장해 둔 것을 씁니다.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
