// Cadeau de préinscription : offert par Google Play à l'installation (rien à payer, pas de numéro de commande)
import SHOP from '../../app/src/shop.json' with { type: 'json' };
import { put, get, S, I, setNow, call, user, check, end, env, stats, n } from './banc.mjs';
setNow('2027-01-20T10:00:00Z'); const A = 'joueurPreA0000001', B = 'joueurPreB0000001', j = x => ('jeton-' + x).padEnd(30, 'x'), app = 'com.twikap.arcade';
user(A, 'Luna'); user(B, 'Max'); put('wallet/' + A, { e: I(150) });
const id = 'cadeau_preinscription', don = SHOP.pre && SHOP.pre.e; check('montant écrit dans shop.json', don > 0);
check('pas en vente avec les packs', SHOP.iap.some(p => p.id === id), false);
stats.achats[j('a')] = { app, p: id, cadeau: 1 }; const recu = u => call(u, { type: 'iap', product: id, token: j('a') });
let r = await recu(A); check('cadeau ajouté au solde, puis consommé chez Google', [r.ok, r.got, r.consumed, n('wallet/' + A, 'e')], [true, don, true, 150 + don]);
r = await recu(A); check('renvoyé : une seule fois', [r.ok, r.already, r.got, n('wallet/' + A, 'e')], [true, true, 0, 150 + don]);
check('pas pour un autre compte', [(await recu(B)).s, get('wallet/' + B) === undefined], [403, true]);
check('aucun point au classement des donateurs', get('don/' + A) === undefined);
check('jeton inconnu de Google : refusé', (await call(B, { type: 'iap', product: id, token: j('faux') })).s, 502);
end();
