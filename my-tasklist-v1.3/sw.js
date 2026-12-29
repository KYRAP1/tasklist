const C='tasklist-v1.4',B='https://www.gstatic.com/firebasejs/10.12.2/';
const FILES=['./','index.html','manifest.json','firebase-config.js','sync.js','icon-192.png','icon-512.png',B+'firebase-app-compat.js',B+'firebase-auth-compat.js',B+'firebase-firestore-compat.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n))))));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&!u.href.startsWith(B))||u.pathname.startsWith('/__/'))return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
