// Statistiques de visite anonymes (Google Analytics), seulement si le joueur accepte.
// Même fichier pour l'appli (importé par main.js) et pour le site (copié en public/stats.js par make-site.mjs).
(function () {
  if (window.TWKStats) return;
  var ID = 'G-LQPT89HNVB', K = 'twk_stats', MAX = 395 * 864e5, SITE = 'https://twistedshelf517.github.io/twikap-arcade/';
  var started = false, q = [], box = null;

  function choice() {
    try { var v = JSON.parse(localStorage.getItem(K) || 'null'); if (v && Date.now() - v.t < MAX) return v.c; } catch (e) {}
    return null; // pas encore choisi, ou choix de plus de 13 mois : on redemande
  }
  function start() {
    if (started) return; started = true; window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 34128000, page_title: document.title });
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
    q.splice(0).forEach(function (a) { window.gtag.apply(null, a); });
  }
  function dropCookies() {
    var h = location.hostname;
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) ['', '; domain=' + h, '; domain=.' + h].forEach(function (d) { document.cookie = n + '=; Max-Age=0; path=/' + d; });
    });
  }
  function set(c) {
    try { localStorage.setItem(K, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {}
    hide();
    if (c === 'oui') { start(); if (window['ga-disable-' + ID]) window['ga-disable-' + ID] = false; }
    else { window['ga-disable-' + ID] = true; dropCookies(); }
    try { window.dispatchEvent(new Event('twkstats')); } catch (e) {}
  }
  function track(name, p) {
    if (choice() !== 'oui') return;
    var a = ['event', name, p || {}];
    if (started && window.gtag) window.gtag.apply(null, a); else q.push(a);
  }
  // un « écran » de l'appli (jeu, roue, boutique…) compté comme une page vue : visible dans « Temps réel »
  function screen(title, id) { track('page_view', { page_title: title, page_location: location.href.split('#')[0] + '#' + (id || title) }); }

  function hide() { if (box) { box.remove(); box = null; } }
  var T = function (s) { return window.__t ? window.__t(s) : s; };
  function banner(force) {
    if (box || (!force && choice() !== null)) return;
    box = document.createElement('div'); box.className = 'twkst'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', T('Statistiques anonymes'));
    box.innerHTML = '<style>.twkst{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483000;width:min(440px,calc(100% - 24px));box-sizing:border-box;background:#161628;color:#e8e8f4;border:1px solid #34345a;border-radius:18px;padding:14px 14px 12px;font:14px/1.42 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 14px 44px #000b;animation:twkst .35s ease-out;text-align:left}' +
      '@keyframes twkst{from{opacity:0;transform:translate(-50%,24px)}}.twkst b{display:block;font-size:15px;margin-bottom:4px;color:#fff}.twkst a{color:#7dd3fc}' +
      '.twkst .twkb{display:flex;gap:8px;margin-top:11px}.twkst button{flex:1;border:1px solid #4a4a78;border-radius:12px;padding:11px 8px;background:#26264a;color:#fff;font:700 14px system-ui,-apple-system,sans-serif;cursor:pointer}.twkst button:active{transform:scale(.97)}</style>' +
      T('<b>📊 Statistiques anonymes</b>On aimerait compter les visites et les jeux lancés pour améliorer TWIKAP (Google Analytics, avec des cookies). Tu peux changer d’avis quand tu veux. ') +
      '<a href="' + SITE + (document.documentElement.lang === 'fr' ? 'confidentialite' : 'privacy') + '.html#stats" target="_blank" rel="noopener">' + T('En savoir plus') + '</a>' +
      T('<div class="twkb"><button type="button" data-c="non">Refuser</button><button type="button" data-c="oui">Accepter</button></div>');
    box.addEventListener('click', function (e) { var b = e.target.closest('button[data-c]'); if (b) { e.stopPropagation(); set(b.dataset.c); } });
    document.body.appendChild(box);
  }

  window.TWKStats = { choice: choice, set: set, track: track, screen: screen, banner: banner, hide: hide };
  if (choice() === 'oui') start();
})();
