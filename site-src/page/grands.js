// Les grands jouets : la pince les apporte un par un, les lâche devant le titre et repart.
// Un seul moteur 3D dessine hors de la page. Chaque partie recopie l'image dans son propre canevas, qui défile avec elle sans retard.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { matieres, habille } from './scene.js';

const borne = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, DIST = 9, ELEV = .17, G = 26;
const D = window.__decor && window.__decor.T[document.documentElement.dataset.fete]; // écran du jour (play/decor.js)
const FONDS = D ? { rose: [D.u[3], D.u[0], .5], prune: [D.u[0], '#000000', .6], jaune: [D.u[5], D.u[0], .42] } : { rose: ['#ff2eaa', '#7d0050', .5], prune: ['#2b0636', '#0b000f', .62], jaune: ['#ffd60a', '#9a4a00', .5] };
// ry : angle de départ ; prise : hauteur de la pince au-dessus du sommet ; g : taille de la pince ; m : marge autour du jouet
const JOUETS = {
  voiture: { f: 'g-voiture', ry: innerHeight > innerWidth ? -.44 : -.68, prise: -.2, g: .66, haut: .55, m: 1 }, tong: { f: 'g-tong', ry: -.12, prise: -.24, g: .78 }, ile: { f: 'g-ile', ry: .35, prise: -.24, g: .74, vol: .34 },
  heros: { f: 'g-heros', ry: 0, prise: -.24, g: .74, m: .86 }, cochon: { f: 'g-cochon', ry: .22, prise: -.2, g: .6, boite: 'corps', fente: [.076, .007] },
};

