// CARNAGE — les cinq décors : quels fichiers charger, quoi poser et ce qui bouge. Chaque map a son ambiance.
import * as THREE from 'three';
import { t as _T_ } from '../../i18n.js';
import { creeDecor, K } from './decor3d.js';
import { creeFoule } from './zombies.js';

const PI = Math.PI, EPAVES = ['sedan', 'taxi', 'van', 'police', 'suv', 'delivery', 'truck', 'ambulance'];
const IMM = { imm_a: [17.5, 14.5, 20], imm_b: [16.5, 16.5, 34], imm_c: [20.5, 14, 16], imm_d: [19, 14.5, 21], imm_e: [12.8, 12.8, 13], imm_f: [21.5, 16.5, 14] };
const LOIN_AUTO = Object.fromEntries(EPAVES.map(k => ['v_' + k, 190]));
const PETITS = { ...LOIN_AUTO, herbe: 90, borne: 120, sacs: 130, gravats2: 130, chevre: 140, chevre_l: 140, c_pneu: 90, c_cone: 90, c_caisse: 120, c_carton: 100, c_porte: 100, c_tole: 100, c_planche: 90, c_jante: 80, c_pneus: 120, c_fut: 160 };
const DEBRIS = ['c_pneu', 'c_pneus', 'c_cone', 'c_caisse', 'c_carton', 'c_porte', 'c_tole', 'c_planche', 'c_jante'];
const debris = (D, nb, L = DEBRIS) => D.pres(L, nb, 1.8, { jeu: 6.28, large: 3.5, s: [.9, 1.3], teinte: true, y: .01 });
// fûts qui brûlent au bord de la piste
const futs = (D, nb) => { for (let k = 0; k < nb; k++) { const i = D.r() * D.n | 0, s = D.r() < .5 ? -1 : 1, [x, z] = D.at(i, s * (D.W / 2 + 2.6)); D.pose('c_fut', x, 0, z, D.r() * 6); D.fires.push([x, 1.4, z, .8]); } };
// objet qui enjambe la piste : posé dans une ligne droite, là où ses appuis ne tombent pas sur un autre bout de piste ; leur place reste libre
const enjambe = (D, nom, fractions, { appuis = [-24, -18, -12, 12, 18, 24], ray = 6, k = 7, marge = 1, dos = false } = {}) => {
  const L = []; for (const f of fractions) for (let q = 0; q < 12; q++) {
    const i = D.cherche(f + q * .02, k); if (i < 0) break; const s = L.length % 2 ? -1 : 1, P = appuis.map(o => D.at(i, o * s)); if (P.some(p => D.T.dist(p[0], p[1]) < D.W / 2 + marge)) continue;
    const [x, z] = D.at(i, 0); D.pose(nom, x, 0, z, D.cap(i) + (dos || s < 0 ? PI : 0), 1); for (const p of P) D.take(p[0], p[1], ray); L.push(i); break;
  } return L;
};
// flammes accrochées aux façades : pour chaque modèle, [hauteur, recul de la façade, demi-largeur, taille]
const FEUX = { t_verre: [[21, 8.3, 6, 7], [45.5, 8.3, 6, 6]], t_deco: [[17.5, 10.3, 8, 6.5], [33, 7.5, 5.5, 7]], t_brulee: [[12, 6.4, 5.5, 7], [26, 6.2, 4.5, 6]], i_affaires: [[12.6, 6.9, 7.5, 6], [23.6, 2, 7, 5]], i_banque: [[1.8, 3.6, 7, 6.5], [11, 0, 6, 6]], imm_a: [[18.4, 3, 6, 5]], imm_b: [[33, 2, 5, 6]], imm_d: [[12.5, 5, 6, 5]] };

// zombies de décor : ils rôdent derrière les murets et se tournent vers toi quand tu passes
const rodeurs = (D, nb) => {
  const { r, n, W, T } = D, F = creeFoule(D.scene, nb, r); if (!F) return;
  for (const z of F.L) { let p = D.centre; for (let q = 0; q < 8; q++) { const [x, zz] = D.at(r() * n, (r() < .5 ? -1 : 1) * (W / 2 + 5 + r() * 7)); if (T.dist(x, zz) > W / 2 + 4) { p = [x, zz]; break; } } Object.assign(z, { x: p[0], z: p[1], hx: p[0], hz: p[1], cap: r() * 6, sp: .5 + r() * .5, ph: r() * 6, dead: 0, att: r() * 4 }); }
  D.vit.push((dt, t, mx, mz) => {
    for (const z of F.L) { const d = Math.hypot(z.x - mx, z.z - mz); z.g.visible = d < 120; if (d > 120) continue; const vu = d < 26; z.att -= dt; if (vu) z.cap = Math.atan2(mx - z.x, mz - z.z); else if (z.att < 0) { z.att = 3 + Math.random() * 4; z.cap = Math.hypot(z.x - z.hx, z.z - z.hz) > 5 ? Math.atan2(z.hx - z.x, z.hz - z.z) : Math.random() * 6.28; }
      const v = z.sp * (vu ? 1.5 : 1), nx = z.x + Math.sin(z.cap) * v * dt, nz = z.z + Math.cos(z.cap) * v * dt, ok = T.dist(nx, nz) > W / 2 + 2.6; if (ok) { z.x = nx; z.z = nz; } z.ph += dt * v * (ok ? 5 : 2.4); let da = z.cap - z.g.rotation.y; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI; z.g.rotation.y += da * Math.min(1, dt * 3); z.g.position.set(z.x, 0, z.z); }
    F.maj(dt);
  });
};

