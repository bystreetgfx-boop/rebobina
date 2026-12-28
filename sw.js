// Permite abrir las cintas sin conexión después de la primera visita.
// Siempre intenta primero la red, para que los cambios lleguen solos.
const CAJA = 'rebobina-1';
const FUERA = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

const MODULOS = ['app', 'config', 'preguntas', 'etiquetas', 'pegatinas', 'almacen', 'lectura', 'medios', 'lector', 'hija', 'escena'];
const BASICO = [
  './', 'cinta/', 'css/rebobina.css', ...MODULOS.map((n) => `js/${n}.js`),
  'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js',
];

// Se guarda todo en la primera visita. Si algo falla, todo sigue funcionando con conexión.
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CAJA).then((c) => Promise.allSettled(BASICO.map((u) => c.add(u)))));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const externo = FUERA.includes(url.hostname);
  if (url.origin !== location.origin && !externo) return;

  e.respondWith((async () => {
    const caja = await caches.open(CAJA);
    const guardada = await caja.match(e.request, { ignoreSearch: !externo });
    if (externo && guardada) return guardada;
    try {
      const r = await fetch(e.request);
      if (r.ok || r.type === 'opaque') caja.put(e.request, r.clone());
      return r;
    } catch (err) {
      if (guardada) return guardada;
      throw err;
    }
  })());
});
