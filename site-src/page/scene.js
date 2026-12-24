// La cage 3D de la page d'accueil : 14 jouets, une pince qui bouge en largeur et en profondeur, un trou entouré d'ampoules.
// Repère : x de -3,2 à 3,2 (gauche, droite), z de -2,2 (fond) à 2,2 (vitre), y = 0 à la surface des boules.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const TROU = { x: -2.35, z: 1.45, r: .72 };
const FONDTROU = -.75, FOV = 22, ELEV = .6, GROS = 1.28, PETITE = .86, RAIL = 4.2, HAUT = 3.45, X0 = -2.75, X1 = 2.85, Z0 = -1.65, Z1 = 1.8, PORTEE = .66;
// place de chaque jouet : 5 au fond, 5 au milieu, 4 devant ; le trou occupe la dernière case
const PLACES = {
  space: [-2.45, -1.36, .3], potions: [-1.24, -1.34, .2], tong: [.02, -1.36, 0], blocs: [1.32, -1.34, -.25], p4: [2.55, -1.34, -.35],
  arrows: [-2.52, -.06, .3], tm: [-1.27, .06, .28], g2048: [.02, .08, .5], snake: [1.3, .06, -.2], bblast: [2.56, .08, -.4],
  carnage: [-.72, 1.5, .55], lizard: [.5, 1.54, .15], race: [1.64, 1.5, -.45], plat: [2.72, 1.48, -.35],
};
const doux2 = k => k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), borne = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;

// à Noël : boules de sapin dans le bac et cadeaux entre les jouets (cadeaux.glb, fait par art/blender/decors_site.py) : [n° du cadeau, x, z, taille, angle]
const NOEL = document.documentElement.dataset.fete === 'noel', CADEAUX = [[0, -.64, .74, .56, .35], [1, 1.06, .8, .56, -.3], [4, 2.18, .8, .6, .2], [3, -1.36, .86, .5, -.25], [2, 3.2, .74, .6, .15], [3, .64, -.62, .6, .4], [2, -1.86, -.62, .62, -.2], [1, -3.16, -.72, .7, .3], [0, 1.94, -.62, .62, .1], [4, -.62, -.62, .56, -.4], [0, -3.2, .3, .56, .5], [4, 3.24, -.66, .64, -.2], [2, 1.08, 2.1, .44, .3], [0, 2.18, 2.1, .46, -.2]];

