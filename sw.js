// Guarda o app no aparelho para abrir sem internet. Nenhum dado seu passa por aqui.
const CACHE = 'patrimonio-v3';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('patrimonio-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const chave = e.request.mode === 'navigate' ? 'index.html' : e.request;
    const salvo = await c.match(chave);
    const rede = fetch(e.request.url, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(chave, r.clone()); return r; });
    if (salvo) { e.waitUntil(rede.catch(() => {})); return salvo; }
    return rede;
  }));
});
