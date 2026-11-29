// Fonctions propres à l'appli Android : bouton retour, mises à jour automatiques
import { Capacitor, registerPlugin } from '@capacitor/core';

export const SITE = 'https://twistedshelf517.github.io/twikap-arcade/';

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
  try { await CapacitorUpdater.notifyAppReady(); } catch (e) {}
  App.addListener('backButton', () => { if (!api.back()) App.exitApp(); });
  const Apk = registerPlugin('ApkUpdater');
  try { Apk.addListener('progress', p => api.progress && api.progress(p.percent)); } catch (e) {}
  const openApk = async url => {
    try {
      const r = await Apk.install({ url });
      if (r && r.needsPermission) {
        api.notify('Une seule fois', 'Autorise TWIKAP Arcade à installer ses mises à jour (active l’interrupteur), puis reviens et appuie encore sur « Mettre à jour ».');
        await Apk.openSettings();
      }
    } catch (e) {
      if (e && /not implemented|UNIMPLEMENTED/i.test(String(e.code || e.message))) Browser.open({ url });
      else api.notify('Mise à jour', String((e && e.message) || e));
    }
  };
  let checking = false;
  async function check() {
    if (checking) return; checking = true;
    try {
      const r = await fetch(SITE + 'version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const v = await r.json();
      const info = await App.getInfo();
      const build = parseInt(info.build, 10) || 0;
      const apkUrl = SITE + (v.apk || 'twikap-arcade.apk');
      if (build < (v.minNative || 0)) { api.updateBanner(true, v.nativeName, () => openApk(apkUrl)); return; }
      if (build < (v.native || 0)) { api.updateBanner(false, v.nativeName, () => openApk(apkUrl)); return; }
      if (v.web && v.web !== api.webVersion && v.zip) {
        let pending = ''; try { pending = localStorage.getItem('arc_pending_web') || ''; } catch (e) {}
        if (pending === v.web) return;
        const b = await CapacitorUpdater.download({ url: SITE + v.zip, version: v.web });
        await CapacitorUpdater.next({ id: b.id });
        try { localStorage.setItem('arc_pending_web', v.web); } catch (e) {}
        api.toast('Mise à jour ' + v.web + ' téléchargée : elle s’installe au prochain lancement.');
      }
    } catch (e) { /* hors ligne : on réessaiera au prochain lancement */ }
    finally { checking = false; }
  }
  check();
  App.addListener('resume', check);
}
