// Guarda o app no celular para abrir sem internet. A cada publicação, troque VERSION.
const VERSION = 'compras-v1';
const APP_FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'icons/icon-192.png', 'icons/icon-512.png',
  'js/app.js', 'js/demo.js',
  'js/core/texto.js', 'js/core/setores.js', 'js/core/lista.js', 'js/core/casa.js', 'js/core/gastos.js',
  'js/data/armazem.js',
  'js/ui/dom.js', 'js/ui/lista.js', 'js/ui/conferir.js', 'js/ui/gastos.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(APP_FILES.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