// ---------- 1. Ville en ruines ----------
function ruines(c) {
  const D = creeDecor(c, { gros: IMM, vent: ['arbre', 'herbe'], loin: PETITS }), { W, n, r } = D, feux = [];
  const ponts = enjambe(D, 'pont', [.17, .62]);
  const grues = []; for (let k = 0; k < 2; k++) { const p = D.spot(16, 34, 5); if (!p) continue; D.pose('grue', p.x, 0, p.z, r() * 6); const g = D.piece('fleche'), q = D.piece('crochet'); q.scale.setScalar(1); q.position.set(2.2, .14, 0); g.add(q); g.position.set(p.x, 41, p.z); D.scene.add(g); grues.push({ g, q, ph: r() * 6 }); }
  D.front(['imm_a', 'imm_a', 'imm_c', 'imm_c', 'imm_e', 'imm_e', 'imm_b', 'imm_d', 'imm_f'], { sur: (e, h) => { if (r() < .3) D.fires.push([e.x + (r() - .5) * 5, h, e.z + (r() - .5) * 5, 1.8 + r() * 1.6]); if (r() < .16) D.fires.push([e.x, h * .8, e.z, 1.3, true]); } });
  for (let k = 0; k < 34; k++) { const nm = ['imm_b', 'imm_a', 'imm_b', 'imm_d', 'imm_c'][k % 5], p = D.spot(34, 78, 11); if (p) D.pose(nm, p.x, -.05, p.z, p.face + (r() - .5) * .4, 1.05 + r() * .5, D.teinte(), 0, r() < .2 ? (r() - .5) * .1 : 0); }
  // rue : lampadaires (certains tordus ou qui grésillent), feux orange, câbles, bus, barrages
  const bord = W / 2 + 2.6;
  for (let i = 6, k = 0; i < n; i += 13, k++) { const s = k % 2 ? 1 : -1, [x, z] = D.at(i, s * bord); if (ponts.some(p => Math.abs(p - i) < 7)) continue; const mort = r() < .3, e = D.pose('lampad', x, 0, z, D.versRue(i, s), 1, null, mort ? (r() - .5) * .35 : 0, mort ? (r() - .5) * .35 : 0); if (!mort) { const [lx, lz] = D.at(i, s * (bord - 2.7)); D.lamps.push([lx, 8.4, lz]); if (r() < .35) { const ph = r() * 9; D.clign(e, t => Math.sin(t * 23 + ph) + Math.sin(t * 2.1 + ph) > -.5); } } }
  for (let k = 0; k < 7; k++) { const s = r() < .5 ? -1 : 1, [x, z, j] = D.at((k + .5) / 7 * n + (r() - .5) * 14, s * bord), a = D.versRue(j, s), ph = r() * 4; D.pose('feu', x, 0, z, a); D.clign(D.pose('feu_r', x, 0, z, a), t => (t + ph) % 1.4 < .7); D.clign(D.pose('feu_o', x, 0, z, a), t => (t + ph) % 1.4 >= .7); }
  D.cables('poteau');
  D.pres('bus', 6, 5.2); D.pres('gravats', 26, 4.8, { s: [.7, 1.25] }); D.pres('gravats2', 34, 3.4, { s: [.6, 1.1] }); D.pres('sacs', 14, 2.8); D.pres('kiosque', 8, 5.4); D.pres('borne', 16, 4.4); D.pres('arbre', 26, 6, { s: [.8, 1.3] }); D.pres('herbe', 150, 2.2, { s: [.7, 1.6] });
  for (const e of D.pres('chevre', 12, 2.4, { s: [1, 1.1] })) { const ph = r() * 3; D.clign(D.pose('chevre_l', e.x, e.y, e.z, e.ry, e.s), t => (t + ph) % 1 < .5); }
  D.seme('gravats', 14, 12, 50, 4, { s: [1, 2] }); D.epaves(EPAVES, 16); futs(D, D.map.fires); debris(D, 60);
  D.fini();
  // ce qui bouge
  const draps = []; for (let k = 0; k < 6; k++) { const i = Math.round((k + .35) / 6 * n) % n; if (!D.droit(i, 4) || ponts.some(p => Math.abs(p - i) < 9)) continue; const g = D.piece('drap'), [x, z] = D.at(i, 0); g.scale.set((W + 11) / 1.8, K, K); g.position.set(x, 11.2 + r() * 2, z); g.rotation.order = 'YXZ'; g.rotation.y = D.cap(i); D.scene.add(g); draps.push({ g, ph: r() * 6 }); }
  D.vit.push((dt, t) => { for (const g of grues) { g.g.rotation.y = g.ph + Math.sin(t * .09 + g.ph) * 1.3; g.q.rotation.z = Math.sin(t * .8 + g.ph) * .05; } for (const d of draps) d.g.rotation.x = Math.sin(t * 1.7 + d.ph) * .16 + Math.sin(t * 3.9 + d.ph) * .05; });
  const [cx, cz] = D.centre, a = D.at(n * .3, 0), b = D.at(n * .72, 0);
  D.helico(); D.oiseaux('corbeau_c', 'corbeau_a', 18, [[cx, 30, cz, 60], [a[0], 22, a[1], 26], [b[0], 24, b[1], 30]]); D.envol(26, '#d9cdb4'); D.colonnes(6, '#5a4540');
  return D.anime;
}

