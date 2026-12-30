const CACHE = "devora-v2";
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.add(new Request("/offline.html", { cache: "reload" }))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok && !res.redirected) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
    }
    return res;
  }).catch(async () => {
    const saved = await caches.match(e.request, { ignoreSearch: true });
    if (saved) return saved;
    if (e.request.mode === "navigate") return (await caches.match("/offline.html", { ignoreSearch: true })) || Response.error();
    return Response.error();
  }));
});
