import { t as _T_ } from '../../i18n.js';
// CARNAGE — voitures : modèles Blender légers (c3d/<nom>.glb), et en secours des voitures construites en code
// Même repère que les anciens modèles : avant vers +z, haut +y, roues nommées « wheel-front-left »…, nœud « body ».
import * as THREE from 'three';
import { lis, forme, vc } from '../glb3d.js';

const PI = Math.PI;
const cache = {};

// ---------- matériaux partagés ----------
const M = {};
function mats() {
  if (M.glass) return M;
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0x0c1219, metalness: .2, roughness: .06, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.6 });
  M.glass.userData.keep = true;
  M.chrome = new THREE.MeshStandardMaterial({ color: 0xd8dde2, metalness: 1, roughness: .16 }); M.chrome.userData.keep = true;
  M.rubber = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: .92, map: treadTex() }); M.rubber.userData.keep = true;
  M.plastic = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: .62 }); M.plastic.userData.keep = true;
  M.dark = new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: .8 }); M.dark.userData.keep = true;
  M.rim = new THREE.MeshStandardMaterial({ color: 0xb9bec4, metalness: .9, roughness: .28 }); M.rim.userData.keep = true;
  M.rimDark = new THREE.MeshStandardMaterial({ color: 0x2a2c30, metalness: .8, roughness: .35 }); M.rimDark.userData.keep = true;
  M.disc = new THREE.MeshStandardMaterial({ color: 0x6a6d72, metalness: .8, roughness: .45 }); M.disc.userData.keep = true;
  M.head = new THREE.MeshStandardMaterial({ color: 0xf4f7ff, emissive: 0xdfe8ff, emissiveIntensity: .55, roughness: .15, metalness: .2 }); M.head.userData.keep = true;
  M.tail = new THREE.MeshBasicMaterial({ color: 0x550000 }); M.tail.userData.keep = true; M.tail.userData.tail = true;
  M.amber = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0xf59e0b, emissiveIntensity: .35, roughness: .3 }); M.amber.userData.keep = true;
  M.plate = new THREE.MeshStandardMaterial({ map: plateTex(), roughness: .5 }); M.plate.userData.keep = true;
  M.red = new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: 1.4 }); M.red.userData.keep = true;
  M.blue = new THREE.MeshStandardMaterial({ color: 0x2050ff, emissive: 0x1040ff, emissiveIntensity: 1.4 }); M.blue.userData.keep = true;
  M.neon = new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x22d3ee, emissiveIntensity: 1.6 }); M.neon.userData.keep = true;
  return M;
}
const paint = (c, o = {}) => { const m = new THREE.MeshPhysicalMaterial({ color: c, metalness: o.metal ?? .45, roughness: o.rough ?? .32, clearcoat: o.cc ?? 1, clearcoatRoughness: .08, envMapIntensity: 1.25 }); m.userData.keep = true; m.userData.paint = true; return m; };

