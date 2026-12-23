// Rappel toutes les 5 h sur Android, +5 Éclats quand on touche la notif (worker/rappel.js)
import { put, get, S, I, user, call, check, end, env, tick, setNow, getNow, DB, P, stats, n, W, B } from './banc.mjs';
const H = 3600e3, J = i => 'rappelJoueur' + String(i).padStart(6, '0'), ts = x => ({ timestampValue: new Date(x).toISOString() }), up = u => Date.parse(get('tokens/' + u).up.timestampValue);
const tel = (u, o = {}) => { user(u, 'J' + u.slice(-2)); put('tokens/' + u, { t: S(o.t || 'jeton-' + u), p: S(o.p || 'android3'), l: S(o.l || 'fr'), up: ts(getNow() - (o.il ?? 6) * H), ...(o.z === '' ? {} : { z: S(o.z || 'Europe/Paris') }) }); };
let vus = {}, demandes = 0; const E = { ...env, PRESENCE: { idFromName: x => x, get: () => ({ fetch: async (u, o) => { demandes++; const ids = JSON.parse(o.body); return new Response(JSON.stringify(Object.fromEntries(ids.map(i => [i, vus[i] || 0])))); } }) } };
const CRON = '*/5 * * * *', passe = async (e = E) => { const l = []; stats.fcm.length = 0; await W.default.scheduled({ cron: CRON }, e, { waitUntil: p => l.push(p) }); await Promise.all(l); return stats.fcm.map(m => m.token.slice(-2)).sort(); };
const toml = (await import('node:fs')).readFileSync(new URL('../../worker/wrangler.toml', import.meta.url), 'utf8'); check('le passage est programmé chez Cloudflare', toml.includes('"' + CRON + '"')); check('5 programmations au plus (offre gratuite)', toml.match(/crons = \[(.*)\]/)[1].split(',').length <= 5);

// qui reçoit un rappel
setNow('2026-12-23T14:00:00Z'); // 15 h à Paris
tel(J(1)); tel(J(2), { il: 4.9 }); tel(J(3), { p: 'web' }); tel(J(4), { il: 24 * 20, z: '', l: 'en' }); tel(J(5), { p: 'legacy3', z: '' });
check('Android, 5 h sans ouvrir l’appli : oui ; moins de 5 h ou web/iPhone : non', await passe(), ['01', '04', '05']);
const m = Object.fromEntries(stats.fcm.map(x => [x.token.slice(-2), x])), k1 = m['01'].data.k;
check('contenu : type, clé, son propre réglage de notif, remplace la précédente', [m['01'].data.type, /^\d{13}\.[\w-]{43}$/.test(k1), m['01'].android.notification.channel_id, m['01'].android.notification.tag], ['rappel', true, 'rappels', 'rappel']);
check('appli à jour : les Éclats sont annoncés', [/TwikapMaster/.test(m['01'].notification.title), m['01'].notification.body.includes('+5')], [true, true]);
check('vieille version (elle ne sait pas donner les Éclats) : rien de promis, ancien réglage de notif, dans sa langue', [m['04'].notification.body.includes('5'), m['04'].android.notification.channel_id, /TwikapMaster/.test(m['04'].notification.title), m['04'].notification.body !== m['01'].notification.body], [false, 'social3', true, true]);
check('jamais deux fois de suite', await passe(), []); tick(4.9 * H); check('4 h 54 après : seulement celui dont les 5 h viennent de finir', await passe(), ['02']); tick(.1 * H); check('5 h après : à nouveau les autres', await passe(), ['01', '04', '05']);

// la nuit (22 h à 9 h chez le joueur) : reporté à 9 h
setNow('2026-12-24T21:30:00Z'); for (const i of [1, 2, 3, 4, 5]) DB.delete(P + 'tokens/' + J(i)); tel(J(6)); tel(J(7), { z: 'America/New_York' }); tel(J(8), { z: 'N/importe/quoi' });
check('22 h 30 à Paris : silence ; 16 h 30 à New York : oui', await passe(), ['07']); setNow('2026-12-25T07:59:00Z'); check('8 h 59 : toujours rien', (await passe()).includes('06'), false); setNow('2026-12-25T08:00:00Z'); check('9 h : il arrive (fuseau inconnu : heure de Paris)', await passe(), ['06', '08']);
setNow('2026-12-25T20:58:00Z'); tel(J(9)); await passe(); check('tard le soir : la notif s’efface à 22 h si le téléphone est éteint', stats.fcm.find(x => x.token.endsWith('09')).android.ttl, '600s');

