// 1) Pour tout le monde : quand l'appli plante, l'erreur technique part au serveur (sans joueur, e-mail ni adresse) → Admin › Plantages.
// 2) Surveillance du démarrage (appli téléphone, téléphone du fondateur seulement : accès admin).
// Si l'appli reste bloquée sur l'écran de démarrage, ou si une nouvelle version ne se charge pas,
// un rapport automatique part par le même chemin que « Signaler un bug » (e-mail au fondateur) :
// étapes atteintes, erreurs de chargement, versions installées par la mise à jour web (Capgo).
// Fichier séparé (et pas script dans la page) : la protection CSP n'autorise que nos fichiers.
(function () {
  var W = window, t0 = Date.now(), E = (W.__twkBootErr = []), seen = 0;
  var sec = function () { return ((Date.now() - t0) / 1000).toFixed(1) + ' s'; };
  var add = function (s) { if (E.length < 12) E.push(sec() + ' ' + String(s).slice(0, 190)); };
  W.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t !== W && (t.src || t.href)) add('fichier non chargé : ' + String(t.src || t.href).split('/').pop());
    else { add('erreur : ' + e.message + ' (' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ')'); plante(e.message, (e.error && e.error.stack) || String(e.filename || '').split('/').pop() + ':' + e.lineno + ':' + e.colno); }
  }, true);
  W.addEventListener('unhandledrejection', function (e) { var r = e.reason; add('promesse : ' + ((r && (r.message || r.code)) || r)); if (r && r.stack && !r.code) plante(r.message, r.stack); });

  // coupures de réseau, sons et vidéos interrompus : pas des plantages
  var RIEN = /ResizeObserver|^Script error|fetch|network|load failed|offline|abort|interrupted|NotAllowed|not allowed|unavailable|timeout|timed out|quota|IndexedDB|connection/i, envoyes = 0;
  function plante(msg, pile) {
    try {
      msg = String(msg || '').slice(0, 200); pile = String(pile || '').replace(msg, '').split('\n').filter(function (l) { return /:\d+/.test(l); }).slice(0, 8).map(function (l) { return l.trim().replace(/^at /, '').replace(/(https?|capacitor|file):\/\/[^\s)]*\//g, ''); }).join('\n').slice(0, 700);
      if (!msg || RIEN.test(msg) || envoyes >= 3 || navigator.onLine === false || /^(localhost|127\.)/.test(location.hostname) && !(W.Capacitor && W.Capacitor.isNativePlatform && W.Capacitor.isNativePlatform())) return;
      // une même erreur : une fois par jour et par téléphone
      var cle = msg + '|' + pile.split('\n')[0], jour = new Date().toISOString().slice(0, 10), vu = {};
      try { vu = JSON.parse(localStorage.getItem('twk_crash') || '{}'); } catch (_) {}
      if (vu.j !== jour) vu = { j: jour, l: [] };
      if (vu.l.indexOf(cle) >= 0 || vu.l.length >= 10) return;
      vu.l.push(cle); envoyes++; try { localStorage.setItem('twk_crash', JSON.stringify(vu)); } catch (_) {}
      var ua = navigator.userAgent, os = (/Android [\d.]+/.exec(ua) || /OS \d+[_\d]* like Mac/.exec(ua) || /Windows|Mac OS X|Linux/.exec(ua) || ['?'])[0].replace(' like Mac', '').replace(/_/g, '.').replace(/^OS/, 'iOS'), nv = (/Chrome\/\d+/.exec(ua) || /Version\/[\d.]+/.exec(ua) || ['?'])[0].replace('/', ' ');
      var natif = !!(W.Capacitor && W.Capacitor.isNativePlatform && W.Capacitor.isNativePlatform());
      fetch('https://twistedshelf517.github.io/twikap-arcade/push.json').then(function (x) { return x.json(); }).then(function (p) {
        if (p && p.url) return fetch(p.url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type: 'crash', m: msg, s: pile, v: W.__twkV || '?', p: natif ? 'android' : /iPhone|iPad/.test(ua) ? 'iphone' : 'web', e: W.__twkEcran || 'démarrage', o: os + ' · ' + nv }) });
      }).catch(function () {});
    } catch (_) {}
  }

  W.__twkReport = function (why) {
    var C = W.Capacitor, adm = '';
    try { adm = localStorage.getItem('twk_admin') || ''; } catch (_) {}
    if (!adm || W.__twkReported || !(C && C.isNativePlatform && C.isNativePlatform() && C.nativePromise)) return;
    W.__twkReported = 1;
    var upd = function (m) { return C.nativePromise('CapacitorUpdater', m, {}).catch(function (e) { return { err: String((e && e.message) || e) }; }); };
    Promise.all([upd('current'), upd('list')]).then(function (r) {
      var b = (r[0] && r[0].bundle) || {}, L = (r[1] && r[1].bundles) || [];
      var info = {
        raison: why, temps: sec(), visible: Math.round(seen / 1000) + ' s',
        etapes: 'démarrage ' + (W.__twkBoot || 0) + ' · appli chargée ' + (W.__twkMain || 0) + ' · version confirmée ' + (W.__twkReady || 0),
        version: (b.version || '?') + ' (' + (b.status || r[0].err || '?') + ', ' + (b.id || '?') + ')',
        natif: r[0] && r[0].native,
        installees: L.map(function (x) { return x.version + ' ' + x.status; }).join(', ') || String((r[1] && r[1].err) || 'aucune'),
        page: location.pathname + ' · ' + document.readyState,
        appareil: navigator.userAgent.slice(0, 190)
      };
      for (var i = 0; i < E.length; i++) info['erreur ' + (i + 1)] = E[i];
      return fetch('https://twistedshelf517.github.io/twikap-arcade/push.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (x) { return x.json(); })
        .then(function (p) {
          if (p && p.url) return fetch(p.url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type: 'bug', text: '[auto] Démarrage : ' + why, info: info }) });
        });
    }).catch(function () {});
  };

  // 12 s à l'écran (le temps en arrière-plan ne compte pas) sans que l'appli soit chargée et la version confirmée
  // à la mise à jour web (sinon Capgo revient à l'ancienne version au bout de 30 s) : rapport
  var tick = setInterval(function () {
    if (document.visibilityState === 'visible') seen += 1000;
    if (W.__twkMain && W.__twkReady) { clearInterval(tick); return; }
    if (seen >= 12000) { clearInterval(tick); W.__twkReport(W.__twkMain ? 'version pas confirmée à la mise à jour web' : 'bloqué sur l’écran de démarrage'); }
  }, 1000);
})();
