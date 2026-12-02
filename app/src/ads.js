// Pubs récompensées (AdMob) pour la roue de la fortune — seulement dans l'APK Android récente.
// Sans pub disponible (site web, ancienne APK, pas de pub chez Google) : la roue marche quand même, gains ÷3.
import { Capacitor } from '@capacitor/core';
import CFG from './admob.json';
// iPhone : identifiants à part (pubs de test tant que l'appli iOS n'est pas créée dans AdMob)
const IOS = Capacitor.getPlatform() === 'ios', REWARD = IOS ? CFG.iosReward : CFG.reward, TEST = IOS ? !!CFG.iosTest : !!CFG.test;

let AdMob = null, ready = null, canAds = false, npa = false, privacy = false, prepared = null;

export const adsSupported = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('AdMob');
export const privacyNeeded = () => privacy;

export function initAds() {
  if (!adsSupported()) return Promise.resolve(false);
  if (ready) return ready;
  ready = (async () => {
    ({ AdMob } = await import('@capacitor-community/admob'));
    await AdMob.initialize({ initializeForTesting: TEST });
    // Consentement RGPD (message configuré dans AdMob › Confidentialité et messages)
    try {
      let info = await AdMob.requestConsentInfo();
      if (!info.canRequestAds && info.isConsentFormAvailable && info.status === 'REQUIRED') info = await AdMob.showConsentForm();
      canAds = !!info.canRequestAds;
      privacy = info.privacyOptionsRequirementStatus === 'REQUIRED';
    } catch (e) { canAds = true; npa = true; } // message pas encore configuré : pubs non personnalisées
    return true;
  })().catch(() => false);
  return ready;
}

export async function showPrivacy() { try { if (await initAds()) await AdMob.showPrivacyOptionsForm(); } catch (e) {} }

// Charge une pub à l'avance pour qu'elle démarre tout de suite
export function preloadAd(uid) {
  if (prepared) return prepared;
  prepared = (async () => {
    if (!(await initAds()) || !canAds) return false;
    try {
      await AdMob.prepareRewardVideoAd({ adId: REWARD, isTesting: TEST, npa, ssv: { userId: uid, customData: 'w' + Date.now().toString(36) } });
      return true;
    } catch (e) { return false; }
  })();
  prepared.then(ok => { if (!ok) prepared = null; });
  return prepared;
}

// 'ok' = pub regardée jusqu'au bout · 'cancel' = fermée avant la fin · 'noad' = aucune pub disponible
export async function showRewarded(uid) {
  const ok = await Promise.race([preloadAd(uid), new Promise(r => setTimeout(() => r(false), 9000))]);
  prepared = null;
  if (!ok) return 'noad';
  let done; const closed = new Promise(r => { done = r; });
  const h = await AdMob.addListener('onRewardedVideoAdDismissed', () => done());
  try {
    await AdMob.showRewardVideoAd();
    await Promise.race([closed, new Promise(r => setTimeout(r, 90000))]);
    return 'ok';
  } catch (e) {
    const c = String((e && (e.code || e.message)) || e);
    return /CANCELLED|before earning/i.test(c) ? 'cancel' : 'noad';
  } finally { try { h.remove(); } catch (e) {} }
}
