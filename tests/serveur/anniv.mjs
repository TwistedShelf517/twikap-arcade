// Anniversaire : date (une seule modification, à vie), jours de connexion, cagnotte et multiplicateur, cadeau une fois par an, message du matin ; bonus du cadeau du jour avant la sortie
import { put, get, S, I, tick, setNow, getNow, user, check, end, env, stats, W, n, call, tok, srv } from './banc.mjs';
import { cagnotte, valide, dernier, prochain, annivDe, manque } from '../../app/src/anniv-regles.js';
import '../../app/public/decor.js';
const { themeDe, paques, NOMS, annivDe: annivDecor, T, choix } = globalThis.__decor;
const J = 864e5, jour = () => new Date(getNow()).toISOString().slice(0, 10), an = (u, b = {}) => call(u, { type: 'anniv', loc: jour(), ...b }), wal = u => n('wallet/' + u, 'e'), pf = async () => { const l = []; await W.default.scheduled({ cron: '*/5 * * * *' }, env, { waitUntil: p => l.push(p) }); await Promise.all(l); };
const [A, B, C, D, E] = ['A', 'B', 'C', 'D', 'E'].map(x => 'joueurAnniv' + x + '00001'); for (const [u, p] of [[A, 'Luna'], [B, 'Max'], [C, 'Zoé'], [D, 'Tim'], [E, 'Léo']]) user(u, p);

// règles seules
check('cagnotte : 364 jours sur 364 = 1728', cagnotte(364, 364), { pc: 100, x: 2, e: 1728, bonus: 864 });
check('paliers', [[255, 364], [254, 364], [292, 364], [328, 364], [363, 364]].map(([j, k]) => cagnotte(j, k).x), [1.25, 1, 1.5, 1.75, 1.75]);
check('sous 70 % : lot de consolation', cagnotte(100, 364), { pc: 27, x: 1, e: 650, bonus: 50 });
check('moins de 30 jours : pas de multiplicateur', [cagnotte(29, 29).x, cagnotte(30, 30).x], [1, 2]);
check('dates', [valide('02-29'), valide('02-30'), valide('13-01'), valide('00-10'), valide('04-31'), valide('12-17'), valide('1-1')], [true, false, false, false, false, true, false]);
check('29 février : fêté le 28 les autres années', [annivDe('02-29', 2027), annivDe('02-29', 2028), dernier('02-29', '2027-02-28'), prochain('02-29', '2027-02-28')], ['2027-02-28', '2028-02-29', '2027-02-28', '2028-02-29']);

