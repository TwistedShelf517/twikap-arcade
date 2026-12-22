// S14 : un nouveau compte confirme son e-mail avant d'envoyer une notification à quelqu'un
import { put, get, S, I, A, user, call, check, end, env, stats, tick, setNow } from './banc.mjs';
setNow('2027-01-15T10:00:00Z'); const v = 'vieuxCompte00000001', n = 'nouveauCompte000001', x = 'ami0000000000000001', y = 'inconnu000000000001';
put('users/' + v, { pseudo: S('Vieux'), code: S('VIEUX1'), out: A([x]), created: I(Date.parse('2026-10-01')), sc: { mapValue: {} } }); put('users/' + n, { pseudo: S('Nouveau'), code: S('NOUV01'), out: A([x, y]), created: I(Date.parse('2027-01-14')), sc: { mapValue: {} } });
put('users/' + x, { pseudo: S('Ami'), code: S('AMI001'), out: A([v, n]), created: I(1), sc: { mapValue: {} } }); user(y, 'Inconnu'); for (const u of [x, y, n]) put('tokens/' + u, { t: S('jeton' + u), p: S('android3') });
let r = await call(v, { type: 'msg', to: x, text: 'Salut' }, env, false); check('ancien compte : dispensé', [!r.error, stats.fcm.length], [true, 1]);
for (const [type, plus] of [['msg', { text: 'Salut' }], ['friend', { to: y }], ['race', { code: 'ABCD' }], ['duel', { k: 'new', id: 'd1' }], ['beat', { game: 'Snake' }]]) { tick(6000); r = await call(n, { type, to: x, ...plus }, env, false); check(type + ' : e-mail pas confirmé', [r.s, r.error, stats.fcm.length], [403, 'Confirme ton e-mail pour écrire aux autres joueurs.', 1]); }
r = await call(n, { type: 'replykey' }, env, false); check('pas de clé de réponse', [r.s, !!r.key], [403, false]); tick(6000); r = await call(n, { type: 'test', to: n }, env, false); check('notification d’essai sur son téléphone : toujours possible', !r.error); const n0 = stats.fcm.length;
tick(6000); r = await call(n, { type: 'msg', to: x, text: 'Salut' }, env, true); check('e-mail confirmé : ça part', [!r.error, stats.fcm.length - n0], [true, 1]); r = await call(n, { type: 'replykey' }, env, true); check('et la clé de réponse arrive', !!r.key); r = await call(v, { type: 'replykey' }, env, false); check('ancien compte : clé de réponse', !!r.key);
for (const t of ['lb', 'prof', 'wheel', 'modme']) { r = await call(n, { type: t, u: [x], g: 'snake' }, env, false); check(t + ' : jouer reste possible', r.s, 200); }
end();
