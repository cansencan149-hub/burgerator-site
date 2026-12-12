// Burgerator ana ekran uygulaması: sayfa her zaman önce internetten gelir (fiyat/saat güncel kalsın).
// İnternet yoksa son açılan sayfa gösterilir. Sipariş API'si (workers.dev) hiç önbelleğe alınmaz.
const ONBELLEK = "burgerator-v1";
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== ONBELLEK).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const k = res.clone(); caches.open(ONBELLEK).then(c => c.put("/", k)); }
      return res;
    }).catch(() => caches.match("/").then(m => m || Response.error())));
  }
});