// appli restée ouverte, statut en ligne
setNow('2026-12-26T14:00:00Z'); for (const i of [6, 7, 8, 9]) DB.delete(P + 'tokens/' + J(i)); tel(J(10)); tel(J(11)); vus = { [J(10)]: getNow(), [J(11)]: getNow() - 2 * H };
check('en ligne ou vu il y a 2 h : pas dérangé', await passe(), []); check('les 5 h repartent de son dernier passage', up(J(11)), getNow() - 2 * H); vus = {}; tick(3 * H); check('3 h plus tard : le deuxième seulement', await passe(), ['11']);
check('statut en ligne en panne : le rappel part quand même', await (async () => { tel(J(12)); return passe({ ...env, PRESENCE: { idFromName: x => x, get: () => ({ fetch: async () => { throw new Error('panne'); } }) } }); })(), ['12']);

// deux comptes sur le même téléphone : seulement celui qui sert vraiment
setNow('2026-12-27T14:00:00Z'); for (const i of [10, 11, 12]) DB.delete(P + 'tokens/' + J(i)); tel(J(13), { t: 'telephone-commun', il: 50 }); tel(J(14), { t: 'telephone-commun', il: 7 });
check('un seul rappel par téléphone', (await passe()).length, 1); const vu = stats.fcm[0].data.k; check('pour le dernier compte ouvert', (await call(J(14), { type: 'rappel', k: vu }, E)).win, 5);
for (let i = 0; i < 3; i++) { tick(5 * H); if (i === 1) setNow('2026-12-28T10:00:00Z'); const l = await passe(); if (l.length > 1) check('toujours un seul au tour ' + i, l.length, 1); } check('l’ancien compte est laissé tranquille', up(J(13)) > getNow() + 20 * 24 * H);

// la récompense
setNow('2026-12-29T14:00:00Z'); DB.delete(P + 'tokens/' + J(13)); DB.delete(P + 'tokens/' + J(14)); tel(J(20)); put('wallet/' + J(20), { e: I(100), tot: I(400) }); await passe(); const k = stats.fcm[0].data.k;
let r = await call(J(20), { type: 'rappel', k }, E); check('notif touchée : +5 Éclats', [r.ok, r.win, r.w.e, n('wallet/' + J(20), 'e'), n('wallet/' + J(20), 'tot')], [true, 5, 105, 105, 405]);
r = await call(J(20), { type: 'rappel', k }, E); check('touchée deux fois : une seule fois payée', [r.ok, r.win, n('wallet/' + J(20), 'e')], [true, undefined, 105]);
r = await call(J(21), { type: 'rappel', k }, E); check('la notif d’un autre : refusée', [!!r.ok, r.s, n('wallet/' + J(21), 'e')], [false, 400, 0]);
for (const f of ['', 'x', String(getNow()) + '.' + 'A'.repeat(43), k.replace(/^\d{13}/, String(getNow() + 1)), { a: 1 }]) { r = await call(J(20), { type: 'rappel', k: f }, E); check('fausse clé refusée', [!!r.ok, r.s, n('wallet/' + J(20), 'e')], [false, 400, 105]); }
tick(5 * H); await passe(); const k2 = stats.fcm[0].data.k; r = await call(J(20), { type: 'rappel', k: k2 }, E); check('le rappel suivant : +5 de plus', [r.win, r.w.e], [5, 110]); r = await call(J(20), { type: 'rappel', k }, E); check('l’ancien ne paie plus', [r.win, n('wallet/' + J(20), 'e')], [undefined, 110]);
r = await call(J(20), { type: 'delwallet' }, E); r = await call(J(20), { type: 'rappel', k: k2 }, E); check('portefeuille effacé : pas de deuxième paiement', [r.ok, r.win, n('wallet/' + J(20), 'e')], [true, undefined, 0]);

// tricher en reculant l'heure de sa fiche (elle est écrite par l'appli) : plus de notifs, mais pas plus d'Éclats
setNow('2027-01-02T09:00:00Z'); DB.delete(P + 'tokens/' + J(20)); let total = 0; for (let i = 0; i < 72; i++) { tel(J(22), { il: 30 }); await passe(); if (stats.fcm.length) total += (await call(J(22), { type: 'rappel', k: stats.fcm[0].data.k }, E)).win || 0; tick(10 * 60e3); } check('12 h de triche : payé toutes les 5 h au plus', total, 15); DB.delete(P + 'tokens/' + J(22));

