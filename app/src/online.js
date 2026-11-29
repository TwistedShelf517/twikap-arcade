// Couche en ligne : Firebase (connexion, profils, amis, discussions privées)
import { initializeApp } from 'firebase/app';
import {
  getAuth, initializeAuth, indexedDBLocalPersistence, onAuthStateChanged,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signInWithCredential,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut
} from 'firebase/auth';
import {
  getFirestore, collection, doc, setDoc, addDoc, deleteDoc, updateDoc, onSnapshot, query, orderBy, limit, where, serverTimestamp
} from 'firebase/firestore';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const native = Capacitor.isNativePlatform();
const auth = native ? initializeAuth(app, { persistence: indexedDBLocalPersistence }) : getAuth(app);
const db = getFirestore(app);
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
    const o = {}; s.docs.forEach(d => { o[d.id] = d.data(); }); cb(o);
  }, err);
}
export function saveProfile(uid, data) {
  const body = {}; for (const k of ALLOWED) if (data[k] !== undefined) body[k] = data[k];
  body.upd = serverTimestamp();
  return setDoc(doc(db, 'users', uid), body);
}
const chatId = (a, b) => [a, b].sort().join('_');
export function watchChat(a, b, cb, onErr) {
  return onSnapshot(query(collection(db, 'chats', chatId(a, b), 'messages'), orderBy('t', 'desc'), limit(60)), s => {
    cb(s.docs.map(d => { const m = d.data(); return { id: d.id, from: m.from, x: String(m.x || ''), img: typeof m.img === 'string' ? m.img : '', t: m.t && m.t.toMillis ? m.t.toMillis() : Date.now() }; }).reverse());
  }, e => { if (onErr) onErr(e); });
}
export const sendMsg = (a, b, x, img) => addDoc(collection(db, 'chats', chatId(a, b), 'messages'), img ? { from: a, x, img, t: serverTimestamp() } : { from: a, x, t: serverTimestamp() });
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
export function callIncoming(me, cb) {
  return onSnapshot(query(collection(db, 'calls'), where('to', '==', me), where('state', '==', 'ringing'), limit(5)),
    s => cb(s.docs.map(d => Object.assign({ id: d.id }, d.data()))), () => {});
}
export const callCand = (id, from, c) => addDoc(collection(db, 'calls', id, 'cands'), { from, c });
export function callCands(id, me, cb) {
  return onSnapshot(collection(db, 'calls', id, 'cands'), s => s.docChanges().forEach(ch => {
    if (ch.type === 'added') { const d = ch.doc.data(); if (d.from !== me && d.c) cb(d.c); }
  }), () => {});
}
