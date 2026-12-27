// E6 : chiffres par jour pour l'admin : retour le lendemain, au 7e jour, pubs confirmées, ventes
import { put, get, S, I, user, call, check, end, env, tick, setNow, getNow, DB, P, stats, n } from './banc.mjs';
const adm = 'chiffresAdmin00001', E = { ...env, ADMIN_KEY: 'CLEDETEST1234567890ABCDEFGHIJKL', RL_ADMIN: { limit: async () => ({ success: true }) } }, AD = { admin: 'CLEDETEST1234567890ABCDEFGHIJKL' }, J = 864e5, pause = () => new Promise(r => setTimeout(r, 15));
setNow('2026-12-10T18:00:00Z'); user(adm, 'Twist'); const u = i => 'chiffresJoueur' + String(i).padStart(4, '0');
for (let i = 0; i < 10; i++) { user(u(i), 'J' + i); put('users/' + u(i), { ...get('users/' + u(i)), created: I(getNow() + i * 1000) }); }
const vient = async (...l) => { for (const i of l) { const r = await call(u(i), { type: 'modme' }, E); if (!r.ok) check('modme ' + i, r, 'ok'); await pause(); } };
await vient(0, 1, 2); setNow('2026-12-11T08:00:00Z'); await vient(0, 1, 2, 3); await vient(0, 1, 2, 3); setNow('2026-12-11T21:30:00Z'); await vient(0); put('iap/a3', { uid: S(u(2)), p: S('cadeau_preinscription'), at: { timestampValue: new Date(getNow()).toISOString() } });
for (let i = 0; i < 5; i++) put('adtx/u_pub' + i, { u: S(u(0)), t: I(getNow() + i) }); put('iap/a1', { uid: S(u(0)), p: S('eclats_1'), at: { timestampValue: new Date(getNow()).toISOString() } }); put('iap/a2', { uid: S(u(1)), p: S('eclats_1'), at: { timestampValue: new Date(getNow()).toISOString() } });
setNow('2026-12-12T12:00:00Z'); await vient(4, 5); setNow('2026-12-17T07:00:00Z'); await vient(6, 7);
let r = await call(adm, { type: 'admstats', ...AD }, E); const d = Object.fromEntries((r.days || []).map(x => [x.d, x])); check('14 jours, le plus récent d’abord', [(r.days || []).length, r.days && r.days[0].d], [14, '2026-12-17']);
check('comptes du 10 : 10 créés, 4 revenus le lendemain, 2 au 7e jour', d['2026-12-10'] && [d['2026-12-10'].n, d['2026-12-10'].r1, d['2026-12-10'].r7], [10, 4, 2]); check('le 11 : 5 pubs confirmées, 2 ventes (le cadeau de préinscription n’en est pas une)', d['2026-12-11'] && [d['2026-12-11'].p, d['2026-12-11'].v], [5, 2]); check('jour vide : zéros', d['2026-12-14'] && [d['2026-12-14'].n, d['2026-12-14'].r1, d['2026-12-14'].p, d['2026-12-14'].v], [0, 0, 0, 0]);
check('les anciens chiffres sont toujours là', [r.users, r.newDay !== undefined], [11, true]); const a = stats.reads; await call(u(6), { type: 'modme' }, E); await pause(); check('deuxième passage du jour : pas plus de 3 lectures', stats.reads - a <= 3);
r = await call('sansProfil00000001', { type: 'modme' }, E); await pause(); check('compte sans profil : sans erreur, pas compté', [r.ok, !!get('vq/sansProfil00000001')], [true, false]);
r = await call(u(1), { type: 'admstats', admin: 'x' }, E); check('réservé à l’admin', !!r.ok, false); const t0 = stats.reads; await call(adm, { type: 'admstats', ...AD }, E); check('moins de 45 demandes à la base', stats.reads - t0 < 45, true);
end();
