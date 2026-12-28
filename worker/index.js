// Serveur de notifications TWIKAP Arcade (Cloudflare Worker, gratuit)
// Reçoit une demande d'un joueur connecté, vérifie qu'il a le droit, puis envoie la notif via Firebase Cloud Messaging.
// Gère aussi « Répondre » et « Refuser » depuis les notifications Android (sans ouvrir l'appli).
import SHOP from '../app/src/shop.json';
import ADMOB from '../app/src/admob.json';
import { perksOn, catalog } from './perks.js';
import { nt } from './notif-i18n.js';
import { plusMake, multi, semK } from './plus.js';
import { TM, TM_JEU, paris, clockNow, tmNC, tmList, tmLog, tmView, tmDraw, tmSeries, tmAdd, tmPlay, tmStep, TM_LOT } from '../app/src/tm-regles.js';
import { ideesMake } from './idees.js';
import { annivMake } from './anniv.js';
import { donsMake } from './dons.js';
import { rappelMake, RAPPEL_CRON } from './rappel.js';
import { fetesMake, FETES_CRON } from './fetes.js';
const PROJECT = 'twikap-arcade';
const DOCS = 'projects/' + PROJECT + '/databases/(default)/documents';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', ...CORS } });
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ub64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const enc = new TextEncoder();
let jwks = null, jwksAt = 0, gTok = null, gTokExp = 0, hkey = null;
const last = new Map();
let brevoFrom = null;
const escH = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Signalement de bug : gardé dans Firebase + envoyé par e-mail (Brevo) à l'adresse du compte Brevo
async function mailAdmin(env, subject, html) {
  if (!env.BREVO_KEY) return false;
  try {
    if (!brevoFrom) { const a = await (await fetch('https://api.brevo.com/v3/account', { headers: { 'api-key': env.BREVO_KEY, accept: 'application/json' } })).json(); brevoFrom = a && a.email; }
    if (!brevoFrom) return false;
    const r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': env.BREVO_KEY, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender: { name: 'TWIKAP Arcade', email: brevoFrom }, to: [{ email: brevoFrom }], subject, htmlContent: html }) });
    return r.ok;
  } catch (e) { return false; }
}
async function bugReport(env, req, b) {
  let uid = '';
  try { uid = await verifyIdToken((req.headers.get('Authorization') || '').replace('Bearer ', '')); } catch (e) { uid = ''; }
  const who = uid || ('ip:' + (req.headers.get('CF-Connecting-IP') || '?')), t = Date.now();
  if (last.has('bug' + who) && t - last.get('bug' + who) < 30000) return json({ error: 'Attends un peu avant d’envoyer un autre signalement.' }, 429);
  last.set('bug' + who, t);
  const text = String(b.text || '').trim().slice(0, 3000), info = b.info && typeof b.info === 'object' ? b.info : {};
  if (text.length < 3) return json({ error: 'Décris le problème.' }, 400);
  let img = String(b.img || ''); if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > 900000) img = '';
  const me = uid ? await getDoc(env, 'users/' + uid) : null, pseudo = str(me, 'pseudo') || (uid ? 'joueur' : 'sans compte');
  const lines = Object.entries(info).slice(0, 20).map(([k, v]) => k + ' : ' + String(v).slice(0, 200));
  try { await commit(env, [{ update: { name: DOCS + '/reports/' + rid(), fields: { uid: { stringValue: uid }, pseudo: { stringValue: pseudo }, text: { stringValue: text }, info: { stringValue: lines.join('\n') }, hasImg: { booleanValue: !!img } } }, updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }] }]); } catch (e) { /* on envoie quand même le mail */ }
  if (!env.BREVO_KEY) return json({ ok: true, mail: 'non configuré' });
  if (!brevoFrom) { const a = await (await fetch('https://api.brevo.com/v3/account', { headers: { 'api-key': env.BREVO_KEY, accept: 'application/json' } })).json(); brevoFrom = a && a.email; }
  if (!brevoFrom) return json({ error: 'mail : compte Brevo introuvable' }, 502);
  const mail = { sender: { name: 'TWIKAP Arcade', email: brevoFrom }, to: [{ email: brevoFrom }], subject: '🐞 Bug TWIKAP de ' + pseudo + ' : ' + text.slice(0, 60).replace(/\s+/g, ' '),
    htmlContent: '<h2>Signalement de bug</h2><p><b>Joueur :</b> ' + escH(pseudo) + (uid ? ' (' + escH(uid) + ')' : '') + '</p><p style="white-space:pre-wrap;font-size:16px">' + escH(text) + '</p><hr><pre>' + escH(lines.join('\n')) + '</pre>' + (img ? '<p>Capture en pièce jointe.</p>' : '') };
  if (img) mail.attachment = [{ name: 'capture.jpg', content: img.split(',')[1] }];
  const r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': env.BREVO_KEY, 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(mail) });
  if (!r.ok) return json({ error: 'mail ' + r.status + ' ' + (await r.text()).slice(0, 120) }, 502);
  return json({ ok: true });
}

// Plantages de l'appli : l'erreur technique seulement (ni joueur, ni e-mail, ni adresse), regroupée par erreur, 300 erreurs différentes au plus, gardées 30 jours
async function crashReport(env, b) {
  const net = (x, n) => (typeof x === 'string' ? x : '').slice(0, 4000).replace(/\S+@\S+\.\w+/g, '…').replace(/https?:\/\/[^\s)]*\//g, '').replace(/[A-Za-z0-9_-]{20,}/g, '…').slice(0, n);
  const m = net(b.m, 200).trim(); if (m.length < 3) return json({ error: 'requête' }, 400);
  const s = net(b.s, 700), id = (await sha256hex(m + '|' + s.split('\n')[0].replace(/[-.\w]*\.js/g, ''))).slice(0, 20), F = { m: sv(m), s: sv(s), v: sv(net(b.v, 16)), p: sv(net(b.p, 12)), e: sv(net(b.e, 24)), o: sv(net(b.o, 60)) };
  if (!(await getDoc(env, 'crash/' + id)) && (await countQ(env, 'crash')) >= 300) return json({ ok: true, skipped: 1 });
  await commit(env, [{ update: { name: DOCS + '/crash/' + id, fields: F }, updateMask: { fieldPaths: Object.keys(F) }, updateTransforms: [{ fieldPath: 'n', increment: iv(1) }, { fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }]);
  return json({ ok: true });
}
async function admCrash(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  const L = await listQ(env, 'crash', null, 300);
  if (b.id) { const l = L.filter(x => b.id === '*' || x.id === b.id); if (l.length) await commit(env, l.map(x => ({ delete: DOCS + '/crash/' + x.id }))); return { ok: true }; }
  return { ok: true, items: L.map(({ id, f }) => ({ id, ...Object.fromEntries(['m', 's', 'v', 'p', 'e', 'o'].map(k => [k, str(f, k)])), n: ival(f, 'n'), at: tval(f, 'at') })).sort((x, y) => (y.at > x.at ? 1 : -1)).slice(0, 80) };
}

async function verifyIdToken(tok, tout) {
  const [h, p, s] = tok.split('.'); if (!s) throw new Error('jeton');
  const head = JSON.parse(new TextDecoder().decode(ub64u(h))), pay = JSON.parse(new TextDecoder().decode(ub64u(p)));
  if (!jwks || Date.now() - jwksAt > 3600e3) { jwks = (await (await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')).json()).keys; jwksAt = Date.now(); }
  const jwk = jwks.find(k => k.kid === head.kid); if (!jwk) throw new Error('clé');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, ub64u(s), enc.encode(h + '.' + p));
  const now = Date.now() / 1000;
  if (!ok || pay.aud !== PROJECT || pay.iss !== 'https://securetoken.google.com/' + PROJECT || pay.exp < now || !pay.sub) throw new Error('jeton invalide');
  return tout ? pay : pay.sub;
}
// Nouveaux comptes : e-mail confirmé avant d'écrire à quelqu'un (compte Google : toujours bon ; comptes créés avant cette date : dispensés). Même date dans firestore.rules.
const MAIL_CUT = Date.UTC(2026, 11, 27), MAIL_NON = { error: 'Confirme ton e-mail pour écrire aux autres joueurs.', status: 403 };
// Clé de réponse : permet au téléphone de répondre / refuser depuis la notif sans être dans l'appli
async function hmacKey(env) {
  if (hkey) return hkey;
  const sa = JSON.parse(env.FIREBASE_SA), raw = await crypto.subtle.digest('SHA-256', enc.encode('twikap-reply:' + sa.private_key));
  hkey = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  return hkey;
}
// clé de réponse des notifications : « joueur~jour de fin.signature », valable 60 jours et renouvelée à chaque ouverture de l'appli
const RK_OLD = Date.UTC(2027, 1, 1); // les clés sans date (anciennes versions de l'appli) sont acceptées jusque-là
async function makeReplyKey(env, uid) { const p = uid + '~' + Math.floor(Date.now() / 864e5 + 60); return p + '.' + b64u(await crypto.subtle.sign('HMAC', await hmacKey(env), enc.encode(p))); }
async function checkReplyKey(env, key) {
  const i = String(key || '').lastIndexOf('.'); if (i < 1) throw new Error('clé de réponse');
  const p = key.slice(0, i), ok = await crypto.subtle.verify('HMAC', await hmacKey(env), ub64u(key.slice(i + 1)), enc.encode(p));
  if (!ok) throw new Error('clé de réponse invalide');
  const [uid, fin] = p.split('~');
  if (fin ? Date.now() / 864e5 > +fin + 1 : Date.now() > RK_OLD) throw new Error('clé de réponse expirée');
  return uid;
}
async function googleToken(env) {
  if (gTok && Date.now() < gTokExp) return gTok;
  const sa = JSON.parse(env.FIREBASE_SA), now = Math.floor(Date.now() / 1000);
  const head = b64u(enc.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const claim = b64u(enc.encode(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(head + '.' + claim)));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + head + '.' + claim + '.' + sig });
  const d = await r.json(); if (!d.access_token) throw new Error('google');
  gTok = d.access_token; gTokExp = Date.now() + 50 * 60e3; return gTok;
}
// Jeton Google pour une autre portée (désactiver un compte banni) : cache séparé, un échec n'empêche rien d'autre
const saToks = new Map();
async function saToken(env, scope) {
  const c = saToks.get(scope); if (c && Date.now() < c.exp) return c.tok;
  const sa = JSON.parse(env.FIREBASE_SA), now = Math.floor(Date.now() / 1000);
  const head = b64u(enc.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const claim = b64u(enc.encode(JSON.stringify({ iss: sa.client_email, scope, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(head + '.' + claim)));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + head + '.' + claim + '.' + sig });
  const d = await r.json(); if (!d.access_token) throw new Error('google');
  saToks.set(scope, { tok: d.access_token, exp: Date.now() + 50 * 60e3 }); return d.access_token;
}
async function getDoc(env, path) {
  const r = await fetch('https://firestore.googleapis.com/v1/' + DOCS + '/' + path, { headers: { Authorization: 'Bearer ' + await googleToken(env) } });
  if (!r.ok) return null; return (await r.json()).fields || null;
}
async function commit(env, writes) {
  const r = await fetch('https://firestore.googleapis.com/v1/' + DOCS + ':commit', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) }, body: JSON.stringify({ writes }) });
  if (!r.ok) throw new Error('écriture ' + r.status);
}
const str = (f, k) => (f && f[k] && f[k].stringValue) || '';
const arr = (f, k) => ((f && f[k] && f[k].arrayValue && f[k].arrayValue.values) || []).map(v => v.stringValue);
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), b => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[b % 62]).join('');

const sanctioned = m => !!m && (bval(m, 'b') || ival(m, 'm') > Date.now()); // m : doc mod/{joueur}
// demandes d'ami : une seule notification par personne et par jour, 30 personnes par jour au plus
async function friendOnce(env, uid, to) {
  const day = clockNow(Date.now()).day, q = await getRaw(env, 'fq/' + uid), l = str(q.fields, 'd') === day ? str(q.fields, 'l').split(',') : [];
  if (l.includes(to) || l.length >= 30) return false;
  return (await commitRaw(env, [{ update: { name: DOCS + '/fq/' + uid, fields: { d: sv(day), l: sv([...l, to].join(',')) } }, currentDocument: q.updateTime ? { updateTime: q.updateTime } : { exists: false } }])).ok;
}
// Construit et envoie la notif. Android : messages et appels en « data » (l'appli affiche sa notif native avec boutons).
async function deliver(env, ctx, uid, to, type, b, ev) {
  const [me, them, tok, mc, pv, md] = await Promise.all([getDoc(env, 'users/' + uid), getDoc(env, 'users/' + to), getDoc(env, 'tokens/' + to), getDoc(env, 'cos/' + uid).catch(() => null), getDoc(env, 'priv/' + to).catch(() => null), getDoc(env, 'mod/' + uid)]);
  if (type !== 'test' && type !== 'callend' && sanctioned(md)) return { error: 'Action impossible pendant une sanction', status: 403 };
  if (!me || !them) return { error: 'profil introuvable', status: 404 };
  if (!ev && type !== 'test' && type !== 'callend' && ival(me, 'created') >= MAIL_CUT) return MAIL_NON;
  const friends = arr(me, 'out').includes(to) && arr(them, 'out').includes(uid);
  if ((arr(them, 'dec').includes(uid) || arr(pv, 'dec').includes(uid)) && type !== 'test') return { ok: true, blocked: 1 };
  const bdg = ITEMS[str(mc, 'g')], name = (str(me, 'pseudo') || 'Un joueur') + (bdg && bdg.slot === 'g' && bdg.x ? ' ' + bdg.x : ''), token = str(tok, 't'), plat = str(tok, 'p') || 'legacy', lg = str(tok, 'l');
  const v2 = /^android[23]$/.test(plat), soc = /3$/.test(plat) ? 'social3' : v2 ? 'social2' : 'social';
  if (!token) return { ok: true, notoken: 1 };
  let title, body, channel, data = { type, sender: uid, name };
  if (type === 'test') { title = 'TWIKAP Arcade'; body = nt(lg, 'test'); channel = v2 ? soc : 'msgs'; }
  else if (type === 'msg') { if (!friends) return { error: 'amis', status: 403 }; title = name; body = String(b.text || nt(lg, 'photo')).slice(0, 120); channel = 'msgs'; data.text = body; }
  else if (type === 'call' || type === 'callend') {
    if (!friends) return { error: 'amis', status: 403 };
    const call = await getDoc(env, 'calls/' + String(b.callId || 'x'));
    if (!call || str(call, 'from') !== uid || str(call, 'to') !== to) return { error: 'appel', status: 400 };
    if (type === 'call' && str(call, 'state') !== 'ringing') return { error: 'appel terminé', status: 400 };
    if (type === 'callend' && !v2) return { ok: true, skipped: 1 };
    title = nt(lg, b.video ? 'vcall' : 'call', { n: name }); body = nt(lg, 'answer'); channel = 'calls';
    data.callId = String(b.callId); data.video = b.video ? '1' : '0';
  } else if (type === 'race') {
    if (!friends) return { error: 'amis', status: 403 };
    const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); if (code.length < 4) return { error: 'code', status: 400 };
    title = nt(lg, 'race', { n: name }); body = nt(lg, 'raceB', { c: code }); channel = soc; data.code = code;
  } else if (type === 'beat') {
    if (!friends) return { error: 'amis', status: 403 };
    const game = String(b.game || 'un jeu').slice(0, 30), more = Math.min(20, b.more | 0);
    title = nt(lg, 'beat', { n: name }); body = nt(lg, 'beatB', { g: game, s: b.score ? nt(lg, 'with', { k: String(b.score).slice(0, 16) }) : '', m: more ? nt(lg, 'more', { k: more }) : '' });
    channel = soc; data.key = String(b.key || '').slice(0, 20);
  } else if (type === 'gmsg') {
    const gid = String(b.gid || '').slice(0, 40), grp = gid && await getDoc(env, 'groups/' + gid);
    if (!grp || !arr(grp, 'm').includes(uid) || !arr(grp, 'm').includes(to)) return { error: 'groupe', status: 403 };
    title = '👥 ' + (str(grp, 'n') || nt(lg, 'group')); body = name + ' : ' + String(b.text || nt(lg, 'photo')).slice(0, 110); channel = 'msgs'; data.gid = gid;
  } else if (type === 'duel') {
    if (!friends) return { error: 'amis', status: 403 };
    const k = String(b.k || 'turn');
    title = nt(lg, k === 'new' ? 'duelNew' : k === 'end' ? 'duelEnd' : 'duelTurn', { n: name });
    body = k === 'new' ? nt(lg, 'duelNewB') : k === 'end' ? (lg && lg !== 'fr' ? nt(lg, 'duelEndB') : String(b.text || nt(lg, 'duelEndB')).slice(0, 80)) : nt(lg, 'duelTurnB', { n: name });
    channel = soc; data.id = String(b.id || '').slice(0, 40);
  } else { if (!arr(me, 'out').includes(to)) return { error: 'demande', status: 400 }; if (!(await friendOnce(env, uid, to))) return { ok: true, skipped: 1 }; title = nt(lg, 'req'); body = nt(lg, 'reqB', { n: name }); channel = soc; }
  const dataOnly = v2 && (type === 'msg' || type === 'call' || type === 'callend');
  const ttl = type === 'call' || type === 'callend' ? 45 : 86400;
  const message = { token, data, android: { priority: 'HIGH', ttl: ttl + 's' }, webpush: { headers: { Urgency: 'high', TTL: String(ttl) } } };
  if (!dataOnly) { message.notification = { title, body }; message.android.notification = { channel_id: channel, sound: 'default', tag: type === 'msg' ? 'm' + uid : type + uid, default_vibrate_timings: true }; }
  const send = async () => fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) }, body: JSON.stringify({ message })
  });
  if (type === 'test' && b.delay) { await googleToken(env); ctx.waitUntil(new Promise(res => setTimeout(res, 10000)).then(send)); return { ok: true, delayed: 10 }; }
  const r = await send();
  if (!r.ok) { const t = await r.text(); return { error: 'FCM ' + r.status + ' ' + t.slice(0, 160), status: 502 }; }
  return { ok: true };
}


// ---------- Annonce de mise à jour à tous les joueurs (appelée par GitHub Actions, page par page) ----------
async function broadcastKey(env) {
  const sa = JSON.parse(env.FIREBASE_SA), k = await crypto.subtle.importKey('raw', enc.encode('twikap-broadcast:' + sa.private_key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', k, enc.encode('broadcast')));
}
async function broadcast(env, b) {
  if (!b.key || b.key !== await broadcastKey(env)) return { error: 'clé', status: 403 };
  const id = String(b.id || '').slice(0, 40), title = String(b.title || 'TWIKAP Arcade').slice(0, 80), body = String(b.body || '').slice(0, 200);
  if (!id || !body) return { error: 'requête', status: 400 };
  // une seule annonce par identifiant, même si la CI est relancée
  if (!b.page) { const m = await getDoc(env, 'meta/broadcast'); if (str(m, 'id') === id && !b.force) return { ok: true, already: 1 }; }
  const q = new URLSearchParams({ pageSize: '35' }); if (b.page) q.set('pageToken', String(b.page));
  const r = await fetch('https://firestore.googleapis.com/v1/' + DOCS + '/tokens?' + q, { headers: { Authorization: 'Bearer ' + await googleToken(env) } });
  if (!r.ok) return { error: 'liste ' + r.status, status: 502 };
  const d = await r.json(), docs = d.documents || [], dead = [];
  let sent = 0, failed = 0;
  await Promise.all(docs.map(async doc => {
    const f = doc.fields || {}, token = str(f, 't'), plat = str(f, 'p') || 'legacy';
    if (!token) return;
    const message = { token, notification: { title, body }, data: { type: 'update', id },
      android: { priority: 'HIGH', ttl: '172800s', notification: { channel_id: /3$/.test(plat) ? 'social3' : plat === 'android2' ? 'social2' : 'social', sound: 'default', tag: 'update' } },
      webpush: { headers: { TTL: '172800' } } };
    const res = await fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) }, body: JSON.stringify({ message }) });
    if (res.ok) sent++; else { failed++; if (res.status === 404) dead.push(doc.name); }
  }));
  const writes = dead.map(name => ({ delete: name }));
  if (!b.page) writes.push({ update: { name: DOCS + '/meta/broadcast', fields: { id: { stringValue: id } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] });
  if (writes.length) try { await commit(env, writes); } catch (e) {}
  return { ok: true, sent, failed, removed: dead.length, next: d.nextPageToken || null };
}

