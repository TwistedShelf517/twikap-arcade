// Serveur de notifications TWIKAP Arcade (Cloudflare Worker, gratuit)
// Reçoit une demande d'un joueur connecté, vérifie qu'il a le droit, puis envoie la notif via Firebase Cloud Messaging.
const PROJECT = 'twikap-arcade';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', ...CORS } });
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ub64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const enc = new TextEncoder();
let jwks = null, jwksAt = 0, gTok = null, gTokExp = 0;
const last = new Map();

async function verifyIdToken(tok) {
  const [h, p, s] = tok.split('.'); if (!s) throw new Error('jeton');
  const head = JSON.parse(new TextDecoder().decode(ub64u(h))), pay = JSON.parse(new TextDecoder().decode(ub64u(p)));
  if (!jwks || Date.now() - jwksAt > 3600e3) { jwks = (await (await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')).json()).keys; jwksAt = Date.now(); }
  const jwk = jwks.find(k => k.kid === head.kid); if (!jwk) throw new Error('clé');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, ub64u(s), enc.encode(h + '.' + p));
  const now = Date.now() / 1000;
  if (!ok || pay.aud !== PROJECT || pay.iss !== 'https://securetoken.google.com/' + PROJECT || pay.exp < now || !pay.sub) throw new Error('jeton invalide');
  return pay.sub;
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
async function getDoc(env, path) {
  const r = await fetch('https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/' + path, { headers: { Authorization: 'Bearer ' + await googleToken(env) } });
  if (!r.ok) return null; return (await r.json()).fields || null;
}
const str = (f, k) => (f && f[k] && f[k].stringValue) || '';
const arr = (f, k) => ((f && f[k] && f[k].arrayValue && f[k].arrayValue.values) || []).map(v => v.stringValue);

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method !== 'POST') return json({ ok: true, service: 'twikap-push' });
    try {
      const uid = await verifyIdToken((req.headers.get('Authorization') || '').replace('Bearer ', ''));
      const b = await req.json(), type = String(b.type || ''), to = String(b.to || '');
      if (!to || (to === uid) !== (type === 'test') || !/^(msg|call|friend|test)$/.test(type)) return json({ error: 'requête' }, 400);
      const k = uid + type + to, t = Date.now(); if (last.has(k) && t - last.get(k) < (type === 'msg' ? 1500 : 5000)) return json({ ok: true, skipped: 1 }); last.set(k, t);
      const [me, them, tok] = await Promise.all([getDoc(env, 'users/' + uid), getDoc(env, 'users/' + to), getDoc(env, 'tokens/' + to)]);
      if (!me || !them) return json({ error: 'profil introuvable' }, 404);
      const friends = arr(me, 'out').includes(to) && arr(them, 'out').includes(uid);
      if (arr(them, 'dec').includes(uid)) return json({ ok: true, blocked: 1 });
      const name = str(me, 'pseudo') || 'Un joueur', token = str(tok, 't');
      if (!token) return json({ ok: true, notoken: 1 });
      let title, body, channel, data = { type, sender: uid };
      if (type === 'test') { title = 'TWIKAP Arcade'; body = 'Les notifications marchent ! 🎉'; channel = 'msgs'; }
      else if (type === 'msg') { if (!friends) return json({ error: 'amis' }, 403); title = name; body = String(b.text || '📷 Photo').slice(0, 120); channel = 'msgs'; }
      else if (type === 'call') {
        if (!friends) return json({ error: 'amis' }, 403);
        const call = await getDoc(env, 'calls/' + String(b.callId || 'x'));
        if (!call || str(call, 'from') !== uid || str(call, 'to') !== to || str(call, 'state') !== 'ringing') return json({ error: 'appel' }, 400);
        title = (b.video ? '🎥 Appel vidéo de ' : '📞 Appel de ') + name; body = 'Touche pour répondre'; channel = 'calls'; data.callId = String(b.callId);
      } else { if (!arr(me, 'out').includes(to)) return json({ error: 'demande' }, 400); title = 'Nouvelle demande d’ami'; body = name + ' veut devenir ton ami sur TWIKAP Arcade'; channel = 'social'; }
      const send = async () => fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await googleToken(env) },
        body: JSON.stringify({ message: { token, notification: { title, body }, data, webpush: { headers: { Urgency: 'high', TTL: type === 'call' ? '45' : '86400' } }, android: { priority: 'HIGH', ttl: type === 'call' ? '45s' : '86400s', notification: { channel_id: channel, sound: 'default', tag: type === 'msg' ? 'm' + uid : type + uid, default_vibrate_timings: true } } } })
      });
      if (type === 'test' && b.delay) { const tk = await googleToken(env); ctx.waitUntil(new Promise(res => setTimeout(res, 10000)).then(send)); return json({ ok: true, delayed: 10 }); }
      const r = await send();
      if (!r.ok) { const t = await r.text(); return json({ error: 'FCM ' + r.status + ' ' + t.slice(0, 160) }, 502); }
      return json({ ok: true });
    } catch (e) { return json({ error: String(e && e.message || e) }, 401); }
  }
};
