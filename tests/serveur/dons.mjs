// Classement des donateurs (achats vérifiés, remboursements, choix d'apparaître) et pays du joueur dans les classements
import crypto from 'node:crypto';
import { put, get, S, I, tick, setNow, getNow, call, user, check, end, env, stats, DB, P, W, n } from './banc.mjs';
setNow('2026-12-24T10:00:00Z'); const A = 'joueurDonA0000001', B = 'joueurDonB0000001', C = 'joueurDonC0000001', j = x => ('jeton-' + x).padEnd(30, 'x'), app = 'com.twikap.arcade';
user(A, 'Luna'); user(B, 'Max'); user(C, 'Zoé'); for (const [u, v] of [[A, 300], [B, 200], [C, 100]]) DB.get(P + 'users/' + u).fields.sc = { mapValue: { fields: { snake: I(v) } } };
const achete = async (u, p, k, x = {}) => { stats.achats[j(k)] = { app, p, ...x }; return call(u, { type: 'iap', product: p, token: j(k) }); }, don = (u, v) => call(u, { type: 'don', ...(v === undefined ? {} : { v }) });
const nuit = async () => { const l = []; await W.default.scheduled({ cron: '41 3 * * *' }, env, { waitUntil: p => l.push(p) }); await Promise.all(l); };
// dons et achats
let r = await achete(A, 'don_5', 'a1'); check('don de 5 € accepté, rien crédité', [r.ok, r.don, r.got, r.consumed, get('wallet/' + A) === undefined], [true, true, 0, true, true]); check('500 points', n('don/' + A, 'p'), 500);
r = await achete(A, 'don_5', 'a1'); check('même achat renvoyé : compté une fois', [r.already, n('don/' + A, 'p')], [true, 500]);
await achete(A, 'don_01', 'a2', { q: 3 }); check('3 dons d’un coup', n('don/' + A, 'p'), 800);
await achete(B, 'eclats_1200', 'b1'); check('Éclats achetés : crédités et comptés', [n('wallet/' + B, 'e'), n('don/' + B, 'p')], [1200, 199]);
await achete(C, 'don_10', 'c1', { essai: 1 }); check('achat d’essai : pas de points', get('don/' + C) === undefined);
{ for (const [p, k] of [['tm_coffres', 'm1'], ['don_01', 'm2']]) { stats.achats[j(k)] = { app: 'com.twikap.master', p }; await call(B, { type: 'iap', app: 'master', product: p, token: j(k) }); } check('achats dans TwikapMaster : même classement', n('don/' + B, 'p'), 498); DB.get(P + 'don/' + B).fields.p = I(199); }
const D = 'joueurDonD0000001'; user(D, 'Noé'); for (const [p, v] of [['don_50', 5000], ['don_100', 15000]]) { const x = await achete(D, p, 'd' + p); check(p + ' : points, rien crédité', [x.ok, x.don, x.got, n('don/' + D, 'p')], [true, true, 0, v]); }
check('produit inconnu refusé', (await call(A, { type: 'iap', product: 'constructor', token: j('z') })).s, 400);
// apparaître ou pas
r = await don(A); check('personne n’apparaît sans l’avoir choisi', [r.l, r.p, r.on], [[], 800, false]); r = await don(A, 1); check('accepté', [r.on, r.p, r.l], [true, 800, []]);
r = await don(B); check('les autres voient son pseudo et ses points', r.l.map(x => [x.p, x.v]), [['Luna', 800]]); await don(B, 1); r = await don(C); check('ordre', r.l.map(x => x.p), ['Luna', 'Max']);
await don(A, 0); check('retiré du classement', (await don(C)).l.map(x => x.p), ['Max']); await don(A, 1);
// remboursement
stats.voided = [{ purchaseToken: j('a1'), voidedTimeMillis: String(getNow()) }]; await nuit(); check('don remboursé : points repris', n('don/' + A, 'p'), 300); await nuit(); check('une seule fois', n('don/' + A, 'p'), 300);
// abonnement : chaque période payée compte
const abo = (k, x) => { stats.abos[j(k)] = x; return call(C, { type: 'iapsub', product: 'sans_pub', token: j(k) }); }, mois = 30 * 864e5, t0 = getNow();
await abo('s1', { plan: 'mensuel', fin: t0 + mois }); await abo('s1', { plan: 'mensuel', fin: t0 + mois }); check('abonnement : une fois par période', n('don/' + C, 'p'), 99);
await abo('s1', { plan: 'mensuel', fin: t0 + mois + 3 * 864e5, etat: 'IN_GRACE_PERIOD' }); check('délai de paiement : rien', n('don/' + C, 'p'), 99); tick(mois + 36e5); await abo('s1', { plan: 'mensuel', fin: t0 + 2 * mois }); check('renouvelé : compté', n('don/' + C, 'p'), 198);
await abo('s2', { plan: 'annuel', fin: t0 + 400 * 864e5, essai: 1 }); check('abonnement d’essai : rien', n('don/' + C, 'p'), 198);
stats.voided = [{ purchaseToken: j('s1'), voidedTimeMillis: String(getNow()) }]; await nuit(); await nuit(); check('abonnement remboursé : points repris une fois', n('don/' + C, 'p'), 0);
// pays : donné par Cloudflare, jamais par l'appli
check('avant : pas de pays', (await call(A, { type: 'wheel' })).w.cc, ''); stats.pays = 'FR'; r = await call(A, { type: 'wheel', pays: 'US' }); check('pays de la connexion, pas celui envoyé', [r.w.cc, r.w.ch], ['FR', false]);
stats.pays = 'BE'; await call(B, { type: 'wheel' }); stats.pays = 'T1'; check('réseau Tor : ignoré', (await call(C, { type: 'wheel' })).w.cc, ''); stats.pays = 'XX'; check('inconnu : ignoré', (await call(C, { type: 'wheel' })).w.cc, '');
const vu = async () => (await call(C, { type: 'lb', g: 'snake' })).l.map(x => (x.c || {}).cc || ''); check('classement d’un jeu : pays de chacun', await vu(), ['FR', 'BE', '']); check('général aussi', (await call(C, { type: 'lb', g: 'all' })).l.map(x => (x.c || {}).cc || ''), ['FR', 'BE', '']);
tick(3e5); check('donateurs aussi', (await don(C)).l.map(x => [x.p, x.c.cc]), [['Luna', 'FR'], ['Max', 'BE']]);
stats.pays = 'FR'; r = await call(A, { type: 'pays', v: 0 }); check('caché', [r.w.cc, r.w.ch], ['', true]); check('retiré tout de suite des classements', [await vu(), (await call(C, { type: 'lb', g: 'all' })).l.map(x => (x.c || {}).cc || ''), (await don(C)).l.map(x => x.c.cc || '')], [['', 'BE', ''], ['', 'BE', ''], ['', 'BE']]);
check('ne revient pas tout seul', (await call(A, { type: 'wheel' })).w.cc, ''); r = await call(A, { type: 'pays', v: 1 }); check('montré à nouveau', [r.w.cc, r.w.ch, await vu()], ['FR', false, ['FR', 'BE', '']]);
await call(A, { type: 'pays', v: 0 }); await call(A, { type: 'delwallet' }); check('objets effacés : le pays reste caché', (await call(A, { type: 'wheel' })).w.ch, true); await call(A, { type: 'pays', v: 1 });
put('tm/' + A, { vl: I(4) }); put('tm/' + B, { vl: I(2) }); check('villages : pays de chacun', (await call(C, { type: 'tm', op: 'top' })).top.map(x => [x.p, x.lv, x.cc]), [['Luna', 4, 'FR'], ['Max', 2, 'BE']]);
await call(A, { type: 'delacct' }); check('compte supprimé : ses points aussi', get('don/' + A) === undefined); end();
