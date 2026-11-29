// Service worker do Cotoco: funciona offline e atualiza sozinho quando sai versao nova.
const VERSION = new URL(self.location).searchParams.get('v') || 'dev';
const CACHE = 'cotoco-' + VERSION;
const FILES = [/*FILES*/'./', 'index.html', 'manifest.webmanifest', 'icons/apple-touch-icon.png', 'icons/favicon-32.png', 'icons/icon-192.png', 'icons/icon-512.png', 'sprites/bg_world1.jpg', 'sprites/buttons.png', 'sprites/clip.png', 'sprites/cotoco_groove.png', 'sprites/cotoco_hurt.png', 'sprites/cotoco_idle.png', 'sprites/cotoco_jump.png', 'sprites/cotoco_run.png', 'sprites/cotoco_throw.png', 'sprites/cotoco_victory.png', 'sprites/ctrlz.png', 'sprites/drop.png', 'sprites/drop_hang.png', 'sprites/hud.png', 'sprites/ink.png', 'sprites/jar.png', 'sprites/logo.png', 'sprites/screen_gameover.jpg', 'sprites/screen_title.jpg', 'sprites/screen_victory.jpg', 'sprites/sprites.json', 'sprites/tack.png', 'sprites/tile_g_fill.png', 'sprites/tile_g_l.png', 'sprites/tile_g_m.png', 'sprites/tile_g_r.png', 'sprites/tile_p_l.png', 'sprites/tile_p_m.png', 'sprites/tile_p_r.png', 'sprites/tile_prop.png', 'sprites/tile_spikes.png'];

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
