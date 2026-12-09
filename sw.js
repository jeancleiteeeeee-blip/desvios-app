/* Desvios de Linhas — funciona sem internet para abrir o app.
   Mapa e cálculo de rotas continuam precisando de internet. */
const CACHE = 'jotaguia-v11';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // mapa e rotas: sempre pela internet
  if (url.pathname.endsWith('.apk')) return; // instalador: baixa direto

  // Página: tenta a versão nova primeiro (atualização automática); sem internet, usa a guardada.
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html')) {
    e.respondWith(
      fetch(req).then(r => {
        const copy = r.clone();
        caches.open(CACHE).then(c => c.put('./index.html', copy));
        return r;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  // Ícones e manifesto: cache primeiro.
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
