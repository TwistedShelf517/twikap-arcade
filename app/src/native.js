// Fonctions propres à l'appli Android : bouton retour, mises à jour automatiques
import { Capacitor } from '@capacitor/core';

export const SITE = 'https://twistedshelf517.github.io/twikap-arcade/';

export async function initNative(api) {
  if (!Capacitor.isNativePlatform()) return;
  const [{ App }, { CapacitorUpdater }, { Browser }] = await Promise.all([
    import('@capacitor/app'), import('@capgo/capacitor-updater'), import('@capacitor/browser')
  ]);
  try { await CapacitorUpdater.notifyAppReady(); } catch (e) {}
  App.addListener('backButton', () => { if (!api.back()) App.exitApp(); });
  const openApk = url => Browser.open({ url });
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
