import { t as _T_ } from '../../i18n.js';
// TONGKITONG — modèles 3D : pièces Blender (c3d/tong-*.glb), et en secours les modèles faits en code
import * as THREE from 'three';
import { glb, lis, forme, vc } from '../glb3d.js';
import { NOEL } from '../noel.js';
import { chargeNoel, coiffe, objetN } from '../noel3d.js';

// ---------- pièces Blender ----------
let T = null; // { h: héros, b: tong géante, o: objets } ; null = fichiers absents, on garde les modèles en code
export const charge = () => T ? Promise.resolve() : Promise.all([...['tong-heros', 'tong-boss', 'tong-objets'].map(glb), chargeNoel()]).then(async ([h, b, o]) => { T = { h, b, o, k: await glb('tong-basket').catch(() => null) }; }).catch(() => {});
export const pret = () => !!T, sans = () => { T = null; };
const MT = {}, mt = k => MT[k] || (MT[k] = k === 'lum' ? vc('MeshBasicMaterial', {}) : vc('MeshStandardMaterial', k === 'metal' ? { metalness: .85, roughness: .28, envMapIntensity: 1.5 } : { roughness: .62 }));
const col = c => new THREE.Color(c);
// réunit les nœuds « noms » autour du pivot du premier (cote -1 : copie en miroir) → un maillage par matière
function bloc(sc, noms, teintes, cote = 1, mat = mt, bonnet = null) {
  const piv = sc.getObjectByName(noms[0]).getWorldPosition(new THREE.Vector3()), g = new THREE.Group(), sac = {};
  for (const n of noms) { const o = sc.getObjectByName(n); if (o) lis(o, sac, { pivot: piv, teintes, mir: cote < 0 ? 2 : 0 }); }
  if (bonnet) coiffe(sac.mat, bonnet);
  for (const k in sac) { const m = new THREE.Mesh(forme(sac[k]), mat(k)); m.castShadow = m.receiveShadow = true; g.add(m); }
  g.position.set(cote * piv.x, piv.y, piv.z); return g;
}
// Noël : la tapette devient un sucre d'orge, la glace un cadeau, les tonneaux des boules de Noël ; mêmes tailles, mêmes collisions
const emb = (n, s, y = 0) => { const o = objetN(n, s); if (!o) return null; const g = new THREE.Group(); o.position.y = y; g.add(o); return g; };
const SUCRE = { tapette: () => emb('n_sucre', .42), glace: () => emb('n_cad1', .52, -.28), tonneau: () => emb('n_boule1', 1), tonneau2: () => emb('n_boule2', 1) };
const OB = {};
export const objet = n => T && (NOEL && SUCRE[n] && SUCRE[n]() || OB[n] || (OB[n] = bloc(T.o.getObjectByName(n) ? T.o : T.h, [n]))).clone();
// un seul appel de dessin pour toutes les copies d'un objet : L = [[x, y, z, angle, sx, sy, sz, couleur]…]
export function serie(n, L) {
  const src = objet(n).children, o = new THREE.Object3D(), g = new THREE.Group();
  for (const s of src) { const m = new THREE.InstancedMesh(s.geometry, s.material, L.length); L.forEach(([x, y, z, rz = 0, sx = 1, sy = 1, sz = 1, c, ry = 0], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (c) m.setColorAt(i, c); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }
  return g;
}
// planchers, échelles, poteaux, palmiers et accessoires de plage du niveau
export function decor(L, yAt) {
  const g = new THREE.Group(), P = [], E = [], Q = [], bois = L.type === 'plage' || L.type === 'jetee', teinte = { plage: '#ffffff', jetee: '#b9c4d4', ascenseurs: '#ff8ec6', rivets: '#ff5a4d' }[L.type];
  for (const f of L.girders) {
    const n = Math.max(1, Math.round(Math.hypot(f.x1 - f.x0, f.yR - f.yL))), a = Math.atan2(f.yR - f.yL, f.x1 - f.x0), dx = (f.x1 - f.x0) / n, k = Math.hypot(dx, (f.yR - f.yL) / n);
    for (let i = 0; i < n; i++) { const x = f.x0 + (i + .5) * dx, v = .93 + ((i * 37 + n * 13) % 10) * .012; P.push([x, yAt(f, x), 0, a, k, 1, 1, col(f.kind === 'goal' ? '#ffd23f' : teinte).multiplyScalar(v)]); }
    if (f.yL > 1 && L.type !== 'ascenseurs') for (let x = f.x0 + 1.5; x < f.x1; x += 8) Q.push([x, yAt(f, x) - 2.8, -1.2, 0, 1, 2.35, 1, col(bois ? '#ffffff' : '#9aa3b2')]);
  }
  for (const l of L.ladders) { const h = l.yt - l.yb, n = Math.max(2, Math.round(h / .55)), c = col(L.type === 'plage' ? '#c07a3e' : L.type === 'rivets' ? '#8fd3ff' : '#cbd5e1'); for (let i = 0; i < n; i++) { const m = (i + .5) / n; if (l.broken && m > .32 && m < .68) continue; E.push([l.x, l.yb + i * h / n, .9, 0, 1, h / n / .55, 1, c]); } }
  g.add(serie(bois ? 'sol_bois' : 'sol_acier', P)); if (E.length) g.add(serie('echelon', E)); if (Q.length) g.add(serie('poteau', Q));
  g.add(serie('palmier', [[-5, -3, 9], [-8, -9, 11], [31, -4, 10], [34, -11, 12], [-3, -14, 8], [29, -16, 9]].map(([x, z, h]) => [x, -.1, z, 0, h * .92, h, h * .92, null, x])));
  for (const [n, x, z, r, k] of [['parasol', 19.5, -5.5, .4, 1.5], ['chateau', 8.5, -4.6, .3, 1.25], ['parasol', 3.2, -8.5, -.5, 1.4]]) { const o = objet(n); o.position.set(x, 0, z); o.rotation.y = r; o.scale.setScalar(k); g.add(o); }
  return g;
}

const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, o));
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const shadowAll = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

