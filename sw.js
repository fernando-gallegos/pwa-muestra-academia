/* Service worker del kit PWA. Cambia VERSION al editar cualquier archivo del sitio. */
const VERSION = 'v1';
const CACHE = 'horizonte-' + VERSION;
const PRECACHE = [
  './', './index.html', './cursos.html', './horarios.html', './nosotros.html', './contacto.html',
  './offline.html', './css/estilo.css', './js/app.js', './manifest.webmanifest',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      // Si falta un icono PNG no debe romper la instalación del resto.
      .then((c) => Promise.all(PRECACHE.map((u) => c.add(u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('horizonte-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  // Páginas: red primero (contenido fresco), si falla -> caché -> página sin conexión.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copia = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copia));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./offline.html')))
    );
    return;
  }

  // Recursos: caché primero y actualización en segundo plano.
  e.respondWith(
    caches.match(req).then((cacheado) => {
      const red = fetch(req)
        .then((res) => {
          if (res.ok) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
          return res;
        })
        .catch(() => cacheado);
      return cacheado || red;
    })
  );
});
