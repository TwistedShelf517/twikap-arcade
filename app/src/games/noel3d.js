// Noël dans les jeux 3D (Carnage, Tongkitong, Bolide) : neige sur tout ce qui regarde vers le ciel, flocons, et objets Blender (c3d/noel.glb, fait par art/blender/jeux3d/trois_noel.py).
import * as THREE from 'three';
import { glb, lis, forme, vc } from './glb3d.js';
import { NOEL } from './noel.js';

const G = {}, M = {}; let fait = null;
export const chargeNoel = () => !NOEL ? Promise.resolve(false) : fait || (fait = glb('noel').then(sc => { for (const n of sc.children) { const s = lis(n, {}), g = G[n.name] = {}; for (const k in s) g[k === 'lum' ? 'lum' : 'mat'] = forme(s[k]); } return true; }).catch(() => { fait = null; return false; }));
const mat = q => M[q] || (M[q] = q === 'lum' ? vc('MeshBasicMaterial', {}) : vc('MeshStandardMaterial', { roughness: .8 }));
// un objet, en mètres × s ; null si le fichier manque
export function objetN(nom, s = 1) { if (!G[nom]) return null; const g = new THREE.Group(); g.name = nom; for (const q in G[nom]) { const m = new THREE.Mesh(G[nom][q], mat(q)); m.castShadow = q === 'mat'; m.userData.shared = true; g.add(m); } g.scale.setScalar(10 * s); return g; }
// des copies en un ou deux appels de dessin : L = [[x, y, z, angle, taille]…]
export function serieN(nom, L) { const o = new THREE.Object3D(), g = new THREE.Group(); for (const q in G[nom] || {}) { const m = new THREE.InstancedMesh(G[nom][q], mat(q), L.length); L.forEach(([x, y, z, ry = 0, s = 1], i) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(10 * s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = q === 'mat'; m.frustumCulled = false; g.add(m); } return g; }

// neige sur les faces tournées vers le haut ; f : épaisseur (0 à 1). Une matière déjà enneigée ne l'est pas deux fois.
export function enneige(racine, f = .92, sauf = []) {
  racine.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) {
    if (m.userData.neige || sauf.includes(m) || m.transparent || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial)) continue;
    const av = m.onBeforeCompile, cle = 'neige' + f + av; m.userData.neige = 1; m.needsUpdate = true; m.customProgramCacheKey = () => cle;
    m.onBeforeCompile = (s, r) => { av.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float nz = smoothstep(.48, .80, dot(normal, viewMatrix[1].xyz)) * ' + f.toFixed(2) + '; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.60, .67, .78), nz);' + (m.isMeshStandardMaterial ? ' roughnessFactor = mix(roughnessFactor, .92, nz); metalnessFactor *= 1. - nz;' : '') + ' }'); };
  } });
}
// flocons autour de la caméra : un seul appel de dessin, tout se passe dans la carte graphique
export function tombe(scene, nb = 420, boite = [64, 34, 64], taille = 1) {
  const g = new THREE.BufferGeometry(), u = { t: { value: 0 }, k: { value: 1 }, o: { value: new THREE.Vector3() }, b: { value: new THREE.Vector3(...boite) } }; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nb * 3).map(Math.random), 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'uniform float t,k;uniform vec3 o,b;varying float a;void main(){float q=position.x*17.+position.z*31.;vec3 w=position*b;w.y-=t*(2.2+fract(q)*2.);w.x+=sin(t*.7+q)*1.2;w.z+=cos(t*.5+q*2.)*1.2;w=(fract((w-o)/b)-.5)*b+o;vec4 p=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(k*(.6+fract(q*3.)*.8)/max(.1,-p.z),1.,k*.10);a=smoothstep(1.,5.,-p.z)*(.55+.45*fract(q*5.));}',
    fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(1.,1.,1.,a*smoothstep(.5,.15,length(gl_PointCoord-.5)));}' }));
  m.frustumCulled = false; m.renderOrder = 2; m.onBeforeRender = (R, S, cam) => { u.t.value = performance.now() / 1000 % 3600; u.o.value.setFromMatrixPosition(cam.matrixWorld); u.k.value = R.domElement.height * .14 * taille; };
  scene.add(m); return m;
}
// le traîneau du Père Noël traverse le ciel ; f(t) → [x, y, z, cap, roulis]
export function traineau(scene, s, f) { const g = objetN('n_traineau', s); if (!g) return () => {}; g.rotation.order = 'YXZ'; g.traverse(o => { o.castShadow = false; o.frustumCulled = false; }); scene.add(g); return t => { const [x, y, z, ry, rz = 0] = f(t); g.position.set(x, y, z); g.rotation.set(Math.sin(t * 1.7) * .06, ry, rz); }; }