// ---------- 2. Ville fantôme ----------
function fantome(c) {
  const gros = { w_saloon: [15.6, 14, 9.5], w_banque: [10.6, 12.5, 6], w_hotel: [11.6, 13.5, 11.6], w_grange: [13.6, 15.5, 8], w_eglise: [8.4, 16, 8], w_station: [10, 13, 4.6], w_motel: [22.6, 11, 3.8] };
  const D = creeDecor(c, { gros, vent: [], loin: { ...PETITS, attache: 130, crane: 120, croix: 150, palis: 160, tonneaux: 160, pann66: 170, roche_b: 170, cact_a: 230, cact_b: 200, cact_c: 140, cact_d: 150, chariot: 180, dune: 200 } }), { W, n, r, T } = D;
  // l'arche de pierre enjambe la route ; buttes rouges à l'horizon
  const arches = enjambe(D, 'arche', [.3, .8], { appuis: [-24, -17, -12, 12, 17, 24], ray: 6 }), [cx, cz] = D.centre;
  const loin = new THREE.Color('#e9c9a0'); for (let k = 0; k < 15; k++) { const a = k / 15 * 6.283 + r() * .25, d = 360 + r() * 260, e = D.pose(['butte_a', 'butte_b', 'butte_c'][k % 3], cx + Math.cos(a) * d, -1, cz + Math.sin(a) * d, r() * 6, .75 + r() * .75, new THREE.Color('#fff').lerp(loin, .25 + r() * .2)); e.loin = true; }
  // le bourg : façades serrées par endroits, grand vide ailleurs
  const cloches = [], ens = [];
  D.front(['w_saloon', 'w_banque', 'w_hotel', 'w_grange', 'w_eglise', 'w_station', 'w_motel', 'w_banque', 'w_saloon', 'w_hotel'], { recul: 6.5, vide: .5, jeu: 5, ecart: [1.5, 9], taille: [.96, 1.08], penche: .3, y: 0, sur: e => {
    const av = (d, x = 0) => [e.x + Math.sin(e.ry) * d * e.s + Math.cos(e.ry) * x * e.s, e.z + Math.cos(e.ry) * d * e.s - Math.sin(e.ry) * x * e.s];
    if (e.n === 'w_eglise') { const g = D.piece('w_cloche'), [x, z] = av(7.2); g.scale.setScalar(K * e.s); g.position.set(x, 9.5 * e.s, z); g.rotation.order = 'YXZ'; g.rotation.y = e.ry; D.scene.add(g); cloches.push(g); }
    if (e.n === 'w_saloon' || e.n === 'w_banque') { const g = D.piece('ens'), [x, z] = av(9.1, e.n === 'w_saloon' ? 5 : -2.6); g.scale.setScalar(K * e.s); g.position.set(x, 3.75 * e.s, z); g.rotation.order = 'YXZ'; g.rotation.y = e.ry; D.scene.add(g); ens.push({ g, ph: r() * 6 }); const [bx, bz] = av(9.6, -5.5); D.pose(D.un(['tonneaux', 'attache', 'chariot']), bx, 0, bz, e.ry + (r() - .5) * .5); }
    if (e.n === 'w_motel') { const ph = r() * 5; D.clign(e, t => Math.sin(t * 19 + ph) + Math.sin(t * 1.3 + ph) > -.9); }
  } });
  // éoliennes de ferme (la roue tourne), réservoirs, locomotive échouée sur ses rails
  const eol = []; for (let k = 0; k < 6; k++) { const p = D.spot(9, 42, 4); if (!p) continue; const cap = r() * 6.28; D.pose('eol', p.x, 0, p.z, r() * 6); const g = new THREE.Group(), a = D.piece('eol_r'), q = D.piece('eol_q'); a.position.set(0, 0, 1.0); g.add(a, q); g.position.set(p.x, 11.7, p.z); g.rotation.y = cap; D.scene.add(g); eol.push({ g, a, cap, v: 1.5 + r() * 2 }); }
  D.seme('chateau', 6, 7, 40, 5, { s: [.95, 1.15] });
  for (let q = 0; q < 2; q++) { const p = D.spot(12, 34, 9); if (!p) continue; const a = p.face + PI / 2, X = Math.sin(a), Z = Math.cos(a); for (let k = -3; k <= 3; k++) D.pose('rail', p.x + X * k * 10.2, 0, p.z + Z * k * 10.2, a); D.pose('loco', p.x + X * 6, .18, p.z + Z * 6, a + (q ? .12 : 0), 1.15, null, 0, q ? .08 : 0); }
  // désert : cactus, rochers, dunes qui mangent le bord de la route, cimetière, clôtures
  D.seme(['cact_a', 'cact_b', 'cact_a'], 70, 3, 85, 2, { s: [.7, 1.35] }); D.pres(['cact_c', 'cact_d'], 44, 2.6, { large: 7, s: [.8, 1.4], jeu: 6 }); D.seme(['roche_a', 'roche_b'], 46, 4, 80, 3, { s: [.7, 2.2] }); D.pres('roche_b', 26, 2.8, { large: 3, s: [.5, 1], jeu: 6, teinte: true });
  for (let k = 0; k < 64; k++) { const i = r() * n | 0, q = r() < .5 ? -1 : 1, g = D.entre(.45, 1.35), [x, z] = D.at(i, q * (W / 2 + 4.4 * g - 1.1)); if (T.dist(x, z) > W / 2 + 4.4 * g - 1.8) D.pose('dune', x, -.03, z, D.cap(i) + PI / 2 + (r() - .5) * .25, g); } // le sable mord un peu sur le bord de la route
  D.pres('palis', 34, 3.4, { ry: 0, large: 2, s: [.9, 1.15], teinte: true }); D.pres('tonneaux', 14, 3, { teinte: true }); D.pres('chariot', 8, 4.5, { jeu: 2 }); D.pres('crane', 14, 2.4, { jeu: 1 }); D.pres('pann66', 9, 2.5, { jeu: .3 }); D.seme('croix', 9, 9, 24, 3, { ry: 0 }); D.seme('w_cabane', 7, 7, 46, 5, { ry: 0 });
  D.epaves(['truck', 'sedan', 'suv', 'van', 'taxi'], 14, { feu: .2, sombre: [.38, .2], droites: .7 }); futs(D, D.map.fires); debris(D, 34, ['c_pneu', 'c_caisse', 'c_planche', 'c_tole', 'c_jante', 'c_porte']);
  D.cables('telegr', { haut: 8.35, bras: [-1.1, 1.1], off: 5.2, pas: 16, creux: 1.2, casse: .1, couleur: '#3a2a1c', tourne: 0 });
  D.fini();
  // virevoltants : le vent les pousse en travers du désert, ils rebondissent
  const nV = 16, iv = new THREE.InstancedMesh(D.V.virev.mat, new THREE.MeshLambertMaterial({ vertexColors: true }), nV), o = new THREE.Object3D(), Lv = Array.from({ length: nV }, () => ({ x: (r() - .5) * 170, z: (r() - .5) * 170, v: 4 + r() * 5, s: .75 + r() * .6, ph: r() * 6, a: 0 })); iv.frustumCulled = false; iv.material.userData.keep = true; D.scene.add(iv);
  D.vit.push((dt, t, mx, mz) => {
    for (const e of eol) { e.a.rotation.z += dt * e.v * (1 + .5 * Math.sin(t * .4 + e.cap)); e.g.rotation.y = e.cap + Math.sin(t * .23 + e.cap) * .25; }
    for (const g of cloches) g.rotation.x = Math.sin(t * 1.5) * .32; for (const e of ens) e.g.rotation.x = Math.sin(t * 2.1 + e.ph) * .22;
    const raf = .7 + .6 * Math.max(0, Math.sin(t * .37)); for (let k = 0; k < nV; k++) { const p = Lv[k], v = p.v * raf; p.x += v * dt * .92; p.z += v * dt * .38; p.a += v * dt / (.85 * p.s); const w = q => ((q % 170) + 255) % 170 - 85; o.position.set(mx + w(p.x - mx), .8 * p.s + Math.abs(Math.sin(t * 1.9 * p.v / 6 + p.ph)) * .7 * raf, mz + w(p.z - mz)); o.rotation.set(p.a * .4, 0, -p.a); o.scale.setScalar(K * p.s); o.updateMatrix(); iv.setMatrixAt(k, o.matrix); } iv.instanceMatrix.needsUpdate = true;
  });
  // tourbillons de sable qui se promènent, vautours, sable au vent
  const tb = [0, 1, 2, 3].map(k => { const [x, z] = D.at(n * (k + .4) / 4, 45); return [x, 0, z, 9 + r() * 5, 26 + r() * 14, 1, 1]; }), vt = D.voiles('tourbillon', tb, '#d9b483'); if (vt) D.vit.push((dt, t) => { tb.forEach((e, k) => { vt.a.setX(k, e[0] + Math.sin(t * .11 + k * 2) * 38); vt.a.setZ(k, e[2] + Math.cos(t * .09 + k) * 38); }); vt.a.needsUpdate = true; });
  const a0 = D.at(n * .15, 12), b0 = D.at(n * .55, -14); D.oiseaux('vaut_c', 'vaut_a', 9, [[a0[0], 26, a0[1], 20], [b0[0], 30, b0[1], 24], [cx, 40, cz, 50]], { taille: 1.7, plane: .75 }); D.envol(16, '#cdb27e', { taille: [.16, .3], haut: 3.5, vent: 1.6 });
  void arches; return D.anime;
}