// leger : petite image sans ombres, pour les essais sur une machine sans carte graphique (?leger dans l'adresse)
export async function creeScene({ toile, vitre, sobre, leger, dossier = 'm/', surCible, surImage, surPerte }) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: !leger, powerPreference: 'high-performance' });
  rendu.toneMapping = THREE.NeutralToneMapping; rendu.toneMappingExposure = 1;
  rendu.shadowMap.enabled = !leger; rendu.shadowMap.type = THREE.PCFShadowMap; rendu.shadowMap.autoUpdate = false;
  const monde = new THREE.Scene(); monde.background = new THREE.Color('#1fb8ec');
  const ambiance = () => { const g = new THREE.PMREMGenerator(rendu); monde.environment = g.fromScene(new RoomEnvironment(), .03).texture; g.dispose(); }; ambiance(); monde.environmentIntensity = .5;
  // carte graphique perdue puis rendue par le téléphone : image fixe en attendant, et on refait l'éclairage
  toile.addEventListener('webglcontextlost', () => surPerte && surPerte(true)); toile.addEventListener('webglcontextrestored', () => setTimeout(() => { ambiance(); reveille(); surPerte && surPerte(false); }));
  const oeil = new THREE.PerspectiveCamera(FOV, 1, 2, 60);
  const soleil = new THREE.DirectionalLight('#fff4e0', 2.35); soleil.position.set(-3.2, 9, 5.2); soleil.target.position.set(0, 0, 0); soleil.castShadow = true;
  { const o = soleil.shadow; o.mapSize.set(1024, 1024); Object.assign(o.camera, { left: -4.6, right: 4.6, top: 4.6, bottom: -4.6, near: 2, far: 18 }); o.bias = -.0006; o.normalBias = .03; o.radius = 5; }
  monde.add(soleil, soleil.target, new THREE.HemisphereLight('#e6f7ff', '#8a4fe0', 1.05));

  // ---------- modèles ----------
  const lit = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), charge = n => lit.loadAsync(dossier + n + '.glb').then(g => g.scene);
  const [mJ, mP, mC] = await Promise.all(['jouets', 'pince', 'cage'].map(charge));
  const MAT = matieres(); for (const m of [mJ, mP, mC]) habille(m, MAT);

  monde.add(mC); const n = q => mC.getObjectByName(q), poutre = n('poutre'), chariot = n('chariot'), ampoules = Array.from({ length: 16 }, (_, i) => n('ampoule' + String(i).padStart(2, '0')));
  mC.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = false; } }); n('trou').traverse(o => { if (o.isMesh) o.castShadow = true; });
  const eteinte = new THREE.MeshStandardMaterial({ color: '#c9b06a', roughness: .35 }), allumee = new THREE.MeshBasicMaterial({ color: '#fff2a8', toneMapped: false });
  for (const a of ampoules) if (a) a.traverse(o => { if (o.isMesh) o.material = eteinte; });
  const lueur = new THREE.PointLight('#ffd34d', 0, 4.5, 1.6); lueur.position.set(TROU.x, -.35, TROU.z); monde.add(lueur);

  { const sol = new THREE.Mesh(undefined, new THREE.MeshBasicMaterial({ color: '#2c0f78' })); sol.position.y = -.78; const t = new THREE.Shape([[-4, -3.5], [4, -3.5], [4, 3.5], [-4, 3.5]].map(q => new THREE.Vector2(...q))); t.holes.push(new THREE.Path().absarc(TROU.x, -TROU.z, .9, 0, Math.PI * 2, true)); sol.geometry = new THREE.ShapeGeometry(t, 24).rotateX(-Math.PI / 2); monde.add(sol); }
  // fond du trou : un tourbillon qui prend la couleur du jeu et s'éclaire avec le chargement
  const tourbillon = new THREE.Mesh(new THREE.CircleGeometry(.71, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: spirale(), toneMapped: false })); tourbillon.position.set(TROU.x, FONDTROU, TROU.z);
  const joint = new THREE.Mesh(new THREE.CylinderGeometry(.728, .728, .34, 48, 1, true), new THREE.MeshBasicMaterial({ color: '#4a1684', side: THREE.BackSide })); joint.position.set(TROU.x, -.2, TROU.z); monde.add(tourbillon, joint);
  const teinte = new THREE.Color('#8f55ff'), hsl = {};
  const boules = bac(monde);
  // ---------- jouets ----------
  const J = {}; for (const [id, [x, z, ry]] of Object.entries(PLACES)) {
    const o = mJ.getObjectByName(id); if (!o) continue; const g = new THREE.Group(), b = new THREE.Box3().setFromObject(o); b.min.multiplyScalar(GROS); b.max.multiplyScalar(GROS); g.add(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0);
    g.position.set(x, -.12, z); g.rotation.y = ry; o.scale.setScalar(GROS); g.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; } }); monde.add(g);
    J[id] = { id, g, x, z, ry, h: b.max.y - b.min.y, r: Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2, la: true };
  }
  if (NOEL) charge('cadeaux').then(m => { for (const [i, x, z, t, a] of CADEAUX) { const o = m.getObjectByName('cadeau' + i).clone(); o.position.set(x, -.2, z); o.rotation.y = a; o.scale.setScalar(t); o.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); monde.add(o); } reveille(); }).catch(() => {});
  const ombresBoules = () => boules.ombre(Object.values(J).filter(j => j.la));
  ombresBoules();

  // ---------- pince ----------
  const pince = new THREE.Group(), tete = mP.getObjectByName('tete'), doigts = [0, 1, 2].map(i => mP.getObjectByName('doigt' + i)); mP.scale.setScalar(PETITE); pince.add(mP); monde.add(pince);
  pince.traverse(o => { if (o.isMesh) o.castShadow = true; }); void tete;
  const LP = new THREE.Box3().setFromObject(mP).getSize(new THREE.Vector3()).y, repos = doigts.map(d => d.rotation.x);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1, 10).translate(0, -.5, 0), new THREE.MeshStandardMaterial({ color: '#dfe4f5', metalness: 1, roughness: .3 })); monde.add(cable);
  // visée : une colonne de points et un anneau posé sur les boules
  const blanc = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .9, depthTest: false }), points = new THREE.InstancedMesh(new THREE.SphereGeometry(.045, 10, 8), blanc, 9), anneau = new THREE.Mesh(new THREE.TorusGeometry(.5, .035, 8, 44).rotateX(Math.PI / 2), blanc);
  points.renderOrder = anneau.renderOrder = 5; points.frustumCulled = false; monde.add(points, anneau); const M = new THREE.Matrix4();

  // ---------- état ----------
  const p = { x: TROU.x, z: TROU.z, h: HAUT, f: 0, vide: true }, v = { x: 0, z: 0 }, bal = { x: 0, z: 0, vx: 0, vz: 0 }, manche = { x: 0, z: 0 };
  let but = null, tenu = null, flotte = null, occupe = false, cible = null, viser = true, zoom = 0, tours = [], marche = false, tPrec = 0, visible = true, sale = 6, lum = 0, W = 0, H = 0, dpr = 0, lent = 0;
  const C0 = new THREE.Vector3(), C1 = new THREE.Vector3(TROU.x + .5, 4.6, TROU.z + 2.7), T0 = new THREE.Vector3(), T1 = new THREE.Vector3(TROU.x + .02, .12, TROU.z + .02), tv = new THREE.Vector3();

  function taille() {
    const w = vitre.clientWidth, h = vitre.clientHeight; if (!w || !h) return; const d = leger ? .45 : Math.min(devicePixelRatio || 1, 2) * (lent > 1 ? .6 : lent ? .78 : 1);
    if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; rendu.setPixelRatio(d); rendu.setSize(w, h, false); }
    // recul : le trou et les jouets des bords restent toujours dans l'image, quelle que soit la forme de la vitre
    const a = w / h, q = Math.tan(FOV * Math.PI / 360), D = Math.max(5.6 / 2 / q, 3.4 / (q * a) + 1.2); oeil.aspect = a; T0.set(0, 1.2 + Math.max(0, q * D - 2.8) * .92, 0); C0.set(0, T0.y + Math.sin(ELEV) * D, Math.cos(ELEV) * D); oeil.updateProjectionMatrix(); reveille();
  }
  function place() {
    const px = (p.x / 3) * .32, pz = p.z * .08; oeil.position.lerpVectors(C0, C1, zoom); oeil.position.x += px * (1 - zoom); oeil.position.y += pz * (1 - zoom); tv.lerpVectors(T0, T1, zoom); oeil.lookAt(tv);
    if (poutre) poutre.position.z = p.z; if (chariot) { chariot.position.x = p.x; chariot.position.z = p.z; }
    const L = RAIL - p.h, sx = Math.sin(bal.x), sz = Math.sin(bal.z), cy = Math.cos(bal.x) * Math.cos(bal.z);
    pince.position.set(p.x + sx * L, RAIL - L * cy, p.z + sz * L); pince.rotation.set(-bal.z, 0, bal.x); cable.position.set(p.x, RAIL, p.z); cable.rotation.set(-bal.z, 0, bal.x); cable.scale.y = L + .05;
    doigts.forEach((d, i) => { d.rotation.x = repos[i] + mix(-.35, tenu || !p.vide ? 0 : .18, p.f); });
    if (tenu) { const g = tenu.g; g.position.set(0, -(LP - .5) - tenu.h * .98, 0).applyEuler(pince.rotation).add(pince.position); g.rotation.set(pince.rotation.x, tenu.ry, pince.rotation.z); }
    const vu = viser && !occupe && zoom < .02 && Math.hypot(p.x - TROU.x, p.z - TROU.z) > .55; points.visible = anneau.visible = vu;
    if (vu) { const bas = cible ? cible.h + .12 : .2, ht = p.h - LP - .12; blanc.color.set(cible ? '#ffd60a' : '#ffffff'); anneau.position.set(p.x, cible ? .1 : .16, p.z); anneau.scale.setScalar(cible ? 1.25 : 1); for (let i = 0; i < 9; i++) { M.makeTranslation(p.x, mix(ht, bas, i / 8), p.z); points.setMatrixAt(i, M); } points.instanceMatrix.needsUpdate = true; points.count = ht - bas > .2 ? 9 : 0; }
    if (flotte) { const g = flotte.g, t = flotte.t; g.position.set(TROU.x, -1.1 - flotte.h * .5 * flotte.e + Math.sin(t * 2.6) * .05 + flotte.k * 1.3, TROU.z); g.rotation.set(.28, t * 3.4, 0); g.scale.setScalar(flotte.e); }
    lueur.intensity = lum * 9 + (flotte ? 3 * flotte.k : 0); tourbillon.material.color.copy(teinte).multiplyScalar(.3 + .7 * lum);
  }
  function trouveCible() {
    let m = null, d0 = PORTEE; if (!occupe) for (const j of Object.values(J)) if (j.la) { const d = Math.hypot(j.x - p.x, j.z - p.z); if (d < d0) { d0 = d; m = j; } }
    if (m !== cible) { cible = m; surCible && surCible(m && m.id); }
  }
  function pas(dt) {
    const vm = 3.5, x0 = v.x, z0 = v.z; let cx, cz;
    if (but) { const dx = but.x - p.x, dz = but.z - p.z, d = Math.hypot(dx, dz), s = Math.min(vm * 1.45, d * 6.2); cx = d ? dx / d * s : 0; cz = d ? dz / d * s : 0; if (d < .012 && Math.hypot(v.x, v.z) < .12) { p.x = but.x; p.z = but.z; v.x = v.z = cx = cz = 0; const f = but.f; but = null; f && f(); } }
    else { cx = occupe ? 0 : manche.x * vm; cz = occupe ? 0 : manche.z * vm; }
    const k = Math.min(1, dt * 11); v.x += (cx - v.x) * k; v.z += (cz - v.z) * k; const nx = p.x + v.x * dt, nz = p.z + v.z * dt; p.x = borne(nx, X0, X1); p.z = borne(nz, Z0, Z1); if (p.x !== nx) v.x = 0; if (p.z !== nz) v.z = 0;
    if (!sobre) for (const [q, w, a] of [['x', 'vx', (v.x - x0) / dt], ['z', 'vz', (v.z - z0) / dt]]) { bal[w] += (-62 * bal[q] - 4.2 * bal[w] - a * .34) * dt; bal[q] += bal[w] * dt; }
  }
  function image(t) {
    if (!marche) return; const reel = (t - tPrec) / 1000, dt = borne(reel || .016, .004, .034); tPrec = t;
    if (reel > .034 && reel < .25) { if (++mou > 45 && lent < 2) { lent++; mou = 0; taille(); } } else if (mou > 0) mou -= .5;
    pas(dt); if (flotte) { flotte.t += dt; tourbillon.rotation.y += dt * (1.2 + lum * 4); } tours = tours.filter(f => f(dt)); trouveCible(); place(); boules.vit(dt);
    rendu.shadowMap.needsUpdate = true; rendu.render(monde, oeil); surImage && surImage(API);
    const bouge = tours.length || but || flotte || manche.x || manche.z || Math.hypot(v.x, v.z) > .004 || Math.abs(bal.x) + Math.abs(bal.z) + Math.abs(bal.vx) + Math.abs(bal.vz) > .004 || boules.vivant();
    sale = bouge ? 4 : sale - 1; if (sale > 0 && (visible || occupe)) requestAnimationFrame(image); else marche = false;
  }
  let mou = 0;
  function reveille() { sale = 4; if (!marche && (visible || occupe)) { marche = true; tPrec = performance.now(); requestAnimationFrame(image); } }
  // anime(durée en s, f(k)) : rend une promesse
  const anime = (s, f, e = doux2) => new Promise(ok => { let k = 0; if (sobre) s = Math.min(s, .12); tours.push(dt => { k = Math.min(1, k + dt / s); f(e(k), k); if (k >= 1) { ok(); return false; } return true; }); reveille(); });
  const attends = s => anime(s, () => {}), va = (x, z) => new Promise(f => { but = { x: borne(x, X0, X1), z: borne(z, Z0, Z1), f }; reveille(); });

  async function retombe(j) { // le jouet revient dans le bac, par le haut
    j.g.position.set(j.x, 5.4, j.z); j.g.rotation.set(0, j.ry, 0); j.g.scale.setScalar(1); j.g.visible = true; const h0 = 5.4, h1 = -.12;
    await anime(.52, k => { j.g.position.y = mix(h0, h1, k); }, k => k * k); j.la = true; ombresBoules(); boules.choc(j.x, j.z, 1);
    await anime(.34, (e, k) => { j.g.position.y = h1 + Math.sin(k * Math.PI) * .16; j.g.scale.set(1 + (1 - k) * .1, 1 - (1 - k) * .14, 1 + (1 - k) * .1); }); j.g.scale.setScalar(1);
  }

  const API = {
    J, TROU, taille, reveille, get occupe() { return occupe; }, get cible() { return cible && cible.id; }, get place() { return p; },
    pousse(x, z) { manche.x = x; manche.z = z; if (x || z) { if (!occupe) but = null; reveille(); } },
    va, visee(b) { viser = b; reveille(); },
    voit(b) { visible = b; if (b) reveille(); },
    // point de l'image (0 à 1) vers un jouet ou un endroit du bac
    touche(u, w) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(u * 2 - 1, 1 - w * 2), oeil); let m = null, d0 = 1e9; const s = new THREE.Sphere(), q = new THREE.Vector3(); for (const j of Object.values(J)) { if (!j.la) continue; s.center.set(j.x, j.h * .5 - .1, j.z); s.radius = Math.max(j.r, j.h * .5) * .95; const t = r.ray.intersectSphere(s, q); if (t) { const d = t.distanceTo(r.ray.origin); if (d < d0) { d0 = d; m = j; } } } if (m) return { id: m.id, x: m.x, z: m.z }; const t = r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -.2), q); return t ? { x: t.x, z: t.z } : null; },
    // place à l'écran, en pixels de la vitre
    ecran(x, y, z) { tv.set(x, y, z).project(oeil); return { x: (tv.x + 1) / 2 * W, y: (1 - tv.y) / 2 * H }; },
    async attrape(pris) {
      if (occupe) return null; const j = cible; occupe = true; manche.x = manche.z = 0; surCible && surCible(null); cible = null;
      const bas = j ? j.h - .5 + LP - .12 : LP + .04, x0 = p.x, z0 = p.z; but = null; v.x = v.z = 0;
      await anime(.62, k => { p.h = mix(HAUT, bas, k); if (j) { p.x = mix(x0, j.x, Math.min(1, k * 1.4)); p.z = mix(z0, j.z, Math.min(1, k * 1.4)); } }); boules.choc(p.x, p.z, j ? .35 : .8);
      p.vide = !j; await anime(.2, k => { p.f = k; });
      if (!j) { await anime(.5, k => { p.h = mix(bas, HAUT, k); }); await anime(.16, k => { p.f = 1 - k; }); occupe = false; reveille(); return { rate: true }; }
      tenu = j; j.la = false; pris && pris(j.id); ombresBoules(); await anime(.72, k => { p.h = mix(bas, HAUT, k); });
      await va(TROU.x, TROU.z); await attends(.14); return { id: j.id };
    },
    async lache() { // au-dessus du trou : la pince s'ouvre, le jouet tombe dedans
      const j = tenu; if (!j) return; const g = j.g; tenu = null; const y0 = g.position.y, x0 = g.position.x, z0 = g.position.z; anime(.18, k => { p.f = 1 - k; });
      await anime(.5, (e, k) => { g.position.set(mix(x0, TROU.x, Math.min(1, k * 1.6)), mix(y0, -2.4, k * k), mix(z0, TROU.z, Math.min(1, k * 1.6))); g.rotation.x += .03; g.rotation.y += .05; }, k => k);
      flotte = { g, h: j.h, t: 0, k: 0, e: Math.min(.82, .98 / Math.max(j.r * 2, j.h)) }; const f = flotte; anime(.6, k => { f.k = k; }); return j.id;
    },
    // k de 0 à 1 : autant d'ampoules allumées autour du trou
    charge(k) { lum = k; const nb = Math.round(k * 16); ampoules.forEach((a, i) => { if (a) a.traverse(o => { if (o.isMesh) o.material = i < nb ? allumee : eteinte; }); }); reveille(); },
    couleur(c) { teinte.set(c).getHSL(hsl); teinte.setHSL(hsl.h, Math.max(.8, hsl.s), .56); },
    approche(b, s = .8) { const z0 = zoom, z1 = b ? 1 : 0; return anime(s, k => { zoom = mix(z0, z1, k); }); },
    async rend(id) { const j = J[id]; flotte = null; teinte.set('#8f55ff'); if (j) j.g.visible = false; occupe = false; reveille(); if (j) await retombe(j); },
    libere() { occupe = false; reveille(); },
    fin() { rendu.dispose(); },
  };
  taille(); place(); rendu.compile(monde, oeil); return API;
}

