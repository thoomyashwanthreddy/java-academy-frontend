/* Cache only explicitly public static learning reference. Never cache API, auth, learner routes or personalized responses. */
const CACHE="academy-public-v7-3-0";
const PUBLIC=["/offline.html","/academy-v6/offline-reading.json","/manifest.webmanifest","/academy-icon-192.png","/academy-icon-512.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(PUBLIC)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("academy-public-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=="GET"||url.origin!==self.location.origin)return;
 if(PUBLIC.includes(url.pathname)&&!url.search){event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)));return;}
 if(event.request.mode==="navigate"){event.respondWith(fetch(event.request).catch(()=>caches.match("/offline.html")));}
});