check('jours à tenir pour le palier au-dessus', [manque(70, 10, 20, 300), manque(80, 38, 40, 300), manque(100, 38, 40, 300), manque(100, 40, 40, 300), manque(90, 1, 100, 300)], [14, 0, null, 0, null]);
// décor du jour
check('décors coupés : écran d’origine tous les jours', choix(), '');
const P = 'Europe/Paris'; check('décors de l’année', ['2026-12-26', '2026-12-27', '2026-12-31', '2027-01-02', '2027-01-03', '2027-02-09', '2027-02-10', '2027-02-15', '2027-02-16', '2027-03-19', '2027-03-20', '2027-03-21', '2027-03-28', '2027-03-29', '2027-03-30', '2028-04-08', '2028-04-09', '2028-04-17', '2028-04-18', '2027-06-21', '2027-09-22', '2027-10-20', '2027-11-01', '2027-11-02', '2027-11-30', '2027-12-01'].map(d => themeDe(d, '', P)), ['noel', 'hiver', 'nouvelan', 'nouvelan', 'hiver', 'hiver', 'valentin', 'valentin', 'hiver', 'hiver', 'printemps', 'paques', 'paques', 'paques', 'printemps', 'printemps', 'paques', 'paques', 'printemps', 'ete', 'automne', 'halloween', 'halloween', 'automne', 'automne', 'noel']);
check('anniversaires', [themeDe('2027-11-29', '', P), themeDe('2027-12-17', '12-17', P), themeDe('2027-11-29', '11-29', P), themeDe('2027-12-18', '12-17', P), themeDe('2027-02-28', '02-29', P)], ['appli', 'joueur', 'deux', 'noel', 'joueur']);
check('hémisphère sud : saisons inversées, mêmes fêtes', ['America/Sao_Paulo', 'Australia/Sydney', 'Asia/Tokyo'].map(z => [themeDe('2027-07-14', '', z), themeDe('2027-12-25', '', z)]), [['hiver', 'noel'], ['hiver', 'noel'], ['ete', 'noel']]);
check('dates de Pâques', [2026, 2027, 2028, 2029, 2030, 2035, 2038, 2049, 2076].map(paques), [36, 28, 47, 32, 52, 25, 56, 49, 50]);
check('un décor pour chaque jour de l’année', Array.from({ length: 366 }, (_, i) => themeDe(new Date(Date.UTC(2028, 0, 1 + i)).toISOString().slice(0, 10), '', P)).every(t => NOMS.includes(t)));
check('même règle du 29 février que le serveur', [2027, 2028, 2100].flatMap(y => ['02-29', '12-17'].map(d => annivDecor(d, y) === annivDe(d, y))), [true, true, true, true, true, true]);
{ // chaque écran de saison a toutes ses images dans l'appli, et decor.js passe avant tout dessin
  const { existsSync, readFileSync } = await import('node:fs'), U = new URL('../../app/public/ui/fetes/', import.meta.url), h = readFileSync(new URL('../../app/index.html', import.meta.url), 'utf8');
  check('images des écrans de saison', NOMS.flatMap(t => [...['fond', 'haut', 'carte', 'barre', 'roue', 'n1', 'n2', 'n3', 'vol'].map(n => t + '/' + n), ...T[t].o]).filter(f => !existsSync(new URL(f + '.webp', U))), []);
  check('decor.js lu avant la première image', h.indexOf('<script src="decor.js"></script>') > 0 && h.indexOf('<script src="decor.js"></script>') < h.indexOf('<body>'));
}

// année parfaite : arrivé le 10 mars, né le 17 décembre
setNow('2027-03-10T10:00:00Z'); await an(A); check('première ouverture : jour 1', [(await an(A)).an.j, (await an(A)).an.j0], [1, '2027-03-10']);
check('date enregistrée, jamais l’année', [(await an(A, { op: 'date', d: '12-17' })).an.d, get('anniv/' + A).d.stringValue], ['12-17', '12-17']);
for (let i = 0; i < 281; i++) { tick(J); await an(A); } check('veille : tous les jours comptés', [jour(), (await an(A)).an.j, (await an(A)).an.p], ['2027-12-16', 282, 0]);
tick(J); const jj = await an(A); check('jour J : 100 % depuis son arrivée, (500 + 282) × 2', [jj.an.p, jj.an.pj, jj.an.pn, jj.an.px, jj.an.j], [1564, 282, 282, 2, 0]);
check('cadeau pas encore dans le solde', wal(A), 0); const pr = await an(A, { op: 'prend' }); check('cadeau ouvert', [pr.win, pr.w.e, wal(A), pr.an.p], [1564, 1564, 1564, 0]);
check('une seule fois', [(await an(A, { op: 'prend' })).win, wal(A)], [undefined, 1564]); tick(J); check('le lendemain, une nouvelle année commence', [(await an(A)).an.j, (await an(A)).an.j0], [1, '2027-12-18']);
// changer sa date : une fois, à vie, et pas de deuxième cadeau dans l'année
check('une modification permise', [(await an(A, { op: 'date', d: '01-20' })).an.n, (await an(A, { op: 'date', d: '01-20' })).an.n], [2, 2]);
const k3 = await an(A, { op: 'date', d: '02-02' }); check('la suivante est refusée', [k3.s, k3.error, get('anniv/' + A).d.stringValue], [403, 'Tu as déjà modifié ta date une fois', '01-20']);
setNow('2028-01-20T10:00:00Z'); check('nouvelle date un mois après : pas de deuxième cadeau', (await an(A)).an.p, 0); setNow('2029-01-20T10:00:00Z'); check('l’année d’après : cadeau (absent : lot de consolation)', [(await an(A)).an.p, (await an(A)).an.px], [552, 1]);

