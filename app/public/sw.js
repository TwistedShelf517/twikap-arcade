// Service worker de la version web (PWA) : marche hors ligne, se met à jour tout seul
const C = 'twikap-v2';
self.addEventListener('install', e => self.skipWaiting());
// Remplis à la construction (scripts/sw-files.mjs) : F = empreinte de chaque image ou son, A = fichiers du code de cette version.
const F = {}, A = [];
const LISTE = 'twk-fichiers', chemin = u => decodeURIComponent(new URL(u).pathname.slice(new URL(self.registration.scope).pathname.length));
// À chaque nouvelle version : les images qui ont changé et le code des versions d'avant sortent du cache (on garde celui de la version précédente,
// une page encore ouverte peut en avoir besoin) ; le reste est conservé, rien n'est retéléchargé pour rien.
async function menage() {
  if (!A.length) return;
  const c = await caches.open(C), old = await c.match(LISTE).then(r => (r ? r.json() : {})).catch(() => ({})), F0 = old.F || {}, code = new Set([...A, ...(old.A || [])]);
  for (const r of await c.keys()) { const p = chemin(r.url); if (p === '' || p === LISTE || p.endsWith('.html')) continue; if (!(p in F ? F0[p] === F[p] : code.has(p))) await c.delete(r); }
  await c.put(LISTE, new Response(JSON.stringify({ F, A })));
}
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && !k.startsWith('tmb')).map(k => caches.delete(k)))).then(() => menage().catch(() => {})).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.bin')) return; // .bin : bâtiments de TwikapMaster, gardés par le jeu lui-même
  const isPage = e.request.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname.endsWith('/');
  if (isPage) {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
  } else {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request, chemin(e.request.url) in F ? { cache: 'no-cache' } : {}).then(r => { if (r.status === 200) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; })));
  }
});

// Notifications (iPhone / navigateur) : affichage et ouverture de l'appli
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (_) {}
  const n = d.notification || {}, data = d.data || {};
  if (data.sender && !data.from) data.from = data.sender;
  e.waitUntil(self.registration.showNotification(n.title || 'TWIKAP Arcade', {
    body: n.body || '', icon: 'icon.png', badge: 'icon.png', data,
    tag: data.type === 'msg' ? 'm' + (data.from || '') : (data.type || 't') + (data.from || ''), renotify: true
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const d = e.notification.data || {};
  const url = new URL('./?open=' + encodeURIComponent(d.type || '') + '&from=' + encodeURIComponent(d.from || '') + (d.code ? '&code=' + encodeURIComponent(d.code) : ''), self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) { c.postMessage({ twkOpen: d }); return c.focus(); }
    return clients.openWindow(url);
  }));
});
