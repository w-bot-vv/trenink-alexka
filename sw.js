/* Offline cache. Verzi zvyš, když nahraješ novou verzi appky. */
const PREFIX = "trenink-alexka-";
const CACHE = PREFIX + "v4";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png?v=5", "./icon-192.png?v=5", "./icon-512.png?v=5"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Nejdřív síť (ať máš vždy aktuální verzi), při výpadku cache. */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        const copy = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return r;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html")))
  );
});
