// S11 : fiches d'appel effacées, relais réseau donné par le serveur
import { put, get, S, I, A, B, tick, setNow, getNow, call, user, check, end, env, stats, DB, P, W, n } from './banc.mjs';
const J = 864e5; setNow('2026-12-22T09:00:00Z'); const a = 'joueurAppelA00001', b = 'joueurAppelB00001', x = 'joueurAppelX00001'; user(a, 'A', [b]); user(b, 'B', [a]); user(x, 'X');
const appel = (id, state) => { put('calls/' + id, { from: S(a), to: S(b), state: S(state), offer: S('adresse') }); for (let i = 0; i < 5; i++) put('calls/' + id + '/cands/c' + i, { from: S(i % 2 ? a : b), c: S('adresse réseau') }); };
const reste = id => [...DB.keys()].filter(k => k.startsWith(P + 'calls/' + id)).length;
appel('fini', 'ended'); let r = await call(x, { type: 'calldel', id: 'fini' }); check('un inconnu ne peut pas effacer', [!!r.ok, reste('fini')], [false, 6]);
r = await call(a, { type: 'calldel', id: 'fini' }); check('fin d’appel : fiche et adresses effacées', [r.ok, reste('fini')], [true, 0]); r = await call(b, { type: 'calldel', id: 'fini' }); check('deuxième demande : sans erreur', r.ok, true);
appel('encours', 'active'); r = await call(a, { type: 'calldel', id: 'encours' }); check('appel en cours : gardé', [!!r.ok, reste('encours')], [false, 6]); for (const id of ['../users/' + a, '', 'a/b', { a: 1 }]) { r = await call(a, { type: 'calldel', id }); check('identifiant bizarre refusé', !!r.ok, false); } check('profils intacts', !!get('users/' + a));
// ménage quotidien : tout ce qui a plus d'un jour
for (let i = 0; i < 130; i++) appel('vieux' + i, ['ended', 'missed', 'active', 'ringing'][i % 4]); tick(2 * J); appel('recent', 'active');
const taches = []; await W.default.scheduled({ cron: '41 3 * * *' }, env, { waitUntil: p => taches.push(p) }); await Promise.all(taches); check('ménage : vieilles fiches effacées, l’appel en cours gardé', [[...DB.keys()].filter(k => k.startsWith(P + 'calls/vieux')).length, reste('encours'), reste('recent')], [0, 0, 6]);
// relais
r = await call(a, { type: 'ice' }); check('sans clé de relais : réglage normal', [r.ok, r.ice, stats.turn.length], [true, null, 0]);
const E = { ...env, TURN_KEY_ID: 'idcle', TURN_KEY_API_TOKEN: 'secretrelais' }; r = await call(a, { type: 'ice' }, E); check('relais fourni', [r.ok, r.ice.length, stats.turn[0].u, stats.turn[0].a, stats.turn[0].b.ttl], [true, 2, 'https://rtc.live.cloudflare.com/v1/turn/keys/idcle/credentials/generate-ice-servers', 'Bearer secretrelais', 10800]);
check('ni secret ni identité dans la réponse et la demande', [JSON.stringify(r).includes('secretrelais'), JSON.stringify(stats.turn[0].b).includes(a)], [false, false]); for (let i = 0; i < 40; i++) await call(a, { type: 'ice' }, E); check('30 accès au relais par jour et par joueur', stats.turn.length, 30); r = await call(a, { type: 'ice' }, E); check('au-delà : réglage normal, l’appel reste possible', [r.ok, r.ice], [true, null]); tick(J); r = await call(a, { type: 'ice' }, E); check('le lendemain : à nouveau', r.ice.length, 2);
r = await call(null, { type: 'ice' }, E); check('sans connexion : refusé', r.s, 401);
// autre relais (compte gratuit, nom et mot de passe fixes)
{ const X = { ...env, TURN_USER: 'nomrelais', TURN_PASS: 'passerelais' }, avant = stats.turn.length; r = await call(b, { type: 'ice' }, X); const t = (r.ice || []).find(i => i.username);
  check('relais gratuit fourni, avec les serveurs habituels', [r.ok, t && t.username, t && t.credential, t && t.urls.every(u => /^turn:[a-z0-9.-]+:\d+\?transport=(udp|tcp)$/.test(u)), (r.ice || []).some(i => String(i.urls).includes('stun:'))], [true, 'nomrelais', 'passerelais', true, true]);
  check('rien demandé à Cloudflare', stats.turn.length, avant); for (let i = 0; i < 40; i++) r = await call(b, { type: 'ice' }, X); check('30 accès par jour et par joueur aussi', [r.ok, r.ice], [true, null]);
  tick(J); r = await call(b, { type: 'ice' }, { ...X, TURN_USER: '' }); check('un seul des deux secrets : réglage normal', [r.ok, r.ice], [true, null]); }
end();
