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
export function serieN(nom, L) { const o = new THREE.Object3D(), g = new THREE.Group(); for (const q in G[nom] || {}) { const m = new THREE.InstancedMesh(G[nom][q], mat(q), L.length); L.forEach(([x, y, z, ry = 0, s = 1], i) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(10 * s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; g.add(m); } return g; } // au fond, sans ombre portée : deux fois moins de triangles

// neige sur les faces tournées vers le haut ; f : épaisseur (0 à 1). Une matière déjà enneigée ne l'est pas deux fois.
// copie : les matières gardées d'un niveau à l'autre servent aussi aux persos, donc le décor prend une copie
const COP = new Map();
export function enneige(racine, f = .92, { sauf = [], copie = false } = {}) {
  const pose = m0 => {
    if (m0.userData.neige || sauf.includes(m0) || m0.transparent || !(m0.isMeshStandardMaterial || m0.isMeshLambertMaterial)) return m0;
    let m = m0; if (copie && m0.userData.keep) { if (COP.has(m0)) return COP.get(m0); COP.set(m0, m = m0.clone()); }
    const av = m0.onBeforeCompile, cle = 'neige' + f + av; m.userData.neige = 1; m.needsUpdate = true; m.customProgramCacheKey = () => cle;
    m.onBeforeCompile = (s, r) => { av.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float nz = smoothstep(.48, .80, dot(normal, viewMatrix[1].xyz)) * ' + f.toFixed(2) + '; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.60, .67, .78), nz);' + (m.isMeshStandardMaterial ? ' roughnessFactor = mix(roughnessFactor, .92, nz); metalnessFactor *= 1. - nz;' : '') + ' }'); };
    return m;
  };
  racine.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(pose) : pose(o.material); });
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
export function traineau(scene, s, f) { const g = objetN('n_traineau', s); if (!g) return; g.rotation.order = 'YXZ'; g.traverse(o => { o.castShadow = false; o.frustumCulled = false; }); scene.add(g); const av = scene.onBeforeRender; scene.onBeforeRender = (...a) => { av.apply(scene, a); const t = performance.now() / 1000, [x, y, z, ry, rz = 0] = f(t); g.position.set(x, y, z); g.rotation.set(Math.sin(t * 1.7) * .06, ry, rz); }; }

// bonnet de Noël ajouté aux triangles d'une tête (sac de glb3d.lis) : aucun appel de dessin de plus
export function coiffe(b, { haut = .74, k = 1.02, rx = -.10, dz = 0, rayon = 0 } = {}) {
  const h = G.n_bonnet && G.n_bonnet.mat; if (!h || !b) return; const a = [1e9, 1e9, 1e9], c = [-1e9, -1e9, -1e9]; for (let i = 0; i < b.p.length; i++) { a[i % 3] = Math.min(a[i % 3], b.p[i]); c[i % 3] = Math.max(c[i % 3], b.p[i]); }
  const r = rayon || Math.min(c[0] - a[0], c[2] - a[2]) / 2 * k, d = b.p.length / 3, v = new THREE.Vector3(), e = new THREE.Euler(rx, 0, 0), { position: P, normal: N, color: C } = h.attributes;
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
  traineau(scene, 1.5, t => { const a = t * .10; return [D.centre[0] + Math.cos(a) * 150, 46 + Math.sin(t * .5) * 4, D.centre[1] + Math.sin(a) * 150, Math.atan2(-Math.sin(a), Math.cos(a)), -.14]; });
}

// Tongkitong : la plage sous la neige, un village derrière la tour et des guirlandes lumineuses sous chaque plancher. Les persos et les objets à ramasser sont posés après : pas de neige dessus.
export function noelTong(scene, L, yAt) {
  enneige(scene, .92, { copie: true }); if (!G.n_sapin) return;
  const S = [['n_sapin', [[-12, -9, .3, 1.5], [-3.5, -13, 1, 1.25], [2.5, -17.5, 2, 1.45], [13, -18, .6, 1.6], [23.5, -17.5, 1.7, 1.45], [29.5, -12.5, .2, 1.3], [38, -10, 2.4, 1.6], [42, -16, 1, 1.8], [-17, -16, 0, 1.9]]], ['n_chalet', [[7.4, -16.5, .15, 1.05], [18.6, -16.5, -.15, 1.05], [-9, -16, .4, 1.25], [34.5, -16, -.4, 1.25]]],
    ['n_bonh', [[-3.4, -1.6, .4, 1], [29.6, -1.8, -.4, 1.1]]], ['n_tas', [[-5.6, -4, .3, 1.1], [31.8, -3.4, -.5, 1.1]]], ['n_sucre', [[-1.5, -2.4, .3, 1.25], [27.5, -2.4, Math.PI - .3, 1.25]]], ['n_lampe', [[-2.2, -6, .2, 1.1], [28.4, -6, -.2, 1.1]]], ['n_igloo', [[36, -2.8, -.6, 1]]]];
  for (const [n, P] of S) scene.add(serieN(n, P.map(([x, z, a, s]) => [x, -.04, z, a, s])));
  const B = []; for (const f of L.girders) { const nb = Math.max(2, Math.round((f.x1 - f.x0) / .95)); for (let i = 0; i <= nb; i++) { const x = f.x0 + (f.x1 - f.x0) * i / nb; B.push([x, yAt(f, x) - .46 - .13 * Math.abs(Math.sin(i * 1.047)), 1.36]); } }
  const m = new THREE.MeshBasicMaterial(), g = new THREE.InstancedMesh(new THREE.SphereGeometry(.115, 7, 5), m, B.length), o = new THREE.Object3D(), C = ['#ff4040', '#ffd84d', '#4dff88', '#5cc8ff'].map(c => new THREE.Color(c)); B.forEach((p, i) => { o.position.set(...p); o.updateMatrix(); g.setMatrixAt(i, o.matrix); g.setColorAt(i, C[i % 4]); });
  g.frustumCulled = false; g.onBeforeRender = () => m.color.setScalar(.84 + .16 * Math.sin(performance.now() / 260)); scene.add(g);
  tombe(scene, 360, [60, 56, 70], 1.35); traineau(scene, 1.7, t => [-30 + t * 5 % 90, 27 + Math.sin(t * .6) * 2, -22, Math.PI / 2]);
}
