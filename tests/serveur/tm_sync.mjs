// TwikapMaster hors ligne, côté serveur : il rejoue les actions du téléphone avec ses règles, une seule fois, et rien de plus que ce qui est permis
import { put, get, S, I, B, tick, setNow, getNow, call, n, user, check, end, DB, P } from './banc.mjs';
import * as R from '../../app/src/tm-regles.js';
let k = 0; const joueur = (tm, w) => { const id = 'joueurT' + String(++k).padStart(10, '0'); user(id, 'T' + k); if (tm) put('tm/' + id, tm); if (w) put('wallet/' + id, w); return id; };
const H = 3600e3, MN = 60e3, f = id => get('tm/' + id) || {};
setNow('2026-12-22T09:00:00Z');
// un « téléphone » parfait : applique les actions avec les règles partagées, à partir de la réponse du serveur
const tel = r => ({ f: R.tmFields(r.tm, R.clockNow(r.t)), os: r.of.s.slice(), k: r.of.k, a: r.of.a, l: [] });
const joue = (T, a) => { const c = R.clockNow(a[2]), x = R.tmStep(T, a, a[2], c); if (!x.error) T.l.push(a); return x; };
const vue = (T, t) => { const v = R.tmView(T.f, t, R.clockNow(t)); return v; };
const nu = v => { const x = { ...v }; delete x.log; return x; };

