// CARNAGE — décor de la map 1 « Ville en ruines » : modèles Blender (c3d/c-imm, c-rue, c-vie), agrandis ×10
// Tout le décor fixe tient dans deux BatchedMesh (mat + lumières) : quelques appels de dessin, et ce qui est hors champ n'est pas dessiné.
import * as THREE from 'three';
import { glb, lis, forme, vc } from '../glb3d.js';

const K = 10, PI = Math.PI, IMM = { imm_a: [17.5, 14.5], imm_b: [16.5, 16.5], imm_c: [20.5, 14], imm_d: [19, 14.5], imm_e: [12.8, 12.8], imm_f: [21.5, 16.5] }, HAUT = { imm_a: 20, imm_b: 34, imm_c: 16, imm_d: 21, imm_e: 13, imm_f: 14 };
let V = null; // nœud → { mat, lum } (géométries) ; null = fichiers absents, on garde l'ancien décor
export const chargeVille = () => V ? Promise.resolve(true) : Promise.all(['c-imm', 'c-rue', 'c-vie'].map(glb)).then(L => {
  const o = {}; for (const s of L) for (const n of s.children.slice()) { const sac = lis(n, {}), g = o[n.name] = {}; for (const k in sac) { const q = k === 'lum' ? 'lum' : 'mat'; if (!g[q]) g[q] = forme(sac[k]); } }
  V = o; return true;
}).catch(() => false);

// lots d'objets fixes : pose(nom, x, y, z, angle, taille, teinte) → numéros des copies
function lots(scene) {
  const file = [], out = {};
  return {
    pose(n, x, y, z, ry = 0, s = 1, c = null, rx = 0, rz = 0) { const e = { n, x, y, z, ry, s, c, rx, rz }; file.push(e); return e; },
    fini() {
      const o = new THREE.Object3D(); o.rotation.order = 'YXZ';
      for (const lot of ['imm', 'mat', 'lum']) {
        const q = lot === 'lum' ? 'lum' : 'mat', F = file.filter(e => V[e.n][q] && (lot === 'lum' || (lot === 'imm') === e.n.startsWith('imm_'))), noms = [...new Set(F.flatMap(e => V[e.n + '_l'] && V[e.n + '_l'][q] ? [e.n, e.n + '_l'] : [e.n]))]; let nv = 0, ni = 0; for (const n of noms) { nv += V[n][q].attributes.position.count; ni += V[n][q].index.count; }
        const b = new THREE.BatchedMesh(F.length, nv, ni, q === 'lum' ? vc('MeshBasicMaterial', {}) : vc('MeshStandardMaterial', { roughness: .88 })), id = {};
        for (const n of noms) id[n] = b.addGeometry(V[n][q]);
        for (const e of F) { const i = b.addInstance(id[e.n]); o.position.set(e.x, e.y, e.z); o.rotation.set(e.rx, e.ry, e.rz); o.scale.setScalar(K * e.s); o.updateMatrix(); b.setMatrixAt(i, o.matrix); if (e.c) b.setColorAt(i, e.c); e[lot] = i; e.g = e.g || {}; e.g[lot] = [id[e.n], id[e.n + '_l'] ?? id[e.n]]; }
        b.castShadow = lot === 'mat'; b.receiveShadow = q === 'mat'; b.frustumCulled = false; b.matrixAutoUpdate = false; scene.add(b); out[lot] = b;
      }
      // ombre des immeubles : une simple boîte invisible chacun, au lieu de milliers de triangles
      const I = out.liste = file.filter(e => e.n.startsWith('imm_')), om = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), I.length);
      I.forEach((e, k) => { const [w, d] = IMM[e.n], h = HAUT[e.n] * e.s; o.position.set(e.x, h / 2, e.z); o.rotation.set(e.rx, e.ry, e.rz); o.scale.set((w - 1.6) * e.s, h, (d - 1.6) * e.s); o.updateMatrix(); om.setMatrixAt(k, o.matrix); e.loin = -1; });
      om.castShadow = true; om.frustumCulled = false; scene.add(om);
      return out;
    },
  };
}
const piece = (n, ombre = true) => { const g = new THREE.Group(); for (const q in V[n]) { const m = new THREE.Mesh(V[n][q], q === 'lum' ? vc('MeshBasicMaterial', {}) : vc('MeshStandardMaterial', { roughness: .8 })); m.castShadow = ombre && q === 'mat'; g.add(m); } g.scale.setScalar(K); return g; };

