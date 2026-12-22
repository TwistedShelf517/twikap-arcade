// TwikapMaster sans réseau : la machine, le village et le cadeau du jour continuent sur le téléphone, avec les règles du serveur (tm-regles.js).
// Chaque action est notée ; au retour du réseau, le serveur les rejoue toutes (op « sync ») et renvoie l'état officiel.
// La boutique, les échanges, les cartes envoyées aux amis et le classement ont toujours besoin du réseau.
import { TM_JEU, TM_LOT, clockNow, tmFields, tmStep, tmView } from './tm-regles.js';
const PAUSE = 20e3; // après une panne, on joue 20 s sur le téléphone avant de réessayer le réseau
const MAX = 2000;   // actions gardées au plus
const NET = { error: 'pas de connexion internet', net: true };
// srv(op, x) : demande au serveur ; uid() : joueur ; plus(n) : Éclats gagnés sans réseau (renvoie le solde) ; onSync(r) : tout a été envoyé
export function tmHorsLigne({ api: srv, uid, plus, onSync, attente = 8000 }) {
  // O = { u : joueur, d : heure du serveur − heure du téléphone, f : données, a : actions déjà comptées, s : tours joués sans réseau par mise, k : graine, l : actions à envoyer }
  let O = null, coupe = 0, envoi = null;
  const lire = () => { const u = uid(); if (O && O.u === u) return O; O = null; try { const o = JSON.parse(localStorage.getItem('twk_tm_' + u) || 'null'); if (o && o.u === u && o.f && o.k && o.l) O = o; } catch (_) {} return O; };
  const garder = o => { try { localStorage.setItem('twk_tm_' + o.u, JSON.stringify(o)); } catch (_) {} };
  const demande = (op, x, ms) => Promise.race([(async () => srv(op, x))(), ...(ms ? [new Promise(f => setTimeout(f, ms, NET))] : [])]).catch(() => NET);
  // état officiel du serveur : il remplace celui du téléphone, sauf s'il reste des actions à envoyer
  function recu(r) {
    if (O && O.l.length) return;
    if (r.of) O = { u: uid(), a: r.of.a, s: r.of.s, k: r.of.k, l: [] }; else if (!O) return;
    O.d = (r.t || Date.now()) - Date.now(); O.f = tmFields(r.tm, clockNow(Date.now() + O.d)); garder(O);
  }
  // même chose que le serveur, sur le téléphone ; même forme de réponse, avec off : true
  function local(op, x) {
    const l = O.l, t = Math.max(Date.now() + O.d, l.length ? l[l.length - 1][2] : 0), c = clockNow(t), v = tmView(O.f, t, c), i = x.i | 0;
    if (op === 'state') return { ok: true, off: true, tm: v };
    if (l.length >= MAX) return { off: true, tm: v, error: 'Reconnecte-toi à internet pour continuer.' };
    const a = op === 'spin' ? ['s', x.bet, t] : op === 'build' ? ['b', i, t, v.b[i]] : op === 'repair' ? ['r', i, t] : ['d', 0, t];
    const g = { f: O.f, os: O.s, k: O.k }, r = tmStep(g, a, t, c); if (r.error) return { off: true, tm: v, error: r.error };
    O.f = g.f; l.push(a); garder(O);
    return Object.assign({ ok: true, off: true, tm: tmView(O.f, t, c) }, r.res, r.res.village ? { bonus: 100, e: plus(100) } : {});
  }
  // envoie les actions notées, par paquets ; un paquet reçu deux fois ne compte qu'une fois côté serveur
  function sync() {
    if (envoi) return envoi;
    const o = lire(); if (!o || !o.l.length) return Promise.resolve(true);
    return envoi = (async () => {
      while (o.l.length) {
        const n = Math.min(TM_LOT, o.l.length), r = uid() === o.u ? await demande('sync', { p: o.a, l: o.l.slice(0, n) }, attente * 2) : NET;
        if (!r || !r.ok || !r.of || uid() !== o.u) { coupe = Date.now() + PAUSE; return false; }
        o.l = o.l.slice(n); o.a = r.of.a; if (o.l.length) { garder(o); continue; }
        coupe = 0; recu(r); if (onSync) onSync(r);
      }
      return true;
    })().finally(() => { envoi = null; });
  }
  async function api(op, x = {}) {
    const jeu = op === 'state' || TM_JEU.test(op); lire();
    if (O && jeu && (!navigator.onLine || Date.now() < coupe)) return local(op, x);
    if (O && O.l.length && !(await sync())) return jeu ? local(op, x) : NET;
    const u = uid(), r = await demande(op, x, O && jeu ? attente : 0);
    if (u !== uid()) return r;
    if (r && r.tm) recu(r);
    else if (jeu && (!r || r.net)) {
      if (O) { coupe = Date.now() + PAUSE; return local(op, x); }
      if (op === 'state') return { net: true, error: 'Connecte-toi une fois à internet : ensuite TwikapMaster marche aussi hors ligne.' };
    }
    return r;
  }
  return { api, sync, attente: () => lire() ? O.l.length : 0 };
}
