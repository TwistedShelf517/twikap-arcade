// BOLIDE 3D — rendu three.js du jeu de colline (la physique 2D reste dans main.js : 1 unité 3D = 20 px)
import * as THREE from 'three';
import { loadModel } from './carnage/world.js';
import { natureModel } from './nature3d.js';
import { NOEL } from './noel.js';
import { chargeNoel, objetN, tombe, traineau } from './noel3d.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const U = 20;
export function create(host2d) {
  const cv = document.createElement('canvas');
  cv.className = 'b3d'; cv.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;display:block';
  host2d.parentNode.insertBefore(cv, host2d);
  host2d.style.position = 'relative'; host2d.style.zIndex = '1';
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, .5, 900);
  const hemi = new THREE.HemisphereLight('#ffffff', '#6b4a2b', 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff4dc', 2.3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 16, bottom: -16, near: 1, far: 80 }); sun.shadow.bias = -.0008; scene.add(sun, sun.target);
  { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55; pm.dispose(); }
  const tmp = new THREE.Color();

  // ---------- ciel, astres, nuages (fixes à l'écran) ----------
  let skyTex = null;
  const skyG = new THREE.Group(); scene.add(skyG);
  function makeSky(SG) {
    const c = document.createElement('canvas'); c.width = 2; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, SG.sky[0]); g.addColorStop(1, SG.sky[1]); x.fillStyle = g; x.fillRect(0, 0, 2, 256);
    if (skyTex) skyTex.dispose(); skyTex = new THREE.CanvasTexture(c); skyTex.colorSpace = THREE.SRGBColorSpace; scene.background = skyTex;
    scene.fog = new THREE.Fog(new THREE.Color(SG.sky[1]), 60, SG.space ? 400 : 230);
    while (skyG.children.length) skyG.remove(skyG.children[0]);
    const disc = (col, r, x0, y0) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color: col, fog: false })); m.position.set(x0, y0, -200); skyG.add(m); return m; };
    if (SG.space) {
      const p = []; for (let i = 0; i < 400; i++) p.push((Math.random() - .5) * 900, Math.random() * 300 - 40, -250);
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); skyG.add(new THREE.Points(g2, new THREE.PointsMaterial({ color: '#fff', size: 1.4, sizeAttenuation: false, fog: false })));
      disc('#4f8ef7', 14, 60, 55); const land = disc('#57cc99', 5, 57, 58); land.position.z = -199;
    } else {
      disc('#fff6c9', 8, 70, 58);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: .55 })); glow.position.set(70, 58, -201); skyG.add(glow);
      for (let i = 0; i < 9; i++) { const w = 40 + Math.random() * 50, c = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .42), new THREE.MeshBasicMaterial({ map: cloudTex(i % 3), transparent: true, depthWrite: false, fog: false, opacity: .8 + Math.random() * .2 })); c.position.set(-200 + i * 52 + Math.random() * 25, 30 + Math.random() * 42, -198 + i * .1); skyG.add(c); }
      const cm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: false, visible: false });
      for (let i = 0; i < 7; i++) { const cl = new THREE.Group(); for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.CircleGeometry(5 + Math.random() * 4, 20), cm); s.position.set(k * 6 - 9, Math.random() * 3, 0); s.scale.y = .55; cl.add(s); } cl.position.set(-160 + i * 55 + Math.random() * 20, 40 + Math.random() * 30, -190); skyG.add(cl); }
    }
  }

  // ---------- montagnes lointaines (parallaxe) ----------
  let hills = [];
  function makeHills(SG) {
    for (const h of hills) { scene.remove(h.m); h.m.geometry.dispose(); }
    hills = [];
    const skyLow = new THREE.Color(SG.sky[1]);
    [[-110, tmp.copy(new THREE.Color(SG.hill[0])).lerp(skyLow, .35).getStyle(), 16, .0045, .7], [-70, SG.hill[0], 22, .006, .55], [-36, SG.hill[1], 12, .011, .25]].forEach(([z, col, amp, fr, par], li) => {
      const N = 1400, W = 6000, pos = [], idx = [], cols = [], base = new THREE.Color(col), top = base.clone().offsetHSL(0, .02, .05), bot = base.clone().lerp(skyLow, .22), c = new THREE.Color();
      for (let i = 0; i <= N; i++) { const X = -W / 2 + W * i / N, y = Math.sin(X * fr * 20) * amp + Math.sin(X * fr * 46) * amp * .4 + Math.sin(X * fr * 131) * amp * .08 + amp * .6 + (li === 2 && !SG.space && SG.n !== 'Désert' ? Math.abs(Math.sin(X * 1.7)) * 1.2 : 0); pos.push(X, -60, 0, X, y, 0); c.copy(bot); cols.push(c.r, c.g, c.b); c.copy(top); cols.push(c.r, c.g, c.b); if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true })); m.position.z = z; scene.add(m); hills.push({ m, par });
    });
  }

  // ---------- terrain par morceaux ----------
  const CH_W = 480, STEP = 8, chunks = new Map();
  let groundFn = null, stage = null, deco = null;
  // Noël : un décor par piste (village sous la neige, lune givrée, pain d'épices, banquise la nuit)
  const DN = { Campagne: ['n_sapin', 'n_chalet', 'n_sapinl', 'n_bonh', 'n_sapin', 'n_sapinl', 'n_lampe'], Lune: ['n_sapinl', 'n_tas', '', 'n_bonh', '', 'n_sapin'], 'Désert': ['n_sucre', 'n_pain', 'n_suce1', 'n_sucre', 'n_suce2', 'n_pain', 'n_chalet'], Arctique: ['n_igloo', 'n_sapinl', 'n_bonh', 'n_sapinl', 'n_sapin'] };
  let noel = false; if (NOEL) chargeNoel().then(ok => { noel = ok; stage = null; if (ok) { tombe(scene, 300, [80, 70, 110], 2.6); vole = traineau(scene, 2.1, t => [cx0 - 75 + t * 9 % 150, cy0 + 15 + Math.sin(t * .8) * 2, -60, Math.PI / 2, 0]); } });
  let vole = null, cx0 = 0, cy0 = 0;
  const tree = (SG, k) => {
    if (noel) { const L = DN[SG.n], nom = L[((k * 7) % L.length + L.length) % L.length], o = nom && objetN(nom, nom === 'n_chalet' ? .95 : nom === 'n_igloo' ? 1 : /sapin|lampe/.test(nom) ? 1.05 : 1.35); if (o) { const g = new THREE.Group(); g.add(o); g.userData.face = true; return g; } }
    if (SG.space) { const r = natureModel('moon', k); r.scale.setScalar(.9 + Math.random() * .8); return r; }
    if (SG.n !== 'Désert') { const t = natureModel(SG.n === 'Arctique' ? 'snow' : (k % 3 ? 'leaf' : 'pine'), k); t.scale.setScalar(1.7); return t; }
    const g = new THREE.Group();
    if (SG.n === 'Désert') { const m = new THREE.MeshStandardMaterial({ color: '#4d7c0f', roughness: .9 }); const t = new THREE.Mesh(new THREE.CylinderGeometry(.35, .4, 3, 8), m); t.position.y = 1.5; g.add(t); for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 1.2, 6), m); a.position.set(s * .6, 1.8 + s * .2, 0); g.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .6, 6), m); b.rotation.z = Math.PI / 2; b.position.set(s * .35, 1.25 + s * .2, 0); g.add(b); } }
    else if (SG.space) { const m = new THREE.MeshStandardMaterial({ color: '#9ca3af', roughness: 1, flatShading: true }); const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.8 + Math.random() * .8, 0), m); r.position.y = .3; r.scale.y = .6; g.add(r); }
    else { const snow = SG.n === 'Arctique'; const tr = new THREE.Mesh(new THREE.CylinderGeometry(.18, .25, 1.4, 6), new THREE.MeshStandardMaterial({ color: '#6b4423' })); tr.position.y = .7; g.add(tr); const lm = new THREE.MeshStandardMaterial({ color: snow ? '#e2f1f8' : '#2f855a', roughness: .9, flatShading: true }); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.3 - k * .3, 1.6, 7), lm); c.position.y = 1.6 + k * .8; g.add(c); } }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; } }); return g;
  };
  function buildChunk(i) {
    const x0 = i * CH_W, n = CH_W / STEP, pos = [], col = [], idx = [];
    const top = new THREE.Color(stage.top), dirt = new THREE.Color(stage.dirt), deep = new THREE.Color(stage.dirt).multiplyScalar(.45), line = new THREE.Color(stage.line);
    const push = (X, Y, Z, c) => { pos.push(X, Y, Z); col.push(c.r, c.g, c.b); return pos.length / 3 - 1; };
    // dessus (herbe) : de l'avant (z = 3.5) vers l'arrière (z = -9)
    for (let k = 0; k <= n; k++) { const X = (x0 + k * STEP) / U, Y = -groundFn(x0 + k * STEP) / U; const a = push(X, Y, 3.5, top), b = push(X, Y + .02, -9, tmp.copy(top).multiplyScalar(.82)); if (k < n) idx.push(a, a + 2, b, b, a + 2, b + 2); }
    // face avant : bande d'herbe, liseré, terre qui s'assombrit
    const base = pos.length / 3, rows = NOEL ? [[0, top], [.5, top], [.62, line], [.9, tmp.copy(dirt).multiplyScalar(.62).clone()], [1.7, dirt], [6, tmp.copy(dirt).lerp(deep, .5).clone()], [40, deep]] : [[0, top], [.35, top], [.42, line], [1.3, dirt], [6, tmp.copy(dirt).lerp(deep, .5).clone()], [40, deep]];
    for (let k = 0; k <= n; k++) { const X = (x0 + k * STEP) / U, Y = -groundFn(x0 + k * STEP) / U; for (const [d, c] of rows) push(X, Y - d, 3.5, c); }
    const R = rows.length; for (let k = 0; k < n; k++) for (let r = 0; r < R - 1; r++) { const a = base + k * R + r, b = a + R; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    // UV en unités du monde : le dessus (z) et la face (profondeur) ont chacun leur texture de détail
    const uv = [], P = g.attributes.position; for (let v = 0; v < P.count; v++) { const X = P.getX(v), Y = P.getY(v), Z = P.getZ(v); if (v < base) uv.push(X / 3, Z / 3); else uv.push(X / 6, (Y + groundFn(X * U) / U) / 6); }
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.addGroup(0, n * 6, 0); g.addGroup(n * 6, idx.length - n * 6, 1);
    const grp = new THREE.Group(), m = new THREE.Mesh(g, [terrMat('top'), terrMat('face')]); m.receiveShadow = true; grp.add(m);
    if (NOEL || !stage.space && stage.n !== 'Désert') { // liseré d'herbe / neige qui dépasse au bord
      const fp = [], fu = [], fi = [];
      for (let k = 0; k <= n; k++) { const X = (x0 + k * STEP) / U, Y = -groundFn(x0 + k * STEP) / U; fp.push(X, Y - (NOEL ? 1.05 : .12), 3.56, X, Y + (NOEL ? .06 : .32), 3.56); fu.push(X / 1.6, 0, X / 1.6, 1); if (k < n) { const a = k * 2; fi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(fu, 2)); fg.setIndex(fi); fg.computeVertexNormals();
      grp.add(new THREE.Mesh(fg, fringeMat()));
    }
    // décor : arbres / cactus / rochers en retrait, cailloux sur la face
    let s = (i * 9301 + 49297) % 233280; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let k = 0; k < 5; k++) { const px = x0 + rnd() * CH_W, t = tree(stage, i * 5 + k); t.position.set(px / U, -groundFn(px) / U - .05, -2.5 - rnd() * 6); t.scale.multiplyScalar(.8 + rnd() * (t.userData.face ? .35 : .7)); t.rotation.y = t.userData.face ? (rnd() - .5) * .9 : rnd() * 6; grp.add(t); }
    const rm = new THREE.MeshStandardMaterial({ color: tmp.copy(dirt).multiplyScalar(.7).getHex(), roughness: 1, flatShading: true });
    for (let k = 0; k < 8; k++) { const px = x0 + rnd() * CH_W, r = new THREE.Mesh(new THREE.DodecahedronGeometry(.15 + rnd() * .35, 0), rm); r.position.set(px / U, -groundFn(px) / U - 1 - rnd() * 5, 3.55); grp.add(r); }
    scene.add(grp); return grp;
  }
  function freeChunk(grp) { scene.remove(grp); grp.traverse(o => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); }); }
  const TM = {};
  function cv2(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
  function terrMat(k) {
    const key = k + stage.n; if (TM[key]) return TM[key];
    const R = Math.random;
    const t = k === 'top' ? cv2(256, 256, (x, w, h) => { x.fillStyle = '#dcdcdc'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 150 + R() * 105 | 0; x.fillStyle = `rgba(${v},${v},${v},.55)`; x.fillRect(R() * w, R() * h, 1 + R() * 2, 2 + R() * (stage.space || stage.n === 'Désert' ? 2 : 7)); } })
      : cv2(256, 256, (x, w, h) => { x.fillStyle = '#d0d0d0'; x.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 6 + R() * 14) { x.fillStyle = `rgba(${R() < .5 ? 255 : 90},${R() < .5 ? 255 : 90},${R() < .5 ? 255 : 90},.12)`; x.fillRect(0, y, w, 3 + R() * 8); }
        for (let i = 0; i < 160; i++) { const r = 2 + R() * 7, v = 110 + R() * 120 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.ellipse(R() * w, R() * h, r, r * (.5 + R() * .4), R() * 3, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(0, 0, 0, 0, 0, 0, 7); x.fill(); }
        for (let i = 0; i < 1400; i++) { const v = 120 + R() * 135 | 0; x.fillStyle = `rgba(${v},${v},${v},.4)`; x.fillRect(R() * w, R() * h, 1, 1); } });
    return TM[key] = new THREE.MeshStandardMaterial({ vertexColors: true, map: t, roughness: .95 });
  }
  function fringeMat() {
    const key = 'fr' + stage.n; if (TM[key]) return TM[key];
    const snow = stage.n === 'Arctique', base = new THREE.Color(stage.top);
    if (NOEL) return TM[key] = new THREE.MeshStandardMaterial({ map: cv2(256, 128, (x, w, h) => { // manteau de neige qui pend au bord de la piste
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#eef5fd'); g.addColorStop(1, '#c4d9ee'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); for (let u = w; u >= 0; u -= 2) x.lineTo(u, h * (.52 + .20 * Math.sin(u / w * 6.283 * 5) + .14 * Math.sin(u / w * 6.283 * 2 + 1) + .10 * Math.sin(u / w * 6.283 * 11 + 2))); x.fill(); }), transparent: true, alphaTest: .35, roughness: 1, side: THREE.DoubleSide });
    const t = cv2(256, 64, (x, w, h) => { x.clearRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const px = Math.random() * w, ht = h * (.35 + Math.random() * .6), c = base.clone().offsetHSL(0, 0, (Math.random() - .5) * .18); x.strokeStyle = c.getStyle(); x.lineWidth = snow ? 4 : 1.6 + Math.random() * 1.4; x.beginPath(); x.moveTo(px, h); x.quadraticCurveTo(px + (Math.random() - .5) * 8, h - ht * .6, px + (Math.random() - .5) * 14, h - ht); x.stroke(); } x.fillStyle = base.getStyle(); x.fillRect(0, h - 10, w, 10); });
    return TM[key] = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .35, roughness: 1, side: THREE.DoubleSide });
  }
  function glowTex() { return TM.glow || (TM.glow = cv2(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,248,214,1)'); g.addColorStop(.25, 'rgba(255,236,170,.45)'); g.addColorStop(1, 'rgba(255,230,160,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); })); }
  function cloudTex(i) { return TM['cl' + i] || (TM['cl' + i] = cv2(256, 110, (x, w, h) => { for (let k = 0; k < 14; k++) { const cx = 30 + Math.random() * (w - 60), cy = h * .55 + (Math.random() - .5) * h * .3, r = 18 + Math.random() * 30, g = x.createRadialGradient(cx, cy - r * .2, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.6, 'rgba(246,248,252,.6)'); g.addColorStop(1, 'rgba(230,236,245,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } const s = x.createLinearGradient(0, h * .5, 0, h); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(120,135,160,.25)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = s; x.fillRect(0, 0, w, h); })); }

  // ---------- voiture ----------
  let car = null, wheels = [], wb = 2.9;
  const pivot = new THREE.Group(); scene.add(pivot);
  loadModel('suv').then(src => {
    const m = src.clone(true); const wl = {};
    m.traverse(o => { if (o.isMesh) { o.castShadow = true; if (!(o.material.userData && o.material.userData.keep)) { o.material = o.material.clone(); o.material.roughness = .35; o.material.metalness = .3; } } if (o.name && o.name.startsWith('wheel')) wl[o.name] = o; });
    const fr = wl['wheel-front-left'] || wl['wheel-front-right'], bk = wl['wheel-back-left'] || wl['wheel-back-right'];
    const wbM = fr && bk ? Math.abs(fr.position.z - bk.position.z) : 1.2, wy = fr ? fr.position.y : .3, wz = fr && bk ? (fr.position.z + bk.position.z) / 2 : 0;
    const sc = wb / wbM; m.scale.setScalar(sc); m.rotation.y = Math.PI / 2; m.position.set(-wz * sc, -wy * sc, 0);
    wheels = Object.values(wl); pivot.add(m); car = m;
  }).catch(() => {});

  // ---------- objets : pièces et bidons ----------
  const coinG = new THREE.CylinderGeometry(.42, .42, .1, 20), coinM = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: .8, roughness: .25, emissive: '#7a5200', emissiveIntensity: .4 });
  const canM = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: .4, metalness: .3 }), capM = new THREE.MeshStandardMaterial({ color: '#111827' });
  const itemMeshes = new Map();
  function itemMesh(it) {
    let m = itemMeshes.get(it); if (m) return m;
    if (it.t === 'c') { m = new THREE.Mesh(coinG, coinM); m.rotation.x = Math.PI / 2; }
    else { m = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(.8, 1, .45), canM); m.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .2, 8), capM); c.position.set(.25, .58, 0); m.add(c); }
    m.traverse(o => { if (o.isMesh) o.castShadow = true; });
    scene.add(m); itemMeshes.set(it, m); return m;
  }

  let W = 0, H = 0;
  return {
    render(s) {
      if (s.SG !== stage || s.ground !== groundFn) {
        stage = s.SG; groundFn = s.ground; makeSky(stage); makeHills(stage);
        for (const g of chunks.values()) freeChunk(g); chunks.clear();
        hemi.color.set(stage.space ? '#c7d2fe' : '#ffffff'); hemi.intensity = stage.space ? .7 : 1.1; sun.intensity = stage.space ? 1.6 : 2.3;
      }
      // taille et position calées sur le canvas 2D
      const r = host2d, w = r.offsetWidth, h = r.offsetHeight;
      if (w !== W || h !== H) { W = w; H = h; renderer.setSize(w, h, false); cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.style.borderRadius = getComputedStyle(r).borderRadius; }
      cv.style.left = r.offsetLeft + 'px'; cv.style.top = r.offsetTop + 'px';
      const CW = s.CW, CH = s.CH;
      camera.aspect = CW / CH; const d = (CH / U / 2) / Math.tan(THREE.MathUtils.degToRad(20));
      const cx = (s.camX + CW / 2) / U, cy = -(s.camY + CH / 2) / U;
      camera.position.set(cx, cy + 1.2, d); camera.lookAt(cx, cy, 0); camera.updateProjectionMatrix();
      skyG.position.set(cx, cy, 0); cx0 = cx; cy0 = cy; if (vole) { vole(performance.now() / 1000); }
      for (const hh of hills) hh.m.position.set(cx * hh.par, cy * .3 - 6, hh.m.position.z);
      sun.position.set(cx - 12, cy + 30, 25); sun.target.position.set(cx + 4, cy, 0);
      // morceaux de terrain visibles
      const i0 = Math.floor((s.camX - 300) / CH_W), i1 = Math.floor((s.camX + CW + 300) / CH_W);
      for (let i = i0; i <= i1; i++) if (!chunks.has(i)) chunks.set(i, buildChunk(i));
      for (const [i, g] of chunks) if (i < i0 - 1 || i > i1 + 1) { freeChunk(g); chunks.delete(i); }
      // voiture
      const mx = (s.w1.x + s.w2.x) / 2, my = (s.w1.y + s.w2.y) / 2;
      pivot.position.set(mx / U, -my / U, 0); pivot.rotation.z = -s.ang;
      for (const wh of wheels) wh.rotation.x = s.spin;
      // objets
      const t = performance.now() / 1000, seen = new Set();
      for (const it of s.items) {
        if (it.got || it.x < s.camX - 60 || it.x > s.camX + CW + 60) continue;
        const m = itemMesh(it), iy = s.ground(it.x) - (it.t === 'f' ? 24 : 26);
        m.position.set(it.x / U, -iy / U, 0); if (it.t === 'c') m.rotation.z = t * 3 + it.x; else m.rotation.y = Math.sin(t * 2 + it.x) * .4;
        seen.add(it);
      }
      for (const [it, m] of itemMeshes) if (!seen.has(it)) { scene.remove(m); itemMeshes.delete(it); }
      renderer.render(scene, camera);
    },
    dispose() { for (const g of chunks.values()) freeChunk(g); chunks.clear(); renderer.dispose(); cv.remove(); },
  };
}
