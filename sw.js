const V='gochang-3d-6',F=['./','index.html','app.js','places.js','library.js','data.js','three.min.js','OrbitControls.js','manifest.json','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(async k=>{const old=k.filter(n=>n.startsWith('gochang-3d-')&&n!==V);await Promise.all(old.map(n=>caches.delete(n)));await self.clients.claim();if(old.length)for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{})})));
// 화면을 여는 요청(navigate)에는 no-cache가 먹지 않아 브라우저가 10분까지 보관한 옛 화면을 내줍니다. 주소로 새로 요청해 늘 새 판을 확인합니다.
// 옛 판을 띄워 둔 화면은 새 판으로 한 번 다시 엽니다. 새 판을 먼저 찾고, 연결이 없을 때만 저장해 둔 것을 씁니다.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request.mode=='navigate'?e.request.url:e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