// bonnet de Noël ajouté aux triangles d'une tête (sac de glb3d.lis) : aucun appel de dessin de plus
export function coiffe(b, { haut = .74, k = 1.02, rx = -.10, dz = 0 } = {}) {
  const h = G.n_bonnet && G.n_bonnet.mat; if (!h || !b) return; const a = [1e9, 1e9, 1e9], c = [-1e9, -1e9, -1e9]; for (let i = 0; i < b.p.length; i++) { a[i % 3] = Math.min(a[i % 3], b.p[i]); c[i % 3] = Math.max(c[i % 3], b.p[i]); }
  const r = Math.min(c[0] - a[0], c[2] - a[2]) / 2 * k, d = b.p.length / 3, v = new THREE.Vector3(), e = new THREE.Euler(rx, 0, 0), { position: P, normal: N, color: C } = h.attributes;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).multiplyScalar(10 * r).applyEuler(e); b.p.push(v.x + (a[0] + c[0]) / 2, v.y + a[1] + (c[1] - a[1]) * haut, v.z + (a[2] + c[2]) / 2 + dz * r); v.fromBufferAttribute(N, i).applyEuler(e); b.n.push(v.x, v.y, v.z); b.c.push(C.getX(i), C.getY(i), C.getZ(i)); }
  for (const i of h.index.array) b.i.push(i + d);
}
// bois de renne sur le toit et nez rouge devant (l'avant est vers +z), placés d'après la carrosserie
export function enRenne(m) {
  if (!G.n_bois || m.getObjectByName('n_bois')) return m; m.updateMatrixWorld(true); const inv = m.matrixWorld.clone().invert(), T = new THREE.Matrix4(), v = new THREE.Vector3(), P = [];
  m.traverse(o => { if (!o.isMesh || /wheel|roue/i.test(o.name + (o.parent ? o.parent.name : ''))) return; const A = o.geometry.attributes.position; T.multiplyMatrices(inv, o.matrixWorld); for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(T); P.push([v.x, v.y, v.z]); } });
  if (!P.length) return m; const X = Math.max(...bornes(P, 0).map(Math.abs)), [z0, z1] = bornes(P, 2), y1 = bornes(P, 1)[1], L = z1 - z0, haut = P.filter(p => p[1] > y1 * .90 && Math.abs(p[0]) < X * .7), zr = haut.reduce((s, p) => s + p[2], 0) / haut.length;
  const pied = P.filter(p => Math.abs(Math.abs(p[0]) - X * .28) < X * .2 && Math.abs(p[2] - zr) < L * .12), y0 = pied.length ? Math.max(...pied.map(p => p[1])) : y1, nez = P.filter(p => Math.abs(p[0]) < X * .3 && p[1] > y1 * .26 && p[1] < y1 * .56).reduce((a, p) => p[2] > a[2] ? p : a, [0, y1 * .4, -1e9]);
  const b = objetN('n_bois', X * .56), n = objetN('n_nez', X * .30); b.position.set(0, y0 - X * .02, zr); n.position.set(0, nez[1], nez[2]); m.add(b, n); return m;
}
const bornes = (P, k) => { let a = 1e9, b = -1e9; for (const p of P) { if (p[k] < a) a = p[k]; if (p[k] > b) b = p[k]; } return [a, b]; };

// Carnage : arches lumineuses, sapins, cadeaux, bonshommes de neige… Tirages à part : le reste de la map, zombies compris, reste à la même place.
export function noelCarnage(D) {
  const { V, W, n, T, map, scene } = D, town = map.style === 'town'; if (!V.n_sapin) return; let q = 11; const R = () => (q = q * 16807 % 2147483647) / 2147483647, un = L => L[R() * L.length | 0];
  const bord = (noms, nb, off, large, s = 1, jeu = .5) => { for (let k = 0; k < nb; k++) { const i = (k + R() * .8) / nb * n | 0, c = R() < .5 ? -1 : 1, d = off + R() * large, [x, z] = D.at(i, c * (W / 2 + d)); if (T.dist(x, z) < W / 2 + d - .6) continue; D.pose(un(noms), x, !town && d > 4 && d < 8 ? .14 : 0, z, D.versRue(i, c) + (R() - .5) * jeu, s * (.88 + R() * .24)); } };
  const loin = (noms, nb, a, b, rad, s0, s1) => { for (let k = 0; k < nb; k++) { const i = R() * n | 0, c = R() < .5 ? -1 : 1, d = a + R() * (b - a), [x, z] = D.at(i, c * (W / 2 + d)); if (T.dist(x, z) < W / 2 + a - 3 || !D.free(x, z, rad)) continue; D.pose(un(noms), x, 0, z, D.versRue(i, c), s0 + R() * (s1 - s0)); } };
  for (let k = 0; k < 7; k++) { const [x, z, j] = D.at(Math.round((k + .55) / 7 * n), 0); D.pose('n_arche', x, 0, z, D.cap(j), (W / 2 + 2.7) / 11); }
  bord(['n_sapin'], 32, 3.4, 3.4); bord(['n_cad1', 'n_cad2', 'n_cad3', 'n_tas', 'n_tas'], 40, 2.7, 4, 1.25, 3); bord(['n_sucre'], 34, 2.5, 1); bord(['n_bonh'], 16, 3, 3); bord(town ? ['n_pain', 'n_suce1', 'n_suce2'] : ['n_lampe'], 22, 2.5, .8);
  loin(['n_sapinl', 'n_sapinl', 'n_sapin'], 80, 14, 90, 3, 1.1, 2); loin(['n_chalet'], 14, 17, 46, 6, 1.2, 1.7);
  const vole = traineau(scene, 1.5, t => { const a = t * .10; return [D.centre[0] + Math.cos(a) * 150, 46 + Math.sin(t * .5) * 4, D.centre[1] + Math.sin(a) * 150, Math.atan2(-Math.sin(a), Math.cos(a)), -.14]; }); D.vit.push((dt, t) => vole(t));
}
