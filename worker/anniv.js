// Anniversaire du joueur : un message le matin du jour J et un cadeau par an (règles : app/src/anniv-regles.js).
// Fiche anniv/{joueur}, lue et écrite seulement ici : d = date « MM-JJ », n = fois où elle a été choisie (2 au plus : une seule modification, à vie), ds = jour de ce choix,
// j0 = premier jour compté, j = jours de connexion depuis j0, jl = dernier jour compté, p = cadeau pas encore ouvert (pj, pn, px : son calcul), a = anniversaire du dernier cadeau, m = année du dernier message.
import { nt } from './notif-i18n.js';
import { dnum, jourDe, valide, dernier, cagnotte } from '../app/src/anniv-regles.js';
export function annivMake({ DOCS, PROJECT, sv, iv, ivL, str, ival, getRaw, getDoc, commitRaw, fsPost, googleToken, walletView }) {
  const D = x => DOCS + '/' + x, libre = u => (u ? { updateTime: u } : { exists: false }), ecrit = (path, fields, u) => ({ update: { name: D(path), fields }, updateMask: { fieldPaths: Object.keys(fields) }, currentDocument: libre(u) });
  // jour du téléphone, à un jour près de celui du serveur (sinon : celui du serveur)
  const auj = (b, t) => { const s = jourDe(Math.floor(t / 864e5)), l = String(b.loc || ''); return /^\d{4}-\d\d-\d\d$/.test(l) && Math.abs(dnum(l) - dnum(s)) <= 1 ? l : s; };
  const vue = (f, j) => ({ d: str(f, 'd'), n: ival(f, 'n'), j0: str(f, 'j0') || j, j: ival(f, 'j'), p: ival(f, 'p'), pj: ival(f, 'pj'), pn: ival(f, 'pn'), px: ival(f, 'px') / 100 });

  // à chaque ouverture : jour de connexion compté une fois ; le jour J (ou au retour suivant), la cagnotte devient un cadeau
  function avance(f, j) {
    const up = {}, d = str(f, 'd'), a = str(f, 'a'); let j0 = str(f, 'j0') || j, nb = ival(f, 'j');
    const fin = d ? dernier(d, j) : '';
    // il faut être arrivé et avoir donné sa date avant le jour J, et presque un an entre deux cadeaux
    if (fin && fin > j0 && fin > str(f, 'ds') && (!a || dnum(fin) - dnum(a) >= 330)) {
      const n = dnum(fin) - dnum(j0), c = cagnotte(nb, n);
      Object.assign(up, { p: iv(ival(f, 'p') + c.e), pj: iv(nb), pn: iv(n), px: iv(c.x * 100), a: sv(fin) }); j0 = jourDe(dnum(fin) + 1); nb = 0; up.j = iv(0); up.j0 = sv(j0);
    }
    if (str(f, 'jl') < j && j >= j0) Object.assign(up, { j: iv(nb + 1), jl: sv(j), j0: sv(j0) });
    return up;
  }
  async function act(env, uid, b, t) {
    const op = String(b.op || ''), j = auj(b, t);
    for (let tries = 0; tries < 4; tries++) {
      const r = await getRaw(env, 'anniv/' + uid), f = r.fields || {}, up = avance(f, j), g = { ...f, ...up }, ws = [], res = {};
      if (op === 'date') {
        const d = String(b.d || ''); if (!valide(d)) return { error: 'Date invalide', status: 400 };
        if (d !== str(f, 'd')) { if (ival(f, 'n') >= 2) return { error: 'Tu as déjà modifié ta date une fois', status: 403, an: vue(g, j) }; Object.assign(up, { d: sv(d), n: iv(ival(f, 'n') + 1), ds: sv(j) }); }
      } else if (op === 'prend' && ival(g, 'p') > 0) {
        const w = await getRaw(env, 'wallet/' + uid), wf = w.fields || {}, win = ival(g, 'p'), wu = { e: iv(ival(wf, 'e') + win), tot: iv(ival(wf, 'tot') + win) };
        up.p = iv(0); ws.push(ecrit('wallet/' + uid, wu, w.updateTime)); res.win = win; res.wf = { ...wf, ...wu };
      }
      if (Object.keys(up).length) { ws.push(ecrit('anniv/' + uid, up, r.updateTime)); const x = await commitRaw(env, ws); if (!x.ok) { if (x.status !== 400 && x.status !== 409) throw new Error('écriture ' + x.status); continue; } }
      return { ok: true, an: vue({ ...f, ...up }, j), ...(res.win ? { win: res.win, w: walletView(env, res.wf, await getDoc(env, 'cos/' + uid), t) } : {}) };
    }
    return { error: 'Réessaie', status: 503 };
  }

  // une fois par heure : « joyeux anniversaire » à ceux chez qui il est entre 9 h et 21 h le jour J
  const heure = (z, t) => { const f = x => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: x, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(t).map(p => [p.type, p.value])); let p; try { p = f(z || 'Europe/Paris'); } catch (e) { p = f('Europe/Paris'); } return { j: p.year + '-' + p.month + '-' + p.day, h: +p.hour }; };
  async function matin(env) {
    const t = Date.now(), L = [-1, 0, 1].map(k => jourDe(Math.floor(t / 864e5) + k).slice(5)); if (L.includes('02-28')) L.push('02-29');
    const l = (await fsPost(env, ':runQuery', { structuredQuery: { from: [{ collectionId: 'anniv' }], where: { fieldFilter: { field: { fieldPath: 'd' }, op: 'IN', value: { arrayValue: { values: [...new Set(L)].map(sv) } } } }, limit: 200 } })).filter(x => x.document).map(({ document: d }) => ({ uid: d.name.split('/').pop(), f: d.fields || {}, u: d.updateTime })).filter(x => dnum(jourDe(Math.floor(t / 864e5))) - dnum((str(x.f, 'm') || '2000-01-01')) > 300);
    if (!l.length) return;
    const doc = {}; for (const { found } of await fsPost(env, ':batchGet', { documents: l.flatMap(x => [D('tokens/' + x.uid), D('users/' + x.uid)]) })) if (found) doc[found.name.slice(DOCS.length + 1)] = found.fields || {};
    const envois = l.map(x => ({ ...x, k: doc['tokens/' + x.uid], ...heure(str(doc['tokens/' + x.uid], 'z'), t) })).filter(x => str(x.k, 't') && x.h >= 9 && x.h < 21 && dernier(str(x.f, 'd'), x.j) === x.j && x.j > str(x.f, 'ds')).slice(0, 20); // le reste à l'heure suivante : pas plus de 50 demandes par passage, rappels compris
    if (!envois.length || !(await commitRaw(env, envois.map(x => ecrit('anniv/' + x.uid, { m: sv(x.j) }, x.u)))).ok) return; // noté avant d'envoyer : jamais deux fois
    const tok = await googleToken(env);
    await Promise.all(envois.map(x => { const lg = str(x.k, 'l'), n = { title: nt(lg, 'annT', { n: str(doc['users/' + x.uid], 'pseudo') || 'TWIKAP' }), body: nt(lg, 'annB') };
      return fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ message: { token: str(x.k, 't'), notification: n, data: { type: 'anniv' },
        android: { priority: 'HIGH', ttl: '43200s', notification: { channel_id: 'social3', sound: 'default', tag: 'anniv' } }, webpush: { headers: { TTL: '43200' } } } }) }); }));
  }
  return { act, matin };
}
