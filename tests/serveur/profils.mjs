// S9 : profil public donné par le serveur, sans la liste d'amis
import { put, get, S, I, A, B, user, call, check, end, stats, DB } from './banc.mjs';
const id = i => 'profilTest' + String(i).padStart(8, '0'), me = id(1);
user(me, 'Moi'); put('users/' + id(2), { pseudo: S('Luna'), code: S('LUNA22'), av: I(4), out: A([me, id(9)]), dec: A([id(8)]), sc: { mapValue: { fields: { snake: I(90) } } }, bio: S('Salut'), ph: B(true), created: I(5) });
put('users/' + id(3), { pseudo: S('Max'), code: S('MAXMAX'), av: I(1), out: A([id(2)]), sc: { mapValue: {} } }); put('cos/' + id(2), { n: S('n_gold'), m: S('m_neon'), b: S('') });
let r = await call(me, { type: 'prof', u: [id(2), id(3), id(77)] });
check('profil public', r.l[id(2)], { p: { pseudo: 'Luna', av: 4, code: 'LUNA22', bio: 'Salut', sc: { snake: 90 }, ph: true }, am: true, c: { n: 'n_gold', m: 'm_neon' } });
check('pas de liste d’amis ni de joueurs refusés', JSON.stringify(r).includes(id(9)) || JSON.stringify(r).includes(id(8)), false); check('ne m’a pas ajouté', [r.l[id(3)].p.pseudo, 'am' in r.l[id(3)]], ['Max', false]); check('compte inconnu : absent', id(77) in r.l, false);
{ const d = stats.docs, x = await call(me, { type: 'prof', u: Array.from({ length: 80 }, (_, i) => id(100 + i)) }); check('30 joueurs au plus par demande', [x.ok, stats.docs - d <= 60], [true, true]); }
for (const u of [null, 'x', [1, null, { a: 1 }, '../cfg/admin', 'a/b'], []]) { const x = await call(me, { type: 'prof', u }); check('demande vide ' + JSON.stringify(u), [x.ok, x.l], [true, {}]); } r = await call(null, { type: 'prof', u: [id(2)] }); check('connexion obligatoire', r.s, 401);
end();