// ---------- textures dessinées ----------
function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function treadTex() { const t = canvas(256, 32, (x, w, h) => { x.fillStyle = '#1a1a1c'; x.fillRect(0, 0, w, h); x.fillStyle = '#0c0c0d'; for (let i = 0; i < w; i += 8) { x.fillRect(i, 3, 3, h - 6); x.fillRect(i + 4, h / 2 - 2, 4, 4); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function plateTex() { return canvas(128, 32, (x, w, h) => { x.fillStyle = '#f2f2ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#1e3a8a'; x.fillRect(0, 0, 14, h); x.fillRect(w - 14, 0, 14, h); x.fillStyle = '#111'; x.font = '700 20px Arial'; x.textAlign = 'center'; x.fillText('TW-517-K', w / 2, 23); }); }
function decalTex(kind, col) {
  return canvas(512, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    if (kind === 'police') { x.fillStyle = '#f8fafc'; x.beginPath(); x.moveTo(w * .22, 0); x.lineTo(w * .78, 0); x.lineTo(w * .74, h); x.lineTo(w * .26, h); x.fill(); x.fillStyle = '#0f172a'; x.font = '900 46px Arial'; x.textAlign = 'center'; x.fillText(_T_('POLICE'), w / 2, h * .62); x.fillStyle = '#1d4ed8'; x.fillRect(0, h * .78, w, 10); }
    if (kind === 'taxi') { for (let i = 0; i < 32; i++) { x.fillStyle = (i % 2) ? '#111' : '#fafafa'; x.fillRect(i * 16, h * .42, 16, 10); x.fillStyle = (i % 2) ? '#fafafa' : '#111'; x.fillRect(i * 16, h * .42 + 10, 16, 10); } }
    if (kind === 'amb') { // cœur et battement
      const cx = w * .5, cy = h * .5; x.fillStyle = '#dc2626'; x.fillRect(0, cy - 11, w, 22); x.fillStyle = '#1d4ed8'; x.fillRect(0, cy + 16, w, 7); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, 60, 0, 7); x.fill();
      x.fillStyle = '#dc2626'; x.beginPath(); x.moveTo(cx, cy + 44); x.bezierCurveTo(cx - 76, cy - 6, cx - 40, cy - 56, cx, cy - 20); x.bezierCurveTo(cx + 40, cy - 56, cx + 76, cy - 6, cx, cy + 44); x.fill();
      x.strokeStyle = '#fff'; x.lineWidth = 6; x.lineJoin = x.lineCap = 'round'; x.beginPath(); for (const [a, b] of [[-40, 0], [-18, 0], [-9, -17], [4, 18], [13, 0], [40, 0]]) x.lineTo(cx + a, cy + b); x.stroke(); }
    if (kind === 'stripe') { x.fillStyle = col || '#fafafa'; x.fillRect(0, h * .55, w, 14); x.fillRect(0, h * .55 + 20, w, 5); x.fillStyle = '#fafafa'; x.beginPath(); x.arc(w * .55, h * .38, 30, 0, 7); x.fill(); x.fillStyle = '#111'; x.font = '900 38px Arial'; x.textAlign = 'center'; x.fillText('17', w * .55, h * .38 + 13); }
    if (kind === 'neon') { x.strokeStyle = '#22d3ee'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, h * .7); x.lineTo(w * .7, h * .55); x.lineTo(w, h * .55); x.stroke(); }
    if (kind === 'garbage') { x.fillStyle = '#86efac'; x.fillRect(0, h * .62, w, 14); x.fillStyle = '#fafafa'; x.font = '900 34px Arial'; x.fillText(_T_('PROPRETÉ'), 30, h * .5); }
    if (kind === 'delivery') { x.fillStyle = '#f97316'; x.fillRect(0, h * .62, w, 18); x.fillStyle = '#1f2937'; x.font = '900 40px Arial'; x.fillText(_T_('TWIKAP EXPRESS'), 24, h * .5); }
  });
}

// ---------- géométries ----------
// Profil latéral (z, y) → volume extrudé sur la largeur, bords arrondis, centré en x
function extrude(pts, width, bev, mat, segs = 3) {
  const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]));
  const d = Math.max(.01, width - bev * 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: segs, curveSegments: 12, steps: 1 });
  g.translate(0, 0, -d / 2); g.rotateY(-PI / 2); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}
function arcPts(cz, cy, r, a0, a1, n = 10) { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cz + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; }
function box(w, h, d, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; return m; }
function rbox(w, h, d, r, mat) { // boîte aux coins arrondis (vue de face)
  const s = new THREE.Shape(), x0 = -w / 2, y0 = -h / 2; r = Math.min(r, w / 2, h / 2);
  s.moveTo(x0 + r, y0); s.lineTo(x0 + w - r, y0); s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r); s.lineTo(x0 + w, y0 + h - r); s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h); s.lineTo(x0 + r, y0 + h); s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: Math.min(.012, d / 3), bevelSize: Math.min(.01, r / 2), bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -d / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; return m;
}
// Panneau plat suivant un polygone (pour les vitres latérales, décors)
function panel(pts, mat) { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new THREE.ShapeGeometry(s, 8); g.rotateY(-PI / 2); return new THREE.Mesh(g, mat); }
// Quadrilatère entre 4 points 3D (pare-brise, lunette)
function quad(a, b, c, d, mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.material.side = THREE.DoubleSide; return m; }

