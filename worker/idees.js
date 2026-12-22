// Défis « bats mon score » entre amis, partie du jour : tout est vérifié et écrit ici, le téléphone ne fait que demander.
import { DEF_J, DEF_T, jourJeu } from '../app/src/idees-regles.js';
import { nt } from './notif-i18n.js';
const DEF_N = 30; // défis envoyés par jour et par joueur
const JOUR_N = 400, JOUR_VU = 50; // partie du jour : joueurs gardés dans le classement, lignes envoyées au téléphone
export function ideesMake({ DOCS, sv, iv, str, ival, bval, arr, tval, lbVal, getRaw, getDoc, commitRaw, sanctioned, clockNow, prevDay, deliver, sha256hex, LBV, LBN, ID_RE, MAIL_CUT, MAIL_NON }) {
  const D = p => DOCS + '/' + p, ko = (error, status = 400) => ({ error, status }), rep = r => { if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status); };
  const si = ut => (ut ? { updateTime: ut } : { exists: false }), aLHeure = { updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }] };
  const entier = v => (typeof v === 'number' && Number.isInteger(v) ? v : -1), nb = (g, v) => v.toLocaleString('fr-FR') + (/^race/.test(g) ? ' m' : '');
  // même limite que pour les records (LBV) : au plus a·s² + b·s + c points en s secondes de jeu, jamais plus que le plafond du jeu
  const tient = (g, v, s, base = 0) => { const [a, b, c, max] = LBV[g]; s = Math.max(0, +s || 0); return v <= max && v - base <= a * s * s + b * s + c; };
  const record = (f, g) => lbVal(((f.sc && f.sc.mapValue && f.sc.mapValue.fields) || {})[g]);
  // amis des deux côtés, et l'autre ne m'a pas bloqué
  const amis = (moi, lui, prv, uid, to) => !!moi && !!lui && arr(moi, 'out').includes(to) && arr(lui, 'out').includes(uid) && !arr(lui, 'dec').includes(uid) && !arr(prv, 'dec').includes(uid);

  // ---------- Défis ----------
  // chats/<a_b>/messages/df… = { from, x : texte pour les anciennes versions, k : 'df', g : jeu, v : score à battre, r : score de l'ami (écrit une seule fois) } ; la réponse ajoute un message k : 'dr'
  async function defi(env, uid, b, ev) {
    const op = String(b.op || ''), to = String((op === 'new' ? b.to : b.f) || ''), t = Date.now(); if ((op !== 'new' && op !== 'rep') || !ID_RE.test(to) || to === uid) return ko('requête');
    const [me, them, pv, md, tk] = await Promise.all(['users/' + uid, 'users/' + to, 'priv/' + to, 'mod/' + uid, 'tokens/' + to].map(p => getDoc(env, p)));
    if (!me) return ko('Crée ton profil d’abord'); if (!amis(me, them, pv, uid, to)) return ko('Tu ne peux défier que tes amis', 403);
    if (sanctioned(md) || bval(md, 'sr')) return ko('Action impossible pendant une sanction', 403); if (ev !== true && ival(me, 'created') >= MAIL_CUT) return MAIL_NON;
    const chat = 'chats/' + [uid, to].sort().join('_') + '/messages/', lg = str(tk, 'l'), dit = x => deliver(env, null, uid, to, 'msg', { text: x }, true).catch(() => {});
    if (op === 'new') {
      const g = String(b.g || ''), v = entier(b.v), d = Array.isArray(b.d) ? b.d : []; if (!DEF_J.has(g) || v < 1) return ko('requête');
      const r0 = record(me, g); if (v > r0 && !tient(g, v, d[0], Math.min(r0, Math.max(0, +d[1] || 0)))) return ko('Ce score n’est pas encore enregistré : réessaie dans un instant');
      const jour = clockNow(t).day, id = 'df' + (await sha256hex([uid, to, g, v, jour].join('|'))).slice(0, 18), x = nt(lg, 'defi', { g: LBN[g], k: nb(g, v) });
      for (let i = 0; i < 4; i++) {
        const q = await getRaw(env, 'vq/' + uid), n = str(q.fields, 'fd') === jour ? ival(q.fields, 'fn') : 0; if (n >= DEF_N) return ko('Tu as envoyé beaucoup de défis aujourd’hui : reviens demain', 429);
        const r = await commitRaw(env, [{ update: { name: D(chat + id), fields: { from: sv(uid), x: sv(x), k: sv('df'), g: sv(g), v: iv(v) } }, ...aLHeure, currentDocument: { exists: false } },
          { update: { name: D('vq/' + uid), fields: { fd: sv(jour), fn: iv(n + 1) } }, updateMask: { fieldPaths: ['fd', 'fn'] }, currentDocument: si(q.updateTime) }]);
        if (r.ok) { await dit(x); return { ok: true, id }; }
        rep(r); if (await getDoc(env, chat + id)) return { ok: true, id, already: true }; // même défi déjà envoyé aujourd'hui
      }
      return ko('Réessaie', 503);
    }
    const id = String(b.id || ''), v = entier(b.v), d = Array.isArray(b.d) ? b.d : []; if (!/^df[a-z0-9]{18}$/.test(id) || v < 0) return ko('requête');
    for (let i = 0; i < 4; i++) {
      const m = await getRaw(env, chat + id), f = m.fields; if (!f || str(f, 'k') !== 'df' || str(f, 'from') !== to) return ko('Défi introuvable', 404);
      const g = str(f, 'g'), but = ival(f, 'v'); if (f.r) return { ...ko('Tu as déjà joué ce défi'), v: but, r: ival(f, 'r') };
      if (t - Date.parse(tval(f, 't')) > DEF_T) return ko('Ce défi est terminé'); if (!DEF_J.has(g) || !tient(g, v, d[0])) return ko('Ce score n’a pas pu être vérifié');
      const gagne = v > but, x = nt(lg, gagne ? 'defiW' : 'defiL', { g: LBN[g], k: nb(g, v) });
      const r = await commitRaw(env, [{ update: { name: D(chat + id), fields: { r: iv(v) } }, updateMask: { fieldPaths: ['r'] }, currentDocument: { updateTime: m.updateTime } },
        { update: { name: D(chat + 'dr' + id.slice(2)), fields: { from: sv(uid), x: sv(x), k: sv('dr'), g: sv(g), v: iv(but), r: iv(v) } }, ...aLHeure, currentDocument: { exists: false } }]);
      if (r.ok) { await dit(x); return { ok: true, v: but, r: v, ...(gagne ? { gagne: 1 } : {}) }; }
      rep(r);
    }
    return ko('Réessaie', 503);
  }

  // ---------- Partie du jour ----------
  // daily/<AAAAMMJJ>j = { g : jeu, j : JSON [[joueur, pseudo, couleur, score]…] du meilleur au moins bon } ; effacé au bout de 8 jours avec les courses du jour de Carnage
  const cleJ = d => 'daily/' + d.replace(/-/g, '') + 'j', listeJ = f => { try { const l = JSON.parse(str(f, 'j') || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  const vueJ = (d, l, uid, t) => { const i = l.findIndex(x => x[0] === uid); return { ok: true, t, d, g: jourJeu(d), n: l.length, l: l.slice(0, JOUR_VU).map(([u, p, a, v]) => ({ u, p, a, v })), me: i < 0 ? null : { r: i + 1, v: l[i][3] } }; };
  let jourC = null; // dernier classement lu, gardé 20 secondes
  async function jour(env, uid, b) {
    const t = Date.now(), c = clockNow(t), op = String(b.op || 'top');
    if (op === 'top') { if (!jourC || jourC.d !== c.day || t - jourC.t > 20e3) jourC = { d: c.day, t, l: listeJ(await getDoc(env, cleJ(c.day))) }; return vueJ(c.day, jourC.l, uid, t); }
    // la partie de la veille compte encore jusqu'à midi (finie après minuit, ou téléphone sans réseau)
    const d = String(b.d || ''), v = entier(b.v); if (op !== 'put' || v < 1) return ko('requête'); if (d !== c.day && !(d === prevDay(c.day) && c.half.endsWith('a'))) return ko('Cette partie du jour est terminée');
    const g = jourJeu(d); if (b.g !== g) return ko('requête');
    const [us, md] = await Promise.all([getDoc(env, 'users/' + uid), getDoc(env, 'mod/' + uid)]); if (!us) return ko('Crée ton profil d’abord'); if (bval(md, 'b') || bval(md, 'sr')) return ko('Action impossible pendant une sanction', 403);
    for (let i = 0; i < 8; i++) {
      const q = await getRaw(env, cleJ(d)), l = listeJ(q.fields), k = l.findIndex(x => x[0] === uid); if ((k >= 0 && l[k][3] >= v) || !tient(g, v, b.s)) return vueJ(d, l, uid, t); // pas mieux, ou score impossible : rien ne change
      if (k >= 0) l.splice(k, 1); let p = l.findIndex(x => x[3] < v); if (p < 0) p = l.length; l.splice(p, 0, [uid, str(us, 'pseudo'), ival(us, 'av'), v]); if (l.length > JOUR_N) l.length = JOUR_N; // à égalité, le premier arrivé reste devant
      const r = await commitRaw(env, [{ update: { name: D(cleJ(d)), fields: { g: sv(g), j: sv(JSON.stringify(l)) } }, currentDocument: si(q.updateTime) }]);
      if (r.ok) { if (d === c.day) jourC = { d, t, l }; return { ...vueJ(d, l, uid, t), jour: 1, ...(k < 0 ? { nouveau: 1 } : {}) }; }
      rep(r);
    }
    return ko('Réessaie', 503);
  }
  // compte supprimé ou records effacés : le joueur disparaît des classements d'aujourd'hui et d'hier
  async function jourOte(env, uid) {
    const a = clockNow(Date.now()).day; jourC = null;
    for (const d of [a, prevDay(a)]) for (let i = 0; i < 4; i++) { const q = await getRaw(env, cleJ(d)), l = listeJ(q.fields), m = l.filter(x => x[0] !== uid); if (m.length === l.length || (await commitRaw(env, [{ update: { name: D(cleJ(d)), fields: { j: sv(JSON.stringify(m)) } }, updateMask: { fieldPaths: ['j'] }, currentDocument: si(q.updateTime) }])).ok) break; }
  }
  const act = (env, uid, b, ev) => (b.type === 'jour' ? jour(env, uid, b) : defi(env, uid, b, ev));
  return { act, jourOte };
}
