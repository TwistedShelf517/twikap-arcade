import { t as _T_ } from './i18n.js';
// Couche en ligne : Firebase (connexion, profils, amis, discussions privées)
import { initializeApp } from 'firebase/app';
import { LANG } from './i18n.js';
import {
  getAuth, initializeAuth, indexedDBLocalPersistence, onAuthStateChanged,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signInWithCredential,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification, reload, signOut, deleteUser
} from 'firebase/auth';
import {
  getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, setDoc, getDoc, getDocs, documentId, addDoc, deleteDoc, updateDoc, deleteField, onSnapshot, query, orderBy, limit, where, serverTimestamp
} from 'firebase/firestore';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { firebaseConfig, vapidKey } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const native = Capacitor.isNativePlatform();
const auth = native ? initializeAuth(app, { persistence: indexedDBLocalPersistence }) : getAuth(app);
// Cache local : profils, amis et discussions restent visibles sans connexion ; les envois partent au retour du réseau
let db; try { db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); } catch (e) { db = getFirestore(app); }
const NativeAuth = native ? registerPlugin('FirebaseAuthentication') : null;
if (!native) getRedirectResult(auth).catch(() => {});

const ALLOWED = ['pseudo', 'av', 'code', 'out', 'sc', 'created', 'bio', 'ph'];
// joueurs refusés / bloqués : dans un document privé (lisible seulement par soi)
export const watchPriv = (uid, cb) => onSnapshot(doc(db, 'priv', uid), s => cb(s.exists() ? (s.data().dec || []) : []), () => cb(null));
export const savePriv = (uid, dec) => setDoc(doc(db, 'priv', uid), { dec: dec.slice(-500) });

export function onUser(cb) { return onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: u.email || '' } : null)); }

export async function google() {
  const provider = new GoogleAuthProvider();
  if (native) {
    const r = await NativeAuth.signInWithGoogle();
    const idToken = r && r.credential && r.credential.idToken;
    if (!idToken) throw { code: 'no-token' };
    return signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
  }
  try { return await signInWithPopup(auth, provider); }
  catch (e) {
    if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) return signInWithRedirect(auth, provider);
    throw e;
  }
}
export const emailIn = (e, p) => signInWithEmailAndPassword(auth, e, p);
export const emailUp = async (e, p) => { const r = await createUserWithEmailAndPassword(auth, e, p); mailSend().catch(() => {}); return r; };
// Nouveaux comptes : e-mail à confirmer avant d'écrire à quelqu'un (même date dans firestore.rules et sur le serveur ; compte Google : déjà confirmé)
const MAIL_CUT = Date.UTC(2026, 11, 27);
export const mailToDo = created => !!auth.currentUser && !auth.currentUser.emailVerified && (+created || 0) >= MAIL_CUT;
export const mailSend = () => { auth.languageCode = { zh: 'zh-CN', zt: 'zh-TW' }[LANG] || LANG; return sendEmailVerification(auth.currentUser); };
export async function mailCheck() { await reload(auth.currentUser); const ok = auth.currentUser.emailVerified; if (ok) await auth.currentUser.getIdToken(true); return ok; }
// heure du serveur (le téléphone peut être mal réglé) : celle du dernier jeton de connexion
export async function serverNow() { try { return Date.parse((await auth.currentUser.getIdTokenResult()).issuedAtTime) || Date.now(); } catch (e) { return Date.now(); } }
export const resetPwd = e => sendPasswordResetEmail(auth, e);
// Suppression du compte (exigée par le Play Store) : le serveur efface tout, puis l'identité de connexion.
// S'il n'a pas pu effacer l'identité, l'appli le fait elle-même (Firebase peut alors demander une reconnexion).
export async function deleteAccount(uid) {
  const r = await api('delacct');
  if (!r || !r.ok) throw new Error((r && r.error) || 'Suppression impossible.');
  const u = auth.currentUser;
  if (r.auth !== 'ok' && u && u.uid === uid) await deleteUser(u);
  await logout().catch(() => {});
}
export async function logout() { try { if (native) await NativeAuth.signOut(); } catch (e) {} return signOut(auth); }

