const CACHE = "pantomime-eitaa-v4-final";
const CORE = ["./", "./index.html", "./app.js", "./data/words.json", "./manifest.json"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    await Promise.all(CORE.map(async path => {
      try { const response = await fetch(path, {cache:"reload"}); if(response.ok) await cache.put(path,response); } catch(e) {}
    }));
    await self.skipWaiting();
  }));
});
self.addEventListener("activate", event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("pantomime-") && k !== CACHE).map(k => caches.delete(k)))).then(()=>self.clients.claim())
));
self.addEventListener("fetch", event => {
  const request=event.request, url=new URL(request.url);
  if(request.method!=="GET" || url.origin!==location.origin) return;
  if(request.mode==="navigate"){
    event.respondWith(fetch(request).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put("./index.html",copy));}
      return response;
    }).catch(()=>caches.match("./index.html")));
    return;
  }
  event.respondWith(caches.match(request).then(cached=>{
    const network=fetch(request).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(request,copy));}
      return response;
    });
    return cached || network.catch(()=>caches.match("./index.html"));
  }));
});
