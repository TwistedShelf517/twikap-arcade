// Arbres, sapins, arbres morts et rochers plus réalistes, faits en code (partagés par Carnage et Bolide)
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const T = {};
function tex(key, w, h, draw, rep) {
  if (T[key]) return T[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 4; t.userData.garde = true; // partagée entre les courses
  return T[key] = t;
}
// écorce : stries verticales
const barkTex = () => tex('bark', 64, 256, (x, w, h) => { x.fillStyle = '#4a3423'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${20 + R() * 40},${12 + R() * 25},${6 + R() * 15},${.35 + R() * .4})`; x.fillRect(R() * w, R() * h, 1 + R() * 3, 20 + R() * 80); } for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(160,130,100,.18)'; x.fillRect(R() * w, R() * h, 1, 10 + R() * 30); } }, [2, 1]);
// feuillage : petites taches claires/sombres
const leafTex = (k) => tex('leaf' + k, 128, 128, (x, w, h) => { const base = k === 'pine' ? [34, 74, 46] : k === 'snow' ? [215, 230, 238] : k === 'dry' ? [120, 100, 48] : [52, 110, 44]; x.fillStyle = `rgb(${base})`; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const d = (R() - .5) * 70; x.fillStyle = `rgba(${base[0] + d},${base[1] + d * 1.2},${base[2] + d * .6},.8)`; const s = 2 + R() * 5; x.beginPath(); x.ellipse(R() * w, R() * h, s, s * .55, R() * 3, 0, 7); x.fill(); } }, [2, 2]);
const rockTex = () => tex('rock', 128, 128, (x, w, h) => { x.fillStyle = '#77716a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { const v = 80 + R() * 80; x.fillStyle = `rgba(${v},${v * .96},${v * .9},.35)`; x.fillRect(R() * w, R() * h, 1 + R() * 4, 1 + R() * 4); } for (let i = 0; i < 12; i++) { x.strokeStyle = 'rgba(40,36,32,.45)'; x.lineWidth = 1; x.beginPath(); let px = R() * w, py = R() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (R() - .5) * 30; py += (R() - .5) * 30; x.lineTo(px, py); } x.stroke(); } }, [1, 1]);

// boule bosselée : base des feuillages et des rochers
function lumpy(r, detail, amp, sy = 1) {
  let g = new THREE.IcosahedronGeometry(r, detail); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g); // sommets partagés → ombrage lisse
  const p = g.attributes.position, v = new THREE.Vector3(), o = seed % 97;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const h = Math.sin(v.x * 7.3 + o) * Math.cos(v.y * 6.1 - o) + Math.sin(v.z * 5.7 + o * .5) * .6; const n = 1 + h * amp * .55; v.multiplyScalar(n); v.y *= sy; p.setXYZ(i, v.x, v.y, v.z); }
  const uv = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); uv.push(Math.atan2(v.z, v.x) / 6.28 + .5, v.y / r * .5 + .5); }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
function shade(g, top, bot) { // dégradé de couleur bas → haut (ombre interne du feuillage)
  const p = g.attributes.position, c = []; g.computeBoundingBox(); const b = g.boundingBox, ct = new THREE.Color(top), cb = new THREE.Color(bot), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const k = (p.getY(i) - b.min.y) / Math.max(.001, b.max.y - b.min.y); t.copy(cb).lerp(ct, Math.min(1, k * 1.15)); c.push(t.r, t.g, t.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g;
}
const M = {};
const mat = (k, f) => M[k] || (M[k] = f());

// Feuillu : tronc + quelques branches + 5 à 7 masses de feuilles
function broadleaf(k = 'leaf') {
  const trunk = [], leaves = [];
  const t = new THREE.CylinderGeometry(.09, .16, 1.6, 8, 3); t.translate(0, .8, 0); trunk.push(t);
  for (let i = 0; i < 3; i++) { const b = new THREE.CylinderGeometry(.03, .06, .8, 5); b.translate(0, .4, 0); b.rotateZ(.7 + R() * .4); b.rotateY(i * 2.1 + R()); b.translate(0, 1.1 + R() * .3, 0); trunk.push(b); }
  const n = 5 + (R() * 3 | 0);
  for (let i = 0; i < n; i++) { const r = .45 + R() * .3, a = i / n * 6.28 + R(), d = i ? .35 + R() * .25 : 0; const g = lumpy(r, 1, .28, .8); g.translate(Math.cos(a) * d, 1.65 + R() * .45 + (i ? 0 : .35), Math.sin(a) * d); leaves.push(g); }
  const tg = mergeGeometries(trunk), lg = shade(mergeGeometries(leaves.map(g => g.index ? g.toNonIndexed() : g)), k === 'dry' ? '#d6c48a' : '#cfe8a0', '#3a5a26');
  return pack(tg, lg, k);
}
// Sapin : étages de cônes irréguliers
function pine(k = 'pine') {
  const trunk = new THREE.CylinderGeometry(.06, .12, 2.2, 7); trunk.translate(0, 1.1, 0);
  const lv = []; const n = 5;
  for (let i = 0; i < n; i++) { const r = .85 - i * .14, h = .9 - i * .06, g = new THREE.ConeGeometry(r, h, 9, 2, true); const p = g.attributes.position, v = new THREE.Vector3(); for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j); if (v.y < h / 2 - .01) { const s = 1 + (R() - .5) * .3; v.x *= s; v.z *= s; v.y += (R() - .5) * .08; } p.setXYZ(j, v.x, v.y, v.z); } g.computeVertexNormals(); g.translate(0, .7 + i * .42, 0); lv.push(g.toNonIndexed()); }
  return pack(trunk, shade(mergeGeometries(lv), k === 'snow' ? '#ffffff' : '#7fb08a', k === 'snow' ? '#9fb8c8' : '#1d3b26'), k);
}
// Arbre mort : tronc tordu et branches nues
function dead() {
  const parts = []; const t = new THREE.CylinderGeometry(.06, .15, 2, 6, 4); const p = t.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + Math.sin(p.getY(i) * 2) * .06); t.translate(0, 1, 0); parts.push(t);
  for (let i = 0; i < 5; i++) { const l = .5 + R() * .6, b = new THREE.CylinderGeometry(.015, .05, l, 5); b.translate(0, l / 2, 0); b.rotateZ(.5 + R() * .7); b.rotateY(R() * 6.28); b.translate(0, .9 + R() * 1, 0); parts.push(b); }
  const g = mergeGeometries(parts.map(x => x.toNonIndexed())); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat('deadM', () => new THREE.MeshStandardMaterial({ map: barkTex(), color: 0x6b5a4a, roughness: 1 }))); m.castShadow = true;
  const grp = new THREE.Group(); grp.add(m); return grp;
}
function pack(tg, lg, k) {
  const grp = new THREE.Group();
  const tm = new THREE.Mesh(tg, mat('barkM', () => new THREE.MeshStandardMaterial({ map: barkTex(), roughness: 1 }))); tm.castShadow = true; grp.add(tm);
  const lm = new THREE.Mesh(lg, mat('leafM' + k, () => new THREE.MeshStandardMaterial({ map: leafTex(k), vertexColors: true, roughness: .9, flatShading: false }))); lm.castShadow = true; lm.receiveShadow = true; grp.add(lm);
  return grp;
}
// Rocher : boule bosselée aplatie, texture de pierre
function rock(col) {
  const g = lumpy(.6, 1, .35, .6); g.translate(0, .15, 0);
  const m = new THREE.Mesh(g, mat('rock' + (col || ''), () => new THREE.MeshStandardMaterial({ map: rockTex(), color: col || 0xffffff, roughness: .95, flatShading: true }))); m.castShadow = true; m.receiveShadow = true;
  const grp = new THREE.Group(); grp.add(m); return grp;
}

// Modèles mis en cache (plusieurs variantes), puis clonés
const cache = {};
const MAKERS = { leaf: () => broadleaf('leaf'), dry: () => broadleaf('dry'), pine: () => pine('pine'), snow: () => pine('snow'), dead, rock: () => rock(), moon: () => rock(0x9ca3af), sand: () => rock(0xc8a978) };
export function natureModel(kind, variant = 0) {
  variant = Math.abs(variant | 0) % 3; const k = kind + variant;
  if (!cache[k]) { seed = 7 + variant * 101 + kind.length * 37; cache[k] = MAKERS[kind](); cache[k].traverse(o => { if (o.isMesh) o.userData.shared = true; }); }
  return cache[k].clone();
}