// ---------- Roue de la fortune : tours (pub récompensée), Éclats, Super Twist, boutique de cosmétiques ----------
// Tout est décidé ici (tirage, compteurs, solde) : l'appli ne peut pas tricher. Documents écrits seulement par le serveur :
// wallet/{uid} (solde, compteurs, objets achetés) et cos/{uid} (bannière + effet équipés, visibles par tous).
const W = SHOP.wheel, ITEMS = Object.fromEntries(SHOP.items.map(i => [i.id, i]));
// objets Fondateur (ex) : achetables seulement après EXN tours de roue, ou avec le droit gagné lors d'un événement (fx)
const EXN = SHOP.exSpins || 10000, exOk = f => bval(f, 'fx') || ival(f, 'ns') >= EXN;
const FS = 'https://firestore.googleapis.com/v1/' + DOCS;
const iv = n => ({ integerValue: String(n | 0) }), ivL = n => ({ integerValue: String(Math.floor(n)) }), sv = s => ({ stringValue: String(s) }), bv = b => ({ booleanValue: !!b });
const ival = (f, k) => (f && f[k] && +f[k].integerValue) || 0;
const bval = (f, k) => !!(f && f[k] && f[k].booleanValue);
async function getRaw(env, path) {
  const r = await fetch(FS + '/' + path, { headers: { Authorization: 'Bearer ' + await googleToken(env) } });
  if (r.status === 404) return { fields: null, updateTime: null };
  if (!r.ok) throw new Error('lecture ' + r.status);
  const d = await r.json(); return { fields: d.fields || {}, updateTime: d.updateTime };
}
async function commitRaw(env, writes) {
  return fetch(FS + ':commit', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) }, body: JSON.stringify({ writes }) });
}
// Offre du jour : un objet à -40 % qui change chaque jour à minuit (heure de Paris)
function dealOf(day) { let h = 7; for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0; h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; h = (h ^ (h >>> 16)) >>> 0; const pool = SHOP.items.filter(i => !i.ex && !i.adm && !i.sz), it = pool[h % pool.length]; return { id: it.id, p: Math.max(10, Math.round(it.price * (100 - (SHOP.deal || 40)) / 1000) * 10) }; }
// Cadeau du jour : des Éclats une fois par jour (heure de Paris), de plus en plus si on revient chaque jour (gros cadeau tous les 7 jours)
const GIFT = [30, 40, 50, 60, 75, 90, 200];
// Avant la sortie officielle : un bonus par jour de connexion, en plus du cadeau. « bl » = cadeaux déjà payés avec leur bonus ; le premier paie d'un coup tous les jours joués depuis le 29/11/2026.
// SORTIE = jour de la sortie (« AAAA-MM-JJ ») : le bonus s'arrête ce jour-là (le 5, choisi par Luca le 27/12/2026).
const SORTIE = '2027-01-05', AVANT = 20;
const avant = (f, day) => (!SORTIE || day < SORTIE ? AVANT * Math.max(1, ival(f, 'gt') + 1 - ival(f, 'bl')) : 0);
// × la série (multi, plus.js), arrondi à 5 ; jamais moins que l'ancien bonus des longues séries (+10 par semaine complète, 50 au plus)
const giftOf = s => { s = Math.max(1, s); const g = GIFT[(s - 1) % 7]; return Math.max(Math.round(g * multi(s) / 50) * 5, g + 10 * Math.min(5, Math.floor((s - 1) / 7))); };
function prevDay(day) { const d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); }
function giftView(f, c) {
  const gk = str(f, 'gk'), gs = ival(f, 'gs'), done = gk === c.day, streak = done ? gs : gk === prevDay(c.day) ? gs + 1 : 1;
  const av = avant(f, c.day), s = done ? streak + 1 : streak; return { gd: done, gs: Math.max(1, streak), gn: giftOf(s) + av, ga: av, gx: multi(s) };
}
const priceOf = (it, t) => { const d = dealOf(clockNow(t).day); return d.id === it.id ? d.p : it.price; };
function walletView(env, f, cos, t) {
  const c = clockNow(t), sameHalf = f && f.hk && f.hk.stringValue === c.half, sameDay = f && f.dk && f.dk.stringValue === c.day;
  const used = sameHalf ? ival(f, 'hn') : 0, ads = sameDay ? ival(f, 'da') : 0, sup = !!sameDay && bval(f, 'sd');
  return { e: ival(f, 'e'), tot: ival(f, 'tot'), left: Math.max(0, W.perHalf - used), per: W.perHalf, next: c.next, ads, need: W.superAds,
    superReady: ads >= W.superAds && !sup, superUsed: sup, rc: str(f, 'rk') === c.half, ra: str(f, 'rak') === c.half ? ival(f, 'ra') : 0, rn: RCH, own: arr(f, 'own'), b: str(cos, 'b'), f: str(cos, 'f'), n: str(cos, 'n'), t: str(cos, 't'), m: str(cos, 'm'), s: str(cos, 's'), o: str(cos, 'o'), g: str(cos, 'g'), cc: str(cos, 'cc'), ch: bval(cos, 'ch'), c: str(cos, 'c'), r: str(cos, 'r'), u: str(cos, 'u'), deal: dealOf(c.day).id, dp: dealOf(c.day).p, cr: ival(f, 'cr'), ssv: env.SSV === '1', gm: ival(f, 'gm'), gr: str(f, 'gr'), ns: ival(f, 'ns'), af: ival(f, 'af'), fx: bval(f, 'fx'), sc: ival(f, 'sc') + (bval(f, 'ss') ? 1 : 0), st: str(f, 'st'), exn: EXN, ...giftView(f, c) };
}
// Recharge : plus de tours avant la fin des 12 h → 3 pubs regardées redonnent les 5 tours, une seule fois par période de 12 h
// (chaque tour rechargé demande quand même sa pub, comme d'habitude)
const RCH = 3;
// Roue hors ligne : le serveur prépare d'avance les tours « sans pub » (gains ÷3) des 7 prochains jours. Le téléphone les joue sans réseau,
// puis dit seulement « joué jusqu'au tour n » : le serveur recalcule tout, jamais plus de tours qu'en ligne, un double envoi ne change rien.
const OFN = 14; // périodes de 12 h
let halvesC = null; // [[période, fin]…] : la même liste pour tous les joueurs, refaite à chaque nouvelle période
function halvesFrom(t) {
  const c = clockNow(t);
  if (!halvesC || halvesC[0][0] !== c.half) { halvesC = []; for (let i = 0, at = t; i < OFN; i++) { const x = clockNow(at); halvesC.push([x.half, x.next]); at = x.next + 1000; } }
  return halvesC;
}
// les 10 résultats d'une période (5 tours + 5 après une recharge), toujours les mêmes pour un joueur donné
async function offDraws(env, uid, half) {
  const b = new Uint8Array(await crypto.subtle.sign('HMAC', await hmacKey(env), enc.encode('roue|' + uid + '|' + half))), tot = W.odds.reduce((a, x) => a + x, 0), out = [];
  for (let i = 0; i < W.perHalf * 2; i++) { let n = (b[i * 3] << 16 | b[i * 3 + 1] << 8 | b[i * 3 + 2]) % tot, k = 0; while (n >= W.odds[k]) n -= W.odds[k++]; out.push(k); }
  return out;
}
const offList = (env, uid, t) => Promise.all(halvesFrom(t).map(async ([h, end]) => [h, end, (await offDraws(env, uid, h)).join('')]));
async function spinOff(env, uid, b, t) {
  const now = clockNow(t).half, old = clockNow(t - OFN * 12 * 3600e3).half;
  const l = (Array.isArray(b.o) ? b.o.slice(0, 30) : []).filter(x => Array.isArray(x) && /^\d{4}-\d\d-\d\d[ab]$/.test(x[0]) && x[0] <= now && x[0] >= old && x[1] > 0).sort((x, y) => x[0] < y[0] ? -1 : 1);
  for (let tries = 0; tries < 4; tries++) {
    const w = await getRaw(env, 'wallet/' + uid), f = w.fields || {};
    let hk = str(f, 'hk') || '', hn = ival(f, 'hn'), af = 0, win = 0, n = 0, last = 0, noads = false, life = false;
    for (const [h, to] of l) {
      if (h < hk) continue; // des tours plus récents sont déjà comptés
      const d = await offDraws(env, uid, h), base = str(f, 'rk') === h ? W.perHalf : 0, max = Math.min(W.perHalf, Math.floor(to) - base);
      for (let u = h === hk ? hn : 0; u < max; u++) {
        last = d[base + u]; win += W.free[last]; n++; hk = h; hn = u + 1;
        // mêmes lots rares qu'en ligne, tirés ici
        if (crypto.getRandomValues(new Uint32Array(1))[0] % NOADS_ODDS === 0) { noads = true; af = Math.max(af, ival(f, 'af'), t) + 30 * 864e5; }
        if (crypto.getRandomValues(new BigUint64Array(1))[0] % LIFE_ODDS === 0n) life = true;
      }
    }
    const up = n ? { e: iv(ival(f, 'e') + win), tot: iv(ival(f, 'tot') + win), wt: iv(ival(f, 'wt') + win), hk: sv(hk), hn: iv(hn), last: iv(last), ns: iv(ival(f, 'ns') + n) } : {};
    if (life) up.af = ivL(AF_LIFE); else if (noads) up.af = ivL(af);
    const r = n ? await commitRaw(env, [{ update: { name: DOCS + '/wallet/' + uid, fields: up }, updateMask: { fieldPaths: Object.keys(up) }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } }]) : { ok: true };
    if (r.ok) return { ok: true, n, win, noads, life, w: walletView(env, { ...f, ...up }, await getDoc(env, 'cos/' + uid), t), of: await offList(env, uid, t) };
    if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
  }
  return { error: 'Réessaie', status: 503 };
}
// Bulle TWIKAP : défis de la semaine (les mêmes pour tout le monde, renouvelés chaque lundi à minuit, heure de Paris),
// concours annoncé par l'admin, échange des monnaies des jeux contre des Éclats (plafonné par jour)
const XCH = SHOP.xchg;
function weekOf(day) { const d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); }
const WPOOL = [
  { m: 'ns', l: n => 'Tourne la roue ' + n + ' fois', t: [10, 15, 25], r: [40, 60, 100] },
  { m: 'wt', l: n => 'Gagne ' + n + ' Éclats à la roue', t: [300, 600, 1000], r: [40, 70, 110] },
  { m: 'gt', l: n => 'Récupère le cadeau du jour ' + n + ' jours', t: [3, 5, 7], r: [40, 70, 120] },
  { m: 'own', l: n => n > 1 ? 'Achète ' + n + ' objets dans la boutique' : 'Achète un objet dans la boutique', t: [1, 2, 3], r: [40, 70, 100] },
  { m: 'rt', l: n => n > 1 ? 'Recharge tes tours ' + n + ' fois' : 'Recharge tes tours avec les pubs', t: [1, 2, 3], r: [40, 70, 110] },
  { m: 'xt', l: n => n > 1 ? 'Échange ' + n + ' fois la monnaie d’un jeu' : 'Échange la monnaie d’un jeu contre des Éclats', t: [1, 2, 3], r: [30, 50, 80] },
];
function hashS(s) { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; return (h ^ (h >>> 16)) >>> 0; }
function weekList(wk) {
  return WPOOL.map((p, i) => ({ p, h: hashS(wk + ':' + i) })).sort((a, b) => a.h - b.h).slice(0, 4)
    .map(({ p, h }) => { const lv = (h >>> 8) % 3; return { m: p.m, label: p.l(p.t[lv]), n: p.t[lv], r: p.r[lv] }; });
}
const metric = (f, m) => m === 'own' ? arr(f, 'own').length : ival(f, m);
function weekView(f, c, contest) {
  const wk = weekOf(c.day), cur = str(f, 'wk') === wk, done = cur ? str(f, 'wc').split(',').filter(Boolean) : [];
  let base = null; if (cur) try { base = JSON.parse(str(f, 'wb')); } catch (e) { base = null; }
  const list = weekList(wk).map((ch, i) => { const v = base ? Math.max(0, metric(f, ch.m) - (+base[ch.m] || 0)) : 0; return { label: ch.label, n: ch.n, r: ch.r, v: Math.min(ch.n, v), ok: v >= ch.n, got: done.includes(String(i)) }; });
  const nx = new Date(wk + 'T12:00:00Z'); nx.setUTCDate(nx.getUTCDate() + 7);
  const xd = str(f, 'xk') === c.day ? ival(f, 'xn') : 0;
  return { wk, next: nx.toISOString().slice(0, 10), list, contest, x: { cap: XCH.cap, left: Math.max(0, XCH.cap - xd), g: XCH.g } };
}
async function weekAct(env, uid, b, t) {
  const act = String(b.type);
  if (act === 'admcontest') {
    if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
    const ti = String(b.ti || '').trim().slice(0, 60), tx = String(b.tx || '').trim().slice(0, 400), days = Math.max(1, Math.min(31, b.days | 0 || 7));
    if (!ti) { await commit(env, [{ delete: DOCS + '/cfg/contest' }]); return { ok: true, off: true }; }
    await commit(env, [{ update: { name: DOCS + '/cfg/contest', fields: { ti: sv(ti), tx: sv(tx), un: { integerValue: String(t + days * 864e5) } } } }]);
    return { ok: true };
  }
  const cf = await getDoc(env, 'cfg/contest'), un = cf ? +((cf.un && cf.un.integerValue) || 0) : 0;
  const contest = cf && un > t ? { ti: str(cf, 'ti'), tx: str(cf, 'tx'), un } : null;
  for (let tries = 0; tries < 4; tries++) {
    const w = await getRaw(env, 'wallet/' + uid), f = w.fields || {}, c = clockNow(t), wk = weekOf(c.day);
    let up = {}, extra = {};
    // première visite de la semaine : on note où en sont les compteurs, les défis comptent à partir de là
    if (str(f, 'wk') !== wk) { const base = {}; for (const p of WPOOL) base[p.m] = metric(f, p.m); up = { wk: sv(wk), wb: sv(JSON.stringify(base)), wc: sv('') }; }
    const g = { ...f, ...up };
    if (act === 'wclaim') {
      const i = Math.max(0, b.i | 0), ch = weekView(g, c, null).list[i];
      if (!ch) return { error: 'Défi inconnu', status: 400 };
      if (ch.got) return { error: 'Récompense déjà récupérée', status: 400 };
      if (!ch.ok) return { error: 'Défi pas encore terminé', status: 400 };
      up.wc = sv([...str(g, 'wc').split(',').filter(Boolean), String(i)].join(','));
      up.e = iv(ival(f, 'e') + ch.r); up.tot = iv(ival(f, 'tot') + ch.r); extra = { win: ch.r };
    } else if (act === 'xchg') {
      const X = XCH.g[String(b.g)]; if (!X) return { error: 'Jeu inconnu', status: 400 };
      const xd = str(f, 'xk') === c.day ? ival(f, 'xn') : 0, left = XCH.cap - xd, have = Math.max(0, Math.min(1e9, Math.floor(+b.n || 0)));
      const packs = Math.min(Math.floor(have / X.r), Math.floor(left / X.e));
      if (packs < 1) return { error: left < X.e ? 'Limite du jour atteinte : ' + XCH.cap + ' Éclats par jour avec les échanges' : 'Il faut au moins ' + X.r.toLocaleString('fr-FR') + ' ' + X.u + ' dans ' + X.n, status: 400 };
      const gain = packs * X.e;
      up.e = iv(ival(f, 'e') + gain); up.tot = iv(ival(f, 'tot') + gain); up.xk = sv(c.day); up.xn = iv(xd + gain); up.xt = iv(ival(f, 'xt') + 1);
      extra = { win: gain, used: packs * X.r };
    }
    if (Object.keys(up).length) {
      const r = await commitRaw(env, [{ update: { name: DOCS + '/wallet/' + uid, fields: up }, updateMask: { fieldPaths: Object.keys(up) }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } }]);
      if (!r.ok) { if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status); continue; }
    }
    const nf = { ...f, ...up }, cos = act === 'week' ? null : await getDoc(env, 'cos/' + uid);
    return Object.assign({ ok: true, week: weekView(nf, c, contest) }, extra, act === 'week' ? { e: ival(nf, 'e') } : { w: walletView(env, nf, cos, t) });
  }
  return { error: 'Réessaie', status: 503 };
}
function pick(odds) {
  const tot = odds.reduce((a, b) => a + b, 0), r = crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296 * tot;
  let acc = 0; for (let i = 0; i < odds.length; i++) { acc += odds[i]; if (r < acc) return i; } return odds.length - 1;
}
// ---------- Admin (Luca) : offrir des Éclats à un joueur avec son code ami (concours TikTok…) ----------
const admFail = new Map();
async function sha256hex(x) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(x))), v => v.toString(16).padStart(2, '0')).join(''); }
// Anti-spam fiable : limites de Cloudflare partagées entre toutes les copies du serveur (par ville de Cloudflare).
// Si la limite n'est pas configurée, on laisse passer (les petites limites en mémoire restent en plus).
async function rl(env, name, key, strict = false) { const b = env[name]; if (!b || !b.limit) return !strict; try { return (await b.limit({ key: String(key) })).success; } catch (e) { return !strict; } }
const tooMany = () => json({ error: 'Trop de demandes d’un coup, attends un peu.' }, 429);
// jeton Firebase des connexions temps réel : dans l'en-tête de sous-protocole (« twk, <jeton> ») plutôt que dans l'adresse (qui finit dans les journaux)
function wsToken(req, url) {
  const p = (req.headers.get('Sec-WebSocket-Protocol') || '').split(',').map(s => s.trim());
  if (p[0] === 'twk' && p[1]) return { tok: p[1], proto: true };
  return { tok: url.searchParams.get('t') || '', proto: false }; // anciennes versions de l'appli
}
function wsForward(req, uid, proto) {
  const u = new URL(req.url); u.searchParams.delete('t');
  const h = new Headers(req.headers); h.set('X-Uid', uid); if (proto) h.set('X-Proto', 'twk'); else h.delete('X-Proto');
  return new Request(u.toString(), { headers: h });
}
const wsResp = (req, client) => new Response(null, { status: 101, webSocket: client, headers: req.headers.get('X-Proto') === 'twk' ? { 'Sec-WebSocket-Protocol': 'twk' } : {} });
// Accès admin : seulement avec le secret ADMIN_KEY (16 caractères minimum) installé sur le serveur
let ADMIN_SECRET = '', ADMIN_ENV = null, admLien = null;
async function isAdmin(uid, key) {
  const n = admFail.get(uid) || 0; if (n >= 8) return false;
  const norm = x => String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), h = await sha256hex(norm(key)), longue = norm(ADMIN_SECRET).length >= 16;
  const ok = longue && h === (await sha256hex(norm(ADMIN_SECRET))) && (await adminCompte(uid, h));
  if (!ok) admFail.set(uid, n + 1);
  return ok;
}
// la longue clé se lie au premier compte qui la tape (cfg/admin) ; en changer permet de relier un autre compte
async function adminCompte(uid, h) {
  const e = await sha256hex('compte ' + h);
  if (admLien && admLien.e === e && Date.now() - admLien.at < 60e3) return admLien.u === uid;
  for (let i = 0; i < 2; i++) {
    const d = await getRaw(ADMIN_ENV, 'cfg/admin');
    if (str(d.fields, 'e') === e && str(d.fields, 'u')) { admLien = { e, u: str(d.fields, 'u'), at: Date.now() }; return admLien.u === uid; }
    if ((await commitRaw(ADMIN_ENV, [{ update: { name: DOCS + '/cfg/admin', fields: { u: sv(uid), e: sv(e) } }, currentDocument: d.updateTime ? { updateTime: d.updateTime } : { exists: false } }])).ok) return true;
  }
  return false;
}
async function usersByCode(env, code) {
  const r = await fetch(FS + ':runQuery', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'users' }], where: { fieldFilter: { field: { fieldPath: 'code' }, op: 'EQUAL', value: { stringValue: code } } }, limit: 2 } }) });
  if (!r.ok) throw new Error('recherche ' + r.status);
  return (await r.json()).filter(x => x.document).map(x => ({ uid: x.document.name.split('/').pop(), f: x.document.fields || {} }));
}
// title / body : texte, ou [clé, variables] de notif-i18n.js pour l'écrire dans la langue du joueur
async function pushOne(env, to, title, body, data) {
  const tok = await getDoc(env, 'tokens/' + to), token = str(tok, 't'), plat = str(tok, 'p') || 'legacy', lg = str(tok, 'l');
  if (!token) return { notoken: 1 };
  if (Array.isArray(title)) title = nt(lg, title[0], title[1]);
  if (Array.isArray(body)) body = nt(lg, body[0], body[1]);
  const soc = /3$/.test(plat) ? 'social3' : /^android2$/.test(plat) ? 'social2' : 'social';
  const message = { token, notification: { title, body }, data: Object.assign({ type: 'eclats' }, data || {}),
    android: { priority: 'HIGH', ttl: '172800s', notification: { channel_id: soc, sound: 'default', tag: 'eclats' } }, webpush: { headers: { TTL: '172800' } } };
  const r = await fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) }, body: JSON.stringify({ message }) });
  return { sent: r.ok };
}
// Collection Co-fondateur : jamais en vente, l'admin la donne (ou la retire) d'un coup avec le code ami
const COFO = SHOP.items.filter(i => i.adm).map(i => i.id);
async function usersByPseudo(env, pseudo) {
  const r = await fetch(FS + ':runQuery', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'users' }], where: { fieldFilter: { field: { fieldPath: 'pseudo' }, op: 'EQUAL', value: { stringValue: pseudo } } }, limit: 2 } }) });
  if (!r.ok) throw new Error('recherche ' + r.status);
  return (await r.json()).filter(x => x.document).map(x => ({ uid: x.document.name.split('/').pop(), f: x.document.fields || {} }));
}
// ===== TwikapMaster : machine à sous + village à construire, pour tous les joueurs connectés. Les règles sont dans app/src/tm-regles.js ; tout est calculé ici (rien ne vient du téléphone)
const u32 = () => crypto.getRandomValues(new Uint32Array(1))[0], rnd = n => u32() % n; // hasard du serveur
const tmSpinLast = new Map();
// classement des villages, gardé 5 minutes en mémoire : les 60 premiers, pour en trouver aussi dans le pays du joueur (l'appli en montre 20)
let tmTopC = null;
async function tmTop(env, uid) {
  const t = Date.now();
  if (!tmTopC || t - tmTopC.t > 300e3) {
    const r = await fetch(FS + ':runQuery', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'tm' }], orderBy: [{ field: { fieldPath: 'vl' }, direction: 'DESCENDING' }], limit: 60 } }) });
    if (!r.ok) throw new Error('classement ' + r.status);
    const rows = (await r.json()).filter(x => x.document).map(x => ({ uid: x.document.name.split('/').pop(), f: x.document.fields || {} }));
    const F = {}; if (rows.length) for (const { found } of await fsPost(env, ':batchGet', { documents: rows.flatMap(x => [DOCS + '/users/' + x.uid, DOCS + '/cos/' + x.uid]), mask: { fieldPaths: ['pseudo', 'cc'] } })) if (found) F[found.name.split('/').slice(-2).join('/')] = found.fields;
    tmTopC = { t, rows: rows.map(x => ({ uid: x.uid, p: str(F['users/' + x.uid], 'pseudo') || 'Joueur', cc: str(F['cos/' + x.uid], 'cc'), lv: ival(x.f, 'vl') || 1, st: tmList(x.f, 'b', 5).reduce((a, k) => a + k, 0) })) };
  }
  const rows = tmTopC.rows.slice().sort((a, b) => b.lv - a.lv || b.st - a.st);
  return { ok: true, top: rows.map(x => ({ p: x.p, lv: x.lv, st: x.st, me: x.uid === uid, ...(x.cc ? { cc: x.cc } : {}) })) };
}
// Parties sans réseau : le téléphone reçoit de quoi continuer (tmOff), note ses actions, puis les envoie (tmSync). Le serveur les rejoue sur ses propres
// données avec les règles de tm-regles.js. oa = actions déjà comptées (un envoi reçu deux fois ne compte qu'une fois), os = tours joués sans réseau par mise, lt = dernière heure connue.
const tmOff = async (env, uid, f) => ({ a: ival(f, 'oa'), s: tmList(f, 'os', TM.bets.length), k: [...new Uint32Array(await crypto.subtle.sign('HMAC', await hmacKey(env), enc.encode('tm|' + uid)), 0, 4)] });
async function tmSync(env, uid, b, t) {
  const l = (Array.isArray(b.l) ? b.l : []).slice(0, TM_LOT), p = Math.max(0, b.p | 0);
  for (let tries = 0; tries < 4; tries++) {
    const d = await getRaw(env, 'tm/' + uid), f = d.fields || {}, o = await tmOff(env, uid, f), todo = l.slice(Math.max(0, o.a - p)), g = { f, os: o.s.slice(), k: o.k }, up = {};
    let h = Math.max(ival(f, 'lt') || t, t - 7 * 864e5), c = null, n = 0, vil = 0, eOut = null; // 7 jours au plus, comme la roue
    for (const a of todo) {
      h = Math.min(t, Math.max(h, (Array.isArray(a) && +a[2]) || 0)); if (!c || h >= c.next) c = clockNow(h); // jamais avant la dernière action connue, jamais dans le futur
      const r = tmStep(g, a, h, c); if (r.error) continue;
      Object.assign(up, r.up); n++; if (r.res.village) vil++;
    }
    if (todo.length) {
      Object.assign(up, { oa: iv(o.a + todo.length), os: sv(g.os.join(',')), lt: ivL(h) }); // h et pas t : la suite de la partie arrive peut-être dans un autre paquet
      const writes = [{ update: { name: DOCS + '/tm/' + uid, fields: up }, updateMask: { fieldPaths: Object.keys(up) }, currentDocument: d.updateTime ? { updateTime: d.updateTime } : { exists: false } }];
      if (vil) { const w = await getRaw(env, 'wallet/' + uid), wf = w.fields || {}; eOut = ival(wf, 'e') + 100 * vil; writes.push({ update: { name: DOCS + '/wallet/' + uid, fields: { e: iv(eOut), tot: iv(ival(wf, 'tot') + 100 * vil) } }, updateMask: { fieldPaths: ['e', 'tot'] }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } }); }
      const r = await commitRaw(env, writes);
      if (!r.ok) { if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status); continue; }
    }
    const nf = { ...f, ...up };
    return Object.assign({ ok: true, t, n, tm: tmView(nf, t, clockNow(t)), of: { a: ival(nf, 'oa'), s: g.os, k: o.k } }, eOut === null ? {} : { e: eOut });
  }
  return { error: 'Réessaie', status: 503 };
}
async function tmAct(env, uid, b, t) {
  const op = String(b.op || 'state');
  if (op === 'top') return await tmTop(env, uid);
  if (op === 'sync') return await tmSync(env, uid, b, t);
  if (op === 'spin') { if (tmSpinLast.has(uid) && t - tmSpinLast.get(uid) < 700) return { error: 'Doucement !', status: 429 }; tmSpinLast.set(uid, t); }
  for (let tries = 0; tries < 4; tries++) {
    const needW = op === 'conv' || op === 'buyc' || op === 'chest' || op === 'pack';
    const [d, wl] = await Promise.all([getRaw(env, 'tm/' + uid), needW ? getRaw(env, 'wallet/' + uid) : Promise.resolve(null)]);
    const f = d.fields || {}, c = clockNow(t), v = tmView(f, t, c);
    let up = { s: iv(v.s), st: ivL(v.st), lt: ivL(t) }, res = {}, wup = null, eOut = null, other = null;
    const cd = v.cd.slice(), addCards = ids => tmAdd(cd, v.sr, ids, up, res);
    if (op === 'state') {
      // attaques des voisins pendant ton absence (seulement une fois que tu as commencé à jouer)
      const la = ival(f, 'la');
      if (!la || !v.spins) up.la = ivL(t);
      else if (t - la >= TM.bot) {
        const n = Math.min(3, Math.floor((t - la) / TM.bot)), lg = v.log.slice(), dm = v.dm.slice(); let sh = v.sh;
        for (let k = 0; k < n; k++) {
          if (rnd(2)) continue;
          const foe = TM.foes[rnd(TM.foes.length)], at = la + (k + 1) * TM.bot;
          if (sh > 0) { sh--; lg.push({ t: at, k: 'blk', f: foe }); continue; }
          const cand = v.b.map((x, i) => x > 0 && !dm[i] ? i : -1).filter(i => i >= 0);
          if (!cand.length) continue;
          const i = cand[rnd(cand.length)]; dm[i] = 1; lg.push({ t: at, k: 'att', f: foe, i });
        }
        up = Object.assign(up, { la: ivL(la + n * TM.bot), sh: iv(sh), dm: sv(dm.join(',')), lg: sv(JSON.stringify(lg.slice(-8))) });
        res.news = lg.slice(v.log.length);
      }
      // séries complétées grâce à une carte reçue
      const r = tmSeries(cd, v.sr); if (r.got.length) { up.sr = iv(r.sr); up.s = iv(Math.min(TM.cap, v.s + r.got.reduce((a, x) => a + x.spins, 0))); res.series = r.got; }
    } else if (TM_JEU.test(op)) {
      const p = tmPlay(op, b, f, v, t, c, u32); if (p.error) return { error: p.error, status: 400, tm: v };
      Object.assign(up, p.up); Object.assign(res, p.res);
    } else if (op === 'chest' || op === 'pack') {
      const wf = wl.fields || {}, ch = op === 'chest' && Object.hasOwn(TM.chests, String(b.k)) ? TM.chests[String(b.k)] : null, pk = op === 'pack' ? TM.packs[b.k | 0] : null;
      if (!(ch || (pk && (b.k | 0) >= 0))) return { error: 'requête', status: 400, tm: v };
      const nb = ch ? Math.max(1, Math.min(TM.nmax, b.n | 0 || 1)) : 1, pr = ch ? ch.e * nb : pk[1];
      if (ival(wf, 'e') < pr) return { error: 'Pas assez d’Éclats', status: 400, tm: v };
      wup = { w: wl, fields: { e: iv(ival(wf, 'e') - pr) } }; eOut = ival(wf, 'e') - pr;
      if (ch) {
        const opens = []; for (let j = 0; j < nb; j++) opens.push({ k: String(b.k), cards: tmDraw(ch.n + (v.ev.id === 'cards' ? 1 : 0), ch, v.unl, u32) });
        const ids = opens.flatMap(x => x.cards); res.opens = opens; res.cards = ids; const sp = addCards(ids); if (sp) up.s = iv(Math.min(TM.cap, v.s + sp));
      }
      else { up.s = iv(Math.min(TM.cap, v.s + pk[0])); res.got = pk[0]; }
    } else if (op === 'gift') {
      const to = String(b.to || ''), id = b.id | 0;
      if (!ID_RE.test(to) || to === uid || !(id >= 0 && id < tmNC())) return { error: 'requête', status: 400, tm: v };
      if (v.cd[id] < 2) return { error: 'Tu n’as pas cette carte en double', status: 400, tm: v };
      const [me, them, pv, od] = await Promise.all([getDoc(env, 'users/' + uid), getDoc(env, 'users/' + to), getDoc(env, 'priv/' + to), getRaw(env, 'tm/' + to)]);
      if (!me || !them || !arr(me, 'out').includes(to) || !arr(them, 'out').includes(uid) || arr(them, 'dec').includes(uid) || arr(pv, 'dec').includes(uid)) return { error: 'Tu ne peux envoyer des cartes qu’à tes amis', status: 403, tm: v };
      cd[id]--; up.cd = sv(cd.join(','));
      const of = od.fields || {}, ocd = tmList(of, 'cd', tmNC()), olg = tmLog(of); ocd[id]++; olg.push({ t, k: 'gift', f: str(me, 'pseudo') || 'Un ami', id });
      other = { update: { name: DOCS + '/tm/' + to, fields: { cd: sv(ocd.join(',')), lg: sv(JSON.stringify(olg.slice(-8))) } }, updateMask: { fieldPaths: ['cd', 'lg'] }, currentDocument: od.updateTime ? { updateTime: od.updateTime } : { exists: false } };
      res.sent = { id, to: str(them, 'pseudo') };
    } else if (op === 'conv') {
      const packs = Math.min(Math.floor(v.c / v.cpp), Math.floor(v.xleft / TM.rate), Math.max(1, b.n | 0));
      if (packs < 1) return { error: v.xleft < TM.rate ? 'Limite du jour atteinte (' + TM.xcap + ' Éclats)' : 'Il faut au moins ' + v.cpp.toLocaleString('fr-FR') + ' pièces', status: 400, tm: v };
      const xd = TM.xcap - v.xleft, e = packs * TM.rate, wf = wl.fields || {};
      up = Object.assign(up, { c: iv(v.c - packs * v.cpp), xk: sv(c.day), xn: iv(xd + e) });
      wup = { w: wl, fields: { e: iv(ival(wf, 'e') + e), tot: iv(ival(wf, 'tot') + e) } }; res = { got: e, used: packs * v.cpp }; eOut = ival(wf, 'e') + e;
    } else if (op === 'buyc') {
      const packs = Math.max(1, Math.min(100, b.n | 0)), e = packs * TM.rate, wf = wl.fields || {};
      if (ival(wf, 'e') < e) return { error: 'Pas assez d’Éclats', status: 400, tm: v };
      up = Object.assign(up, { c: iv(v.c + packs * v.cpp) });
      wup = { w: wl, fields: { e: iv(ival(wf, 'e') - e) } }; res = { got: packs * v.cpp, used: e }; eOut = ival(wf, 'e') - e;
    } else return { error: 'requête', status: 400, tm: v };
    const writes = [{ update: { name: DOCS + '/tm/' + uid, fields: up }, updateMask: { fieldPaths: Object.keys(up) }, currentDocument: d.updateTime ? { updateTime: d.updateTime } : { exists: false } }];
    if (wup) writes.push({ update: { name: DOCS + '/wallet/' + uid, fields: wup.fields }, updateMask: { fieldPaths: Object.keys(wup.fields) }, currentDocument: wup.w.updateTime ? { updateTime: wup.w.updateTime } : { exists: false } });
    if (other) writes.push(other);
    if (res.village) { const wl2 = await getRaw(env, 'wallet/' + uid), wf2 = wl2.fields || {}; writes.push({ update: { name: DOCS + '/wallet/' + uid, fields: { e: iv(ival(wf2, 'e') + 100), tot: iv(ival(wf2, 'tot') + 100) } }, updateMask: { fieldPaths: ['e', 'tot'] }, currentDocument: wl2.updateTime ? { updateTime: wl2.updateTime } : { exists: false } }); res.bonus = 100; eOut = ival(wf2, 'e') + 100; }
    const r = await commitRaw(env, writes);
    if (r.ok) return Object.assign({ ok: true, t, tm: tmView({ ...f, ...up }, t, c) }, res, eOut === null ? {} : { e: eOut }, op === 'state' ? { of: await tmOff(env, uid, f) } : {});
    if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
  }
  return { error: 'Réessaie', status: 503 };
}
// ===== Abonnement « sans pub » (Google Play) : le serveur vérifie le jeton chez Google et note la date de fin dans wallet.af (ms)
const NOADS_ODDS = 1000;
// lot « Stop pub à vie » : 1 chance sur 139 838 160 par tour ; af = an 9999. Les deux chances sont affichées sous la roue (wRender dans main.js)
const LIFE_ODDS = 139838160n, AF_LIFE = 253402300799000;
const SUBS = { sans_pub: 1 }; // un seul abonnement « sans_pub » avec 4 formules : hebdo (0,50 €), mensuel (0,99 €), semestriel (2,99 €), annuel (4,99 €)
async function subAct(env, uid, b, t) {
  const product = String(b.product || ''), token = String(b.token || '');
  if (!SUBS[product]) return { error: 'Produit inconnu', status: 400 };
  if (token.length < 20 || token.length > 4000) return { error: 'Jeton d’achat invalide', status: 400 };
  const hid = 's' + (await sha256hex(token)).slice(0, 39), seen = await getDoc(env, 'iap/' + hid);
  if (seen && str(seen, 'uid') !== uid) return { error: 'Cet abonnement appartient à un autre compte', status: 403 };
  let tok; try { tok = await saToken(env, 'https://www.googleapis.com/auth/androidpublisher'); } catch (e) { return { error: 'Vérification Google indisponible', status: 502 }; }
  const r = await fetch('https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + PKG + '/purchases/subscriptionsv2/tokens/' + encodeURIComponent(token), { headers: { Authorization: 'Bearer ' + tok } });
  if (!r.ok) return { error: r.status === 401 || r.status === 403 ? 'Google refuse la vérification : autorise le serveur dans la Play Console' : 'Abonnement introuvable chez Google (' + r.status + ')', status: 502 };
  const p = await r.json(), li = (p.lineItems || []).find(x => SUBS[x.productId]);
  const acct = p.externalAccountIdentifiers && p.externalAccountIdentifiers.obfuscatedExternalAccountId;
  if (acct && acct !== await acctOf(uid)) return { error: 'Cet abonnement appartient à un autre compte', status: 403 };
  const live = /ACTIVE|GRACE|CANCELED/.test(String(p.subscriptionState || ''));
  const exp = li && live ? Date.parse(li.expiryTime) : 0;
  for (let tries = 0; tries < 4; tries++) {
    const [w, vu] = await Promise.all([getRaw(env, 'wallet/' + uid), getRaw(env, 'iap/' + hid)]), f = w.fields || {}, vf = vu.fields || {};
    // nouvelle période payée (fin repoussée d'au moins 5 jours, pas un simple délai de paiement) : elle compte dans le classement des donateurs
    const pt = exp > t && exp - ival(vf, 'x') > 5 * 864e5 && !/GRACE/.test(p.subscriptionState) ? DONS.vaut((li.offerDetails || {}).basePlanId, 1, p) : 0;
    const af = Math.max(ival(f, 'af'), exp > t ? exp : 0), up = { af: ivL(af) };
    const res = await commitRaw(env, [
      { update: { name: DOCS + '/iap/' + hid, fields: { uid: sv(uid), p: sv(product), x: ivL(Math.max(exp || 0, ival(vf, 'x'))), pt: iv(ival(vf, 'pt') + pt) } }, updateMask: { fieldPaths: ['uid', 'p', 'x', 'pt'] }, currentDocument: vu.updateTime ? { updateTime: vu.updateTime } : { exists: false } }, ...DONS.note(uid, pt),
      { update: { name: DOCS + '/wallet/' + uid, fields: up }, updateMask: { fieldPaths: ['af'] }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } }]);
    if (res.ok) { const cos = await getDoc(env, 'cos/' + uid); return { ok: true, active: exp > t, w: walletView(env, { ...f, ...up }, cos, t) }; }
    if (res.status !== 400 && res.status !== 409) throw new Error('écriture ' + res.status);
  }
  return { error: 'Réessaie', status: 503 };
}
// ===== Achat d'Éclats avec Google Play (produits « eclats_… » créés dans la Play Console)
// le téléphone envoie le jeton d'achat ; le serveur le vérifie chez Google, crédite une seule fois (doc iap/<empreinte>), puis consomme l'achat
// SHOP.pre : cadeau de préinscription, offert par Google Play à l'installation. Vérifié et crédité comme un pack, mais jamais montré dans la boutique ni compté dans les ventes.
const IAP = Object.fromEntries([...SHOP.iap, SHOP.pre].map(p => [p.id, p.e]));
// options payées à l'usage : chaque achat ajoute 1 au compteur du portefeuille, ex. « ecran_ouverture » → sc (1 achat = 1 changement d'écran d'ouverture)
const UNL = Object.fromEntries((SHOP.unlock || []).map(p => [p.id, p.f]));
const PKG = 'com.twikap.arcade';
const acctOf = async uid => (await sha256hex('twikap:' + uid)).slice(0, 40);
const DON = Object.fromEntries((SHOP.dons || []).map(d => [d, 1])); // dons : rien à donner en échange, juste des points au classement
async function iapAct(env, uid, b, t) {
  const product = String(b.product || ''), token = String(b.token || '');
  if (![IAP, UNL, DON].some(o => Object.hasOwn(o, product))) return { error: 'Produit inconnu', status: 400 };
  const unl = UNL[product] || '', don = Object.hasOwn(DON, product);
  if (token.length < 20 || token.length > 4000) return { error: 'Jeton d’achat invalide', status: 400 };
  const hid = (await sha256hex(token)).slice(0, 40), seen = await getDoc(env, 'iap/' + hid);
  if (seen) { if (str(seen, 'uid') !== uid) return { error: 'Cet achat appartient à un autre compte', status: 403 }; const w = await getRaw(env, 'wallet/' + uid), cos = await getDoc(env, 'cos/' + uid); return { ok: true, already: true, got: 0, unlock: unl || undefined, w: walletView(env, w.fields, cos, t) }; }
  const base = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + PKG + '/purchases/products/' + encodeURIComponent(product) + '/tokens/' + encodeURIComponent(token);
  let tok; try { tok = await saToken(env, 'https://www.googleapis.com/auth/androidpublisher'); } catch (e) { return { error: 'Vérification Google indisponible', status: 502 }; }
  const r = await fetch(base, { headers: { Authorization: 'Bearer ' + tok } });
  if (!r.ok) { const code = r.status; return { error: code === 401 || code === 403 ? 'Google refuse la vérification : il faut encore autoriser le serveur dans la Play Console' : 'Achat introuvable chez Google (' + code + ')', status: 502, code }; }
  const p = await r.json();
  if (p.purchaseState === 2) return { ok: false, pending: true, error: 'Paiement en attente : les Éclats arriveront quand Google l’aura validé' };
  if (p.purchaseState !== 0) return { error: 'Achat annulé ou remboursé', status: 400 };
  if (p.obfuscatedExternalAccountId && p.obfuscatedExternalAccountId !== await acctOf(uid)) return { error: 'Cet achat appartient à un autre compte', status: 403 };
  const qn = Math.max(1, Math.min(10, p.quantity || 1)), n = unl || don ? 0 : IAP[product] * qn, pt = DONS.vaut(product, qn, p);
  for (let tries = 0; tries < 4; tries++) {
    const w = await getRaw(env, 'wallet/' + uid), f = w.fields || {};
    const up = don ? {} : unl ? { [unl]: iv(ival(f, unl) + qn) } : { e: iv(ival(f, 'e') + n), pd: iv(ival(f, 'pd') + n) };
    const res = await commitRaw(env, [
      { update: { name: DOCS + '/iap/' + hid, fields: { uid: sv(uid), p: sv(product), n: iv(n), pt: iv(pt), o: sv(String(p.orderId || '')) } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } },
      ...DONS.note(uid, pt), ...(don ? [] : [{ update: { name: DOCS + '/wallet/' + uid, fields: up }, updateMask: { fieldPaths: Object.keys(up) }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } }])]);
    if (res.ok) {
      let consumed = false; DONS.oublie();
      try { consumed = (await fetch(base + ':consume', { method: 'POST', headers: { Authorization: 'Bearer ' + tok } })).ok; } catch (e) {}
      const cos = await getDoc(env, 'cos/' + uid); return { ok: true, got: n, consumed, unlock: unl || undefined, don: don || undefined, w: walletView(env, { ...f, ...up }, cos, t) };
    }
    if (await getDoc(env, 'iap/' + hid)) return { ok: true, already: true, got: 0, unlock: unl || undefined };
    if (res.status !== 400 && res.status !== 409) throw new Error('écriture ' + res.status);
  }
  return { error: 'Réessaie', status: 503 };
}
// Remboursements Google Play : chaque nuit, la liste des achats annulés des 30 derniers jours est relue ; ce qui a été crédité est repris une seule fois (champ vd)
async function refunds(env) {
  const tok = await saToken(env, 'https://www.googleapis.com/auth/androidpublisher'); let page = '';
  do {
    const r = await fetch('https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + PKG + '/purchases/voidedpurchases?type=1&maxResults=1000' + (page ? '&token=' + encodeURIComponent(page) : ''), { headers: { Authorization: 'Bearer ' + tok } });
    if (!r.ok) throw new Error('remboursements ' + r.status);
    const d = await r.json();
    for (const v of d.voidedPurchases || []) if (v.purchaseToken) await refundOne(env, v.purchaseToken, +v.voidedTimeMillis || 1);
    page = (d.tokenPagination && d.tokenPagination.nextPageToken) || '';
  } while (page);
}
async function refundOne(env, token, quand) {
  const h = await sha256hex(token), path = 'iap/' + h.slice(0, 40);
  for (let tries = 0; tries < 4; tries++) {
    const a = await getRaw(env, path), f = a.fields;
    // abonnement : ses points repartent. shortcut: toutes ses périodes d'un coup, même si une seule est remboursée ; à affiner si ça arrive souvent
    if (!f) { const s = await getRaw(env, 'iap/s' + h.slice(0, 39)), g = s.fields, n = ival(g, 'pt'); if (!n || ival(g, 'vd') >= quand) return; if ((await commitRaw(env, [{ update: { name: DOCS + '/iap/s' + h.slice(0, 39), fields: { pt: iv(0), vd: ivL(quand) } }, updateMask: { fieldPaths: ['pt', 'vd'] }, currentDocument: { updateTime: s.updateTime } }, ...DONS.note(str(g, 'uid'), -n)])).ok) return; continue; }
    if (ival(f, 'vd')) return; // déjà repris
    const uid = str(f, 'uid'), p = str(f, 'p'), n = ival(f, 'n'), unl = UNL[p], [w, us] = await Promise.all([getRaw(env, 'wallet/' + uid), getDoc(env, 'users/' + uid)]), wf = w.fields || {};
    const don = Object.hasOwn(DON, p), less = (k, x) => iv(Math.max(0, ival(wf, k) - x)), up = don ? {} : unl ? { [unl]: less(unl, 1) } : { e: less('e', n), pd: less('pd', n) };
    const writes = [{ update: { name: DOCS + '/' + path, fields: { vd: ivL(Date.now()) } }, updateMask: { fieldPaths: ['vd'] }, currentDocument: { updateTime: a.updateTime } }, admLog(uid, str(us, 'code'), str(us, 'pseudo') || 'Compte supprimé', 'achat remboursé par Google : ' + (unl || don ? p : '−' + n + ' Éclats'), 'google'), ...DONS.note(uid, -ival(f, 'pt'))];
    if (w.updateTime && !don) writes.push({ update: { name: DOCS + '/wallet/' + uid, fields: up }, updateMask: { fieldPaths: Object.keys(up) }, currentDocument: { updateTime: w.updateTime } });
    const r = await commitRaw(env, writes); if (r.ok) return; if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
  }
}
// Panel fondateur › Options payantes : offrir ou retirer une option payante (ex. écran d'ouverture) à un joueur, sans achat
// Écran d'ouverture : le joueur dépense 1 changement (acheté 0,50 € ou offert) pour choisir l'écran sur lequel l'appli s'ouvre
const STARTS = ['wheel', 'rank', 'friends', 'chat', 'play'];
async function startSet(env, uid, b, t) {
  const v = String(b.v || '');
  if (!STARTS.includes(v)) return { error: 'Écran inconnu', status: 400 };
  for (let tries = 0; tries < 4; tries++) {
    const w = await getRaw(env, 'wallet/' + uid), f = w.fields || {}, cur = str(f, 'st') || 'wheel';
    const cos = () => getDoc(env, 'cos/' + uid);
    if (cur === v) return { ok: true, same: true, w: walletView(env, f, await cos(), t) };
    const ss = bval(f, 'ss'), n = ival(f, 'sc');
    if (!ss && n < 1) return { error: 'Il faut acheter un changement d’écran d’ouverture', status: 402, w: walletView(env, f, await cos(), t) };
    const up = ss ? { ss: bv(false), st: sv(v) } : { sc: iv(n - 1), st: sv(v) };
    const r = await commitRaw(env, [{ update: { name: DOCS + '/wallet/' + uid, fields: up }, updateMask: { fieldPaths: Object.keys(up) }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } }]);
    if (r.ok) return { ok: true, w: walletView(env, { ...f, ...up }, await cos(), t) };
    if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
  }
  return { error: 'Réessaie', status: 503 };
}
async function admUnl(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  // options offertes : k « n » = compteur (ex. sc : changements d'écran d'ouverture), k « d » = date de fin en ms (ex. af : sans pub jusqu'au…)
  const f = String(b.f || ''), opt = (SHOP.gifts || []).find(p => p.f === f);
  if (!opt) return { error: 'Option inconnue', status: 400 };
  const qty = Math.max(1, Math.min(opt.k === 'd' ? 3650 : 999, b.n | 0 || 1)), t = Date.now();
  const q = String(b.q || '').trim().slice(0, 30), cq = q.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (q.length < 2) return { error: 'Écris son pseudo ou son code ami', status: 400 };
  let found = cq.length === 6 ? await usersByCode(env, cq) : [];
  if (!found.length) found = await usersByPseudo(env, q);
  if (!found.length) return { error: 'Aucun joueur avec le pseudo « ' + q + ' » (vérifie les majuscules) ni ce code', status: 404 };
  if (found.length > 1) return { error: 'Plusieurs joueurs correspondent : utilise son code ami', status: 409 };
  const to = found[0].uid, pseudo = str(found[0].f, 'pseudo') || 'Joueur', code = str(found[0].f, 'code');
  for (let tries = 0; tries < 4; tries++) {
    const w = await getRaw(env, 'wallet/' + to), ff = w.fields || {};
    const n = opt.k === 'd' ? 0 : ival(ff, f) + (f === 'sc' && bval(ff, 'ss') ? 1 : 0), end = opt.k === 'd' ? ival(ff, f) : 0;
    const has = opt.k === 'd' ? end > t : n > 0 || (f === 'sc' && !!str(ff, 'st'));
    if (b.dry) return { ok: true, pseudo, code, has, n, end, st: str(ff, 'st') };
    const on = !b.off;
    let nf;
    // date en ms : ivL (iv tronque sur 32 bits) ; b.life sur « Sans pub » = à vie (même valeur que le lot de la roue)
    if (opt.k === 'd') nf = { [f]: ivL(!on ? 0 : f === 'af' && b.life ? AF_LIFE : Math.max(end, t) + qty * 864e5) };
    else if (f === 'sc') nf = on ? { sc: iv(n + qty), ss: bv(false) } : { sc: iv(0), ss: bv(false), st: sv('') };
    else nf = { [f]: iv(on ? n + qty : 0) };
    const r = await commitRaw(env, [
      { update: { name: DOCS + '/wallet/' + to, fields: nf }, updateMask: { fieldPaths: Object.keys(nf) }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } },
      { update: { name: DOCS + '/admlog/' + rid(), fields: { to: sv(to), code: sv(code), pseudo: sv(pseudo), unl: sv(f), on: bv(on), qty: iv(on ? qty : 0), by: sv(uid) } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }]);
    if (r.ok) return { ok: true, pseudo, code, on, n: opt.k === 'd' ? 0 : (on ? n + qty : 0), end: opt.k === 'd' ? ival(nf, f) : 0 };
    if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
  }
  return { error: 'Réessaie', status: 503 };
}
async function admCofo(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  // l'admin invite par pseudo exact ou par code ami
  const q = String(b.q || b.code || '').trim().slice(0, 30), cq = q.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (q.length < 2) return { error: 'Écris son pseudo ou son code ami', status: 400 };
  let found = cq.length === 6 ? await usersByCode(env, cq) : [];
  if (!found.length) found = await usersByPseudo(env, q);
  if (!found.length) return { error: 'Aucun joueur avec le pseudo « ' + q + ' » (vérifie les majuscules) ni ce code', status: 404 };
  if (found.length > 1) return { error: 'Plusieurs joueurs correspondent : utilise son code ami', status: 409 };
  const to = found[0].uid, pseudo = str(found[0].f, 'pseudo') || 'Joueur', code = str(found[0].f, 'code');
  for (let tries = 0; tries < 4; tries++) {
    const w = await getRaw(env, 'wallet/' + to), own = arr(w.fields || {}, 'own'), has = COFO.every(id => own.includes(id));
    if (b.dry) return { ok: true, pseudo, code, has };
    const on = !b.off, next = on ? [...own, ...COFO.filter(id => !own.includes(id))] : own.filter(id => !COFO.includes(id));
    const writes = [{ update: { name: DOCS + '/wallet/' + to, fields: { own: { arrayValue: { values: next.map(sv) } } } }, updateMask: { fieldPaths: ['own'] }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } }];
    if (!on) { const cos = await getDoc(env, 'cos/' + to), clr = {}; for (const id of COFO) { const sl = ITEMS[id].slot; if (str(cos, sl) === id) clr[sl] = sv(''); }
      if (Object.keys(clr).length) writes.push({ update: { name: DOCS + '/cos/' + to, fields: clr }, updateMask: { fieldPaths: Object.keys(clr) } }); }
    writes.push({ update: { name: DOCS + '/admlog/' + rid(), fields: { to: sv(to), code: sv(code), pseudo: sv(pseudo), cofo: bv(on), by: sv(uid) } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } });
    const r = await commitRaw(env, writes);
    if (r.ok) {
      let push = {}; if (on) try { push = await pushOne(env, to, ['cofo'], ['cofoB'], { cofo: '1' }); } catch (e) {}
      return { ok: true, pseudo, code, on, push };
    }
    if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
  }
  return { error: 'Réessaie', status: 503 };
}
async function admFx(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), on = b.off ? false : true;
  if (code.length !== 6) return { error: 'Le code ami fait 6 caractères', status: 400 };
  const found = await usersByCode(env, code);
  if (!found.length) return { error: 'Aucun joueur avec le code #' + code, status: 404 };
  if (found.length > 1) return { error: 'Plusieurs joueurs ont ce code : demande-lui son pseudo', status: 409 };
  const to = found[0].uid, pseudo = str(found[0].f, 'pseudo') || 'Joueur';
  const w = await getRaw(env, 'wallet/' + to), had = bval(w.fields || {}, 'fx'), ns = ival(w.fields || {}, 'ns');
  if (b.dry) return { ok: true, pseudo, code, had, ns };
  await commit(env, [
    { update: { name: DOCS + '/wallet/' + to, fields: { fx: bv(on) } }, updateMask: { fieldPaths: ['fx'] } },
    { update: { name: DOCS + '/admlog/' + rid(), fields: { to: sv(to), code: sv(code), pseudo: sv(pseudo), fx: bv(on), r: sv(String(b.r || '').slice(0, 60)), by: sv(uid) } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }]);
  let push = {};
  if (on) try { push = await pushOne(env, to, ['fx'], ['fxB'], { fx: '1' }); } catch (e) {}
  return { ok: true, pseudo, code, on, push };
}
async function admGift(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), n = Math.floor(+b.n || 0), r = String(b.r || 'Cadeau TWIKAP').trim().slice(0, 60) || 'Cadeau TWIKAP';
  if (code.length !== 6) return { error: 'Le code ami fait 6 caractères', status: 400 };
  // plus de plafond pour l'admin, seulement la limite technique des nombres (2,1 milliards par compte)
  if (!(n >= 1 && n <= 1e9)) return { error: 'Entre 1 et 1 milliard d’Éclats', status: 400 };
  const found = await usersByCode(env, code);
  if (!found.length) return { error: 'Aucun joueur avec le code #' + code, status: 404 };
  if (found.length > 1) return { error: 'Plusieurs joueurs ont ce code : demande-lui son pseudo', status: 409 };
  const to = found[0].uid, pseudo = str(found[0].f, 'pseudo') || 'Joueur';
  if (b.dry) return { ok: true, pseudo, code };
  for (let tries = 0; tries < 4; tries++) {
    const w = await getRaw(env, 'wallet/' + to), f = w.fields || {};
    if (ival(f, 'e') + n > 2e9 || ival(f, 'tot') + n > 2e9 || ival(f, 'gm') + n > 2e9) return { error: 'Ce joueur dépasserait la limite de 2 milliards d’Éclats', status: 400 };
    const up = { e: iv(ival(f, 'e') + n), tot: iv(ival(f, 'tot') + n), gm: iv(ival(f, 'gm') + n), gr: sv(r) };
    const res = await commitRaw(env, [
      { update: { name: DOCS + '/wallet/' + to, fields: up }, updateMask: { fieldPaths: ['e', 'tot', 'gm', 'gr'] }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } },
      { update: { name: DOCS + '/admlog/' + rid(), fields: { to: sv(to), code: sv(code), pseudo: sv(pseudo), n: iv(n), r: sv(r), by: sv(uid) } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }]);
    if (res.ok) {
      let push = {}; try { push = await pushOne(env, to, ['gift', { k: n }], ['giftB', { r }], { n: String(n) }); } catch (e) {}
      return { ok: true, pseudo, code, n, push };
    }
    if (res.status !== 400 && res.status !== 409) throw new Error('écriture ' + res.status);
  }
  return { error: 'Réessaie', status: 503 };
}

