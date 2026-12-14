/* Service worker: guarda el juego para que funcione sin internet.
   Generado por tools/build-sw.py (no editar a mano). */
const CACHE = 'islas-__VERSION__';
const FILES = [
  __FILES__
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('islas-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Con internet: siempre la versión más nueva (y se guarda). Sin internet: la guardada.
  e.respondWith(caches.open(CACHE).then((c) =>
    fetch(req, { cache: 'no-cache' }).then((res) => { if (res.ok) c.put(req, res.clone()); return res; })
      .catch(() => c.match(req, { ignoreSearch: true }).then((hit) => hit || c.match('./')))));
});
