const CACHE_NAME = "sensor-review-v3";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/style.css",
  "./assets/math-render.js",
  "./assets/diagrams.js",
  "./assets/simulators.js",
  "./assets/app.js",
  "./data/meta.js",
  "./data/ch00.js",
  "./data/ch01.js",
  "./data/ch02.js",
  "./data/ch03.js",
  "./data/ch04.js",
  "./data/ch05.js",
  "./data/ch06.js",
  "./data/ch07.js",
  "./data/ch08.js",
  "./data/ch09.js",
  "./data/ch10.js",
  "./data/ch11.js",
  "./data/ch12.js",
  "./data/ch13.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      const network = fetch(e.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
