import { calme } from '../calme.js';
import { t as _T_ } from '../../i18n.js';
// TONGKITONG — plateformes 3D : grimpe jusqu'à la Tong d'or en évitant les tonneaux de tongs
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { genLevel, yAt, TYPE_NAMES, WORLD_W, rng, TYPES as TYPES_INF } from './level.js';
import { charge, pret, sans, objet, decor, makeBoss, makeHero, makeBarrel, makeCrab, makeBasket, plankTex, palm, flipflop, SKINS, BOSSES } from './models.js';
import { Particles } from '../carnage/fx.js';
import { CSS } from './style.js';
import { makeMusic } from '../music.js';
import { NOEL } from '../noel.js';
import { noelTong } from '../noel3d.js';

const KEY = 'arc_tong';
const UP = [
  { id: 'life', name: _T_('+1 vie au départ'), cost: [800, 2200], desc: _T_('Commence avec plus de vies') },
  { id: 'swat', name: _T_('Tapette longue durée'), cost: [500, 1300], desc: _T_('+3 s de tapette par niveau') },
  { id: 'magnet', name: _T_('Aimant à pièces'), cost: [1500], desc: _T_('Attire les pièces proches') },
];
const fmt = n => Math.round(n).toLocaleString((window.__loc||'fr-FR'));
function load() { let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} return Object.assign({ money: 0, skin: 'base', skins: ['base'], up: {}, best: 0, maxLvl: 1 }, s || {}); }
function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

function sandTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = NOEL ? '#c3d3e6' : '#f1d39a'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) { const v = Math.random(); x.fillStyle = v < .5 ? `rgba(160,110,60,${Math.random() * .25})` : `rgba(255,250,235,${Math.random() * .35})`; x.fillRect(Math.random() * 256, Math.random() * 256, 1, 1); }
  for (let y = 0; y < 256; y += 9) { x.strokeStyle = 'rgba(170,120,70,.12)'; x.lineWidth = 2; x.beginPath(); for (let X = 0; X <= 256; X += 8) x.lineTo(X, y + Math.sin(X * .05 + y) * 2); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 4); t.anisotropy = 4; return t;
}
// normales d'eau : vagues superposées, lissées, qui bouclent
function waterNormal() {
  const N = 128, h = new Float32Array(N * N);
  for (let o = 0; o < 4; o++) { const f = 2 << o, a = 1 / (o + 1), ph = Math.random() * 6; for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) h[y * N + X] += a * (Math.sin((X / N) * 6.283 * f + ph) * Math.cos((y / N) * 6.283 * (f + 1) - ph) + Math.sin(((X + y) / N) * 6.283 * f * .5 + ph * 2) * .5); }
  const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) { const dx = h[y * N + (X + 1) % N] - h[y * N + (X - 1 + N) % N], dy = h[((y + 1) % N) * N + X] - h[((y - 1 + N) % N) * N + X], l = Math.hypot(dx, dy, .5), i = (y * N + X) * 4; im.data[i] = (-dx / l * .5 + .5) * 255; im.data[i + 1] = (-dy / l * .5 + .5) * 255; im.data[i + 2] = (.5 / l * .5 + .5) * 255; im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function launch(ctx = {}) {
  const save = load(), sound = ctx.sound !== false;
  if (!document.getElementById('tk-css')) { const s = document.createElement('style'); s.id = 'tk-css'; s.textContent = CSS; document.head.appendChild(s); }
  const root = document.createElement('div'); root.className = 'tk'; root.innerHTML = '<div class="tkstage"><canvas></canvas><div class="tkhud"></div></div><div class="tkpad"></div><div class="tkui"></div>';
  document.body.appendChild(root);
  const stage = root.querySelector('.tkstage'), cv = stage.querySelector('canvas'), hudEl = root.querySelector('.tkhud'), pad = root.querySelector('.tkpad'), ui = root.querySelector('.tkui');
  let alive = true;

  // ---------- audio ----------
  let ac = null; try { if (sound) ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  const tone = (f, d = .1, type = 'square', v = .06, slide = 0) => { if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d); };
  const sfx = {
    jump: () => tone(320, .18, 'square', .05, 400), step: () => tone(90, .04, 'triangle', .03), coin: () => { tone(988, .07, 'square', .04); setTimeout(() => tone(1319, .12, 'square', .04), 60); },
    kick: () => tone(240, .12, 'sawtooth', .06, 260), smash: () => { tone(180, .2, 'sawtooth', .08, -120); tone(90, .3, 'square', .05, -40); }, die: () => { tone(500, .6, 'square', .07, -420); }, throw: () => tone(140, .15, 'triangle', .07, 60),
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, .18, 'square', .05), i * 110)), score: () => tone(1200, .06, 'triangle', .04), stomp: () => tone(60, .25, 'sine', .15, -20),
  };
  const music = makeMusic(ac, null, .32);
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  // ---------- rendu ----------
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  const camera = new THREE.PerspectiveCamera(36, 1, .5, 900);
  let SW = 400, SH = 600;
  function resize() { const r = stage.getBoundingClientRect(); SW = Math.max(100, r.width); SH = Math.max(100, r.height); renderer.setSize(SW, SH, false); cv.style.width = SW + 'px'; cv.style.height = SH + 'px'; camera.aspect = SW / SH; camera.updateProjectionMatrix(); }
  const onRz = () => setTimeout(() => { if (alive) resize(); }, 50); addEventListener('resize', onRz);

  // ---------- état ----------
  let scene, fx, L, hero, H, boss, barrels = [], crabs = [], springs = [], items = [], rivets = [], holes = [], meshes = {};
  const stable = calme(); // pas de secousses si le joueur ou son téléphone les refuse
  let mode = 'menu', lvl = 1, lives = 3, score = 0, coinsRun = 0, bonus = 5000, bonusT = 0, throwT = 2, flipT = 0, t = 0, shake = 0, deadT = 0, winT = 0, barrelCount = 0, swatMax = 8;
  const input = { l: 0, r: 0, u: 0, d: 0, j: 0, k: 0 };
  let jumpEdge = false, kickEdge = false;
  // basket : ramassée au 1er étage, gardée tout le niveau (même après une vie perdue) ; coup de pied court puis recharge
  const KICK = .28, KICK_CD = 4; let basket = false, kickT = 0, kickCd = 0;

  function buildScene() {
    scene = new THREE.Scene();
    const amb = L.tier % 4;
    let sky = L.type === 'ascenseurs' ? ['#ffb36b', '#6d28d9'] : L.type === 'jetee' ? ['#a5f3fc', '#2563eb'] : L.type === 'rivets' ? ['#fca5a5', '#1e1b4b'] : ['#fde68a', '#38bdf8'];
    if (NOEL) sky = L.type === 'ascenseurs' ? ['#ffc2a8', '#47308f'] : L.type === 'jetee' ? ['#d8ecff', '#2f74c4'] : L.type === 'rivets' ? ['#7fb4e6', '#0c1445'] : ['#ffe6ee', '#5aa9e6'];
    if (amb === 1) sky = ['#fdba74', '#9d174d']; else if (amb === 2) sky = ['#312e81', '#020617']; else if (amb === 3) sky = ['#64748b', '#1e293b'];
    scene.background = new THREE.Color(sky[1]); scene.fog = new THREE.Fog(sky[0], NOEL ? 44 : 70, NOEL ? 128 : 180); // Noël : le village reste dans la brume, les planchers ressortent
    { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = amb === 2 ? .2 : .45; pm.dispose(); }
    const skyM = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(sky[0]) }, b: { value: new THREE.Color(sky[1]) } },
      vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;varying vec3 p;void main(){gl_FragColor=vec4(mix(a,b,clamp(p.y*1.6+.2,0.,1.)),1.);}' }));
    scene.add(skyM);
    scene.add(new THREE.HemisphereLight(amb === 2 ? '#8ea2ff' : amb === 3 ? '#cbd5e1' : '#fff6e0', '#3b5a7a', amb === 2 ? .55 : amb === 3 ? .8 : 1.1));
    const sun = new THREE.DirectionalLight(amb === 1 ? '#ffb27a' : amb === 2 ? '#a5b4fc' : '#fff1d0', amb === 2 ? 1.1 : amb === 3 ? 1.5 : 2.4); sun.position.set(18, 50, 30); sun.target.position.set(13, 15, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 30, bottom: -26, near: 5, far: 120 }); sun.shadow.bias = -.0005; scene.add(sun, sun.target);
    // soleil, mer, îles
    const sd = new THREE.Mesh(new THREE.CircleGeometry(amb === 2 ? 5 : 7, 32), new THREE.MeshBasicMaterial({ color: amb === 2 ? '#e0e7ff' : amb === 1 ? '#ffb86b' : '#fff7c2', fog: false })); sd.position.set(48, amb === 1 ? 14 : 46, -170); sd.visible = amb !== 3; scene.add(sd);
    if (amb === 2) { const sg = new THREE.BufferGeometry(), sp = []; for (let k = 0; k < 500; k++) { const a = Math.random() * 6.28, y = .1 + Math.random() * .9, q = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * q * 380, y * 380, Math.sin(a) * q * 380 - 60); } sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false }))); }
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(800, 400, 80, 40), new THREE.MeshPhysicalMaterial({ color: amb === 2 ? '#0b2a4a' : NOEL ? '#4f9fcf' : '#1677b8', roughness: .14, metalness: .05, clearcoat: 1, clearcoatRoughness: .1, normalMap: waterNormal(), normalScale: new THREE.Vector2(.55, .55), envMapIntensity: 1.2 }));
    sea.material.normalMap.repeat.set(40, 20);
    sea.rotation.x = -Math.PI / 2; sea.position.set(13, -3, -150); scene.add(sea); meshes.sea = sea;
    const sand = new THREE.Mesh(new THREE.BoxGeometry(80, 6, 30), new THREE.MeshStandardMaterial({ color: '#ffffff', map: sandTex(), roughness: 1 })); sand.position.set(13, -3.02, -4); sand.receiveShadow = true; scene.add(sand);
    for (let k = 0; k < 5; k++) { const i = new THREE.Mesh(new THREE.SphereGeometry(10 + k * 3, 16, 8, 0, 6.28, 0, 1.4), new THREE.MeshStandardMaterial({ color: k % 2 ? '#2f855a' : '#38a169', roughness: 1, flatShading: true })); i.scale.y = .45; i.position.set(-60 + k * 40, -4, -110 - k * 12); scene.add(i); }
    if (!pret()) for (const [x, z, h] of [[-5, -3, 9], [-8, -9, 11], [31, -4, 10], [34, -11, 12], [-3, -14, 8], [29, -16, 9]]) { const p = palm(h); p.position.set(x, -.1, z); p.rotation.y = x; scene.add(p); }
    fx = { add: new Particles(scene, 900, 'fire', true), puff: new Particles(scene, 600, 'smoke', false), dot: new Particles(scene, 600, 'dot', true) };
    // poutres
    const col = { plage: '#c4874a', jetee: '#7c8796', ascenseurs: '#f472b6', rivets: '#dc2626' }[L.type];
    const ptex = pret() ? null : plankTex(col);
    meshes.conv = [];
    if (pret()) { // sols, échelles, poteaux et palmiers : une seule série par modèle ; les tapis roulants gardent leur bande animée
      scene.add(decor(L, yAt));
      for (const g of L.girders) if (g.cv !== undefined && L.type === 'jetee') { const m = convMat(), b = new THREE.Mesh(new THREE.BoxGeometry(g.x1 - g.x0, .05, 2.3), [m, m, m, m, m, m]); m.map.repeat.set((g.x1 - g.x0) / 4, 1); b.position.set((g.x0 + g.x1) / 2, g.yL + .012, 0); b.receiveShadow = true; scene.add(b); meshes.conv.push({ g, m }); }
    } else for (const g of L.girders) {
      const len = Math.hypot(g.x1 - g.x0, g.yR - g.yL), ang = Math.atan2(g.yR - g.yL, g.x1 - g.x0);
      const tx = ptex.clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(len / 4, 1); tx.needsUpdate = true;
      const isC = g.cv !== undefined && L.type === 'jetee';
      const top = isC ? convMat() : new THREE.MeshStandardMaterial({ map: tx, roughness: .8, color: g.kind === 'goal' ? '#facc15' : '#ffffff' });
      const side = new THREE.MeshStandardMaterial({ map: tx, roughness: .8, color: g.kind === 'goal' ? '#eab308' : '#d4d4d4' });
      const b = new THREE.Mesh(new THREE.BoxGeometry(len, .55, 3), [side, side, top, side, side, side]);
      b.position.set((g.x0 + g.x1) / 2 + Math.sin(ang) * .275, (g.yL + g.yR) / 2 - Math.cos(ang) * .275, 0); b.rotation.z = ang; b.castShadow = b.receiveShadow = true; scene.add(b);
      if (isC) { meshes.conv.push({ g, m: top }); }
      // pilotis
      if (g.yL > 1 && L.type !== 'ascenseurs') for (let x = g.x0 + 1.5; x < g.x1; x += 8) { const y = yAt(g, x); const p = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, 2.4, 6), side); p.position.set(x, y - 1.5, -1.2); scene.add(p); }
    }
    // échelles
    const lm = new THREE.MeshStandardMaterial({ color: L.type === 'plage' ? '#7c4a1e' : '#94a3b8', roughness: .7 });
    if (!pret()) for (const l of L.ladders) {
      const g = new THREE.Group(), h = l.yt - l.yb;
      for (const s of [-1, 1]) { if (l.broken) { for (const [a, b] of [[0, .32], [.68, 1]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(.12, h * (b - a), .12), lm); r.position.set(s * .42, l.yb + h * (a + b) / 2, .9); g.add(r); } } else { const r = new THREE.Mesh(new THREE.BoxGeometry(.12, h, .12), lm); r.position.set(s * .42, l.yb + h / 2, .9); g.add(r); } }
      for (let y = .5; y < h; y += .55) { if (l.broken && y / h > .32 && y / h < .68) continue; const rg = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .84, 6), lm); rg.rotation.z = Math.PI / 2; rg.position.set(0, l.yb + y, .9); g.add(rg); }
      g.position.x = l.x; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g);
    }
    // ascenseurs
    meshes.lifts = [];
    for (const lf of L.lifts) {
      const cm = new THREE.MeshStandardMaterial({ color: '#334155', metalness: .6, roughness: .4 });
      for (const x of [lf.x0 + .2, lf.x1 - .2]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, lf.ymax - lf.ymin + 4, 5), cm); c.position.set(x, (lf.ymin + lf.ymax) / 2, -.3); scene.add(c); }
      for (let k = 0; k < lf.n; k++) { const p = objet('nacelle') || new THREE.Mesh(new THREE.BoxGeometry(lf.x1 - lf.x0, .45, 2.6), new THREE.MeshStandardMaterial({ color: '#22d3ee', roughness: .4, metalness: .3 })); if (pret()) p.scale.x = (lf.x1 - lf.x0) / 3; p.castShadow = p.receiveShadow = true; scene.add(p); meshes.lifts.push({ lf, k, m: p }); }
    }
    if (NOEL) noelTong(scene, L, yAt);
    // objectif : la Tong d'or
    if (L.goal && pret()) { const gg = new THREE.Group(), tr = objet('trophee'), so = objet('socle'); tr.position.y = .75; gg.add(so, tr); gg.position.set(L.goal.x + 2.2, L.goal.y, 0); scene.add(gg); meshes.trophy = tr; }
    else if (L.goal) {
      const gg = new THREE.Group(), ped = new THREE.Mesh(new THREE.CylinderGeometry(.6, .8, .8, 12), new THREE.MeshStandardMaterial({ color: '#334155' })); ped.position.y = .4; gg.add(ped);
      const tr = flipflop('#facc15', '#fde047', 2.2); tr.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.metalness = .35; o.material.roughness = .25; o.material.color = new THREE.Color('#ffd23f'); o.material.emissive = new THREE.Color('#8a5a00'); } }); tr.rotation.x = -.9; tr.position.y = 1.9; gg.add(tr); meshes.trophy = tr;
      gg.position.set(L.goal.x + 2.2, L.goal.y, 0); scene.add(gg);
    }
    // seau d'où sortent les crabes
    if (L.bucket && pret()) { const bk = objet('seau'); bk.position.set(L.bucket.x, L.bucket.y, 0); bk.rotation.y = .3; scene.add(bk); }
    else if (L.bucket) { const bk = new THREE.Mesh(new THREE.CylinderGeometry(.9, .7, 1.4, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#ef4444', side: THREE.DoubleSide })); bk.position.set(L.bucket.x, L.bucket.y + .7, 0); bk.castShadow = true; scene.add(bk); }
    // boss
    boss = makeBoss(L.bossV); boss.g.position.set(L.boss.x, L.boss.y + 2.95, -.4); boss.g.scale.setScalar(.95); scene.add(boss.g);
    boss.held = makeBarrel(0); boss.held.g.visible = false; scene.add(boss.held.g);
    // héros
    hero = makeHero(save.skin); scene.add(hero.g);
    // objets
    items = L.items.map(it => {
      let m;
      if (pret()) { m = new THREE.Group(); const o = it.k === 'basket' ? makeBasket() : objet(it.k === 'coin' ? 'piece' : it.k === 'swat' ? 'tapette' : 'glace'); if (it.k === 'swat') { o.scale.setScalar(.78); o.position.y = -.55; } else if (it.k === 'basket') o.scale.setScalar(1.45); else if (it.k === 'coin') o.scale.setScalar(1.12); m.add(o); }
      else if (it.k === 'basket') m = makeBasket();
      else if (it.k === 'coin') { m = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .08, 18), new THREE.MeshStandardMaterial({ color: '#facc15', metalness: .8, roughness: .25, emissive: '#5a3d00' })); m.rotation.x = Math.PI / 2; }
      else if (it.k === 'swat') { m = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1, 6), new THREE.MeshStandardMaterial({ color: '#a16207' })); m.add(h); const n = new THREE.Mesh(new THREE.BoxGeometry(.6, .6, .07), new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#0a4a1a' })); n.position.y = .7; m.add(n); }
      else { m = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(.3, .8, 12), new THREE.MeshStandardMaterial({ color: '#d4a373' })); c.rotation.x = Math.PI; m.add(c); const s = new THREE.Mesh(new THREE.SphereGeometry(.33, 12, 10), new THREE.MeshStandardMaterial({ color: '#f9a8d4' })); s.position.y = .5; m.add(s); }
      m.position.set(it.x, it.y, .4); m.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(m);
      return Object.assign({}, it, { m, on: true });
    });
    rivets = L.rivets.map(r => { const m = objet('rivet') || new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .5, 12), new THREE.MeshStandardMaterial({ color: '#fde047', metalness: .6, roughness: .3 })); m.position.set(r.x, r.y + .05, 0); scene.add(m); return Object.assign({}, r, { m, on: true }); });
    holes = [];
  }
  function convMat() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 32; const x = c.getContext('2d');
    x.fillStyle = '#1f2937'; x.fillRect(0, 0, 128, 32); x.fillStyle = '#facc15'; for (let i = 0; i < 128; i += 32) { x.beginPath(); x.moveTo(i + 6, 6); x.lineTo(i + 18, 16); x.lineTo(i + 6, 26); x.lineTo(i + 12, 26); x.lineTo(i + 24, 16); x.lineTo(i + 12, 6); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1);
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: .6 }); m.userData.neige = 1; return m; // tapis roulant : jamais sous la neige, le sens des flèches reste visible
  }

  // ---------- surfaces ----------
  function surfaces() {
    const out = [];
    for (const g of L.girders) out.push(g);
    for (const lf of L.lifts) for (let k = 0; k < lf.n; k++) { const y = liftY(lf, k); out.push({ x0: lf.x0, x1: lf.x1, yL: y, yR: y, lift: lf }); }
    return out;
  }
  function liftY(lf, k) { const span = lf.ymax - lf.ymin, p = ((t * lf.speed + k * span / lf.n) % span + span) % span; return lf.ymin + p; }
  const inHole = (g, x) => holes.some(h => !h.neuf && Math.abs(h.y - g.yL) < .1 && Math.abs(h.x - x) < .55);
  function ground(x, y, up = .35, down = .55) {
    let best = null, by = -1e9;
    for (const s of surfaces()) { if (x < s.x0 || x > s.x1) continue; const sy = yAt(s, x); if (sy > y + up || sy < y - down) continue; if (inHole(s, x)) continue; if (sy > by) { by = sy; best = s; } }
    return best;
  }
  function landing(x, y0, y1, skip) {
    let best = null, by = -1e9;
    for (const s of surfaces()) { if (x < s.x0 || x > s.x1 || (skip && skip.has(s))) continue; const sy = yAt(s, x); if (y0 >= sy - .08 && y1 <= sy && sy > by && !inHole(s, x)) { by = sy; best = s; } }
    return best;
  }

  // ---------- niveau ----------
  let inf = false;
  function startLevel(n, keepScore) {
    lvl = n; L = inf ? genLevel(n, { type: TYPES_INF[(Math.random() * 4) | 0], tier: Math.floor((n - 1) / 2), seed: (Date.now() & 0xffff) + n }) : genLevel(lvl);
    if (scene) { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    basket = false; kickCd = 0; buildScene(); resetRun();
    bonus = L.type === 'rivets' ? 6000 : 5000; bonusT = 0; throwT = 2.2; flipT = L.flip || 0;
    mode = 'play'; t = 0; banner((inf ? '♾ ' : '') + TYPE_NAMES[L.type] + _T_(' · Niveau ') + lvl + (L.type !== 'rivets' && L.bossV ? ' · ' + BOSSES[L.bossV].n : ''), 2000);
    music.play(L.type === 'rivets' ? 'tongboss' : lvl % 2 ? 'tong0' : 'tong1');
    hudBuild();
  }
  function resetRun() {
    for (const b of barrels) scene.remove(b.g); for (const c of crabs) scene.remove(c.g); for (const s of springs) scene.remove(s.g);
    barrels = []; crabs = []; springs = [];
    H = { x: L.start.x, y: L.start.y, vx: 0, vy: 0, mode: 'walk', face: 1, swat: 0, ph: 0, fallY: 0, lad: null, inv: 1.2, cl: mode === 'dead', stepT: 0 };
    if (L.type === 'rivets' || L.type === 'ascenseurs') for (let k = 0; k < L.crabs; k++) spawnCrab(k);
    deadT = 0; winT = 0; kickT = 0; jumpEdge = kickEdge = false; if (bonus <= 0) bonus = L.type === 'rivets' ? 6000 : 5000; // bonus épuisé : il repart, sinon la vie suivante est perdue aussitôt
    if (boss) { boss.g.position.y = L.boss.y + 2.95; boss.g.rotation.set(0, 0, 0); }
    hero.root.position.y = 0; hero.root.rotation.set(0, 0, 0);
  }
  function spawnCrab(k) {
    const c = makeCrab(); scene.add(c.g);
    let g, x;
    if (L.type === 'rivets') { const fl = L.girders.filter(q => !q.kind && q.yL > 5); g = fl[(k + 1) % fl.length]; x = k % 2 ? g.x1 - 2 : g.x0 + 2; }
    else if (L.type === 'ascenseurs') { g = L.girders.find(q => q.yL === 24) || L.girders[0]; x = (g.x0 + g.x1) / 2; }
    else { g = L.girders[0]; x = L.bucket ? L.bucket.x + 1 : 2; }
    crabs.push({ g: c.g, legs: c.legs, x, y: yAt(g, x), dir: k % 2 ? -1 : 1, mode: 'walk', lad: null, sp: 1.5 + L.tier * .3, ph: Math.random() * 6, cool: 0 });
  }

  // ---------- héros ----------
  function nearLadder(up) {
    for (const l of L.ladders) {
      if (Math.abs(H.x - l.x) > .5) continue;
      const top = l.broken ? l.yb + (l.yt - l.yb) * .32 : l.yt;
      if (up && H.y >= l.yb - .3 && H.y < top - .05) return l;
      if (!up && !l.broken && Math.abs(H.y - l.yt) < .35) return l;
      if (!up && H.y > l.yb + .05 && H.y <= top + .05 && H.mode === 'climb') return l;
    }
    return null;
  }
  function updHero(dt) {
    const h = H; if (h.inv > 0) h.inv -= dt; if (h.swat > 0) { h.swat -= dt; if (h.swat <= 0) banner('', 0); }
    if (kickCd > 0) kickCd -= dt; if (kickT > 0) kickT -= dt;
    if (kickEdge && basket && kickCd <= 0 && h.swat <= 0) { kickT = KICK; kickCd = KICK_CD; sfx.kick(); burst(h.x + (h.mode === 'climb' ? 0 : h.face * 1.1), h.y + .9, [1, .9, .4], 10); }
    for (const o of holes) if (o.neuf && (Math.abs(o.x - h.x) > .75 || Math.abs(o.y - h.y) > .3)) o.neuf = false; // le trou s'ouvre une fois le joueur passé
    const dir = (input.r ? 1 : 0) - (input.l ? 1 : 0);
    if (h.mode === 'walk') {
      const g = ground(h.x, h.y);
      if (!g) { h.mode = 'fall'; h.vy = 0; h.vx = 0; h.fallY = h.y; return; }
      const cvv = (g.cv || 0);
      if (dir) h.face = dir;
      h.vx = dir * 5.2;
      h.x = Math.max(.4, Math.min(WORLD_W - .4, h.x + h.vx * dt + cvv * dt));
      const g2 = ground(h.x, h.y); if (g2) h.y = yAt(g2, h.x); else { h.mode = 'fall'; h.vy = 0; h.fallY = h.y; h.vx = dir * 2; }
      if (dir) { h.ph += dt * 13; h.stepT -= dt; if (h.stepT <= 0) { h.stepT = .22; sfx.step(); } } else h.ph *= .8;
      if (jumpEdge && h.swat <= 0) { h.mode = 'jump'; h.vy = 8.7; h.vx = dir * 5.2 + cvv; h.fallY = h.y; sfx.jump(); for (let k = 0; k < 5; k++) fx.puff.add(h.x, h.y + .1, .3, (Math.random() - .5) * 2, .5, 0, .5, .4, 1.2, .95, .9, .8, .5); }
      else if (input.u) { const l = nearLadder(true); if (l) { h.mode = 'climb'; h.lad = l; h.x = l.x; } }
      else if (input.d) { const l = nearLadder(false); if (l) { h.mode = 'climb'; h.lad = l; h.x = l.x; h.y -= .05; } }
      // rivets
      for (const r of rivets) if (r.on && Math.abs(r.x - h.x) < .45 && Math.abs(r.y - h.y) < .3) { r.on = false; r.m.visible = false; holes.push({ x: r.x, y: r.y, neuf: true }); score += 100; sfx.score(); popText('+100', r.x, r.y + 1); }
    } else if (h.mode === 'jump' || h.mode === 'fall') {
      const y0 = h.y; h.vy -= 26 * dt; h.y += h.vy * dt; h.x = Math.max(.4, Math.min(WORLD_W - .4, h.x + h.vx * dt));
      if (h.vy <= 0) { const s = landing(h.x, y0, h.y); if (s) { const sy = yAt(s, h.x); const drop = Math.max(h.fallY, y0) - sy; h.y = sy; if (h.mode === 'fall' && drop > 3.6) { die(); return; } if (h.mode === 'jump' && drop > 4.6) { die(); return; } h.mode = 'walk'; h.vy = 0; } }
      if (h.y < -6) { die(); return; }
      if (h.mode === 'fall' && h.y > h.fallY) h.fallY = h.y;
    } else if (h.mode === 'climb') {
      const l = h.lad, top = l.broken ? l.yb + (l.yt - l.yb) * .32 : l.yt, v = (input.u ? 1 : 0) - (input.d ? 1 : 0);
      h.y += v * 3.8 * dt; if (v) h.ph += dt * 10;
      if (h.y >= top) { h.y = top; if (!l.broken) { h.mode = 'walk'; h.lad = null; } }
      if (h.y <= l.yb) { h.y = l.yb; h.mode = 'walk'; h.lad = null; }
      if (dir && Math.abs(h.y - l.yb) < .05) { h.mode = 'walk'; h.lad = null; }
    }
    // objets
    for (const it of items) {
      if (!it.on) continue;
      const mag = (save.up.magnet || 0) && it.k === 'coin' ? 3 : 0, dx = it.x - h.x, dy = it.y - (h.y + .9);
      if (mag && Math.hypot(dx, dy) < mag) { it.x -= dx * dt * 6; it.y -= dy * dt * 6; it.m.position.set(it.x, it.y, .4); }
      if (Math.abs(dx) < .7 && Math.abs(dy) < 1.2) {
        it.on = false; it.m.visible = false;
        if (it.k === 'coin') { coinsRun++; score += 50; sfx.coin(); burst(it.x, it.y, [1, .85, .2], 12); }
        else if (it.k === 'swat') { h.swat = swatMax; sfx.coin(); banner(_T_('TAPETTE ! Écrase les tonneaux'), 1300); burst(it.x, it.y, [.3, 1, .4], 18); }
        else if (it.k === 'basket') { basket = true; kickCd = 0; for (const o of items) if (o.k === 'basket') { o.on = false; o.m.visible = false; } sfx.win(); banner(_T_('BASKET ! Casse les tonneaux'), 1800); burst(it.x, it.y, [.4, .8, 1], 22); hudKick(); }
        else { score += 800; sfx.win(); popText('+800', it.x, it.y + 1); burst(it.x, it.y, [1, .5, .8], 22); }
      }
    }
    // victoire
    if (L.goal && h.mode === 'walk' && Math.abs(h.y - L.goal.y) < .2 && h.x > L.goal.x - 3.5 && h.x < L.goal.x + 3.5) win();
    if (L.type === 'rivets' && rivets.length && rivets.every(r => !r.on) && mode === 'play') win();
  }
  function die() {
    if (mode !== 'play') return; mode = 'dead'; deadT = 2.2; H.mode = 'dead'; sfx.die(); buzz(250); shake = .6;
    burst(H.x, H.y + 1, [1, .9, .3], 20);
  }
  function win() {
    if (mode !== 'play') return; mode = 'win'; winT = 3.2; sfx.win(); buzz(80);
    const b = Math.round(bonus); score += b; popText(_T_('Bonus').toUpperCase() + ' +' + b, H.x, H.y + 2.5);
    for (let k = 0; k < 40; k++) fx.add.add(H.x + (Math.random() - .5) * 4, H.y + 2 + Math.random() * 3, .5, (Math.random() - .5) * 4, Math.random() * 4, 0, 1.4, .8, .2, 1, .4 + Math.random() * .5, .7, 1, -1, .5);
    banner(_T_('NIVEAU RÉUSSI !'), 2600);
  }

  // ---------- tonneaux / ressorts / crabes ----------
  function throwBarrel() {
    if (L.type === 'rivets') return;
    sfx.throw(); barrelCount++;
    if (L.springs) { const s = makeBarrel(1); s.g.scale.setScalar(.7); scene.add(s.g); springs.push({ g: s.g, roll: s.roll, x: L.boss.x - 1.5, y: L.boss.y + .2, vx: -(4.5 + L.tier * .6), vy: 5, drop: 6.8 + Math.random() * 2 }); return; }
    const wild = Math.random() < L.wildP, b = makeBarrel(wild ? 1 : 0); scene.add(b.g);
    const sx = L.type === 'jetee' ? L.boss.x + 2 : L.boss.x + 1.8;
    barrels.push({ g: b.g, roll: b.roll, x: sx, y: L.boss.y, vx: 0, vy: 0, dir: 1, mode: wild ? 'wild' : 'roll', lad: null, skip: new Set(), jumped: false, rot: 0, wild });
    if (wild) { const bb = barrels[barrels.length - 1]; bb.vx = (H.x > sx ? 1 : -1) * 3; bb.vy = 2; }
  }
  function updBarrels(dt) {
    for (let i = barrels.length - 1; i >= 0; i--) {
      const b = barrels[i], sp = L.barrelSpeed;
      if (b.mode === 'roll') {
        const g = ground(b.x, b.y, .3, .6);
        if (!g) { b.mode = 'fall'; b.vy = 0; b.vx = b.dir * sp * .45; continue; }
        b.x += (b.dir * sp + (g.cv || 0) * .8) * dt; b.rot -= b.dir * sp * dt / .55;
        const g2 = ground(b.x, b.y, .3, .6); if (g2) b.y = yAt(g2, b.x);
        // descend une échelle ?
        for (const l of L.ladders) if (Math.abs(b.x - l.x) < .12 && Math.abs(b.y - l.yt) < .3 && b.lastLad !== l) { b.lastLad = l; const towardHero = H.y < b.y - 1 && Math.abs(H.x - l.x) < 8; if (Math.random() < L.ladderP * (towardHero ? 1.6 : 1)) { b.mode = 'lad'; b.lad = l; b.x = l.x; } break; }
        if (L.bucket && b.y < .5 && Math.abs(b.x - L.bucket.x) < .7) { removeBarrel(i); if (barrelCount % 3 === 0 && crabs.length < 2 + L.tier) spawnCrab(crabs.length); continue; }
      } else if (b.mode === 'lad') {
        b.y -= 3.6 * dt; b.rot += dt * 2;
        if (b.y <= b.lad.yb) { b.y = b.lad.yb; b.mode = 'roll'; const g = ground(b.x, b.y); b.dir = g ? (g.yR < g.yL ? 1 : g.yR > g.yL ? -1 : (g.cv ? Math.sign(g.cv) : -b.dir)) : -b.dir; }
      } else if (b.mode === 'fall' || b.mode === 'wild') {
        const y0 = b.y; b.vy -= 24 * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.rot += dt * 4;
        if (b.vy < 0) { const s = landing(b.x, y0, b.y, b.skip); if (s) {
          b.y = yAt(s, b.x); shake = Math.max(shake, .12); puffAt(b.x, b.y);
          if (b.mode === 'wild') { b.skip.add(s); b.vy = 6.5; b.vx = (H.x > b.x ? 1 : -1) * (2 + Math.random() * 2); }
          else { b.mode = 'roll'; b.dir = s.yR < s.yL ? 1 : s.yR > s.yL ? -1 : s.cv ? Math.sign(s.cv) : (b.x < WORLD_W / 2 ? 1 : -1); }
        } }
        if (b.x < -.5 || b.x > WORLD_W + .5) b.vx *= -1;
        if (b.y < -5) { removeBarrel(i); continue; }
      }
      if (b.x < -2 || b.x > WORLD_W + 2) { removeBarrel(i); continue; }
      b.g.position.set(b.x, b.y + .55, .15); b.roll.rotation.z = b.rot;
      hitTest(b, i, .55);
    }
    for (let i = springs.length - 1; i >= 0; i--) {
      const s = springs[i]; s.vy -= 22 * dt; s.y += s.vy * dt; s.x += s.vx * dt; s.roll.rotation.z += dt * 8;
      const top = L.boss.y; if (s.x > s.drop && s.y <= top + .1 && s.vy < 0) { s.y = top; s.vy = 6.2; sfx.step(); }
      if (s.x <= s.drop) s.vx *= .985;
      s.g.position.set(s.x, s.y + .4, .15);
      if (s.y < -6) { scene.remove(s.g); springs.splice(i, 1); continue; }
      if (s.x < s.drop && s.vx < 0 && s.x < s.drop - .1) s.vx = -.4;
      hitTest(s, -1, .4, springs, i);
    }
  }
  function removeBarrel(i) { scene.remove(barrels[i].g); barrels.splice(i, 1); }
  function hitTest(o, i, rad, arr, j) {
    if (mode !== 'play') return;
    const dx = o.x - H.x, cy = o.y + rad;
    const mur = H.mode === 'climb', casse = kickT > 0 ? Math.abs(dx - (mur ? 0 : H.face * .9)) < 1.5 && Math.abs(cy - (H.y + 1)) < 1.7 : H.swat > 0 && Math.abs(dx - (mur ? 0 : H.face * .9)) < (mur ? 1.3 : 1.1) && Math.abs(cy - (H.y + 1)) < 1.4;
    if (casse) { smash(o); if (arr) { scene.remove(o.g); arr.splice(j, 1); } else if (i >= 0) removeBarrel(i); return; }
    if (Math.abs(dx) < .22 + rad && cy > H.y && cy < H.y + 1.8 && H.inv <= 0) { die(); return; }
    if (!o.jumped && (H.mode === 'jump' || H.mode === 'fall') && Math.abs(dx) < .6 && H.y > o.y + rad * 2 - .1 && H.y < o.y + 3.2) { o.jumped = true; score += 100; sfx.score(); popText('+100', o.x, o.y + 2); }
  }
  function smash(o) { score += 300; sfx.smash(); shake = .25; popText('+300', o.x, o.y + 1.5); burst(o.x, o.y + .5, [1, .6, .2], 22); for (let k = 0; k < 6; k++) { const f = flipflop(['#ec4899', '#22d3ee', '#facc15'][k % 3], '#fff', .6); f.position.set(o.x, o.y + .6, .5); scene.add(f); debris.push({ m: f, vx: (Math.random() - .5) * 8, vy: 4 + Math.random() * 5, vr: (Math.random() - .5) * 12, life: 1.6 }); } }
  const debris = [];
  function updCrabs(dt) {
    for (let i = crabs.length - 1; i >= 0; i--) {
      const c = crabs[i]; c.ph += dt * 12; c.cool -= dt;
      if (c.mode === 'walk') {
        const nx = c.x + c.dir * c.sp * dt, g = ground(nx, c.y, .4, .6);
        if (!g || nx < .5 || nx > WORLD_W - .5) c.dir *= -1; else { c.x = nx; c.y = yAt(g, nx); }
        if (c.cool <= 0) for (const l of L.ladders) if (!l.broken && Math.abs(c.x - l.x) < .1) {
          const goUp = Math.abs(c.y - l.yb) < .3, goDn = Math.abs(c.y - l.yt) < .3;
          if ((goUp || goDn) && Math.random() < .5) { c.mode = 'lad'; c.lad = l; c.x = l.x; c.v = goUp ? (H.y > c.y ? 1 : Math.random() < .5 ? 1 : 0) || 1 : -1; if (goDn) c.v = -1; }
          c.cool = 1.2; break;
        }
      } else {
        c.y += c.v * 2.2 * dt; const l = c.lad;
        if (c.y >= l.yt) { c.y = l.yt; c.mode = 'walk'; } if (c.y <= l.yb) { c.y = l.yb; c.mode = 'walk'; }
      }
      c.g.position.set(c.x, c.y, .2); c.g.rotation.y = c.mode === 'lad' ? Math.PI : 0;
      for (let k = 0; k < c.legs.length; k++) c.legs[k].rotation.x = Math.sin(c.ph + k * (c.legs.length > 2 ? 1 : Math.PI)) * .5;
      const before = crabs.length; hitTest(c, -1, .35, crabs, i); if (crabs.length < before) continue;
    }
  }

  // ---------- boss ----------
  let bossAnim = 0;
  function updBoss(dt) {
    if (!boss) return;
    const b = boss;
    if (mode === 'win' && L.type === 'rivets') { b.g.position.y = Math.max(-1, b.g.position.y - dt * 10); b.g.rotation.z += dt * 3; return; }
    b.body.position.y = Math.sin(t * 3) * .08; b.body.rotation.z = Math.sin(t * 1.5) * .035; b.body.rotation.x += ((bossAnim > 0 ? -.16 : 0) - b.body.rotation.x) * Math.min(1, dt * 9);
    b.eyes.forEach(e => { e.position.x = e.userData.x + Math.max(-.08, Math.min(.08, (H.x - L.boss.x) * .01)); });
    if (mode === 'play') {
      throwT -= dt; if (L.type !== 'rivets' && throwT < .55 && bossAnim === 0) bossAnim = .55;
      if (bossAnim > 0) {
        bossAnim -= dt; const k = 1 - bossAnim / .55;
        b.arms[0].rotation.z = -.5 - k * 2.4; b.arms[1].rotation.z = .5 + k * 2.4;
        b.held.g.visible = !L.springs; b.held.g.position.set(L.boss.x, L.boss.y + 3 + k * 2.4, .6);
        if (bossAnim <= 0) { b.held.g.visible = false; throwBarrel(); const dbl = (L.bossV === 1 && Math.random() < .35) || (L.bossV === 3 && Math.random() < .5); throwT = dbl ? .7 : L.throwT * (.8 + Math.random() * .4); bossAnim = 0; b.arms[0].rotation.z = -.5; b.arms[1].rotation.z = .5; }
      } else { const s = Math.sin(t * 6); b.arms[0].rotation.z = -.5 + s * .15; b.arms[1].rotation.z = .5 - s * .15; }
      if (L.type === 'rivets' && Math.random() < dt * .4) { sfx.stomp(); shake = .2; b.body.position.y = .3; }
    }
  }

  // ---------- effets ----------
  function burst(x, y, c, n) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, s = 2 + Math.random() * 5; fx.dot.add(x, y, .6, Math.cos(a) * s, Math.sin(a) * s + 2, 0, .5 + Math.random() * .4, .45, .1, c[0], c[1], c[2], 1, 9, .5); } }
  function puffAt(x, y) { for (let k = 0; k < 6; k++) fx.puff.add(x, y + .1, .3, (Math.random() - .5) * 3, .6, 0, .6, .5, 1.6, .95, .9, .8, .55); }
  const pops = [];
  function popText(txt, x, y) { const e = document.createElement('div'); e.className = 'tkpop'; e.textContent = txt; hudEl.appendChild(e); pops.push({ e, x, y, life: 1 }); }
  let banT = null;
  function banner(txt, ms) { const b = hudEl.querySelector('.tkban'); if (!b) return; if (!txt) { b.style.opacity = 0; return; } b.textContent = txt; b.style.opacity = 1; clearTimeout(banT); banT = setTimeout(() => b.style.opacity = 0, ms); }

  // ---------- héros : animation ----------
  function animHero(dt) {
    const h = H, m = hero, R = m.root, k = Math.min(1, dt * 14), va = (o, x, y, z) => { o.rotation.x += (x - o.rotation.x) * k; if (y != null) o.rotation.y += (y - o.rotation.y) * k; if (z != null) o.rotation.z += (z - o.rotation.z) * k; };
    m.g.position.set(h.x, h.y, .25); if (m.y0 == null) m.y0 = m.head.position.y;
    const court = Math.abs(h.vx) > .1; h.pause = court || h.mode !== 'walk' ? 0 : (h.pause || 0) + dt;
    // de trois quarts pour voir le visage, presque de face quand il attend
    const ry = h.mode === 'climb' ? Math.PI : h.face * (h.pause > .7 ? .5 : m.neuf ? 1.15 : Math.PI / 2);
    m.g.rotation.y += (ry - m.g.rotation.y) * k;
    if (m.av && m.av !== 'walk' && m.av !== 'climb' && h.mode === 'walk') m.sq = .2; m.av = h.mode; m.sq = Math.max(0, (m.sq || 0) - dt); // réception : il s'écrase un peu
    const s = Math.sin(h.ph), r = Math.sin(t * 2.6); let sy = 1 - Math.sin(m.sq / .2 * Math.PI) * .2, by = 0;
    if (h.mode === 'walk') {
      m.legL.rotation.x = s * .95; m.legR.rotation.x = -s * .95;
      if (court) { m.armL.rotation.x = -s * .95; m.armR.rotation.x = s * .95; va(m.armL, m.armL.rotation.x, null, .12); va(m.armR, m.armR.rotation.x, null, -.12); by = Math.abs(s) * .09; va(R, .13, s * .1, 0); va(m.head, -.08, -s * .1, s * .05); }
      else { va(m.armL, .05 + r * .05, null, .14 + r * .03); va(m.armR, .05 - r * .05, null, -.14 - r * .03); va(R, 0, 0, 0); va(m.head, r * .03, Math.sin(t * .9) * .18, 0); sy *= 1 + r * .012; }
    } else if (h.mode === 'jump' || h.mode === 'fall') {
      const up = h.vy > 0, w = Math.sin(t * 26) * .25; va(m.legL, up ? .95 : .5); va(m.legR, up ? -.45 : -.6); va(m.armL, up ? -2.7 : -1.9, null, up ? .15 : .75 + w); va(m.armR, up ? -2.7 : -1.9, null, up ? -.15 : -.75 - w); va(R, up ? -.06 : .1, 0, 0); va(m.head, up ? -.18 : .16, 0, 0); sy = 1 + Math.max(-.05, Math.min(.09, h.vy * .012));
    } else if (h.mode === 'climb') { m.armL.rotation.set(-2.6 + s * .4, 0, 0); m.armR.rotation.set(-2.6 - s * .4, 0, 0); m.legL.rotation.x = s * .5; m.legR.rotation.x = -s * .5; va(R, 0, 0, s * .05); va(m.head, -.25, 0, 0); by = Math.abs(s) * .03; }
    else if (h.mode === 'dead') { // coup reçu : il saute en tournant, bras et jambes écartés
      R.rotation.z += dt * 9; by = Math.max(0, R.position.y + (deadT > 1.6 ? 4 : -6) * dt); va(m.armL, -1.6, null, 1.1); va(m.armR, -1.6, null, -1.1); va(m.legL, .6, null, .5); va(m.legR, -.6, null, -.5); sy = 1; }
    if (h.swat > 0 && h.mode !== 'dead') m.armR.rotation.set(m.neuf ? -1.7 + Math.sin(t * 18) * 1.05 : -2.2 + Math.sin(t * 18) * 1.2, 0, 0);
    if (kickT > 0 && h.mode !== 'dead') m.legR.rotation.x = -1.75 * Math.sin(Math.min(1, (1 - kickT / KICK) * 1.6) * Math.PI * .5 + (kickT < KICK * .35 ? .6 : 0));
    if (m.basket) m.basket.visible = basket;
    if (h.mode !== 'dead') { m.legL.rotation.z *= 1 - k; m.legR.rotation.z *= 1 - k; }
    R.position.y = by; R.scale.set(1 + (1 - sy) * .6, sy, 1 + (1 - sy) * .6);
    m.swatter.visible = h.swat > 0 && (h.swat > 2 || Math.floor(t * 8) % 2 === 0);
    m.g.visible = !(h.cl && h.inv > 0 && h.mode !== 'dead' && Math.floor(t * 12) % 2); // clignote après une vie perdue, jamais au départ d'un niveau
  }

  // ---------- caméra ----------
  const cam = { y: 8 };
  function updCam(dt, snap) {
    const W = camera.aspect < 1 ? 22.5 : WORLD_W + 2, needD = (W / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / camera.aspect;
    const visH = 2 * needD * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), top = Math.max(...L.girders.map(g => Math.max(g.yL, g.yR))) + 9;
    const ty = Math.max(visH / 2 - 1.2, Math.min(top - visH / 2 + 1.6, H.y + 3));
    cam.y = snap ? ty : cam.y + (ty - cam.y) * Math.min(1, dt * 3);
    const sh = stable ? 0 : shake * shake; shake = Math.max(0, shake - dt * 2);
    const tx = Math.max(W / 2 - 1.5, Math.min(WORLD_W - W / 2 + 1.5, H.x)); cam.x = snap || cam.x == null ? tx : cam.x + (tx - cam.x) * Math.min(1, dt * 3);
    camera.position.set(cam.x + (Math.random() - .5) * sh, cam.y + 2 + (Math.random() - .5) * sh, needD + 1);
    camera.lookAt(cam.x, cam.y, 0);
    for (const p of pops) { const v = new THREE.Vector3(p.x, p.y, 0).project(camera); p.e.style.left = ((v.x + 1) / 2 * SW) + 'px'; p.e.style.top = ((1 - v.y) / 2 * SH) + 'px'; }
  }

  // ---------- boucle ----------
  let last = performance.now(), raf = 0, hudT = 0;
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.04, (now - last) / 1000); last = now;
    if (!scene || !L) return;
    if (mode === 'play' || mode === 'dead' || mode === 'win' || mode === 'menuplay') {
      const live = mode === 'play';
      t += dt;
      if (live) {
        updHero(dt); jumpEdge = kickEdge = false;
        bonusT += dt; if (bonusT > 1.6) { bonusT = 0; bonus = Math.max(0, bonus - 100); if (bonus <= 0) die(); }
        if (L.flip) { flipT -= dt; if (flipT <= 0) { flipT = L.flip; for (const g of L.girders) if (g.cv) g.cv = -g.cv; } }
      }
      if (mode !== 'menuplay') { updBarrels(dt); updCrabs(dt); }
      updBoss(dt);
      if (mode === 'dead') { deadT -= dt; if (deadT <= 0) { lives--; if (lives <= 0) gameOver(); else { resetRun(); mode = 'play'; banner(_T_('Encore ') + lives + _T_(' vie') + (lives > 1 ? 's' : ''), 1200); } } }
      if (mode === 'win') { winT -= dt; if (winT <= 0) { if (!inf) { save.maxLvl = Math.max(save.maxLvl, lvl + 1); store(save); } startLevel(lvl + 1); } }
      if (mode !== 'menuplay') animHero(dt);
      for (const it of items) if (it.on) { it.m.rotation.y += dt * 3; if (it.k !== 'coin') it.m.position.y = it.y + Math.sin(t * 3 + it.x) * .15; }
      if (meshes.trophy) meshes.trophy.rotation.y += dt * 1.5;
      for (const c of meshes.conv || []) c.m.map.offset.x -= (c.g.cv || 0) * dt / 4;
      for (const p of meshes.lifts || []) { const y = liftY(p.lf, p.k); p.m.position.set((p.lf.x0 + p.lf.x1) / 2, y - .225, 0); }
      for (let i = debris.length - 1; i >= 0; i--) { const d = debris[i]; d.life -= dt; d.vy -= 20 * dt; d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.rotation.z += d.vr * dt; d.m.rotation.x += d.vr * dt * .7; if (d.life <= 0) { scene.remove(d.m); debris.splice(i, 1); } }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.life -= dt; p.y += dt * 1.5; p.e.style.opacity = Math.min(1, p.life * 2); if (p.life <= 0) { p.e.remove(); pops.splice(i, 1); } }
      if (meshes.sea) { meshes.sea.position.y = -3 + Math.sin(t) * .08; const nm = meshes.sea.material.normalMap; if (nm) { nm.offset.x = t * .012; nm.offset.y = t * .02; } }
      fx.add.update(dt); fx.puff.update(dt); fx.dot.update(dt);
      if (H) updCam(dt);
      hudT -= dt; if (hudT <= 0 && mode !== 'menuplay') { hudT = .1; hudUpd(); }
    }
    renderer.render(scene, camera);
  }

  // ---------- HUD + contrôles ----------
  function hudBuild() {
    hudEl.innerHTML = _T_('<div class="tktop"><div><b class="tksc">0</b><small>SCORE</small></div><div><b class="tklv">') + lvl + _T_('</b><small>NIVEAU</small></div><div><b class="tkbo">5000</b><small>BONUS</small></div><div><b class="tkli">♥♥♥</b><small>VIES</small></div></div><div class="tkban"></div><button class="tkpause" data-a="pause">❚❚</button>');
    pad.innerHTML = '<div class="tkdpad"><button data-k="u" class="u">▲</button><button data-k="l" class="l">◀</button><button data-k="r" class="r">▶</button><button data-k="d" class="d">▼</button></div><div class="tkmoney">' + fmt(save.money) + _T_(' $</div><button class="tkkick" data-k="k" hidden><i></i><img src="' + (import.meta.env.BASE_URL || './') + 'c3d/t-basket.webp" alt="' + _T_('Basket') + '" draggable="false"></button><button class="tkjump" data-k="j">SAUT</button>');
    pad.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k;
      const dn = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('on'); input[k] = 1; if (k === 'j') jumpEdge = true; else if (k === 'k') kickEdge = true; };
      const up = () => { b.classList.remove('on'); input[k] = 0; };
      b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); b.addEventListener('contextmenu', e => e.preventDefault());
    });
    hudKick();
  }
  const hudKick = () => { const b = pad.querySelector('.tkkick'); if (b) b.hidden = !basket; };
  function hudUpd() {
    const q = s => hudEl.querySelector(s); if (!q('.tksc')) return;
    q('.tksc').textContent = fmt(score); q('.tklv').textContent = lvl; q('.tkbo').textContent = bonus; q('.tkbo').classList.toggle('low', bonus <= 1000);
    q('.tkli').textContent = '♥'.repeat(Math.max(0, lives));
    const kb = basket && pad.querySelector('.tkkick'); if (kb) { kb.style.setProperty('--r', Math.max(0, kickCd / KICK_CD).toFixed(2)); kb.classList.toggle('wait', kickCd > 0); }
    const m = pad.querySelector('.tkmoney'); if (m) m.textContent = fmt(save.money + coinsRun * 10) + ' $';
  }
  const kmap = { arrowleft: 'l', q: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', z: 'u', w: 'u', arrowdown: 'd', s: 'd', ' ': 'j', x: 'k', e: 'k' };
  const kd = e => { const k = kmap[e.key.toLowerCase()]; if (!k || mode === 'menu') return; if (k === 'j' && !input.j) jumpEdge = true; if (k === 'k' && !input.k) kickEdge = true; input[k] = 1; e.preventDefault(); };
  const ku = e => { const k = kmap[e.key.toLowerCase()]; if (k) input[k] = 0; };
  addEventListener('keydown', kd); addEventListener('keyup', ku);

  // ---------- menus ----------
  function menu() {
    mode = 'menu'; root.classList.add('inmenu');
    if (!scene || !L || L.lvl !== 1) { L = genLevel(1); if (scene) scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); buildScene(); resetRun(); }
    mode = 'menuplay'; resize(); updCam(0, true); cam.y = 18; music.play('tongmenu');
    ui.innerHTML = _T_('<div class="tkmenu"><div class="tklogo">TONGKITONG<small>la tong géante attaque</small></div><div class="tkcoin">') + fmt(save.money) + ' $ · record ' + fmt(save.best) + '</div>' +
      _T_('<button class="tkbig" data-a="play">▶ Jouer</button>') + (save.maxLvl > 1 ? _T_('<button class="tkbig" data-a="cont">⏩ Continuer · niveau ') + save.maxLvl + '</button>' : '') +
      _T_('<button class="tkbig" data-a="inf">♾ Mode infini') + (save.bestInf ? ' · record ' + fmt(save.bestInf) : '') + _T_('</button><button class="tkbig" data-a="shop">🛍 Boutique</button><button class="tkbig dim" data-a="quit">✕ Quitter</button></div>');
  }
  function shop() {
    ui.innerHTML = _T_('<div class="tkmenu tkshop"><div class="tkst"><button class="tkb" data-a="menu">◀</button><b>Boutique</b><span class="tkcoin">') + fmt(save.money) + _T_(' $</span></div><h4>Tenues</h4><div class="tkskins">') +
      SKINS.map(s => { const own = save.skins.includes(s.id); return '<div class="tkskin' + (save.skin === s.id ? ' on' : '') + '"><img src="' + (import.meta.env.BASE_URL || './') + 'c3d/t-' + s.id + '.webp" alt="" draggable="false" data-g="linear-gradient(' + s.cap + ' 0 25%,' + s.skin + ' 25% 45%,' + s.shirt + ' 45% 72%,' + s.pants + ' 72%)"><b>' + s.name + '</b>' + (save.skin === s.id ? _T_('<span>Portée</span>') : own ? '<button class="tkb" data-a="wear" data-v="' + s.id + _T_('">Porter</button>') : '<button class="tkb buy" data-a="buys" data-v="' + s.id + '"' + (save.money < s.price ? ' disabled' : '') + '>' + fmt(s.price) + ' $</button>') + '</div>'; }).join('') +
      _T_('</div><h4>Bonus</h4>') + UP.map(u => { const l = save.up[u.id] || 0, c = u.cost[l]; return '<div class="tkrow"><div><b>' + u.name + '</b><small>' + u.desc + ' · niv ' + l + '/' + u.cost.length + '</small></div>' + (c == null ? _T_('<span>MAX</span>') : '<button class="tkb buy" data-a="buyu" data-v="' + u.id + '"' + (save.money < c ? ' disabled' : '') + '>' + fmt(c) + ' $</button>') + '</div>'; }).join('') + '</div>';
  }
  function play(from) {
    root.classList.remove('inmenu'); ui.innerHTML = '';
    lives = 3 + (save.up.life || 0); score = 0; coinsRun = 0; swatMax = 8 + 3 * (save.up.swat || 0);
    resize(); startLevel(from || 1); updCam(0, true);
  }
  function gameOver() {
    mode = 'over'; window.__ptsFin && window.__ptsFin(); music.play('tongmenu'); const earned = coinsRun * 10 + Math.round(score / 100);
    const newInf = inf && score > (save.bestInf || 0); if (inf) save.bestInf = Math.max(save.bestInf || 0, score);
    save.money += earned; save.best = Math.max(save.best, score); store(save);
    ctx.onScore && ctx.onScore(score);
    ui.innerHTML = '<div class="tkover"><h2>' + (inf ? _T_('♾ MODE INFINI') : _T_('PARTIE TERMINÉE')) + _T_('</h2><p>Score <b>') + fmt(score) + _T_('</b> · niveau ') + lvl + (newInf ? _T_(' · <b>nouveau record !</b>') : inf ? ' · record ' + fmt(save.bestInf) : '') + '</p><div class="tkgain">+ ' + fmt(earned) + ' $<small>' + coinsRun + _T_(' pièces · bonus de score</small></div><div class="tkrow2"><button class="tkbig" data-a="') + (inf ? 'inf' : 'play') + _T_('">↻ Rejouer</button><button class="tkbig" data-a="shop">🛍 Boutique</button><button class="tkbig dim" data-a="menu">Menu</button></div></div>');
    ctx.fin && ctx.fin(ui.querySelector('.tkover'), score);
  }
  function pause() {
    if (mode !== 'play') return; mode = 'paused'; try { ac && ac.suspend(); } catch (e) {}
    ui.innerHTML = _T_('<div class="tkover"><h2>PAUSE</h2><div class="tkrow2"><button class="tkbig" data-a="resume">▶ Reprendre</button><button class="tkbig dim" data-a="abandon">Abandonner</button></div></div>');
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'play') { inf = false; play(1); } else if (a === 'inf') { inf = true; play(1); } else if (a === 'cont') { inf = false; play(save.maxLvl); } else if (a === 'shop') { root.classList.add('inmenu'); shop(); } else if (a === 'menu') menu(); else if (a === 'quit') close();
    else if (a === 'pause') pause(); else if (a === 'resume') { ui.innerHTML = ''; mode = 'play'; last = performance.now(); try { ac && ac.resume(); } catch (e) {} } else if (a === 'abandon') { lives = 1; ui.innerHTML = ''; mode = 'play'; die(); deadT = .01; }
    else if (a === 'wear') { save.skin = v; store(save); shop(); }
    else if (a === 'buys') { const s = SKINS.find(k => k.id === v); if (save.money >= s.price) { save.money -= s.price; save.skins.push(v); save.skin = v; store(save); shop(); } }
    else if (a === 'buyu') { const u = UP.find(k => k.id === v), l = save.up[v] || 0; if (u.cost[l] != null && save.money >= u.cost[l]) { save.money -= u.cost[l]; save.up[v] = l + 1; store(save); shop(); } }
  });
  ui.addEventListener('error', e => { const g = e.target.dataset && e.target.dataset.g; if (g) { const i = document.createElement('i'); i.style.background = g; e.target.replaceWith(i); } }, true); // photo absente : pastille de couleurs
  const onVis = () => { if (document.hidden) { if (mode === 'play') pause(); try { ac && ac.suspend(); } catch (e) {} } else if (mode !== 'paused') { try { ac && ac.resume(); } catch (e) {} } };
  document.addEventListener('visibilitychange', onVis);
  root.addEventListener('pointerdown', () => { if (mode !== 'paused' && !document.hidden) try { ac && ac.state !== 'running' && ac.resume(); } catch (e) {} }, { passive: true });

  function back() {
    if (mode === 'play') { pause(); return true; }
    if (mode === 'paused') { ui.innerHTML = ''; mode = 'play'; try { ac && ac.resume(); } catch (e) {} return true; }
    if (ui.querySelector('.tkshop') || mode === 'over') { menu(); return true; }
    close(); return true;
  }
  function close() {
    alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', onVis); removeEventListener('resize', onRz); music.stop();
    if (scene) scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    renderer.dispose(); renderer.forceContextLoss(); root.remove(); try { ac && ac.close(); } catch (e) {} window.__tkBack = null; window.__tk = null; ctx.onExit && ctx.onExit();
  }
  window.__tkBack = back; window.__tk = { get H() { return H; }, get L() { return L; }, get mode() { return mode; }, get barrels() { return barrels; }, close };
  Promise.race([charge(), new Promise(ok => setTimeout(ok, 6000))]).then(() => { if (!alive) return; hudBuild(); // réseau trop lent : modèles de secours
    try { menu(); } catch (e) { console.error('tong', e); sans(); scene = null; menu(); } raf = requestAnimationFrame(frame); });
  return { close, back };
}
