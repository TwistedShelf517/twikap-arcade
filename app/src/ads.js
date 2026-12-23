import { t as _T_ } from './i18n.js';
// Pubs récompensées pour la roue de la fortune : AdMob et Unity Ads (le premier qui a une pub prête la montre).
// Sans pub disponible (site web, ancienne APK, aucune régie n'a de pub) : la roue marche quand même, gains ÷3.
import { Capacitor, registerPlugin } from '@capacitor/core';
import CFG from './admob.json';
import UA from './unityads.json';
// chaque appli a ses identifiants Unity ; pas encore créés pour TwikapMaster (gameId vide) : aucune pub, la roue marche en « sans pub »
const UCFG = __MASTER__ ? UA.master : UA;
// iPhone : identifiants à part (pubs de test tant que l'appli iOS n'est pas créée dans AdMob)
const IOS = Capacitor.getPlatform() === 'ios', REWARD = IOS ? CFG.iosReward : CFG.reward, TEST = IOS ? !!CFG.iosTest : !!CFG.test;
const Unity = registerPlugin('UnityAds');

let AdMob = null, ready = null, canAds = false, npa = false, privacy = false, prepared = null, lastErr = '';
let gReady = false, uReady = false, uInit = null, usedProv = '', uTestUsed = false;
// Raison de la dernière pub manquante, en clair (affichée sous la roue pour comprendre ce qui bloque)
export const adError = () => lastErr;
// Régie de la dernière pub montrée : 'g' (AdMob) ou 'u' (Unity), envoyée au serveur pour la vérification
export const adProvider = () => usedProv;

const hasAdMob = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('AdMob') && !(CFG.androidOff && Capacitor.getPlatform() === 'android');
const hasUnity = () => !!UCFG.gameId && Capacitor.getPlatform() === 'android' && Capacitor.isPluginAvailable('UnityAds');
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

// Mode test Unity (Paramètres › Admin, fondateur) : pubs de démonstration sur ce téléphone, pour vérifier que le bandeau s'affiche.
// Unity ne lit ce réglage qu'au démarrage : il compte au prochain lancement de l'appli.
export const unityTestOn = () => { try { return localStorage.getItem('twk_unity_test') === '1'; } catch (e) { return false; } };

