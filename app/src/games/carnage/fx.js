// CARNAGE — textures générées et système de particules (un seul appel de dessin par système)
import * as THREE from 'three';

export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, rep) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
function noise(x, w, h, base, amp, r) {
  const d = x.getImageData(0, 0, w, h), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const n = (r() - .5) * amp; a[i] = base[0] + n; a[i + 1] = base[1] + n; a[i + 2] = base[2] + n; a[i + 3] = 255; }
  x.putImageData(d, 0, 0);
}
const hex = c => { const v = parseInt(c.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };

// Bitume abîmé : fissures, rustines, lignes effacées
export function asphaltTex(seed, night) {
  const r = rng(seed), W = 256, H = 512, [c, x] = cv(W, H);
  noise(x, W, H, night ? [46, 48, 54] : [70, 69, 68], 34, r);
  for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(${r() < .5 ? '30,30,32' : '95,92,88'},${.25 + r() * .3})`; const w = 20 + r() * 70, h = 20 + r() * 90; x.fillRect(r() * W, r() * H, w, h); }
  x.strokeStyle = 'rgba(15,15,15,.75)';
  for (let i = 0; i < 22; i++) {
    x.lineWidth = .6 + r() * 1.6; x.beginPath(); let px = r() * W, py = r() * H; x.moveTo(px, py);
    for (let k = 0; k < 8; k++) { px += (r() - .5) * 40; py += (r() - .5) * 40; x.lineTo(px, py); } x.stroke();
  }
  for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(10,10,10,.6)'; x.beginPath(); x.ellipse(r() * W, r() * H, 6 + r() * 14, 4 + r() * 9, r() * 3, 0, 7); x.fill(); }
  // lignes de bord + pointillés centraux, usés
  const line = (lx, w, col, dash) => {
    for (let y = 0; y < H; y += 4) {
      if (dash && (y % 128) > 64) continue; if (r() < .18) continue;
      x.fillStyle = col.replace('A', (.55 + r() * .4).toFixed(2)); x.fillRect(lx, y, w, 4);
    }
  };
  line(10, 7, 'rgba(225,225,215,A)'); line(W - 17, 7, 'rgba(225,225,215,A)'); line(W / 2 - 4, 8, 'rgba(235,190,60,A)', true);
  return tex(c, true);
}
export function groundTex(seed, col) {
  const r = rng(seed), W = 512, [c, x] = cv(W, W), b = hex(col);
  noise(x, W, W, b, 30, r);
  for (let i = 0; i < 260; i++) { const k = r() < .5 ? -1 : 1; x.fillStyle = `rgba(${k > 0 ? '255,240,220' : '0,0,0'},${.03 + r() * .07})`; x.beginPath(); x.arc(r() * W, r() * W, 4 + r() * 40, 0, 7); x.fill(); }
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${.15 + r() * .25})`; x.fillRect(r() * W, r() * W, 1 + r() * 3, 1 + r() * 3); }
  return tex(c, true);
}
export function concreteTex(seed, hazard) {
  const r = rng(seed), W = 128, H = 64, [c, x] = cv(W, H);
  noise(x, W, H, [168, 164, 156], 26, r);
  if (hazard) for (let i = -2; i < 10; i++) { x.fillStyle = i % 2 ? 'rgba(200,40,30,.85)' : 'rgba(235,235,225,.85)'; x.beginPath(); x.moveTo(i * 16, H * .25); x.lineTo(i * 16 + 16, H * .25); x.lineTo(i * 16 + 4, H * .55); x.lineTo(i * 16 - 12, H * .55); x.fill(); }
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(40,30,20,${r() * .35})`; x.beginPath(); x.arc(r() * W, H * .6 + r() * H * .4, 2 + r() * 8, 0, 7); x.fill(); }
  return tex(c, true);
}
export const EMI = new WeakMap(); // texture de façade -> carte d'émission (fenêtres allumées)
// --- carte de normales à partir d'une hauteur (niveaux de gris) ---
function normalFrom(hc, W, H, k) {
  const hd = hc.getContext('2d').getImageData(0, 0, W, H).data, [c, x] = cv(W, H), o = x.createImageData(W, H), a = o.data;
  const hgt = (i, j) => hd[(((j + H) % H) * W + ((i + W) % W)) * 4] / 255;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const dx = (hgt(i - 1, j) - hgt(i + 1, j)) * k, dy = (hgt(i, j - 1) - hgt(i, j + 1)) * k, l = Math.hypot(dx, dy, 1), p = (j * W + i) * 4;
    a[p] = (dx / l * .5 + .5) * 255; a[p + 1] = (dy / l * .5 + .5) * 255; a[p + 2] = (1 / l * .5 + .5) * 255; a[p + 3] = 255;
  }
  x.putImageData(o, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
// Bitume HD : granulat, rustines, fissures en relief, flaques brillantes, lignes usées
// flaques : combien ; voile : poussière, cendre ou mousse posée surtout sur les bords, 'r,v,b'
export function asphaltSet(seed, night, { flaques = 7, voile = null, force = .3 } = {}) {
  const r = rng(seed), W = 512, H = 1024, [c, x] = cv(W, H), [hc, hx] = cv(W, H), [rc, rx] = cv(W, H);
  const base = night ? [38, 40, 46] : [54, 53, 52];
  { const d = x.createImageData(W, H), a = d.data, hd = hx.createImageData(W, H), b = hd.data;
    for (let i = 0; i < a.length; i += 4) { const g = r(), n = (g - .5) * 38 + (r() < .04 ? 40 : 0); a[i] = base[0] + n; a[i + 1] = base[1] + n; a[i + 2] = base[2] + n; a[i + 3] = 255; const hv = 128 + (g - .5) * 90; b[i] = b[i + 1] = b[i + 2] = hv; b[i + 3] = 255; }
    x.putImageData(d, 0, 0); hx.putImageData(hd, 0, 0); }
  rx.fillStyle = '#e0e0e0'; rx.fillRect(0, 0, W, H); // rugosité élevée par défaut
  // taches et rustines de bitume neuf
  for (let i = 0; i < 26; i++) { const w = 30 + r() * 140, h = 30 + r() * 180, X = r() * W, Y = r() * H, dark = r() < .6; x.fillStyle = dark ? `rgba(18,18,20,${.3 + r() * .3})` : `rgba(110,105,98,${.15 + r() * .2})`; x.fillRect(X, Y, w, h); hx.fillStyle = 'rgba(150,150,150,.4)'; hx.fillRect(X, Y, w, h); x.strokeStyle = 'rgba(10,10,10,.5)'; x.lineWidth = 2; x.strokeRect(X, Y, w, h); }
  // traces d'usure (bandes de roulement plus sombres et lisses)
  for (const lx of [.27, .73]) { const gr = x.createLinearGradient(W * (lx - .1), 0, W * (lx + .1), 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(0,0,0,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(W * (lx - .1), 0, W * .2, H); rx.fillStyle = 'rgba(120,120,120,.35)'; rx.fillRect(W * (lx - .07), 0, W * .14, H); }
  // fissures (creux dans la hauteur)
  for (let i = 0; i < 34; i++) {
    let X = r() * W, Y = r() * H; const lw = .8 + r() * 2.2; x.lineWidth = lw; hx.lineWidth = lw + 2; x.strokeStyle = 'rgba(8,8,8,.85)'; hx.strokeStyle = 'rgba(20,20,20,1)';
    x.beginPath(); hx.beginPath(); x.moveTo(X, Y); hx.moveTo(X, Y);
    for (let k = 0; k < 10; k++) { X += (r() - .5) * 46; Y += (r() - .5) * 46; x.lineTo(X, Y); hx.lineTo(X, Y); if (r() < .2) { x.moveTo(X, Y); hx.moveTo(X, Y); } }
    x.stroke(); hx.stroke();
  }
  // nids-de-poule et flaques (lisses = reflets)
  for (let i = 0; i < 9; i++) {
    const X = r() * W, Y = r() * H, rw = 10 + r() * 26, rh = 7 + r() * 18, a = r() * 3;
    x.fillStyle = 'rgba(12,12,14,.8)'; x.beginPath(); x.ellipse(X, Y, rw, rh, a, 0, 7); x.fill();
    hx.fillStyle = '#202020'; hx.beginPath(); hx.ellipse(X, Y, rw, rh, a, 0, 7); hx.fill();
  }
  for (let i = 0; i < flaques; i++) {
    const X = r() * W, Y = r() * H, rw = 30 + r() * 70, rh = 20 + r() * 60, g = rx.createRadialGradient(X, Y, 0, X, Y, Math.max(rw, rh));
    g.addColorStop(0, 'rgba(25,25,25,1)'); g.addColorStop(.7, 'rgba(25,25,25,.9)'); g.addColorStop(1, 'rgba(25,25,25,0)'); rx.fillStyle = g; rx.beginPath(); rx.ellipse(X, Y, rw, rh, r() * 3, 0, 7); rx.fill();
    const g2 = x.createRadialGradient(X, Y, 0, X, Y, Math.max(rw, rh)); g2.addColorStop(0, 'rgba(0,0,0,.35)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.beginPath(); x.ellipse(X, Y, rw, rh, 0, 0, 7); x.fill();
  }
  if (voile) for (let i = 0; i < 110; i++) {
    const bord = r() < .72, X = (bord ? (r() < .5 ? r() * .2 : 1 - r() * .2) : r()) * W, Y = r() * H, rr = 14 + r() * (bord ? 46 : 70); x.save(); x.translate(X, Y); x.scale(bord ? .7 : .45, 1.9);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, rr); g.addColorStop(0, `rgba(${voile},${(bord ? 1.5 : .7) * force * (.6 + r() * .6)})`); g.addColorStop(1, `rgba(${voile},0)`); x.fillStyle = g; x.fillRect(-rr, -rr, rr * 2, rr * 2); x.restore();
  }
  // lignes de bord continues + pointillés centraux, peinture usée en relief
  const line = (lx, w, col, dash) => { for (let y = 0; y < H; y += 3) { if (dash && (y % 256) > 140) continue; if (r() < .12) continue; const al = .5 + r() * .45; x.fillStyle = col.replace('A', al.toFixed(2)); x.fillRect(lx + (r() - .5), y, w, 3); hx.fillStyle = 'rgba(200,200,200,.6)'; hx.fillRect(lx, y, w, 3); rx.fillStyle = 'rgba(150,150,150,.8)'; rx.fillRect(lx, y, w, 3); } };
  line(18, 12, 'rgba(232,230,220,A)'); line(W - 30, 12, 'rgba(232,230,220,A)'); line(W / 2 - 7, 14, 'rgba(240,185,40,A)', true);
  const map = tex(c, true), rough = new THREE.CanvasTexture(rc); rough.wrapS = rough.wrapT = THREE.RepeatWrapping; rough.anisotropy = 4;
  return { map, rough, normal: normalFrom(hc, W, H, 3.2) };
}
// Vibreurs rouge / blanc
export function kerbTex() {
  const [c, x] = cv(64, 128);
  for (let j = 0; j < 4; j++) { x.fillStyle = j % 2 ? '#f2f2ee' : '#d4231d'; x.fillRect(0, j * 32, 64, 32); }
  x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, 6, 128); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(58, 0, 6, 128);
  for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * .25})`; x.fillRect(Math.random() * 64, Math.random() * 128, 2, 2); }
  return tex(c, true);
}
// Ombre de contact douce (dégradé)
export function blobTex() {
  const [c, x] = cv(64, 128), g = x.createRadialGradient(32, 64, 4, 32, 64, 62);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.45, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.save(); x.scale(1, 1); x.fillStyle = g; x.fillRect(0, 0, 64, 128); x.restore();
  const t = new THREE.CanvasTexture(c); return t;
}
// Façade HD : bandeaux d'étage, encadrements, appuis, fenêtres murées/cassées, suie, enseignes ; carte d'émission pour la nuit
export function facadeTex(seed, lit, burnt) {
  const r = rng(seed), W = 256, H = 512, [c, x] = cv(W, H), [ec, ex] = cv(W, H);
  const hue = r(), tone = 85 + r() * 70, wall = hue < .33 ? [tone + 30, tone + 12, tone - 5] : hue < .66 ? [tone + 8, tone + 6, tone + 4] : [tone + 25, tone - 5, tone - 18];
  noise(x, W, H, wall, 20, r); ex.fillStyle = '#000'; ex.fillRect(0, 0, W, H);
  const brick = r() < .4;
  if (brick) { x.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < H; y += 6) { x.fillRect(0, y, W, 1); for (let xx = (y / 6 % 2) * 7; xx < W; xx += 14) x.fillRect(xx, y, 1, 6); } }
  const cols = 4, rows = 8, cw = W / cols, ch = H / rows;
  for (let j = 0; j < rows; j++) {
    x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(0, j * ch, W, 4); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, j * ch + 4, W, 2);
    for (let i = 0; i < cols; i++) {
      const X = i * cw + 11, Y = j * ch + 14, w = cw - 22, h = ch - 26;
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X - 4, Y - 4, w + 8, h + 9); // encadrement
      x.fillStyle = `rgba(${wall[0] + 40},${wall[1] + 40},${wall[2] + 40},.9)`; x.fillRect(X - 5, Y + h + 2, w + 10, 4); // appui
      const v = r();
      if (v < lit) { const gr = x.createLinearGradient(0, Y, 0, Y + h); gr.addColorStop(0, '#ffe2a0'); gr.addColorStop(1, '#ff9a3c'); x.fillStyle = gr; x.fillRect(X, Y, w, h); ex.fillStyle = gr; ex.fillRect(X, Y, w, h); }
      else if (v < .3) { x.fillStyle = '#6b4a2c'; x.fillRect(X, Y, w, h); x.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < h; k += 7) x.fillRect(X, Y + k, w, 1.5); x.fillRect(X, Y + h * .3, w, 2); } // planches
      else { const gr = x.createLinearGradient(X, Y, X + w, Y + h); gr.addColorStop(0, 'rgba(70,90,110,1)'); gr.addColorStop(.5, 'rgba(18,22,30,1)'); gr.addColorStop(1, 'rgba(40,52,66,1)'); x.fillStyle = gr; x.fillRect(X, Y, w, h);
        x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(X + w / 2 - 1, Y, 2, h); x.fillRect(X, Y + h * .4, w, 2);
        if (r() < .45) { x.fillStyle = '#050608'; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 6; k++) x.lineTo(X + r() * w, Y + r() * h); x.closePath(); x.fill(); } }
      if (burnt > .3 && r() < burnt * .5) { const g = x.createLinearGradient(0, Y + h, 0, Y - ch * .9); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X - 6, Y - ch * .9, w + 12, h + ch * .9); }
    }
  }
  for (let i = 0; i < 18; i++) { x.fillStyle = `rgba(30,20,10,${.08 + r() * .15})`; x.fillRect(r() * W, r() * H * .2 + H * .02, 2 + r() * 3, 40 + r() * 140); } // coulures
  for (let i = 0; i < burnt * 8; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 50); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.translate(r() * W, r() * H); x.scale(1, 2.4); x.fillStyle = g; x.fillRect(-50, -50, 100, 100); x.restore(); }
  const t = tex(c, true), e = new THREE.CanvasTexture(ec); e.colorSpace = THREE.SRGBColorSpace; e.wrapS = e.wrapT = THREE.RepeatWrapping; EMI.set(t, e); return t;
}
export function metalTex(seed, col) {
  const r = rng(seed), W = 128, H = 128, [c, x] = cv(W, H), b = hex(col);
  noise(x, W, H, b, 24, r);
  for (let i = 0; i < W; i += 8) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(i, 0, 2, H); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(i + 3, 0, 2, H); }
  for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(120,55,20,${r() * .5})`; x.beginPath(); x.arc(r() * W, r() * H, 2 + r() * 12, 0, 7); x.fill(); }
  return tex(c, true);
}
export function checkerTex() {
  const [c, x] = cv(128, 32);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#eee'; x.fillRect(i * 8, j * 8, 8, 8); }
  return tex(c, true);
}
export function bannerTex() {
  const [c, x] = cv(512, 96);
  x.fillStyle = '#111'; x.fillRect(0, 0, 512, 96);
  for (let i = 0; i < 64; i++) { x.fillStyle = i % 2 ? '#e11d48' : '#facc15'; x.fillRect(i * 8, 0, 8, 8); x.fillRect(i * 8 + 8 * ((i + 1) % 2), 88, 8, 8); }
  x.font = '900 58px Impact, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#facc15'; x.fillText('C A R N A G E', 256, 50);
  return tex(c);
}
function spriteTex(kind) {
  const [c, x] = cv(64, 64), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  if (kind === 'fire') { g.addColorStop(0, 'rgba(255,255,230,1)'); g.addColorStop(.25, 'rgba(255,200,80,.9)'); g.addColorStop(.6, 'rgba(255,90,20,.45)'); g.addColorStop(1, 'rgba(120,20,0,0)'); }
  else if (kind === 'smoke') { g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
  else { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  if (kind === 'smoke') { x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 18; i++) { x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.arc(Math.random() * 64, Math.random() * 64, 4 + Math.random() * 9, 0, 7); x.fill(); } }
  return tex(c);
}

// Particules : position, taille, couleur RGBA, vie
export class Particles {
  constructor(scene, max, kind, additive) {
    this.max = max; this.n = 0;
    this.p = new Float32Array(max * 3); this.s = new Float32Array(max); this.c = new Float32Array(max * 4);
    this.v = new Float32Array(max * 3); this.life = new Float32Array(max); this.ml = new Float32Array(max);
    this.s0 = new Float32Array(max); this.s1 = new Float32Array(max); this.col = new Float32Array(max * 4); this.g = new Float32Array(max); this.drag = new Float32Array(max);
    const geo = new THREE.BufferGeometry();
    this.ap = new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage);
    this.as = new THREE.BufferAttribute(this.s, 1).setUsage(THREE.DynamicDrawUsage);
    this.ac = new THREE.BufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.ap); geo.setAttribute('size', this.as); geo.setAttribute('color', this.ac);
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: spriteTex(kind) }, scale: { value: 600 } },
      vertexShader: 'attribute float size;attribute vec4 color;varying vec4 vC;uniform float scale;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*scale/max(.1,-mv.z);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform sampler2D map;varying vec4 vC;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vC.rgb*t.rgb,vC.a*t.a);if(gl_FragColor.a<.01)discard;}',
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false,
    });
    this.mesh = new THREE.Points(geo, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = additive ? 3 : 2; scene.add(this.mesh);
  }
  // o: {x,y,z, vx,vy,vz, life, s0, s1, r,g,b,a, grav, drag}
  add(x, y, z, vx, vy, vz, life, s0, s1, r, g, b, a, grav = 0, drag = 0) {
    let i = this.n < this.max ? this.n++ : (Math.random() * this.max | 0);
    const i3 = i * 3, i4 = i * 4;
    this.p[i3] = x; this.p[i3 + 1] = y; this.p[i3 + 2] = z; this.v[i3] = vx; this.v[i3 + 1] = vy; this.v[i3 + 2] = vz;
    this.life[i] = this.ml[i] = life; this.s0[i] = s0; this.s1[i] = s1; this.col[i4] = r; this.col[i4 + 1] = g; this.col[i4 + 2] = b; this.col[i4 + 3] = a; this.g[i] = grav; this.drag[i] = drag;
  }
  update(dt) {
    let n = this.n;
    for (let i = 0; i < n; i++) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) { // remplace par le dernier
        n--; if (i !== n) this.copy(n, i); i--; continue;
      }
      const i3 = i * 3, i4 = i * 4, k = 1 - this.life[i] / this.ml[i], d = 1 - this.drag[i] * dt;
      this.v[i3] *= d; this.v[i3 + 1] = this.v[i3 + 1] * d - this.g[i] * dt; this.v[i3 + 2] *= d;
      this.p[i3] += this.v[i3] * dt; this.p[i3 + 1] += this.v[i3 + 1] * dt; this.p[i3 + 2] += this.v[i3 + 2] * dt;
      this.s[i] = this.s0[i] + (this.s1[i] - this.s0[i]) * k;
      const fade = k < .1 ? k / .1 : 1 - (k - .1) / .9;
      this.c[i4] = this.col[i4]; this.c[i4 + 1] = this.col[i4 + 1]; this.c[i4 + 2] = this.col[i4 + 2]; this.c[i4 + 3] = this.col[i4 + 3] * fade;
    }
    this.n = n;
    this.mesh.geometry.setDrawRange(0, n);
    this.ap.needsUpdate = this.as.needsUpdate = this.ac.needsUpdate = true;
  }
  copy(a, b) {
    for (let k = 0; k < 3; k++) { this.p[b * 3 + k] = this.p[a * 3 + k]; this.v[b * 3 + k] = this.v[a * 3 + k]; }
    for (let k = 0; k < 4; k++) { this.c[b * 4 + k] = this.c[a * 4 + k]; this.col[b * 4 + k] = this.col[a * 4 + k]; }
    this.s[b] = this.s[a]; this.life[b] = this.life[a]; this.ml[b] = this.ml[a]; this.s0[b] = this.s0[a]; this.s1[b] = this.s1[a]; this.g[b] = this.g[a]; this.drag[b] = this.drag[a];
  }
}

// Effets prêts à l'emploi
export function makeFX(scene) {
  const add = new Particles(scene, 2600, 'fire', true), smoke = new Particles(scene, 1800, 'smoke', false), spark = new Particles(scene, 900, 'dot', true);
  const R = Math.random;
  return {
    add, smoke, spark,
    update(dt) { add.update(dt); smoke.update(dt); spark.update(dt); },
    flame(x, y, z, s = 1) { add.add(x + (R() - .5) * s, y, z + (R() - .5) * s, (R() - .5) * .8, 2 + R() * 2.5 * s, (R() - .5) * .8, .5 + R() * .5, 1.8 * s, .5 * s, 1, .55 + R() * .3, .2, .9); },
    smokeP(x, y, z, s = 1, dark = .12) { const g = dark + R() * .1; smoke.add(x + (R() - .5) * s, y, z + (R() - .5) * s, (R() - .5) * 1 + .6, 2 + R() * 2, (R() - .5) * 1, 3 + R() * 2.5, 2 * s, 9 * s, g, g, g * 1.05, .55); },
    explode(x, y, z, big = 1) {
      for (let i = 0; i < 46 * big; i++) { const a = R() * 6.28, u = R() * 2 - 1, sp = 6 + R() * 16 * big; add.add(x, y + .8, z, Math.cos(a) * sp * Math.sqrt(1 - u * u), Math.abs(u) * sp * .8 + 3, Math.sin(a) * sp * Math.sqrt(1 - u * u), .4 + R() * .6, 3 * big, 1, 1, .5 + R() * .4, .15, 1, 2, 2.4); }
      for (let i = 0; i < 26 * big; i++) smoke.add(x + (R() - .5) * 3, y + 1 + R() * 2, z + (R() - .5) * 3, (R() - .5) * 6, 2 + R() * 5, (R() - .5) * 6, 2 + R() * 2.5, 3 * big, 12 * big, .1, .09, .09, .75, -.3, 1.2);
      for (let i = 0; i < 40 * big; i++) { const a = R() * 6.28, sp = 10 + R() * 25; spark.add(x, y + 1, z, Math.cos(a) * sp, 4 + R() * 14, Math.sin(a) * sp, .5 + R() * .7, .45, .15, 1, .7, .3, 1, 22, .6); }
    },
    sparks(x, y, z, nx, nz, n = 8) { for (let i = 0; i < n; i++) spark.add(x, y, z, nx * (4 + R() * 8) + (R() - .5) * 6, 2 + R() * 5, nz * (4 + R() * 8) + (R() - .5) * 6, .25 + R() * .3, .3, .1, 1, .8, .35, 1, 18, .5); },
    muzzle(x, y, z, dx, dz, col) { add.add(x, y, z, dx * 8, 0, dz * 8, .06, 1.6, .6, col[0], col[1], col[2], 1); },
    tracer(x, y, z, vx, vy, vz) { spark.add(x, y, z, vx, vy, vz, .35, .55, .45, 1, .85, .4, 1, 0, 0); },
    drift(x, y, z, a = .35) { smoke.add(x + (R() - .5) * .6, y + .2, z + (R() - .5) * .6, (R() - .5) * 1.5, .6 + R(), (R() - .5) * 1.5, 1 + R() * .8, 1.2, 5, .75, .73, .7, a); },
    dust(x, y, z, col) { smoke.add(x + (R() - .5), y + .2, z + (R() - .5), (R() - .5) * 2, .5 + R(), (R() - .5) * 2, .8 + R() * .6, 1, 4, col[0], col[1], col[2], .35); },
    slime(x, y, z) { for (let i = 0; i < 24; i++) { const a = R() * 6.28, sp = 3 + R() * 7; spark.add(x, y + .8, z, Math.cos(a) * sp, 3 + R() * 6, Math.sin(a) * sp, .6 + R() * .4, .7, .4, .35, 1, .25, 1, 16, .3); } },
    flameJet(x, y, z, dx, dz, vx, vz) { add.add(x, y, z, dx * 26 + vx + (R() - .5) * 4, (R() - .2) * 2, dz * 26 + vz + (R() - .5) * 4, .4 + R() * .15, .8, 3.2, 1, .45 + R() * .3, .1, .9, -1, 1); },
    trail(x, y, z) { add.add(x, y, z, 0, 0, 0, .25, 1.2, .3, 1, .6, .2, .9); smoke.add(x, y, z, (R() - .5), (R() - .5) + .3, (R() - .5), 1 + R(), .6, 3, .55, .55, .55, .5); },
  };
}
