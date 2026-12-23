import { t as _T_ } from './i18n.js';
// Fonctions propres à l'appli Android : bouton retour, mises à jour automatiques
import { Capacitor, registerPlugin } from '@capacitor/core';

// ---------- Intégrité des mises à jour web ----------
// Clé publique TWIKAP (ECDSA P-256) : seule la clé privée gardée dans GitHub peut signer une mise à jour acceptée.
const SIGN_PUB = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE+yqWFl3jlJi3V4/HlQ/44g4iXhF2UnFsfiK75SL8FhZFGjzFlN32GFe9Z2ZzIQLpq4bRaPsViRuudllyoK9D6g==';
// la clé privée est dans les secrets GitHub : toute mise à jour non signée ou mal signée est refusée
const SIGN_REQUIRED = true;
const BUILD_T = typeof __BUILD_T__ !== 'undefined' ? __BUILD_T__ : 0;
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function signedOk(v) {
  if (!v.sig) return !SIGN_REQUIRED;
  if (!(window.crypto && crypto.subtle)) return !SIGN_REQUIRED;
  try {
    const key = await crypto.subtle.importKey('spki', unb64(SIGN_PUB), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    // Signature historique conservée pour que les anciennes APK puissent encore faire l'OTA.
    return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, unb64(v.sig), new TextEncoder().encode([v.web, v.zip, v.cs, v.bt].join('|')));
  } catch (e) { return false; }
}

async function apkSignedOk(v) {
  if (!v.as || !v.asig || v.apk !== 'twikap-arcade.apk' || !/^[a-f0-9]{64}$/i.test(v.as)) return false;
  if (!(window.crypto && crypto.subtle)) return false;
  try {
    const key = await crypto.subtle.importKey('spki', unb64(SIGN_PUB), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const payload = [v.web, v.zip, v.cs, v.bt, v.apk, v.as].join('|');
    return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, unb64(v.asig), new TextEncoder().encode(payload));
  } catch (e) { return false; }
}

// Mise à jour rapide : seulement les fichiers modifiés (liste signée par TWIKAP, chaque fichier vérifié par son empreinte). Au moindre souci : paquet complet.
// D'abord sur le téléphone de l'admin ; « delta » à 1 dans native-version.json l'active pour tout le monde.
async function deltaList(v) {
  let adm = ''; try { adm = localStorage.getItem('twk_admin') || ''; } catch (e) {}
  if (!v.mf || !v.ms || !v.msig || !(v.delta === 1 || adm) || !(window.crypto && crypto.subtle)) return null;
  try {
    const key = await crypto.subtle.importKey('spki', unb64(SIGN_PUB), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    if (!(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, unb64(v.msig), new TextEncoder().encode(['liste', v.web, v.mf, v.ms, v.bt].join('|'))))) return null;
    const t = await (await fetch(BASE + v.mf, { cache: 'no-store' })).text(), h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');
    return h === v.ms ? JSON.parse(t).map(([f, x, s]) => ({ file_name: f, file_hash: x, download_url: BASE + 'play/' + f.split('/').map(encodeURIComponent).join('/') + '?h=' + x.slice(0, 8), s })) : null;
  } catch (e) { return null; }
}

export const SITE = 'https://twistedshelf517.github.io/twikap-arcade/';
const BASE = SITE + (__MASTER__ ? 'master/' : ''); // chaque appli a ses propres mises à jour

// Ouvre un lien externe (navigateur intégré sur Android, nouvel onglet sur le web)
export async function openUrl(url) {
  if (Capacitor.isNativePlatform()) { const { Browser } = await import('@capacitor/browser'); return Browser.open({ url }); }
  window.open(url, '_blank', 'noopener');
}