// Unity démarre après le message de consentement Google, pour pouvoir lire la réponse
function initUnity() {
  if (!hasUnity()) return Promise.resolve(false);
  if (uInit) return uInit;
  uInit = (async () => { await initAds(); uTestUsed = !!UCFG.test || unityTestOn(); await Unity.init({ gameId: UCFG.gameId, test: uTestUsed }); return true; })();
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

// ----- Bandeau Unity Ads en haut de l'écran (menus, TwikapMaster) : Android, version native 2.7 (code 22) ou plus -----
// Le natif (UnityAdsPlugin) crée le bandeau avec showBanner, décale l'appli de 50 dp quand Unity a chargé une pub,
// et garde ce bandeau jusqu'à hideBanner. Ce qui bloquait l'affichage, corrigé ici sans nouvelle version native :
// - à chaque mise à jour web, la page se recharge au lancement et Capacitor efface les écouteurs, mais le natif gardait son bandeau :
//   la réponse d'Unity partait dans le vide, et showBanner ne redemandait plus rien (« attente » pour toujours).
//   → au premier appel de chaque page, on retire le bandeau resté d'avant, puis on en demande un neuf.
// - l'écouteur des réponses n'était pas attendu avant la demande. → il l'est.
// - un échec (pas de pub, réseau…) n'était jamais retenté. → nouvel essai tout seul, de plus en plus espacé ; pareil sans réponse en 40 s.
const BN_MIN_BUILD = 22, BN_WAIT = 40000, BN_SHOW_WAIT = 10000, BN_RETRY = [30000, 60000, 120000, 300000];
let bnShown = false, bnBusy = false, bnDead = false, bnFresh = false, bnHooked = false, bnState = '', bnInfo = '', bnT0 = 0, bnNext = 0, bnFails = 0, bnBuild = -1, bnFalseSince = 0;
// Évite qu'un état d'écran transitoire (navigation/rendu d'une surcouche) détruise le bandeau après un seul sondage.
const BN_HIDE_DEBOUNCE = 3500;
const bnLog = [];
const bnNote = s => { bnLog.unshift(new Date().toTimeString().slice(0, 8) + ' · ' + s); if (bnLog.length > 8) bnLog.length = 8; };
const bnDelay = () => BN_RETRY[Math.min(Math.max(bnFails, 1), BN_RETRY.length) - 1];
// Le natif décale l'appli sous le bandeau : la marge de la barre d'état n'est plus utile en haut de la page (html.bntop dans index.html)
const bnRoom = on => { try { document.documentElement.classList.toggle('bntop', !!on); } catch (e) {} };
export const bannerInfo = () => bnInfo + (bnInfo && uTestUsed ? ' · mode test' : '');
export const bannerLog = () => bnLog.slice();
export const bannerSupported = () => !bnDead && !!UCFG.banner && hasUnity();

// Réponse d'Unity pour le bandeau en cours (le natif l'envoie avec notifyListeners)
function bnStatus(e) {
  if (!bnShown || !bnState) return;
  if (e && e.state === 'loaded') {
    // Rechargement automatique d'Unity (~30 s) d'un bandeau déjà affiché : on reste « affiché », sinon la minuterie de 10 s le détruisait
    if (bnState === 'shown') { bnRoom(true); return; }
    if (bnState !== 'loaded') bnNote(_T_('chargé'));
    bnState = 'loaded'; bnT0 = Date.now(); bnFails = 0; bnInfo = _T_('chargé, affichage en cours'); bnRoom(true);
    return;
  }
  if (e && e.state === 'shown') {
    bnState = 'shown'; bnFails = 0; bnInfo = _T_('affiché ✅'); bnRoom(true); bnNote(bnInfo);
    return;
  }
  const m = String((e && e.msg) || '?').trim().slice(0, 90);
  bnState = 'failed'; bnFails++; bnInfo = _T_('échec : ') + m; bnRoom(false); bnNote(bnInfo);
}

async function bnHide() {
  bnShown = false; bnState = ''; bnRoom(false);
  await Unity.hideBanner();
}

async function nativeBuild() {
  try { const { App } = await import('@capacitor/app'); return parseInt((await App.getInfo()).build, 10) || 0; } catch (e) { return 0; }
}

// Appelé toutes les 1,5 s par main.js avec show = bandeau voulu sur l'écran actuel
export async function bannerSet(show, reason = '') {
  if (!bannerSupported() || bnBusy) return;
  if (bnFresh && !show && !bnShown) return;
  bnBusy = true;
  try {
    if (bnBuild < 0) bnBuild = await nativeBuild();
    if (bnBuild < BN_MIN_BUILD) { bnDead = true; bnInfo = _T_('version native trop ancienne (') + bnBuild + ')'; return; }
    // bandeau natif resté d'avant un rechargement de la page : on le retire (et l'appli reprend sa place)
    if (!bnFresh) { bnRoom(false); await Unity.hideBanner(); bnFresh = true; bnShown = false; }
    const now = Date.now();
    if (!show) {
      if (!bnShown) { bnFalseSince = 0; return; }
      if (!bnFalseSince) { bnFalseSince = now; bnNote(_T_('masquage en attente : ') + (reason || 'cause non précisée')); return; }
      if (now - bnFalseSince < BN_HIDE_DEBOUNCE) return;
      bnFalseSince = 0;
      bnNote(_T_('masquage confirmé : ') + (reason || 'écran exclu'));
      await bnHide();
      return;
    }
    bnFalseSince = 0;
    if (bnShown) {
      if (bnState === 'wait' && now - bnT0 > BN_WAIT) { bnState = 'failed'; bnInfo = _T_('pas de réponse d’Unity'); bnNote(bnInfo); }
      else if (bnState === 'loaded' && now - bnT0 > BN_SHOW_WAIT) { bnState = 'failed'; bnInfo = _T_('pub chargée mais non affichée'); bnNote(bnInfo); }
      else if (bnState !== 'failed') return;
      await bnHide();
      bnNext = now + bnDelay();
      return;
    }
    if (now < bnNext) return;
    await initUnity();
    if (!bnHooked) { await Unity.addListener('bannerStatus', bnStatus); bnHooked = true; }
    bnShown = true; bnState = 'wait'; bnT0 = Date.now();
    if (!bnInfo) bnInfo = _T_('demandé à Unity (attente)');
    bnNote(_T_('demandé à Unity'));
    await Unity.showBanner({ placement: UCFG.banner });
  } catch (e) {
    const m = errMsg(e);
    bnShown = false; bnState = ''; bnRoom(false);
    bnInfo = _T_('erreur ') + m.slice(0, 80); bnNote(bnInfo);
    if (/not implemented|unimplemented/i.test(m)) bnDead = true;
    else { bnFails++; bnNext = Date.now() + bnDelay(); }
  } finally { bnBusy = false; }
}

// ----- Pub plein écran Unity (Android) : une tous les 4 niveaux / parties finies dans les jeux de l'arcade -----
// Pas dans les jeux 3D (Carnage, Tongkitong, Bolide) ni TwikapMaster : main.js n'appelle adRound que depuis les autres jeux.
// Le bouton « Passer » (5 s) se règle dans Unity, sur l'emplacement UCFG.interstitial.
let isReady = false, isBusy = false;
export const interSupported = () => !!UCFG.interstitial && hasUnity();
export async function preloadInter() {
  if (!interSupported() || isReady || isBusy) return isReady;
  isBusy = true;
  try { await initUnity(); await Unity.load({ placement: UCFG.interstitial }); isReady = true; } catch (e) { isReady = false; }
  finally { isBusy = false; }
  return isReady;
}
// true si une pub a été montrée
export async function showInter() {
  if (!interSupported()) return false;
  if (!isReady && !(await preloadInter())) return false;
  isReady = false;
  try { await Unity.show({ placement: UCFG.interstitial, sid: '' }); return true; } catch (e) { return false; }
  finally { setTimeout(() => preloadInter(), 3000); }
}