// ---------- 3. Centre en flammes ----------
function flammes(c) {
  const gros = { ...IMM, t_verre: [17, 17, 56], t_deco: [20.5, 20.5, 56], t_brulee: [15.5, 15, 46], i_affaires: [20.5, 15, 23], i_banque: [22, 19, 11.5] };
  const D = creeDecor(c, { gros, vent: ['arbre_f'], loin: { ...PETITS, barpol: 130, abribus: 170, bloc: 150, tuyau: 110, gravf: 180, pompier: 260, v_police: 230, v_ambulance: 230 } }), { W, n, r, T } = D, feu = [], rue = [];
  const xs = enjambe(D, 'tour_x', [.2, .66], { appuis: [-35, -28, -21, 13, 20, 27, 34], ray: 7, marge: 3 });
  const brule = (e, k = 1) => { for (const [y, d, l, g] of FEUX[e.n] || []) for (let q = 0; q < 3; q++) { const x = (q - 1) * l * .8 + (r() - .5) * 2, z = d + .5; feu.push([e.x + (Math.sin(e.ry) * z + Math.cos(e.ry) * x) * e.s, y * e.s + e.y, e.z + (Math.cos(e.ry) * z - Math.sin(e.ry) * x) * e.s, g * .85 * e.s * D.entre(.75, 1.25) * k, g * 1.25 * e.s * D.entre(.75, 1.3) * k]); } };
  D.front(['t_verre', 'i_affaires', 't_deco', 'i_banque', 'i_affaires', 't_brulee', 'imm_a', 'i_affaires', 'imm_d', 'i_banque'], { recul: 9, vide: .06, ecart: [1, 3], sur: (e, h, i, s) => { if (e.n.startsWith('imm_')) e.c.multiplyScalar(.5); if (r() < .72) brule(e); rue.push({ x: e.x, z: e.z, h, i, s }); if (r() < .22) D.fires.push([e.x, h * .9, e.z, 1.6, true]); } });
  for (let k = 0; k < 40; k++) { const nm = ['t_verre', 't_deco', 't_brulee', 'imm_b'][k % 4], p = D.spot(36, 95, 12); if (!p) continue; const e = D.pose(nm, p.x, -.05, p.z, p.face + (r() - .5) * .3, 1 + r() * .5, D.teinte(nm === 'imm_b' ? .4 : .7, .25), 0, r() < .25 ? (r() - .5) * .16 : 0); if (r() < .6) brule(e, 1.25); }
  // secours : camions et police, gyrophares, lances à eau
  const jets = [], toit = { pompier: 2.68, v_police: 2.32, v_ambulance: 2.95 };
  for (const e of D.pres(['pompier', 'v_police', 'pompier', 'v_ambulance', 'v_police'], 22, 3.4, { ry: PI / 2, jeu: .9, large: 3 })) { const ph = r() * 2, z = e.n === 'pompier' ? 2.9 : e.n === 'v_police' ? -.3 : .9, x = e.x + Math.sin(e.ry) * z, zz = e.z + Math.cos(e.ry) * z; D.clign(D.pose('gyro_b', x, toit[e.n], zz, e.ry), t => (t * 2.6 + ph) % 1 < .5); D.clign(D.pose('gyro_r', x, toit[e.n], zz, e.ry), t => (t * 2.6 + ph) % 1 >= .5);
    if (e.n === 'pompier' && jets.length < 6) { jets.push({ x, z: zz, vx: T.tz[e.i] * e.q, vz: -T.tx[e.i] * e.q }); D.pose('tuyau', e.x, 0, e.z, r() * 6); } }
  // rue : braises, gravats, trams, abribus, barrages, arbres calcinés, réverbères
  D.pres('gravf', 44, 4.4, { s: [.7, 1.4], jeu: 6 }); D.pres('gravats2', 26, 3, { s: [.6, 1.1], jeu: 6 }); D.pres('bloc', 40, 2.6, { s: [.5, 1.2], jeu: 6, large: 3 }); D.pres('tram', 6, 5.2, { ry: PI / 2, jeu: .5 }); D.pres('abribus', 9, 4.2); D.pres('barpol', 26, 2.2, { jeu: .7 }); D.pres('arbre_f', 26, 6); D.pres('borne', 12, 4.4); D.pres('kiosque', 5, 5.4);
  for (let i = 5, k = 0; i < n; i += 14, k++) { const s = k % 2 ? 1 : -1, [x, z] = D.at(i, s * (W / 2 + 2.7)), mort = r() < .4, e = D.pose('lampv', x, 0, z, D.versRue(i, s), 1, null, mort ? (r() - .5) * .5 : 0, mort ? (r() - .5) * .4 : 0), ph = r() * 9; D.clign(e, mort ? t => Math.sin(t * 27 + ph) > .6 && Math.sin(t * 1.7 + ph) > 0 : () => true); if (!mort) D.lamps.push([x, 6.4, z]); }
  for (let k = 0; k < 22; k++) { const i = r() * n | 0, s = r() < .5 ? -1 : 1, [x, z] = D.at(i, s * (W / 2 + 3.4 + r() * 4)); feu.push([x, 0, z, 2.4 + r() * 2.2, 3 + r() * 3.4]); }
  D.epaves(['sedan', 'taxi', 'van', 'suv', 'truck', 'delivery'], 20, { feu: .3, sombre: [.12, .12] }); futs(D, 10); debris(D, 50);
  // projecteurs qui balaient le ciel
  const pj = []; for (let k = 0; k < 4; k++) { const p = D.spot(8, 26, 3); if (!p) continue; D.pose('proj_s', p.x, 0, p.z, r() * 6); const g = D.piece('proj_t', false), h = D.cone(150, 13, '#ffd9b0', .13); h.rotation.x = PI; const q = new THREE.Group(); q.add(g, h); g.scale.setScalar(K); q.position.set(p.x, 1.3, p.z); D.scene.add(q); pj.push({ q, ph: r() * 6 }); }
  D.voiles('flamme', feu); D.fini();
  // écrans géants qui grésillent
  const ec = []; for (const f of [.1, .42, .78]) { const i = D.cherche(f, 3); if (i < 0) continue; const s = r() < .5 ? -1 : 1, [x, z] = D.at(i, s * (W / 2 + 9.5)), g = D.piece('ecran_c'), cv = document.createElement('canvas'); cv.width = 512; cv.height = 272; const X = cv.getContext('2d'); X.fillStyle = '#2a0503'; X.fillRect(0, 0, 512, 272); X.fillStyle = '#ff3a1a'; for (let k = -1; k < 9; k++) { X.beginPath(); X.moveTo(k * 70, 0); X.lineTo(k * 70 + 35, 0); X.lineTo(k * 70 - 5, 40); X.lineTo(k * 70 - 40, 40); X.fill(); X.beginPath(); X.moveTo(k * 70, 232); X.lineTo(k * 70 + 35, 232); X.lineTo(k * 70 - 5, 272); X.lineTo(k * 70 - 40, 272); X.fill(); } X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#ffe2b0'; let px = 74; do { X.font = '900 ' + px + 'px Impact, Arial Black, sans-serif'; px -= 4; } while (X.measureText(_T_('ZONE INTERDITE')).width > 480); X.fillText(_T_('ZONE INTERDITE'), 256, 138); X.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < 272; y += 4) X.fillRect(0, y, 512, 1.6);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 6.5), new THREE.MeshBasicMaterial({ map: tx, fog: false })); m.position.set(0, 0, .3); const q = new THREE.Group(); q.add(g, m); g.position.z = -.3; q.position.set(x, 13.5, z); q.rotation.order = 'YXZ'; q.rotation.y = D.versRue(i, s) + s * .55; D.scene.add(q); ec.push({ m, ph: r() * 9 }); }
  // blocs qui se détachent des tours proches et s'écrasent derrière le muret
  const nB = 7, ib = new THREE.InstancedMesh(D.V.bloc.mat, new THREE.MeshLambertMaterial({ vertexColors: true }), nB), o = new THREE.Object3D(), B = Array.from({ length: nB }, (_, k) => ({ y: -99, vy: 0, att: 1 + k * 1.3, x: 0, z: 0, a: 0 })); ib.frustumCulled = false; D.scene.add(ib);
  D.vit.push((dt, t, mx, mz, fx) => {
    for (const p of pj) p.q.rotation.set(Math.sin(t * .31 + p.ph) * .55, 0, Math.cos(t * .23 + p.ph) * .55);
    for (const e of ec) e.m.material.color.setScalar(Math.sin(t * 41 + e.ph) + Math.sin(t * 2.7 + e.ph) > -1.2 ? 1 : .25);
    if (fx) for (const j of jets) { const d = Math.hypot(j.x - mx, j.z - mz); if (d < 95 && Math.random() < dt * 60 * .8) for (let k = 0; k < 2; k++) fx.smoke.add(j.x, 3.2, j.z, j.vx * 11 + (Math.random() - .5) * 1.4, 13 + Math.random() * 1.6, j.vz * 11 + (Math.random() - .5) * 1.4, 1.5, .45, 2.6, .74, .84, .95, .5, 11, .1); }
    for (let k = 0; k < nB; k++) { const b = B[k]; if (b.y < -50) { b.att -= dt; if (b.att <= 0) { const P = rue.filter(e => Math.abs(e.x - mx) + Math.abs(e.z - mz) < 110); b.att = 1.5 + Math.random() * 4; if (P.length) { const e = P[Math.random() * P.length | 0], [x, z] = D.at(e.i + (Math.random() - .5) * 6, e.s * (W / 2 + 5 + Math.random() * 3)); b.x = x; b.z = z; b.y = e.h * .95; b.vy = 0; } } }
      else { b.vy -= 17 * dt; b.y += b.vy * dt; b.a += dt * 3; if (b.y < .4) { if (fx) { for (let q = 0; q < 14; q++) fx.dust(b.x + (Math.random() - .5) * 3, .3, b.z + (Math.random() - .5) * 3, [.34, .27, .24]); fx.sparks(b.x, .5, b.z, 0, 0, 10); } b.y = -99; } else if (fx && Math.random() < dt * 24) fx.smokeP(b.x, b.y, b.z, .6, .1); }
      o.position.set(b.x, b.y, b.z); o.rotation.set(b.a, b.a * .7, k); o.scale.setScalar(K * 1.1); o.updateMatrix(); ib.setMatrixAt(k, o.matrix); } ib.instanceMatrix.needsUpdate = true;
  });
  D.helico({ rayon: [105, 95], haut: 66, vitesse: -.16, couleur: '#ffd0a0' }); D.envol(46, '#ff8a3a', { taille: [.10, .10], haut: 13, vent: .8, lum: true }); D.envol(20, '#2a2220', { taille: [.3, .4], haut: 10 }); D.colonnes(9, '#3a1712', { taille: [230, 330] });
  void xs; return D.anime;
}

// ---------- 4. Banlieue zombie ----------
function banlieue(c) {
  const gros = { p_a: [17.5, 10.5, 8], p_b: [20, 10, 4.6], p_c: [11.5, 10, 5.4], p_d: [14, 13, 11], p_e: [18.6, 12.5, 5] };
  const D = creeDecor(c, { gros, vent: ['chene_v', 'chene_o', 'sapin_b', 'bosq', 'buisson', 'arbre', 'ballons'], loin: { ...PETITS, cloture: 130, cloture2: 110, haie: 150, boite: 100, boite2: 100, grille_c: 140, citr: 100, nain: 70, velo: 90, poub: 100, niche: 100, tombes: 150, tombe_x: 150, buisson: 130, chene_v: 230, chene_o: 230, panq: 140, ballons: 130, lamp_b: 210, tobog: 160, balanc: 160 } }), { W, n, r, T } = D, halo = [];
  D.lune(); const [cx, cz] = D.centre;
  for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283 + r() * .3, d = 400 + r() * 170; D.pose('colline', cx + Math.cos(a) * d, -4, cz + Math.sin(a) * d, r() * 6, .7 + r() * .7, new THREE.Color('#6f8f7c').multiplyScalar(.7 + r() * .3)); }
  for (const a of [.7, 3.6]) D.pose('chateau_b', cx + Math.cos(a) * 265, 0, cz + Math.sin(a) * 265, r() * 6, 1.5);
  // aire de jeux : balançoires et tourniquet bougent tout seuls ; cimetière ; camp de quarantaine
  const bal = [], tour = [];
  for (let q = 0; q < 3; q++) { const p = D.spot(11, 16, 8); if (!p) continue; const pl = (nom, a, b, ry = 0, s = 1) => { const S = Math.sin(p.face), C = Math.cos(p.face); return D.pose(nom, p.x + S * b + C * a, 0, p.z + C * b - S * a, p.face + ry, s); }; const b = pl('balanc', -3.5, 1, 0, 1.1); for (const x of [-.95, .95]) { const g = D.piece('balanc_s'); g.scale.setScalar(K * 1.1); g.position.set(b.x + Math.cos(p.face) * x * 1.1, 2.7 * 1.1, b.z - Math.sin(p.face) * x * 1.1); g.rotation.order = 'YXZ'; g.rotation.y = p.face; D.scene.add(g); bal.push({ g, ph: r() * 6 }); } pl('tobog', 3.2, 2.4, .4, 1.1); const t = D.piece('tourn'); t.position.set(p.x + Math.sin(p.face) * -3.6, 0, p.z + Math.cos(p.face) * -3.6); D.scene.add(t); tour.push(t); pl('velo', 1.4, -1.2, 1); pl('ballons', 5.8, -2, 0, 1.2); }
  for (let q = 0; q < 3; q++) { const p = D.spot(12, 20, 10); if (!p) continue; const S = Math.sin(p.face), C = Math.cos(p.face), pl = (nom, a, b, ry = 0, s = 1) => D.pose(nom, p.x + S * b + C * a, 0, p.z + C * b - S * a, p.face + ry, s, D.teinte(.8, .25)); pl('mausol', 0, -7.5); for (let j = 0; j < 3; j++) for (let k = -1; k <= 1; k++) if (r() < .86) pl(r() < .72 ? 'tombes' : 'tombe_x', k * 5.4 + (r() - .5), 5.2 - j * 3.9, (r() - .5) * .25); for (let k = -3; k <= 3; k++) if (k) pl('grille_c', k * 3.4, 8.6); pl('arbre', -8.4, -4, 1, 1.3); pl('arbre', 8.6, 1, 3, 1.1); }
  for (let q = 0; q < 2; q++) { const p = D.spot(9, 13, 8); if (!p) continue; const S = Math.sin(p.face), C = Math.cos(p.face), pl = (nom, a, b, ry = 0, s = 1) => D.pose(nom, p.x + S * b + C * a, 0, p.z + C * b - S * a, p.face + ry, s); pl('tente_m', -4.4, -2, .1); pl('tente_m', 4.2, -2.6, -.15); pl('v_ambulance', .6, 4.6, 1.9); for (let k = -2; k <= 2; k++) pl(k % 2 ? 'sacs' : 'chevre', k * 3.4, 7.4, (r() - .5) * .3); pl('panq', -7.5, 6.6, .2); pl('panq', 7.4, 6.8, -.3); }
  // pelouse tondue et allée jusqu'au trottoir devant chaque maison
  const jardin = (e, pres) => { const S = Math.sin(e.ry), C = Math.cos(e.ry), pl = (nom, a, b, s = 1, y = .03, col = null) => D.pose(nom, e.x + S * b + C * a, y, e.z + C * b - S * a, e.ry, s, col); if (e.n === 'p_e') { pl('parking', 0, 11.5); return; } pl('pelou', 0, 6, 1.1, .02, D.teinte(.75, .4)); pl('allee', e.n === 'p_a' ? 8.4 : e.n === 'p_b' ? 9.6 : -.4, pres ? 9.6 : 10, 1, .05); };
  D.front(['p_a', 'p_b', 'p_d', 'p_a', 'p_c', 'p_b', 'p_e', 'p_a'], { recul: 15, vide: .16, jeu: 4, ecart: [4, 11], taille: [.95, 1.1], penche: .08, y: 0, sur: e => { jardin(e, 1); if (e.n === 'p_c' && r() < .6) D.fires.push([e.x, 4, e.z, 2.2]); const ph = r() * 9, f = r(); if (f < .4) D.clign(e, t => Math.sin(t * 13 + ph) + Math.sin(t * 1.9 + ph) + Math.sin(t * 5.3) * .5 > -1.1); } });
  D.front(['p_a', 'p_b', 'p_d', 'p_b', 'p_a', 'p_c'], { recul: 44, vide: .22, jeu: 6, ecart: [7, 18], taille: [1, 1.15], y: 0, sur: jardin }); for (let k = 0; k < 12; k++) { const p = D.spot(70, 120, 9); if (p) D.pose(D.un(['p_a', 'p_b', 'p_d']), p.x, 0, p.z, r() * 6.28, D.entre(.95, 1.15), D.teinte()); }
  // devant les maisons : clôtures blanches, haies ou rien, par tronçons ; boîtes aux lettres
  for (const s of [-1, 1]) { let d = 3, reste = 0, quoi = ''; while (d < T.L - 3) { if (reste-- <= 0) { quoi = D.un(['cloture', 'cloture', 'haie', '', 'cloture2']); reste = 3 + r() * 6 | 0; if (r() < .7) { const [x, z, i] = D.at(d / T.L * n, s * (W / 2 + 8.3)); D.pose(D.un(['boite', 'boite2']), x, 0, z, D.versRue(i, s)); } } const [x, z, i] = D.at(d / T.L * n, s * (W / 2 + 9)); if (quoi && T.dist(x, z) > W / 2 + 8) D.pose(quoi, x, 0, z, D.versRue(i, s), 1, quoi === 'haie' ? null : D.teinte(.8, .2)); d += quoi === 'haie' ? 3.1 : 3.55; } }
  // arbres, jardins
  D.seme(['chene_v', 'chene_o', 'chene_v'], 74, 9.5, 80, 2.4, { s: [.85, 1.6], teinte: false }); D.seme('sapin_b', 60, 10, 110, 2, { s: [.9, 1.9], teinte: false }); D.seme('bosq', 60, 38, 150, 5, { s: [1, 1.9] }); D.pres('buisson', 50, 9.6, { large: 6, s: [.7, 1.4], jeu: 6 }); D.pres('herbe', 110, 2, { large: 9, s: [.7, 1.5], y: 0 });
  D.pres(['piscine', 'trampo'], 12, 11.5, { large: 3, jeu: 6 }); D.pres(['velo', 'nain', 'nain', 'citr', 'citr', 'niche', 'poub'], 60, 9.8, { large: 4, jeu: 1.2 }); D.pres(['poub', 'citr'], 20, 7, { jeu: 1 }); D.pres('panq', 10, 2.6, { jeu: .5 }); D.pres('buscol', 4, 4.9, { ry: PI / 2, jeu: .7 }); D.pres('sacs', 9, 2.7); D.pres('borne', 10, 7.6); D.pres('ballons', 7, 8.6, { jeu: 3 });
  for (const e of D.pres('chevre', 10, 2.4)) { const ph = r() * 3; D.clign(D.pose('chevre_l', e.x, e.y, e.z, e.ry, e.s), t => (t + ph) % 1 < .5); }
  for (let i = 4, k = 0; i < n; i += 15, k++) { const s = k % 2 ? 1 : -1, [x, z] = D.at(i, s * (W / 2 + 3)), mort = r() < .3, e = D.pose('lamp_b', x, 0, z, D.versRue(i, s), 1.15, null, 0, mort ? .12 : 0), ph = r() * 9, [lx, lz] = D.at(i, s * (W / 2 + 1.1)); if (mort) D.clign(e, t => Math.sin(t * 21 + ph) + Math.sin(t * 2.4 + ph) > .3); else { halo.push([lx, .05, lz, 5.2, '#ffd999']); D.lamps.push([lx, 6, lz]); } }
  D.epaves(['sedan', 'van', 'suv', 'taxi', 'police', 'ambulance'], 16, { a: 2, b: 7, feu: .2, sombre: [.4, .3], droites: .72 }); futs(D, D.map.fires); debris(D, 34);
  D.cables('poteau', { off: 8.6, casse: .1 }); D.halos(halo, .42); D.fini();
  // brume qui rampe, chauves-souris, feuilles mortes, lucioles
  D.voiles('vapeur', Array.from({ length: 46 }, () => { const [x, z] = D.at(r() * n, (r() < .5 ? -1 : 1) * (W / 2 + 2 + r() * 26)); return [x, -.4, z, 16 + r() * 16, 3 + r() * 3, .22, .5]; }), '#a9c2a4');
  const a = D.at(n * .2, 8), b = D.at(n * .6, -8); D.oiseaux('corbeau_c', 'corbeau_a', 16, [[a[0], 9, a[1], 14], [b[0], 10, b[1], 16], [cx, 22, cz, 40]], { taille: .95, plane: -2 }); D.envol(26, '#b0602a', { taille: [.2, .26], haut: 6, vent: .7 }); D.envol(26, '#c9ff8f', { taille: [.05, .05], haut: 3, vent: .12, lum: true });
  rodeurs(D, 14); D.vit.push((dt, t) => { for (const e of bal) e.g.rotation.x = Math.sin(t * 1.9 + e.ph) * .42; for (const g of tour) g.rotation.y += dt * (.7 + .5 * Math.sin(t * .3)); });
  return D.anime;
}

