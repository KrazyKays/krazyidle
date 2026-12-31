// Service worker : jeu jouable hors connexion.
// Origine partagée (krazykays.github.io) : ne supprimer que les caches de ce jeu, reconnus à ce préfixe.
const PREFIX = 'echos-de-lignee-';
const CACHE = PREFIX + '0.2.1';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './index.html', './manifest.webmanifest', './icon.svg'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Les prototypes ne doivent pas prendre la place du jeu dans la page hors ligne.
  if (url.pathname.includes('/prototypes/')) return;
  if (req.mode === 'navigate') {
    // réseau d'abord pour toujours obtenir la dernière version
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  if (url.origin === location.origin || url.hostname.endsWith('gstatic.com') || url.hostname.endsWith('googleapis.com')) {
    // cache d'abord (les assets Vite sont hachés)
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })));
  }
});