// colonnes de fumée à l'horizon et faisceau du projecteur : petits shaders, aucun coût processeur
const FUMEE = 'uniform float t;uniform vec3 c;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}' +
  'void main(){float w=.07+u.y*.34,x=(u.x-.5-(u.y*u.y)*.16+sin(u.y*7.-t*.25)*.03*u.y)/w;float d=n(vec2(u.x*7.,u.y*9.-t*.22))*.6+n(vec2(u.x*17.,u.y*21.-t*.38))*.4;float a=smoothstep(1.,.15,abs(x)+d*.55)*smoothstep(1.,.55,u.y)*smoothstep(0.,.04,u.y);gl_FragColor=vec4(mix(c*.45,c*1.05,d*.7+u.y*.4),a*.82);}';

export function decorVille({ scene, map, T, W, r, spot, take, free, fires, lamps, props }) {
  if (!V) return null;
  const { n, px, pz, tx, tz, cum, curv } = T, G = lots(scene), C = new THREE.Color(), cl = (h, s, l) => C.clone().setHSL(h, s, l), at = (i, off) => { i = ((i % n) + n) % n; return [px[i] + tz[i] * off, pz[i] - tx[i] * off, i]; };
  const teinte = () => { const v = .72 + r() * .3; return new THREE.Color(v * (.96 + r() * .1), v * (.95 + r() * .06), v * (.9 + r() * .12)); };
  const versRue = (i, s) => Math.atan2(-tz[i] * s, tx[i] * s); // la façade (+z) regarde la piste
  const droit = (i, k = 8) => { let m = 0; for (let q = -k; q <= k; q++) m = Math.max(m, Math.abs(curv[(i + q + n) % n])); return m < .006; };

  // ---------- le pont effondré qui enjambe la piste ----------
  const ponts = [];
  for (const f of [.17, .62]) for (let q = 0; q < 60; q++) { const i = (Math.round(f * n) + q) % n; if (!droit(i, 7)) continue; const s = ponts.length ? -1 : 1, a = Math.atan2(tx[i], tz[i]) + (s < 0 ? PI : 0); G.pose('pont', px[i], 0, pz[i], a, 1); for (const o of [-24, -18, -12, 12, 18, 24]) { const [x, z] = at(i, o); take(x, z, 6); } ponts.push(i); break; }

  // ---------- grues de chantier ----------
  const grues = [];
  for (let k = 0; k < 2; k++) { const p = spot(16, 34, 5); if (!p) continue; G.pose('grue', p.x, 0, p.z, r() * 6, 1); const g = piece('fleche'), c = piece('crochet'); c.scale.setScalar(1); c.position.set(2.2, .14, 0); g.add(c); g.position.set(p.x, 41, p.z); g.rotation.y = r() * 6; scene.add(g); grues.push({ g, c, ph: r() * 6 }); }

  // ---------- front de rue : immeubles serrés des deux côtés, plus hauts au second rang ----------
  const noms = Object.keys(IMM), poids = ['imm_a', 'imm_a', 'imm_c', 'imm_c', 'imm_e', 'imm_e', 'imm_b', 'imm_d', 'imm_f'];
  for (const s of [-1, 1]) {
    let d = 6 + r() * 6, av = '';
    while (d < T.L - 6) {
      let nm = poids[r() * poids.length | 0]; if (nm === av) nm = noms[(noms.indexOf(nm) + 1 + (r() * 4 | 0)) % 6]; const [lw, ld] = IMM[nm], k = .94 + r() * .16, i = Math.min(n - 1, Math.round((d + lw * k / 2) / T.L * n)), off = s * (W / 2 + 9.4 + ld * k / 2 + r() * 1.5), [x, z] = at(i, off);
      if (r() < .1) { d += 11; continue; }
      if (T.dist(x, z) < W / 2 + 7.2 + ld * k * .5 || !free(x, z, Math.min(lw, ld) * k * .46)) { d += 7; continue; }
      take(x, z, Math.min(lw, ld) * k * .5); G.pose(nm, x, -.05, z, versRue(i, s), k, teinte(), 0, r() < .12 ? (r() - .5) * .05 : 0);
      if (r() < .3) fires.push([x + (r() - .5) * 5, HAUT[nm] * k, z + (r() - .5) * 5, 1.8 + r() * 1.6]);
      if (r() < .16) props.fumees.push([x, 14 * k, z]);
      av = nm; d += lw * k + 1.2 + r() * 2.5;
    }
  }
  for (let k = 0; k < 34; k++) { const nm = ['imm_b', 'imm_a', 'imm_b', 'imm_d', 'imm_c'][k % 5], p = spot(34, 78, 11); if (p) G.pose(nm, p.x, -.05, p.z, p.face + (r() - .5) * .4, 1.05 + r() * .5, teinte(), 0, r() < .2 ? (r() - .5) * .1 : 0); }

  // ---------- mobilier de rue ----------
  const feux = [], clign = [], bord = W / 2 + 2.6, rand = (a, b) => a + (b - a) * r();
  for (let i = 6, k = 0; i < n; i += 13, k++) { const s = k % 2 ? 1 : -1, [x, z] = at(i, s * bord); if (ponts.some(p => Math.abs(p - i) < 7)) continue; const mort = r() < .3, e = G.pose('lampad', x, 0, z, versRue(i, s), 1, null, mort ? (r() - .5) * .35 : 0, mort ? (r() - .5) * .35 : 0); if (!mort) { const [lx, lz] = at(i, s * (bord - 2.7)); lamps.push([lx, 8.4, lz]); if (r() < .35) clign.push({ e, ph: r() * 9, fou: true }); } }
  for (let k = 0; k < 7; k++) { const i = ((k + .5) / 7 * n + (r() - .5) * 14) | 0, s = r() < .5 ? -1 : 1, [x, z] = at(i, s * bord), j = ((i % n) + n) % n, a = versRue(j, s); G.pose('feu', x, 0, z, a); feux.push({ r: G.pose('feu_r', x, 0, z, a), o: G.pose('feu_o', x, 0, z, a), ph: r() * 4 }); }
  // poteaux et câbles d'un côté de la rue
  const cab = [], etinc = [];
  { let pr = null; for (let i = 3, k = 0; i < n - 2; i += 17, k++) { const [x, z, j] = at(i, W / 2 + 7.2); if (T.dist(x, z) < W / 2 + 5) { pr = null; continue; } const a = Math.atan2(tx[j], tz[j]) + PI / 2, rz = (r() - .5) * .08, nv = {}; G.pose('poteau', x, 0, z, a, 1, null, 0, rz);
      for (const w of [-1.5, .8]) { const p = [x + tz[j] * w, 9.95, z - tx[j] * w]; if (pr) { const q = pr[w]; let a0 = q; const casse = r() < .12; for (let m = 1; m <= 7; m++) { const f = m / 7, y = q[1] + (p[1] - q[1]) * f - Math.sin(f * PI) * (casse ? 0 : 1.7); if (casse && m > 3) break; const b = [q[0] + (p[0] - q[0]) * f * (casse ? .35 : 1), casse ? q[1] - f * 14 : y, q[2] + (p[2] - q[2]) * f * (casse ? .35 : 1)]; cab.push(...a0, ...b); a0 = b; } if (casse) etinc.push(a0); } nv[w] = p; } pr = nv; } }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(cab, 3)); scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#191513' }))); }
  const seme = (nm, nb, a, b, rad, ry = null, s0 = .9, s1 = 1.15) => { for (let k = 0; k < nb; k++) { const p = spot(a, b, rad); if (p) G.pose(nm, p.x, nm === 'herbe' ? 0 : .02, p.z, ry == null ? r() * 6.28 : p.face + ry + (r() - .5) * .5, rand(s0, s1), nm === 'herbe' || nm === 'arbre' ? null : teinte()); } };
  const pres = (nm, nb, off, s0 = .9, s1 = 1.1) => { for (let k = 0; k < nb; k++) { const i = r() * n | 0, s = r() < .5 ? -1 : 1, o = s * (W / 2 + off + r() * 1.6), [x, z] = at(i, o); if (T.dist(x, z) < W / 2 + off - .6) continue; const e = G.pose(nm, x, off > 4 && off < 8 ? .14 : 0, z, versRue(i, s) + (r() - .5) * .4, rand(s0, s1)); if (nm === 'chevre') clign.push({ e: G.pose('chevre_l', e.x, e.y, e.z, e.ry, e.s), ph: r() * 3 }); } };
  pres('bus', 6, 5.2); pres('gravats', 26, 4.8, .7, 1.25); pres('gravats2', 34, 3.4, .6, 1.1); pres('sacs', 14, 2.8); pres('chevre', 12, 2.4, 1, 1.1); pres('kiosque', 8, 5.4); pres('borne', 16, 4.4); pres('arbre', 26, 6, .8, 1.3); pres('herbe', 150, 2.2, .7, 1.6);
  seme('gravats', 14, 12, 50, 4, null, 1, 2);
  const B = G.fini();

  // ---------- ce qui bouge ----------
  const draps = []; for (let k = 0; k < 6; k++) { const i = Math.round((k + .35) / 6 * n) % n; if (!droit(i, 4) || ponts.some(p => Math.abs(p - i) < 9)) continue; const g = piece('drap'); g.scale.set((W + 11) / 1.8, K, K); g.position.set(px[i], 11.2 + r() * 2, pz[i]); g.rotation.order = 'YXZ'; g.rotation.y = Math.atan2(tx[i], tz[i]); scene.add(g); draps.push({ g, ph: r() * 6 }); }
  let cx = 0, cz = 0; for (let i = 0; i < n; i++) { cx += px[i] / n; cz += pz[i] / n; }
  const heli = piece('helico', false), pale = piece('pale', false); pale.scale.setScalar(1); heli.add(pale); scene.add(heli); heli.rotation.order = 'YXZ';
  const cone = new THREE.Mesh(new THREE.ConeGeometry(9, 60, 20, 1, true).translate(0, -30, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, vertexShader: 'varying float y;void main(){y=-position.y/60.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;void main(){gl_FragColor=vec4(1.,.92,.7,.16*(1.-y));}' })); scene.add(cone);
  const nC = 18, cc = new THREE.InstancedMesh(V.corbeau_c.mat, vc('MeshStandardMaterial', { roughness: .9 }), nC), ca = new THREE.InstancedMesh(V.corbeau_a.mat, vc('MeshStandardMaterial', { roughness: .9, side: THREE.DoubleSide }), nC * 2); cc.frustumCulled = ca.frustumCulled = false; scene.add(cc, ca);
  const vols = [[cx, 30, cz, 60], [px[n * .3 | 0], 22, pz[n * .3 | 0], 26], [px[n * .72 | 0], 24, pz[n * .72 | 0], 30]], oi = Array.from({ length: nC }, (_, k) => ({ v: vols[k % 3], a: r() * 6.28, d: .7 + r() * .6, h: r() * 9, s: .16 + r() * .07, f: 8 + r() * 4 }));
  const nP = 26, pap = new THREE.InstancedMesh(new THREE.PlaneGeometry(.42, .56), new THREE.MeshStandardMaterial({ color: '#d9cdb4', roughness: 1, side: THREE.DoubleSide }), nP), pa = Array.from({ length: nP }, () => ({ x: (r() - .5) * 80, y: r() * 5, z: (r() - .5) * 80, a: r() * 6, v: 3 + r() * 4 })); pap.frustumCulled = false; scene.add(pap);
  const uF = { t: { value: 0 }, c: { value: new THREE.Color('#5a4540') } }, col = [];
  for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + r() * .6, d = 330 + r() * 160, m = new THREE.Mesh(new THREE.PlaneGeometry(190, 260).translate(0, 128, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: uF, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: FUMEE })); m.position.set(cx + Math.cos(a) * d, 0, cz + Math.sin(a) * d); m.renderOrder = -.5; scene.add(m); col.push(m); }
  const o = new THREE.Object3D(), q0 = new THREE.Object3D(); q0.rotation.order = o.rotation.order = 'YXZ'; let hs = 0, ls = -1;

  return function anime(dt, t, mx, mz, fx) {
    for (const g of grues) { g.g.rotation.y = g.ph + Math.sin(t * .09 + g.ph) * 1.3; g.c.rotation.z = Math.sin(t * .8 + g.ph) * .05; }
    for (const d of draps) d.g.rotation.x = Math.sin(t * 1.7 + d.ph) * .16 + Math.sin(t * 3.9 + d.ph) * .05;
    const a = t * .13, hx = cx + Math.cos(a) * 120, hz = cz + Math.sin(a) * 105; heli.position.set(hx, 52 + Math.sin(t * .5) * 3, hz); heli.rotation.set(.16, Math.atan2(-Math.sin(a) * 120, Math.cos(a) * 105), -.12); pale.rotation.y += dt * 26;
    cone.position.set(hx, heli.position.y - 1.6, hz); cone.rotation.set(Math.sin(t * .6) * .32, 0, Math.cos(t * .43) * .32);
    for (let k = 0; k < nC; k++) { const b = oi[k], w = b.a + t * b.s * (26 / b.v[3] + .5), R = b.v[3] * b.d; o.position.set(b.v[0] + Math.cos(w) * R, b.v[1] + b.h + Math.sin(t * .7 + k) * 1.5, b.v[2] + Math.sin(w) * R); o.rotation.set(0, Math.atan2(-Math.sin(w), Math.cos(w)), -.3); o.scale.setScalar(K * 1.3); o.updateMatrix(); cc.setMatrixAt(k, o.matrix);
      const bat = Math.sin(t * b.f + k) * .7 * (Math.sin(t * .4 + k * 2) > -.3 ? 1 : .12) + .12; for (const s of [0, 1]) { q0.rotation.set(0, s * PI, bat); q0.position.set(0, .008, 0); q0.updateMatrix(); ca.setMatrixAt(k * 2 + s, q0.matrix.premultiply(o.matrix)); } }
    cc.instanceMatrix.needsUpdate = ca.instanceMatrix.needsUpdate = true;
    for (let k = 0; k < nP; k++) { const p = pa[k]; p.x += p.v * dt; p.z += p.v * .5 * dt; p.y = Math.max(.1, p.y + Math.sin(t * 1.3 + k * 1.7) * dt * 1.6); if (p.y > 7) p.y = 7; const w = v => ((v % 80) + 120) % 80 - 40; o.position.set(mx + w(p.x - mx), p.y, mz + w(p.z - mz)); o.rotation.set(t * 2.3 + k, t * 1.1 + p.a, k); o.scale.setScalar(1); o.updateMatrix(); pap.setMatrixAt(k, o.matrix); } pap.instanceMatrix.needsUpdate = true;
    uF.t.value = t; for (const m of col) m.rotation.y = Math.atan2(mx - m.position.x, mz - m.position.z);
    // immeubles : version légère au-delà de 95 m
    if (t > ls) { ls = t + .25; for (const e of B.liste) { const l = Math.hypot(e.x - mx, e.z - mz) > (e.loin ? 88 : 102) ? 1 : 0; if (l !== e.loin) { e.loin = l; B.imm.setGeometryIdAt(e.imm, e.g.imm[l]); if (e.lum != null) B.lum.setGeometryIdAt(e.lum, e.g.lum[l]); } } }
    hs -= dt; if (hs <= 0) { hs = .09; // feux et lampes : dix fois par seconde suffisent
      for (const f of feux) { const on = (t + f.ph) % 1.4 < .7; B.lum.setVisibleAt(f.r.lum, on); B.lum.setVisibleAt(f.o.lum, !on); }
      for (const c of clign) B.lum.setVisibleAt(c.e.lum, c.fou ? Math.sin(t * 23 + c.ph) + Math.sin(t * 2.1 + c.ph) > -.5 : (t + c.ph) % 1 < .5);
      if (fx) for (const e of etinc) if (Math.abs(e[0] - mx) + Math.abs(e[2] - mz) < 110 && Math.random() < .08) fx.sparks(e[0], e[1], e[2], 0, 0, 7); }
  };
}
