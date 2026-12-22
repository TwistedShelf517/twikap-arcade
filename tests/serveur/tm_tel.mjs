// TwikapMaster hors ligne, côté téléphone : le moteur de l'appli (tm-horsligne.js) branché sur le vrai serveur, avec toutes les pannes de réseau
import { put, get, S, I, tick, setNow, getNow, call, n, user, check, end } from './banc.mjs';
import * as R from '../../app/src/tm-regles.js';
const LS = new Map(); globalThis.localStorage = { getItem: k => LS.has(k) ? LS.get(k) : null, setItem: (k, v) => LS.set(k, String(v)), removeItem: k => LS.delete(k) };
let reseau = 'ok'; Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { get onLine() { return reseau !== 'off'; } } });
let M; try { M = await import('../../app/src/tm-horsligne.js'); } catch (e) { console.log('RATÉ  moteur pas encore écrit : ' + e.message.split('\n')[0]); process.exit(1); }
const H = 3600e3, MN = 60e3, nu = v => { const x = { ...v }; delete x.log; return x; };
let flou = false; const sur = { n: 0, a: 0, ko: 0, ex: [] };
let k = 0, uid = '', envois = [], perdus = 0; const joueur = tm => { const id = 'joueurP' + String(++k).padStart(10, '0'); user(id, 'P' + k); if (tm) put('tm/' + id, tm); return id; };
// réseau simulé : ok, off (mode avion), mur (Wi-Fi sans internet), perdu (la réponse se perd), lent (jamais de réponse)
const api = async (op, x) => {
  const NET = { error: 'pas de connexion internet', net: true };
  if (reseau === 'off' || reseau === 'mur') return NET;
  if (reseau === 'lent') return new Promise(() => {});
  const loc = op === 'sync' ? JSON.parse(LS.get('twk_tm_' + uid)) : null, r = await call(uid, { type: 'tm', op, ...x }); envois.push(op);
  // ce que le joueur a vu sans réseau = ce que le serveur obtient en rejouant (sauf si une demande en ligne s'est perdue entre-temps)
  if (loc && loc.l.length === x.l.length && r.ok) { const t = getNow(), v = R.tmView(loc.f, t, R.clockNow(t)); if (!flou) { sur.n++; sur.a += x.l.length; if (r.n !== x.l.length || JSON.stringify(nu(v)) !== JSON.stringify(nu(r.tm))) { sur.ko++; if (sur.ex.length < 3) sur.ex.push(Object.keys(v).filter(z => z !== 'log' && JSON.stringify(v[z]) !== JSON.stringify(r.tm[z])).map(z => z + ' ' + JSON.stringify(v[z]).slice(0, 50) + ' / ' + JSON.stringify(r.tm[z]).slice(0, 50))); } } if (reseau === 'ok') flou = false; }
  if (reseau === 'perdu') { if (r.ok) perdus++; flou = true; return NET; }
  return JSON.parse(JSON.stringify(r));
};
let eclats = 0, officiels = []; const tel = () => M.tmHorsLigne({ api, uid: () => uid, plus: x => eclats += x, onSync: r => officiels.push(r), attente: 40 });

