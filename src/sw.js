// Cache hors ligne : coquille du site au premier passage, textes au fil des lectures.
const V = 'khizana-__VER__', T = 'khizana-textes';
const SHELL = ['./', 'assets/app.js', 'assets/style.css', 'data/catalog.json', 'assets/fonts/ysabeau-latin-wght-normal.woff2', 'assets/fonts/ysabeau-latin-ext-wght-normal.woff2', 'assets/fonts/amiri-arabic-400-normal.woff2', 'assets/fonts/amiri-arabic-700-normal.woff2', 'assets/fonts/aref-ruqaa-arabic-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('khizana-') && n !== V && n !== T).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/data\/(t|fr)\//.test(u.pathname)) { e.respondWith(caches.open(T).then(async c => { const h = await c.match(e.request), f = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }); if (h) { f.catch(() => 0); return h; } return f; })); return; }
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(V).then(c => c.put(e.request, k)); } return r; }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || caches.match('./'))); return; }
  e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(V).then(c => c.put(e.request, k)); } return r; })));
});
