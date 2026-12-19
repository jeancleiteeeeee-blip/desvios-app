/* Desvios de Linhas — funciona sem internet para abrir o app.
   Mapa e cálculo de rotas continuam precisando de internet. */
const CACHE = 'jotaguia-v27';
const VOZ = 'jotaguia-voz-1'; // motor da voz natural: baixa uma vez e fica guardado
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './jgvoz.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== VOZ).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Motor da voz natural (onnxruntime e piper): cache primeiro, para não baixar de novo
  if (/onnxruntime-web|piper-wasm/.test(url.href) && /cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|huggingface\.co/.test(url.host)) {
    e.respondWith(caches.open(VOZ).then(c => c.match(req).then(r => r || fetch(req).then(n => { if (n.ok) c.put(req, n.clone()); return n; }))));
    return;
  }
  if (url.origin !== location.origin) return; // mapa e rotas: sempre pela internet
  if (url.pathname.endsWith('.apk')) return; // instalador: baixa direto

  // Páginas e dados das linhas: versão nova primeiro; sem internet, a guardada.
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html') || url.pathname.endsWith('.json')) {
    e.respondWith(
      fetch(req).then(r => {
        if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return r;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
    );
    return;
  }
  // Ícones e manifesto: cache primeiro.
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
