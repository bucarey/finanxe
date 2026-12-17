// Finanxe: funciona sin internet. Primero intenta la red (para tener la última versión);
// si no hay conexión, usa la copia guardada. Los DATOS no pasan por aquí: viven en el equipo (IndexedDB).
const CACHE = "finanxe-v3";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const red = fetch(req).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
    return r;
  });
  const lento = new Promise((_, rej) => setTimeout(() => rej(new Error("lento")), 4000));
  e.respondWith(Promise.race([red, lento]).catch(() =>
    caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("./index.html")).then(r => r || red)));
});
