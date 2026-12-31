const CACHE = "your-turn-f7ad1934";
const FILES = ["./", "manifest.json", "yourturn-icon-192.png", "yourturn-icon-512.png", "yourturn-icon-maskable.png", "yourturn-icon-apple.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.add(new Request("./", { cache: "reload" }));
    await Promise.allSettled(FILES.slice(1).map(f => c.add(new Request(f, { cache: "reload" }))));
  }).then(() => self.skipWaiting()));
});
/* the other games live on the same address: only old copies of this one are removed.
   if an older version was open, it is reloaded so the new one shows straight away */
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const old = (await caches.keys()).filter(n => n.startsWith("your-turn-") && n != CACHE);
    await Promise.all(old.map(n => caches.delete(n)));
    await self.clients.claim();
    if (old.length) for (const w of await self.clients.matchAll({ type: "window" })) w.navigate(w.url).catch(() => {});
  })());
});
/* opening the app: newest version from the internet, or the saved copy if offline or slower than 3 seconds */
const newest = async (c, saved) => {
  const net = fetch(new Request("./", { cache: "no-store" })).then(async r => {
    if (!r.ok) throw 0;
    await c.put("./", r.clone());
    return r;
  });
  if (!saved) return net;
  return Promise.race([net.catch(() => saved), new Promise(ok => setTimeout(ok, 3000, saved))]);
};
self.addEventListener("fetch", e => {
  if (e.request.method != "GET" || new URL(e.request.url).origin != location.origin) return;
  const page = e.request.mode == "navigate";
  e.respondWith(caches.open(CACHE).then(async c => {
    const saved = await c.match(page ? "./" : e.request, { ignoreSearch: true });
    return page ? newest(c, saved) : saved || fetch(e.request);
  }));
});
