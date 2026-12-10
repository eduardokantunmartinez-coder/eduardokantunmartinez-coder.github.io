// Guarda la app y sus datos para usarla sin internet.
// La página y el código se piden primero a la red (si hay) para recibir las mejoras; los datos se sirven del equipo.
const V = 'nexo-v7';
const BASE = ['./', 'index.html', 'app.js', 'recursos.js', 'alternativas.js', 'pdf.js', 'figuras.js', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png', 'data/catalogo.json'];
const DATOS = [1, 2, 3, 4, 5, 6].flatMap(g => ['data/textos-' + g + '.json', 'data/libros-' + g + '.json']);
const CODIGO = /(\/|index\.html|\.js)$/;
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE).then(() => Promise.allSettled(DATOS.map(u => c.add(u)))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const guarda = res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return res; };
  if (CODIGO.test(u.pathname)) { e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(guarda).catch(() => caches.match(e.request, { ignoreSearch: true }))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(guarda)));
});
