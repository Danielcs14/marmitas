// Muda este número em cada versão. Só mexe nos ficheiros da app, nunca nos dados.
const V = 'marmitas-10';
const FILES = ['./', 'index.html', 'estilo.css', 'cor.js', 'app.js', 'mesa.js', 'comida.js', 'precos.js', 'cofre.js', 'extra.js', 'widget-iphone.js', 'calc.js', 'dados.js', 'estudos.js', 'manifest.webmanifest', 'icones/180.png', 'icones/192.png', 'icones/512.png', 'icones/m512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('marmitas-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => e.data === 'atualizar' && self.skipWaiting());
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