// ---------- roue : pneu (profil tourné), jante à branches, disque ----------
const wheelGeo = {};
function wheel(r, w, style) {
  const k = r + '|' + w + '|' + style;
  if (!wheelGeo[k]) {
    const prof = [], ri = r * .64;
    prof.push(new THREE.Vector2(ri, -w / 2)); prof.push(new THREE.Vector2(r * .9, -w / 2)); prof.push(new THREE.Vector2(r * .985, -w * .42)); prof.push(new THREE.Vector2(r, -w * .2));
    prof.push(new THREE.Vector2(r, w * .2)); prof.push(new THREE.Vector2(r * .985, w * .42)); prof.push(new THREE.Vector2(r * .9, w / 2)); prof.push(new THREE.Vector2(ri, w / 2));
    const tire = new THREE.LatheGeometry(prof, 28); tire.rotateZ(PI / 2);
    const face = new THREE.CylinderGeometry(ri * .98, ri * .98, w * .5, 24, 1); face.rotateZ(PI / 2);
    const hub = new THREE.CylinderGeometry(ri * .2, ri * .24, w * .62, 12); hub.rotateZ(PI / 2);
    const disc = new THREE.CylinderGeometry(ri * .78, ri * .78, w * .2, 20); disc.rotateZ(PI / 2);
    const spoke = new THREE.BoxGeometry(w * .12, ri * .86, ri * .2);
    wheelGeo[k] = { tire, face, hub, disc, spoke };
  }
  const G = wheelGeo[k], g = new THREE.Group(), m = mats();
  const t = new THREE.Mesh(G.tire, m.rubber); t.castShadow = true; g.add(t);
  const d = new THREE.Mesh(G.disc, m.disc); d.position.x = 0; g.add(d);
  const rimM = style === 'dark' ? m.rimDark : m.rim;
  for (const sx of [-1, 1]) {
    const f = new THREE.Mesh(G.face, m.dark); f.scale.x = .4; f.position.x = sx * w * .22; g.add(f);
    const n = style === 'sport' ? 10 : style === 'truck' ? 6 : 5;
    for (let i = 0; i < n; i++) { const s = new THREE.Mesh(G.spoke, rimM); s.position.x = sx * w * .3; s.rotation.x = i / n * PI * 2; s.translateY(r * .64 * .44); g.add(s); }
    const h = new THREE.Mesh(G.hub, m.chrome); g.add(h);
  }
  return g;
}

