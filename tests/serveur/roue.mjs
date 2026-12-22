// Roue hors ligne : ce que le serveur doit garantir (vrai code du serveur, fausse base en mémoire)
import { readFileSync } from 'node:fs';
import { put, get, S, I, B, tick, setNow, getNow, call, n, user, check, end } from './banc.mjs';
const SHOP = JSON.parse(readFileSync(new URL('../../app/src/shop.json', import.meta.url), 'utf8')), FREE = SHOP.wheel.free;
let k = 0; const joueur = () => { const id = 'joueur' + String(++k).padStart(10, '0'); user(id, 'J' + k); return id; };
const f = (id, x) => (get('wallet/' + id) || {})[x];
const somme = (d, a, b) => [...d].slice(a, b).reduce((s, c) => s + FREE[+c], 0);

// 1. tours préparés d'avance
setNow('2026-12-22T09:00:00Z'); // 10 h à Paris : période « a »
{
  const id = joueur(), r = await call(id, { type: 'wheel' }), of = r.of || [];
  check('14 demi-journées préparées', of.length, 14);
  check('la première est celle en cours', (of[0] || [])[0], '2026-12-22a');
  check('la première finit quand les tours reviennent', Math.abs((of[0] || [])[1] - r.w.next) < 1500);
  check('elles se suivent', of.slice(0, 5).map(x => x[0]), ['2026-12-22a', '2026-12-22b', '2026-12-23a', '2026-12-23b', '2026-12-24a']);
  check('fins toutes les 12 h', of.slice(1).every((x, i) => Math.round((x[1] - of[i][1]) / 3600e3) === 12));
  check('10 résultats de 0 à 4 par période', of.length > 0 && of.every(x => /^[0-4]{10}$/.test(x[2])));
  const r2 = await call(id, { type: 'wheel' }); check('toujours les mêmes résultats', r2.of, r.of);
  const autre = await call(joueur(), { type: 'wheel' }); check('différents pour un autre joueur', JSON.stringify(autre.of) !== JSON.stringify(r.of));
}
// 2. trois tours joués sans réseau, puis retour du réseau
{
  const id = joueur(); put('wallet/' + id, { e: I(1000), tot: I(5000), wt: I(40), ns: I(7), dk: S('2026-12-22'), da: I(4), sd: B(false), cr: I(1), gk: S('2026-12-22'), gs: I(2) });
  const of = (await call(id, { type: 'wheel' })).of || [], d = (of[0] || [])[2] || '', gain = somme(d, 0, 3);
  const r = await call(id, { type: 'spinoff', o: [['2026-12-22a', 3]] });
  check('accepté', [r.ok, r.n, r.win], [true, 3, gain]);
  check('Éclats ajoutés une fois', [n('wallet/' + id, 'e'), n('wallet/' + id, 'tot'), n('wallet/' + id, 'wt')], [1000 + gain, 5000 + gain, 40 + gain]);
  check('tours comptés', [f(id, 'hk').stringValue, n('wallet/' + id, 'hn'), n('wallet/' + id, 'ns'), r.w.left], ['2026-12-22a', 3, 10, 2]);
  check('compteurs de pubs intacts', [f(id, 'dk'), f(id, 'da'), f(id, 'sd'), f(id, 'cr'), f(id, 'gs')], [S('2026-12-22'), I(4), B(false), I(1), I(2)]);
  const r2 = await call(id, { type: 'spinoff', o: [['2026-12-22a', 3]] });
  check('renvoyé une 2e fois : rien de plus', [r2.ok, r2.n, r2.win, n('wallet/' + id, 'e'), n('wallet/' + id, 'ns')], [true, 0, 0, 1000 + gain, 10]);
  const r3 = await call(id, { type: 'spinoff', o: [['2026-12-22a', 99]] });
  check('jamais plus de 5 tours par période', [r3.n, r3.win, r3.w.left], [2, somme(d, 3, 5), 0]);
}
// 3. mélange avec des tours en ligne et la recharge
{
  const id = joueur(); await call(id, { type: 'spin', mode: 'free' }); tick(3000); await call(id, { type: 'spin', mode: 'free' }); tick(3000);
  const e = n('wallet/' + id, 'e'), d = ((await call(id, { type: 'wheel' })).of || [[]])[0][2] || '';
  const r = await call(id, { type: 'spinoff', o: [['2026-12-22a', 4]] });
  check('2 tours en ligne puis 2 hors ligne : résultats 3 et 4', [r.n, r.win, n('wallet/' + id, 'e') - e, r.w.left], [2, somme(d, 2, 4), somme(d, 2, 4), 1]);
  const id2 = joueur(); put('wallet/' + id2, { hk: S('2026-12-22a'), hn: I(1), rk: S('2026-12-22a'), rt: I(1) });
  const d2 = ((await call(id2, { type: 'wheel' })).of || [[]])[0][2] || '';
  const r2 = await call(id2, { type: 'spinoff', o: [['2026-12-22a', 8]] });
  check('après une recharge : résultats 7 et 8', [r2.n, r2.win, r2.w.left], [2, somme(d2, 6, 8), 2]);
  const r3 = await call(id2, { type: 'spinoff', o: [['2026-12-22a', 50]] }); check('recharge comprise : 10 au plus', [r3.n, r3.w.left], [2, 0]);
}
// 4. plusieurs périodes sans réseau, dates refusées
{
  const id = joueur(), of = (await call(id, { type: 'wheel' })).of || [], g = (i, x) => somme((of[i] || [])[2] || '', 0, x);
  setNow('2026-12-23T15:00:00Z'); // période « b » du 23
  const r = await call(id, { type: 'spinoff', o: [['2026-12-23b', 2], ['2026-12-22a', 5], ['2026-12-22b', 1], ['2026-12-23a', 5]] });
  check('4 périodes d’un coup, dans l’ordre', [r.n, r.win, f(id, 'hk'), n('wallet/' + id, 'hn'), r.w && r.w.left], [13, g(0, 5) + g(1, 1) + g(2, 5) + g(3, 2), S('2026-12-23b'), 2, 3]);
  const e = n('wallet/' + id, 'e');
  const r2 = await call(id, { type: 'spinoff', o: [['2026-12-24a', 5], ['2026-12-31b', 5]] }); check('période future refusée', [r2.ok, r2.n, n('wallet/' + id, 'e')], [true, 0, e]);
  const r3 = await call(id, { type: 'spinoff', o: [['2026-12-22b', 5], ['2026-12-23a', 5]] }); check('période passée avant le dernier tour : rien', [r3.n, n('wallet/' + id, 'e')], [0, e]);
  const id2 = joueur(); const r4 = await call(id2, { type: 'spinoff', o: [['2026-12-10a', 5]] }); check('plus de 7 jours : refusé', [r4.ok, r4.n], [true, 0]);
  const r5 = await call(id2, { type: 'spinoff', o: [['2026-12-17a', 5]] }); check('6 jours et demi : accepté', [r5.ok, r5.n], [true, 5]);
  for (const o of [undefined, null, 'x', [], [[]], [['2026-12-23b']], [['2026-12-23b', 'abc']], [['2026-12-23b', -4]], [['../../x', 5]], [{ a: 1 }], Array(500).fill(['2026-12-23b', 1])]) {
    const id3 = joueur(), r6 = await call(id3, { type: 'spinoff', o }); check('demande bizarre ' + JSON.stringify(o || String(o)).slice(0, 30), [r6.ok, r6.n <= 1], [true, true]);
  }
}
// 5. dix envois en même temps : crédités une seule fois
{
  const id = joueur(), d = ((await call(id, { type: 'wheel' })).of || [[]])[0][2] || '';
  const r = await Promise.all(Array.from({ length: 10 }, () => call(id, { type: 'spinoff', o: [['2026-12-23b', 5]] })));
  check('10 envois en même temps', [r.reduce((a, x) => a + (x.n || 0), 0), n('wallet/' + id, 'e'), n('wallet/' + id, 'hn')], [5, somme(d, 0, 5), 5]);
}
// 6. chances identiques à la roue en ligne (40 / 30 / 18 / 10 / 2 %)
{
  const c = [0, 0, 0, 0, 0]; let tot = 0;
  for (let i = 0; i < 300; i++) for (const x of ((await call(joueur(), { type: 'wheel' })).of || [])) for (const y of x[2]) { c[+y]++; tot++; }
  const pc = c.map(x => x / tot * 100), od = SHOP.wheel.odds;
  check('répartition proche des chances affichées ' + pc.map(x => x.toFixed(1)).join(' / '), tot > 0 && pc.every((x, i) => Math.abs(x - od[i]) < 1));
}
// 7. le reste de la roue ne change pas
{
  setNow('2026-12-24T09:00:00Z'); const id = joueur(); put('wallet/' + id, { cr: I(1) });
  const r = await call(id, { type: 'spin', mode: 'ad', p: 'u' }); check('tour avec pub confirmée : gains pleins', [r.ok, r.mode, SHOP.wheel.ad.includes(r.win), r.w.ads, n('wallet/' + id, 'cr')], [true, 'ad', true, 1, 0]);
  tick(3000); const r2 = await call(id, { type: 'spin', mode: 'ad', p: 'u' }); check('pub pas encore confirmée : on attend', [r2.ok, r2.wait], [false, 1]);
}
end();