async function admTarget(env, b) {
  const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) return { error: 'Le code ami fait 6 caractères', status: 400 };
  const found = await usersByCode(env, code);
  if (!found.length) return { error: 'Aucun joueur avec le code #' + code, status: 404 };
  if (found.length > 1) return { error: 'Plusieurs joueurs ont ce code', status: 409 };
  return { to: found[0].uid, pseudo: str(found[0].f, 'pseudo') || 'Joueur', code };
}
// Tricheur : records et victoires à zéro, et il ne peut plus en publier (levé avec « Lever la sanction »)
async function admRec(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  const tg = await admTarget(env, b); if (tg.error) return tg;
  if (b.dry) return { ok: true, pseudo: tg.pseudo, code: tg.code };
  await commit(env, [
    { update: { name: DOCS + '/users/' + tg.to, fields: { sc: { mapValue: {} } } }, updateMask: { fieldPaths: ['sc'] }, currentDocument: { exists: true } },
    { update: { name: DOCS + '/stats/' + tg.to, fields: { p4: iv(0) } }, updateMask: { fieldPaths: ['p4'] } },
    { update: { name: DOCS + '/mod/' + tg.to, fields: { sr: bv(true) } }, updateMask: { fieldPaths: ['sr'] } },
    admLog(tg.to, tg.code, tg.pseudo, 'records effacés (triche)', uid)]);
  await lbPut(env, tg.to, ['all', ...LBG], null); await lbXSet(env, tg.to, '', 0); await IDEES.jourOte(env, tg.to);
  const att = (await listQ(env, 'flags', eqF('to', tg.to), 80)).filter(x => x.id.startsWith('score_')); if (att.length) await commit(env, att.map(x => ({ delete: DOCS + '/flags/' + x.id })));
  return { ok: true, pseudo: tg.pseudo, code: tg.code };
}
const admLog = (to, code, pseudo, r, by) => ({ update: { name: DOCS + '/admlog/' + rid(), fields: { to: sv(to), code: sv(code), pseudo: sv(pseudo), n: iv(0), r: sv(r), by: sv(by) } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } });
// Retirer un seul objet de la boutique à un joueur (et le déséquiper s'il le portait)
async function admItem(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  const tg = await admTarget(env, b); if (tg.error) return tg;
  if (b.dry) {
    const [w, cos] = await Promise.all([getRaw(env, 'wallet/' + tg.to), getDoc(env, 'cos/' + tg.to)]), eq = {};
    for (const k of ['b', 'f', 'n', 't', 'm', 's', 'o', 'g']) { const v = str(cos, k); if (v) eq[k] = v; }
    return { ok: true, pseudo: tg.pseudo, code: tg.code, own: arr(w.fields, 'own'), eq };
  }
  const id = String(b.item || ''), it = ITEMS[id]; if (!it) return { error: 'Objet inconnu', status: 400 };
  for (let tries = 0; tries < 4; tries++) {
    const [w, cos] = await Promise.all([getRaw(env, 'wallet/' + tg.to), getDoc(env, 'cos/' + tg.to)]), own = arr(w.fields, 'own'), writes = [];
    if (own.includes(id)) writes.push({ update: { name: DOCS + '/wallet/' + tg.to, fields: { own: { arrayValue: { values: own.filter(x => x !== id).map(sv) } } } }, updateMask: { fieldPaths: ['own'] }, currentDocument: { updateTime: w.updateTime } });
    if (str(cos, it.slot) === id) writes.push({ update: { name: DOCS + '/cos/' + tg.to, fields: { [it.slot]: sv('') } }, updateMask: { fieldPaths: [it.slot] } });
    if (!writes.length) return { error: 'Il n’a plus cet objet', status: 400 };
    writes.push(admLog(tg.to, tg.code, tg.pseudo, 'retrait ' + id, uid));
    const r = await commitRaw(env, writes);
    if (r.ok) return { ok: true, pseudo: tg.pseudo, name: it.name };
    if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
  }
  return { error: 'Réessaie', status: 503 };
}
// Statistiques pour l'admin : comptes créés, nouveaux, en ligne, venus aujourd'hui / 7 jours, appareils avec notifs
async function countQ(env, collectionId, where) {
  const sq = { from: [{ collectionId }] }; if (where) sq.where = where;
  const r = await fetch(FS + ':runAggregationQuery', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) },
    body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: sq, aggregations: [{ alias: 'n', count: {} }] } }) });
  if (!r.ok) throw new Error('compte ' + r.status);
  const d = await r.json(), row = (Array.isArray(d) ? d : [d]).find(x => x && x.result);
  return row ? +((row.result.aggregateFields.n || {}).integerValue || 0) : 0;
}
const since = (f, ms) => ({ fieldFilter: { field: { fieldPath: f }, op: 'GREATER_THAN_OR_EQUAL', value: { integerValue: String(Math.floor(ms)) } } });
// Par jour : « stat/<jour> » compte les joueurs venus (a) et, pour les comptes créés ce jour-là, ceux qui sont revenus le lendemain (r1) et le 7e jour (r7) ; rs, rc : rappels envoyés, touchés (rappel.js)
const dnum = d => Math.floor(Date.parse(d + 'T12:00:00Z') / 864e5), visVu = new Map();
async function visite(env, uid) {
  const day = clockNow(Date.now()).day; if (visVu.get(uid) === day) return;
  const [q, us] = await Promise.all([getRaw(env, 'vq/' + uid), getDoc(env, 'users/' + uid)]); if (!us) return;
  if (visVu.size > 5000) visVu.clear(); visVu.set(uid, day); if (str(q.fields, 'j') === day) return;
  const c = ival(us, 'created'), cd = c ? clockNow(c).day : '', k = cd ? { 1: 'r1', 7: 'r7' }[dnum(day) - dnum(cd)] : '';
  const plus = (d, f) => ({ update: { name: DOCS + '/stat/' + d, fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [{ fieldPath: f, increment: iv(1) }] });
  await commitRaw(env, [{ update: { name: DOCS + '/vq/' + uid, fields: { j: sv(day) } }, updateMask: { fieldPaths: ['j'] }, currentDocument: q.updateTime ? { updateTime: q.updateTime } : { exists: false } }, plus(day, 'a'), ...(k ? [plus(cd, k)] : [])]);
}
const entre = (f, a, b) => ({ compositeFilter: { op: 'AND', filters: [['GREATER_THAN_OR_EQUAL', a], ['LESS_THAN', b]].map(([op, x]) => ({ fieldFilter: { field: { fieldPath: f }, op, value: { integerValue: String(Math.floor(x)) } } })) } });
async function admJours(env, day0, nb) {
  const L = Array.from({ length: nb }, (_, i) => { const a = day0 - i * 864e5; return { d: clockNow(a + 432e5).day, a, b: a + 864e5 }; }), D = {}, V = {}, non = () => null;
  const [cre, pub, st, ven] = await Promise.all([Promise.all(L.map(x => countQ(env, 'users', entre('created', x.a, x.b)).catch(non))), Promise.all(L.map(x => countQ(env, 'adtx', entre('t', x.a, x.b)).catch(non))),
    fsPost(env, ':batchGet', { documents: L.map(x => DOCS + '/stat/' + x.d) }).catch(() => []), listQ(env, 'iap', { fieldFilter: { field: { fieldPath: 'at' }, op: 'GREATER_THAN_OR_EQUAL', value: { timestampValue: new Date(L[nb - 1].a).toISOString() } } }, 500).catch(() => [])]);
  for (const { found } of st) if (found) D[found.name.split('/').pop()] = found.fields;
  for (const x of ven) { if (ival(x.f, 'vd') || str(x.f, 'p') === SHOP.pre.id) continue; const d = clockNow(Date.parse(tval(x.f, 'at'))).day; V[d] = (V[d] || 0) + 1; }
  return L.map((x, i) => ({ d: x.d, n: cre[i], a: ival(D[x.d], 'a'), r1: ival(D[x.d], 'r1'), r7: ival(D[x.d], 'r7'), p: pub[i], v: V[x.d] || 0, rs: ival(D[x.d], 'rs'), rc: ival(D[x.d], 'rc') }));
}
async function admStats(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  const t = Date.now(), p = paris(t), day0 = t - ((p.h * 60 + p.m) * 60 + p.s) * 1000, wk0 = day0 - 6 * 864e5;
  const safe = x => x.catch(() => null);
  const [users, newDay, newWeek, tokens, days, pres] = await Promise.all([safe(countQ(env, 'users')), safe(countQ(env, 'users', since('created', day0))), safe(countQ(env, 'users', since('created', wk0))), safe(countQ(env, 'tokens')), safe(admJours(env, day0, 14)),
    env.PRESENCE ? safe(env.PRESENCE.get(env.PRESENCE.idFromName('all')).fetch('https://presence/stats?d=' + day0 + '&w=' + wk0).then(r => r.json())) : null]);
  return { ok: true, users, newDay, newWeek, tokens, pres, days };
}

// ---------- Modération : signalements, conditions d'utilisation, muet / bannissement ----------
const FLAGW = { ins: 'Insultes ou harcèlement', sex: 'Contenu sexuel ou choquant', hate: 'Haine ou menaces', scam: 'Arnaque ou spam', name: 'Pseudo, bio ou photo inappropriés', minor: 'Met un mineur en danger', other: 'Autre' };
const flagLast = new Map();
const tval = (f, k) => (f && f[k] && f[k].timestampValue) || '';
async function flagUser(env, uid, b) {
  if (!(await rl(env, 'RL_FLAG', uid))) return { error: 'Trop de signalements d’un coup, attends un peu.', status: 429 };
  const to = String(b.to || '').slice(0, 128), why = FLAGW[b.why] ? String(b.why) : '';
  if (!to || to === uid || !why) return { error: 'requête', status: 400 };
  const t = Date.now(); if (flagLast.has(uid) && t - flagLast.get(uid) < 10000) return { error: 'Attends quelques secondes avant un autre signalement.', status: 429 }; flagLast.set(uid, t);
  const [me, them] = await Promise.all([getDoc(env, 'users/' + uid), getDoc(env, 'users/' + to)]);
  if (!me || !them) return { error: 'Joueur introuvable', status: 404 };
  const fields = { by: sv(uid), byPseudo: sv(str(me, 'pseudo')), to: sv(to), toPseudo: sv(str(them, 'pseudo')), toCode: sv(str(them, 'code')), why: sv(why), ctx: sv('profil'), st: sv('new'), bio: sv(str(them, 'bio').slice(0, 150)) };
  let id = uid + '_' + to + '_p';
  const mid = String(b.mid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 40), gid = String(b.gid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 40);
  if (mid) {
    let path;
    if (gid) { const g = await getDoc(env, 'groups/' + gid); if (!g || !arr(g, 'm').includes(uid)) return { error: 'Groupe introuvable', status: 404 }; path = 'groups/' + gid + '/messages/' + mid; }
    else path = 'chats/' + [uid, to].sort().join('_') + '/messages/' + mid;
    const m = await getDoc(env, path);
    if (!m || str(m, 'from') !== to) return { error: 'Message introuvable', status: 404 };
    fields.ctx = sv(gid ? 'groupe' : 'message'); fields.x = sv(str(m, 'x').slice(0, 300)); fields.path = sv(path);
    const img = str(m, 'img'), au = str(m, 'au');
    if (img && img.length < 400000) fields.img = sv(img);
    if (au && au.length < 400000) fields.au = sv(au);
    id = uid + '_' + mid;
  }
  await commit(env, [{ update: { name: DOCS + '/flags/' + id, fields }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }]);
  await mailAdmin(env, '🚩 Signalement TWIKAP : ' + str(them, 'pseudo') + ' (' + FLAGW[why] + ')',
    '<h2>Nouveau signalement</h2><p><b>Joueur signalé :</b> ' + escH(str(them, 'pseudo')) + ' #' + escH(str(them, 'code')) + '</p><p><b>Raison :</b> ' + escH(FLAGW[why]) + '</p>'
    + (fields.x && fields.x.stringValue ? '<p><b>Message :</b> « ' + escH(fields.x.stringValue) + ' »</p>' : '') + (fields.img ? '<p>Une photo est jointe au signalement.</p>' : '') + (fields.au ? '<p>Un message vocal est joint au signalement.</p>' : '')
    + '<p><b>Signalé par :</b> ' + escH(str(me, 'pseudo')) + '</p><p>À traiter dans l’appli : Paramètres › Admin › Signalements.</p>');
  return { ok: true };
}
async function modState(env, uid) {
  const [m, c] = await Promise.all([getDoc(env, 'mod/' + uid), getDoc(env, 'cgu/' + uid)]);
  return { m: ival(m, 'm'), b: !!(m && m.b && m.b.booleanValue), r: str(m, 'r'), cgu: ival(c, 'v'), sr: bval(m, 'sr') };
}
async function setDisabled(env, uid, dis) {
  try {
    const tok = await saToken(env, 'https://www.googleapis.com/auth/cloud-platform');
    const body = { localId: uid, disableUser: !!dis }; if (dis) body.validSince = String(Math.floor(Date.now() / 1000));
    const r = await fetch('https://identitytoolkit.googleapis.com/v1/projects/' + PROJECT + '/accounts:update', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(body) });
    return r.ok ? 'ok' : 'http ' + r.status;
  } catch (e) { return 'erreur'; }
}
async function listQ(env, collectionId, where, n) {
  const sq = { from: [{ collectionId }], limit: n || 60 }; if (where) sq.where = where;
  const r = await fetch(FS + ':runQuery', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) }, body: JSON.stringify({ structuredQuery: sq }) });
  if (!r.ok) throw new Error('liste ' + r.status);
  return (await r.json()).filter(x => x.document).map(x => ({ id: x.document.name.split('/').pop(), f: x.document.fields || {} }));
}
const eqF = (f, v) => ({ fieldFilter: { field: { fieldPath: f }, op: 'EQUAL', value: { stringValue: v } } }), hasF = (f, v) => ({ fieldFilter: { field: { fieldPath: f }, op: 'ARRAY_CONTAINS', value: { stringValue: v } } });
async function admFlags(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  const L = await listQ(env, 'flags', eqF('st', 'new'), 80);
  const items = L.map(({ id, f }) => ({ id, to: str(f, 'to'), toPseudo: str(f, 'toPseudo'), toCode: str(f, 'toCode'), why: str(f, 'why') === 'score' ? 'Record inhabituel' : FLAGW[str(f, 'why')] || str(f, 'why'), ctx: str(f, 'ctx'), x: str(f, 'x'), bio: str(f, 'bio'), byPseudo: str(f, 'byPseudo'), img: !!str(f, 'img'), au: !!str(f, 'au'), at: tval(f, 'at') }))
    .sort((a, c) => (c.at > a.at ? 1 : -1));
  return { ok: true, items };
}
async function admMedia(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  const f = await getDoc(env, 'flags/' + String(b.id || '').replace(/[^A-Za-z0-9_]/g, ''));
  if (!f) return { error: 'Signalement introuvable', status: 404 };
  return { ok: true, img: str(f, 'img'), au: str(f, 'au') };
}
async function admMod(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  const act = String(b.do || ''), fid = String(b.flag || '').replace(/[^A-Za-z0-9_]/g, '');
  if (act === 'ok') {
    if (!fid) return { error: 'requête', status: 400 };
    await commit(env, [{ update: { name: DOCS + '/flags/' + fid, fields: { st: sv('ok') } }, updateMask: { fieldPaths: ['st'] }, currentDocument: { exists: true } }]);
    const m = /^score_([A-Za-z0-9]+)_(\w+)$/.exec(fid); // record accepté : il entre dans le classement
    if (m && LBV[m[2]]) { await lbXSet(env, m[1], m[2], 0); const [f, cos] = await Promise.all([getDoc(env, 'users/' + m[1]), getDoc(env, 'cos/' + m[1])]); if (f) await lbPut(env, m[1], [m[2]], f, cos); }
    return { ok: true };
  }
  if (!/^(m1|m7|ban|lift|look)$/.test(act)) return { error: 'requête', status: 400 };
  let to, pseudo, code, why = String(b.r || '').slice(0, 60);
  if (fid) { const f = await getDoc(env, 'flags/' + fid); if (!f) return { error: 'Signalement introuvable', status: 404 }; to = str(f, 'to'); pseudo = str(f, 'toPseudo'); code = str(f, 'toCode'); why = why || FLAGW[str(f, 'why')] || ''; }
  else { const tg = await admTarget(env, b); if (tg.error) return tg; to = tg.to; pseudo = tg.pseudo; code = tg.code; }
  if (to === uid) return { error: 'Tu ne peux pas te sanctionner toi-même', status: 400 };
  if (act === 'look') return Object.assign({ ok: true, pseudo, code }, await modState(env, to));
  const writes = [], now = Date.now();
  if (act === 'lift') writes.push({ delete: DOCS + '/mod/' + to });
  else {
    const m = act === 'm1' ? now + 864e5 : act === 'm7' ? now + 7 * 864e5 : 0;
    writes.push({ update: { name: DOCS + '/mod/' + to, fields: { m: iv(0), b: bv(act === 'ban'), r: sv(why || 'Signalements') } }, updateMask: { fieldPaths: ['m', 'b', 'r'] }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] });
    writes[0].update.fields.m = { integerValue: String(m) };
  }
  if (fid) writes.push({ update: { name: DOCS + '/flags/' + fid, fields: { st: sv('done') } }, updateMask: { fieldPaths: ['st'] } });
  writes.push(admLog(to, code, pseudo, act === 'lift' ? 'sanction levée' : act === 'ban' ? 'banni' : 'muet ' + (act === 'm1' ? '24 h' : '7 j'), uid));
  await commit(env, writes);
  let auth = '';
  if (act === 'ban') auth = await setDisabled(env, to, true);
  else if (act === 'lift') auth = await setDisabled(env, to, false);
  if (act === 'm1' || act === 'm7') { try { await pushOne(env, to, [act === 'm1' ? 'mute1' : 'mute7'], ['muteB'], { type: 'mod' }); } catch (e) {} }
  return { ok: true, pseudo, code, auth };
}
async function admBans(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  const L = await listQ(env, 'mod', null, 60), now = Date.now();
  const users = await Promise.all(L.map(x => getDoc(env, 'users/' + x.id).catch(() => null)));
  const items = L.map((x, i) => ({ code: str(users[i], 'code'), pseudo: str(users[i], 'pseudo') || 'Compte supprimé', b: !!(x.f.b && x.f.b.booleanValue), m: ival(x.f, 'm'), r: str(x.f, 'r') }))
    .filter(x => x.b || x.m > now);
  return { ok: true, items };
}

