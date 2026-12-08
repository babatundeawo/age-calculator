/* Service worker. __BUILD__ is replaced with the commit id by the deploy workflow,
   so every deployment gets a fresh cache and old caches are removed. */
const CACHE = "age-calculator-__BUILD__";
const SHELL = ["./", "./index.html", "./offline.html", "./styles.css", "./app.js", "./theme.js",
  "./manifest.webmanifest", "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("age-calculator-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => { if (event.data === "SKIP_WAITING") self.skipWaiting(); });

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req, { ignoreSearch: true });
    const network = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
    if (cached) { network.catch(() => {}); return cached; }
    try { return await network; }
    catch (e) {
      if (req.mode === "navigate") return (await cache.match("./offline.html")) || Response.error();
      return Response.error();
    }
  })());
});