// ---------- caractéristiques des modèles ----------
// L longueur, W largeur, wr rayon des roues, zf/zb essieux, gc garde au sol, sh hauteur d'épaule,
// hood/deck hauteurs du capot et du coffre, cab [début pare-brise, haut pare-brise, haut lunette, bas lunette], roof hauteur du toit
const SPEC = {
  sedan: { L: 2.62, W: 1.48, wr: .26, zf: .82, zb: -.8, gc: .14, sh: .7, nose: .48, hood: .68, deck: .72, cab: [.4, 0, -.64, -.94], roof: 1.18, col: 0x3b5bdb, kind: 'car' },
  'sedan-sports': { L: 2.76, W: 1.52, wr: .27, zf: .88, zb: -.86, gc: .1, sh: .62, nose: .4, hood: .6, deck: .66, cab: [.26, -.14, -.6, -1.06], roof: 1.02, col: 0xc1121f, kind: 'car', wheel: 'sport', spoiler: .08 },
  'hatchback-sports': { L: 2.52, W: 1.44, wr: .26, zf: .82, zb: -.8, gc: .12, sh: .68, nose: .46, hood: .64, deck: .86, cab: [.34, -.06, -.86, -1.16], roof: 1.14, col: 0xf59e0b, kind: 'car', wheel: 'sport', spoiler: .05 },
  taxi: { L: 2.64, W: 1.48, wr: .26, zf: .84, zb: -.82, gc: .14, sh: .7, nose: .48, hood: .68, deck: .72, cab: [.4, 0, -.66, -.96], roof: 1.18, col: 0xfacc15, kind: 'car', decal: 'taxi', taxi: true },
  police: { L: 2.86, W: 1.52, wr: .27, zf: .92, zb: -.88, gc: .14, sh: .72, nose: .5, hood: .7, deck: .74, cab: [.38, -.02, -.72, -1.02], roof: 1.2, col: 0x111827, kind: 'car', decal: 'police', bar: 'police', wheel: 'dark' },
  suv: { L: 2.62, W: 1.54, wr: .31, zf: .84, zb: -.82, gc: .24, sh: .9, nose: .64, hood: .86, deck: .9, cab: [.5, .18, -1.04, -1.16], roof: 1.44, col: 0x4d7c0f, kind: 'car', rails: true, wheel: 'truck' },
  'suv-luxury': { L: 2.78, W: 1.56, wr: .31, zf: .9, zb: -.88, gc: .22, sh: .88, nose: .64, hood: .84, deck: .9, cab: [.46, .14, -1.06, -1.2], roof: 1.4, col: 0x1f2937, kind: 'car', rails: true },
  race: { L: 2.66, W: 1.5, wr: .27, zf: .76, zb: -.88, gc: .08, sh: .6, nose: .34, hood: .58, deck: .62, cab: [.08, -.3, -.62, -.96], roof: .96, col: 0xe11d48, kind: 'car', wheel: 'sport', decal: 'stripe', wing: true },
  'race-future': { L: 2.7, W: 1.54, wr: .27, zf: .78, zb: -.9, gc: .07, sh: .56, nose: .26, hood: .54, deck: .6, cab: [.22, -.24, -.72, -1.0], roof: .9, col: 0xe5e7eb, kind: 'car', wheel: 'dark', decal: 'neon', fins: true, canopy: true },
  van: { L: 2.82, W: 1.52, wr: .27, zf: 1.02, zb: -.86, gc: .16, sh: .84, nose: .6, hood: .8, deck: 1.38, cab: [.92, .5, -1.32, -1.38], roof: 1.5, col: 0xe5e7eb, kind: 'van' },
  ambulance: { L: 2.98, W: 1.56, wr: .28, zf: 1.06, zb: -.88, gc: .18, sh: .86, nose: .62, hood: .82, deck: 1.5, cab: [.94, .5, .34, .3], roof: 1.5, col: 0xf8fafc, kind: 'box', box: 1.64, decal: 'amb', bar: 'amb' },
  delivery: { L: 3.02, W: 1.56, wr: .29, zf: 1.08, zb: -.88, gc: .18, sh: .86, nose: .62, hood: .82, deck: 1.6, cab: [.96, .52, .36, .32], roof: 1.5, col: 0xf1f5f9, kind: 'box', box: 1.72, decal: 'delivery' },
  truck: { L: 2.98, W: 1.54, wr: .31, zf: .92, zb: -.84, gc: .24, sh: .9, nose: .66, hood: .88, deck: .92, cab: [.46, .14, -.3, -.34], roof: 1.44, col: 0x9a3412, kind: 'pickup', wheel: 'truck' },
  'garbage-truck': { L: 3.44, W: 1.62, wr: .32, zf: 1.14, zb: -.64, gc: .24, sh: .92, nose: .7, hood: .92, deck: 1.7, cab: [1.16, .74, .52, .48], roof: 1.58, col: 0xf8fafc, kind: 'box', box: 1.88, decal: 'garbage', boxCol: 0x15803d, wheel: 'truck' },
  firetruck: { L: 3.44, W: 1.62, wr: .32, zf: 1.14, zb: -.64, gc: .24, sh: .92, nose: .7, hood: .92, deck: 1.4, cab: [1.16, .74, .52, .48], roof: 1.58, col: 0xb91c1c, kind: 'box', box: 1.52, bar: 'amb', wheel: 'truck' },
};
export const PROC_CARS = Object.keys(SPEC);

