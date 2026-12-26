// 버젯 오프라인 지원: 앱 파일만 저장합니다. 가계부 기록은 여기서 다루지 않아요(기기 안 localStorage에만 있어요).
const CACHE='chagok-v25';
const CORE=['./','index.html','manifest.webmanifest','icons/apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  // 앱 화면: 인터넷이 되면 새 버전, 안 되면 저장된 버전
  if(r.mode==='navigate'||(u.origin===location.origin&&u.pathname.endsWith('index.html'))){
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put('index.html',c));return res}).catch(()=>caches.match('index.html')));return}
  // 아이콘·글꼴: 저장된 것 먼저
  if(u.origin===location.origin||u.hostname==='cdn.jsdelivr.net'){
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res})))}});
