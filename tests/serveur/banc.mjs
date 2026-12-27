// Tests locaux de la logique du serveur TWIKAP (copie de travail) avec de fausses données en mémoire.
// Aucun appel réseau : fetch est entièrement remplacé.
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';

let NOW = Date.parse('2026-12-21T14:00:00Z');
const realNow = Date.now; Date.now = () => NOW;
const tick = ms => { NOW += ms; };

// --- fausse base ---
const DB = new Map(); let rev = 0;
const P = 'projects/twikap-arcade/databases/(default)/documents/';
const ut = () => new Date(1700000000000 + (++rev) * 1000).toISOString();
const put = (path, fields) => DB.set(P + path, { fields, updateTime: ut(), createTime: new Date(NOW).toISOString() });
const get = path => (DB.get(P + path) || {}).fields;
const S = s => ({ stringValue: String(s) }), I = n => ({ integerValue: String(n) }), B = b => ({ booleanValue: b }), A = a => ({ arrayValue: { values: a.map(S) } });
const stats = { reads: 0, writes: 0, fcm: [], cld: [], docs: 0, turn: [], voided: null, mails: [], auth: [], authKo: 0, pres: [], morts: new Set(), achats: {}, abos: {}, pays: '', consommes: [], annulesDe: [] };

const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const SA = JSON.stringify({ client_email: 'test@example.test', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64u = x => Buffer.from(x).toString('base64url');
const tok = (uid, ev) => { const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), p = b64u(JSON.stringify({ aud: 'twikap-arcade', iss: 'https://securetoken.google.com/twikap-arcade', sub: uid, exp: NOW / 1000 + 3600, ...(ev === undefined ? {} : { email_verified: ev }) })); return h + '.' + p + '.' + crypto.sign('RSA-SHA256', Buffer.from(h + '.' + p), privateKey).toString('base64url'); };

const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
function commit(writes) {
  for (const w of writes) {
    const name = w.delete || w.update.name, cur = DB.get(name), c = w.currentDocument;
    if (c && 'exists' in c && c.exists !== !!cur) return J({ error: 'exists' }, 409);
    if (c && c.updateTime && (!cur || cur.updateTime !== c.updateTime)) return J({ error: 'updateTime' }, 400);
  }
  for (const w of writes) {
    stats.writes++;
    if (w.delete) { DB.delete(w.delete); continue; }
    const cur = DB.get(w.update.name), f = w.update.fields || {};
    let nf; if (w.updateMask) { nf = { ...(cur ? cur.fields : {}) }; for (const k of w.updateMask.fieldPaths) { const m = /^(\w+)\.`?([^`]+)`?$/.exec(k); if (m) { const o = { ...(((nf[m[1]] || {}).mapValue || {}).fields || {}) }, v = (((f[m[1]] || {}).mapValue || {}).fields || {})[m[2]]; if (v !== undefined) o[m[2]] = v; else delete o[m[2]]; nf[m[1]] = { mapValue: { fields: o } }; continue; } if (k in f) nf[k] = f[k]; else delete nf[k]; } } else nf = { ...f };
    for (const t of w.updateTransforms || []) { if (t.appendMissingElements) { const v = [...(((nf[t.fieldPath] || {}).arrayValue || {}).values || [])]; for (const x of t.appendMissingElements.values) if (!v.some(y => JSON.stringify(y) === JSON.stringify(x))) v.push(x); nf[t.fieldPath] = { arrayValue: { values: v } }; } else if (t.increment) nf[t.fieldPath] = I((+(nf[t.fieldPath] || {}).integerValue || 0) + +t.increment.integerValue); else nf[t.fieldPath] = { timestampValue: new Date(NOW).toISOString() }; }
    DB.set(w.update.name, { fields: nf, updateTime: ut(), createTime: cur ? cur.createTime : new Date(NOW).toISOString() });
  }
  return J({});
}
const val = (d, p) => p.split('.').reduce((a, x) => a && (a.mapValue ? (a.mapValue.fields || {})[x] : a[x]), d.fields), num = v => v === undefined ? undefined : 'integerValue' in v ? +v.integerValue : 'timestampValue' in v ? v.timestampValue : 'stringValue' in v ? v.stringValue : JSON.stringify(v);
const bon = (d, w) => { if (!w) return true; if (w.compositeFilter) return w.compositeFilter.filters.every(x => bon(d, x)); const { field, op, value } = w.fieldFilter, v = val(d, field.fieldPath); if (v === undefined) return false; if (op === 'EQUAL') return JSON.stringify(v) === JSON.stringify(value); if (op === 'ARRAY_CONTAINS') return ((v.arrayValue || {}).values || []).some(x => JSON.stringify(x) === JSON.stringify(value)); if (op === 'LESS_THAN') return num(v) < num(value); if (op === 'LESS_THAN_OR_EQUAL') return num(v) <= num(value); if (op === 'IN') return value.arrayValue.values.some(x => JSON.stringify(x) === JSON.stringify(v)); if (op === 'GREATER_THAN') return num(v) > num(value); if (op === 'GREATER_THAN_OR_EQUAL') return num(v) >= num(value); throw new Error('filtre ' + op); };
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  if (u.includes('/jwk/')) return J({ keys: [jwk] });
  if (u.includes('oauth2.googleapis.com')) return J({ access_token: 't' });
  if (u.includes('fcm.googleapis.com')) { const m = JSON.parse(o.body).message; if (stats.morts.has(m.token)) return J({ error: { status: 'NOT_FOUND' } }, 404); stats.fcm.push(m); return J({}); }
  if (u.includes('firestore.googleapis.com')) {
    if (u.endsWith(':commit')) return commit(JSON.parse(o.body).writes);
    if (u.endsWith(':batchGet')) { const q = JSON.parse(o.body); stats.reads++; stats.docs += q.documents.length; return J(q.documents.map(n => { const d = DB.get(n); return d ? { found: { name: n, ...d, fields: q.mask ? Object.fromEntries(Object.entries(d.fields).filter(([k]) => q.mask.fieldPaths.includes(k))) : d.fields } } : { missing: n }; })); }
    if (u.endsWith(':runAggregationQuery')) { stats.reads++; stats.docs++; const q = JSON.parse(o.body).structuredAggregationQuery.structuredQuery, col = q.from[0].collectionId; return J([{ result: { aggregateFields: { n: { integerValue: String([...DB.entries()].filter(([k, d]) => { const r = k.split('/documents/')[1].split('/'); return r.length === 2 && r[0] === col && bon(d, q.where); }).length) } } } }]); }
    if (u.endsWith(':runQuery')) {
      stats.reads++; const q = JSON.parse(o.body).structuredQuery, { collectionId: col, allDescendants: tous } = q.from[0], base = decodeURIComponent(u.split('/v1/')[1].slice(0, -9)) + '/';
      const dans = k => { const r = k.split('/documents/')[1].split('/'); return tous ? r[r.length - 2] === col : k.startsWith(base + col + '/') && !k.slice((base + col + '/').length).includes('/'); };
      let l = [...DB.entries()].filter(([k, d]) => dans(k) && bon(d, q.where));
      for (const ob of (q.orderBy || []).slice().reverse()) { l = l.filter(([, d]) => ob.field.fieldPath === '__name__' || val(d, ob.field.fieldPath) !== undefined); const g = ob.direction === 'DESCENDING' ? -1 : 1; l.sort((x, y) => { const p = num(val(x[1], ob.field.fieldPath)), r = num(val(y[1], ob.field.fieldPath)); return p < r ? -g : p > r ? g : 0; }); }
      if ((q.orderBy || []).some(o => o.field.fieldPath === '__name__') && q.orderBy.length === 1) l.sort((x, y) => x[0] < y[0] ? -1 : 1);
      if (q.startAt) { const r = q.startAt.values[0].referenceValue; l = l.filter(([k]) => q.startAt.before ? k >= r : k > r); }
      l = l.slice(0, q.limit || 500); stats.docs += l.length; return J(l.length ? l.map(([k, v]) => ({ document: { name: k, ...v } })) : [{ readTime: 'x' }]);
    }
    const name = u.split('/v1/')[1]; stats.reads++; const d = DB.get(name);
    return d ? J({ name, ...d }) : J({ error: 404 }, 404);
  }
  if (u === 'https://api.brevo.com/v3/account') return J({ email: 'admin@example.test' });
  if (u === 'https://api.brevo.com/v3/smtp/email') { stats.mails.push(JSON.parse(o.body)); return J({ messageId: 'x' }, 201); }
  if (u.includes('identitytoolkit.googleapis.com')) { if (stats.authKo) return J({ error: 403 }, 403); stats.auth.push([u.split(':').pop(), JSON.parse(o.body)]); return J({}); }
  { const a = /\/applications\/([\w.]+)\/purchases\/products\/(\w+)\/tokens\/([^:/?]+)(:consume)?$/.exec(u); if (a) { const x = stats.achats[a[3]]; if (!x || x.app !== a[1] || x.p !== a[2]) return J({ error: 404 }, 404); if (a[4]) stats.consommes.push(a[3]); return J({ purchaseState: 0, orderId: 'GPA.1', ...(x.essai ? { purchaseType: 0 } : {}), ...(x.cadeau ? { purchaseType: 1, orderId: undefined } : {}), ...(x.q ? { quantity: x.q } : {}) }); } }
  // abonnements : stats.abos[jeton] = { fin (ms), plan, etat, essai }
  { const a = /\/purchases\/subscriptionsv2\/tokens\/([^/?]+)$/.exec(u); if (a) { const x = stats.abos[a[1]]; return x ? J({ subscriptionState: 'SUBSCRIPTION_STATE_' + (x.etat || 'ACTIVE'), lineItems: [{ productId: 'sans_pub', expiryTime: new Date(x.fin).toISOString(), offerDetails: { basePlanId: x.plan } }], ...(x.essai ? { testPurchase: {} } : {}) }) : J({ error: 404 }, 404); } }
  if (u.includes('/purchases/voidedpurchases')) { stats.annulesDe.push(/applications\/([\w.]+)/.exec(u)[1]); if (stats.voided === 403) return J({ error: { code: 403 } }, 403); const p = +(new URL(u).searchParams.get('token') || 0), l = stats.voided || []; return J({ voidedPurchases: l.slice(p, p + 2), ...(l.length > p + 2 ? { tokenPagination: { nextPageToken: String(p + 2) } } : {}) }); }
  if (u.startsWith('https://rtc.live.cloudflare.com/')) { stats.turn.push({ u, a: o.headers.Authorization, b: JSON.parse(o.body) }); return J({ iceServers: [{ urls: ['stun:stun.cloudflare.com:3478'] }, { urls: ['turn:turn.cloudflare.com:3478?transport=udp'], username: 'u', credential: 'c' }] }, 201); }
  if (u.startsWith('https://api.cloudinary.com/')) { stats.cld.push({ u, b: Object.fromEntries(new URLSearchParams(o.body instanceof URLSearchParams ? o.body : String(o.body))) }); return J({ result: 'ok' }); }
  throw new Error('appel réseau inattendu : ' + u);
};

const W = await import(process.env.WORKER || './worker.mjs'), srv = W.default;
const env = { FIREBASE_SA: SA, SSV: '1', UNITY_S2S: 'cle-de-test', CLOUDINARY_SECRET: 'secret-de-test' };
const ctx = { waitUntil() {} };
const call = async (uid, body, e = env, ev) => { const q = new Request('https://x.test/', { method: 'POST', headers: { 'content-type': 'application/json', ...(uid ? { Authorization: 'Bearer ' + tok(uid, ev) } : {}) }, body: JSON.stringify(body) }); if (stats.pays) Object.defineProperty(q, 'cf', { value: { country: stats.pays } }); const r = await srv.fetch(q, e, ctx); return { s: r.status, ...(await r.json()) }; };
const n = (path, k) => +(((get(path) || {})[k] || {}).integerValue || 0);
const user = (id, pseudo, out = []) => put('users/' + id, { pseudo: S(pseudo), code: S('ABC' + id.slice(-3)), out: A(out), sc: { mapValue: {} } });
let ok = 0, ko = 0;
const check = (label, a, b = true) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x === y) { ok++; if (process.env.V) console.log('  ok  ' + label); } else { ko++; console.log('RATÉ  ' + label + '\n      attendu ' + y + '\n      obtenu  ' + x); } };
const end = () => { console.log(ko ? ko + ' raté(s), ' + ok + ' ok' : 'tout passe : ' + ok + ' vérifications'); process.exitCode = ko ? 1 : 0; };
const liveTime = () => { NOW = realNow.call(Date); };
const setNow = x => { NOW = typeof x === 'string' ? Date.parse(x) : x; }, getNow = () => NOW;
export { liveTime, DB, P, put, get, S, I, B, A, stats, tick, setNow, getNow, call, n, user, check, end, W, env, srv, tok, J };