export function buildCar(name) {
  if (cache[name]) return cache[name];
  const S = SPEC[name]; if (!S) return null;
  const m = mats(), root = new THREE.Group(), body = new THREE.Group(); body.name = 'body'; root.add(body);
  const { L, W, wr, zf, zb } = S, bev = .06, hl = L / 2 - bev, gc = S.gc + bev, col = paint(S.col, S.paintOpt);
  const ar = wr + .045 + bev, Sh = S.sh - bev, Hood = S.hood - bev, Deck = S.deck - bev, Nose = S.nose;
  // --- carrosserie basse : profil avec passages de roue ---
  const P = [];
  P.push([-hl + .12, gc]);
  const capB = Math.min(Deck, Sh) - .05, capF = Math.min(Hood, Sh) - .05;
  const arch = (cz, cap) => arcPts(cz, wr, ar, PI, 0, 14).map(([z, y]) => [z, Math.min(y, cap)]);
  P.push([zb - ar, gc], ...arch(zb, capB), [zb + ar, gc]);
  P.push([zf - ar, gc], ...arch(zf, capF), [zf + ar, gc]);
  P.push([hl - .1, gc], [hl, gc + .1], [hl + .01, Nose], [hl - .06, Nose + (Hood - Nose) * .55], [hl - .22, Hood]);
  const ws = S.cab[0], wt = S.cab[1], rt = S.cab[2], rb = S.cab[3];
  if (S.kind === 'car') {
    P.push([ws + .06, Hood + .03], [ws, Sh + .02], [rb, Deck], [-hl + .2, Deck - .02], [-hl + .03, Deck - .1], [-hl, Deck - .3], [-hl, gc + .12]);
  } else if (S.kind === 'pickup') {
    P.push([ws + .06, Hood + .02], [ws, Sh], [-hl + .06, Deck], [-hl, Deck - .1], [-hl, gc + .12]);
  } else { // van / fourgon : la caisse monte jusqu'au toit à l'arrière
    P.push([ws + .04, Hood + .02], [ws, Sh], [-hl + .05, Sh], [-hl, Sh - .1], [-hl, gc + .12]);
  }
  const lower = extrude(P, W, bev, col); body.add(lower);
  // --- habitacle (montants couleur carrosserie) + vitres ---
  const Wg = W - .2, gb = .06;
  let G;
  const Rf = S.roof - gb, Sb = S.sh - .04;
  if (S.kind === 'van') G = [[ws, Sb], [wt, Rf - .02], [rt, Rf], [rb - .02, Sb]];
  else G = [[ws, Sb], [wt, Rf], [rt, Rf], [rb, Sb]];
  const cabin = extrude(G, Wg, gb, S.canopy ? m.glass : col, 2); body.add(cabin);
  if (!S.canopy) {
    // pare-brise et lunette : légèrement en avant de l'habitacle
    const wx = Wg / 2 - .05, off = gb + .006;
    const glassOn = (A, B, t0, t1) => { const dz = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dz, dy), nz = dy / l * off, ny = -dz / l * off;
      const p0 = [A[0] + dz * t0 + nz, A[1] + dy * t0 + ny], p1 = [A[0] + dz * t1 + nz, A[1] + dy * t1 + ny];
      body.add(quad([-wx, p0[1], p0[0]], [wx, p0[1], p0[0]], [wx, p1[1], p1[0]], [-wx, p1[1], p1[0]], m.glass)); };
    glassOn(G[0], G[1], .06, .94);
    if (S.kind === 'car' || S.kind === 'van') glassOn(G[2], G[3], .08, .92);
    // vitres latérales : contour de l'habitacle rétréci, coupé par le montant central
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const y0 = Sb + .1, y1 = Rf - .04;
    const tAt = (a, b, y) => (y - a[1]) / (b[1] - a[1]);
    const f0 = lerp(G[0], G[1], tAt(G[0], G[1], y0) + .06), f1 = lerp(G[0], G[1], tAt(G[0], G[1], y1) - .02);
    const r0 = lerp(G[3], G[2], tAt(G[3], G[2], y0) + .06), r1 = lerp(G[3], G[2], tAt(G[3], G[2], y1) - .02);
    const zMid = (f1[0] + r1[0]) / 2 + .05, pw = .07;
    const winF = [[f0[0], y0], [f1[0], y1], [zMid + pw, y1], [zMid + pw, y0]];
    const winR = S.kind === 'box' ? null : [[zMid - pw, y0], [zMid - pw, y1], [r1[0], y1], [r0[0], y0]];
    for (const sx of [-1, 1]) {
      for (const wpts of [winF, winR]) { if (!wpts) continue; const p = panel(wpts, m.glass); p.position.x = sx * (Wg / 2 + .004); body.add(p); }
      body.add(box(.012, .022, Math.abs(f0[0] - (winR ? r0[0] : zMid)) + .04, m.dark, sx * (Wg / 2 + .008), y0 - .012, (f0[0] + (winR ? r0[0] : zMid)) / 2));
    }
  }
  // toit : galerie, gyrophares, enseigne taxi
  if (S.rails) for (const sx of [-1, 1]) body.add(box(.05, .05, (G[1][0] - G[2][0]) * .9, m.chrome, sx * (Wg / 2 - .06), S.roof + .06, (G[1][0] + G[2][0]) / 2));
  if (S.bar) {
    const zc = S.kind === 'box' ? (G[1][0] + G[2][0]) / 2 + .1 : (G[1][0] + G[2][0]) / 2;
    const base = box(Wg * .7, .06, .2, m.plastic, 0, S.roof + .05, zc); body.add(base);
    body.add(box(Wg * .33, .08, .18, m.red, -Wg * .18, S.roof + .11, zc), box(Wg * .33, .08, .18, S.bar === 'police' ? m.blue : m.red, Wg * .18, S.roof + .11, zc));
  }
  if (S.taxi) { const sg = rbox(.5, .16, .14, .04, paint(0xfef08a, { metal: 0, rough: .4 })); sg.position.set(0, S.roof + .1, (G[1][0] + G[2][0]) / 2); body.add(sg); }
  // fourgon : caisse arrière
  if (S.kind === 'box') {
    const bz0 = G[2][0] - .06, bz1 = -hl, bh = S.box, bm = S.boxCol ? paint(S.boxCol, { metal: .1, rough: .5 }) : paint(S.col, { metal: .1, rough: .45 });
    const cargo = extrude([[bz1, gc + .2], [bz0, gc + .2], [bz0, bh], [bz1, bh]], W + .04, .05, bm, 2); body.add(cargo);
    body.add(box(W + .06, .05, bz0 - bz1, m.plastic, 0, gc + .22, (bz0 + bz1) / 2));
  }
  // benne du pick-up (fond sombre + rebords)
  if (S.kind === 'pickup') {
    const bz0 = G[3][0] - .08, bz1 = -hl + .1;
    body.add(box(W - .22, .02, bz0 - bz1, m.dark, 0, S.deck + .005, (bz0 + bz1) / 2));
    body.add(box(W - .1, .07, .06, col, 0, S.deck + .1, bz0 + .02));
  }
  // --- avant : phares, calandre, pare-chocs, plaque ---
  const fz = hl + bev + .01, rz = -hl - bev - .005, ny = Nose + (Hood - Nose) * .3;
  for (const sx of [-1, 1]) {
    const hlp = rbox(W * .24, .085, .06, .03, m.head); hlp.position.set(sx * W * .32, ny, fz - .03); hlp.rotation.x = -.15; body.add(hlp);
    const am = rbox(.07, .04, .04, .015, m.amber); am.position.set(sx * W * .46, ny - .01, fz - .06); body.add(am);
    const tl = rbox(W * .2, .07, .05, .025, m.tail); tl.position.set(sx * W * .33, S.kind === 'car' ? S.deck - .2 : S.kind === 'pickup' ? S.deck - .14 : S.sh * .75, rz); body.add(tl);
  }
  const gr = rbox(W * .32, .1, .05, .03, m.dark); gr.position.set(0, ny - .03, fz - .02); body.add(gr);
  for (let i = 0; i < 3; i++) body.add(box(W * .28, .008, .01, m.chrome, 0, ny - .06 + i * .03, fz + .01));
  body.add(box(W + .03, .13, .16, m.plastic, 0, S.gc + .12, fz - .06), box(W + .03, .13, .16, m.plastic, 0, S.gc + .12, rz + .06));
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(.34, .085), m.plate); pf.position.set(0, S.gc + .13, fz + .025); body.add(pf);
  const pb = pf.clone(); pb.position.set(0, S.gc + .15, rz - .025); pb.rotation.y = PI; body.add(pb);
  // rétroviseurs, poignées, bas de caisse, lignes de portes
  for (const sx of [-1, 1]) {
    const mz = G[0][0] - .08, mir = rbox(.07, .08, .13, .025, col); mir.position.set(sx * (W / 2 + .06), S.sh + .08, mz); body.add(mir);
    body.add(box(.06, .02, .02, m.plastic, sx * (W / 2 + .02), S.sh + .03, mz + .02));
    body.add(box(.02, .07, Math.max(.1, (zf - zb) - ar * 2 + .12), m.plastic, sx * (W / 2 + .006), S.gc + .07, (zf + zb) / 2));
    const dz = [G[0][0] - .02, (G[1][0] + G[2][0]) / 2 + .05];
    for (const z of dz) body.add(box(.006, S.sh - S.gc - .16, .008, m.dark, sx * (W / 2 + .004), (S.sh + S.gc) / 2 + .02, z));
    body.add(box(.02, .018, .1, m.chrome, sx * (W / 2 + .01), S.sh - .1, dz[0] - .16), box(.02, .018, .1, m.chrome, sx * (W / 2 + .01), S.sh - .1, dz[1] - .16));
  }
  // décors latéraux
  if (S.decal) {
    const t = decalTex(S.decal, S.decalCol), dm = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); dm.userData.keep = true;
    const isBox = S.kind === 'box', gap = (zf - zb) - 2 * (ar - bev) - .06, dl = isBox ? (G[2][0] - (-hl)) * .92 : gap, dh = isBox ? dl / 4 : Math.min(dl / 4, S.sh - S.gc - .08), dzc = isBox ? (G[2][0] + -hl) / 2 : (zf + zb) / 2, dy = isBox ? (S.box + gc) / 2 + .1 : S.gc + .06 + dh / 2;
    for (const sx of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(dl, dh), dm); d.position.set(sx * ((isBox ? W / 2 + .02 : W / 2) + .004), dy, dzc); d.rotation.y = sx * PI / 2; body.add(d); }
  }
  // aileron, ailettes, néons
  if (S.wing || S.spoiler) {
    const wz = -hl + .14, wy = S.deck + (S.wing ? .22 : .04);
    if (S.wing) { for (const sx of [-1, 1]) body.add(box(.04, .2, .08, m.dark, sx * W * .32, S.deck + .1, wz)); body.add(box(W * .96, .03, .24, m.dark, 0, wy, wz - .02)); }
    else body.add(box(W * .8, .025, .16, col, 0, (S.kind === 'car' ? G[2][1] : S.deck) + .01, G[2][0] - .02));
  }
  if (S.fins) for (const sx of [-1, 1]) { const f = extrude([[-hl + .02, S.deck], [-hl + .5, S.deck], [-hl + .1, S.deck + .32]], .04, .01, col, 1); f.position.x = sx * W * .36; body.add(f); }
  if (S.decal === 'neon') for (const sx of [-1, 1]) body.add(box(.015, .02, L * .7, m.neon, sx * (W / 2 + .06), gc + .14, 0));
  // échappement
  for (const sx of (S.wheel === 'sport' ? [-1, 1] : [1])) { const ex = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .12, 10), m.chrome); ex.rotation.x = PI / 2; ex.position.set(sx * W * .28, S.gc + .08, rz); body.add(ex); }
  // dessous sombre
  body.add(box(W - .1, .04, L - .4, m.dark, 0, S.gc + .04, 0));
  // --- roues ---
  const ww = S.kind === 'box' || S.wheel === 'truck' ? .26 : .22, tx = W / 2 - ww / 2 + .01;
  const names = [['front-left', tx, zf], ['front-right', -tx, zf], ['back-left', tx, zb], ['back-right', -tx, zb]];
  for (const [n, x, z] of names) { const w = wheel(wr, ww, S.wheel || 'std'); w.name = 'wheel-' + n; w.position.set(x, wr, z); root.add(w); }
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  root.userData.proc = true; root.userData.head = [W * .32, ny, fz + .02];
  cache[name] = root;
  return root;
}