// tricheurs et cas limites
setNow('2027-05-05T10:00:00Z'); await an(B); await an(B, { op: 'date', d: '05-05' }); check('date du jour même : pas de cadeau tout de suite', (await an(B)).an.p, 0); tick(J); check('ni le lendemain', (await an(B)).an.p, 0);
await an(C); await an(C, { op: 'date', d: '05-07' }); tick(J); check('compte créé la veille : 500 + 1 + consolation, pas de doublement', (await an(C)).an.p, 551);
check('date invalide', [(await an(D, { op: 'date', d: '02-31' })).s, (await an(D, { op: 'date', d: '<b>' })).s, (await an(D, { op: 'date' })).s], [400, 400, 400]);
await an(D); const avant = (await an(D)).an.j; for (const l of ['2027-05-30', '2020-01-01', 'xx']) await an(D, { loc: l }); check('horloge du téléphone trafiquée : aucun jour gagné', (await an(D)).an.j, avant);
await an(E, { op: 'date', d: '06-15' }); setNow('2027-07-20T10:00:00Z'); const re = await an(E); check('revient un mois après : cadeau gardé', [re.an.p > 0, re.an.pn, re.an.j], [true, 39, 1]);

// message du matin
stats.fcm.length = 0; const jt = (t, z) => ({ t: S(t), p: S('android3'), l: S('fr'), z: S(z) }), fiche = (d, x = {}) => ({ d: S(d), n: I(1), ds: S('2027-01-01'), j0: S('2027-01-01'), ...x });
setNow('2027-08-09T07:31:00Z'); put('anniv/' + A, fiche('08-09')); put('tokens/' + A, jt('paris', 'Europe/Paris')); put('anniv/' + B, fiche('08-09')); put('tokens/' + B, jt('newyork', 'America/New_York')); put('anniv/' + C, fiche('08-10')); put('tokens/' + C, jt('demain', 'Europe/Paris')); put('anniv/' + D, fiche('08-09')); /* pas de notifications */ put('anniv/' + E, fiche('08-09', { ds: S('2027-08-09') })); put('tokens/' + E, jt('choisie-ce-jour', 'Europe/Paris'));
await pf(); check('9 h 31 à Paris : lui seul', stats.fcm.map(m => m.token), ['paris']); check('le message', [stats.fcm[0].notification.title, stats.fcm[0].data], ['🎂 Joyeux anniversaire Luna !', { type: 'anniv' }]);
tick(36e5); await pf(); check('une seule fois', stats.fcm.length, 1); setNow('2027-08-09T13:31:00Z'); await pf(); check('9 h 31 à New York', stats.fcm.map(m => m.token), ['paris', 'newyork']); setNow('2027-08-09T13:36:00Z'); await pf(); check('à un autre moment de l’heure : rien', stats.fcm.length, 2);
setNow('2028-08-09T07:31:00Z'); await pf(); check('l’année suivante : à nouveau', stats.fcm.slice(2).map(m => m.token), ['paris', 'choisie-ce-jour']);

// bonus avant la sortie : +20 par jour, les jours déjà joués sont rattrapés une fois
setNow('2026-12-26T10:00:00Z'); const F = 'joueurAnnivF00001', G = 'joueurAnnivG00001'; user(F, 'Ana'); user(G, 'Bob'); put('wallet/' + F, { e: I(100), tot: I(100), gk: S('2026-12-25'), gs: I(1), gt: I(24) });
const v = (await call(F, { type: 'wheel' })).w; check('affiché avant de le prendre', [v.gn, v.ga], [40 + 500, 500]); const g1 = await call(F, { type: 'gift' }); check('24 cadeaux déjà pris : 25 × 20 d’un coup', [g1.win, n('wallet/' + F, 'e'), g1.w.ga], [540, 640, 20]);
tick(J); const g2 = await call(F, { type: 'gift' }); check('ensuite 20 par jour', g2.win, 50 + 20); check('nouveau joueur : 20 dès le premier jour', (await call(G, { type: 'gift' })).win, 30 + 20);
end();
