// Votes : une photo ou une vidéo par choix (vrai code du serveur, fausse base)
import crypto from 'node:crypto';
import { put, get, S, I, tick, setNow, call, user, check, end, env, stats, DB, P } from './banc.mjs';
const E = { ...env, ADMIN_KEY: 'CLEDETEST1234567890ABCDEFGHIJKL', RL_ADMIN: { limit: async () => ({ success: true }) } }, K = E.ADMIN_KEY, adm = 'adminTwist0000001', jo = 'joueurV0000000001';
user(adm, 'Twist'); user(jo, 'Luna'); setNow('2026-12-22T09:00:00Z');
const A = b => call(adm, { type: 'admvote', admin: K, ...b }, E), V = b => call(jo, { type: 'vote', ...b }, E);
const id20 = 'AbCdEfGhIjKlMnOpQrSt', img = 'https://res.cloudinary.com/ddskcgdng/image/upload/v1797930000/twikap/votes/' + id20 + '.jpg', vid = 'https://res.cloudinary.com/ddskcgdng/video/upload/v1797930000/twikap/votes/' + id20 + '.mp4';
// 1. autorisation d'envoi : réservée à l'admin, nom et dossier choisis par le serveur
for (const k of ['i', 'v']) {
  const r = await A({ op: 'sign', k }), p = r.p || {}, s = Object.keys(p).sort().map(x => x + '=' + p[x]).join('&');
  check(k + ' : autorisation donnée', [r.ok, r.cloud, r.kind], [true, 'ddskcgdng', k === 'v' ? 'video' : 'image']);
  check(k + ' : signature exacte', r.sig, crypto.createHash('sha1').update(s + E.CLOUDINARY_SECRET).digest('hex'));
  check(k + ' : nom fixé par le serveur, formats limités', [/^twikap\/votes\/[A-Za-z0-9]{20}$/.test(p.public_id), !!p.allowed_formats, p.timestamp], [true, true, 1797930000]);
  check(k + ' : le secret ne sort pas', JSON.stringify(r).includes(E.CLOUDINARY_SECRET), false);
}
check('nom différent à chaque fois', (await A({ op: 'sign', k: 'i' })).p?.public_id !== (await A({ op: 'sign', k: 'i' })).p?.public_id);
{ const r = await call(jo, { type: 'admvote', admin: 'mauvaise', op: 'sign', k: 'i' }, E); check('joueur sans clé admin : refusé', [!!r.ok, r.s], [false, 403]); }
{ const r = await call(adm, { type: 'admvote', admin: K, op: 'sign', k: 'i' }, { ...E, CLOUDINARY_SECRET: '' }); check('secret absent : message clair', [!!r.ok, r.s], [false, 503]); }
// 2. publication avec médias
const base = { op: 'add', title: 'Quel jeu en premier ?', mode: 'q', a: 'Cartes', b: 'Course' };
{
  const r = await A({ ...base, ma: img, mb: vid }), x = (r.list || [])[0] || {}; check('publiée avec photo et vidéo', [r.ok, x.ma, x.mb], [true, img, vid]);
  const l = (await V({ op: 'list' })).list[0]; check('les joueurs les reçoivent', [l.a, l.ma, l.b, l.mb], ['Cartes', img, 'Course', vid]);
  const v = await V({ op: 'vote', id: r.id, c: 'b' }); check('voter marche comme avant', [v.ok, v.list[0].nb, v.list[0].me, v.list[0].mb], [true, 1, 'b', vid]);
  stats.cld.length = 0; const d = await A({ op: 'del', id: r.id }); check('supprimée', [d.ok, d.list.length], [true, 0]);
  check('photo et vidéo effacées chez Cloudinary', stats.cld.map(c => [c.u, c.b.public_id]).sort(), [['https://api.cloudinary.com/v1_1/ddskcgdng/image/destroy', 'twikap/votes/' + id20], ['https://api.cloudinary.com/v1_1/ddskcgdng/video/destroy', 'twikap/votes/' + id20]]);
  check('demandes d’effacement signées', stats.cld.every(c => { const { signature, api_key, ...p } = c.b; return api_key && signature === crypto.createHash('sha1').update(Object.keys(p).sort().map(k => k + '=' + p[k]).join('&') + E.CLOUDINARY_SECRET).digest('hex'); }) && stats.cld.length === 2);
}
// 3. un seul média, ou aucun
{ const r = await A({ ...base, ma: img }); check('un seul choix avec photo', [r.list[0].ma, r.list[0].mb], [img, '']); await A({ op: 'del', id: r.id }); }
{ stats.cld.length = 0; const r = await A(base); check('sans média : comme avant', [r.ok, r.list[0].ma, r.list[0].mb, r.list[0].a], [true, '', '', 'Cartes']); await A({ op: 'del', id: r.id }); check('rien à effacer', stats.cld.length, 0); }
{ const r = await A({ op: 'add', title: 'Idée', mode: 'r', ma: img }); check('mode réaction : pas de média', [r.ok, r.list[0].ma], [true, '']); await A({ op: 'del', id: r.id }); }
put('vote/' + 'Z'.repeat(20), { title: S('Ancienne'), mode: S('q'), a: S('x'), b: S('y'), st: S('open'), n: I(0), na: I(3), nb: I(1) }); { const l = (await V({ op: 'list' })).list[0]; check('anciennes publications intactes', [l.title, l.na, l.ma, l.mb], ['Ancienne', 3, '', '']); }
// 4. adresses refusées : seulement notre dossier, chez Cloudinary
for (const u of ['http://res.cloudinary.com/ddskcgdng/image/upload/v1/twikap/votes/' + id20 + '.jpg', 'https://res.cloudinary.com/autre/image/upload/v1/twikap/votes/' + id20 + '.jpg', 'https://res.cloudinary.com/ddskcgdng/image/upload/v1/twikap/chats/' + id20 + '.jpg',
  'https://exemple.test/x.jpg', 'javascript:alert(1)', img + '"><img src=x>', img + '?a=b', img.replace('.jpg', '.svg'), img.replace('.jpg', '.html'), img.replace('/image/', '/raw/'), 'https://res.cloudinary.com/ddskcgdng/image/upload/v1/twikap/votes/../chats/x.jpg', { a: 1 }, ['x'], 12]) {
  const n0 = [...DB.keys()].filter(k => k.startsWith(P + 'vote/')).length, r = await A({ ...base, ma: u }); check('refusée : ' + String(u).slice(0, 70), [!!r.ok, r.s, [...DB.keys()].filter(k => k.startsWith(P + 'vote/')).length], [false, 400, n0]);
}
end();