// ---------- 5. Zone industrielle ----------
function usine(c) {
  const gros = { u_hangar: [23, 17, 10], u_usine: [27, 16, 8], u_raff: [17.5, 13.5, 20], u_silos: [22, 10, 15], u_gaz: [19.5, 11.5, 10], u_cuve: [17, 17, 8], u_centr: [19, 21, 13], u_cont: [14.5, 14, 7.5] };
  const D = creeDecor(c, { gros, vent: ['arbre', 'herbe'], loin: { ...PETITS, grill_i: 100, futx: 110, mare_x: 120, bobine: 110, palet: 100, chelev: 120, panx: 110, gyro_s: 130, benne: 130, vanne: 100, tuyr: 170, cont_o: 220, cont_b: 220, cont_v: 220 } }), { W, n, r, T } = D, halo = [], cones = [], vap = [], [cx, cz] = D.centre, bord = W / 2;
  const portq = enjambe(D, 'portq', [.12, .56], { appuis: [-21, -13.4, 13.4, 21], ray: 6, dos: true }), tuy = enjambe(D, 'ponttuy', [.34, .8], { appuis: [-15.6, -12, 12, 15.6], ray: 4 });
  // viaduc : la ligne droite qui coupe la piste le plus franchement, loin du départ ; un train y passe
  let V = null; for (let k = 0; k < 24; k++) for (let q = -4; q <= 4; q++) {
    const a = k / 24 * PI, dx = Math.sin(a), dz = Math.cos(a), x0 = cx + dz * q * 14, z0 = cz - dx * q * 14; let sur = 0, nb = 0, av = 0, ko = 0; for (let s = -300; s <= 300; s += 4) { const x = x0 + dx * s, z = z0 + dz * s, d = T.dist(x, z) < bord + 2; if (d) { sur++; if (!av) nb++; } av = d; if (Math.hypot(x, z) < 34) ko = 1; for (const i of [...portq, ...tuy]) if (Math.hypot(x - T.px[i], z - T.pz[i]) < 26) ko = 1; }
    if (ko || nb < 3) continue; const note = sur / nb - nb * .5; if (!V || note < V.note) V = { note, a, dx, dz, x0, z0 }; }
  if (V) {
    for (let s = -330; s <= 330; s += 12) { const x = V.x0 + V.dx * s, z = V.z0 + V.dz * s; D.pose('viaduc', x, 0, z, V.a); if (T.dist(x, z) > bord + 2.6) { D.pose('pile', x, 0, z, V.a); D.take(x, z, 4.5); } else for (const w of [-4, 4]) if (T.dist(x + V.dx * w, z + V.dz * w) > bord + 3) D.take(x + V.dx * w, z + V.dz * w, 4); halo.push([x, .06, z, 5, '#ff9a3a']); }
    const g = D.piece('train'); D.scene.add(g); g.rotation.y = V.a; const L = 330, tour = 960; D.vit.push((dt, t) => { const s = (t * 19) % tour - L - 125; g.visible = s < L + 130; if (g.visible) g.position.set(V.x0 + V.dx * s, 10.62 + Math.sin(t * 17) * .012, V.z0 + V.dz * s); });
  }
  // repères au loin : tours de refroidissement, cheminées rayées, torchères
  for (let k = 0; k < 4; k++) { const p = D.spot(34, 120, 19); if (!p) continue; const s = D.entre(.9, 1.25); D.clign(D.pose('refroid', p.x, 0, p.z, r() * 6, s), t => (t + k) % 2.6 < 1.7); for (let q = 0; q < 2; q++) vap.push([p.x, 41 * s, p.z, 34 * s, (58 + q * 26) * s, .22, .62]); }
  for (let k = 0; k < 7; k++) { const p = D.spot(20, 90, 4); if (!p) continue; const s = D.entre(.8, 1.15), ph = r() * 3; D.clign(D.pose('chem', p.x, 0, p.z, r() * 6, s), t => (t + ph) % 2 < 1.2); vap.push([p.x, 53 * s, p.z, 20, 44, .35, .75]); }
  const feu = []; for (let k = 0; k < 6; k++) { const p = D.spot(12, 60, 3); if (!p) continue; const s = D.entre(.8, 1.2); D.pose('torche', p.x, 0, p.z, r() * 6, s); for (let q = 0; q < 2; q++) feu.push([p.x, 28.6 * s, p.z, 5 + q, 9 + q * 4]); halo.push([p.x, .06, p.z, 16, '#ff7a26']); }
  D.cables('pyl', { pas: 32, off: 32, haut: 17, bras: [-4.9, 4.9], creux: 4.5, casse: 0, cote: -1, couleur: '#10161c', prend: 5 });
  D.front(['u_hangar', 'u_raff', 'u_usine', 'u_cont', 'u_silos', 'u_centr', 'u_gaz', 'u_hangar', 'u_cuve', 'u_cont', 'u_raff'], { recul: 9.5, vide: .1, jeu: 3, ecart: [2, 7], taille: [.96, 1.08], penche: 0, y: 0, sur: (e, h) => {
    const av = (d, x = 0) => [e.x + (Math.sin(e.ry) * d + Math.cos(e.ry) * x) * e.s, e.z + (Math.cos(e.ry) * d - Math.sin(e.ry) * x) * e.s]; let p;
    if (e.n === 'u_hangar') { p = av(11.5); halo.push([p[0], .07, p[1], 7, '#ffa23c']); for (const x of [-5.5, 5.5]) { p = av(8.8, x); cones.push([p[0], 6.1 * e.s, p[1], 0, 0]); } if (r() < .4) { const ph = r() * 9; D.clign(e, t => Math.sin(t * 17 + ph) + Math.sin(t * 1.5 + ph) > -1); } }
    if (e.n === 'u_usine') { p = av(-4, 9.5); vap.push([p[0], 24.6 * e.s, p[1], 9, 22, .6, .8]); } if (e.n === 'u_centr') for (const x of [-3.8, 3.8]) { p = av(-1.5, x); vap.push([p[0], 37 * e.s, p[1], 11, 30, .5, .8]); }
    if (e.n === 'u_raff') { for (const x of [-5.6, 2.2]) { p = av(0, x); vap.push([p[0], 17 * e.s, p[1], 5, 12, 1.1, .55]); } p = av(9); halo.push([p[0], .07, p[1], 9, '#7fd8ff']); }
    if (e.n === 'u_gaz' || e.n === 'u_silos') { p = av(7); halo.push([p[0], .07, p[1], 7, '#ff7a4a']); } } });
  D.front(['u_centr', 'u_cont', 'u_usine', 'u_raff', 'u_cuve', 'u_silos', 'u_hangar'], { recul: 44, vide: .25, jeu: 8, ecart: [5, 18], taille: [1, 1.3], penche: 0, y: 0 });
  for (let k = 0; k < 12; k++) { const p = D.spot(80, 130, 10); if (p) D.pose(D.un(['u_centr', 'u_raff', 'u_usine', 'u_silos']), p.x, 0, p.z, r() * 6.28, D.entre(1.1, 1.5), D.teinte()); }
  // éclairage : lampes au sodium, mâts de projecteurs
  for (let i = 6, k = 0; i < n; i += 13, k++) { const s = k % 2 ? 1 : -1, [x, z] = D.at(i, s * (bord + 2.6)); if ([...portq, ...tuy].some(p => Math.abs(p - i) < 5)) continue; const mort = r() < .2, e = D.pose('lamp_i', x, 0, z, D.versRue(i, s), 1, null, 0, mort ? .1 : 0), ph = r() * 9; if (mort) { D.clign(e, t => Math.sin(t * 25 + ph) + Math.sin(t * 2.2 + ph) > .5); continue; } const [lx, lz] = D.at(i, s * (bord - .3)); D.lamps.push([lx, 9.3, lz]); halo.push([lx, .06, lz, 8, '#ff9c38']); cones.push([lx, 9.4, lz, 0, 0]); }
  const proj = []; for (let k = 0; k < 7; k++) { const i = Math.round((k + .5) / 7 * n), s = k % 2 ? 1 : -1, [x, z] = D.at(i, s * (bord + 5.5)), a = D.versRue(i, s); if (T.dist(x, z) < bord + 4) continue; D.pose('mat_p', x, 0, z, a); proj.push([x + Math.sin(a) * .8, 16, z + Math.cos(a) * .8, a, .95]); const [hx, hz] = D.at(i, -s * 1.5); halo.push([hx, .06, hz, 11, '#bfe6ff']); }
  D.cones(cones, 9.2, 4.2, '#ff9c38', .2); D.cones(proj, 22, 7, '#cfeaff', .24);
  // bords de piste : tuyaux, grillages, fûts toxiques, conteneurs, engins
  for (const s of [-1, 1]) { let d = 4, reste = 0, quoi = ''; while (d < T.L - 6) { if (reste-- <= 0) { quoi = D.un(['tuyr', 'grill_i', 'grill_i', '']); reste = quoi === 'tuyr' ? 2 + r() * 3 | 0 : 4 + r() * 7 | 0; } const pas = quoi === 'tuyr' ? 12 : 3.5, [x, z, i] = D.at((d + pas / 2) / T.L * n, s * (bord + (quoi === 'tuyr' ? 7.6 : 4.4))); if (quoi && T.dist(x, z) > bord + 4 && (quoi === 'grill_i' || D.droit(i, 3, .006))) { D.pose(quoi, x, 0, z, quoi === 'tuyr' ? D.cap(i) : D.versRue(i, s)); if (quoi === 'tuyr' && r() < .5) { vap.push([x, 1.6, z, 3.4, 6, 1.7, .7]); D.pose('vanne', ...(p => [p[0], 0, p[1]])(D.at(i, s * (bord + 5.6))), D.versRue(i, s)); } } d += pas; } }
  for (const e of D.pres(['futx', 'futx', 'mare_x'], 30, 2.5, { jeu: 6, large: 3 })) { halo.push([e.x, .07, e.z, 3.4, '#6dff2e']); if (r() < .5) vap.push([e.x, .1, e.z, 2.6, 3.4, .8, .35]); }
  D.pres(['cont_o', 'cont_b', 'cont_v'], 20, 5, { jeu: 2.4, large: 3 }); D.pres(['bobine', 'palet', 'palet', 'chelev', 'benne'], 34, 3.4, { jeu: 3, large: 4 }); D.pres('panx', 14, 2.4, { jeu: .4 }); D.pres('c_pneus', 10, 2.4, { jeu: 3 }); D.pres('herbe', 40, 2.2, { large: 6, s: [.6, 1.2], y: 0 }); D.pres('arbre', 10, 9, { s: [.8, 1.2] });
  for (const e of D.pres('gyro_s', 16, 1.9, { large: .6 })) { const ph = r(); D.clign(e, t => (t * 1.7 + ph) % 1 < .45); }
  for (const e of D.pres('chevre', 9, 2.4)) { const ph = r() * 3; D.clign(D.pose('chevre_l', e.x, e.y, e.z, e.ry, e.s), t => (t + ph) % 1 < .5); }
  D.epaves(['truck', 'van', 'delivery', 'sedan', 'suv'], 12, { a: 2, b: 8, feu: .3, sombre: [.3, .25], droites: .7 }); futs(D, D.map.fires); debris(D, 44);
  D.voiles('flamme', feu); D.voiles('vapeur', vap, '#8798a8'); D.halos(halo, .55); D.fini();
  // chariots des portiques, grands ventilateurs, gerbes de soudure
  const ch = portq.map((i, k) => { const g = D.piece('port_c'), q = new THREE.Group(); q.add(g); q.position.set(...(p => [p[0], 15.1, p[1]])(D.at(i, 0))); q.rotation.y = D.cap(i) + (k % 2 ? PI : 0); D.scene.add(q); return { g, ph: r() * 20, a: 0 }; }), hel = [];
  for (let k = 0; k < 6; k++) { const i = r() * n | 0, s = r() < .5 ? -1 : 1, [x, z] = D.at(i, s * (bord + 6)); if (T.dist(x, z) < bord + 5) continue; const q = new THREE.Group(), a = D.piece('helic_c'), b = D.piece('helic'); b.position.y = 2.6; q.add(a, b); q.position.set(x, 0, z); q.rotation.y = D.versRue(i, s); D.scene.add(q); hel.push({ b, v: 3 + r() * 6 }); }
  const soud = Array.from({ length: 12 }, () => { const s = r() < .5 ? -1 : 1, [x, z] = D.at(r() * n, s * (bord + 9 + r() * 2)); return [x, 3 + r() * 9, z, r() * 5]; });
  D.vit.push((dt, t, mx, mz, fx) => {
    for (const e of ch) { const u = Math.sin(t * .16 + e.ph) * 1.35, x = Math.max(-1, Math.min(1, u)) * 9.6, v = (x - e.a) / Math.max(dt, .001); e.a = x; e.g.position.x = x; e.g.rotation.z += (Math.max(-.1, Math.min(.1, -v * .02)) + Math.sin(t * 1.1) * .012 - e.g.rotation.z) * Math.min(1, dt * 2); }
    for (const e of hel) e.b.rotation.z += dt * e.v;
    if (fx) for (const p of soud) if ((t + p[3]) % 5 < 1.6 && Math.abs(p[0] - mx) + Math.abs(p[2] - mz) < 100 && Math.random() < dt * 22) fx.sparks(p[0], p[1], p[2], 0, 0, 5);
  });
  D.envol(18, '#9db4c4', { haut: 6 }); rodeurs(D, 8);
  return D.anime;
}

export const DECORS = {
  ruines: { lots: ['c-com', 'c-imm', 'c-rue', 'c-vie'], autos: EPAVES, f: ruines },
  flammes: { lots: ['c-com', 'c-imm', 'c-rue', 'c-vie', 'c-tours', 'c-flam'], autos: EPAVES, f: flammes },
  banlieue: { lots: ['c-com', 'c-rue', 'c-vie', 'c-pav', 'c-banl'], autos: ['sedan', 'van', 'suv', 'taxi', 'police', 'ambulance'], f: banlieue },
  usine: { lots: ['c-com', 'c-rue', 'c-usi', 'c-zone'], autos: ['sedan', 'van', 'suv', 'truck', 'delivery'], f: usine },
  fantome: { lots: ['c-com', 'c-fant', 'c-dese'], autos: ['truck', 'sedan', 'suv', 'van', 'taxi'], f: fantome },
};
