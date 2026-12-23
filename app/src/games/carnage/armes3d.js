// CARNAGE — armes en 3D (c3d/c-armes.glb) : montées sur la voiture, canon qui tourne, recul, et projectiles
import * as THREE from 'three';
import { glb, lis, forme, vc } from '../glb3d.js';

let A = null; const MT = {}; // nom → [[géométrie, matière]…] ; null = fichier absent, armes invisibles comme avant
const mt = k => MT[k] || (MT[k] = k === 'lum' ? vc('MeshBasicMaterial', {}) : vc('MeshStandardMaterial', k === 'metal' ? { metalness: .8, roughness: .34, envMapIntensity: 1.4 } : { roughness: .6 }));
export const chargeArmes = () => A ? Promise.resolve(true) : glb('c-armes').then(sc => { const o = {}; for (const n of sc.children.slice()) { const s = lis(n, {}); o[n.name] = Object.keys(s).map(k => [forme(s[k]), k === 'lum' || k === 'metal' ? k : 'mat']); } A = o; return true; }).catch(() => false);
const objet = n => { const g = new THREE.Group(); for (const [geo, k] of A[n]) { const m = new THREE.Mesh(geo, mt(k)); m.castShadow = k !== 'lum'; g.add(m); } return g; };
export const projectile = n => { if (!A) return null; const g = objet({ rocket: 'p_roq', homing: 'p_mis', mine: 'p_mine' }[n]); g.scale.setScalar(1.8); return g; };

const ARRIERE = { mine: 1, oil: 1 }, BOUT = { mg: [.57, .22], shotgun: [.53, .23], rocket: [.36, .31], flame: [.52, .21], homing: [.43, .375], laser: [.5, .23], mine: [0, .1], oil: [0, .1] }, TOUR = { mg_c: [0, .22, .08], homing_c: [.16, .40, -.30] };
// hauteur de la carrosserie sous un point (rayon vertical), gardée avec le modèle
const ray = new THREE.Raycaster(), HA = new THREE.Vector3(), BAS = new THREE.Vector3(0, -1, 0);
function appui(src, arriere) {
  const k = arriere ? 'poseAr' : 'poseAv', u = src.userData; if (u[k]) return u[k];
  src.updateMatrixWorld(true); const h = (x, z) => { HA.set(x, 5, z); ray.set(HA, BAS); const r = ray.intersectObject(src.getObjectByName('body') || src, true); return r.length ? r[0].point.y : 0; };
  let best = null; const Z = arriere ? [-.95, -.85, -1.05] : [-.05, -.15, -.25, .05, -.35, -.5]; for (const z of Z) { const y = Math.max(h(-.14, z), h(.14, z), h(0, z - .1), h(0, z + .1)); if (!best || y > best.y + (arriere ? .5 : .06)) best = { y, z }; }
  return u[k] = best;
}
// m : copie de la voiture ; src : modèle d'origine ; ids : armes équipées ; toutes : montre aussi celle qui n'est pas en main
export function monteArmes(m, src, ids, toutes) {
  if (!A) return null;
  const L = [], av = ids.filter(i => !ARRIERE[i]).length;
  ids.forEach((id, k) => {
    if (!A[id]) return; const ar = !!ARRIERE[id], p = appui(src, ar), g = new THREE.Group(), corps = objet(id), x = !ar && av > 1 && toutes ? (k ? -.27 : .27) : 0; g.add(corps); g.position.set(x, p.y - .01, p.z); m.add(g);
    let c = null; if (A[id + '_c']) { c = objet(id + '_c'); c.position.fromArray(TOUR[id + '_c']); corps.add(c); }
    L.push({ id, k, g, corps, c, x, y: p.y, z: p.z, recul: 0, v: 0 });
  });
  return {
    L, tir(k) { const a = L.find(q => q.k === k); if (a) a.recul = 1; },
    bout(k) { const a = L.find(q => q.k === k); if (!a) return null; const b = BOUT[a.id]; return { av: (a.z + b[0]) * 1.8, haut: (a.y + b[1]) * 1.8, cote: a.x * 1.8 }; },
    maj(dt, wi) {
      for (const a of L) {
        a.g.visible = toutes || a.k === wi; a.recul = Math.max(0, a.recul - dt * (a.id === 'mg' ? 9 : 3.2)); const e = a.recul * a.recul;
        a.corps.position.z = -e * (a.id === 'mg' ? .025 : a.id === 'laser' || a.id === 'flame' ? .015 : .11); a.corps.rotation.x = a.id === 'shotgun' ? -e * .22 : 0;
        if (a.id === 'mg') { a.v += ((a.recul > 0 ? 34 : 0) - a.v) * Math.min(1, dt * 5); a.c.rotation.z += a.v * dt; } else if (a.id === 'homing') a.c.rotation.y += dt * 2.4;
      }
    },
  };
}
