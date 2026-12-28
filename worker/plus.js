// Points de jeu et ce qui en découle : saison du mois, ligues de la semaine, clubs, parrainage. Tout est calculé ici, le téléphone ne fait qu'afficher.
// « pt/<joueur> » : d, dn = points du jour ; w, ws = de la semaine ; m, ms = du mois ; tt, jd = total et jours joués ; gn, gt = parties du jour ;
//                   k = semaine et ses points en un seul nombre, pour trier le classement général de la semaine ;
//                   mr = paliers de saison récupérés ; lg, gid, fl = ligue, groupe de 20 et points déjà reportés ; bl = bilan de la semaine passée ; cl = club ; pa, pk = parrain, parrainage payé
import SAISONS from '../app/src/saisons.json';
export const PT = { cap: 100, partie: 3, parties: 12, pause: 40e3, spin: 2, gift: 10, wclaim: 10, build: 3, record: 10, p4: 10, defi: 10, jour: 10 };
export const PAL = SAISONS.paliers, LIG = { n: 20, haut: 5, bas: 5, min: 30, prix: [[60, 40, 20], [100, 60, 40], [150, 100, 60]] }, PAR = { pts: 150, jours: 3, moi: 300, ami: 200, max: 10, age: 7 * 864e5 };
// série de jours validés : multiplicateur ×10 du cadeau du jour, en Éclats et en points (10 = ×1 le premier jour, +0,1 par jour, 20 = ×2 au plus)
export const multi = s => Math.min(20, 9 + Math.max(1, s));
const sem = w => Math.round(Date.parse(w + 'T12:00:00Z') / 6048e5);
export const semK = (w, s) => sem(w) % 2000 * 1e6 + Math.min(s, 999999);
export function plusMake({ DOCS, sv, iv, ivL, str, ival, arr, getRaw, getDoc, commitRaw, listQ, fsPost, usersByCode, clockNow, weekOf, isAdmin, sanctioned, reserve }) {
  const D = p => DOCS + '/' + p, ko = (error, status = 400) => ({ error, status }), rep = r => { if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status); };
  const cles = t => { const d = clockNow(t).day; return { d, w: weekOf(d), m: d.slice(0, 7) }; };
  const maj = (p, fields, ut) => ({ update: { name: D(p), fields }, updateMask: { fieldPaths: Object.keys(fields) }, ...(ut === undefined ? {} : { currentDocument: ut ? { updateTime: ut } : { exists: false } }) });
  const plusE = (uid, e, objets) => ({ update: { name: D('wallet/' + uid), fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [...(e ? [{ fieldPath: 'e', increment: iv(e) }, { fieldPath: 'tot', increment: iv(e) }] : []), ...(objets && objets.length ? [{ fieldPath: 'own', appendMissingElements: { values: objets.map(sv) } }] : [])] });
  const lire = f => { const o = {}; for (const [u, x] of Object.entries((f && f.m && f.m.mapValue && f.m.mapValue.fields) || {})) { const q = (x.mapValue && x.mapValue.fields) || {}; o[u] = { u, p: str(q, 'p'), a: ival(q, 'a'), s: ival(q, 's') }; } return Object.values(o).sort((a, b) => b.s - a.s || (a.u < b.u ? -1 : 1)); };
  const recu = (mo, a, b) => { let e = 0; const o = [], s = SAISONS.mois[+mo.slice(5) - 1]; for (let i = a; i < b; i++) { e += PAL[i].e || 0; if (PAL[i].o) o.push(PAL[i].o + '_s' + String(s.m).padStart(2, '0')); } return { e, o }; };
  const atteints = ms => PAL.filter(p => ms >= p.p).length;

  // changement de semaine ou de mois : bilan de la ligue (monte, descend, prix du podium) et récompenses de saison oubliées
  async function tourne(env, uid, f, z) {
    const up = {}, ws = []; let e = 0;
    if (str(f, 'w') !== z.w) {
      const lg = ival(f, 'lg'), gid = str(f, 'gid'); let nl = lg;
      if (gid) {
        const L = lire(await getDoc(env, 'ligue/' + gid)), r = L.findIndex(x => x.u === uid) + 1, n = L.length, s = r ? L[r - 1].s : 0;
        if (r && r <= LIG.haut && s >= LIG.min) nl = Math.min(2, lg + 1); else if (n >= 10 && (!r || r > n - LIG.bas)) nl = Math.max(0, lg - 1);
        const p = r && r <= 3 && s >= LIG.min ? LIG.prix[lg][r - 1] : 0; e += p; up.bl = sv(JSON.stringify({ r, n, de: lg, a: nl, e: p, s }));
      }
      Object.assign(up, { w: sv(z.w), ws: iv(0), fl: iv(0), gid: sv(''), lg: iv(nl) });
    }
    if (str(f, 'm') !== z.m) {
      const a = ival(f, 'mr'), b = atteints(ival(f, 'ms')); if (str(f, 'm') && b > a) { const g = recu(str(f, 'm'), a, b); e += g.e; if (g.e || g.o.length) ws.push(plusE(uid, 0, g.o)); }
      Object.assign(up, { m: sv(z.m), ms: iv(0), mr: iv(0) });
    }
    if (e) ws.push(plusE(uid, e)); return { up, ws };
  }
  // n points de plus (au plus PT.cap par jour) ; partie = fin de partie signalée par le téléphone, limitée à part
  // rec : records annoncés [jeu, valeur] ; « rs » garde le dernier record payé de chaque jeu : payé s'il est battu, une fois par jeu et par jour. Le record monté après le paiement n'est pas réécrit (une écriture par progrès coûterait trop) : le reste compte une fois le lendemain
  async function gagne(env, uid, n, partie, ev, rec) {
    for (let i = 0; i < 4; i++) {
      const t = Date.now(), z = cles(t), d = await getRaw(env, 'pt/' + uid), f0 = d.fields || {}, jour = str(f0, 'd') === z.d, dn = jour ? ival(f0, 'dn') : 0, gn = jour ? ival(f0, 'gn') : 0;
      if (partie && (gn >= PT.parties || t - ival(f0, 'gt') < PT.pause)) return { ok: true, n: 0 };
      const k = Math.min(n, PT.cap - dn); if (k <= 0) return { ok: true, n: 0 };
      let rs = null; if (rec) { try { rs = JSON.parse(str(f0, 'rs') || '{}'); } catch (e) { rs = {}; } const l = rec.filter(([g, v]) => !rs[g] || (v > rs[g][0] && rs[g][1] !== z.d)); if (!l.length) return { ok: true, n: 0 }; for (const [g, v] of l) rs[g] = [v, z.d]; }
      const { up, ws } = await tourne(env, uid, f0, z), f = { ...f0, ...up };
      Object.assign(up, { d: sv(z.d), dn: iv(dn + k), gn: iv(gn + (partie ? 1 : 0)), ws: iv(ival(f, 'ws') + k), k: iv(semK(z.w, ival(f, 'ws') + k)), ms: iv(ival(f, 'ms') + k), tt: iv(ival(f, 'tt') + k), jd: iv(ival(f, 'jd') + (jour ? 0 : 1)) }); if (partie) up.gt = ivL(t); if (rs) up.rs = sv(JSON.stringify(rs));
      const g = { ...f, ...up }, parr = str(g, 'pa') && !ival(g, 'pk') && ev !== false && ival(g, 'tt') >= PAR.pts && ival(g, 'jd') >= PAR.jours ? await parrainOk(env, uid, g, z) : null;
      if (parr) { Object.assign(up, parr.up); ws.push(...parr.ws); }
      const r = await commitRaw(env, [maj('pt/' + uid, up, d.updateTime || ''), ...ws]);
      if (r.ok) { if (ival(g, 'ws') - ival(g, 'fl') >= 10) try { await reporte(env, uid); } catch (e) {} return { ok: true, n: k, ...(parr ? { parrain: PAR.ami } : {}) }; }
      rep(r);
    }
    return { ok: true, n: 0 };
  }
  // reporte les points de la semaine dans le groupe de ligue (créé au besoin) et dans le club
  async function reporte(env, uid) {
    for (let i = 0; i < 4; i++) {
      const z = cles(Date.now()), [d, us] = await Promise.all([getRaw(env, 'pt/' + uid), getDoc(env, 'users/' + uid)]), f = d.fields || {}; if (!us || str(f, 'w') !== z.w) return f;
      const ws = ival(f, 'ws'), plus = ws - ival(f, 'fl'), lg = ival(f, 'lg'), up = { fl: iv(ws) }, W = []; let gid = str(f, 'gid'); if (gid && !plus) return f;
      if (!gid) {
        const c = await getRaw(env, 'cfg/ligue'), cf = c.fields || {}, same = str(cf, 'w') === z.w, n = same ? ival(cf, 'n' + lg) : 0; gid = z.w + '_' + lg + '_' + Math.floor(n / LIG.n); up.gid = sv(gid);
        W.push(maj('cfg/ligue', { ...(same ? {} : { w: sv(z.w), n0: iv(0), n1: iv(0), n2: iv(0) }), ['n' + lg]: iv(n + 1) }, c.updateTime || ''));
      }
      W.push({ update: { name: D('ligue/' + gid), fields: { m: { mapValue: { fields: { [uid]: { mapValue: { fields: { p: sv(str(us, 'pseudo')), a: iv(ival(us, 'av')), s: iv(ws) } } } } } } } }, updateMask: { fieldPaths: ['m.`' + uid + '`'] } });
      const cl = str(f, 'cl');
      if (cl) {
        const [g, c] = await Promise.all([getDoc(env, 'groups/' + cl), getRaw(env, 'clubs/' + cl)]);
        if (!g || !arr(g, 'm').includes(uid) || !c.fields || ival(c.fields, 'h')) up.cl = sv('');
        else if (plus) { const s = (str(c.fields, 'w') === z.w ? ival(c.fields, 's') : 0) + plus; W.push(maj('clubs/' + cl, { n: sv(reserve(str(g, 'n')) ? str(c.fields, 'n') : str(g, 'n').slice(0, 24)), w: sv(z.w), s: iv(s), t: iv(ival(c.fields, 't') + plus), k: iv(sem(z.w) % 2000 * 1e6 + Math.min(s, 999999)), mb: iv(arr(g, 'm').length) }, c.updateTime)); }
      }
      const r = await commitRaw(env, [maj('pt/' + uid, up, d.updateTime), ...W]); if (r.ok) return { ...f, ...up }; rep(r);
    }
    return null;
  }
  // tourne la semaine et le mois même sans nouveau point (ouverture d'un écran)
  async function ajour(env, uid) {
    for (let i = 0; i < 4; i++) {
      const z = cles(Date.now()), d = await getRaw(env, 'pt/' + uid), f = d.fields || {}; if (str(f, 'w') === z.w && str(f, 'm') === z.m) return { f, z };
      const { up, ws } = await tourne(env, uid, f, z), r = await commitRaw(env, [maj('pt/' + uid, up, d.updateTime || ''), ...ws]); if (r.ok) return { f: { ...f, ...up }, z }; rep(r);
    }
    throw new Error('occupé');
  }
  const jourPts = (f, z) => ({ dn: str(f, 'd') === z.d ? ival(f, 'dn') : 0, cap: PT.cap });

  async function ligue(env, uid, b) {
    const { f: f0, z } = await ajour(env, uid), f = (ival(f0, 'ws') > 0 && (await reporte(env, uid))) || f0, gid = str(f, 'gid'), L = gid ? lire(await getDoc(env, 'ligue/' + gid)) : [];
    let bl = null; try { bl = JSON.parse(str(f, 'bl') || 'null'); } catch (e) {} if (bl && b.vu) await commitRaw(env, [maj('pt/' + uid, { bl: sv('') })]);
    const fin = new Date(z.w + 'T12:00:00Z'); fin.setUTCDate(fin.getUTCDate() + 7);
    return { ok: true, lg: ival(f, 'lg'), s: ival(f, 'ws'), l: L, fin: fin.toISOString().slice(0, 10), haut: LIG.haut, bas: L.length >= 10 ? LIG.bas : 0, min: LIG.min, prix: LIG.prix[ival(f, 'lg')], bl, ...jourPts(f, z) };
  }
  async function saison(env, uid, b) {
    for (let i = 0; i < 4; i++) {
      const { z } = await ajour(env, uid), d = await getRaw(env, 'pt/' + uid), f = d.fields || {}, ms = ival(f, 'ms'), mr = ival(f, 'mr'), n = atteints(ms); let win = null;
      if (b.op === 'prend') {
        if (n <= mr) return ko('Palier pas encore atteint'); win = recu(z.m, mr, n);
        const r = await commitRaw(env, [maj('pt/' + uid, { mr: iv(n) }, d.updateTime), plusE(uid, win.e, win.o)]); if (!r.ok) { rep(r); continue; }
      }
      return { ok: true, m: z.m, ms, mr: win ? n : mr, win, ...jourPts(f, z) };
    }
    return ko('Réessaie', 503);
  }
  let topC = null;
  async function club(env, uid, b) {
    const id = String(b.id || ''), z = cles(Date.now()), op = String(b.op || 'top');
    if (op === 'admoff') { if (!(await isAdmin(uid, b.admin))) return ko('Clé admin refusée', 403); if (!/^[A-Za-z0-9]{1,64}$/.test(id)) return ko('requête'); await commitRaw(env, [maj('clubs/' + id, { h: iv(1), k: iv(0) })]); topC = null; return { ok: true }; }
    if (op === 'top') {
      const f = await getDoc(env, 'pt/' + uid), cl = str(f, 'cl');
      if (!topC || Date.now() - topC.at > 5 * 60e3 || topC.w !== z.w) {
        const min = sem(z.w) % 2000 * 1e6, L = (await fsPost(env, ':runQuery', { structuredQuery: { from: [{ collectionId: 'clubs' }], where: { fieldFilter: { field: { fieldPath: 'k' }, op: 'GREATER_THAN', value: { integerValue: String(min) } } }, orderBy: [{ field: { fieldPath: 'k' }, direction: 'DESCENDING' }], limit: 30 } })).filter(x => x.document);
        topC = { at: Date.now(), w: z.w, l: L.map(x => ({ id: x.document.name.split('/').pop(), n: str(x.document.fields, 'n'), s: ival(x.document.fields, 's'), mb: ival(x.document.fields, 'mb') })) };
      }
      const c = cl ? await getDoc(env, 'clubs/' + cl) : null;
      return { ok: true, l: topC.l, moi: c ? { id: cl, n: str(c, 'n'), s: str(c, 'w') === z.w ? ival(c, 's') : 0, t: ival(c, 't') } : null, s: str(f, 'w') === z.w ? ival(f, 'ws') : 0, ...jourPts(f, z) };
    }
    if (!/^[A-Za-z0-9]{1,64}$/.test(id)) return ko('requête');
    const [g, c, md, d] = await Promise.all([getDoc(env, 'groups/' + id), getRaw(env, 'clubs/' + id), getDoc(env, 'mod/' + uid), getRaw(env, 'pt/' + uid)]); if (!g || !arr(g, 'm').includes(uid)) return ko('Tu n’es pas dans ce groupe', 403);
    const chef = (arr(g, 'm').includes(str(g, 'o')) ? str(g, 'o') : arr(g, 'm')[0]) === uid, nom = str(g, 'n').trim().slice(0, 24);
    if (op === 'etat') return { ok: true, club: !!c.fields && !ival(c.fields, 'h'), moi: str(d.fields, 'cl') === id, chef, s: c.fields && str(c.fields, 'w') === z.w ? ival(c.fields, 's') : 0, t: ival(c.fields, 't') };
    if (op === 'quitte') { if (str(d.fields, 'cl') === id) await commitRaw(env, [maj('pt/' + uid, { cl: sv('') })]); return { ok: true }; }
    if (op === 'ferme') { if (!chef) return ko('Seul le créateur du groupe peut le retirer du classement', 403); if (c.fields && !ival(c.fields, 'h')) await commitRaw(env, [{ delete: D('clubs/' + id) }]); topC = null; return { ok: true }; }
    if (op !== 'joue') return ko('requête');
    if (sanctioned(md)) return ko('Action impossible pendant une sanction', 403);
    if (c.fields && ival(c.fields, 'h')) return ko('Ce club a été retiré du classement par TWIKAP', 403);
    const W = [];
    if (!c.fields) { if (!chef) return ko('Le créateur du groupe doit d’abord l’inscrire au classement', 403); if (nom.length < 2 || reserve(nom)) return ko('Change le nom du groupe avant de l’inscrire'); W.push(maj('clubs/' + id, { n: sv(nom), w: sv(z.w), s: iv(0), t: iv(0), k: iv(0), mb: iv(arr(g, 'm').length) }, '')); }
    // les points déjà gagnés avant de rejoindre ne comptent pas pour le club : ils sont d'abord reportés dans la ligue
    if (str(d.fields, 'w') === z.w) await reporte(env, uid);
    const r = await commitRaw(env, [...W, maj('pt/' + uid, { cl: sv(id) })]); if (!r.ok) { rep(r); return ko('Réessaie', 503); } topC = null; return { ok: true };
  }
  // parrainage : payé une seule fois, quand le filleul a vraiment joué (points et jours comptés ici) avec un e-mail confirmé
  async function parrainOk(env, uid, g, z) {
    const pa = str(g, 'pa'), q = await getRaw(env, 'pt/' + pa), f = q.fields || {}, n = str(f, 'pm') === z.m ? ival(f, 'pn') : 0, up = { pk: iv(1) };
    if (n >= PAR.max) return { up, ws: [plusE(uid, PAR.ami)] };
    return { up, ws: [plusE(uid, PAR.ami), plusE(pa, PAR.moi), maj('pt/' + pa, { pm: sv(z.m), pn: iv(n + 1), pf: iv(ival(f, 'pf') + 1) }, q.updateTime || '')] };
  }
  async function parrain(env, uid, b) {
    const d = await getRaw(env, 'pt/' + uid), f = d.fields || {}, vue = g => ({ ok: true, a: str(g, 'pa') ? 1 : 0, paye: ival(g, 'pk'), pts: ival(g, 'tt'), jours: ival(g, 'jd'), faut: PAR.pts, fautj: PAR.jours, moi: PAR.moi, ami: PAR.ami, filleuls: ival(g, 'pf') });
    if (b.op !== 'code') return vue(f);
    const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 6) return ko('Le code ami fait 6 caractères'); if (str(f, 'pa')) return ko('Tu as déjà un parrain'); if (ival(f, 'jd') > 8) return ko('Le parrainage se fait dans les 7 jours après la création du compte');
    const us = await getDoc(env, 'users/' + uid); if (!us) return ko('Crée d’abord ton profil'); if (Date.now() - ival(us, 'created') > PAR.age) return ko('Le parrainage se fait dans les 7 jours après la création du compte');
    const L = (await usersByCode(env, code)).filter(x => x.uid !== uid); if (!L.length) return ko('Aucun joueur avec ce code', 404); const P = L[0];
    if (ival(P.f, 'created') && ival(P.f, 'created') >= ival(us, 'created')) return ko('Ton parrain doit avoir créé son compte avant toi');
    const r = await commitRaw(env, [maj('pt/' + uid, { pa: sv(P.uid) }, d.updateTime || '')]); if (!r.ok) { rep(r); return ko('Réessaie', 503); }
    return { ...vue({ ...f, pa: sv(P.uid) }), p: str(P.f, 'pseudo'), u: P.uid };
  }
  // après une action réussie du serveur : combien de points elle rapporte
  const valeur = (uid, type, b, r) => type === 'spin' ? PT.spin : type === 'spinoff' ? PT.spin * Math.min(5, r.n | 0) : type === 'gift' && !r.already ? PT.gift * multi(r.streak) / 10 : type === 'wclaim' ? PT.wclaim : type === 'tm' && b.op === 'build' ? PT.build : type === 'lbme' && r.nb ? PT.record : type === 'p4' && r.w === uid ? PT.p4 : type === 'defi' && r.gagne ? PT.defi : type === 'jour' && r.nouveau ? PT.jour : 0;
  async function apres(env, uid, type, b, r, ev) { const n = r && r.ok ? valeur(uid, type, b, r) : 0; if (n) await gagne(env, uid, n, false, ev, type === 'lbme' ? r.nb : null); }
  const act = (env, uid, b, ev) => b.type === 'pts' ? gagne(env, uid, PT.partie, true, ev) : b.type === 'ligue' ? ligue(env, uid, b) : b.type === 'saison' ? saison(env, uid, b) : b.type === 'club' ? club(env, uid, b) : parrain(env, uid, b);
  return { act, apres, gagne };
}
