const CACHE='baton-manager-v1';
const SHELL=['./','./index.html','./Messenger/','./Messenger/index.html','./manifest.json','./firebase-config.js','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=e.request.url;
  if(url.includes('firestore.googleapis.com')||url.includes('identitytoolkit')||url.includes('googleapis.com/v1'))return; // let Firebase calls go straight to the network
  e.respondWith((async()=>{
    try{
      const res=await fetch(e.request);
      if(res&&(res.ok||res.type==='opaque')){const c=await caches.open(CACHE);c.put(e.request,res.clone())}
      return res;
    }catch(err){
      const c=await caches.match(e.request);
      if(c)return c;
      if(e.request.mode==='navigate')return caches.match('./index.html');
      throw err;
    }
  })());
});