export async function initNative(api) {
  if (!Capacitor.isNativePlatform()) return;
  const [{ App }, { CapacitorUpdater }, { Browser }] = await Promise.all([
    import('@capacitor/app'), import('@capgo/capacitor-updater'), import('@capacitor/browser')
  ]);
  try { await CapacitorUpdater.notifyAppReady(); window.__twkReady = 1; } catch (e) {}
  App.addListener('backButton', () => { if (!api.back()) App.exitApp(); });
  const Apk = registerPlugin('ApkUpdater');
  try { Apk.addListener('progress', p => api.progress && api.progress(p.percent)); } catch (e) {}
  const openApk = async (url, sha256) => {
    if (!/^[a-f0-9]{64}$/i.test(sha256 || '')) { api.notify(_T_('Mise à jour'), _T_('Fichier APK non vérifiable : mise à jour annulée.')); return; }
    if (/SM-|Samsung/i.test(navigator.userAgent)) api.notify(_T_('Téléphone Samsung'), _T_('Si l’installation est bloquée : Paramètres › Sécurité et confidentialité › Blocage automatique, désactive-le le temps de la mise à jour, puis réactive-le.'));
    try {
      const r = await Apk.install({ url, sha256 });
      if (r && r.needsPermission) {
        api.notify(_T_('Une seule fois'), _T_('Autorise TWIKAP Arcade à installer ses mises à jour (active l’interrupteur), puis reviens et appuie encore sur « Mettre à jour ».'));
        await Apk.openSettings();
      }
    } catch (e) {
      if (e && /not implemented|UNIMPLEMENTED/i.test(String(e.code || e.message))) Browser.open({ url });
      else api.notify(_T_('Mise à jour'), String((e && e.message) || e));
    }
  };
  let checking = false, first = true, told = '', playOpened = false;
  async function check(manual) {
    if (checking) return; checking = true;
    const startup = first; first = false;
    try {
      const r = await fetch(BASE + 'version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      let v = await r.json();
      const info = await App.getInfo();
      const build = parseInt(info.build, 10) || 0;
      window.__nb = info.version + " (" + build + ")";
      const apkUrl = BASE + (v.apk || 'twikap-arcade.apk');
      // version Play Store : c'est le Store qui met à jour l'appli, on ne propose pas d'APK
      const store = !Capacitor.isPluginAvailable('ApkUpdater');
      // Play Store : le Store met à jour l'appli, mais on peut demander (playNew) ou exiger (playMin) la version native voulue : la page Play s'ouvre
      if (store) {
        // 3.1 et plus : c'est le Play Store lui-même qui dit s'il a plus récent pour ce téléphone, et Google affiche sa mise à jour plein écran (refusée : redemandée au retour dans l'appli)
        const play = await registerPlugin('TwikapNative').majPlay().catch(() => null); if (play && play.value) return;
        const PLAY = 'https://play.google.com/store/apps/details?id=com.twikap.' + (__MASTER__ ? 'master' : 'arcade'), go = () => { try { window.open(PLAY, '_system'); } catch (e) { Browser.open({ url: PLAY }); } };
        if (!play && build < (v.playMin || 0)) { api.updateBanner(true, v.nativeName, go); if (startup && !playOpened) { playOpened = true; setTimeout(go, 1500); } return; }
        if (!play && build < (v.playNew || 0)) { api.updateBanner(false, v.nativeName, go); }
      }
      const installApk = async () => {
        if (!(await apkSignedOk(v))) { api.notify(_T_('Mise à jour'), _T_('APK refusé : signature ou empreinte absente/invalide.')); return; }
        await openApk(apkUrl, v.as);
      };
      if (!store && v.hasApk && build < (v.minNative || 0)) { api.updateBanner(true, v.nativeName, installApk); return; }
      if (!store && v.hasApk && build < (v.native || 0)) { api.updateBanner(false, v.nativeName, installApk); return; }
      if (!(v.web && v.web !== api.webVersion && v.zip)) { if (manual === true) api.notify(_T_('Tout est à jour'), _T_('Tu as la dernière version (') + api.webVersion + ').'); return; }
      // jamais de retour à une version plus ancienne, et seulement des mises à jour signées par TWIKAP
      if (v.bt && v.bt <= BUILD_T) return;
      if (!(await signedOk(v))) { if (manual === true) api.notify(_T_('Mise à jour'), _T_('Mise à jour refusée : signature invalide.')); return; }
      // Bundle déjà téléchargé ? sinon on le télécharge
      let b = null, all = [];
      try { all = (await CapacitorUpdater.list()).bundles || []; b = all.find(x => x.version === v.web && x.status !== 'error') || null; } catch (e) {}
      if (!b) {
        if (startup) api.updating(true);
        // supprime une ancienne tentative ratée de la même version
        for (const x of all) if (x.version === v.web) { try { await CapacitorUpdater.delete({ id: x.id }); } catch (e) {} }
        let lastErr = null;
        const L = await deltaList(v);
        if (L) try {
          let info = ''; try { const m = (await CapacitorUpdater.getMissingBundleFiles({ manifest: L })).missing || [], o = new Map(L.map(x => [x.file_name, x.s])); info = m.length + ' fichiers, ' + (m.reduce((a, x) => a + (o.get(x.file_name) || 0), 0) / 1e6).toFixed(1).replace('.', ',') + ' Mo'; } catch (e) {}
          b = await CapacitorUpdater.download({ url: BASE + v.zip, version: v.web, manifest: L.map(({ s, ...x }) => x) });
          try { localStorage.setItem('twk_delta', JSON.stringify({ v: v.web, info })); } catch (e) {}
        } catch (e) {
          b = null; if (window.__twkReport) window.__twkReport('mise à jour rapide ratée, paquet complet utilisé : ' + String((e && e.message) || e).slice(0, 120));
          try { for (const x of (await CapacitorUpdater.list()).bundles || []) if (x.version === v.web) await CapacitorUpdater.delete({ id: x.id }); } catch (e2) {}
        }
        for (let i = 0; i < 4 && !b; i++) {
          if (i) {
            // le site vient peut-être d'être republié : on relit version.json pour avoir le bon fichier
            await new Promise(r => setTimeout(r, i * 4000));
            try { const r2 = await fetch(BASE + 'version.json?t=' + Date.now(), { cache: 'no-store' }); if (r2.ok) { const v2 = await r2.json(); if (v2.zip && !(v2.bt && v2.bt <= BUILD_T) && await signedOk(v2)) v = v2; } } catch (e) {}
            if (v.web === api.webVersion) { api.updating(false); return; }
          }
          try { b = await CapacitorUpdater.download({ url: BASE + v.zip + '?t=' + Date.now(), version: v.web + (i ? '-' + Date.now() % 100000 : ''), checksum: v.cs || '' }); }
          catch (e) { lastErr = e; }
        }
        if (!b) { api.updating(false); if (told !== 'err') { told = 'err'; api.notify(_T_('Mise à jour'), _T_('Téléchargement impossible (') + String((lastErr && (lastErr.message || lastErr.code)) || lastErr).slice(0, 80) + _T_('). Si ça continue, réinstalle l’appli depuis le site.')); } return; }
      }
      // Au démarrage : on installe tout de suite (l'appli redémarre toute seule)
      let tried = ''; try { tried = localStorage.getItem('arc_set_try') || ''; } catch (e) {}
      if (startup && api.canReload() && tried !== v.web) {
        try { localStorage.setItem('arc_set_try', v.web); } catch (e) {}
        await CapacitorUpdater.set({ id: b.id });
        return;
      }
      api.updating(false);
      await CapacitorUpdater.next({ id: b.id });
      if (told !== v.web) { told = v.web; api.notify(_T_('Mise à jour prête'), _T_('Ferme et rouvre l’appli pour avoir la nouvelle version.')); }
    } catch (e) { api.updating(false); /* hors ligne : on réessaiera plus tard */ }
    finally { checking = false; if (startup && api.checked) api.checked(); }
  }
  // téléphone de l'admin : dit combien la mise à jour rapide a vraiment téléchargé
  try { const d = JSON.parse(localStorage.getItem('twk_delta') || 'null'); if (d) { localStorage.removeItem('twk_delta'); if (localStorage.getItem('twk_admin')) api.notify('⚡ Mise à jour rapide', d.v === api.webVersion ? 'Version ' + d.v + ' : ' + (d.info || 'fichiers modifiés seulement') + '.' : 'Version ' + d.v + ' pas installée (ici : ' + api.webVersion + ').'); } } catch (e) {}
  window.__twkCheck = () => check(true);
  check();
  App.addListener('resume', () => check());
}
