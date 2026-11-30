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
// Façade d'immeuble : fenêtres cassées, noircies, quelques lumières
export function facadeTex(seed, lit, burnt) {
  const r = rng(seed), W = 128, H = 256, [c, x] = cv(W, H);
  const tone = 70 + r() * 70; noise(x, W, H, [tone + 20, tone + 10, tone], 22, r);
  const cols = 4, rows = 10, cw = W / cols, ch = H / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const v = r(); x.fillStyle = v < lit ? `rgba(255,${180 + r() * 60 | 0},${90 + r() * 60 | 0},.95)` : v < .55 ? 'rgba(12,14,18,.95)' : `rgba(40,55,70,${.7 + r() * .3})`;
    x.fillRect(i * cw + 5, j * ch + 5, cw - 10, ch - 9);
    if (r() < .25) { x.fillStyle = 'rgba(0,0,0,.9)'; x.beginPath(); x.moveTo(i * cw + 5, j * ch + 5); x.lineTo(i * cw + cw * r(), j * ch + ch * r()); x.lineTo(i * cw + cw - 5, j * ch + 5); x.fill(); }
  }
  for (let i = 0; i < burnt * 12; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 40); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.translate(r() * W, r() * H); x.scale(1, 2.2); x.fillStyle = g; x.fillRect(-40, -40, 80, 80); x.restore(); }
  return tex(c, true);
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