// Forme d'une semelle de tong (vue de dessus), longueur ~1
function soleShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -.5);
  s.bezierCurveTo(.2, -.5, .24, -.28, .2, -.05);
  s.bezierCurveTo(.17, .12, .3, .3, .26, .42);
  s.bezierCurveTo(.22, .55, -.2, .56, -.25, .42);
  s.bezierCurveTo(-.3, .28, -.17, .1, -.19, -.05);
  s.bezierCurveTo(-.23, -.3, -.2, -.5, 0, -.5);
  return s;
}
export function flipflop(col = '#ec4899', strap = '#22d3ee', scale = 1) {
  const g = new THREE.Group();
  const sole = new THREE.Mesh(new THREE.ExtrudeGeometry(soleShape(), { depth: .07, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 18 }), std(col, { roughness: .8 }));
  sole.rotation.x = -Math.PI / 2; g.add(sole);
  const sm = std(strap, { roughness: .4 });
  for (const s of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, .09, -.3), new THREE.Vector3(s * .1, .16, -.12), new THREE.Vector3(s * .19, .08, .05)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, .025, 6), sm));
  }
  g.scale.setScalar(scale);
  return g;
}

// ---------- la tong géante (le boss) ----------
// Variantes du boss : couleur de la semelle / des bras / de la bride
export const BOSSES = [
  { n: _T_('Tong Rose'), sole: '#ff3d7f', strap: '#00d1ff', arm: '#ff3d7f' },
  { n: _T_('Tong Glacée'), sole: '#60a5fa', strap: '#e0f2fe', arm: '#3b82f6' },
  { n: _T_('Tong de Feu'), sole: '#f97316', strap: '#fde047', arm: '#dc2626' },
  { n: _T_('Tong Dorée'), sole: '#facc15', strap: '#7c3aed', arm: '#eab308' },
];
export function makeBoss(v = 0) {
  const B = BOSSES[v % BOSSES.length];
  if (T) {
    const g = new THREE.Group(), t = { semelle: col(B.sole), bride: col(B.strap), bras: col(B.arm) }, dore = v % 4 === 3, M = k => dore && k === 'mat' ? MT.dore || (MT.dore = vc('MeshStandardMaterial', { metalness: .35, roughness: .38, envMapIntensity: 1.4 })) : mt(k), body = bloc(T.b, ['corps', 'v' + v % 4], t, 1, M, NOEL && { haut: .965, rayon: .78, rx: 0 }); g.add(body);
    const arms = [-1, 1].map(s => bloc(T.b, ['bras_g'], t, s, M)), eyes = [-1, 1].map(s => { const e = bloc(T.b, ['oeil_g'], t, s); e.userData.x = e.position.x; return e; });
    arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * .5; }); body.add(...arms, ...eyes); return { g, body, arms, eyes };
  }
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const sole = new THREE.Mesh(new THREE.ExtrudeGeometry(soleShape(), { depth: .16, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3, curveSegments: 24 }),
    new THREE.MeshStandardMaterial({ color: B.sole, roughness: .55, map: cv(64, 256, x => { const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#ffd2e2'); x.fillStyle = gr; x.fillRect(0, 0, 64, 256); for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(160,0,60,.18)'; x.fillRect(0, i * 10, 64, 3); } }) }));
  sole.scale.set(5.2, 5.2, 4); sole.position.z = -.4; body.add(sole); // debout, face au joueur
  // bride
  const sm = std(B.strap, { roughness: .35, metalness: v === 3 ? .6 : .1 });
  for (const s of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.5, .5), new THREE.Vector3(s * .55, .9, 1.05), new THREE.Vector3(s * 1.05, .1, .55)]);
    body.add(new THREE.Mesh(new THREE.TubeGeometry(c, 20, .16, 10), sm));
  }
  const post = new THREE.Mesh(new THREE.SphereGeometry(.22, 14, 10), sm); post.position.set(0, 1.5, .55); body.add(post);
  // visage
  const eyeW = std('#ffffff', { roughness: .2 }), eyeB = std('#111111', { roughness: .2 });
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(.42, 18, 14), eyeW); e.position.set(s * .5, -.25, .45); e.scale.z = .5; body.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(.18, 12, 10), eyeB); p.position.set(s * .5, -.3, .66); body.add(p); p.userData.x = s * .5; eyes.push(p);
    const br = new THREE.Mesh(new THREE.BoxGeometry(.6, .12, .12), std('#7a0030')); br.position.set(s * .52, .22, .58); br.rotation.z = s * -.35; body.add(br);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(.42, .08, 8, 20, Math.PI), std('#5a0020')); mouth.position.set(0, -1.15, .5); body.add(mouth);
  const teeth = new THREE.Mesh(new THREE.BoxGeometry(.6, .14, .05), eyeW); teeth.position.set(0, -1.2, .55); body.add(teeth);
  // bras + mains
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 1.05, -.5, .2); body.add(sh);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 1.4, 8), std(B.arm)); arm.position.y = -.7; sh.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.26, 10, 8), std('#ffffff')); hand.position.y = -1.45; sh.add(hand);
    sh.rotation.z = s * .5; arms.push(sh);
  }
  // pieds
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(.6, .3, .9), std('#ffffff')); f.position.set(s * .55, -2.65, .3); body.add(f); }
  shadowAll(g);
  return { g, body, arms, eyes, mouth };
}