const spinLast = new Map();
// ---------- Appels : relais réseau et effacement des fiches ----------
// relais pour les réseaux qui bloquent la connexion directe : Cloudflare, ou un compte gratuit à nom et mot de passe fixes ; null = l'appli garde ses serveurs habituels
const TURN_HOST = 'free.expressturn.com:3478';
async function iceAct(env, uid) {
  const cf = env.TURN_KEY_ID && env.TURN_KEY_API_TOKEN;
  if (!cf && !(env.TURN_USER && env.TURN_PASS)) return { ok: true, ice: null };
  const day = clockNow(Date.now()).day, q = await getDoc(env, 'vq/' + uid), n = str(q, 'cd') === day ? ival(q, 'cn') : 0;
  if (n >= 30) return { ok: true, ice: null };
  await commit(env, [{ update: { name: DOCS + '/vq/' + uid, fields: { cd: sv(day), cn: iv(n + 1) } }, updateMask: { fieldPaths: ['cd', 'cn'] } }]);
  if (!cf) return { ok: true, ice: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: ['udp', 'tcp'].map(t => 'turn:' + TURN_HOST + '?transport=' + t), username: env.TURN_USER, credential: env.TURN_PASS }] };
  try {
    const r = await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/' + env.TURN_KEY_ID + '/credentials/generate-ice-servers', { method: 'POST', headers: { Authorization: 'Bearer ' + env.TURN_KEY_API_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ ttl: 10800, customIdentifier: (await acctOf(uid)).slice(0, 32) }) });
    return { ok: true, ice: r.ok ? (await r.json()).iceServers : null };
  } catch (e) { return { ok: true, ice: null }; }
}
const docsOf = async (env, parent, from, limit) => { const r = await fetch(FS + parent + ':runQuery', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) }, body: JSON.stringify({ structuredQuery: { from: [from], limit } }) }); if (!r.ok) throw new Error('liste ' + r.status); return (await r.json()).filter(x => x.document).map(x => x.document); };
// fin d'appel : la fiche et les adresses réseau échangées sont effacées
async function callDel(env, uid, b) {
  const id = String(b.id || ''); if (!/^[A-Za-z0-9]{1,40}$/.test(id)) return { error: 'requête', status: 400 };
  const c = await getDoc(env, 'calls/' + id); if (!c) return { ok: true };
  if (str(c, 'from') !== uid && str(c, 'to') !== uid) return { error: 'appel', status: 403 };
  if (/^(ringing|active)$/.test(str(c, 'state'))) return { error: 'appel en cours', status: 409 };
  await commit(env, [...(await docsOf(env, '/calls/' + id, { collectionId: 'cands' }, 400)).map(d => ({ delete: d.name })), { delete: DOCS + '/calls/' + id }]);
  return { ok: true };
}
// ménage quotidien : fiches créées depuis plus longtemps que « age » (tous : aussi dans les sous-dossiers)
async function purge(env, col, tous, age) {
  for (let i = 0; i < 6; i++) {
    const l = await docsOf(env, '', { collectionId: col, allDescendants: tous }, 400), vieux = l.filter(d => Date.parse(d.createTime) < Date.now() - age);
    if (vieux.length) await commit(env, vieux.map(d => ({ delete: d.name })));
    if (l.length < 400 || !vieux.length) return;
  }
}
// ---------- Classements et recherche de joueurs ----------
// L'appli ne charge plus tous les profils : elle demande ici les 50 premiers d'un jeu, gardés dans lb/<jeu> (une seule lecture par affichage).
// La liste est refaite toutes les 6 heures ; entre-temps, chaque nouveau record annoncé par l'appli (lbme) est glissé à sa place.
const LBG = ['tong', 'carnage', 'bblast', 'lizard', 'plat', 'snake', 'g2048i', 'g2048goal', 'blocs', 'space', 'arrows', 'potions', 'race0', 'race1', 'race2', 'race3'];
const LBT = 6 * 3600e3, LBA = 10 * 60e3; // durée de garde : un jeu, le général
const fsPost = async (env, path, body) => { const r = await fetch(FS + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) }, body: JSON.stringify(body) }); if (!r.ok) throw new Error('base ' + r.status); return r.json(); };
const lbRead = f => { try { return f ? { t: ival(f, 't'), l: JSON.parse(str(f, 'j')) } : null; } catch (e) { return null; } };
const lbSave = (env, g, t, l, n) => commit(env, [{ update: { name: DOCS + '/lb/' + g, fields: { t: ivL(t), j: sv(JSON.stringify(l)), ...(n ? { n: iv(n) } : {}) } } }]);
const lbVal = v => (v ? Math.floor(+(v.integerValue || v.doubleValue) || 0) : 0), lbCos = f => Object.fromEntries(['f', 'n', 'g', 't', 'cc'].filter(k => str(f, k)).map(k => [k, str(f, k)]));
const lbRow = (u, f, g, cos) => { const sc = (f.sc && f.sc.mapValue && f.sc.mapValue.fields) || {}, c = lbCos(cos); return { u, p: str(f, 'pseudo'), a: ival(f, 'av'), v: lbVal(sc[g]), n: LBG.filter(k => lbVal(sc[k]) > 0).length, ...(Object.keys(c).length ? { c } : {}) }; };
// remet un joueur à sa place dans les listes déjà faites (f : son profil, ou null pour l'en retirer)
async function lbPut(env, uid, ks, f, cos) {
  for (let tour = 0; tour < 2; tour++) {
    const ws = [];
    for (const { found } of await fsPost(env, ':batchGet', { documents: ks.map(k => DOCS + '/lb/' + k) })) if (found) {
      const g = found.name.split('/').pop(), c = lbRead(found.fields); if (!c) continue;
      const r = f && g !== 'all' ? lbRow(uid, f, g, cos) : null, l = c.l.filter(x => x.u !== uid); if (r && r.v > 0 && (c.l.length < 100 || r.v >= l[l.length - 1].v)) l.push(r);
      const j = JSON.stringify(l.sort((x, y) => y.v - x.v).slice(0, 100));
      if (j !== str(found.fields, 'j')) ws.push({ update: { name: found.name, fields: { j: sv(j) } }, updateMask: { fieldPaths: ['j'] }, currentDocument: { updateTime: found.updateTime } });
    }
    if (!ws.length || (await commitRaw(env, ws)).ok) return;
  }
}
async function lbMe(env, uid, b) {
  const ks = [...new Set(Array.isArray(b.k) ? b.k : [])].filter(k => LBG.includes(k)), d = b.d && typeof b.d === 'object' ? b.d : {}; if (!ks.length) return { ok: true };
  const [f, cos, x] = await Promise.all([getDoc(env, 'users/' + uid), getDoc(env, 'cos/' + uid), lbX(env)]); if (!f) return { ok: true };
  const bons = []; for (const g of ks) if (await lbOk(env, uid, f, g, x, d[g])) bons.push(g);
  if (bons.length) await lbPut(env, uid, bons, f, cos);
  return Object.defineProperty({ ok: true }, 'nb', { value: bons.length && bons.map(g => [g, lbVal(f.sc.mapValue.fields[g])]) }); // nb : records valables, pour les points de jeu, jamais envoyés au téléphone
}
// ---- Contrôle des records : [a, b, c, plafond] = au plus a·s² + b·s + c points en s secondes de jeu ; au-delà du plafond, l'admin vérifie toujours.
// Un record refusé n'entre pas dans les classements et arrive dans Admin › Signalements ; l'admin l'accepte ou efface les records du joueur.
const LBV = { tong: [0, 800, 8000, 3e6], carnage: [0, 1 / 45, 2, 5000], bblast: [4, 100, 1500, 15e5], lizard: [0, .67, 3, 2000], plat: [0, 200, 2500, 3e5], snake: [0, 20, 100, 3400], g2048i: [0, 800, 3000, 3e6], g2048goal: [0, 6000, 1e4, 5e6],
  blocs: [10, 150, 2000, 1e6], space: [0, 1200, 5000, 2e6], arrows: [0, .67, 3, 2000], potions: [0, .67, 3, 2000], race0: [0, 150, 300, 3e4], race1: [0, 150, 300, 3e4], race2: [0, 150, 300, 3e4], race3: [0, 150, 300, 3e4] };
