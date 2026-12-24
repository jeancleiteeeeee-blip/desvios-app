/* Jota Guia — abre rápido e funciona sem internet.
   O mapa de fundo, o cálculo de rotas e o trânsito continuam precisando de internet.
   A versão (V) é trocada por ferramentas/versao.mjs. */
const V = '1226-22';
const CACHE = 'jotaguia-' + V;
const FIXO = 'jotaguia-fixo-1';   // bibliotecas e letras: não mudam entre versões
const VOZ = 'jotaguia-voz-1';     // motor da voz natural: baixa uma vez e fica guardado
const q = '?v=' + V;

// Sem estes o app não abre: a instalação só termina com todos guardados.
const BASE = ['./', 'linhas.js' + q, 'jgvoz.js' + q, 'guia/index.html' + q, 'guia/data.json' + q, 'manifest.webmanifest',
  'img/logo.webp', 'img/logo-peq.webp', 'img/nome.webp', 'icon-192.png'];
const LIBS = ['lib/leaflet.css?v=1.9.4', 'lib/leaflet.js?v=1.9.4', 'lib/jszip.js?v=3.10.1', 'fonts/fontes.css?v=1',
  'fonts/inter.woff2', 'fonts/poppins-500.woff2', 'fonts/poppins-600.woff2', 'fonts/poppins-700.woff2'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(BASE.map(u => new Request(u, { cache: 'no-cache' }))); // confere com o servidor, não usa cópia velha
    const f = await caches.open(FIXO);
    await Promise.all(LIBS.map(async u => { if (!(await f.match(u))) await f.add(u); }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  const manter = [CACHE, FIXO, VOZ];
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('jotaguia') && !manter.includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

/* Página: tenta a versão nova; se a rede não responder em 2,5 s, abre a guardada.
   A página nova não entra neste cache: ela chega junto com os arquivos dela, na instalação da versão nova. */
async function pagina(req) {
  const c = await caches.open(CACHE);
  const guardada = await c.match(new URL(req.url).pathname.includes('/guia/') ? 'guia/index.html' + q : './');
  const rede = fetch(req);
  if (!guardada) return rede;
  const espera = new Promise(ok => setTimeout(() => ok(guardada.clone()), 2500));
  return Promise.race([rede.then(r => r.ok ? r : guardada.clone(), () => guardada.clone()), espera]);
}

async function cachePrimeiro(req, nome) {
  const r = await caches.match(req);
  if (r) return r;
  const n = await fetch(req);
  if (n.ok && n.status === 200) (await caches.open(nome)).put(req, n.clone());
  return n;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Motor da voz natural (onnxruntime e piper): cache primeiro, para não baixar de novo
  if (/onnxruntime-web|piper-wasm/.test(url.href) && /cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|huggingface\.co/.test(url.host)) {
    e.respondWith(cachePrimeiro(req, VOZ));
    return;
  }
  if (url.origin !== location.origin) return;       // mapa, rotas e trânsito: sempre pela internet
  if (url.pathname.endsWith('.apk')) return;        // instalador: baixa direto
  if (req.mode === 'navigate') { e.respondWith(pagina(req)); return; }
  e.respondWith(cachePrimeiro(req, /\/(lib|fonts)\//.test(url.pathname) ? FIXO : CACHE));
});
