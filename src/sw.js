// Cache only the build's static files, never profiles, games or API responses.
const prefix = "chess-lab-shell-" + self.registration.scope + "-";
const version = prefix + "__REVISION__";
const file = (path) => new URL(path, self.registration.scope).href;
const assets = [
  "index.html",
  "icon-192.png",
  "icon-512.png",
  "manifest.webmanifest",
].map(file);
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          assets.map((url) => new Request(url, { cache: "reload" })),
        ),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== version) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  url.search = "";
  const target = url.href === file("./") ? assets[0] : url.href;
  if (!assets.includes(target)) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(version);
      const saved = await cache.match(target);
      if (e.request.mode !== "navigate" && saved) return saved;
      try {
        const response = await fetch(e.request);
        if (response.ok || !saved) return response;
      } catch {
        if (!saved) return Response.error();
      }
      return saved;
    })(),
  );
});