// ---------- voitures modelées dans Blender ----------
// Pièces du fichier : corps_d (moitié gauche, recopiée en miroir), corps (pièces d'un seul côté), decal (inscriptions), roue (roue gauche), et les repères axe_av, axe_ar, phare.
const FAM = {
  peint: S => { const m = paint(S.col, S.paintOpt); m.vertexColors = true; return m; }, stop: () => mats().tail,
  verre: () => M.vitre || (M.vitre = vc('MeshPhysicalMaterial', { metalness: .1, roughness: .08, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.7 })),
  laque: () => M.laque || (M.laque = vc('MeshPhysicalMaterial', { metalness: .05, roughness: .36, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.1 })),
  metal: () => M.metal || (M.metal = vc('MeshStandardMaterial', { metalness: .95, roughness: .3, envMapIntensity: 1.3 })),
  mat: () => M.mat || (M.mat = vc('MeshStandardMaterial', { roughness: .82 })), lum: () => M.lum || (M.lum = vc('MeshBasicMaterial', {})),
  decal: S => { const m = new THREE.MeshStandardMaterial({ map: decalTex(S.decal, S.decalCol), transparent: true, roughness: .4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); m.userData.keep = true; return m; },
};
function pose(sac, S, dans) {
  for (const k in sac) {
    const m = new THREE.Mesh(forme(sac[k]), FAM[k](S)); m.castShadow = k !== 'decal'; m.receiveShadow = true; dans.add(m);
  }
  return dans;
}
export function carFromGLB(name, sc) {
  const S = SPEC[name], n = k => sc.getObjectByName(k), root = new THREE.Group(), body = new THREE.Group(), sac = {}; body.name = 'body'; root.add(body);
  lis(n('corps_d'), sac, { mir: 1 }); if (n('corps')) lis(n('corps'), sac); if (n('decal_d')) lis(n('decal_d'), sac, { mir: 1 }); pose(sac, S, body);
  const G = pose(lis(n('roue'), {}), S, new THREE.Group()), D = pose(lis(n('roue'), {}, { mir: 2 }), S, new THREE.Group()), av = n('axe_av').position, ar = n('axe_ar').position;
  for (const [k, p, s, q] of [['front-left', av, 1, G], ['front-right', av, -1, D], ['back-left', ar, 1, G], ['back-right', ar, -1, D]]) { const w = q.clone(); w.name = 'wheel-' + k; w.position.set(s * p.x, p.y, p.z); w.scale.setScalar(p.y / av.y); w.rotation.order = 'YXZ'; root.add(w); }
  root.userData.proc = true; root.userData.head = n('phare').position.toArray(); return root;
}
// voiture immobile d'une seule pièce (épaves et décors) : toutes les matières réunies, roues comprises
export function autoFixe(name, sc) {
  const S = SPEC[name], n = k => sc.getObjectByName(k), sac = {}, teintes = { peint: new THREE.Color(S.col) }, av = n('axe_av').position;
  lis(n('corps_d'), sac, { mir: 1, teintes }); if (n('corps')) lis(n('corps'), sac, { teintes });
  for (const p of [av, n('axe_ar').position]) { const w = n('roue').clone(true); w.position.copy(p); w.scale.setScalar(p.y / av.y); w.updateMatrixWorld(true); lis(w, sac, { mir: 1 }); }
  return sac;
}
