// CARNAGE — zombies : cinq modèles Blender (c3d/c-zombies.glb), une démarche chacun, dessinés tous ensemble (un appel pour les corps, un pour les yeux)
import * as THREE from 'three';
import { glb, lis, forme, vc } from '../glb3d.js';
import { chargeNoel, coiffe } from '../noel3d.js';

const N = 5, TAILLE = [1.5, 1.52, 1.5, 1.52, 1.45], PARTS = ['corps', 'tete', 'brasG', 'brasD', 'jambeG', 'jambeD'];
let Z = null; // [modèle][partie] → { geo: { mat, lum }, p: pivot } ; null = fichier absent, on garde les zombies en blocs
export const chargeZombies = () => Z ? Promise.resolve(true) : Promise.all([glb('c-zombies'), chargeNoel()]).then(([sc, noel]) => {
  Z = Array.from({ length: N }, (_, k) => PARTS.map(q => {
    const droit = q.endsWith('D'), n = sc.getObjectByName('z' + (k + 1) + '_' + q.replace(/[GD]$/, '')), p = n.getWorldPosition(new THREE.Vector3()), s = lis(n, {}, { pivot: p, mir: droit ? 2 : 0 }), geo = {};
    if (noel && q === 'tete') coiffe(s.mat);
    for (const m in s) geo[m === 'lum' ? 'lum' : 'mat'] = forme(s[m]);
    return { geo, p: new THREE.Vector3(droit ? -p.x : p.x, p.y, p.z) };
  }));
  return true;
}).catch(() => false);

// nb zombies ; chaque zombie garde un repère z.g (position, angle, visible) que la course déplace comme avant
export function creeFoule(scene, nb, r) {
  if (!Z || !nb) return null;
  const lot = {}; for (const q of ['mat', 'lum']) {
    let v = 0, i = 0, inst = 0; for (const M of Z) for (const P of M) if (P.geo[q]) { v += P.geo[q].attributes.position.count; i += P.geo[q].index.count; }
    inst = q === 'mat' ? nb * 6 : nb;
    const b = lot[q] = new THREE.BatchedMesh(inst, v, i, q === 'lum' ? vc('MeshBasicMaterial', {}) : vc('MeshStandardMaterial', { roughness: .82 })); b.frustumCulled = false; b.castShadow = q === 'mat'; b.ids = Z.map(M => M.map(P => P.geo[q] ? b.addGeometry(P.geo[q]) : -1)); scene.add(b);
  }
  const L = Array.from({ length: nb }, (_, k) => {
    const type = (k * 2 + (r() * 2 | 0)) % N, c = new THREE.Color().setScalar(.86 + r() * .24), g = new THREE.Object3D(); g.scale.setScalar(TAILLE[type] * (.94 + r() * .12)); g.rotation.order = 'YXZ';
    const id = PARTS.map((_, j) => { const i = lot.mat.addInstance(lot.mat.ids[type][j]); lot.mat.setColorAt(i, c); return i; });
    return { g, type, id, oeil: lot.lum.addInstance(lot.lum.ids[type][1]), vol: null, vu: true };
  });
  const o = new THREE.Object3D(), m = new THREE.Matrix4(), corps = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), un = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(); o.rotation.order = 'YXZ';
  const montre = (z, on) => { if (z.vu === on) return; z.vu = on; for (const i of z.id) lot.mat.setVisibleAt(i, on); lot.lum.setVisibleAt(z.oeil, on); };
  const pose = (z, j, M) => { lot.mat.setMatrixAt(z.id[j], M); if (j === 1) lot.lum.setMatrixAt(z.oeil, M); };

  function marche(z) { const A = allure(z), u = z.haut || 0; if (u > .02) { const s = Math.sin(z.ph * 1.3); A[0] += .42 * u; A[5] = A[5] * (1 - u) + (-1.15 + s * .45) * u; A[6] = A[6] * (1 - u) + (-1.15 - s * .45) * u; A[7] = A[7] * (1 - u) + (-.55 + s * .75) * u; A[8] = A[8] * (1 - u) + (-.55 - s * .75) * u; } return A; } // sur le muret : bras en avant, genoux levés
  function allure(z) { // angles [corps x, corps z, saut, tête x, tête z, bras g, bras d, jambe g, jambe d]
    const p = z.ph, s = Math.sin(p), c = Math.cos(p), a = Math.abs(s), l = Math.sin(p * .37 + z.type);
    if (z.type === 0) return [.10, s * .07, a * .03, .05 + l * .1, .18 + s * .10, -.12 + s * .14, .10 - s * .14, s * .52, -s * .52];
    if (z.type === 1) return [.16, -.10 + s * .10, Math.max(0, s) * .05, .10, -.34 + l * .14, -.30 + s * .10, 1.15 + s * .22, s * .60, .10 - s * .20]; // traîne une jambe, un bras ballant
    if (z.type === 2) return [-.05, s * .15, a * .05, .06, -s * .12, .25 + c * .16, .25 - c * .16, s * .36, -s * .36]; // se dandine
    if (z.type === 3) return [.14, s * .05, a * .04, .10 + l * .14, s * .06, .55 + s * .62, .55 - s * .62, s * .58, -s * .58];
    const P = p * 1.7, S = Math.sin(P); return [.34, S * .05, Math.abs(S) * .09, -.24, l * .12, -.10 - S * .75, -.10 + S * .75, S * .95, -S * .95]; // court penchée en avant
  }
  return {
    L,
    maj(dt) {
      for (const z of L) {
        if (z.dead > 0) { // percuté : les morceaux volent, rebondissent puis disparaissent
          if (!z.vol) { const d = Math.random; z.vol = { t: 0, p: PARTS.map((_, j) => ({ x: z.g.position.x, y: (Z[z.type][j].p.y) * z.g.scale.y, z: z.g.position.z, vx: (z.kx || 0) * (.35 + d() * .4) + (d() - .5) * 7, vy: 4 + d() * 8, vz: (z.kz || 0) * (.35 + d() * .4) + (d() - .5) * 7, a: d() * 6, b: d() * 6, w: (d() - .5) * 16 })) }; }
          const V = z.vol; V.t += dt; if (V.t > 2.1) { montre(z, false); continue; }
          const k = z.g.scale.x * Math.min(1, (2.1 - V.t) * 3); montre(z, true);
          V.p.forEach((b, j) => { b.vy -= 22 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .22) { b.y = .22; b.vy *= -.35; b.vx *= .6; b.vz *= .6; b.w *= .5; } b.a += b.w * dt; b.b += b.w * .7 * dt; o.position.set(b.x, b.y, b.z); o.rotation.set(b.a, b.b, 0); o.scale.setScalar(k); o.updateMatrix(); pose(z, j, o.matrix); });
          continue;
        }
        z.vol = null; montre(z, z.g.visible);
        const A = marche(z), P = Z[z.type]; z.g.updateMatrix();
        corps.compose(v.set(0, P[0].p.y + A[2], 0), q.setFromEuler(e.set(A[0], 0, A[1])), un).premultiply(z.g.matrix); pose(z, 0, corps);
        // tête et bras suivent le buste ; les jambes partent du bassin
        for (let j = 1; j < 6; j++) { const h = P[j].p, jb = j > 3; m.compose(jb ? v.set(h.x, h.y + A[2], h.z) : v.set(h.x, h.y - P[0].p.y, h.z), q.setFromEuler(j === 1 ? e.set(A[3], 0, A[4]) : e.set(A[j + 3], 0, 0)), un).premultiply(jb ? z.g.matrix : corps); pose(z, j, m); }
      }
    },
  };
}