const LBN = { tong: 'Tongkitong', carnage: 'Carnage', bblast: 'Block Blast', lizard: 'Lézard', plat: 'Aventure', snake: 'Snake', g2048i: '2048 infini', g2048goal: '2048 objectif', blocs: 'Blocs', space: 'Astro', arrows: 'Flèches', potions: 'Fioles', race0: 'Bolide Campagne', race1: 'Bolide Lune', race2: 'Bolide Désert', race3: 'Bolide Arctique' };
// lb/x : records en attente de l'admin, { joueur: { jeu: score } }
const lbX = async env => { const d = await getRaw(env, 'lb/x'); let o = {}; try { o = JSON.parse(str(d.fields, 'j')) || {}; } catch (e) {} return { o, ut: d.updateTime }; };
async function lbXSet(env, uid, g, v) { // v : score mis en attente (0 : le retirer ; sans jeu : tous ceux du joueur)
  for (let i = 0; i < 3; i++) {
    const { o, ut } = await lbX(env); if (!v && !(o[uid] && (!g || g in o[uid]))) return;
    if (v) (o[uid] = o[uid] || {})[g] = v; else if (g) delete o[uid][g]; if (o[uid] && (!g || !Object.keys(o[uid]).length)) delete o[uid];
    if ((await commitRaw(env, [{ update: { name: DOCS + '/lb/x', fields: { j: sv(JSON.stringify(o)) } }, currentDocument: ut ? { updateTime: ut } : { exists: false } }])).ok) return;
  }
}
async function lbOk(env, uid, f, g, x, d) {
  const v = lbVal(((f.sc && f.sc.mapValue && f.sc.mapValue.fields) || {})[g]), att = x.o[uid] && x.o[uid][g]; if (att && v >= att) return false;
  const [a, b, c, max] = LBV[g], s = Array.isArray(d) ? Math.max(0, +d[0] || 0) : -1, base = s < 0 ? 0 : Math.max(0, +d[1] || 0);
  if (v <= max && (s < 0 || v - base <= a * s * s + b * s + c)) return true;
  const id = 'score_' + uid + '_' + g, vieux = await getDoc(env, 'flags/' + id); if (vieux && str(vieux, 'st') === 'ok' && ival(vieux, 'n') >= v) return true; // déjà accepté par l'admin
  const txt = LBN[g] + ' : ' + v + (s < 0 ? '' : ' en ' + Math.round(s) + ' s de jeu'), F = { by: sv(''), byPseudo: sv('Contrôle automatique'), to: sv(uid), toPseudo: sv(str(f, 'pseudo')), toCode: sv(str(f, 'code')), why: sv('score'), ctx: sv('record'), x: sv(txt), n: iv(v), st: sv('new') };
  await commit(env, [{ update: { name: DOCS + '/flags/' + id, fields: F }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }]); (x.o[uid] = x.o[uid] || {})[g] = v; await lbXSet(env, uid, g, v);
  if (!vieux || str(vieux, 'st') !== 'new') await mailAdmin(env, '🏆 Record à vérifier : ' + str(f, 'pseudo'), '<h2>Record inhabituel</h2><p><b>' + escH(str(f, 'pseudo')) + '</b> #' + escH(str(f, 'code')) + '</p><p>' + escH(txt) + '</p><p>Il n’apparaît pas dans les classements. À accepter ou à effacer dans l’appli : Paramètres › Admin › Signalements.</p>');
  return false;
}
// les 100 premiers d'un jeu (l'appli en montre 50, ou ceux du pays du joueur), avec leurs effets de pseudo et leur pays ; n = nombre de jeux où le joueur a un score (pour le général)
async function lbFill(env, g, t) {
  const brut = (await fsPost(env, ':runQuery', { structuredQuery: { from: [{ collectionId: 'users' }], select: { fields: ['pseudo', 'av', 'sc', 'code'].map(f => ({ fieldPath: f })) }, orderBy: [{ field: { fieldPath: 'sc.' + g }, direction: 'DESCENDING' }], limit: 100 } })).filter(x => x.document)
    .map(({ document: { name, fields } }) => ({ u: name.split('/').pop(), f: fields })), X = await lbX(env), rows = [];
  for (const { u, f } of brut) { const r = lbRow(u, f, g); if (r.v > 0 && (await lbOk(env, u, f, g, X))) rows.push(r); }
  if (rows.length) for (const { found } of await fsPost(env, ':batchGet', { documents: rows.map(x => DOCS + '/cos/' + x.u), mask: { fieldPaths: ['f', 'n', 'g', 't', 'cc'] } })) if (found) {
    const c = lbCos(found.fields); if (Object.keys(c).length) rows.find(x => x.u === found.name.split('/').pop()).c = c;
  }
  await lbSave(env, g, t, rows); return rows;
}
// Classement général de la semaine : les points de jeu de tous les joueurs (pt/{joueur}.k, écrit par plus.js), remis à zéro chaque lundi.
// Les 50 premiers sont gardés 20 minutes dans lb/sem ; celui qui regarde est toujours remis à sa vraie place (me = sa place, mv = ses points).
const SEM_N = 50, SEM_T = 20 * 60e3;
async function semLignes(env, L) { // [{ u, v }…] → lignes complètes (pseudo, couleur, effets, pays) : 2 lectures par joueur
  const F = {}; if (L.length) for (const { found } of await fsPost(env, ':batchGet', { documents: L.flatMap(({ u }) => [DOCS + '/users/' + u, DOCS + '/cos/' + u]), mask: { fieldPaths: ['pseudo', 'av', 'f', 'n', 'g', 't', 'cc'] } })) if (found) F[found.name.split('/').slice(-2).join('/')] = found.fields || {};
  return L.filter(({ u }) => F['users/' + u]).map(({ u, v }) => { const f = F['users/' + u], c = lbCos(F['cos/' + u]); return { u, p: str(f, 'pseudo'), a: ival(f, 'av'), v, ...(Object.keys(c).length ? { c } : {}) }; });
}
async function semAct(env, uid, t) {
  const w = weekOf(clockNow(t).day), plus = v => ({ fieldFilter: { field: { fieldPath: 'k' }, op: 'GREATER_THAN', value: { integerValue: String(semK(w, v)) } } });
  const [d, f] = await Promise.all([getDoc(env, 'lb/sem'), getDoc(env, 'pt/' + uid)]), c = lbRead(d); let l = c && t - c.t < SEM_T && weekOf(clockNow(c.t).day) === w ? c.l : null;
  if (!l) {
    const L = (await fsPost(env, ':runQuery', { structuredQuery: { from: [{ collectionId: 'pt' }], select: { fields: ['ws', 'k'].map(x => ({ fieldPath: x })) }, where: plus(0), orderBy: [{ field: { fieldPath: 'k' }, direction: 'DESCENDING' }], limit: SEM_N } })).filter(x => x.document);
    l = await semLignes(env, L.map(({ document: x }) => ({ u: x.name.split('/').pop(), v: ival(x.fields, 'ws') }))); await lbSave(env, 'sem', t, l);
  }
  const mv = str(f, 'w') === w ? ival(f, 'ws') : 0, moi = l.find(x => x.u === uid); l = l.filter(x => x !== moi); let me = 0;
  if (mv > 0) {
    const i = l.filter(x => x.v >= mv).length, r = i < SEM_N && (moi ? { ...moi, v: mv } : (await semLignes(env, [{ u: uid, v: mv }]))[0]);
    if (r) { l.splice(i, 0, r); l = l.slice(0, SEM_N); me = i + 1; } else me = 1 + await countQ(env, 'pt', plus(mv));
  }
  const fin = new Date(w + 'T12:00:00Z'); fin.setUTCDate(fin.getUTCDate() + 7); return { ok: true, l, me, mv, fin: fin.toISOString().slice(0, 10) };
}
async function lbAct(env, uid, b, t) {
  const g = String(b.g || 'all'), vue = (t0, l, more, nb) => ({ ok: true, t: t0, l: l.map(({ n, ...x }) => x), ...(nb ? { n: nb } : {}), ...(more ? { more: true } : {}) });
  if (g === 'sem') return semAct(env, uid, t);
  if (g !== 'all' && !LBG.includes(g)) return { error: 'Jeu inconnu', status: 400 };
  const d = await getDoc(env, 'lb/' + g), c = lbRead(d);
  if (g !== 'all') {
    const bon = c && t - c.t < LBT, l = bon ? c.l : await lbFill(env, g, t), r = vue(bon ? c.t : t, l), v = Math.min(1e12, Math.floor(+b.v) || 0);
    // pas dans les 100 premiers : sa place exacte = le nombre de joueurs qui ont mieux que son score
    if (v > 0 && !l.some(x => x.u === uid)) r.me = 1 + await countQ(env, 'users', { fieldFilter: { field: { fieldPath: 'sc.' + g }, op: 'GREATER_THAN', value: { integerValue: String(v) } } });
    return r;
  }
  if (c && t - c.t < LBA) return vue(c.t, c.l, false, ival(d, 'n'));
  // général : 1er d'un jeu 100 points, 2e 90… 10 points au minimum par jeu où on a un score ; on remet à jour 4 jeux au plus par demande
  const B = {}; for (const { found } of await fsPost(env, ':batchGet', { documents: LBG.map(k => DOCS + '/lb/' + k) })) if (found) B[found.name.split('/').pop()] = lbRead(found.fields);
  const vieux = LBG.filter(k => !B[k] || t - B[k].t >= LBT).sort((x, y) => (B[x] ? B[x].t : 0) - (B[y] ? B[y].t : 0));
  for (const k of vieux.slice(0, 4)) B[k] = { t, l: await lbFill(env, k, t) };
  const T = new Map(); for (const k of LBG) if (B[k]) B[k].l.forEach((x, i) => { const o = T.get(x.u) || { ...x, v: 10 * x.n }; if (i < 9) o.v += 90 - 10 * i; if (x.c) o.c = x.c; T.set(x.u, o); });
  const l = [...T.values()].sort((x, y) => y.v - x.v).slice(0, 100), more = LBG.some(k => !B[k]);
  if (more) return vue(t, l, more);
  const nb = await countQ(env, 'users').catch(() => 0); // nombre de joueurs inscrits, affiché dans le profil
  await lbSave(env, 'all', t, l, nb); return vue(t, l, false, nb);
}
// profils publics des joueurs affichés (carte, groupe, demande envoyée) ; am : ce joueur m'a ajouté
async function profAct(env, uid, b) {
  const ids = [...new Set(Array.isArray(b.u) ? b.u : [])].filter(x => typeof x === 'string' && ID_RE.test(x)).slice(0, 30), l = {};
  if (ids.length) for (const { found } of await fsPost(env, ':batchGet', { documents: ids.flatMap(u => [DOCS + '/users/' + u, DOCS + '/cos/' + u]) })) if (found) {
    const [c, u] = found.name.split('/').slice(-2), f = found.fields || {}, o = l[u] = l[u] || {};
    if (c === 'cos') o.c = Object.fromEntries(Object.keys(f).filter(k => str(f, k)).map(k => [k, str(f, k)]));
    else { const sc = (f.sc && f.sc.mapValue && f.sc.mapValue.fields) || {}; o.p = { pseudo: str(f, 'pseudo'), av: ival(f, 'av'), code: str(f, 'code'), bio: str(f, 'bio'), sc: Object.fromEntries(Object.keys(sc).map(k => [k, lbVal(sc[k])])), ph: bval(f, 'ph') }; if (arr(f, 'out').includes(uid)) o.am = true; }
  }
  for (const u in l) if (!l[u].p) delete l[u];
  return { ok: true, l };
}
// recherche : code ami exact, ou début de pseudo (la base distingue les majuscules : on essaie les écritures courantes)
async function findAct(env, uid, b) {
  const q = typeof b.q === 'string' ? b.q.trim().replace(/^#/, '').slice(0, 16) : ''; if (q.length < 2) return { ok: true, l: [] };
  const code = q.toUpperCase().replace(/[^A-Z0-9]/g, ''), fld = { fieldPath: 'pseudo' }, U = new Map();
  if (code.length === 6) for (const x of await usersByCode(env, code)) U.set(x.uid, x.f);
  for (const v of new Set([q, q.toLowerCase(), q[0].toUpperCase() + q.slice(1).toLowerCase(), q.toUpperCase()]))
    for (const x of await listQ(env, 'users', { compositeFilter: { op: 'AND', filters: [['GREATER_THAN_OR_EQUAL', v], ['LESS_THAN', v + '\uf8ff']].map(([op, s]) => ({ fieldFilter: { field: fld, op, value: { stringValue: s } } })) } }, 8)) U.set(x.id, x.f);
  U.delete(uid);
  return { ok: true, l: [...U].slice(0, 20).map(([u, f]) => ({ u, p: str(f, 'pseudo'), a: ival(f, 'av') })) };
}
// ---------- Suppression des données d'un joueur ----------
// supprime solde, objets et cosmétiques, mais garde les compteurs de limites (tours, cadeau, recharge, échanges, défis de la semaine) :
// sinon effacer son portefeuille remettait les tours à zéro et permettait de les rejouer à l'infini
async function walletWipe(env, uid) {
  const w = await getRaw(env, 'wallet/' + uid), keep = {};
  for (const k of ['hk', 'hn', 'dk', 'da', 'sd', 'gk', 'gs', 'rk', 'rak', 'ra', 'rau', 'xk', 'xn', 'wk', 'wc', 'wb', 'rp']) if (w.fields && w.fields[k]) keep[k] = w.fields[k];
  return [Object.keys(keep).length ? { update: { name: DOCS + '/wallet/' + uid, fields: keep }, currentDocument: { updateTime: w.updateTime } } : { delete: DOCS + '/wallet/' + uid }, { delete: DOCS + '/cos/' + uid }];
}
// Compte : tout ce qui porte le joueur est effacé. Restent les messages déjà envoyés (ils appartiennent aussi à ses amis), la preuve des achats, les sanctions et les compteurs ci-dessus.
async function delAcct(env, uid, t) {
  const D = x => ({ delete: DOCS + '/' + x }), jour = x => clockNow(x).day.replace(/-/g, '');
  const [cf, ct, du, vt, gr, wal] = await Promise.all([listQ(env, 'calls', eqF('from', uid), 10), listQ(env, 'calls', eqF('to', uid), 10), listQ(env, 'duels', hasF('p', uid), 100), listQ(env, 'votev', eqF('u', uid), 200), listQ(env, 'groups', hasF('m', uid), 10), walletWipe(env, uid)]);
  const ws = [...wal, ...[...cf, ...ct].map(x => D('calls/' + x.id)), ...du.map(x => D('duels/' + x.id)), ...vt.map(x => D('votev/' + x.id))];
  for (const x of [...cf, ...ct]) for (const c of await docsOf(env, '/calls/' + x.id, { collectionId: 'cands' }, 100)) ws.push({ delete: c.name });
  for (const g of gr) {
    const m = arr(g.f, 'm').filter(x => x !== uid);
    if (m.length > 1) ws.push({ update: { name: DOCS + '/groups/' + g.id, fields: { m: { arrayValue: { values: m.map(sv) } }, o: sv(m.includes(str(g.f, 'o')) ? str(g.f, 'o') : m[0]) } }, updateMask: { fieldPaths: ['m', 'o'] } });
    else { for (const d of await docsOf(env, '/groups/' + g.id, { collectionId: 'messages' }, 300)) ws.push({ delete: d.name }); ws.push(D('groups/' + g.id)); }
  }
  for (const d of [jour(t), jour(t - 864e5)]) if (await getDoc(env, 'daily/' + d)) ws.push({ update: { name: DOCS + '/daily/' + d, fields: {} }, updateMask: { fieldPaths: ['t.`' + uid + '`'] } });
  const pt = await getDoc(env, 'pt/' + uid); if (pt && str(pt, 'gid')) ws.push({ update: { name: DOCS + '/ligue/' + str(pt, 'gid'), fields: {} }, updateMask: { fieldPaths: ['m.`' + uid + '`'] } });
  for (const c of ['photos', 'stats', 'priv', 'tokens', 'cgu', 'vq', 'fq', 'vseen', 'tm', 'pt', 'anniv', 'don', 'users']) ws.push(D(c + '/' + uid));
  for (let i = 0; i < ws.length; i += 400) await commit(env, ws.slice(i, i + 400));
  await lbPut(env, uid, ['all', 'sem', ...LBG], null); await IDEES.jourOte(env, uid);
  if (env.PRESENCE) try { await env.PRESENCE.get(env.PRESENCE.idFromName('all')).fetch(new Request('https://x/forget', { headers: { 'X-Uid': uid } })); } catch (e) {}
  // l'identité de connexion en dernier : si une étape rate, le joueur garde son compte et peut recommencer
  let auth = 'erreur';
  try {
    const r = await fetch('https://identitytoolkit.googleapis.com/v1/projects/' + PROJECT + '/accounts:delete', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await saToken(env, 'https://www.googleapis.com/auth/cloud-platform') }, body: JSON.stringify({ localId: uid }) });
    auth = r.ok ? 'ok' : 'http ' + r.status;
  } catch (e) {}
  return { ok: true, auth };
}
// ---------- Groupes : création et ajout de membres vérifiés par le serveur (seulement ses amis, pas les sanctionnés) ----------
const ID_RE = /^[A-Za-z0-9]{1,64}$/;
// ---- Vote des futures mises à jour : publications créées par l'admin (« vote »). Deux modes : « q » = question à 2 choix (a / b), « r » = une réaction (👍).
// Une réponse par compte et par publication (« votev/{id}_{uid} », champ c), compteurs dans la publication (n, na, nb). « vseen/{uid} » = dernière ouverture du vote (pastille). ----
const VOTE_ST = ['open', 'planned', 'done', 'closed'], VOTE_ID = /^[A-Za-z0-9]{20}$/, VOTE_CF = { r: 'n', a: 'na', b: 'nb' };
const voteLock = new Map();
const tsMs = f => { const v = f && f.at && f.at.timestampValue; const t = v ? Date.parse(v) : 0; return t || 0; };
const voteView = (id, f, mine, seen) => ({ id, title: str(f, 'title'), desc: str(f, 'desc'), cat: str(f, 'cat'), st: str(f, 'st'), mode: str(f, 'mode') === 'q' ? 'q' : 'r', a: str(f, 'a'), b: str(f, 'b'), ma: str(f, 'ma'), mb: str(f, 'mb'),
  n: Math.max(0, ival(f, 'n')), na: Math.max(0, ival(f, 'na')), nb: Math.max(0, ival(f, 'nb')), me: mine.get(id) || '', isNew: str(f, 'st') === 'open' && tsMs(f) > seen });