export async function grands({ sobre, leger, secoue, dossier = 'm/' }) {
  const rendu = new THREE.WebGLRenderer({ antialias: !leger, alpha: true, powerPreference: 'high-performance' }); rendu.toneMapping = THREE.NeutralToneMapping; rendu.setClearColor(0, 0);
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap; rendu.shadowMap.autoUpdate = false; const gl = rendu.domElement;
  const monde = new THREE.Scene(), ambiance = () => { const g = new THREE.PMREMGenerator(rendu); monde.environment = g.fromScene(new RoomEnvironment(), .03).texture; g.dispose(); }; ambiance(); monde.environmentIntensity = .55;
  gl.addEventListener('webglcontextrestored', () => setTimeout(() => { ambiance(); reveille(); }));
  const soleil = new THREE.DirectionalLight('#fff4e0', 2.5), ciel = new THREE.HemisphereLight('#fff2fb', '#ff2eaa', 1), dos = new THREE.DirectionalLight('#ffffff', 1.3); soleil.position.set(-3.4, 8, 5.6); dos.position.set(5, 3.4, -6); soleil.castShadow = true;
  { const o = soleil.shadow; o.mapSize.set(leger ? 512 : 1024, leger ? 512 : 1024); Object.assign(o.camera, { left: -2.7, right: 2.7, top: 3, bottom: -2.4, near: 1, far: 18 }); o.bias = -.0005; o.normalBias = .02; o.radius = 6; }
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .5 })); sol.receiveShadow = true; sol.visible = document.documentElement.dataset.fete !== 'noel'; monde.add(soleil, soleil.target, ciel, dos, sol); // à Noël, un vrai lieu est derrière : pas d'ombre en l'air
  const oeil = new THREE.PerspectiveCamera(20, 1, 1, 60), MAT = matieres(), lit = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), F = {}, fichier = n => F[n] || (F[n] = lit.loadAsync(dossier + n + '.glb').then(g => { habille(g.scene, MAT); g.scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g.scene; }));

  // ---------- la pince ----------
  const mP = await fichier('pince'), pince = new THREE.Group(), doigts = [0, 1, 2].map(i => mP.getObjectByName('doigt' + i)), repos = doigts.map(d => d.rotation.x), LP = new THREE.Box3().setFromObject(mP).getSize(new THREE.Vector3()).y;
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1, 12).translate(0, .5, 0), new THREE.MeshStandardMaterial({ color: '#dfe4f5', metalness: 1, roughness: .3 })); pince.add(mP, cable); cable.scale.y = 30; monde.add(pince); pince.traverse(o => { if (o.isMesh) o.castShadow = true; });

  // ---------- jouets ----------
  const P = {};
  const prend = id => P[id] || (P[id] = (async () => {
    const o = JOUETS[id] || { petit: true, ry: -.45, prise: -.26, g: .8 }; let m = await fichier(o.petit ? 'jouets' : o.f); const g = new THREE.Group(), t = new THREE.Group(), n = {};
    if (o.petit) { m = m.getObjectByName(id).clone(); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); const b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()); m.scale.multiplyScalar(2 / Math.max(s.x, s.y, s.z)); } m.traverse(q => { if (q.name) { n[q.name] = q; q.userData.p = q.position.clone(); q.userData.r = q.rotation.clone(); } });
    t.add(m); g.add(t); g.visible = false; monde.add(g); await rendu.compileAsync(g, oeil, monde).catch(() => { }); // préparé d'avance : pas d'à-coup quand il arrive
    if (n.piece) n.piece.visible = false; const b = new THREE.Box3().setFromObject(o.boite ? n[o.boite] : m), s = b.getSize(new THREE.Vector3()), c = Math.abs(Math.cos(o.ry)), d = Math.abs(Math.sin(o.ry)); return { id, o, g, t, n, H: b.max.y, L: Math.max(s.x * c + s.z * d, .4) };
  })());

  // ---------- une vue par partie ----------
  const V = [...document.querySelectorAll('.place[data-jouet]')].map(el => {
    const sec = el.closest('.ecran'), toile = document.createElement('canvas'), f = ['rose', 'prune', 'jaune'].find(c => sec.classList.contains(c)); toile.className = 'toile'; toile.setAttribute('aria-hidden', 'true'); sec.append(toile);
    return { el, sec, toile, c2: toile.getContext('2d'), h1: sec.querySelector('.t1'), id: el.dataset.jouet, fond: FONDS[f], j: null, etat: 0, t: 0, h: 0, vy: 0, ry: 0, vr: 0, s: 0, vs: 0, a: 0, p: { on: false, y: 0, v: 0, f: 0, t: 0 }, vu: false };
  });
  let lent = 1;
  function taille(v) {
    const S = v.sec.getBoundingClientRect(), e = v.el.getBoundingClientRect(), W = v.sec.clientWidth, H = Math.round(Math.min(v.sec.clientHeight, e.bottom - S.top + Math.max(30, e.height * .12))), d = leger ? .6 : Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / (W * H))) * lent, w = Math.round(W * d), h = Math.round(H * d);
    if (v.toile.width !== w || v.toile.height !== h) { v.toile.width = w; v.toile.height = h; v.toile.style.height = H + 'px'; } Object.assign(v, { W, H, w, hh: h, cx: e.left - S.left + e.width / 2, bas: e.bottom - S.top, pw: e.width, ph: e.height }); cadre(v);
    const mw = Math.max(...V.map(q => q.w || 0)), mh = Math.max(...V.map(q => q.hh || 0)); if (gl.width < mw || gl.height < mh) rendu.setSize(Math.max(gl.width, mw), Math.max(gl.height, mh), false);
  }
  function cadre(v) { if (!v.j) return; const j = v.j, vol = j.o.vol || 0; v.k = Math.min(v.pw * (j.o.m || .94) / j.L, v.ph * .94 / (j.H + vol)); v.cy = v.bas - v.ph * .03 - (j.H / 2 + vol) * v.k * Math.cos(ELEV) - Math.max(0, v.ph * .94 - (j.H + vol) * v.k) * (j.o.haut || 0); v.haut = v.cy / v.k + j.H / 2 + .4; }

  // ---------- mouvement ----------
  const pose = (n, x = 0, y = 0, z = 0) => { if (n) n.position.set(n.userData.p.x + x, n.userData.p.y + y, n.userData.p.z + z); }, tourne = (n, x = 0, y = 0, z = 0) => { if (n) n.rotation.set(n.userData.r.x + x, n.userData.r.y + y, n.userData.r.z + z); };
  function choc(v, f) {
    v.vs += 2.4 * f; const S = v.toile.getBoundingClientRect(), x = S.left + v.cx; if (v.h1) secoue(v.h1, x, f); const g = v.sec.querySelector('.vig'); if (g && f > .5) g.animate([{ translate: '0 0' }, { translate: '0 -' + 16 * f + 'px', offset: .3 }, { translate: '0 0', offset: .62 }, { translate: '0 -4px', offset: .8 }, { translate: '0 0' }], { duration: 560, delay: 60, easing: 'ease-out' });
  }
  const VIE = {
    voiture(v, dt, n) { // moteur au ralenti ; quand on descend, la voiture braque et file vers la gauche
      v.gaz = Math.max(0, (v.gaz || 0) - dt * .9); const g = Math.min(1, v.gaz), a = v.etat < 3 ? 0 : 1, q = v.sortie, x = q * q * 7, dx = x - (v.x || 0), b = Math.min(1, q * 2.4); v.x = x; v.vire = (-1.5 - v.ry) * b * b * (3 - 2 * b); v.roue = (v.roue || 0) + dt * g * 26 + dx * 3.2 + (v.etat === 3 ? 0 : dt * 2);
      pose(n.corps, 0, a * (Math.sin(v.t * 41) * .003 + g * Math.sin(v.t * 67) * .008) - v.s * .1, 0); tourne(n.corps, -g * .055 * Math.sin(Math.min(1, v.gaz) * Math.PI) - borne(dx * 1.2, -.1, .1), 0, a * Math.sin(v.t * 38) * .0022); for (let i = 0; i < 4; i++) tourne(n['roue' + i], v.roue, 0, 0); return true;
    },
    tong(v, dt, n) { // respire, et cogne le sol quand on la touche (et une fois toute seule, pour montrer)
      if (v.etat === 3 && !v.montre) { v.seul = (v.seul || 0) + dt; if (v.seul > 1.1) { v.montre = true; v.coup = v.coup || .95; } }
      let b = Math.sin(v.t * 2.3) * .1, y = 0; const c = v.coup || 0; if (c > 0) { v.coup = Math.max(0, c - dt); const k = 1 - v.coup / .95; if (k < .42) { b = -2.5 * Math.sin(k / .42 * Math.PI / 2); y = .16 * Math.sin(k / .42 * Math.PI); } else if (k < .56) { b = mix(-2.5, .55, ((k - .42) / .14) ** 2); if (!v.tape && k > .53) { v.tape = true; choc(v, 1.15); } } else b = mix(.55, 0, (k - .56) / .44); if (!v.coup) v.tape = false; }
      if (v.etat < 3) b = -1.9 + Math.sin(v.t * 17) * .35; tourne(n.bras_g, b * .85, 0, b * .12); tourne(n.bras_d, b * .85, 0, -b * .12); tourne(n.machoire, Math.max(0, -b) * .12, 0, 0); v.flote = y; v.j.t.scale.y *= 1 + Math.sin(v.t * 2.3) * .008; return true;
    },
    ile(v, dt, n) { // flotte et tourne doucement ; les cabanes sautent l'une après l'autre
      v.flot = Math.min(1, (v.flot || 0) + (v.etat === 3 ? dt : 0)); if (v.etat === 3 && !v.pris) v.ry += dt * .16; v.flote = Math.sin(v.t * 1.5) * .05 * v.flot; for (let i = 0; i < 5; i++) { const b = n['batiment' + i]; if (!b) continue; const c = (v.saut || 9) - i * .09; let e = 1, y = 0; if (c > 0 && c < .7) { e = 1 + Math.sin(c * 16) * .22 * Math.exp(-c * 6); y = Math.max(0, Math.sin(c / .34 * Math.PI)) * .2 * (c < .34 ? 1 : 0); } b.scale.set(2 - e, e, 2 - e); pose(b, 0, y, 0); } if (v.saut < 9) v.saut += dt; return true;
    },
    heros(v, dt, n) { // chacun son saut ; les bras s'écartent (dans l'autre sens la main entre dans le bob)
      v.fete = Math.max(0, (v.fete || 0) - dt); const f = Math.min(1, v.fete * 2); ['garcon', 'fille'].forEach((q, i) => { const c = v.t * 5.2 + i * Math.PI, y = Math.abs(Math.sin(c / 2)) * (f * .3), a = (.5 + .5 * Math.sin(v.t * (4 + f * 7) + i)) * (.2 + f * .5); pose(n[q], 0, y, 0); tourne(n[q], 0, f * Math.sin(v.t * 3 + i * 2) * .25, 0); tourne(n[q + '_bras_g'], 0, 0, -a); tourne(n[q + '_bras_d'], 0, 0, a); }); return true;
    },
    cochon(v, dt, n) { piece(v, dt, n.piece); return true; },
  };
  // la pièce : la pince la tient au-dessus de la fente, la lâche au toucher, puis en rapporte une autre
  function piece(v, dt, o) {
    const j = v.j, q = v.pc || (v.pc = { e: 0, t: 0, y: 0, v: 0 }), f = j.o.fente, h0 = j.H + .4; if (v.etat < 3) { o.visible = false; return; } q.t += dt;
    if (q.e === 0) { if (q.t > .55) { q.e = 1; q.t = 0; } o.visible = false; return; }
    if (q.e === 1) { const k = Math.min(1, q.t / .75), e = 1 - (1 - k) ** 3; q.y = mix(v.haut + 1, h0, e); v.a = Math.sin(q.t * 5) * .16 * Math.exp(-q.t * 1.1) + Math.sin(q.t * 1.7) * .025 * k; v.p.on = true; v.p.f = 0; if (!v.montre && q.t > 2.2) v.montre = v.lacher = true; if (k >= 1 && v.lacher) { v.lacher = false; q.e = 2; q.t = 0; q.v = 0; v.p.v = 0; v.p.t = 0; } }
    else if (q.e === 2) { q.v -= G * dt; q.y += q.v * dt; v.p.f = Math.min(1, q.t / .1); if (q.y < j.H - .42) { q.e = 3; q.t = 0; choc(v, .85); } }
    else if (q.t > .7) { q.e = 1; q.t = 0; }
    o.visible = q.e < 3; o.position.set(f[0] + (q.e === 1 ? Math.sin(v.a) * (v.haut - q.y) * .5 : 0), q.y, f[1]); o.rotation.set(0, 0, q.e === 1 ? v.a : 0); v.px = f[0]; v.pz = f[1]; if (q.e === 1) v.p.y = q.y + .08 + LP * j.o.g;
  }
  function avance(v, dt) {
    const j = v.j, p = v.p, o = j.o; v.t += dt; const vol = o.vol || 0;
    if (v.etat === 1) {
      const k = Math.min(1, v.t / (o.petit ? .55 : .95)), e = 1 - (1 - k) ** 3, h1 = o.petit ? .45 : .62; v.h = mix(v.haut + .6, h1 + vol, e); v.a = Math.sin(v.t * 6) * .2 * Math.exp(-v.t * 1.5); p.f = 0; p.y = v.h + j.H + o.prise + LP * o.g; if (k >= 1 && v.t > (o.petit ? .58 : 1.04)) { v.etat = 2; v.vy = 0; p.t = 0; p.v = 0; }
    } else if (v.etat === 2) {
      v.a *= Math.exp(-dt * 9); if (vol) { v.vy += (-60 * (v.h - vol) - 7 * v.vy) * dt; v.h += v.vy * dt; if (!v.touche1 && v.h < vol) { v.touche1 = true; choc(v, .7); } if (Math.abs(v.h - vol) + Math.abs(v.vy) < .02) { v.h = vol; v.etat = 3; v.saut = v.repos = 0; } }
      else { v.vy -= G * dt; v.h += v.vy * dt; if (v.h <= 0) { v.h = 0; const f = -v.vy / 5.4; if (f > .32) { choc(v, Math.min(1.1, f)); v.vy = -v.vy * .26; } else { v.vy = 0; v.etat = 3; v.gaz = .7; v.fete = 1.6; v.vr = v.id === 'voiture' ? .9 : 0; v.repos = 0; } } }
    }
    if (v.etat >= 2 && !(v.id === 'cochon' && v.pc && v.pc.e === 1)) { p.t += dt; p.f = Math.min(1, p.t / .11); if (p.t > .2) { p.v += 22 * dt; p.y += p.v * dt; } if (p.y > v.haut + LP + 1) p.on = false; }
    v.vs += (-260 * v.s - 13 * v.vs) * dt; v.s += v.vs * dt; const s = borne(v.s, -.22, .22); j.t.scale.set(1 + s * .55, 1 - s, 1 + s * .55); j.t.position.set(0, 0, 0);
    if (!v.pris) { v.vr *= Math.exp(-dt * 2.6); v.repos = (v.repos || 0) + dt; if (v.repos > 1.6 && v.id !== 'ile') { const d = Math.atan2(Math.sin(o.ry - v.ry), Math.cos(o.ry - v.ry)); v.ry += d * Math.min(1, dt * 1.8); } v.ry += v.vr * dt; }
    const r = v.sec.getBoundingClientRect(); v.sortie = v.etat === 3 ? borne(-r.top / innerHeight, 0, 1) : 0; v.flote = 0; const vit = VIE[v.id] ? VIE[v.id](v, dt, j.n) : false;
    j.g.position.set(Math.sin(v.a) * (v.haut - v.h) * (v.etat === 1 ? .5 : 0) - (v.x || 0), v.h + v.flote, 0); j.g.rotation.set(0, v.ry + (v.vire || 0), 0); if (v.etat === 1) { j.g.rotation.order = 'ZYX'; j.g.rotation.z = v.a; }
    if (o.petit && v.etat === 3) j.g.rotation.y = v.ry + Math.sin(v.t * 1.4) * .35;
    return vit || v.etat < 3 || p.on || v.pris || Math.abs(v.vr) > .01 || Math.abs(v.s) + Math.abs(v.vs) > .002 || o.petit || v.repos < 5;
  }
  function dessine(v) {
    const j = v.j, p = v.p; for (const q of V) if (q.j) q.j.g.visible = false; j.g.visible = true; pince.visible = p.on; sol.material.color.set(v.fond[1]); sol.material.opacity = v.fond[2]; ciel.groundColor.set(v.fond[0]); dos.color.set(v.fond[0]).lerp(new THREE.Color('#fff'), .45);
    if (p.on) { const c = v.id === 'cochon' && v.etat === 3; mP.scale.setScalar(j.o.g); const L = v.haut + 1.4 - p.y, x0 = c ? v.px : 0, z0 = c ? v.pz : 0; let x = x0, z = z0; if (c) { x = x0 * Math.cos(v.ry) + z0 * Math.sin(v.ry); z = -x0 * Math.sin(v.ry) + z0 * Math.cos(v.ry); } pince.position.set(x + Math.sin(v.a) * L * .5, p.y, z); pince.rotation.set(0, 0, v.a); doigts.forEach((d, i) => { d.rotation.x = repos[i] + mix(c ? .1 : -.02, -.5, p.f); }); }
    oeil.fov = 2 * Math.atan(v.H / (2 * v.k * DIST)) * 180 / Math.PI; const fy = j.H / 2 + (j.o.vol || 0); oeil.position.set(0, fy + Math.sin(ELEV) * DIST, Math.cos(ELEV) * DIST); oeil.lookAt(0, fy, 0); oeil.aspect = v.W / v.H; oeil.setViewOffset(v.W, v.H, v.W / 2 - v.cx, v.H / 2 - v.cy, v.W, v.H); oeil.updateProjectionMatrix();
    rendu.setViewport(0, 0, v.w, v.hh); rendu.setScissor(0, 0, v.w, v.hh); rendu.setScissorTest(true); rendu.shadowMap.needsUpdate = true; rendu.render(monde, oeil); v.c2.globalCompositeOperation = 'copy'; v.c2.drawImage(gl, 0, gl.height - v.hh, v.w, v.hh, 0, 0, v.w, v.hh);
  }
  let marche = false, prec = 0, mou = 0, calme = false;
  function image(t) {
    if (t - prec < (calme ? 30 : 10)) return requestAnimationFrame(image); // écran à 120 images par seconde : une sur deux ; jouet laissé tranquille : 30 par seconde
    const reel = (t - prec) / 1000, dt = sobre ? 1e-4 : borne(reel, .004, .034); prec = t; let n = 0; if (!calme && reel > .036 && reel < .25) { if (++mou > 50 && lent > .5) { lent *= .75; mou = 0; V.forEach(v => { if (v.W) taille(v); }); } } else if (mou > 0) mou -= .5;
    if (!document.documentElement.classList.contains('fige')) for (const v of V) if (v.vu && v.j && v.etat) { if (avance(v, dt) && !sobre) v.dort = 6; else v.dort--; if (v.dort > 0) { dessine(v); n++; } }
    calme = !V.some(v => v.vu && v.etat && (v.etat < 3 || v.pris || v.repos < 8)); if (n || document.documentElement.classList.contains('fige') && V.some(v => v.vu)) requestAnimationFrame(image); else marche = false;
  }
  function reveille() { for (const v of V) v.dort = 6; if (!marche) { marche = true; prec = performance.now() - 16; requestAnimationFrame(image); } }
  rendu.setPixelRatio(1);

  async function amene(v, id = v.id) { // le jouet descend avec la pince
    const j = await prend(id).catch(() => { v.el.classList.add('image'); }); if (!j || v.veut !== id) return; if (v.j && v.j !== j) v.j.g.visible = false; Object.assign(v, { j, t: 0, vy: 0, ry: j.o.ry, vr: 0, s: 0, vs: 0, a: 0, repos: 9 }); taille(v); v.etat = 1; v.h = v.haut + .6; v.p.on = true; v.p.y = v.haut + 2;
    if (sobre) { v.etat = 3; v.h = j.o.vol || 0; v.p.on = false; } reveille();
  }
  // ---------- doigt et souris ----------
  for (const v of V) {
    let d = null; const e = v.el;
    e.addEventListener('pointerdown', q => { if (q.button) return; d = { id: q.pointerId, x: q.clientX, y: q.clientY, x0: q.clientX, t: performance.now() }; }); const fini = q => { if (!d || q.pointerId !== d.id) return; const court = performance.now() - d.t < 320 && Math.hypot(q.clientX - d.x0, q.clientY - d.y) < 12; d = null; v.pris = false; v.repos = 0; if (court && q.type === 'pointerup') touche(v); };
    e.addEventListener('pointermove', q => { if (!d || q.pointerId !== d.id || v.etat < 3) return; const x = q.clientX - d.x; d.x = q.clientX; if (!v.pris && Math.abs(q.clientX - d.x0) > 6) { v.pris = true; try { e.setPointerCapture(d.id); } catch (_) { } } if (v.pris) { v.ry += x / v.pw * 4.6; v.vr = mix(v.vr, x / v.pw * 4.6 * 60, .4); reveille(); } }); for (const n of ['pointerup', 'pointercancel']) e.addEventListener(n, fini);
  }
  function touche(v) { if (v.etat < 3) return; if (v.id === 'voiture') { v.gaz = 1.6; choc(v, .45); } else if (v.id === 'tong') { if (!v.coup) v.coup = .95; } else if (v.id === 'ile') { v.saut = 0; choc(v, .5); } else if (v.id === 'heros') { v.fete = 2.2; choc(v, .6); } else if (v.id === 'cochon') { if (v.pc && v.pc.e === 1) v.lacher = true; else v.vs += 1.2; } reveille(); }
  { const b = document.getElementById('kofi'), v = V.find(q => q.id === 'cochon'); if (b && v) for (const n of ['pointerenter', 'focus']) b.addEventListener(n, () => { v.lacher = true; v.repos = 0; reveille(); }); }

  new ResizeObserver(() => { for (const v of V) if (v.W && (v.sec.clientWidth !== v.W || v.vu)) taille(v); reveille(); }).observe(document.documentElement);
  const places = new ResizeObserver(() => { for (const v of V) if (v.W && v.vu && v.id !== 'noms') taille(v); reveille(); }); V.forEach(v => places.observe(v.el));
  const vue = new IntersectionObserver(l => { for (const o of l) { const v = V.find(q => q.sec === o.target); v.vu = o.isIntersecting; if (v.vu && v.W) taille(v); } reveille(); }); V.forEach(v => vue.observe(v.sec));
  const noms = V.find(v => v.id === 'noms');
  return {
    V, touche,
    ici(sec) { const i = V.findIndex(v => v.sec === sec), v = V[i]; if (v && v.id !== 'noms' && !v.etat && v.veut !== v.id) { v.veut = v.id; amene(v); } const s = V[i < 0 ? 0 : i + 1]; if (s) prend(s.id === 'noms' ? 'snake' : s.id).catch(() => { }); },
    nom(id, a) { // le petit jouet du nom visité
      const v = noms; if (!v) return; v.veut = id; if (!id) { v.etat = 0; v.c2.clearRect(0, 0, v.w || 0, v.hh || 0); return; } const S = v.sec.getBoundingClientRect(), r = a.getBoundingClientRect(), h = parseFloat(getComputedStyle(a).fontSize), debout = innerHeight > innerWidth, t = debout ? Math.min(h * 1.9, S.width * .3) : h * 1.3; Object.assign(v.el.style, { width: t + 'px', height: t + 'px', left: (debout ? S.width - t * 1.04 : Math.min(S.width - t * 1.05, r.right - S.left - t * .6)) + 'px', top: r.top - S.top + h * .74 - t + 'px' }); v.etat = 0; amene(v, id);
    },
  };
}
