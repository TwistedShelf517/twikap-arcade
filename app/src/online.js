// Couche en ligne : Firebase (connexion, profils, amis, discussions privées)
import { initializeApp } from 'firebase/app';
import {
  getAuth, initializeAuth, indexedDBLocalPersistence, onAuthStateChanged,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signInWithCredential,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut
} from 'firebase/auth';
import {
  getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, setDoc, addDoc, deleteDoc, updateDoc, deleteField, onSnapshot, query, orderBy, limit, where, serverTimestamp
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

const ALLOWED = ['pseudo', 'av', 'code', 'out', 'dec', 'sc', 'created', 'bio', 'ph'];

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
export const emailUp = (e, p) => createUserWithEmailAndPassword(auth, e, p);
export const resetPwd = e => sendPasswordResetEmail(auth, e);
export async function logout() { try { if (native) await NativeAuth.signOut(); } catch (e) {} return signOut(auth); }

export function watchUsers(cb, err) {
  return onSnapshot(query(collection(db, 'users'), limit(500)), s => {
    const o = {}; s.docs.forEach(d => { o[d.id] = d.data(); }); cb(o, s.metadata.fromCache);
  }, err);
}
export function saveProfile(uid, data) {
  const body = {}; for (const k of ALLOWED) if (data[k] !== undefined) body[k] = data[k];
  body.upd = serverTimestamp();
  return setDoc(doc(db, 'users', uid), body);
}
const chatId = (a, b) => [a, b].sort().join('_');
export function watchChat(a, b, cb, onErr) {
  return onSnapshot(query(collection(db, 'chats', chatId(a, b), 'messages'), orderBy('t', 'desc'), limit(60)), { includeMetadataChanges: true }, s => {
    cb(s.docs.map(d => { const m = d.data(), del = !!m.del; return { id: d.id, p: d.metadata.hasPendingWrites, from: m.from, del, x: del ? '' : String(m.x || ''), img: !del && typeof m.img === 'string' ? m.img : '', k: m.k === 'call' ? 'call' : '', cs: String(m.cs || ''), cd: m.cd | 0, cv: !!m.cv, t: m.t && m.t.toMillis ? m.t.toMillis() : Date.now() }; }).reverse());
  }, e => { if (onErr) onErr(e); });
}
export const sendCallLog = (a, b, cs, cd, cv) => addDoc(collection(db, 'chats', chatId(a, b), 'messages'), { from: a, x: '', k: 'call', cs, cd: Math.min(86400, cd | 0), cv: !!cv, t: serverTimestamp() });
// « Supprimer pour tout le monde » : le message reste à sa place mais vidé (texte et photo effacés)
export const delMsg = (a, b, id) => updateDoc(doc(db, 'chats', chatId(a, b), 'messages', id), { x: '', del: true, img: deleteField() });
export const sendMsg = (a, b, x, img) => addDoc(collection(db, 'chats', chatId(a, b), 'messages'), img ? { from: a, x, img, t: serverTimestamp() } : { from: a, x, t: serverTimestamp() });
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
export const saveToken = (uid, t, p) => setDoc(doc(db, 'tokens', uid), { t, p: p || 'web', up: serverTimestamp() });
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
    if (!pushUrl) return { error: 'serveur introuvable' };
    if (!auth.currentUser) return { error: 'pas connecté' };
    const tok = await auth.currentUser.getIdToken();
    const r = await fetch(pushUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(Object.assign({ type, to }, extra)) });
    return await r.json().catch(() => ({ error: 'réponse ' + r.status }));
  } catch (e) { return { error: 'réseau' }; }
}
export async function enablePush(uid, onTap, onFg) {
  if (!native) return;
  let nativeV2 = false;
  try { await registerPlugin('TwikapNative').canFullScreen(); nativeV2 = true; } catch (e) { nativeV2 = false; }
  try {
    const { PushNotifications } = await import('@capacitor/push-notifications');
    await PushNotifications.removeAllListeners();
    PushNotifications.addListener('registration', t => saveToken(uid, t.value, nativeV2 ? 'android2' : 'legacy').catch(() => {}));
    PushNotifications.addListener('pushNotificationReceived', n => { try { onFg && onFg(n); } catch (e) {} });
    PushNotifications.addListener('pushNotificationActionPerformed', a => { try { onTap(a.notification.data || {}); } catch (e) {} });
    for (const ch of [
      { id: 'calls', name: 'Appels', description: 'Appels audio et vidéo de tes amis', importance: 5, visibility: 1, vibration: true },
      { id: 'msgs', name: 'Messages', description: 'Nouveaux messages de tes amis', importance: 4, visibility: 0, vibration: true },
      { id: 'social', name: 'Amis', description: 'Demandes d’ami', importance: 3, visibility: 0 }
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
  if (!vapidKey) return { error: 'pas encore configuré' };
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
    if (!pushUrl) return { error: 'serveur introuvable' };
    const h = { 'Content-Type': 'application/json' };
    if (auth.currentUser) h.Authorization = 'Bearer ' + await auth.currentUser.getIdToken();
    const r = await fetch(pushUrl, { method: 'POST', headers: h, body: JSON.stringify({ type: 'bug', text, info, img }) });
    return await r.json().catch(() => ({ error: 'réponse ' + r.status }));
  } catch (e) { return { error: 'pas de connexion internet' }; }
}
