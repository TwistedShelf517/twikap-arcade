// S13 : un achat remboursé par Google reprend les Éclats, une seule fois
import crypto from 'node:crypto';
import { put, get, S, I, tick, setNow, user, check, end, env, stats, DB, P, W, n } from './banc.mjs';
setNow('2026-12-22T03:41:00Z'); const h = t => crypto.createHash('sha256').update(t).digest('hex').slice(0, 40), nuit = async () => { const l = []; await W.default.scheduled({ cron: '41 3 * * *' }, env, { waitUntil: p => l.push(p) }); await Promise.all(l); };
const A = 'joueurAchatA00001', B = 'joueurAchatB00001', C = 'joueurAchatC00001'; for (const [u, p] of [[A, 'A'], [B, 'B'], [C, 'C']]) user(u, p);
put('wallet/' + A, { e: I(9000), pd: I(8000), tot: I(500) }); put('iap/' + h('jeton-A'), { uid: S(A), p: S('eclats_8000'), n: I(8000) }); put('iap/' + h('jeton-A2'), { uid: S(A), p: S('eclats_500'), n: I(500) });
put('wallet/' + B, { e: I(300), pd: I(1200) }); put('iap/' + h('jeton-B'), { uid: S(B), p: S('eclats_1200'), n: I(1200) }); put('wallet/' + C, { sc: I(2), e: I(10) }); put('iap/' + h('jeton-C'), { uid: S(C), p: S('ecran_ouverture'), n: I(0) });
stats.voided = [{ purchaseToken: 'jeton-A' }, { purchaseToken: 'inconnu' }, { purchaseToken: 'jeton-B' }, { purchaseToken: 'jeton-C' }, {}];
await nuit(); check('achat remboursé : Éclats repris', [n('wallet/' + A, 'e'), n('wallet/' + A, 'pd'), n('wallet/' + A, 'tot')], [1000, 0, 500]); check('déjà dépensés : solde à zéro, jamais négatif', [n('wallet/' + B, 'e'), n('wallet/' + B, 'pd')], [0, 0]); check('option remboursée : retirée', [n('wallet/' + C, 'sc'), n('wallet/' + C, 'e')], [1, 10]); check('achat non remboursé : intact', get('iap/' + h('jeton-A2')).vd === undefined);
check('noté dans le journal admin', [...DB.keys()].filter(k => k.startsWith(P + 'admlog/')).length, 3); put('wallet/' + A, { e: I(5000), pd: I(0) }); tick(864e5); await nuit(); check('la nuit suivante : rien de plus', n('wallet/' + A, 'e'), 5000);
stats.voided = 403; await nuit(); check('Google refuse : pas de plantage', n('wallet/' + A, 'e'), 5000); end();
