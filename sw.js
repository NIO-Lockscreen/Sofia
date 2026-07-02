/* MiniMemory service worker – offline support.
   Bump CACHE when shipping changes so clients pick up the new version. */
const CACHE = "minimemory-v7";
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/styles.css",
  "/js/data.js",
  "/js/state.js",
  "/js/speech.js",
  "/js/feedback.js",
  "/js/spelling.js",
  "/js/emojiword.js",
  "/js/blend.js",
  "/js/listen.js",
  "/js/missing.js",
  "/js/memory.js",
  "/js/ui.js",
  "/js/fullscreen.js",
  "/js/main.js",
  "/manifest.webmanifest",
  "/icon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

// Stale-while-revalidate: serve from cache instantly, refresh in the background.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      // For navigations, fall back to the cached app shell when offline.
      if (req.mode === "navigate") {
        return cached || network.then((res) => res || caches.match("/index.html"));
      }
      return cached || network;
    })
  );
});
