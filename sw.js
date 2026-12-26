/* Lets the games open without internet. build.sh fills in the list of files and a number that changes when any of them does.
   A change is seen the second time that the games are opened.
   Other games on the same web address have their own saved files, so this only touches names that start with "patito-games-". */
const CACHE = "patito-games-d5fb58cffe", FILES = ["./", "games.webmanifest", "games/baby-math/index.html", "games/find-differences/index.html", "games/letter-tracing/index.html", "games/little-shop/index.html", "games/memory-cards/index.html", "games/monster-cafe/index.html", "games/music-maker/index.html", "games/plonk-town/index.html", "games/plonk-town/lib/3d-and-physics.js", "games/robot-commands/index.html", "games/save-christmas/index.html", "games/shape-builder/index.html", "games/sleepy-owl/index.html", "games/unicorn-maze/index.html", "games/word-match/index.html", "games/word-search/index.html", "icon-192.png", "icon-512.png", "web.js"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))));
});
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith("patito-games-") && name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => await (await caches.open(CACHE)).match(e.request, { ignoreSearch: true }) || fetch(e.request))());
});
