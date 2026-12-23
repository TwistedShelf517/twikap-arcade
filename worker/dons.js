// Classement des donateurs : chaque achat Google Play vérifié par le serveur (dons, Éclats, packs, abonnement) donne des points, 100 points = 1 € au prix français (« pts » dans shop.json).
// don/{joueur}, écrit par le serveur seul : p = points, v = le joueur veut apparaître. Achat d'essai ou code promo : 0 point. Achat remboursé : ses points (« pt » dans iap/…) sont repris.
export function donsMake({ DOCS, PTS, iv, bv, str, ival, bval, getDoc, commit, fsPost, lbCos }) {
  let C = null;
  const D = u => DOCS + '/don/' + u, vaut = (id, n, p) => (p.purchaseType === undefined && !p.testPurchase ? (PTS[id] || 0) * n : 0);
  const note = (u, n) => (n ? [{ update: { name: D(u), fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [{ fieldPath: 'p', increment: iv(n) }] }] : []);
  // les 100 premiers, gardés 2 minutes ; seuls ceux qui ont accepté d'apparaître sortent d'ici
  async function liste(env, t) {
    if (C && t - C.t < 120e3) return C.l;
    const L = (await fsPost(env, ':runQuery', { structuredQuery: { from: [{ collectionId: 'don' }], orderBy: [{ field: { fieldPath: 'p' }, direction: 'DESCENDING' }], limit: 100 } })).filter(x => x.document).map(({ document: d }) => ({ u: d.name.split('/').pop(), v: ival(d.fields, 'p'), on: bval(d.fields, 'v') })).filter(x => x.on && x.v > 0), F = {};
    if (L.length) for (const { found } of await fsPost(env, ':batchGet', { documents: L.flatMap(x => [DOCS + '/users/' + x.u, DOCS + '/cos/' + x.u]) })) if (found) F[found.name.split('/').slice(-2).join('/')] = found.fields;
    C = { t, l: L.filter(x => F['users/' + x.u]).map(({ u, v }) => ({ u, p: str(F['users/' + u], 'pseudo'), a: ival(F['users/' + u], 'av'), v, c: lbCos(F['cos/' + u]) })) }; return C.l;
  }
  async function act(env, uid, b, t) {
    if (b.v === 0 || b.v === 1) { await commit(env, [{ update: { name: D(uid), fields: { v: bv(b.v === 1) } }, updateMask: { fieldPaths: ['v'] } }]); C = null; }
    const [d, l] = await Promise.all([getDoc(env, 'don/' + uid), liste(env, t)]);
    return { ok: true, l: l.filter(x => x.u !== uid), p: Math.max(0, ival(d, 'p')), on: bval(d, 'v') }; // le joueur lui-même : l'appli l'ajoute avec ses points à jour
  }
  return { act, vaut, note, oublie: () => { C = null; } };
}