// ---------- le héros ----------
export const SKINS = [
  { id: 'base', name: _T_('Twiko'), price: 0, shirt: '#3b82f6', pants: '#1e3a8a', cap: '#ef4444', skin: '#f2c09b' },
  { id: 'surf', name: _T_('Surfeur'), price: 400, shirt: '#f97316', pants: '#0ea5e9', cap: '#facc15', skin: '#d6a07a' },
  { id: 'nuit', name: _T_('Ninja'), price: 900, shirt: '#111827', pants: '#111827', cap: '#dc2626', skin: '#f2c09b' },
  { id: 'gold', name: _T_('Doré'), price: 2500, shirt: '#eab308', pants: '#a16207', cap: '#fde047', skin: '#f5d0a8' },
  { id: 'neon', name: _T_('Néon TM'), price: 1600, shirt: '#ec4899', pants: '#22d3ee', cap: '#a855f7', skin: '#e9b48f' },
  { id: 'mika', name: _T_('Mika'), price: 1200, shirt: '#a78bfa', pants: '#4c1d95', cap: '#f472b6', skin: '#f6caa8' },
];
const chausse = leg => { const b = makeBasket(); b.scale.setScalar(.6); b.position.set(0, -.5, .08); b.visible = false; leg.add(b); return b; };
export function makeHero(skin) {
  const s = SKINS.find(k => k.id === skin) || SKINS[0];
  if (T) {
    const g = new THREE.Group(), root = new THREE.Group(), t = { haut: col(s.shirt), bas: col(s.pants), peau: col(s.skin), chapeau: col(s.cap) }, M = k => s.id === 'gold' && k === 'mat' ? MT.or || (MT.or = vc('MeshStandardMaterial', { metalness: .3, roughness: .4, envMapIntensity: 1.3 })) : mt(k), P = (n, c, bonnet) => bloc(T.h, [n, 'a_' + s.id + '_' + n], t, c, M, bonnet);
    const torso = P('torse'), head = P('tete', 1, NOEL && { haut: .74, k: 1.02 }), armL = P('bras_g'), armR = P('bras_g', -1), legL = P('jambe_g'), legR = P('jambe_g', -1), sw = objet('tapette');
    sw.position.set(-.095, -.5, .06); sw.rotation.x = Math.PI - .25; sw.scale.setScalar(.85); sw.visible = false; armR.add(sw); root.add(torso, head, armL, armR, legL, legR); g.add(root); g.scale.setScalar(1.12);
    return { g, root, head, torso, armL, armR, legL, legR, swatter: sw, basket: chausse(legR), neuf: true };
  }
  const g = new THREE.Group(), root = new THREE.Group(); g.add(root);
  const m = { shirt: std(s.shirt), pants: std(s.pants), skin: std(s.skin, { roughness: .7 }), cap: std(s.cap), dark: std('#1f2937'), glass: std('#0f172a', { roughness: .1, metalness: .6 }) };
  const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  const torso = box(.62, .62, .4, m.shirt); torso.position.y = 1.05; root.add(torso);
  const head = new THREE.Group(); head.position.y = 1.62; root.add(head);
  const hd = box(.5, .48, .46, m.skin); head.add(hd);
  const cap = box(.54, .16, .5, m.cap); cap.position.y = .27; head.add(cap);
  const visor = box(.5, .05, .28, m.cap); visor.position.set(0, .2, .32); head.add(visor);
  const glasses = box(.46, .1, .05, m.glass); glasses.position.set(0, .04, .24); head.add(glasses);
  const limb = (mat, w, h, x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); const b = box(w, h, w, mat); b.position.y = -h / 2; p.add(b); root.add(p); return p; };
  const armL = limb(m.skin, .17, .55, .41, 1.32), armR = limb(m.skin, .17, .55, -.41, 1.32);
  const legL = limb(m.pants, .22, .62, .15, .74), legR = limb(m.pants, .22, .62, -.15, .74);
  // petites tongs aux pieds
  for (const l of [legL, legR]) { const f = flipflop('#facc15', '#ef4444', .45); f.position.set(0, -.64, .05); l.add(f); }
  // tapette (arme)
  const sw = new THREE.Group(); const hdl = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1, 6), std('#a16207')); hdl.position.y = .5; sw.add(hdl);
  const net = new THREE.Mesh(new THREE.BoxGeometry(.55, .55, .06), std('#22c55e', { transparent: true, opacity: .85 })); net.position.y = 1.15; sw.add(net);
  sw.position.y = -.55; sw.visible = false; armR.add(sw);
  shadowAll(g);
  return { g, root, head, torso, armL, armR, legL, legR, swatter: sw, basket: chausse(legR) };
}

