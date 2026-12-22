// I1 : défi « bats mon score » : envoyé par le serveur dans la discussion, joué une seule fois, 3 jours au plus, entre vrais amis, avec un score vraisemblable
import { put, get, S, I, A, B, user, call, check, end, env, stats, tick, setNow, getNow, DB, P } from './banc.mjs';
import { nt, NT_LANGS } from '../../worker/notif-i18n.js';
setNow('2026-12-22T10:00:00Z'); let k = 0; const M = o => ({ mapValue: { fields: Object.fromEntries(Object.entries(o).map(([a, b]) => [a, I(b)])) } });
const joueur = (pseudo, out = [], sc = {}) => { const id = 'defiTest' + String(++k).padStart(8, '0'); put('users/' + id, { pseudo: S(pseudo), code: S('COD' + String(k).padStart(3, '0')), av: I(1), out: A(out), sc: M(sc), created: { integerValue: '1790000000000' } }); return id; };
const amis = (sa = {}, sb = {}) => { const a = joueur('Twist' + k, [], sa), b = joueur('Luna' + k, [a], sb); put('users/' + a, { ...get('users/' + a), out: A([b]) }); return [a, b]; };
const chat = (a, b) => 'chats/' + [a, b].sort().join('_') + '/messages/', msgs = (a, b) => [...DB].filter(([n]) => n.startsWith(P + chat(a, b))).map(([n, d]) => ({ id: n.split('/').pop(), ...d.fields })), txt = m => m && m.x && m.x.stringValue;
const envoi = (a, b, x = {}, ev) => call(a, { type: 'defi', op: 'new', to: b, g: 'snake', v: 340, ...x }, env, ev), rep = (b, a, id, x = {}, ev) => call(b, { type: 'defi', op: 'rep', f: a, id, v: 360, d: [90], ...x }, env, ev);

