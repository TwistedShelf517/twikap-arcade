// S1 : les droits d'admin sont liés à la longue clé ET à un seul compte
import { put, get, S, I, A, user, call, check, end, env, stats, tick } from './banc.mjs';
const u1 = 'adminTest0000000001', u2 = 'adminTest0000000002', K1 = 'CLEDETEST1234567890ABCDEFGHIJKL', K2 = 'AUTRECLE9876543210ZYXWVUTSRQPO';
user(u1, 'Twist'); user(u2, 'Voleur'); const RL = { RL_ADMIN: { limit: async () => ({ success: true }) } }, e1 = { ...env, ...RL, ADMIN_KEY: K1 }, e2 = { ...env, ...RL, ADMIN_KEY: K2 };
let r = await call(u2, { type: 'admcheck', admin: 'mauvaise' }, e1); check('mauvaise clé', [r.s, !!r.ok], [403, false]);
r = await call(u1, { type: 'admcheck', admin: K1 }, e1); check('première utilisation : ce compte devient l’admin', r.ok, true); check('compte noté', (get('cfg/admin').u || {}).stringValue, u1);
r = await call(u2, { type: 'admcheck', admin: K1 }, e1); check('la clé volée ne sert à rien sur un autre compte', [r.s, !!r.ok], [403, false]); r = await call(u2, { type: 'admstats', admin: K1 }, e1); check('ni pour les autres commandes', r.s, 403);
r = await call(u1, { type: 'admstats', admin: K1.toLowerCase().replace(/(.{4})/g, '$1 ') }, e1); check('l’admin garde ses droits (espaces et minuscules tolérés)', r.ok, true); r = await call(u1, { type: 'admcheck', admin: K2 }, e1); check('autre clé refusée', r.s, 403);
r = await call(u2, { type: 'admcheck', admin: K2 }, e2); check('nouvelle clé installée : elle se lie au premier compte qui la tape', [r.ok, get('cfg/admin').u.stringValue], [true, u2]); r = await call(u1, { type: 'admcheck', admin: K1 }, e2); check('l’ancienne clé ne marche plus', r.s, 403); r = await call(u1, { type: 'admcheck', admin: K2 }, e2); check('l’ancien compte non plus', r.s, 403);
r = await call(u1, { type: 'admcheck', admin: 'COURTE' }, { ...env, ...RL, ADMIN_KEY: 'COURTE' }); check('clé trop courte : ignorée', r.s, 403); r = await call(null, { type: 'admcheck', admin: K2 }, e2); check('sans connexion', r.s >= 400);
end();
