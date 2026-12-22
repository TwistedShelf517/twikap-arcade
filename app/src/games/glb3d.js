// Modèles Blender légers (c3d/*.glb), partagés par Carnage, Tongkitong et Bolide.
// Chaque sommet porte sa couleur : teinte × ombre douce, en racine carrée. Une pièce = un seul maillage par matière, donc très peu d'appels de dessin.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const BASE = (import.meta.env && import.meta.env.BASE_URL || './') + 'c3d/', loader = new GLTFLoader(), files = {};
export const glb = name => files[name] || (files[name] = new Promise((ok, ko) => loader.load(BASE + name + '.glb', g => { g.scene.updateMatrixWorld(true); ok(g.scene); }, undefined, e => { delete files[name]; ko(e); })));

// Ajoute les triangles d'une pièce dans sac[matière]. mir : 1 = la pièce et son miroir, 2 = le miroir seul ; pivot : point pris comme origine ;
// teintes : { famille: couleur } → la famille est colorée et rangée avec la matière « mat »
export function lis(node, sac, { mir = 0, pivot = null, teintes = null } = {}) {
  const v = new THREE.Vector3(), o0 = pivot || new THREE.Vector3();
  node.traverse(o => {
    if (!o.isMesh) return;
    const f = o.material.name.replace(/^T3_/, ''), t = teintes && teintes[f], k = t ? 'mat' : f, A = o.geometry.attributes, P = A.position, N = A.normal, C = A.color, U = A.uv, I = o.geometry.index, b = sac[k] || (sac[k] = { p: [], n: [], c: [], u: [], i: [] }), r = t ? t.r : 1, g = t ? t.g : 1, l = t ? t.b : 1;
    for (const s of mir === 2 ? [-1] : mir ? [1, -1] : [1]) {
      const d = b.p.length / 3;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).sub(o0); b.p.push(s * v.x, v.y, v.z); b.n.push(s * N.getX(i), N.getY(i), N.getZ(i));
        if (C) { const x = C.getX(i), y = C.getY(i), z = C.getZ(i); b.c.push(x * x * r, y * y * g, z * z * l); }
        if (U && k === 'decal') b.u.push(s < 0 ? U.getX(i) : 1 - U.getX(i), 1 - U.getY(i)); // l'inscription se lit des deux côtés
      }
      for (let i = 0; i < I.count; i += 3) { const x = I.getX(i) + d, y = I.getX(i + 1) + d, z = I.getX(i + 2) + d; s > 0 ? b.i.push(x, y, z) : b.i.push(x, z, y); }
    }
  });
  return sac;
}
export function forme(b) {
  const g = new THREE.BufferGeometry(), F = (n, a, t) => a.length && g.setAttribute(n, new THREE.Float32BufferAttribute(a, t));
  F('position', b.p, 3); F('normal', b.n, 3); F('color', b.c, 3); F('uv', b.u, 2); g.setIndex(b.i); return g;
}
// matière à couleurs de sommets
export const vc = (T, o) => { const m = new THREE[T](Object.assign({ vertexColors: true }, o)); m.userData.keep = true; return m; };
