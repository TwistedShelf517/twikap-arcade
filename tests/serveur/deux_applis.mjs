// Deux applis, un seul compte : Éclats partagés (sauf ceux achetés dans l'autre appli, règle de Google Play), packs vendus dans TwikapMaster, remboursements, rappels
import { put, get, S, I, tick, setNow, user, check, end, env, stats, W, n, call } from './banc.mjs';
import { TM, tmPlus } from '../../app/src/tm-regles.js';
setNow('2026-12-26T14:00:00Z');
const A = 'joueurDeuxA00001', B = 'joueurDeuxB00001', M = { app: 'master' }, wal = 'wallet/' + A, j = x => ('jeton-' + x).padEnd(30, '0'), pf = async cron => { const l = []; await W.default.scheduled({ cron }, env, { waitUntil: p => l.push(p) }); await Promise.all(l); };
user(A, 'Luna'); user(B, 'Max'); put(wal, { e: I(500), tot: I(10500) }); put('tm/' + A, { s: I(40), vl: I(3), c: I(5000) });
const vu = async app => { const r = await call(A, { type: 'wheel', ...app }); return [r.w.e, r.w.lk || 0]; }, coffre = (k, app, nb = 1) => call(A, { type: 'tm', op: 'chest', k, n: nb, ...app });

check('gagnés : les mêmes dans les deux applis', [await vu({}), await vu(M)], [[500, 0], [500, 0]]);
stats.achats[j('ecl')] = { app: 'com.twikap.arcade', p: 'eclats_1200' };
const a1 = await call(A, { type: 'iap', product: 'eclats_1200', token: j('ecl') });
check('achat d’Éclats dans l’Arcade', [a1.got, a1.w.e], [1200, 1700]);
check('… visibles dans l’Arcade, pas dans TwikapMaster (même après avoir beaucoup dépensé avant)', [await vu({}), await vu(M)], [[1700, 0], [500, 1200]]);
const c1 = await coffre('or', M);
check('dépense dans TwikapMaster : prise sur les gagnés, les achetés ne bougent pas', [c1.ok, c1.e, await vu({}), await vu(M)], [true, 440, [1640, 0], [440, 1200]]);
check('TwikapMaster refuse de toucher aux achetés', [(await coffre('magie', M, 3)).error, n(wal, 'e')], ['Pas assez d’Éclats', 1640]);
const p1 = await call(A, { type: 'tm', op: 'buyc', n: 45, ...M }); check('pièces : même règle', p1.error, 'Pas assez d’Éclats');
await coffre('magie', {}, 4); check('dépense dans l’Arcade : les achetés partent en premier', [await vu({}), await vu(M)], [[1040, 0], [440, 600]]);
await coffre('magie', {}, 5); check('… puis les gagnés', [await vu({}), await vu(M)], [[290, 0], [290, 0]]);
const cv = await call(A, { type: 'tm', op: 'conv', n: 1, ...M }); check('Éclats gagnés dans TwikapMaster : partagés', [cv.e, await vu({}), await vu(M)], [300, [300, 0], [300, 0]]);

// packs payés
stats.achats[j('pk')] = { app: 'com.twikap.master', p: 'tm_batisseur' }; const s0 = n('tm/' + A, 's'), c0 = get('tm/' + A).cd.stringValue.split(',').reduce((x, y) => x + +y, 0);
check('pack demandé depuis l’Arcade : introuvable chez Google', (await call(A, { type: 'iap', product: 'tm_batisseur', token: j('pk') })).code, 404);
const k1 = await call(A, { type: 'iap', product: 'tm_batisseur', token: j('pk'), ...M }), cartes = k1.opens.flatMap(o => o.cards), series = (k1.series || []).reduce((x, y) => x + y.spins, 0);
check('pack : tours au-dessus du plafond, 10 coffres magiques, consommé', [k1.ok, k1.got, k1.tours, k1.tm.s, k1.opens.length, cartes.length, stats.consommes.includes(j('pk'))], [true, 0, 1000, s0 + 1000 + series, 10, 40, true]);
check('cartes rangées dans la collection', get('tm/' + A).cd.stringValue.split(',').reduce((x, y) => x + +y, 0), c0 + 40);
const k2 = await call(A, { type: 'iap', product: 'tm_batisseur', token: j('pk'), ...M }); check('même achat renvoyé : rien de plus', [k2.already, n('tm/' + A, 's')], [true, s0 + 1000 + series]);
check('achat d’un autre joueur : refusé', (await call(B, { type: 'iap', product: 'tm_batisseur', token: j('pk'), ...M })).s, 403);
check('les Éclats ne bougent pas', n(wal, 'e'), 300);
tick(2000); const sp = await call(A, { type: 'tm', op: 'spin', bet: 1, ...M }); check('jouer ne fait pas perdre les tours achetés', sp.tm.s >= s0 + 999 + series);
check('règle du plafond', [tmPlus(995, 10), tmPlus(TM.cap + 500, 10), tmPlus(20, 30)], [TM.cap, TM.cap + 500, 50]);
check('produit inconnu', (await call(A, { type: 'iap', product: 'toString', token: j('x'), ...M })).error, 'Produit inconnu');

// remboursements : les deux applis sont relues, et ce qui a été donné est repris
stats.achats[j('ecl2')] = { app: 'com.twikap.arcade', p: 'eclats_500' }; await call(A, { type: 'iap', product: 'eclats_500', token: j('ecl2') }); check('deuxième achat', await vu(M), [300, 500]);
const av = n('tm/' + A, 's'); stats.annulesDe.length = 0; stats.voided = [{ purchaseToken: j('ecl2') }, { purchaseToken: j('pk') }]; tick(3600e3); await pf('41 3 * * *');
check('les deux applis sont relues', stats.annulesDe, ['com.twikap.arcade', 'com.twikap.master']);
check('Éclats repris, rien de bloqué à tort', [await vu({}), await vu(M)], [[300, 0], [300, 0]]);
check('tours du pack repris', n('tm/' + A, 's'), av - 1000);

// rappels : l'Arcade sans TwikapMaster n'en parle pas
stats.fcm.length = 0; const il = new Date(Date.parse('2026-12-26T09:00:00Z')).toISOString(), jt = (t, o = {}) => ({ t: S(t), p: S('android3'), l: S('fr'), z: S('Europe/Paris'), up: { timestampValue: il }, ...o });
put('tokens/' + A, jt('tel-jeux', { a: S('jeux') })); put('tokens/' + B, jt('tel-tm')); await pf('*/5 * * * *');
const ti = t => (stats.fcm.find(m => m.token === t) || { notification: { title: '' } }).notification.title;
check('deux rappels partis', stats.fcm.length, 2); check('Arcade seule : pas un mot sur TwikapMaster', [ti('tel-jeux') !== '', /Twikap ?Master|cartes|village/i.test(ti('tel-jeux'))], [true, false]); check('avec TwikapMaster : comme avant', /TwikapMaster/.test(ti('tel-tm')));
end();
