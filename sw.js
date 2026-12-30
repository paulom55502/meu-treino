// Service worker: funciona offline. Ao mudar o app, troque o numero da versao.
const CACHE = 'meu-treino-v2';
const BASE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
// Mostra o que esta em cache e atualiza em segundo plano
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(e.request).then(hit => {
        const net = fetch(e.request).then(r => {
          if (r && (r.ok || r.type === 'opaque')) cache.put(e.request, r.clone());
          return r;
        }).catch(() => hit);
        return hit || net;
      })
    )
  );
});
