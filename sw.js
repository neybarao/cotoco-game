// Service worker do Cotoco: funciona offline e atualiza sozinho quando sai versao nova.
const VERSION = new URL(self.location).searchParams.get('v') || 'dev';
const CACHE = 'cotoco-' + VERSION;
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'cotoco.png',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png',
  'sprites/cotoco_idle.png', 'sprites/cotoco_run.png', 'sprites/cotoco_jump.png', 'sprites/cotoco_throw.png',
  'sprites/cotoco_hurt.png', 'sprites/cotoco_victory.png', 'sprites/ink.png', 'sprites/ctrlz.png', 'sprites/clip.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('cotoco-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.url.includes('version.json')) return; // sempre da rede
  if (req.mode === 'navigate') {
    // pagina: rede primeiro, cache se estiver offline
    e.respondWith(fetch(req).then(r => { caches.open(CACHE).then(c => c.put(req, r.clone())); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  // arquivos: cache primeiro
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
  })));
});