// appli désinstallée, fiche modifiée au même moment, beaucoup de joueurs
setNow('2026-12-30T14:00:00Z'); DB.delete(P + 'tokens/' + J(20)); tel(J(30)); tel(J(31)); stats.morts.add('jeton-' + J(30)); check('appli désinstallée : les autres reçoivent', await passe(), ['31']); check('et sa fiche est rangée', [!!get('tokens/' + J(30)), !!get('tokens/' + J(31))], [false, true]); DB.delete(P + 'tokens/' + J(31));
tel(J(32)); const vrai = globalThis.fetch; let coupe = 1; globalThis.fetch = async (u, o) => { if (coupe && String(u).endsWith(':commit')) { coupe = 0; tel(J(32), { il: 0 }); } return vrai(u, o); }; check('appli ouverte pile à ce moment : rien ne part', await passe(), []); globalThis.fetch = vrai; check('et sa fiche n’est pas abîmée', up(J(32)), getNow()); DB.delete(P + 'tokens/' + J(32));
for (let i = 100; i < 160; i++) tel(J(i)); const recu = []; let appels = 0; globalThis.fetch = (u, o) => { appels++; return vrai(u, o); }; for (let i = 0; i < 4; i++) { appels = 0; recu.push(...(await passe(), stats.fcm.map(x => x.token))); check('moins de 50 demandes par passage (offre gratuite)', appels < 50); tick(5 * 60e3); } globalThis.fetch = vrai; check('60 joueurs : chacun une fois', [recu.length, new Set(recu).size], [60, 60]);

// chiffres pour l'admin, et ménage de nuit toujours à sa place
const jour = '2026-12-30'; check('envoyés et touchés comptés par jour', [n('stat/' + jour, 'rs') >= 61, n('stat/2026-12-29', 'rs'), n('stat/2026-12-29', 'rc')], [true, 2, 2]);
stats.fcm.length = 0; put('daily/20261101', { x: S('vieux') }); DB.get(P + 'daily/20261101').createTime = '2026-11-01T00:00:00Z'; const l = []; stats.voided = []; await W.default.scheduled({ cron: '41 3 * * *' }, E, { waitUntil: p => l.push(p) }); await Promise.all(l); check('le ménage de nuit marche encore et n’envoie rien', [!!get('daily/20261101'), stats.fcm.length], [false, 0]);
// essai du 23/12/2026 à 18 h 30 pour le compte admin seulement (à retirer avec essai() dans worker/rappel.js)
{ for (const x of [...DB.keys()]) if (x.startsWith(P + 'tokens/')) DB.delete(x);
  setNow('2026-12-23T17:25:00Z'); const L = J(90); tel(L, { il: 0 }); tel(J(91), { il: 0 }); put('cfg/admin', { u: S(L), e: S('x') }); vus = { [L]: getNow() };
  check('essai : rien à 18 h 25', await passe(), []); setNow('2026-12-23T17:30:20Z'); const e0 = n('wallet/' + L, 'e'), rs = n('stat/2026-12-23', 'rs');
  check('essai : à 18 h 30, lui seul, même s’il vient de jouer', await passe(), ['90']); const x = stats.fcm[0], k = x && x.data.k; check('essai : les Éclats sont annoncés, compté dans les chiffres', [x.notification.body.includes('+5'), x.android.notification.channel_id, n('stat/2026-12-23', 'rs') - rs], [true, 'rappels', 1]);
  let r = await call(L, { type: 'rappel', k }, E); check('essai : touché, +5 Éclats', [r.ok, r.win, n('wallet/' + L, 'e') - e0], [true, 5, 5]); r = await call(L, { type: 'rappel', k }, E); check('essai : une seule fois', [r.win, n('wallet/' + L, 'e') - e0], [undefined, 5]);
  setNow('2026-12-23T17:35:20Z'); check('essai : pas de deuxième envoi à 18 h 35', await passe(), []); DB.delete(P + 'cfg/rappel'); setNow('2026-12-23T17:46:00Z'); check('essai : plus rien après 18 h 45', await passe(), []);
  setNow('2026-12-24T17:30:20Z'); tel(L, { il: 0 }); tel(J(91), { il: 0 }); check('essai : rien le lendemain à la même heure', await passe(), []); vus = {}; }
end();
