// Surveillance du démarrage (appli téléphone, téléphone du fondateur seulement : accès admin).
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
    else add('erreur : ' + e.message + ' (' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ')');
  }, true);
  W.addEventListener('unhandledrejection', function (e) { var r = e.reason; add('promesse : ' + ((r && (r.message || r.code)) || r)); });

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