// 1. avec réseau : rien ne change
{
  setNow('2026-12-22T09:00:00Z'); uid = joueur(); const T = tel(); envois = [];
  const a = await T.api('state'), b = await T.api('spin', { bet: 2 }); tick(1000); const c = await T.api('spin', { bet: 1 });
  check('en ligne : chaque action va au serveur', [a.ok, b.ok, c.ok, !!b.off, envois.join()], [true, true, true, false, 'state,spin,spin']); check('rien en attente', T.attente(), 0);
  { const r = await T.api('gift', { to: 'x', id: 1 }); check('refus du serveur transmis tel quel', [!!r.error, r.s], [true, 400]); }
}
// 2. mode avion : on joue, puis tout est envoyé
{
  uid = joueur({ vl: I(1), b: S('5,5,5,5,4'), dm: S('0,0,0,0,0'), c: I(3000), s: I(50), st: I(getNow()), ts: I(0) }); const T = tel(); await T.api('state'); envois = []; reseau = 'off'; eclats = 0;
  tick(5000); const a = await T.api('state'); check('état affiché sans réseau', [a.ok, a.off, a.tm.s, a.tm.lv], [true, true, 50, 1]);
  const s = await T.api('spin', { bet: 5 }); check('la machine tourne sans réseau, à la mise choisie', [s.ok, s.off, s.bet, s.reels.length, s.tm.spins], [true, true, 5, 3, 1]); tick(2000);
  const b = await T.api('build', { i: 4 }); check('fin de village sans réseau', [b.ok, b.village, b.bonus, b.tm.lv, b.vchest.cards.length >= 2, eclats], [true, true, 100, 2, true, 100]);
  const d = await T.api('daily'); check('cadeau du jour sans réseau', [d.ok, d.daily], [true, 15]); const d2 = await T.api('daily'); check('une seule fois', [!!d2.ok, d2.error], [false, 'Cadeau déjà récupéré aujourd’hui']);
  check('boutique : réseau obligatoire', [(await T.api('chest', { k: 'bois', n: 1 })).net, (await T.api('top')).net, (await T.api('conv', { n: 1 })).net], [true, true, true]);
  check('rien envoyé', [envois.length, T.attente()], [0, 3]); const vu = (await T.api('state')).tm;
  reseau = 'ok'; tick(1000); officiels = []; const o = await T.sync(); check('envoyé au retour du réseau', [o, envois.join(), T.attente(), officiels.length], [true, 'sync', 0, 1]);
  const z = await call(uid, { type: 'tm', op: 'state' }); check('serveur = téléphone', nu(z.tm), nu(R.tmView(R.tmFields(vu, R.clockNow(getNow())), getNow(), R.clockNow(getNow())))); check('100 Éclats une seule fois', n('wallet/' + uid, 'e'), 100);
}
// 3. première ouverture sans réseau : message clair
{ uid = joueur(); reseau = 'off'; const r = await tel().api('state'); check('jamais ouvert avec internet', [!!r.ok, r.error], [false, 'Connecte-toi une fois à internet : ensuite TwikapMaster marche aussi hors ligne.']); reseau = 'ok'; }
// 4. Wi-Fi sans internet et réseau trop lent : on passe sur le téléphone sans rester bloqué
for (const p of ['mur', 'lent']) {
  uid = joueur(); const T = tel(); await T.api('state'); reseau = p; const t0 = performance.now(), a = await T.api('spin', { bet: 1 }), d1 = performance.now() - t0, t1 = performance.now(), b = await T.api('spin', { bet: 1 }), d2 = performance.now() - t1;
  check(p + ' : tour joué sur le téléphone', [a.ok, a.off, b.ok, b.off, d1 < 200, d2 < 15], [true, true, true, true, true, true]); reseau = 'ok'; tick(30e3); const c = await T.api('spin', { bet: 1 }); check(p + ' : puis retour en ligne', [c.ok, !!c.off, c.tm.spins, T.attente()], [true, false, 3, 0]);
}
// 5. l'appli est tuée en plein milieu : rien n'est perdu
{ uid = joueur(); let T = tel(); await T.api('state'); reseau = 'off'; for (let i = 0; i < 5; i++) { await T.api('spin', { bet: 1 }); tick(900); } T = tel(); const a = await T.api('state'); check('partie retrouvée', [a.tm.spins, a.tm.s, T.attente()], [5, a.tm.s, 5]); reseau = 'ok'; await T.sync(); check('comptée', get('tm/' + uid).ts.integerValue, '5'); }
// 6. deux comptes sur le même téléphone
{ const A = joueur(), B = joueur(); uid = A; const T = tel(); await T.api('state'); uid = B; await T.api('state'); uid = A; reseau = 'off'; await T.api('spin', { bet: 1 }); await T.api('spin', { bet: 1 }); uid = B; const b = await T.api('state'); check('l’autre compte n’est pas touché', [b.tm.spins, T.attente()], [0, 0]); reseau = 'ok'; tick(1000); await T.api('spin', { bet: 1 }); uid = A; await T.sync(); check('chacun ses tours', [get('tm/' + A).ts.integerValue, get('tm/' + B).ts.integerValue], ['2', '1']); }
// 7. horloge du téléphone fausse : avancée de 3 h pendant la coupure → aucun tour en plus au final
{ uid = joueur({ s: I(2), st: I(getNow()), vl: I(1), ts: I(0) }); const T = tel(); await T.api('state'); reseau = 'off'; const t = getNow(); setNow(t + 3 * H); let g = 0; for (let i = 0; i < 17; i++) if ((await T.api('spin', { bet: 1 })).ok) g++; setNow(t + 60e3); reseau = 'ok'; await T.sync(); const z = get('tm/' + uid); check('tours joués ' + g + ', comptés ' + z.ts.integerValue, g >= 17 && +z.ts.integerValue <= 2 + 5 * 3, true); check('téléphone remis sur l’état du serveur', nu((await T.api('state')).tm), nu((await call(uid, { type: 'tm', op: 'state' })).tm)); }
// 7b. réseau coupé puis revenu aussitôt : la suite repart en ligne tout de suite
{ uid = joueur(); const T = tel(); await T.api('state'); reseau = 'off'; await T.api('spin', { bet: 1 }); await T.api('chest', { k: 'bois', n: 1 }); reseau = 'ok'; tick(2000); await T.sync(); const r = await T.api('spin', { bet: 1 }); check('repart en ligne tout de suite', [r.ok, !!r.off, T.attente()], [true, false, 0]); }
sur.n = sur.a = sur.ko = 0; sur.ex = [];
// 7c. longue partie sans réseau, envoyée en plusieurs paquets : le serveur doit retrouver exactement ce que le joueur a vu
{
  uid = joueur({ vl: I(2), b: S('0,0,0,0,0'), dm: S('0,0,0,0,0'), c: I(20000), s: I(50), st: I(getNow()), ts: I(0) }); const T = tel(); await T.api('state'); reseau = 'off'; let faits = 0;
  for (let i = 0; i < 230; i++) { tick(9 * MN); const r = await T.api(i % 9 === 4 ? 'build' : i % 40 === 0 ? 'daily' : 'spin', { bet: [1, 2, 1][i % 3], i: i % 5 }); if (r.ok) faits++; }
  const f = JSON.parse(LS.get('twk_tm_' + uid)).f; reseau = 'ok'; tick(1000); envois = []; await T.sync(); const t = getNow(), z = (await call(uid, { type: 'tm', op: 'sync', p: 0, l: [] })).tm;
  check('partie de 34 h, ' + faits + ' actions en ' + envois.length + ' paquets', [envois.length > 2, nu(z)], [true, nu(R.tmView(f, t, R.clockNow(t)))]);
}
// 8. longues parties au hasard avec toutes les pannes mélangées : à la fin, le serveur et le téléphone sont d'accord, et rien n'est compté deux fois
{
  let g = 7; const h = m => { g = Math.imul(g ^ g >>> 15, 2246822519) + 0x6D2B79F5 >>> 0; return ((g ^ g >>> 13) >>> 0) % m; };
  let ecart = 0, compte = 0, off = 0, vil = 0, acts = 0, ecl = 0; const ex = [];
  for (let q = 0; q < +(process.env.Q || 150); q++) {
    setNow(Date.parse('2026-12-22T09:00:00Z') + q * 5 * H); const lv = 1 + h(12); uid = joueur({ vl: I(lv), b: S([h(6), 5, 4, 5, h(6)].join(',')), dm: S([0, h(2), 0, 0, 0].join(',')), c: I(h(400000)), s: I([3, 50, 400][h(3)]), st: I(getNow()), ts: I(0) }); put('wallet/' + uid, { e: I(0), tot: I(0) });
    let T = tel(), joues = 0; flou = false; reseau = 'ok'; perdus = 0; let perdusTours = 0; eclats = 0; await T.api('state'); const N = 20 + h(120); let enligne = 0;
    for (let i = 0; i < N; i++) {
      if (!h(8)) reseau = ['ok', 'ok', 'off', 'off', 'mur', 'perdu', 'lent'][h(7)]; if (!h(40)) T = tel();
      tick([800, 2500, 25e3, 14 * MN, 5 * H][h(12) ? h(3) : 3 + h(2)]);
      const op = ['spin', 'spin', 'spin', 'spin', 'build', 'build', 'repair', 'daily', 'state'][h(9)], av = +((get('tm/' + uid) || {}).ts || { integerValue: 0 }).integerValue, r = await T.api(op, { bet: [1, 2, 3, 5, 10][h(5)], i: h(5) }); acts++;
      if (op === 'spin' && r.ok) { joues++; if (r.off) { off++; const ap = +((get('tm/' + uid) || {}).ts || { integerValue: 0 }).integerValue; perdusTours += ap - av; } } else if (op === 'spin' && reseau === 'perdu') { perdusTours += +get('tm/' + uid).ts.integerValue - av; }
      if (r.village) vil++;
    }
    reseau = 'ok'; tick(30e3); const okS = await T.sync(); for (let z = 0; z < 30; z++) await call(uid, { type: 'tm', op: 'state' }); /* attaques des voisins en retard (3 par lecture, comme avant) */ const a = (await T.api('state')).tm, b = (await call(uid, { type: 'tm', op: 'state' })).tm;
    if (JSON.stringify(nu(a)) !== JSON.stringify(nu(b)) || !okS || T.attente()) { ecart++; if (ex.length < 6) ex.push([q, okS, T.attente(), Object.keys(a).filter(z => JSON.stringify(a[z]) !== JSON.stringify(b[z])).filter(z => z !== 'log').map(z => z + ' ' + JSON.stringify(a[z]).slice(0, 60) + ' / ' + JSON.stringify(b[z]).slice(0, 60))]); }
    // villages finis d'après le serveur : 100 Éclats chacun, ni plus ni moins
    if (n('wallet/' + uid, 'e') !== 100 * (b.lv - lv)) ecl++; if (b.c < 0 || b.s < 0 || b.s > 1000) compte++;
  }
  check('parties au hasard : ' + acts + ' actions, ' + off + ' tours joués sans réseau, ' + vil + ' villages finis · désaccords', [ecart, ex], [0, []]); check('rejoué par le serveur = vu par le joueur (' + sur.n + ' envois, ' + sur.a + ' actions)', [sur.ko, sur.ex], [0, []]); check('Éclats des villages : exactement 100 chacun', ecl, 0); check('jamais de valeur impossible', compte, 0);
}
end(); process.exit(process.exitCode);