// ---------- tonneau rempli de tongs ----------
export function makeBarrel(kind = 0) {
  if (T) { const g = new THREE.Group(), roll = objet(kind === 1 ? 'tonneau2' : 'tonneau'); g.add(roll); return { g, roll }; }
  const g = new THREE.Group(), roll = new THREE.Group(); g.add(roll);
  const wood = kind === 1 ? std('#2563eb', { roughness: .5 }) : std('#a0622d', { roughness: .8, map: barrelTex() });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 1.05, 16, 1), wood); b.rotation.x = Math.PI / 2; roll.add(b);
  const band = std('#3f3f46', { metalness: .6, roughness: .4 });
  for (const z of [-.33, .33]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.56, .045, 6, 20), band); r.position.z = z; roll.add(r); }
  // des tongs qui dépassent
  const cols = ['#ec4899', '#22d3ee', '#facc15', '#4ade80'];
  for (let i = 0; i < 3; i++) { const f = flipflop(cols[(i + kind) % 4], '#ffffff', .55); f.position.set((i - 1) * .22, 0, .55); f.rotation.set(Math.PI / 2 + (i - 1) * .4, 0, (i - 1) * .5); roll.add(f); }
  shadowAll(g);
  return { g, roll };
}
let _bt = null;
function barrelTex() { return _bt || (_bt = cv(128, 64, x => { x.fillStyle = '#a0622d'; x.fillRect(0, 0, 128, 64); for (let i = 0; i < 128; i += 11) { x.fillStyle = 'rgba(60,30,10,.5)'; x.fillRect(i, 0, 2, 64); } for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '40,20,5' : '200,140,80'},.15)`; x.fillRect(Math.random() * 128, Math.random() * 64, 6, 1); } })); }

// ---------- basket (casse les tonneaux) ----------
export function makeBasket() {
  if (T && T.k) { const g = new THREE.Group(); g.add(bloc(T.k, ['basket'])); return g; }
  const g = new THREE.Group(), box = (w, h, d, c, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(c)); m.position.set(0, y, z); g.add(m); };
  box(.36, .12, .95, '#ffffff', -.24, 0); box(.32, .2, .9, '#ef4444', -.08, 0); box(.3, .26, .42, '#ef4444', .13, -.22); box(.2, .04, .3, '#ffffff', .06, .14);
  return shadowAll(g);
}

// ---------- crabe ----------
export function makeCrab() {
  if (T) { const g = objet('crabe'), legs = [objet('patte_a'), objet('patte_b')], b = NOEL && objetN('n_bonnet', .30); if (b) { b.position.set(0, .62, -.04); g.add(b); } g.add(...legs); return { g, legs }; }
  const g = new THREE.Group(), m = std('#ef4444', { roughness: .5 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(.42, 14, 10), m); b.scale.set(1.2, .6, .9); b.position.y = .35; g.add(b);
  const legs = [];
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .45, 5), m); l.position.set(s * .4, .2, (k - 1) * .22); l.rotation.z = s * 1.0; g.add(l); legs.push(l); }
    const cl = new THREE.Mesh(new THREE.SphereGeometry(.17, 10, 8), m); cl.scale.set(1.3, .8, .8); cl.position.set(s * .62, .45, .3); g.add(cl);
    const e = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), std('#ffffff')); e.position.set(s * .14, .68, .2); g.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(.04, 6, 5), std('#000')); p.position.set(s * .14, .7, .27); g.add(p);
  }
  shadowAll(g);
  return { g, legs };
}

// ---------- décor ----------
export function plankTex(col) {
  return cv(256, 64, x => {
    x.fillStyle = col; x.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 256; i += 32) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(i, 0, 2, 64); }
    for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},.08)`; x.fillRect(Math.random() * 256, Math.random() * 64, 10 + Math.random() * 20, 1); }
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, 256, 4); x.fillRect(0, 60, 256, 4);
    for (let i = 16; i < 256; i += 32) for (const y of [10, 54]) { x.fillStyle = '#555'; x.beginPath(); x.arc(i, y, 2.2, 0, 7); x.fill(); }
  });
}
export function palm(h = 7) {
  const g = new THREE.Group(), tm = std('#8b5a2b', { roughness: .9 }), lm = std('#16a34a', { roughness: .7, side: THREE.DoubleSide });
  let y = 0, x = 0;
  for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.22 - i * .012, .26 - i * .012, h / 8, 8), tm); x += .08 * i * .3; s.position.set(x, y + h / 16, 0); s.rotation.z = -.04 * i; g.add(s); y += h / 8; }
  for (let k = 0; k < 7; k++) {
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(3.2, .7, 6, 1), lm); const p = leaf.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const lx = p.getX(i); p.setY(i, p.getY(i) * (1 - Math.abs(lx) / 1.9)); p.setZ(i, -Math.pow(lx + 1.6, 2) * .12); }
    leaf.geometry.computeVertexNormals(); leaf.position.set(x + Math.cos(k / 7 * 6.28) * 1.4, y, Math.sin(k / 7 * 6.28) * 1.4); leaf.rotation.set(0, -k / 7 * 6.28, 0); leaf.rotation.order = 'YXZ'; g.add(leaf);
  }
  for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), std('#5b3a1a')); c.position.set(x + (k - 1) * .25, y - .2, .2); g.add(c); }
  return shadowAll(g);
}
