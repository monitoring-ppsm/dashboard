const CACHE = "monitoring-v1";
const FILES = [
  "./", "./index.html", "./input.html", "./dashboard.html", "./tab-dashboard.html",
  "./target.html", "./pl.html", "./tracker.html", "./sales.html", "./arsip.html", "./manifest-monitoring.json", "./monitoring-192.png", "./monitoring-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(FILES.map(f => c.add(f))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

// Online: selalu ambil versi terbaru (data dashboard tetap live). Offline: pakai simpanan terakhir.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => { const salin = res.clone(); caches.open(CACHE).then(c => c.put(req, salin)); return res; })
      .catch(() => caches.match(req).then(m => m || caches.match("./index.html")))
  );
});
