// Journée validée : multiplicateur de série ; classement général de la semaine ; données du widget Android
import { put, get, S, I, user, call, check, end, tick, setNow, getNow, stats, n } from './banc.mjs';
const J = 864e5, a = 'semJoueurA000001', pause = () => new Promise(r => setTimeout(r, 12)), jour = t => new Date(t).toISOString().slice(0, 10);
setNow('2027-01-11T09:00:00Z'); user(a, 'Ana'); // un lundi, après la sortie : plus de bonus de 20 Éclats

// ---------- multiplicateur : ×1 le premier jour, +0,1 par jour validé à la suite, ×2 au plus ----------
{
  const G = [], X = [], Pt = [];
  for (let i = 0; i < 15; i++) {
    const v = (await call(a, { type: 'wheel' })).w, p0 = n('pt/' + a, 'tt'), r = await call(a, { type: 'gift' }); await pause();
    G.push(r.win); X.push(v.gx); Pt.push(n('pt/' + a, 'tt') - p0); if (!i) check('le gain annoncé est le gain payé, demain ×1,1', [v.gn, r.w.gn, r.w.gx], [30, 45, 11]); tick(J);
  }
  const x = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 20, 20, 20, 20];
  check('gains du cadeau multipliés, arrondis à 5', G, [30, 45, 60, 80, 105, 135, 320, 50, 70, 95, 120, 150, 180, 400, 60]);
  check('multiplicateur annoncé (×10)', X, x); check('points de la journée validée : 10 × la série', Pt, x);
  tick(J); const r = await call(a, { type: 'gift' }); check('un jour raté : retour à ×1', [r.win, r.streak], [30, 1]);
  // les longues séries touchaient déjà jusqu'à 50 Éclats de plus : personne ne doit gagner moins qu'avant
  const avant = s => [30, 40, 50, 60, 75, 90, 200][(s - 1) % 7] + 10 * Math.min(5, Math.floor((s - 1) / 7)), moins = [];
  for (let s = 1; s <= 80; s++) { put('wallet/' + a, { gk: S(jour(getNow() - J)), gs: I(s - 1) }); if ((await call(a, { type: 'wheel' })).w.gn < avant(s)) moins.push(s); }
  check('jamais moins qu’avant, jusqu’à 80 jours', moins, []);
}

// ---------- classement général de la semaine ----------
const id = i => 'semRang' + String(i).padStart(8, '0'), top = u => call(u, { type: 'lb', g: 'sem' }), joue = async u => { tick(41e3); await call(u, { type: 'pts' }); };
setNow('2027-02-10T10:00:00Z'); r0(); function r0() { for (let i = 0; i < 60; i++) { user(id(i), 'J' + i); put('users/' + id(i), { ...get('users/' + id(i)), av: I(i % 8) }); } }
let r = await top(id(0)); check('personne n’a joué : liste vide', [r.ok, r.l, r.me, r.mv, r.fin], [true, [], 0, 0, '2027-02-15']);
// J55 a beaucoup joué la semaine d'avant : il ne doit pas apparaître
setNow('2027-02-03T10:00:00Z'); put('pt/' + id(55), { w: S('2027-02-01'), ws: I(900), m: S('2027-02'), d: S('2027-02-03') }); await joue(id(55));
setNow('2027-02-10T10:30:00Z'); for (let i = 0; i < 55; i++) { put('pt/' + id(i), { w: S('2027-02-08'), ws: I(200 - i), m: S('2027-02'), d: S('2027-02-10') }); await joue(id(i)); }
put('cos/' + id(0), { cc: S('BE'), n: S('nc1'), own: S('privé') }); tick(21 * 60e3);
{ const d = stats.docs; r = await top(id(54)); check('refait avec 160 lectures au plus', stats.docs - d <= 160, true); }
check('50 premiers dans l’ordre, avec pseudo, couleur et pays', [r.l.length, r.l[0], r.l.every((x, i) => !i || r.l[i - 1].v >= x.v)], [50, { u: id(0), p: 'J0', a: 0, v: 203, c: { n: 'nc1', cc: 'BE' } }, true]);
check('la semaine d’avant ne compte pas', r.l.some(x => x.u === id(55)), false); check('hors des 50 : ma place exacte et mes points', [r.me, r.mv, r.l.some(x => x.u === id(54))], [55, 149, false]);
r = await top(id(2)); check('dans la liste : ma place', [r.me, r.mv], [3, 201]); { const d = stats.docs; await top(id(3)); check('ensuite : 2 lectures au plus', stats.docs - d <= 2, true); }
r = await top(id(55)); check('pas encore de points cette semaine', [r.me, r.mv], [0, 0]);
// mes nouveaux points comptent tout de suite pour moi, les autres les voient dans les 20 minutes
for (let i = 0; i < 2; i++) await joue(id(2)); r = await top(id(2)); check('je dépasse les deux premiers', [r.me, r.mv, r.l.slice(0, 3).map(x => x.p)], [1, 207, ['J2', 'J0', 'J1']]);
for (let i = 0; i < 12; i++) await joue(id(54)); put('pt/' + id(54), { ...get('pt/' + id(54)), ws: I(204), gn: I(0) }); await joue(id(54)); r = await top(id(54)); check('j’entre dans la liste sans attendre', [r.me, r.l.length, r.l[0].p, r.l[0].v], [1, 50, 'J54', 207]);
tick(21 * 60e3); r = await top(id(9)); check('20 minutes plus tard, tout le monde le voit', r.l.slice(0, 2).map(x => x.p).sort(), ['J2', 'J54']);
// pays caché, compte supprimé : tout de suite
await call(id(0), { type: 'pays', v: 0 }); r = await top(id(9)); check('pays caché', (r.l.find(x => x.u === id(0)) || {}).c, { n: 'nc1' });
await call(id(2), { type: 'delacct' }); r = await top(id(9)); check('compte supprimé : absent', r.l.some(x => x.u === id(2)), false);

// ---------- widget : mêmes données, avec la clé des notifications ----------
{
  const { key } = await call(id(9), { type: 'replykey' }); r = await call(null, { type: 'widget', key });
  check('les 3 premiers, ma place, mes points, fin de la semaine', [r.ok, r.l.map(x => Object.keys(x).join()), r.l[0].v >= r.l[2].v, r.me > 3, r.mv, r.fin], [true, ['p,v', 'p,v', 'p,v'], true, true, 194, '2027-02-15']);
  for (const k of ['', 'x', key.slice(0, -2) + 'AA', undefined]) { const x = await call(null, { type: 'widget', key: k }); check('mauvaise clé refusée ' + String(k).slice(0, 6), [!!x.ok, x.s], [false, 401]); }
}
// lundi suivant : remis à zéro
setNow('2027-02-15T00:30:00Z'); r = await top(id(9)); check('lundi : tout le monde repart de zéro', [r.l, r.me, r.mv, r.fin], [[], 0, 0, '2027-02-22']); await joue(id(9)); r = await top(id(9)); check('le premier à jouer est premier', [r.me, r.mv, r.l.length], [1, 3, 1]);
end();