// Profils : le mien et ceux des joueurs qui m'ont ajouté (amis et demandes) sont suivis en direct ; les autres sont lus quand on les affiche
const plat = s => { const o = {}; s.docs.forEach(d => { o[d.id] = d.data(); }); return o; };
export function watchMine(uid, cb, err) {
  const moi = doc(db, 'users', uid); let su = false; // su : le serveur a répondu
  const a = onSnapshot(moi, s => { if (!s.metadata.fromCache) su = true; cb('me', s.exists() ? s.data() : null, s.metadata.fromCache); }, err);
  const b = onSnapshot(query(collection(db, 'users'), where('out', 'array-contains', uid), limit(300)), s => cb('in', plat(s), s.metadata.fromCache), () => cb('in', {}, true));
  // Compte sans pseudo rouvert (ou réseau qui rate au début) : la mémoire du téléphone répond d'abord « pas de profil », puis le serveur confirme
  // sans rien changer, et Firestore ne le dit qu'à une écoute des métadonnées. Sans elle, l'appli restait sur « Connexion… ».
  const c = onSnapshot(moi, { includeMetadataChanges: true }, s => { if (!su && !s.exists() && !s.metadata.fromCache) { su = true; cb('me', null, false); } }, () => {});
  return () => { a(); b(); c(); };
}
// lecture par paquets de 30 (limite de la base)
const lots = ids => { const l = []; for (let i = 0; i < ids.length; i += 30) l.push(ids.slice(i, i + 30)); return l; };
const lot = (col, ids) => query(collection(db, col), where(documentId(), 'in', ids));
export async function getMany(col, ids) { return Object.assign({}, ...(await Promise.all(lots(ids).map(l => getDocs(lot(col, l))))).map(plat)); }
export function saveProfile(uid, data) {
  const body = {}; for (const k of ALLOWED) if (data[k] !== undefined) body[k] = data[k];
  body.upd = serverTimestamp();
  return setDoc(doc(db, 'users', uid), body);
}
const chatId = (a, b) => [a, b].sort().join('_');
// conversation privée (b = uid d'un ami) ou de groupe (b = 'g:' + id du groupe)
const msgCol = (a, b) => String(b).startsWith('g:') ? collection(db, 'groups', String(b).slice(2), 'messages') : collection(db, 'chats', chatId(a, b), 'messages');
const msgDoc = (a, b, id) => doc(msgCol(a, b), id);
export function watchChat(a, b, cb, onErr, nb = 60) {
  return onSnapshot(query(msgCol(a, b), orderBy('t', 'desc'), limit(nb)), { includeMetadataChanges: true }, s => {
    cb(s.docs.map(d => { const m = d.data(), del = !!m.del; return { id: d.id, p: d.metadata.hasPendingWrites, from: m.from, del, x: del ? '' : String(m.x || ''), img: !del && typeof m.img === 'string' ? m.img : '', au: !del && typeof m.au === 'string' && /^data:audio\//.test(m.au) ? m.au : '', ad: m.ad | 0, vd: !del && typeof m.vd === 'string' && /^https:\/\/res\.cloudinary\.com\/ddskcgdng\/video\/upload\/[A-Za-z0-9_\/.,:-]+$/.test(m.vd) ? m.vd : '', vdur: m.vdur | 0, re: !del && m.re && typeof m.re === 'object' ? m.re : {}, k: ['call', 'p4', 'c3', 'df', 'dr'].includes(m.k) ? m.k : '', v: m.v | 0, r: typeof m.r === 'number' ? m.r : -1, g: typeof m.g === 'string' ? m.g : '', cs: String(m.cs || ''), cd: m.cd | 0, cv: !!m.cv, t: m.t && m.t.toMillis ? m.t.toMillis() : Date.now() }; }).reverse());
  }, e => { if (onErr) onErr(e); });
}
export const sendCallLog = (a, b, cs, cd, cv) => addDoc(collection(db, 'chats', chatId(a, b), 'messages'), { from: a, x: '', k: 'call', cs, cd: Math.min(86400, cd | 0), cv: !!cv, t: serverTimestamp() });
// « Supprimer pour tout le monde » : le message reste à sa place mais vidé (texte et photo effacés)
export const delMsg = (a, b, id) => updateDoc(msgDoc(a, b, id), { x: '', del: true, img: deleteField(), au: deleteField(), vd: deleteField(), vdur: deleteField() });
// Groupes de discussion : groups/{id} = { n: nom, m: [membres], o: créateur }
// création et ajout de membres : passent par le serveur, qui vérifie qu'on n'ajoute que ses amis
const okOr = r => { if (!r || !r.ok) throw new Error((r && r.error) || _T_('Erreur, réessaie')); return r; };
export const newGroup = async (o, n, m) => { const r = okOr(await api('grp', { op: 'create', n: String(n).slice(0, 24), m: m.filter(x => x !== o) })); return { id: r.id }; };
export const addGroup = async (id, m) => okOr(await api('grp', { op: 'add', g: id, m }));
export const watchGroups = (uid, cb) => onSnapshot(query(collection(db, 'groups'), where('m', 'array-contains', uid), limit(30)), s => cb(s.docs.map(d => { const v = d.data(); return { id: d.id, n: String(v.n || _T_('Groupe')), m: Array.isArray(v.m) ? v.m : [], o: v.o }; })), () => cb(null));
export const setGroup = (id, o) => updateDoc(doc(db, 'groups', id), Object.assign({}, o, { t: serverTimestamp() }));
// Statistiques publiques (niveau, série, victoires Puissance 4)
export const getStats = async uid => { try { const d = await getDoc(doc(db, 'stats', uid)); return d.exists() ? d.data() : null; } catch (e) { return null; } };
export const saveStats = (uid, o) => setDoc(doc(db, 'stats', uid), o, { merge: true });
// Puissance 4 entre amis (au tour par tour) : duels/{id} = { p:[a,b], bd:42 cases '0'/'1'/'2', tn: à qui le tour, w: gagnant ('', uid ou 'nul') }
const duelOf = d => { const v = d.data(); return { id: d.id, p: v.p || [], a: v.a, b: v.b, bd: String(v.bd || ''), tn: v.tn, w: v.w || '', n: v.n | 0, lc: v.lc ?? -1, t: v.t && v.t.toMillis ? v.t.toMillis() : Date.now() }; };
export const newDuel = (a, b) => addDoc(collection(db, 'duels'), { p: [a, b], a, b, bd: '0'.repeat(42), tn: b, w: '', n: 0, lc: -1, t: serverTimestamp() });
export const watchDuel = (id, cb) => onSnapshot(doc(db, 'duels', id), d => cb(d.exists() ? duelOf(d) : null), () => cb(null));
export const myDuels = (uid, cb) => onSnapshot(query(collection(db, 'duels'), where('p', 'array-contains', uid), limit(40)), s => cb(s.docs.map(duelOf).sort((x, y) => y.t - x.t)), () => cb([]));
// chaque coup est joué par le serveur (il vérifie le tour, la colonne et calcule le gagnant)
export const playDuel = async (id, col) => okOr(await api('p4', { id, col }));
export const delDuel = id => deleteDoc(doc(db, 'duels', id));
// Course du jour de Carnage : daily/{AAAAMMJJ} = { t: { uid: { t: temps en ms, n: pseudo } } }
export const getDaily = async day => { try { const d = await getDoc(doc(db, 'daily', day)); const t = d.exists() ? d.data().t || {} : {}; return Object.entries(t).map(([u, v]) => ({ u, t: v.t | 0, n: String(v.n || _T_('Joueur')) })).filter(x => x.t > 0).sort((a, b) => a.t - b.t); } catch (e) { return null; } };
export const putDaily = (day, uid, n, t) => setDoc(doc(db, 'daily', day), { t: { [uid]: { t: Math.round(t), n: String(n || _T_('Joueur')).slice(0, 16) } } }, { merge: true });
// vidéo : déjà envoyée sur Cloudinary, le message ne garde que son adresse et sa durée
export const sendVideo = (a, b, vd, vdur) => addDoc(msgCol(a, b), { from: a, x: '', vd, vdur: Math.max(0, Math.min(180, Math.round(vdur) || 0)), t: serverTimestamp() });
export const sendVoice = (a, b, au, ad) => addDoc(msgCol(a, b), { from: a, x: '', au, ad, t: serverTimestamp() });
// réaction emoji : chacun ne modifie que la sienne (vide = retirer)
export const reactMsg = (a, b, id, emo) => updateDoc(msgDoc(a, b, id), { ['re.' + a]: emo ? emo : deleteField() });
// Invitation à une partie (Puissance 4) affichée dans la discussion avec un bouton « Rejoindre »
export const sendInvite = (a, b, k, g, x) => addDoc(collection(db, 'chats', chatId(a, b), 'messages'), { from: a, x: String(x).slice(0, 300), k, g: String(g).slice(0, 40), t: serverTimestamp() });
export const sendMsg = (a, b, x, img) => addDoc(msgCol(a, b), img ? { from: a, x, img, t: serverTimestamp() } : { from: a, x, t: serverTimestamp() });
// Accusés de réception : d = reçu sur le téléphone, r = lu
export const markChat = (a, b, k) => setDoc(doc(db, 'chats', chatId(a, b), 'reads', a), { [k]: serverTimestamp() }, { merge: true }).catch(() => {});
export function watchReads(a, b, cb) {
  const ms = v => v && v.toMillis ? v.toMillis() : 0;
  return onSnapshot(doc(db, 'chats', chatId(a, b), 'reads', b), s => { const d = s.exists() ? s.data() : {}; cb({ r: ms(d.r), d: ms(d.d) }); }, () => {});
}
export const savePhoto = (uid, d) => setDoc(doc(db, 'photos', uid), { d });
export const delPhoto = uid => deleteDoc(doc(db, 'photos', uid));
export function watchPhoto(uid, cb) { return onSnapshot(doc(db, 'photos', uid), s => cb(s.exists() ? String(s.data().d || '') : ''), () => cb('')); }

// --- Appels (signalisation WebRTC) ---
export async function callCreate(from, to, video, offer) {
  const r = await addDoc(collection(db, 'calls'), { from, to, video: !!video, offer, state: 'ringing', ct: Date.now(), t: serverTimestamp() });
  return r.id;
}
export const callUpdate = (id, data) => updateDoc(doc(db, 'calls', id), data);
export function callWatch(id, cb) { return onSnapshot(doc(db, 'calls', id), s => cb(s.exists() ? s.data() : null), () => cb(null)); }
export function callIncoming(me, cb, onErr) {
  return onSnapshot(query(collection(db, 'calls'), where('to', '==', me), where('state', '==', 'ringing'), limit(5)),
    s => cb(s.docs.map(d => Object.assign({ id: d.id }, d.data()))), e => { if (onErr) onErr(e); });
}
export const callCand = (id, from, c) => addDoc(collection(db, 'calls', id, 'cands'), { from, c });
export function callCands(id, me, cb) {
  return onSnapshot(collection(db, 'calls', id, 'cands'), s => s.docChanges().forEach(ch => {
    if (ch.type === 'added') { const d = ch.doc.data(); if (d.from !== me && d.c) cb(d.c); }
  }), () => {});
}

// --- Notifications push (appli fermée) ---
// l : langue de l'appli, pour que le serveur envoie les notifs dans la bonne langue ; z : fuseau horaire, pour ne pas envoyer de rappel la nuit ; up : dernière ouverture (rappel 5 h après, voir worker/rappel.js)
const fuseau = () => { try { return String(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris').slice(0, 60); } catch (e) { return 'Europe/Paris'; } };
export const saveToken = (uid, t, p) => setDoc(doc(db, 'tokens', uid), { t, p: p || 'web', l: LANG, z: fuseau(), up: serverTimestamp() });
export const getPushUrl = () => pushUrl || '';
let pushUrl = null, pushState = native ? 'inconnu' : (typeof Notification !== 'undefined' ? 'web-' + Notification.permission : 'web-absent');
export const pushStatus = () => pushState;
export async function idToken() { return auth.currentUser ? auth.currentUser.getIdToken() : ''; }
export async function pushBase() {
  if (pushUrl === null) { try { const r = await fetch('https://twistedshelf517.github.io/twikap-arcade/push.json?t=' + Date.now(), { cache: 'no-store' }); pushUrl = r.ok ? ((await r.json()).url || '') : ''; } catch (e) { return ''; } }
  return pushUrl;
}
export async function push(type, to, extra = {}) {
  try {
    if (pushUrl === null) { const r = await fetch('https://twistedshelf517.github.io/twikap-arcade/push.json?t=' + Date.now(), { cache: 'no-store' }); pushUrl = r.ok ? ((await r.json()).url || '') : ''; }
    if (!pushUrl) return { error: _T_('serveur introuvable') };
    if (!auth.currentUser) return { error: _T_('pas connecté') };
    const tok = await auth.currentUser.getIdToken();
    const r = await fetch(pushUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(Object.assign({ type, to }, extra)) });
    return await r.json().catch(() => ({ error: _T_('réponse ') + r.status }));
  } catch (e) { return { error: _T_('réseau') }; }
}
// Roue de la fortune et boutique (tout est calculé par le serveur). net : la demande n'est pas arrivée jusqu'au serveur (hors ligne)
export async function api(type, extra = {}) {
  try {
    if (!(await pushBase())) return { error: navigator.onLine ? _T_('serveur introuvable') : _T_('pas de connexion internet'), net: true };
    if (!auth.currentUser) return { error: _T_('pas connecté') };
    const tok = await auth.currentUser.getIdToken();
    const r = await fetch(pushUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(Object.assign({ type }, extra)) });
    const j = await r.json().catch(() => ({ error: _T_('réponse ') + r.status }));
    if (j && j.w && window.__walKeep) window.__walKeep(j);
    return j;
  } catch (e) { return { error: _T_('pas de connexion internet'), net: true }; }
}
// Bannières et effets équipés (écrits seulement par le serveur) : suivis en direct pour moi et mes amis
export function watchCos(ids, cb) {
  const u = lots(ids).map(l => onSnapshot(lot('cos', l), s => { const o = plat(s); for (const id of l) o[id] = o[id] || null; cb(o); }, () => {}));
  return () => u.forEach(f => f());
}
export async function enablePush(uid, onTap, onFg) {
  if (!native) return;
  let nativeV2 = false;
  try { await registerPlugin('TwikapNative').canFullScreen(); nativeV2 = true; } catch (e) { nativeV2 = false; }
  try {
    const { PushNotifications } = await import('@capacitor/push-notifications');
    await PushNotifications.removeAllListeners();
    PushNotifications.addListener('registration', t => { pushState = 'granted'; saveToken(uid, t.value, nativeV2 ? 'android3' : 'legacy3').catch(() => {}); });
    // pas de services Google (tablettes Amazon Fire…) : l'inscription aux notifications échoue
    PushNotifications.addListener('registrationError', e => { pushState = /SERVICE_NOT_AVAILABLE|MISSING_INSTANCEID|Google Play|GMS|AUTHENTICATION_FAILED/i.test(String((e && e.error) || e)) || /\bKF[A-Z]{2,6}\b/.test(navigator.userAgent) ? 'nogms' : 'regerr'; });
    PushNotifications.addListener('pushNotificationReceived', n => { try { onFg && onFg(n); } catch (e) {} });
    PushNotifications.addListener('pushNotificationActionPerformed', a => { try { onTap(a.notification.data || {}); } catch (e) {} });
    for (const ch of [
      { id: 'calls', name: _T_('Appels'), description: _T_('Appels audio et vidéo de tes amis'), importance: 5, visibility: 1, vibration: true },
      { id: 'msgs', name: _T_('Messages'), description: _T_('Nouveaux messages de tes amis'), importance: 4, visibility: 0, vibration: true },
      { id: 'social', name: _T_('Amis'), description: _T_('Demandes d’ami'), importance: 3, visibility: 0 },
      // à part, pour que chacun puisse couper les rappels sans couper le reste (réglages Android)
      { id: 'rappels', name: _T_('Rappels'), description: _T_('Un rappel pour revenir jouer, avec des Éclats offerts'), importance: 4, visibility: 0, vibration: true, sound: 'twikap.wav' },
      { id: 'social3', name: _T_('Amis et défis'), description: _T_('Demandes d’ami, records battus, Puissance 4, nouveautés'), importance: 4, visibility: 0, vibration: true, sound: 'twikap.wav' }
    ]) await PushNotifications.createChannel(ch).catch(() => {});
    let perm = await PushNotifications.checkPermissions();
    if (perm.receive === 'prompt' || perm.receive === 'prompt-with-rationale') perm = await PushNotifications.requestPermissions();
    pushState = perm.receive;
    if (perm.receive === 'granted') await PushNotifications.register();
  } catch (e) { pushState = 'absent'; }
}

// Notifications sur iPhone / navigateur (appli ajoutée à l'écran d'accueil)
export async function enableWebPush(uid, ask) {
  if (native) return { error: 'android' };
  if (!vapidKey) return { error: _T_('pas encore configuré') };
  if (typeof Notification === 'undefined' || !('serviceWorker' in navigator) || !('PushManager' in window)) return { error: 'ios-install' };
  try {
    let p = Notification.permission;
    if (p === 'default' && ask) p = await Notification.requestPermission();
    pushState = 'web-' + p;
    if (p !== 'granted') return { error: p };
    const { getMessaging, getToken, isSupported } = await import('firebase/messaging');
    if (!(await isSupported())) return { error: 'ios-install' };
    const reg = await navigator.serviceWorker.ready;
    const t = await getToken(getMessaging(app), { vapidKey, serviceWorkerRegistration: reg });
    if (!t) return { error: 'jeton' };
    await saveToken(uid, t, 'web'); pushState = 'web-granted';
    return { ok: true };
  } catch (e) { return { error: String((e && (e.code || e.message)) || e) }; }
}

// Signaler un bug (marche aussi sans compte)
export async function reportBug(text, info, img) {
  try {
    if (pushUrl === null) { const r = await fetch('https://twistedshelf517.github.io/twikap-arcade/push.json?t=' + Date.now(), { cache: 'no-store' }); pushUrl = r.ok ? ((await r.json()).url || '') : ''; }
    if (!pushUrl) return { error: _T_('serveur introuvable') };
    const h = { 'Content-Type': 'application/json' };
    if (auth.currentUser) h.Authorization = 'Bearer ' + await auth.currentUser.getIdToken();
    const r = await fetch(pushUrl, { method: 'POST', headers: h, body: JSON.stringify({ type: 'bug', text, info, img }) });
    return await r.json().catch(() => ({ error: _T_('réponse ') + r.status }));
  } catch (e) { return { error: _T_('pas de connexion internet') }; }
}