// Image du tourbillon : clair au centre, cinq bras en spirale
function spirale() {
  const t = document.createElement('canvas'), n = 256, c = t.getContext('2d'); t.width = t.height = n; const g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, '#c8c8c8'); g.addColorStop(1, '#6a6a6a'); c.fillStyle = g; c.fillRect(0, 0, n, n);
  c.translate(n / 2, n / 2); c.lineCap = 'round'; for (let b = 0; b < 5; b++) { let x0 = 0, y0 = 0; for (let i = 0; i <= 40; i++) { const k = i / 40, a = b * Math.PI * .4 + k * 3.4, r = k * n * .56, x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) { c.strokeStyle = 'rgba(255,255,255,' + (.75 - k * .5) + ')'; c.lineWidth = 3 + k * 26; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.stroke(); } x0 = x; y0 = y; } }
  const m = new THREE.CanvasTexture(t); m.colorSpace = THREE.SRGBColorSpace; return m;
}

// Matières : les modèles ne portent que des noms et une couleur par sommet
export function matieres() {
  const P = o => new THREE.MeshPhysicalMaterial({ vertexColors: true, ...o });
  return { plastique: P({ roughness: .3, clearcoat: .55, clearcoatRoughness: .18 }), laque: P({ roughness: .3, clearcoat: .9, clearcoatRoughness: .08 }), mat: P({ roughness: .78 }), metal: P({ metalness: .92, roughness: .24 }), verre: P({ roughness: .06, transparent: true, opacity: .22, clearcoat: 1, depthWrite: false }), emis: new THREE.MeshBasicMaterial({ vertexColors: true }) };
}
export function habille(racine, MAT) {
  racine.traverse(o => { if (!o.isMesh) return; const k = (o.material.name || '').replace(/^T3_/, '').replace(/\.\d+$/, ''); o.material = MAT[k] || MAT.plastique; });
}