async function voteList(env, uid, all) {
  const [props, mine, sf] = await Promise.all([listQ(env, 'vote', null, 100), uid ? listQ(env, 'votev', eqF('u', uid), 200) : [], uid ? getDoc(env, 'vseen/' + uid) : null]);
  const mi = new Map(mine.map(x => [str(x.f, 'p'), str(x.f, 'c') || 'r'])), seen = sf && sf.t && sf.t.timestampValue ? Date.parse(sf.t.timestampValue) : 0;
  const list = props.filter(p => all || str(p.f, 'st') !== 'closed').map(p => voteView(p.id, p.f, mi, seen)).sort((a, b) => (a.st === 'open' ? 0 : 1) - (b.st === 'open' ? 0 : 1) || tsMs(props.find(p => p.id === b.id).f) - tsMs(props.find(p => p.id === a.id).f));
  return { list, unseen: list.filter(x => x.isNew && !x.me).length };
}
async function voteAct(env, uid, b) {
  const op = String(b.op || '');
  if (op === 'list') return Object.assign({ ok: true }, await voteList(env, uid, false));
  if (op === 'count') return { ok: true, unseen: (await voteList(env, uid, false)).unseen };
  if (op === 'seen') { await commit(env, [{ update: { name: DOCS + '/vseen/' + uid, fields: {} }, updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }] }]); return { ok: true, unseen: 0 }; }
  if (op !== 'vote' && op !== 'unvote') return { error: 'requête', status: 400 };
  const id = String(b.id || ''); if (!VOTE_ID.test(id)) return { error: 'requête', status: 400 };
  // il faut un vrai compte TWIKAP (profil créé), pas juste une connexion vide
  if (!(await getDoc(env, 'users/' + uid))) return { error: 'Crée ton profil dans Social pour voter.', status: 403 };
  if (voteLock.has(uid)) return { error: 'Doucement !', status: 429 };
  voteLock.set(uid, 1);
  try {
    const p = await getRaw(env, 'vote/' + id); if (!p.fields) return { error: 'Proposition introuvable', status: 404 };
    if (str(p.fields, 'st') !== 'open') return { error: 'Le vote est fermé pour cette publication.', status: 400 };
    const mode = str(p.fields, 'mode') === 'q' ? 'q' : 'r', vd = DOCS + '/votev/' + id + '_' + uid, pd = DOCS + '/vote/' + id, cur = await getRaw(env, 'votev/' + id + '_' + uid), old = cur.fields ? (str(cur.fields, 'c') || 'r') : '';
    const bump = (c, d) => ({ update: { name: pd, fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [{ fieldPath: VOTE_CF[c], increment: iv(d) }], currentDocument: { exists: true } });
    if (op === 'vote') {
      const c = String(b.c || (mode === 'r' ? 'r' : '')); if (mode === 'r' ? c !== 'r' : !(c === 'a' || c === 'b')) return { error: 'requête', status: 400 };
      if (old === c) return Object.assign({ ok: true, already: true }, await voteList(env, uid, false));
      const ws = old
        ? [{ update: { name: vd, fields: { c: sv(c) } }, updateMask: { fieldPaths: ['c'] }, currentDocument: { updateTime: cur.updateTime } }, bump(old, -1), bump(c, 1)]
        : [{ update: { name: vd, fields: { p: sv(id), u: sv(uid), c: sv(c) } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }, bump(c, 1)];
      const r = await commitRaw(env, ws);
      if (!r.ok && r.status !== 409 && r.status !== 400) throw new Error('vote ' + r.status);
    } else if (old) {
      const r = await commitRaw(env, [{ delete: vd, currentDocument: { updateTime: cur.updateTime } }, bump(old, -1)]);
      if (!r.ok && r.status !== 404 && r.status !== 400 && r.status !== 409) throw new Error('vote ' + r.status);
    }
    return Object.assign({ ok: true }, await voteList(env, uid, false));
  } finally { voteLock.delete(uid); }
}
// notif « nouveau vote » à tous les joueurs qui ont activé les notifications : l'appli de l'admin appelle cette étape page par page (35 appareils à la fois)
async function votePush(env, id, page) {
  const p = await getRaw(env, 'vote/' + id); if (!p.fields) return { error: 'Proposition introuvable', status: 404 };
  if (!bval(p.fields, 'notif') || str(p.fields, 'st') !== 'open') return { ok: true, sent: 0, next: null };
  const vt = str(p.fields, 'title').slice(0, 120);
  const q = new URLSearchParams({ pageSize: '35' }); if (page) q.set('pageToken', String(page));
  const r = await fetch('https://firestore.googleapis.com/v1/' + DOCS + '/tokens?' + q, { headers: { Authorization: 'Bearer ' + await googleToken(env) } });
  if (!r.ok) return { error: 'liste ' + r.status, status: 502 };
  const d = await r.json(), docs = d.documents || [], dead = []; let sent = 0;
  await Promise.all(docs.map(async doc => {
    const f = doc.fields || {}, token = str(f, 't'), plat = str(f, 'p') || 'legacy', lg = str(f, 'l'); if (!token) return;
    const title = nt(lg, 'vote'), body = nt(lg, 'voteB', { t: vt });
    const message = { token, notification: { title, body }, data: { type: 'vote', id },
      android: { priority: 'HIGH', ttl: '172800s', notification: { channel_id: /3$/.test(plat) ? 'social3' : plat === 'android2' ? 'social2' : 'social', sound: 'default', tag: 'vote' } }, webpush: { headers: { TTL: '172800' } } };
    const res = await fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) }, body: JSON.stringify({ message }) });
    if (res.ok) sent++; else if (res.status === 404) dead.push(doc.name);
  }));
  if (dead.length) try { await commit(env, dead.map(name => ({ delete: name }))); } catch (e) {}
  return { ok: true, sent, next: d.nextPageToken || null };
}
// Photo ou vidéo d'un choix (ma, mb) : le serveur signe l'envoi, le fichier part directement du téléphone vers Cloudinary (dossier twikap/votes), la publication garde son adresse
const CLD = 'ddskcgdng', CLD_KEY = '726119275891456', VOTE_M = /^https:\/\/res\.cloudinary\.com\/ddskcgdng\/(image|video)\/upload\/v\d{1,12}\/(twikap\/votes\/[A-Za-z0-9]{20})\.(jpg|jpeg|png|webp|mp4|mov|webm|m4v|3gp|mkv)$/;
// vidéo : version 720p (h264, lisible partout) préparée en arrière-plan : le plan gratuit ne transforme en direct que les vidéos de moins de 40 Mo
const CLD_V = { allowed_formats: 'mp4,mov,webm,m4v,3gp,mkv', eager: 'c_limit,w_720,h_720/q_auto:good,vc_h264', eager_async: 'true' };
async function cldSign(env, p) {
  const q = { ...p, timestamp: Math.floor(Date.now() / 1000) }, s = Object.keys(q).sort().map(k => k + '=' + q[k]).join('&');
  return { p: q, sig: [...new Uint8Array(await crypto.subtle.digest('SHA-1', enc.encode(s + env.CLOUDINARY_SECRET)))].map(x => x.toString(16).padStart(2, '0')).join('') };
}
async function voteMediaDel(env, f) {
  for (const k of ['ma', 'mb']) { const m = VOTE_M.exec(str(f, k)); if (!m || !env.CLOUDINARY_SECRET) continue;
    try { const g = await cldSign(env, { public_id: m[2], invalidate: 'true' }); await fetch('https://api.cloudinary.com/v1_1/' + CLD + '/' + m[1] + '/destroy', { method: 'POST', body: new URLSearchParams({ ...g.p, api_key: CLD_KEY, signature: g.sig }) }); } catch (e) {} }
}
async function admVote(env, uid, b) {
  if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
  const op = String(b.op || 'list'), id = String(b.id || '');
  if (op === 'list') return Object.assign({ ok: true }, await voteList(env, '', true));
  if (op === 'sign') {
    if (!env.CLOUDINARY_SECRET) return { error: 'Les photos et vidéos ne sont pas encore activées.', status: 503 };
    const v = b.k === 'v';
    return { ok: true, cloud: CLD, key: CLD_KEY, kind: v ? 'video' : 'image', ...(await cldSign(env, { public_id: 'twikap/votes/' + rid(), ...(v ? CLD_V : { allowed_formats: 'jpg,png,webp' }) })) };
  }
  if (op === 'add') {
    const title = String(b.title || '').trim().slice(0, 80), desc = String(b.desc || '').trim().slice(0, 200), mode = b.mode === 'q' ? 'q' : 'r';
    const a = String(b.a || '').trim().slice(0, 40), c = String(b.b || '').trim().slice(0, 40);
    if (title.length < 3) return { error: 'Titre trop court', status: 400 };
    if (mode === 'q' && (!a || !c)) return { error: 'Écris les deux choix A et B', status: 400 };
    if ([b.ma, b.mb].some(u => u && (typeof u !== 'string' || !VOTE_M.test(u)))) return { error: 'Photo ou vidéo refusée', status: 400 };
    if ((await listQ(env, 'vote', eqF('st', 'open'), 100)).length >= 30) return { error: 'Déjà 30 publications ouvertes : ferme-en une.', status: 400 };
    const nid = rid(), f = { title: sv(title), desc: sv(desc), mode: sv(mode), st: sv('open'), n: iv(0), na: iv(0), nb: iv(0), notif: bv(b.notif) }; if (mode === 'q') { f.a = sv(a); f.b = sv(c); if (b.ma) f.ma = sv(b.ma); if (b.mb) f.mb = sv(b.mb); }
    await commit(env, [{ update: { name: DOCS + '/vote/' + nid, fields: f }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }]);
    return Object.assign({ ok: true, id: nid }, await voteList(env, '', true));
  }
  if (!VOTE_ID.test(id)) return { error: 'requête', status: 400 };
  if (op === 'notify') return await votePush(env, id, b.page);
  if (op === 'status') {
    const st = String(b.st || ''); if (!VOTE_ST.includes(st)) return { error: 'Statut inconnu', status: 400 };
    await commit(env, [{ update: { name: DOCS + '/vote/' + id, fields: { st: sv(st) } }, updateMask: { fieldPaths: ['st'] }, currentDocument: { exists: true } }]);
    return Object.assign({ ok: true }, await voteList(env, '', true));
  }
  if (op === 'del') {
    const vs = await listQ(env, 'votev', eqF('p', id), 500), old = await getDoc(env, 'vote/' + id);
    for (let i = 0; i < vs.length; i += 400) await commit(env, vs.slice(i, i + 400).map(x => ({ delete: DOCS + '/votev/' + id + '_' + str(x.f, 'u') })));
    await commit(env, [{ delete: DOCS + '/vote/' + id }]);
    await voteMediaDel(env, old);
    return Object.assign({ ok: true }, await voteList(env, '', true));
  }
  return { error: 'requête', status: 400 };
}
async function grpAct(env, uid, b) {
  const op = String(b.op || '');
  if (op === 'kick') { // retirer un membre : le créateur du groupe (ou, s'il est parti, le plus ancien membre)
    const gid = String(b.g || ''), u = String(b.u || ''); if (!ID_RE.test(gid) || !ID_RE.test(u) || u === uid) return { error: 'requête', status: 400 };
    for (let tries = 0; tries < 3; tries++) {
      const g = await getRaw(env, 'groups/' + gid), m = arr(g.fields, 'm'), o = str(g.fields, 'o');
      if (!g.fields) return { error: 'Groupe introuvable', status: 404 };
      if ((m.includes(o) ? o : m[0]) !== uid) return { error: 'Seul le créateur du groupe peut retirer quelqu’un', status: 403 };
      if (!m.includes(u)) return { ok: true };
      const r = await commitRaw(env, [{ update: { name: DOCS + '/groups/' + gid, fields: { m: { arrayValue: { values: m.filter(x => x !== u).map(sv) } } } }, updateMask: { fieldPaths: ['m'] }, updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], currentDocument: { updateTime: g.updateTime } }]);
      if (r.ok) return { ok: true };
      if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
    }
    return { error: 'Réessaie', status: 503 };
  }
  if (op !== 'create' && op !== 'add') return { error: 'requête', status: 400 };
  const ms = await modState(env, uid);
  if (ms.b || ms.m > Date.now()) return { error: 'Action impossible pendant une sanction', status: 403 };
  const list = [...new Set((Array.isArray(b.m) ? b.m : []).map(String))].filter(x => ID_RE.test(x) && x !== uid).slice(0, 12);
  const me = await getDoc(env, 'users/' + uid);
  if (!me) return { error: 'Crée ton profil d’abord', status: 400 };
  const myOut = arr(me, 'out');
  const ok = await Promise.all(list.map(async x => {
    if (!myOut.includes(x)) return false;
    const [t, pv] = await Promise.all([getDoc(env, 'users/' + x), getDoc(env, 'priv/' + x)]);
    return !!t && arr(t, 'out').includes(uid) && !arr(t, 'dec').includes(uid) && !arr(pv, 'dec').includes(uid);
  }));
  if (ok.some(v => !v)) return { error: 'Tu ne peux ajouter que tes amis', status: 403 };
  if (op === 'create') {
    const n = String(b.n || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    if (!n) return { error: 'Donne un nom au groupe', status: 400 };
    if (list.length < 2 || list.length > 11) return { error: 'Un groupe, c’est 3 à 12 personnes', status: 400 };
    const id = rid();
    await commit(env, [{ update: { name: DOCS + '/groups/' + id, fields: { n: sv(n), m: { arrayValue: { values: [uid, ...list].map(sv) } }, o: sv(uid) } },
      updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }]);
    return { ok: true, id };
  }
  const gid = String(b.g || ''); if (!ID_RE.test(gid)) return { error: 'groupe', status: 400 };
  for (let tries = 0; tries < 3; tries++) {
    const g = await getRaw(env, 'groups/' + gid);
    if (!g.fields) return { error: 'Groupe introuvable', status: 404 };
    const m = arr(g.fields, 'm'); if (!m.includes(uid)) return { error: 'Tu n’es pas dans ce groupe', status: 403 };
    const add = list.filter(x => !m.includes(x)); if (!add.length) return { ok: true };
    if (m.length + add.length > 12) return { error: 'Maximum 12 personnes', status: 400 };
    const r = await commitRaw(env, [{ update: { name: DOCS + '/groups/' + gid, fields: { m: { arrayValue: { values: [...m, ...add].map(sv) } } } }, updateMask: { fieldPaths: ['m'] },
      updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], currentDocument: { updateTime: g.updateTime } }]);
    if (r.ok) return { ok: true };
    if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
  }
  return { error: 'Réessaie', status: 503 };
}
// ---------- Puissance 4 entre amis : chaque coup est joué par le serveur (tour, colonne, gagnant) ----------
function p4Winner(b) {
  const at = (c, r) => b[r * 7 + c];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
    const v = at(c, r); if (!v) continue;
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      let k = 1; for (; k < 4; k++) { const X = c + dx * k, Y = r + dy * k; if (X < 0 || X > 6 || Y < 0 || Y > 5 || at(X, Y) !== v) break; }
      if (k === 4) return v;
    }
  }
  return b.every(Boolean) ? -1 : 0;
}
async function p4Move(env, uid, b) {
  const id = String(b.id || ''), col = b.col;
  if (!ID_RE.test(id) || typeof col !== 'number' || !Number.isInteger(col) || col < 0 || col > 6) return { error: 'requête', status: 400 };
  for (let tries = 0; tries < 3; tries++) {
    const d = await getRaw(env, 'duels/' + id), f = d.fields;
    if (!f) return { error: 'Partie introuvable', status: 404 };
    const A = str(f, 'a'), B = str(f, 'b');
    if (uid !== A && uid !== B) return { error: 'Ce n’est pas ta partie', status: 403 };
    if (str(f, 'w')) return { error: 'Partie terminée', status: 400 };
    if (str(f, 'tn') !== uid) return { error: 'Pas ton tour !', status: 400 };
    const bd = str(f, 'bd').split('').map(Number);
    if (bd.length !== 42 || bd.some(v => v !== 0 && v !== 1 && v !== 2)) return { error: 'Partie abîmée', status: 400 };
    let row = -1; for (let r = 5; r >= 0; r--) if (!bd[r * 7 + col]) { row = r; break; }
    if (row < 0) return { error: 'Colonne pleine', status: 400 };
    bd[row * 7 + col] = uid === A ? 1 : 2;
    const v = p4Winner(bd), w = v === -1 ? 'nul' : v ? uid : '';
    const r = await commitRaw(env, [{ update: { name: DOCS + '/duels/' + id, fields: { bd: sv(bd.join('')), tn: sv(uid === A ? B : A), n: iv(ival(f, 'n') + 1), lc: iv(col), w: sv(w) } },
      updateMask: { fieldPaths: ['bd', 'tn', 'n', 'lc', 'w'] }, updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], currentDocument: { updateTime: d.updateTime } }]);
    if (r.ok) return { ok: true, bd: bd.join(''), w, row };
    if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
  }
  return { error: 'Réessaie', status: 503 };
}
const PLUS = plusMake({ DOCS, sv, iv, ivL, str, ival, arr, getRaw, getDoc, commitRaw, listQ, fsPost: (env, p, b) => fsPost(env, p, b), usersByCode, clockNow, weekOf, isAdmin, sanctioned, reserve: n => /twikap|twist|admin|mod[eé]rat|fondateur|officiel/i.test(n) });
// ----- Pays du joueur : donné par Cloudflare d'après l'adresse de connexion, jamais par l'appli. Seul le code (FR) est gardé, dans cos/{joueur}.cc ; ch = le joueur le cache -----
const paysOk = c => (/^[A-Z]{2}$/.test(c || '') && c !== 'XX' ? c : '');
async function paysVu(env, uid, cos, pays) {
  const cc = paysOk(pays); if (!cc || bval(cos, 'ch') || str(cos, 'cc') === cc) return cos;
  await commit(env, [{ update: { name: DOCS + '/cos/' + uid, fields: { cc: sv(cc) } }, updateMask: { fieldPaths: ['cc'] } }]); return { ...(cos || {}), cc: sv(cc) };
}
async function paysAct(env, uid, b, t) { // v : 1 = montrer, 0 = cacher ; les classements déjà faits changent tout de suite
  const cc = b.v === 1 ? paysOk(b.pays) : '';
  await commit(env, [{ update: { name: DOCS + '/cos/' + uid, fields: { ch: bv(b.v !== 1), ...(cc ? { cc: sv(cc) } : {}) } }, updateMask: { fieldPaths: ['ch', 'cc'] } }]);
  for (let tour = 0; tour < 3; tour++) {
    const ws = []; for (const { found } of await fsPost(env, ':batchGet', { documents: ['all', 'sem', ...LBG].map(k => DOCS + '/lb/' + k) })) if (found) {
      const c = lbRead(found.fields), r = c && c.l.find(x => x.u === uid); if (!r) continue; r.c = { ...r.c }; if (cc) r.c.cc = cc; else delete r.c.cc;
      ws.push({ update: { name: found.name, fields: { j: sv(JSON.stringify(c.l)) } }, updateMask: { fieldPaths: ['j'] }, currentDocument: { updateTime: found.updateTime } });
    }
    if (!ws.length || (await commitRaw(env, ws)).ok) break;
  }
  tmTopC = null; DONS.oublie(); const [w, cos] = await Promise.all([getRaw(env, 'wallet/' + uid), getDoc(env, 'cos/' + uid)]); return { ok: true, w: walletView(env, w.fields, cos, t) };
}
async function wheel(env, uid, b) {
  const act = String(b.type), t = Date.now();
  if (act === 'don') return await DONS.act(env, uid, b, t);
  if (act === 'pays') return await paysAct(env, uid, b, t);
  if (act === 'wheel') {
    const [w, cos0] = await Promise.all([getRaw(env, 'wallet/' + uid), getDoc(env, 'cos/' + uid)]), cos = await paysVu(env, uid, cos0, b.pays);
    return { ok: true, w: walletView(env, w.fields, cos, t), of: await offList(env, uid, t) };
  }
  if (act === 'spinoff') return await spinOff(env, uid, b, t);
  if (act === 'gift') {
    for (let tries = 0; tries < 4; tries++) {
      const w = await getRaw(env, 'wallet/' + uid), f = w.fields || {}, c = clockNow(t);
      if (str(f, 'gk') === c.day) { const cos = await getDoc(env, 'cos/' + uid); return { ok: true, already: true, w: walletView(env, f, cos, t) }; }
      const s = str(f, 'gk') === prevDay(c.day) ? ival(f, 'gs') + 1 : 1, av = avant(f, c.day), win = giftOf(s) + av;
      const up = { e: iv(ival(f, 'e') + win), tot: iv(ival(f, 'tot') + win), gk: sv(c.day), gs: iv(s), gt: iv(ival(f, 'gt') + 1), ...(av ? { bl: iv(ival(f, 'gt') + 1) } : {}) };
      const r = await commitRaw(env, [{ update: { name: DOCS + '/wallet/' + uid, fields: up }, updateMask: { fieldPaths: Object.keys(up) }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } }]);
      if (r.ok) { const cos = await getDoc(env, 'cos/' + uid); return { ok: true, win, streak: s, w: walletView(env, { ...f, ...up }, cos, t) }; }
      if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
    }
    return { error: 'Réessaie', status: 503 };
  }
  if (/^(week|wclaim|xchg|admcontest)$/.test(act)) return await weekAct(env, uid, b, t);
  if (act === 'tm') return await tmAct(env, uid, b, t);
  if (act === 'rappel') return await RAPPEL.pris(env, uid, b, t);
  if (act === 'anniv') return await ANNIV.act(env, uid, b, t);
  if (act === 'iap') return await iapAct(env, uid, b, t);
  if (act === 'iapsub') return await subAct(env, uid, b, t);
  if (act === 'iapacct') return { ok: true, acct: await acctOf(uid) };
  if (act === 'admrec') return await admRec(env, uid, b);
  if (act === 'grp') return await grpAct(env, uid, b);
  if (act === 'ice') return await iceAct(env, uid);
  if (act === 'lb') return await lbAct(env, uid, b, t);
  if (act === 'lbme') return await lbMe(env, uid, b);
  if (act === 'find') return await findAct(env, uid, b);
  if (act === 'prof') return await profAct(env, uid, b);
  if (act === 'calldel') return await callDel(env, uid, b);
  if (act === 'p4') return await p4Move(env, uid, b);
  if (act === 'admgift') return await admGift(env, uid, b);
  if (act === 'admfx') return await admFx(env, uid, b);
  if (act === 'admcofo') return await admCofo(env, uid, b);
  if (act === 'admunl') return await admUnl(env, uid, b);
  if (act === 'startset') return await startSet(env, uid, b, t);
  if (act === 'vote') return await voteAct(env, uid, b);
  if (act === 'admvote') return await admVote(env, uid, b);
  if (act === 'admreset') {
    if (!(await isAdmin(uid, b.admin))) return { error: 'Clé admin refusée', status: 403 };
    const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 6) return { error: 'Le code ami fait 6 caractères', status: 400 };
    const found = await usersByCode(env, code);
    if (!found.length) return { error: 'Aucun joueur avec le code #' + code, status: 404 };
    if (found.length > 1) return { error: 'Plusieurs joueurs ont ce code', status: 409 };
    const to = found[0].uid, pseudo = str(found[0].f, 'pseudo') || 'Joueur';
    if (b.dry) return { ok: true, pseudo, code };
    await commit(env, [{ delete: DOCS + '/wallet/' + to }, { delete: DOCS + '/cos/' + to },
      { update: { name: DOCS + '/admlog/' + rid(), fields: { to: sv(to), code: sv(code), pseudo: sv(pseudo), n: iv(0), r: sv('reset boutique'), by: sv(uid) } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }]);
    return { ok: true, pseudo, code };
  }
  if (act === 'admitem') return await admItem(env, uid, b);
  if (act === 'admstats') return await admStats(env, uid, b);
  if (act === 'flag') return await flagUser(env, uid, b);
  if (act === 'modme') return Object.assign({ ok: true }, await modState(env, uid));
  if (act === 'cgu') { const v = Math.max(1, Math.min(99, Math.floor(+b.v || 1))); await commit(env, [{ update: { name: DOCS + '/cgu/' + uid, fields: { v: iv(v) } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }]); return { ok: true }; }
  if (act === 'perks') return { ok: true, enabled: perksOn(), perks: catalog() }; // pay to win : désactivé tant que perks.json enabled=false
  if (act === 'admflags') return await admFlags(env, uid, b);
  if (act === 'admcrash') return await admCrash(env, uid, b);
  if (act === 'admmedia') return await admMedia(env, uid, b);
  if (act === 'admmod') return await admMod(env, uid, b);
  if (act === 'admbans') return await admBans(env, uid, b);
  if (act === 'admcheck') return (await isAdmin(uid, b.admin)) ? { ok: true } : { error: 'Clé admin refusée', status: 403 };
  if (act === 'gmack') {
    for (let tries = 0; tries < 4; tries++) {
      const w = await getRaw(env, 'wallet/' + uid), f = w.fields || {}, left = Math.max(0, ival(f, 'gm') - Math.max(0, b.n | 0));
      if (!w.updateTime || ival(f, 'gm') === left) return { ok: true };
      const res = await commitRaw(env, [{ update: { name: DOCS + '/wallet/' + uid, fields: { gm: iv(left) } }, updateMask: { fieldPaths: ['gm'] }, currentDocument: { updateTime: w.updateTime } }]);
      if (res.ok) return { ok: true };
      if (res.status !== 400 && res.status !== 409) throw new Error('écriture ' + res.status);
    }
    return { error: 'Réessaie', status: 503 };
  }
  // un pays caché reste caché, même après avoir effacé ses objets
  if (act === 'delwallet') { const ws = await walletWipe(env, uid); if (bval(await getDoc(env, 'cos/' + uid), 'ch')) ws[ws.length - 1] = { update: { name: DOCS + '/cos/' + uid, fields: { ch: bv(true) } } }; await commit(env, ws); return { ok: true }; }
  if (act === 'delacct') return await delAcct(env, uid, t);
  if (act === 'recharge') {
    if (spinLast.has(uid) && t - spinLast.get(uid) < 2500) return { error: 'Doucement !', status: 429 };
    for (let tries = 0; tries < 4; tries++) {
      const w = await getRaw(env, 'wallet/' + uid), f = w.fields || {}, c = clockNow(t);
      const hn = str(f, 'hk') === c.half ? ival(f, 'hn') : 0;
      if (str(f, 'rk') === c.half) return { error: 'Recharge déjà utilisée : reviens à la prochaine période de 12 h', status: 400 };
      if (hn < W.perHalf) return { error: 'Il te reste encore des tours', status: 400 };
      let cr = ival(f, 'cr');
      const verify = b.p === 'u' ? !!env.UNITY_S2S : env.SSV === '1';
      const same = str(f, 'rak') === c.half; let rau = same ? ival(f, 'rau') : 0; // pubs comptées sans confirmation pendant cette période
      if (verify && cr < 1) { if (!b.last) return { ok: false, wait: 1 }; if (++rau > 1) return { error: 'Ta pub n’est pas encore confirmée : réessaie dans quelques minutes', status: 400 }; } else if (verify) cr--;
      const ra = (str(f, 'rak') === c.half ? ival(f, 'ra') : 0) + 1, done = ra >= RCH;
      const up = { rak: sv(c.half), ra: iv(done ? 0 : ra), rau: iv(rau), cr: iv(cr) };
      if (done) { up.rk = sv(c.half); up.hk = sv(c.half); up.hn = iv(0); up.rt = iv(ival(f, 'rt') + 1); }
      const r = await commitRaw(env, [{ update: { name: DOCS + '/wallet/' + uid, fields: up }, updateMask: { fieldPaths: Object.keys(up) }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } }]);
      if (r.ok) { spinLast.set(uid, t); const cos = await getDoc(env, 'cos/' + uid); return { ok: true, ra: done ? RCH : ra, done, w: walletView(env, { ...f, ...up }, cos, t) }; }
      if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
    }
    return { error: 'Réessaie', status: 503 };
  }
  if (act === 'spin') {
    let mode = String(b.mode || '');
    if (!/^(ad|free|super)$/.test(mode)) return { error: 'mode', status: 400 };
    let unverified = false;
    if (spinLast.has(uid) && t - spinLast.get(uid) < 2500) return { error: 'Doucement, la roue tourne encore !', status: 429 };
    for (let tries = 0; tries < 4; tries++) {
      const w = await getRaw(env, 'wallet/' + uid), f = w.fields || {}, c = clockNow(t);
      const sameHalf = str(f, 'hk') === c.half, sameDay = str(f, 'dk') === c.day;
      let hn = sameHalf ? ival(f, 'hn') : 0, da = sameDay ? ival(f, 'da') : 0, sd = sameDay && bval(f, 'sd'), cr = ival(f, 'cr');
      if (mode === 'super') { if (da < W.superAds || sd) return { error: 'Super Twist pas encore débloqué', status: 400 }; sd = true; }
      else {
        if (hn >= W.perHalf) return { error: 'Plus de tours pour l’instant', status: 400, w: walletView(env, f, null, t) };
        if (mode === 'ad') {
          // vérification Google activée (SSV=1) : gains pleins seulement si Google a confirmé la pub regardée ;
          // sinon l'appli redemande quelques secondes, puis le tour passe en gains ÷3 (et ne compte pas pour le Super Twist)
          // pub Unity : vérifiée seulement une fois la clé de rappel Unity (UNITY_S2S) installée, sinon on fait confiance à l'appli
          const verify = b.p === 'u' ? !!env.UNITY_S2S : env.SSV === '1';
          if (verify && cr < 1) { if (!b.last) return { ok: false, wait: 1 }; mode = 'free'; unverified = true; }
          else { if (verify) cr--; da++; }
        }
        hn++;
      }
      const idx = pick(W.odds), win = W[mode][idx], e = ival(f, 'e') + win;
      const fields = { ...f, e: iv(e), tot: iv(ival(f, 'tot') + win), wt: iv(ival(f, 'wt') + win), hk: sv(c.half), hn: iv(hn), dk: sv(c.day), da: iv(da), sd: bv(sd), cr: iv(cr), last: iv(idx), ns: iv(ival(f, 'ns') + 1),
        own: { arrayValue: { values: arr(f, 'own').map(sv) } } };
      // lot très rare : 1 mois sans bandeaux (1 chance sur NOADS_ODDS par tour)
      const noads = !unverified && crypto.getRandomValues(new Uint32Array(1))[0] % NOADS_ODDS === 0;
      if (noads) fields.af = ivL(Math.max(ival(f, 'af'), t) + 30 * 864e5);
      // lot « Stop pub à vie » (1 chance sur LIFE_ODDS par tour, tirage sur 64 bits)
      const life = !unverified && crypto.getRandomValues(new BigUint64Array(1))[0] % LIFE_ODDS === 0n;
      if (life) fields.af = ivL(AF_LIFE);
      const r = await commitRaw(env, [{ update: { name: DOCS + '/wallet/' + uid, fields }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } }]);
      if (r.ok) { spinLast.set(uid, t); const cos = await getDoc(env, 'cos/' + uid); return { ok: true, idx, win, mode, unverified, noads, life, w: walletView(env, { ...fields }, cos, t) }; }
      if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
    }
    return { error: 'Réessaie', status: 503 };
  }
  if (act === 'shop') {
    const op = String(b.op || ''), id = String(b.item || '');
    if (op === 'equip') {
      const slot = String(b.slot || ''); if (!/^(b|f|n|t|m|s|o|g|c|r|u)$/.test(slot)) return { error: 'emplacement', status: 400 };
      const w = await getRaw(env, 'wallet/' + uid);
      if (id && (!ITEMS[id] || ITEMS[id].slot !== slot || !arr(w.fields, 'own').includes(id))) return { error: 'Objet pas acheté', status: 400 };
      await commit(env, [{ update: { name: DOCS + '/cos/' + uid, fields: { [slot]: sv(id) } }, updateMask: { fieldPaths: [slot] } }]);
      const cos = await getDoc(env, 'cos/' + uid); return { ok: true, w: walletView(env, w.fields, cos, t) };
    }
    if (op !== 'buy' || !ITEMS[id]) return { error: 'objet', status: 400 };
    const it = ITEMS[id];
    for (let tries = 0; tries < 4; tries++) {
      const w = await getRaw(env, 'wallet/' + uid), f = w.fields || {}, own = arr(f, 'own'), e = ival(f, 'e');
      if (own.includes(id)) return { error: 'Déjà acheté', status: 400 };
      if (it.adm) return { error: 'Collection Co-fondateur : elle ne s’achète pas, elle est offerte par TWIKAP', status: 403 };
      if (it.sz) return { error: 'Objet de saison : il se gagne en jouant, dans le parcours du mois', status: 403 };
      if (it.ex && !exOk(f)) return { error: 'Objet Fondateur : il faut ' + EXN.toLocaleString('fr-FR') + ' tours de roue, ou le gagner lors d’un événement', status: 403 };
      const price = priceOf(it, t); if (e < price) return { error: 'Pas assez d’Éclats', status: 400 };
      const r = await commitRaw(env, [
        { update: { name: DOCS + '/wallet/' + uid, fields: { e: iv(e - price), own: { arrayValue: { values: [...own, id].map(sv) } } } }, updateMask: { fieldPaths: ['e', 'own'] }, currentDocument: { updateTime: w.updateTime } },
        { update: { name: DOCS + '/cos/' + uid, fields: { [it.slot]: sv(id) } }, updateMask: { fieldPaths: [it.slot] } }]);
      if (r.ok) { const [w2, cos] = await Promise.all([getRaw(env, 'wallet/' + uid), getDoc(env, 'cos/' + uid)]); return { ok: true, w: walletView(env, w2.fields, cos, t) }; }
      if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
    }
    return { error: 'Réessaie', status: 503 };
  }
  return { error: 'requête', status: 400 };
}
// Vérification côté serveur de Google (SSV) : Google appelle cette adresse quand une pub récompensée a été regardée en entier.
let ssvKeys = null, ssvAt = 0;
function derToRaw(der) {
  let i = 2; if (der[1] & 0x80) i = 2 + (der[1] & 0x7f);
  const rl = der[i + 1], r = der.slice(i + 2, i + 2 + rl); i = i + 2 + rl;
  const sl = der[i + 1], s = der.slice(i + 2, i + 2 + sl);
  const fix = x => { while (x.length > 32 && x[0] === 0) x = x.slice(1); const o = new Uint8Array(32); o.set(x, 32 - x.length); return o; };
  const out = new Uint8Array(64); out.set(fix(r), 0); out.set(fix(s), 32); return out;
}
async function ssvCallback(env, url) {
  const q = url.search.slice(1), cut = q.indexOf('&signature=');
  if (cut < 0) return new Response('ok'); // test de l'adresse depuis AdMob
  const p = url.searchParams, kid = String(p.get('key_id') || ''), sig = p.get('signature') || '';
  if (!ssvKeys || Date.now() - ssvAt > 6 * 3600e3) { ssvKeys = (await (await fetch('https://www.gstatic.com/admob/reward/verifier-keys.json')).json()).keys || []; ssvAt = Date.now(); }
  const k = ssvKeys.find(x => String(x.keyId) === kid); if (!k) return new Response('clé', { status: 400 });
  const key = await crypto.subtle.importKey('spki', Uint8Array.from(atob(k.base64), c => c.charCodeAt(0)), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, derToRaw(ub64u(sig)), enc.encode(q.slice(0, cut)));
  if (!ok) return new Response('signature', { status: 403 });
  const uid = String(p.get('user_id') || ''), tx = String(p.get('transaction_id') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 120);
  if (!ADMOB.test && String(p.get('ad_unit') || '') !== String(ADMOB.reward).split('/')[1]) return new Response('bloc', { status: 400 });
  if (!/^[A-Za-z0-9]{10,64}$/.test(uid) || !tx) return new Response('ok');
  // une transaction = un seul crédit, même si Google rappelle plusieurs fois
  await commitRaw(env, [
    { update: { name: DOCS + '/adtx/' + tx, fields: { u: sv(uid), t: iv(Date.now()) } }, currentDocument: { exists: false } },
    { update: { name: DOCS + '/wallet/' + uid, fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [{ fieldPath: 'cr', increment: iv(1) }] }]);
  return new Response('ok');
}

// Vérification côté serveur d'Unity Ads (rappel S2S) : Unity appelle /unity?sid=<uid>&oid=<commande>&hmac=<signature> quand la pub a été vue en entier.
// Signature : HMAC-MD5 (clé secrète donnée par le support Unity) des paramètres triés « clé=valeur » séparés par des virgules.
async function md5(bytes) { return new Uint8Array(await crypto.subtle.digest('MD5', bytes)); }
async function hmacMd5(secret, msg, digest = md5) {
  let k = enc.encode(secret); if (k.length > 64) k = await digest(k);
  const ip = new Uint8Array(64), op = new Uint8Array(64);
  for (let i = 0; i < 64; i++) { const b = k[i] || 0; ip[i] = b ^ 0x36; op[i] = b ^ 0x5c; }
  const m = enc.encode(msg), a = new Uint8Array(64 + m.length); a.set(ip); a.set(m, 64);
  const inner = await digest(a), o = new Uint8Array(64 + inner.length); o.set(op); o.set(inner, 64);
  return [...await digest(o)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const unitySigned = p => [...new Set(p.keys())].filter(k => k !== 'hmac').sort().map(k => k + '=' + p.get(k)).join(',');
async function unityCallback(env, url) {
  if (!env.UNITY_S2S) return new Response('pas configuré', { status: 400 });
  const p = url.searchParams, sig = String(p.get('hmac') || '').toLowerCase();
  if (!sig || await hmacMd5(env.UNITY_S2S, unitySigned(p)) !== sig) return new Response('signature', { status: 403 });
  const uid = String(p.get('sid') || ''), oid = String(p.get('oid') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 120);
  if (!/^[A-Za-z0-9]{10,64}$/.test(uid) || !oid) return new Response('joueur', { status: 400 });
  // une commande = un seul crédit, même si Unity rappelle plusieurs fois
  const r = await commitRaw(env, [
    { update: { name: DOCS + '/adtx/u_' + oid, fields: { u: sv(uid), t: iv(Date.now()) } }, currentDocument: { exists: false } },
    { update: { name: DOCS + '/wallet/' + uid, fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [{ fieldPath: 'cr', increment: iv(1) }] }]);
  if (!r.ok) return new Response('Duplicate order', { status: r.status === 409 || r.status === 400 ? 400 : 500 });
  return new Response('1');
}

// Défis entre amis, partie du jour : voir idees.js
const IDEES = ideesMake({ DOCS, sv, iv, str, ival, bval, arr, tval, lbVal, getRaw, getDoc, commitRaw, sanctioned, clockNow, prevDay, deliver, sha256hex, LBV, LBN, ID_RE, MAIL_CUT, MAIL_NON });

const RAPPEL = rappelMake({ DOCS, PROJECT, sv, iv, ivL, str, ival, getRaw, getDoc, commitRaw, fsPost, googleToken, hmacKey, b64u, ub64u, enc, clockNow, walletView });
const DONS = donsMake({ DOCS, PTS: SHOP.pts || {}, iv, bv, str, ival, bval, getDoc, commit, fsPost, lbCos });
const FETES = fetesMake({ DOCS, PROJECT, sv, str, commitRaw, fsPost, googleToken });
const ANNIV = annivMake({ DOCS, PROJECT, sv, iv, ivL, str, ival, getRaw, getDoc, commitRaw, fsPost, googleToken, walletView });

export default {
  // toutes les 5 minutes : rappels à envoyer, puis (à part) messages de fête ; chaque nuit : ménage ; chaque semaine : petite requête à Brevo pour que la clé n'expire pas (90 jours sans usage)
  async scheduled(ev, env, ctx) {
    if (ev.cron === FETES_CRON) { ctx.waitUntil(FETES.envoie(env).catch(e => console.log('fêtes', String(e)))); return; }
    if (ev.cron === RAPPEL_CRON) { ctx.waitUntil(RAPPEL.envoie(env).catch(e => console.log('rappels', String(e))).then(() => Math.floor(Date.now() / 3e5) % 12 === 6 && ANNIV.matin(env)).catch(e => console.log('anniversaires', String(e)))); return; } // anniversaires : à la demie de chaque heure
    if (ev.cron !== '17 3 * * 1') { ctx.waitUntil((async () => { for (const f of [() => purge(env, 'cands', true, 864e5), () => purge(env, 'calls', false, 864e5), () => purge(env, 'daily', false, 8 * 864e5), () => purge(env, 'ligue', false, 21 * 864e5), () => purge(env, 'crash', false, 30 * 864e5), () => refunds(env)]) try { await f(); } catch (e) { console.log('ménage', String(e)); } })()); return; }
    if (env.BREVO_KEY) ctx.waitUntil(fetch('https://api.brevo.com/v3/account', { headers: { 'api-key': env.BREVO_KEY, accept: 'application/json' } }).catch(() => {}));
  },
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    ADMIN_SECRET = String(env.ADMIN_KEY || ''); ADMIN_ENV = env;
    // Salons temps réel de Carnage (WebSocket → Durable Object)
    const url = new URL(req.url);
    if (url.pathname.startsWith('/room/')) {
      if (req.headers.get('Upgrade') !== 'websocket') return json({ error: 'websocket' }, 426);
      const code = url.pathname.slice(6).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      if (code.length < 4 || !env.ROOMS) return json({ error: 'salon' }, 400);
      const wt = wsToken(req, url);
      let uid; try { uid = await verifyIdToken(wt.tok); } catch (e) { return json({ error: 'jeton' }, 401); }
      if (!(await rl(env, 'RL_WS', uid))) return tooMany();
      return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(wsForward(req, uid, wt.proto));
    }
    // Présence des amis (en ligne / à quoi ils jouent) : une connexion légère tant que l'appli est ouverte
    if (url.pathname === '/presence') {
      if (req.headers.get('Upgrade') !== 'websocket' || !env.PRESENCE) return json({ error: 'websocket' }, 426);
      const wt = wsToken(req, url);
      let uid; try { uid = await verifyIdToken(wt.tok); } catch (e) { return json({ error: 'jeton' }, 401); }
      if (!(await rl(env, 'RL_WS', uid))) return tooMany();
      return env.PRESENCE.get(env.PRESENCE.idFromName('all')).fetch(wsForward(req, uid, wt.proto));
    }
    if (url.pathname === '/ssv') { try { return await ssvCallback(env, url); } catch (e) { return new Response('erreur', { status: 500 }); } }
    if (url.pathname === '/unity') { try { return await unityCallback(env, url); } catch (e) { return new Response('erreur', { status: 500 }); } }
    if (req.method !== 'POST') return json({ ok: true, service: 'twikap-push' });
    try {
      const b = await req.json(), type = String(b.type || '');
      if (type === 'bug') { if (!(await rl(env, 'RL_BUG', req.headers.get('CF-Connecting-IP') || 'ip'))) return tooMany(); return await bugReport(env, req, b); }
      if (type === 'crash') { if (!(await rl(env, 'RL_BUG', 'c' + (req.headers.get('CF-Connecting-IP') || 'ip')))) return tooMany(); return await crashReport(env, b); }
      if (type === 'broadcast') { const r = await broadcast(env, b); return json(r, r.status || 200); }
      // Widget Android : classement de la semaine, appli fermée (même clé que les notifications)
      if (type === 'widget') { const uid = await checkReplyKey(env, b.key); if (!(await rl(env, 'RL_PUSH', uid))) return tooMany(); const r = await semAct(env, uid, Date.now()); return json({ ...r, l: r.l.slice(0, 3).map(({ p, v }) => ({ p, v })) }); }
      // Actions depuis une notif Android (clé de réponse au lieu du jeton Firebase)
      if (type === 'reply' || type === 'decline') {
        const uid = await checkReplyKey(env, b.key);
        if (!(await rl(env, 'RL_PUSH', uid))) return tooMany();
        if (type === 'decline') {
          const id = String(b.callId || ''), call = id && await getDoc(env, 'calls/' + id);
          if (!call || str(call, 'to') !== uid) return json({ error: 'appel' }, 400);
          if (str(call, 'state') === 'ringing') await commit(env, [{ update: { name: DOCS + '/calls/' + id, fields: { state: { stringValue: 'declined' } } }, updateMask: { fieldPaths: ['state'] } }]);
          return json({ ok: true });
        }
        const to = String(b.to || ''), text = String(b.text || '').trim().slice(0, 300);
        if (!to || !text || to === uid) return json({ error: 'requête' }, 400);
        const [me, them, md] = await Promise.all([getDoc(env, 'users/' + uid), getDoc(env, 'users/' + to), getDoc(env, 'mod/' + uid)]);
        if (sanctioned(md)) return json({ error: 'Action impossible pendant une sanction' }, 403);
        if (!me || !them || !arr(me, 'out').includes(to) || !arr(them, 'out').includes(uid)) return json({ error: 'amis' }, 403);
        const cid = [uid, to].sort().join('_');
        await commit(env, [{ update: { name: DOCS + '/chats/' + cid + '/messages/' + rid(), fields: { from: { stringValue: uid }, x: { stringValue: text } } }, updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }]);
        const r = await deliver(env, ctx, uid, to, 'msg', { text }, true);
        return json({ ok: true, push: r });
      }
      const id = await verifyIdToken((req.headers.get('Authorization') || '').replace('Bearer ', ''), true), uid = id.sub, ev = id.email_verified === true;
      if (!(await rl(env, 'RL_API', uid))) return tooMany();
      if (/^adm/.test(type) && !(await rl(env, 'RL_ADMIN', uid, true))) return tooMany();
      if (type === 'modme') ctx.waitUntil(visite(env, uid).catch(() => {})); // envoyé à chaque ouverture de l'appli
      if (type === 'replykey') { if (!ev && ival(await getDoc(env, 'users/' + uid), 'created') >= MAIL_CUT) return json(MAIL_NON, 403); return json({ ok: true, key: await makeReplyKey(env, uid) }); }
      if (/^(defi|jour)$/.test(type)) { const r = await IDEES.act(env, uid, b, ev); ctx.waitUntil(PLUS.apres(env, uid, type, b, r, ev).catch(() => {})); return json(r, r.status || 200); }
      // Vidéos des discussions : le serveur signe l'envoi vers Cloudinary (dossier twikap/chats, 20 vidéos par jour et par joueur)
      if (type === 'vsign') {
        if (!env.CLOUDINARY_SECRET) return json({ error: 'Les vidéos ne sont pas encore activées.' }, 503);
        if (b.v !== 2) return json({ error: 'Mets l’appli à jour pour envoyer des vidéos.' }, 426);
        const day = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const q = await getDoc(env, 'vq/' + uid), n = q && str(q, 'd') === day ? ival(q, 'n') : 0;
        if (n >= 20) return json({ error: 'Tu as atteint la limite de 20 vidéos aujourd’hui.' }, 429);
        await commit(env, [{ update: { name: DOCS + '/vq/' + uid, fields: { d: { stringValue: day }, n: { integerValue: String(n + 1) } } }, updateMask: { fieldPaths: ['d', 'n'] } }]);
        return json({ ok: true, cloud: CLD, key: CLD_KEY, ...(await cldSign(env, { public_id: 'twikap/chats/' + rid(), overwrite: 'false', ...CLD_V })) });
      }
      if (/^(wheel|spin|spinoff|recharge|tm|anniv|don|pays|iap|iapsub|iapacct|week|wclaim|xchg|admcontest|shop|gift|delwallet|delacct|admgift|admfx|admcofo|admunl|startset|vote|admvote|admreset|admitem|admstats|admcheck|gmack|flag|modme|cgu|pts|ligue|saison|club|parrain|admflags|admcrash|perks|admmedia|admmod|admbans|admrec|grp|p4|ice|calldel|lb|lbme|find|prof|rappel)$/.test(type)) {
        const r = /^(pts|ligue|saison|club|parrain)$/.test(type) ? await PLUS.act(env, uid, b, ev) : await wheel(env, uid, { ...b, pays: (req.cf && req.cf.country) || '' }); // le pays vient de Cloudflare, jamais du téléphone
        ctx.waitUntil(PLUS.apres(env, uid, type, b, r, ev).catch(() => {})); return json(r, r.status || 200); // points de jeu, après la réponse
      }
      const to = String(b.to || '');
      if (!to || (to === uid) !== (type === 'test') || !/^(msg|call|callend|friend|test|race|beat|duel|gmsg)$/.test(type)) return json({ error: 'requête' }, 400);
      const k = uid + type + to, t = Date.now(); if (last.has(k) && t - last.get(k) < (type === 'msg' || type === 'gmsg' ? 1500 : type === 'callend' ? 0 : 5000)) return json({ ok: true, skipped: 1 }); last.set(k, t);
      if (!(await rl(env, 'RL_PUSH', uid))) return tooMany();
      const r = await deliver(env, ctx, uid, to, type, b, ev);
      return json(r, r.status || 200);
    } catch (e) { return json({ error: String(e && e.message || e) }, 401); }
  }
};

// ---------- Salon Carnage : relais des positions / tirs entre joueurs (7 max) ----------
export class Room {
  constructor(state, env) { this.state = state; this.env = env; this.flood = new WeakMap(); }
  async fetch(req) {
    const uid = req.headers.get('X-Uid') || '';
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    this.state.acceptWebSocket(server);
    server.serializeAttachment({ uid, j: Date.now() });
    return wsResp(req, client);
  }
  live(except) { return this.state.getWebSockets().filter(w => w !== except && w.readyState === 1).map(ws => ({ ws, a: ws.deserializeAttachment() || {} })); }
  players(except) { return this.live(except).filter(x => x.a.hello).sort((p, q) => p.a.j - q.a.j); }
  host(except) { const p = this.players(except); return p.length ? p[0].a.uid : ''; }
  bc(o, except) { const s = JSON.stringify(o); for (const w of this.state.getWebSockets()) if (w !== except) { try { w.send(s); } catch (e) {} } }
  list(except) { return this.players(except).map(x => ({ u: x.a.uid, name: x.a.hello.name, car: x.a.hello.car, wpn: x.a.hello.wpn })); }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 8000) return;
    // anti-flood : au plus 200 messages par seconde et par joueur, le reste est ignoré
    const nw = Date.now(); let fl = this.flood.get(ws); if (!fl || nw - fl.s >= 1000) { fl = { s: nw, n: 0 }; this.flood.set(ws, fl); }
    if (++fl.n > 200) return;
    let d; try { d = JSON.parse(msg); } catch (e) { return; }
    const a = ws.deserializeAttachment() || {};
    if (d.t === 'hello') {
      for (const x of this.live(ws)) if (x.a.uid === a.uid) { try { x.ws.close(4000, 'dup'); } catch (e) {} }
      const race = await this.state.storage.get('race');
      if (race && Date.now() - race.at < 12 * 60e3 && !race.ids.includes(a.uid)) { ws.send(JSON.stringify({ t: 'busy' })); ws.close(4001, 'busy'); return; }
      if (this.players(ws).filter(x => x.a.uid !== a.uid).length >= 7) { ws.send(JSON.stringify({ t: 'full' })); ws.close(4002, 'full'); return; }
      const car = d.car && typeof d.car === 'object' ? d.car : {};
      a.hello = { name: String(d.name || 'Joueur').slice(0, 16), car: { model: String(car.model || 'sedan').slice(0, 24), top: +car.top || 44, acc: +car.acc || 17, grip: +car.grip || 1, brake: +car.brake || 34, hp: +car.hp || 100, boostF: +car.boostF || 16, boostCap: +car.boostCap || 3, mass: +car.mass || 1, name: String(car.name || '').slice(0, 20) }, wpn: Array.isArray(d.wpn) ? d.wpn.slice(0, 2).map(w => ({ id: String(w.id).slice(0, 10), lvl: Math.max(1, Math.min(3, w.lvl | 0)) })) : [] };
      ws.serializeAttachment(a);
      ws.send(JSON.stringify({ t: 'welcome', you: a.uid, host: this.host(), members: this.list(), map: (await this.state.storage.get('map')) || 0, racing: !!race }));
      this.bc({ t: 'join', m: { u: a.uid, name: a.hello.name, car: a.hello.car, wpn: a.hello.wpn }, host: this.host() }, ws);
      return;
    }
    if (!a.hello) return;
    d.u = a.uid;
    const isHost = this.host() === a.uid;
    if (d.t === 'start') { if (!isHost) return; await this.state.storage.put('race', { at: Date.now(), ids: this.players().map(x => x.a.uid) }); }
    else if (d.t === 'map') { if (!isHost) return; await this.state.storage.put('map', d.map | 0); }
    else if (d.t === 'end') { if (!isHost) return; await this.state.storage.delete('race'); }
    else if ((d.t === 'ai' || d.t === 'go') && !isHost) return;
    this.bc(d, ws);
  }
  async gone(ws) {
    const a = ws.deserializeAttachment() || {};
    if (!a.hello) return;
    const left = this.players(ws);
    this.bc({ t: 'leave', u: a.uid, host: this.host(ws) }, ws);
    if (!left.length) { await this.state.storage.deleteAll(); }
  }
  async webSocketClose(ws, code) { try { ws.close(1000, 'bye'); } catch (e) {} await this.gone(ws); }
  async webSocketError(ws) { await this.gone(ws); }
}

// ---------- Présence : qui est en ligne, à quoi il joue, vu pour la dernière fois ----------
// Un statut n'est envoyé qu'aux joueurs que la personne a elle-même ajoutés en ami (liste « out » de son profil, gardée ici sous f:<joueur>).
export class Presence {
  constructor(state, env) {
    this.state = state; this.env = env; this.out = new Map();
    // les « ping » de maintien sont répondus sans réveiller l'objet (gratuit)
    try { state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); } catch (e) {}
  }
  async fetch(req) {
    const u0 = new URL(req.url);
    if (u0.pathname === '/stats') {
      const on = new Map();
      for (const { a } of this.socks()) if (a.uid) on.set(a.uid, a.act || on.get(a.uid) || '');
      const acts = {}; for (const g of on.values()) if (g) acts[g] = (acts[g] || 0) + 1;
      const d0 = +u0.searchParams.get('d') || 0, w0 = +u0.searchParams.get('w') || 0; let today = 0, week = 0;
      for (const [k, v] of await this.state.storage.list({ prefix: 's:' })) { if (on.has(k.slice(2))) continue; if (v >= d0) today++; if (v >= w0) week++; }
      return new Response(JSON.stringify({ online: on.size, acts, today: today + on.size, week: week + on.size }), { headers: { 'Content-Type': 'application/json' } });
    }
    // rappels : dernier passage de ces joueurs (en ligne : maintenant)
    if (u0.pathname === '/vus') { const ids = await req.json(), on = new Set(this.socks().map(x => x.a.uid)), s = await this.many('s:', ids); return new Response(JSON.stringify(Object.fromEntries(ids.map(u => [u, on.has(u) ? Date.now() : s.get(u) || 0])))); }
    // messages de fête (fetes.js) : « v: » + début du jeton = dernière fête souhaitée à cet appareil ; « fete » = où en est le tour de la liste
    if (u0.pathname === '/fete') {
      if (req.method !== 'POST') return Response.json(await this.state.storage.get('fete') || {});
      const { k, max, suite, ici } = await req.json(), v = await this.many('v:', k.map(x => x[0])), l = k.filter(x => v.get(x[0]) !== x[1]), go = l.slice(0, max);
      await this.state.storage.put(Object.fromEntries([['fete', l.length > max ? ici : suite], ...go.map(x => ['v:' + x[0], x[1]])]));
      return Response.json(go.map(x => x[0]));
    }
    const uid = req.headers.get('X-Uid') || '', hide = u0.searchParams.get('h') === '1';
    if (u0.pathname === '/forget') { await this.state.storage.delete('s:' + uid); await this.state.storage.delete('f:' + uid); this.out.delete(uid); return new Response('ok'); } // compte supprimé
    await this.outOf(uid, true);
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    const was = this.status(uid).on;
    this.state.acceptWebSocket(server);
    server.serializeAttachment({ uid, hide, act: '', subs: [], j: Date.now() });
    if (!hide && !was) await this.notify(uid, { on: 1, act: '' });
    if (!(await this.state.storage.getAlarm())) await this.state.storage.setAlarm(Date.now() + 60e3);
    return wsResp(req, client);
  }
  socks(except) { return this.state.getWebSockets().filter(w => w !== except && w.readyState === 1).map(ws => ({ ws, a: ws.deserializeAttachment() || {} })); }
  status(uid, except) { let on = 0, act = ''; for (const { a } of this.socks(except)) if (a.uid === uid && !a.hide) { on = 1; if (a.act) act = a.act; } return { on, act }; }
  // amis ajoutés par un joueur ; relire = depuis son profil (à la connexion, et quand sa liste d'amis change)
  async outOf(uid, relire) {
    if (!relire && this.out.has(uid)) return this.out.get(uid);
    const old = await this.state.storage.get('f:' + uid); let l = old || [];
    if (relire) { try { const d = await getDoc(this.env, 'users/' + uid); if (d) l = arr(d, 'out').slice(0, 200); } catch (e) {} if (JSON.stringify(l) !== JSON.stringify(old)) await this.state.storage.put('f:' + uid, l); }
    if (this.out.size > 5000) this.out.clear();
    this.out.set(uid, new Set(l)); return this.out.get(uid);
  }
  // lecture de plusieurs fiches (128 au plus à la fois)
  async many(pre, ids) { const r = new Map(); for (let i = 0; i < ids.length; i += 128) for (const [k, v] of await this.state.storage.get(ids.slice(i, i + 128).map(u => pre + u))) r.set(k.slice(pre.length), v); return r; }
  async notify(uid, st) { const out = await this.outOf(uid), msg = JSON.stringify({ t: 'p', u: uid, ...st }); for (const { ws, a } of this.socks()) if (a.subs && a.subs.includes(uid) && out.has(a.uid)) { try { ws.send(msg); } catch (e) {} } }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 12000) return;
    let d; try { d = JSON.parse(msg); } catch (e) { return; }
    const a = ws.deserializeAttachment() || {};
    if (d.t === 'sub') {
      if (a.s || (Array.isArray(d.ids) && d.ids.some(u => !(this.out.get(a.uid) || new Set()).has(u)))) await this.outOf(a.uid, true); // la liste d'amis vient de changer pendant la connexion
      a.s = 1; a.subs = (Array.isArray(d.ids) ? d.ids : []).filter(x => typeof x === 'string' && x.length < 64).slice(0, 200); ws.serializeAttachment(a);
      for (const [u, l] of await this.many('f:', a.subs.filter(u => !this.out.has(u)))) this.out.set(u, new Set(l));
      const out = {}, off = [];
      for (const u of a.subs) { const ami = this.out.has(u) && this.out.get(u).has(a.uid); out[u] = ami ? this.status(u) : { on: 0, act: '' }; if (ami && !out[u].on) off.push(u); }
      for (const [u, v] of await this.many('s:', off)) out[u].seen = v;
      ws.send(JSON.stringify({ t: 'all', s: out }));
    } else if (d.t === 'act') {
      a.act = String(d.g || '').slice(0, 24); ws.serializeAttachment(a);
      if (!a.hide) await this.notify(a.uid, this.status(a.uid));
    }
  }
  async gone(ws) {
    const a = ws.deserializeAttachment() || {};
    if (!a.uid || a.hide) return;
    const st = this.status(a.uid, ws);
    if (st.on) { await this.notify(a.uid, st); return; }
    const now = Date.now(); await this.state.storage.put('s:' + a.uid, now);
    await this.notify(a.uid, { on: 0, act: '', seen: now });
  }
  async webSocketClose(ws) { try { ws.close(1000, 'bye'); } catch (e) {} await this.gone(ws); }
  async webSocketError(ws) { await this.gone(ws); }
  // toutes les minutes : on coupe les connexions mortes (téléphone sans réseau, appli tuée)
  async alarm() {
    const now = Date.now();
    for (const ws of this.state.getWebSockets()) {
      const a = ws.deserializeAttachment() || {};
      let t = 0; try { const x = this.state.getWebSocketAutoResponseTimestamp(ws); t = x ? x.getTime() : 0; } catch (e) {}
      if (now - Math.max(t, a.j || 0) > 100e3) { try { ws.close(4008, 'inactif'); } catch (e) {} await this.gone(ws); }
    }
    if (this.state.getWebSockets().length) await this.state.storage.setAlarm(Date.now() + 60e3);
  }
}
