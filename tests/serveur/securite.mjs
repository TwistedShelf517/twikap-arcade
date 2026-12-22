// S3, S4, S5, S6, S12 : vrai code du serveur, fausse base en mémoire
import crypto from 'node:crypto';
import { put, get, S, I, B, A, tick, setNow, getNow, call, n, user, check, end, env, stats, DB, P } from './banc.mjs';
let k = 0; const joueur = (out = []) => { const id = 'joueurS' + String(++k).padStart(10, '0'); user(id, 'S' + k, out); return id; };
const amis = () => { const a = joueur(), b = joueur([a]); user(a, 'Amie', [b]); put('tokens/' + b, { t: S('jeton-' + b), p: S('android3') }); put('tokens/' + a, { t: S('jeton-' + a), p: S('android3') }); return [a, b]; };
const msgs = (a, b) => [...DB.keys()].filter(x => x.startsWith(P + 'chats/' + [a, b].sort().join('_') + '/messages/')).length;
const H = 3600e3, J = 24 * H; setNow('2026-12-22T09:00:00Z');

// S3 : sanctions
{
  const [a, b] = amis(), cle = (await call(a, { type: 'replykey', to: a })).key;
  let r = await call(null, { type: 'reply', key: cle, to: b, text: 'salut' }); check('réponse depuis une notification : marche', [r.ok, msgs(a, b)], [true, 1]);
  for (const [nom, m] of [['muet', { m: I(getNow() + J), b: B(false) }], ['banni', { m: I(0), b: B(true) }]]) {
    put('mod/' + a, m); stats.fcm.length = 0; tick(6000);
    r = await call(null, { type: 'reply', key: cle, to: b, text: 'je parle quand même' }); check(nom + ' : réponse refusée, rien d’enregistré', [!!r.ok, r.s, msgs(a, b)], [false, 403, 1]);
    for (const t of ['msg', 'race', 'beat', 'duel', 'friend']) { tick(6000); r = await call(a, { type: t, to: b, text: 'texte libre', code: 'ABCD', game: 'texte libre', score: 'x', k: 'end' }); check(nom + ' : notification « ' + t + ' » refusée', [r.s, stats.fcm.length], [403, 0]); }
    put('calls/c1', { from: S(a), to: S(b), state: S('ended') }); tick(6000); r = await call(a, { type: 'callend', to: b, callId: 'c1' }); check(nom + ' : raccrocher reste possible', [r.ok, r.s], [true, 200]); stats.fcm.length = 0;
    put('calls/c2', { from: S(b), to: S(a), state: S('ringing') }); r = await call(null, { type: 'decline', key: cle, callId: 'c2', to: 'x' }); check(nom + ' : refuser un appel reste possible', [r.ok, get('calls/c2').state.stringValue], [true, 'declined']);
  }
  put('mod/' + a, { m: I(getNow() - 1000), b: B(false) }); tick(6000); r = await call(null, { type: 'reply', key: cle, to: b, text: 'de retour' }); check('sanction finie : réponse acceptée', [r.ok, msgs(a, b)], [true, 2]);
}
// S3 : durée de la clé de réponse
{
  const [a, b] = amis(), cle = (await call(a, { type: 'replykey', to: a })).key, t0 = getNow();
  setNow(t0 + 59 * J); let r = await call(null, { type: 'reply', key: cle, to: b, text: 'x' }); check('clé de 59 jours : acceptée', r.ok, true);
  setNow(t0 + 62 * J); r = await call(null, { type: 'reply', key: cle, to: b, text: 'x' }); check('clé de 62 jours : refusée', [!!r.ok, r.s], [false, 401]);
  r = await call(null, { type: 'reply', key: cle.replace(/~\d+/, m => '~' + (+m.slice(1) + 900)), to: b, text: 'x' }); check('date trafiquée : refusée', r.s, 401); setNow(t0);
  const sa = JSON.parse(env.FIREBASE_SA), h = crypto.createHash('sha256').update('twikap-reply:' + sa.private_key).digest(), vieille = a + '.' + crypto.createHmac('sha256', h).update(a).digest('base64url');
  r = await call(null, { type: 'reply', key: vieille, to: b, text: 'x' }); check('ancienne clé sans date : encore acceptée pendant la transition', r.ok, true);
  setNow('2027-03-01T10:00:00Z'); r = await call(null, { type: 'reply', key: vieille, to: b, text: 'x' }); check('ancienne clé : refusée après la transition', r.s, 401); setNow(t0);
}
// S4 : supprimer son portefeuille ne remet pas la limite d'échange à zéro
{
  const id = joueur(); let r = await call(id, { type: 'xchg', g: 'snake', n: 1e9 }); const g = Object.keys(JSON.parse((await import('node:fs')).readFileSync(new URL('../../app/src/shop.json', import.meta.url), 'utf8')).xchg.g);
  r = await call(id, { type: 'xchg', g: g[0], n: 1e9 }); const gagne = n('wallet/' + id, 'e'); check('échange du jour fait', [r.ok, gagne > 0, r.week.x.left], [true, true, 0]);
  await call(id, { type: 'delwallet' }); check('solde bien supprimé', n('wallet/' + id, 'e'), 0); r = await call(id, { type: 'xchg', g: g[0], n: 1e9 }); check('limite du jour gardée', [!!r.ok, r.s, n('wallet/' + id, 'e')], [false, 400, 0]);
  const t = joueur(); put('tm/' + t, { c: I(9e6), vl: I(1) }); put('wallet/' + t, { e: I(100000), wk: S('2026-12-21'), wc: S('0,1'), wb: S('{}') }); await call(t, { type: 'delwallet' }); check('défis de la semaine déjà récupérés : gardés', [get('wallet/' + t).wk, get('wallet/' + t).wc], [S('2026-12-21'), S('0,1')]);
}
// S5 : recharge de la roue
{
  const plein = { hk: S('2026-12-22a'), hn: I(5) }, id = joueur(); put('wallet/' + id, plein);
  for (let i = 0; i < 6; i++) { tick(3000); await call(id, { type: 'recharge', p: 'u', last: true }); }
  check('6 demandes forcées sans pub : pas de recharge', [n('wallet/' + id, 'hn'), !!get('wallet/' + id).rk], [5, false]);
  const h = joueur(); put('wallet/' + h, { ...plein, cr: I(3) }); let r; for (let i = 0; i < 3; i++) { tick(3000); r = await call(h, { type: 'recharge', p: 'u' }); } check('3 vraies pubs : recharge', [r.ok, r.done, r.w.left, n('wallet/' + h, 'cr')], [true, true, 5, 0]);
  const l = joueur(); put('wallet/' + l, { ...plein, cr: I(1) }); tick(3000); await call(l, { type: 'recharge', p: 'u' }); tick(3000); r = await call(l, { type: 'recharge', p: 'u' }); check('confirmation en retard : on attend', [r.ok, r.wait], [false, 1]);
  r = await call(l, { type: 'recharge', p: 'u', last: true }); check('une confirmation en retard par période est tolérée', [r.ok, r.ra], [true, 2]); tick(3000); r = await call(l, { type: 'recharge', p: 'u', last: true }); check('pas deux', [!!r.ok, r.s], [false, 400]);
  put('wallet/' + l, { ...get('wallet/' + l), cr: I(1) }); tick(3000); r = await call(l, { type: 'recharge', p: 'u' }); check('la pub confirmée ensuite compte', [r.ok, r.done], [true, true]);
}
// S6 : demandes d'ami
{
  const a = joueur(), b = joueur(), c = joueur(); user(a, 'Pressé', [b, c]); for (const x of [b, c]) put('tokens/' + x, { t: S('jeton-' + x), p: S('android3') }); stats.fcm.length = 0;
  let r; for (let i = 0; i < 10; i++) { r = await call(a, { type: 'friend', to: b }); tick(5100); } check('10 demandes à la même personne : 1 notification', [stats.fcm.length, r.ok], [1, true]);
  await call(a, { type: 'friend', to: c }); check('une autre personne : prévenue', stats.fcm.length, 2); tick(J); await call(a, { type: 'friend', to: b }); check('le lendemain : possible à nouveau', stats.fcm.length, 3);
  const z = joueur(), cibles = Array.from({ length: 45 }, () => joueur()); user(z, 'Spam', cibles); stats.fcm.length = 0; for (const x of cibles) { put('tokens/' + x, { t: S('j' + x), p: S('android3') }); await call(z, { type: 'friend', to: x }); tick(1000); } check('45 inconnus d’un coup : 30 notifications au plus', stats.fcm.length, 30);
  const y = joueur([b]); stats.fcm.length = 0; await Promise.all(Array.from({ length: 8 }, () => call(y, { type: 'friend', to: b }))); check('8 demandes en même temps : 1 notification au plus', stats.fcm.length <= 1, true);
}
// S12 : envoi d'une vidéo de discussion
{
  const a = joueur(), r = await call(a, { type: 'vsign', v: 2 }), p = r.p || {}, sig = q => crypto.createHash('sha1').update(Object.keys(q).sort().map(x => x + '=' + q[x]).join('&') + env.CLOUDINARY_SECRET).digest('hex');
  check('autorisation : nom unique, formats vidéo, pas de remplacement', [r.ok, /^twikap\/chats\/[A-Za-z0-9]{20}$/.test(p.public_id), p.allowed_formats, p.overwrite, r.sig === sig(p)], [true, true, 'mp4,mov,webm,m4v,3gp,mkv', 'false', true]);
  const r2 = await call(a, { type: 'vsign', v: 2 }); check('un nom différent à chaque fois', r2.p && r2.p.public_id !== p.public_id); const r3 = await call(a, { type: 'vsign' }); check('ancienne version : demande de mise à jour', [!!r3.ok, r3.s], [false, 426]);
  for (let i = 0; i < 25; i++) await call(a, { type: 'vsign', v: 2 }); const r4 = await call(a, { type: 'vsign', v: 2 }); check('20 vidéos par jour', r4.s, 429);
}
end();