// Le bac à boules : deux couches de billes, un peu d'ombre entre elles et sous les jouets, et une petite vague quand quelque chose tombe
function bac(monde) {
  let g = 7; const r = () => { g = (g * 16807) % 2147483647; return g / 2147483647; };
  const R = .3, L = [], teintes = (NOEL ? ['#c8102e', '#e02a43', '#c8102e', '#ffffff', '#0f7a3d', '#1f9a52', '#ffc531', '#ffffff', '#e02a43'] : ['#6a27e6', '#7b3cf0', '#8f55ff', '#a877ff', '#c4a2ff', '#6a27e6', '#ff2eaa', '#ff6cc6', '#f3e9ff']).map(c => new THREE.Color(c));
  for (const [y, dec] of [[-.36, 0], [-.68, .28]]) for (let i = -8; i <= 8; i++) for (let k = -6; k <= 7; k++) {
    const x = i * .53 + (k & 1 ? .265 : 0) + dec + (r() - .5) * .1, z = k * .46 + dec * .8 + (r() - .5) * .1; if (Math.abs(x) > 3.62 || z < -2.5 || z > 2.95) continue; if (Math.hypot(x - TROU.x, z - TROU.z) < (dec ? 1.05 : 1.2)) continue;
    L.push({ x, y: y + (r() - .5) * .14, z, c: teintes[r() * teintes.length | 0], e: .9 + r() * .16, o: 1 });
  }
  const mat = new THREE.MeshStandardMaterial({ roughness: .24, metalness: 0 });
  mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHy = (modelMatrix * instanceMatrix * vec4(position, 1.)).y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHy;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(.28, 1., smoothstep(-.62, -.1, vHy));'); };
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(R, 16, 12), mat, L.length); im.receiveShadow = true; im.castShadow = false; monde.add(im); const M = new THREE.Matrix4(), C = new THREE.Color(); let vagues = [];
  const pose = () => { L.forEach((b, i) => { let y = b.y; for (const w of vagues) { const d = Math.hypot(b.x - w.x, b.z - w.z), q = w.t * 5 - d; if (q > 0 && q < 2.4) y += Math.sin(q * 2.6) * .11 * w.f * Math.exp(-d * .7) * Math.exp(-w.t * 2.2); } M.makeScale(b.e, b.e, b.e).setPosition(b.x, y, b.z); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; };
  pose();
  return {
    ombre(js) { L.forEach((b, i) => { let o = 1; for (const j of js) { const d = Math.hypot(b.x - j.x, b.z - j.z); o = Math.min(o, .5 + .5 * borne((d - j.r * .45) / (j.r * .75), 0, 1)); } im.setColorAt(i, C.copy(b.c).multiplyScalar(o)); }); im.instanceColor.needsUpdate = true; },
    choc(x, z, f) { vagues.push({ x, z, f, t: 0 }); }, vivant: () => vagues.length > 0,
    vit(dt) { if (!vagues.length) return; for (const w of vagues) w.t += dt; vagues = vagues.filter(w => w.t < 1.6); pose(); },
  };
}
