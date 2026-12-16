import { t as _T_ } from './i18n.js';
// Pubs récompensées pour la roue de la fortune : AdMob et Unity Ads (le premier qui a une pub prête la montre).
// Sans pub disponible (site web, ancienne APK, aucune régie n'a de pub) : la roue marche quand même, gains ÷3.
import { Capacitor, registerPlugin } from '@capacitor/core';
import CFG from './admob.json';
import UCFG from './unityads.json';
// iPhone : identifiants à part (pubs de test tant que l'appli iOS n'est pas créée dans AdMob)
const IOS = Capacitor.getPlatform() === 'ios', REWARD = IOS ? CFG.iosReward : CFG.reward, TEST = IOS ? !!CFG.iosTest : !!CFG.test;
const Unity = registerPlugin('UnityAds');

let AdMob = null, ready = null, canAds = false, npa = false, privacy = false, prepared = null, lastErr = '';
let gReady = false, uReady = false, uInit = null, usedProv = '';
// Raison de la dernière pub manquante, en clair (affichée sous la roue pour comprendre ce qui bloque)
export const adError = () => lastErr;
// Régie de la dernière pub montrée : 'g' (AdMob) ou 'u' (Unity), envoyée au serveur pour la vérification
export const adProvider = () => usedProv;

const hasAdMob = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('AdMob') && !(CFG.androidOff && Capacitor.getPlatform() === 'android');
const hasUnity = () => Capacitor.getPlatform() === 'android' && Capacitor.isPluginAvailable('UnityAds');
export const adsSupported = () => hasAdMob() || hasUnity();
export const privacyNeeded = () => privacy;

export function initAds() {
  if (!hasAdMob()) return Promise.resolve(false);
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

// Unity démarre après le message de consentement Google, pour pouvoir lire la réponse
function initUnity() {
  if (!hasUnity()) return Promise.resolve(false);
  if (uInit) return uInit;
  uInit = (async () => { await initAds(); await Unity.init({ gameId: UCFG.gameId, test: !!UCFG.test }); return true; })();
  uInit.catch(() => { uInit = null; });
  return uInit;
}

export async function showPrivacy() { try { if (await initAds()) await AdMob.showPrivacyOptionsForm(); } catch (e) {} }

const errMsg = e => String((e && (e.message || e.code)) || e);

async function loadAdMob(uid) {
  if (gReady) return true;
  if (!(await initAds())) throw _T_('ne démarre pas');
  if (!canAds) throw _T_('consentement refusé ou pas encore donné');
  try {
    await AdMob.prepareRewardVideoAd({ adId: REWARD, isTesting: TEST, npa, ssv: { userId: uid, customData: 'w' + Date.now().toString(36) } });
    gReady = true; return true;
  } catch (e) { const m = errMsg(e), c = (m.match(/code[^0-9]*(\d+)/i) || [])[1];
    throw /no fill|no ad/i.test(m) || c === '3' ? _T_('aucune pub') : /network/i.test(m) || c === '2' ? _T_('pas de réseau') : /invalid|not found|publisher/i.test(m) || c === '1' ? _T_('identifiants refusés') : m.slice(0, 60); }
}

async function loadUnity() {
  if (uReady) return true;
  try { await initUnity(); } catch (e) { throw _T_('ne démarre pas (') + errMsg(e).slice(0, 50) + ')'; }
  try { await Unity.load({ placement: UCFG.reward }); uReady = true; return true; }
  catch (e) { const m = errMsg(e); throw /NO_FILL/i.test(m) ? _T_('aucune pub') : /network|INTERNAL/i.test(m) ? _T_('pas de réseau') : /INVALID/i.test(m) ? _T_('emplacement refusé') : m.slice(0, 60); }
}

// Charge une pub à l'avance pour qu'elle démarre tout de suite (les deux régies en même temps)
export function preloadAd(uid) {
  if (prepared) return prepared;
  prepared = new Promise(done => {
    const errs = [], tasks = [];
    if (hasAdMob()) tasks.push(['AdMob', loadAdMob(uid)]);
    if (hasUnity()) tasks.push(['Unity', loadUnity()]);
    if (!tasks.length) { lastErr = _T_('pubs indisponibles sur cet appareil'); done(false); return; }
    let left = tasks.length;
    for (const [name, p] of tasks) p.then(() => { lastErr = ''; done(true); }, e => {
      errs.push(name + ' : ' + e);
      if (--left === 0) { lastErr = errs.join(' · '); done(false); }
    });
  });
  prepared.then(ok => { if (!ok) prepared = null; });
  return prepared;
}

// 'ok' = pub regardée jusqu'au bout · 'cancel' = fermée avant la fin · 'noad' = aucune pub disponible
export async function showRewarded(uid) {
  const ok = await Promise.race([preloadAd(uid), new Promise(r => setTimeout(() => r(false), 9000))]);
  prepared = null;
  if (!ok) return 'noad';
  if (gReady) { gReady = false; usedProv = 'g'; return showAdMob(); }
  if (uReady) { uReady = false; usedProv = 'u'; return showUnity(uid); }
  return 'noad';
}

async function showAdMob() {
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

async function showUnity(uid) {
  try {
    const r = await Unity.show({ placement: UCFG.reward, sid: uid || '' });
    return r && r.state === 'COMPLETED' ? 'ok' : 'cancel';
  } catch (e) { lastErr = _T_('Unity : ') + errMsg(e).slice(0, 60); return 'noad'; }
}

// ----- Bandeau Unity Ads en bas de l'écran (menus, Tongkitong, TwikapMaster) : Android seulement, nécessite la version native avec showBanner -----
let bnShown = false, bnBusy = false, bnDead = false, bnInfo = '', bnHook = null;
export const bannerInfo = () => bnInfo;
export const bannerSupported = () => !bnDead && !!UCFG.banner && hasUnity();
export async function bannerSet(show) {
  if (!bannerSupported() || bnBusy || show === bnShown) return;
  bnBusy = true;
  try {
    if (show) { await initUnity(); if (!bnHook) { bnHook = true; try { Unity.addListener('bannerStatus', e => { bnInfo = e.state === 'loaded' ? 'chargé' : 'échec ' + (e.msg || ''); }); } catch (x) {} } await Unity.showBanner({ placement: UCFG.banner }); bnShown = true; if (!bnInfo) bnInfo = 'demandé à Unity (attente)'; }
    else { await Unity.hideBanner(); bnShown = false; }
  } catch (e) { bnShown = false; bnInfo = 'erreur ' + errMsg(e).slice(0, 80); if (/not implemented|unimplemented/i.test(errMsg(e))) bnDead = true; } finally { bnBusy = false; }
}
