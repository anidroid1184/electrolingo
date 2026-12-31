// Guarda la app para usarla sin internet. Red primero, para que las versiones nuevas lleguen solas.
const C = 'electrolingo-2', F = ['./', 'index.html', 'style.css', 'main.js', 'lessons.js', 'stage.js', 'models.js', 'circuit.js', 'lib/three.module.min.js', 'lib/RoomEnvironment.js', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('electrolingo-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET') return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error()))); });
