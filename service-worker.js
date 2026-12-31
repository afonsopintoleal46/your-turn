const CACHE = "your-turn-9429aca2";
const FILES = ["./", "manifest.json", "yourturn-icon-192.png", "yourturn-icon-512.png", "yourturn-icon-maskable.png", "yourturn-icon-apple.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.add(new Request("./", { cache: "reload" }));
    await Promise.allSettled(FILES.slice(1).map(f => c.add(new Request(f, { cache: "reload" }))));
  }).then(() => self.skipWaiting()));
});
/* the other games live on the same address: only old copies of this one are removed */
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("your-turn-") && n != CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
/* opens straight from the phone; a new version is picked up in the background for the next time */
self.addEventListener("fetch", e => {
  if (e.request.method != "GET" || new URL(e.request.url).origin != location.origin) return;
  const page = e.request.mode == "navigate";
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(page ? "./" : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