// 1. ce que le serveur donne au téléphone
{
  const id = joueur(), r = await call(id, { type: 'tm', op: 'state' });
  check('état hors ligne fourni', [r.t, r.of && r.of.a, r.of && r.of.s, r.of && Array.isArray(r.of.k) && r.of.k.length], [getNow(), 0, [0, 0, 0, 0, 0], 4]);
  const r2 = await call(id, { type: 'tm', op: 'state' }); check('même graine à chaque fois', r2.of && r2.of.k, r.of && r.of.k);
  const r3 = await call(joueur(), { type: 'tm', op: 'state' }); check('graine différente pour un autre joueur', JSON.stringify(r3.of && r3.of.k) !== JSON.stringify(r.of && r.of.k));
  if (r.of) check('état reconstruit à l’identique', R.tmView(R.tmFields(r.tm, R.clockNow(r.t)), r.t, R.clockNow(r.t)), r.tm);
}
if (!R.tmStep) { console.log('règles hors ligne pas encore écrites'); end(); process.exit(1); }
// 2. une partie complète sans réseau, rejouée par le serveur
{
  const id = joueur({ vl: I(4), b: S('4,5,5,5,5'), dm: S('0,1,0,0,0'), c: I(60000), s: I(50), st: I(getNow()), ts: I(3) }, { e: I(500), tot: I(500) });
  const r = await call(id, { type: 'tm', op: 'state' }), T = tel(r); let t = r.t;
  joue(T, ['d', 0, t += 1000]); for (let i = 0; i < 20; i++) joue(T, ['s', [1, 2, 3, 5, 1][i % 5], t += 1500]);
  joue(T, ['r', 1, t += 900]); const fin = joue(T, ['b', 0, t += 900, 4]); check('le téléphone finit le village', [fin.res && fin.res.village, vue(T, t).lv], [true, 5]);
  joue(T, ['b', 2, t += 900, 0]); t += 2 * H + 5 * MN; for (let i = 0; i < 12; i++) joue(T, ['s', 1, t += 1500]);
  setNow(t + 4000); const s = await call(id, { type: 'tm', op: 'sync', p: T.a, l: T.l });
  check('accepté', [s.ok, s.n, s.of && s.of.a], [true, T.l.length, T.l.length]);
  check('même état que sur le téléphone', nu(s.tm || {}), nu(vue(T, getNow())));
  check('compteurs de tours', s.of && s.of.s, T.os);
  check('+100 Éclats pour le village fini', [n('wallet/' + id, 'e'), n('wallet/' + id, 'tot'), s.e], [600, 600, 600]);
  const avant = JSON.stringify([f(id), get('wallet/' + id)]), s2 = await call(id, { type: 'tm', op: 'sync', p: T.a, l: T.l });
  const sans = x => { const o = JSON.parse(x); delete o[0].lt; return JSON.stringify(o); };
  check('renvoyé : rien de plus', [s2.ok, s2.n, sans(JSON.stringify([f(id), get('wallet/' + id)])) === sans(avant)], [true, 0, true]);
  // la réponse s'est perdue, le joueur a continué : seules les nouvelles actions comptent
  joue(T, ['s', 1, t = getNow() + 2000]); joue(T, ['s', 2, t += 2000]); setNow(t + 100);
  const s3 = await call(id, { type: 'tm', op: 'sync', p: 0, l: T.l }); check('suite d’un envoi déjà reçu', [s3.n, s3.of.a, nu(s3.tm)], [2, T.l.length, nu(vue(T, getNow()))]);
  // ensuite, en ligne : tout continue normalement
  tick(3000); const s4 = await call(id, { type: 'tm', op: 'spin', bet: 1 }); check('en ligne ensuite', [s4.ok, s4.tm.s], [true, Math.min(1000, s3.tm.s - 1 + s4.spins)]);
}
// 3. triche : rien au-delà des règles
{
  const base = () => ({ vl: I(1), b: S('0,0,0,0,0'), dm: S('0,0,0,0,0'), c: I(0), s: I(3), st: I(getNow()), ts: I(3), lt: I(getNow()) });
  const env = async (l, tm = base(), p = 0) => { const id = joueur(tm, { e: I(0), tot: I(0) }); const r = await call(id, { type: 'tm', op: 'sync', p, l }); return { r, id, x: f(id) }; };
  const t0 = getNow(); let q = await env(Array.from({ length: 60 }, (_, i) => ['s', 1, t0 + i * 1000]));
  check('pas plus de tours que la réserve', q.r.n <= 3 + 5 * 3 && +q.x.s.integerValue <= 15, true);
  q = await env([['s', 1, t0 + 10 * H], ['s', 1, t0 + 20 * H], ['s', 1, t0 + 30 * H], ['s', 1, t0 + 40 * H], ['s', 1, t0 + 50 * H]]); check('heures futures ramenées à maintenant : aucun tour en plus', q.r.n <= 3 + 5, true); check('aucune heure future gardée', +q.x.st.integerValue <= getNow() && +q.x.lt.integerValue <= getNow());
  q = await env([['d', 0, t0 - 48 * H], ['d', 0, t0 - 24 * H], ['d', 0, t0]]); check('cadeau du jour : une fois (jours passés refusés)', [q.r.n, +q.x.s.integerValue], [1, 18]);
  q = await env([['s', 7, t0], ['s', 1000, t0], ['s', -5, t0], ['s', 'x', t0], ['s', null, t0], ['s', 1.5, t0]]); check('mises inventées refusées', [q.r.ok, q.r.n], [true, 0]);
  q = await env([['b', 0, t0, 0], ['b', 9, t0, 0], ['r', 0, t0], ['x', 0, t0], [], null, 'abc', { a: 1 }, ['b'], ['s']].concat([[['s'], 1, t0]])); check('actions bizarres ignorées, pièces jamais négatives', [q.r.ok, +((q.x.c || {}).integerValue || 0) >= 0], [true, true]);
  for (const l of [undefined, null, 'x', 5, {}, { length: 1e9 }]) { const z = await env(l); check('liste bizarre ' + JSON.stringify(l), z.r.ok, true); }
  for (const p of [-5, 1e9, 'x', null, NaN, 3.7]) { const z = await env([['s', 1, t0]], base(), p); check('numéro bizarre ' + p, z.r.ok, true); }
  q = await env(Array.from({ length: 5000 }, () => ['s', 1, t0]), { ...base(), s: I(1000) }); check('envoi trop long : coupé', q.r.of.a <= 200, true);
  // construire deux fois la même étape (demande en ligne passée, réponse perdue, puis refaite hors ligne)
  const id = joueur({ ...base(), c: I(100000) }); const r1 = await call(id, { type: 'tm', op: 'state' }); await call(id, { type: 'tm', op: 'build', i: 0 });
  const r2 = await call(id, { type: 'tm', op: 'sync', p: 0, l: [['b', 0, getNow(), 0]] }); check('même étape pas construite deux fois', [r2.tm.b[0], r2.n], [1, 0]);
}
// 3b. absence très longue : seules les 7 derniers jours comptent, comme pour la roue
{
  const t0 = getNow(), id = joueur({ vl: I(1), b: S('0,0,0,0,0'), dm: S('0,0,0,0,0'), c: I(0), s: I(0), st: I(t0 - 30 * 24 * H), ts: I(0), lt: I(t0 - 30 * 24 * H) }); let p = 0, tours = 0;
  const l = []; for (let j = 30; j > 0; j--) { l.push(['d', 0, t0 - j * 24 * H + 1000]); for (let i = 0; i < 60; i++) l.push(['s', 1, t0 - j * 24 * H + i * 24 * MN]); }
  while (p < l.length) { const r = await call(id, { type: 'tm', op: 'sync', p, l: l.slice(p, p + 50) }); tours = r.tm.spins; p = r.of.a; }
  check('30 jours d’actions envoyés : ' + tours + ' tours comptés (7 jours au plus)', tours > 0 && tours <= 7 * (60 + 15) + 65, true);
}
// 4. dix envois identiques en même temps
{
  const id = joueur({ vl: I(1), b: S('0,0,0,0,0'), dm: S('0,0,0,0,0'), c: I(0), s: I(50), st: I(getNow()), ts: I(0) }), r = await call(id, { type: 'tm', op: 'state' }), T = tel(r); let t = r.t;
  for (let i = 0; i < 10; i++) joue(T, ['s', 1, t += 1000]); setNow(t + 50);
  const z = await Promise.all(Array.from({ length: 10 }, () => call(id, { type: 'tm', op: 'sync', p: 0, l: T.l })));
  check('10 envois en même temps : comptés une fois', [z.reduce((a, x) => a + (x.n || 0), 0), f(id).ts.integerValue], [10, '10']); check('même état', nu((await call(id, { type: 'tm', op: 'state' })).tm), nu(vue(T, getNow())));
}
// 5. hasard hors ligne : mêmes chances qu'en ligne
{
  const c = {}; let tot = 0; for (let j = 0; j < 60; j++) { const r = await call(joueur(), { type: 'tm', op: 'state' }); for (const m of [0, 4]) for (let i = 0; i < 400; i++) { const u = R.tmRnd(r.of.k, m, i); for (let z = 0; z < 3; z++) { let y = u() / 4294967296 * 100, q = 0; while (y >= R.TM.w[q]) y -= R.TM.w[q++]; c[q] = (c[q] || 0) + 1; tot++; } } }
  const pc = R.TM.w.map((_, i) => c[i] / tot * 100); check('symboles : ' + pc.map(x => x.toFixed(1)).join(' / ') + ' pour ' + R.TM.w.join(' / '), pc.every((x, i) => Math.abs(x - R.TM.w[i]) < .6));
}
end();
