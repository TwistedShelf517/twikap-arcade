// Service worker de la version web (PWA) : marche hors ligne, se met à jour tout seul
const C = 'twikap-v2';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && !k.startsWith('tmb')).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.bin')) return; // .bin : bâtiments de TwikapMaster, gardés par le jeu lui-même
  const isPage = e.request.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname.endsWith('/');
  if (isPage) {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
  } else {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; })));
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