// 1. envoyer
{
  const [a, b] = amis({ snake: 650 }); put('tokens/' + b, { t: S('tel-luna'), p: S('android3'), l: S('fr') }); const d0 = stats.docs + stats.reads, r = await envoi(a, b), l = msgs(a, b);
  check('défi envoyé', [r.ok, l.length, r.id === (l[0] || {}).id], [true, 1, true]); const m = l[0] || {};
  check('message : jeu, score, auteur, date', [m.from, m.k, m.g, m.v, !!(m.t && m.t.timestampValue)], [S(a), S('df'), S('snake'), I(340), true]);
  check('texte lisible par les anciennes versions', [/Snake/.test(txt(m)), /340/.test(txt(m)), (txt(m) || '').length < 200], [true, true, true]);
  check('notification comme un message', [stats.fcm.length, (stats.fcm[0] || {}).data && stats.fcm[0].data.type, (stats.fcm[0] || {}).data && stats.fcm[0].data.sender, (stats.fcm[0] || {}).data && stats.fcm[0].data.text === txt(m)], [1, 'msg', a, true]);
  check('peu de lectures', stats.docs + stats.reads - d0 <= 16, true);
  const r2 = await envoi(a, b); check('même défi envoyé deux fois : un seul message', [r2.ok, msgs(a, b).length, get('vq/' + a).fn], [true, 1, I(1)]);
}
// 2. seulement entre amis
{
  const a = joueur('Seul'), z = joueur('Inconnu', [a]); let r = await envoi(a, z); check('pas ami', [r.s, msgs(a, z).length], [403, 0]); const y = joueur('Sens unique'); put('users/' + a, { ...get('users/' + a), out: A([y]) }); r = await envoi(a, y); check('ami d’un seul côté', r.s, 403);
  const [c, d] = amis({ snake: 650 }); put('priv/' + d, { dec: A([c]) }); r = await envoi(c, d); check('bloqué par l’autre', [r.s, msgs(c, d).length], [403, 0]);
  check('à soi-même', (await envoi(c, c)).s, 400); check('joueur inventé', (await envoi(c, '../users/x')).s, 400);
}
// 3. sanctions et e-mail
{
  for (const [n, f] of [['muet', { m: { integerValue: String(getNow() + 36e5) } }], ['suspendu', { b: B(true) }], ['records bloqués', { sr: B(true) }]]) { const [a, b] = amis({ snake: 650 }); put('mod/' + a, f); const r = await envoi(a, b); check(n + ' : pas de défi', [r.s, msgs(a, b).length], [403, 0]); }
  { const [a, b] = amis({ snake: 650 }); put('mod/' + a, { m: I(5) }); check('sanction terminée : possible', (await envoi(a, b)).ok, true); }
  const [a, b] = amis({ snake: 650 }); put('users/' + a, { ...get('users/' + a), created: { integerValue: '1800000000000' } }); let r = await envoi(a, b, {}, false); check('e-mail pas confirmé', [r.s, /e-mail/.test(r.error)], [403, true]); r = await envoi(a, b, {}, true); check('e-mail confirmé', r.ok, true);
}
// 4. scores et jeux
{
  const [a, b] = amis({ snake: 650, lizard: 9 }); for (const x of [{ g: 'lizard', v: 9 }, { g: 'carnage', v: 3 }, { g: 'triche', v: 9 }, { g: '__proto__', v: 9 }, { v: 0 }, { v: -5 }, { v: 1.5 }, { v: 'x' }, { v: null }, { v: 1e12 }, { v: 651 }, { v: 3990, d: [5, 0] }, { v: 3990, d: [5, 3980] }, { v: 900, d: 'x' }]) check('refusé : ' + JSON.stringify(x), !!(await envoi(a, b, x)).ok, false);
  check('aucun message', msgs(a, b).length, 0); check('record tout frais, pas encore enregistré : vraisemblable', (await envoi(a, b, { v: 900, d: [120, 0] })).ok, true);
  { const [c, d] = amis({ blocs: 40000 }); check('partie sauvegardée reprise', (await envoi(c, d, { g: 'blocs', v: 41000, d: [20, 39000] })).ok, true); }
}
// 5. trente par jour
{
  const [a, b] = amis({ snake: 650 }); let n = 0; for (let i = 0; i < 33; i++) if ((await envoi(a, b, { v: 100 + i })).ok) n++; const r = await envoi(a, b, { v: 300 }); check('30 défis par jour', [n, r.s, msgs(a, b).length], [30, 429, 30]); tick(864e5); check('le lendemain', (await envoi(a, b, { v: 300 })).ok, true);
}
// 6. répondre
{
  const [a, b] = amis({ snake: 650 }); put('tokens/' + a, { t: S('tel-twist'), p: S('web'), l: S('fr') }); const { id } = await envoi(a, b); stats.fcm.length = 0; tick(36e5);
  let r = await rep(b, a, id, { v: 3300, d: [4] }); check('score impossible : refusé, le défi reste ouvert', [!!r.ok, msgs(a, b).length, 'r' in get(chat(a, b) + id)], [false, 1, false]); r = await rep(b, a, id, { v: 360, d: undefined }); check('sans durée : refusé', !!r.ok, false);
  r = await rep(b, a, id); check('défi gagné', [r.ok, r.gagne, r.r, r.v], [true, 1, 360, 340]); const l = msgs(a, b), m = l.find(x => x.id === id), z = l.find(x => x.id !== id) || {};
  check('le résultat est dans le défi', [m.r, m.v, m.from], [I(360), I(340), S(a)]); check('et dans un nouveau message', [l.length, z.from, z.k, z.g, z.v, z.r, /360/.test(txt(z))], [2, S(b), S('dr'), S('snake'), I(340), I(360), true]); check('celui qui a lancé le défi est prévenu', [stats.fcm.length, stats.fcm[0].token], [1, 'tel-twist']);
  r = await rep(b, a, id, { v: 600 }); check('pas deux fois', [!!r.ok, /déjà/.test(r.error), msgs(a, b).length, get(chat(a, b) + id).r], [false, true, 2, I(360)]);
  { const { id: i2 } = await envoi(a, b, { v: 500 }), rs = await Promise.all([1, 2, 3, 4, 5].map(n => rep(b, a, i2, { v: 100 * n }))); check('cinq réponses en même temps : une seule compte', [rs.filter(x => x.ok).length, msgs(a, b).length], [1, 4]); }
  { const { id: i3 } = await envoi(a, b, { v: 350 }); r = await rep(b, a, i3, { v: 350 }); check('égalité : perdu', [r.ok, 'gagne' in r], [true, false]); const { id: i4 } = await envoi(a, b, { v: 351 }); r = await rep(b, a, i4, { v: 0, d: [2] }); check('0 point : accepté, perdu', [r.ok, 'gagne' in r, get(chat(a, b) + i4).r], [true, false, I(0)]); }
}
// 7. pas par n'importe qui, pas trop tard
{
  const [a, b] = amis({ snake: 650 }), { id } = await envoi(a, b); let r = await rep(a, b, id); check('pas par celui qui l’a lancé', [!!r.ok, r.s], [false, 404]); const z = joueur('Autre', [a]); r = await rep(z, a, id); check('pas par un autre joueur', [!!r.ok, r.s], [false, 403]);
  put(chat(a, b) + 'dfaaaaaaaaaaaaaaaaaa', { from: S(a), x: S('Salut'), t: { timestampValue: new Date(getNow()).toISOString() } }); check('un message normal n’est pas un défi', (await rep(b, a, 'dfaaaaaaaaaaaaaaaaaa')).s, 404); for (const x of ['', 'x/y', '../../users/' + a, 'df' + 'a'.repeat(200)]) check('identifiant bizarre ' + x.slice(0, 12), !!(await rep(b, a, x)).ok, false);
  put('mod/' + b, { m: { integerValue: String(getNow() + 36e5) } }); check('muet : ne répond pas', (await rep(b, a, id)).s, 403); tick(37e5); check('après la sanction', (await rep(b, a, id)).ok, true);
  const { id: i2 } = await envoi(a, b, { v: 200 }); tick(3 * 864e5 - 6e4); check('encore jouable juste avant 3 jours', (await rep(b, a, i2)).ok, true); const { id: i3 } = await envoi(a, b, { v: 201 }); tick(3 * 864e5 + 6e4); r = await rep(b, a, i3); check('terminé après 3 jours', [!!r.ok, 'r' in get(chat(a, b) + i3)], [false, false]);
  const { id: i4 } = await envoi(a, b, { v: 202 }); put('users/' + a, { ...get('users/' + a), out: A([]) }); check('plus amis', (await rep(b, a, i4)).s, 403); check('opération inconnue', (await call(a, { type: 'defi', op: 'x', to: b })).s >= 400, true);
}
// 8. panne de la base au mauvais moment : rien à moitié fait
{
  const [a, b] = amis({ snake: 650 }), { id } = await envoi(a, b); const F = globalThis.fetch; let n = 0; globalThis.fetch = async (u, o) => (String(u).endsWith(':commit') && ++n < 3 ? new Response('{}', { status: 409 }) : F(u, o)); const r = await rep(b, a, id); globalThis.fetch = F; check('conflit d’écriture : nouvel essai', [r.ok, r.gagne], [true, 1]);
}
// points de saison : un défi gagné en rapporte 10, une seule fois ; un défi perdu n'en rapporte pas
{ const [a, b] = amis({ snake: 650 }), att = () => new Promise(r => setTimeout(r, 15)), tt = u => +(((get('pt/' + u) || {}).tt || {}).integerValue || 0); let e = await envoi(a, b); await rep(b, a, e.id); await att(); check('défi gagné : +10 points', tt(b), 10); await rep(b, a, e.id); await att(); check('déjà joué : rien de plus', tt(b), 10); tick(864e5); e = await envoi(a, b, { v: 350 }); await rep(b, a, e.id, { v: 20 }); await att(); check('défi perdu : aucun point', tt(b), 10); }
for (const k of ['defi', 'defiW', 'defiL']) check('notification « ' + k + ' » traduite partout', NT_LANGS.filter(l => l !== 'fr' && nt(l, k) === nt('fr', k)), []);
end();
