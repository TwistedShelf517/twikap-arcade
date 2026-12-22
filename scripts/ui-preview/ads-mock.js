// fausses pubs pour l'aperçu : « 1 » dans mock_ads = appli Android avec pubs
const on = () => localStorage.getItem('mock_ads') === '1', wait = ms => new Promise(r => setTimeout(r, ms));
const ctl = b => fetch('/srv/ctl', { method: 'POST', body: JSON.stringify(b) }).then(r => r.json());
export const adError = () => navigator.onLine ? '' : 'pas de réseau', adProvider = () => 'u', adsSupported = on, privacyNeeded = () => false, unityTestOn = () => false;
export const initAds = async () => true, showPrivacy = async () => {}, bannerInfo = () => '', bannerLog = () => [], bannerSupported = () => false, bannerSet = async () => {}, interSupported = () => false, preloadInter = async () => {}, showInter = async () => {};
export async function preloadAd() { await wait(300); return navigator.onLine; }
export async function showRewarded() { (window.__pubs = window.__pubs || []).push(1); await wait(200); const k = 'wallet/joueur' + 'u1'.padStart(10, '0'), f = await ctl({ get: k }) || {}; delete f.ok; f.cr = { integerValue: String(+((f.cr || {}).integerValue || 0) + 1) }; await ctl({ put: [k, f] }); return 'ok'; }
