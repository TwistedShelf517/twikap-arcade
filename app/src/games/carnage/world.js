import { t as _T_ } from '../../i18n.js';
// CARNAGE — construction d'une carte : ciel, sol, route, barrières, bâtiments, feux, décor
import * as THREE from 'three';
import { glb } from '../glb3d.js';
import { buildCar, carFromGLB, PROC_CARS } from './cars3d.js';
import { natureModel } from '../nature3d.js';
import { DECORS } from './maps3d.js';
import { rng, asphaltSet, kerbTex, groundTex, concreteTex, facadeTex, metalTex, checkerTex, bannerTex, EMI } from './fx.js';

const cache = {};
export function loadModel(name) {
  if (!cache[name] && PROC_CARS.includes(name)) cache[name] = glb(name).then(s => carFromGLB(name, s)).catch(() => buildCar(name)); // fichier absent ou illisible : voiture faite en code
  if (!cache[name]) cache[name] = glb(name).then(s => { s.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material.map) o.material.map.userData.garde = true; } }); return s; });
  return cache[name];
}
export async function loadModels(names, onProg) {
  let d = 0; const out = {};
  await Promise.all(names.map(n => loadModel(n).then(m => { out[n] = m; onProg && onProg(++d / names.length); }).catch(() => { onProg && onProg(++d / names.length); })));
  return out;
}

// Version « abîmée » d'un modèle : couleurs assombries / brûlées
const dimCache = new Map();
function dimmed(model, k, tint) {
  const key = model.uuid + k + tint;
  const c = model.clone(true);
  c.traverse(o => {
    if (!o.isMesh) return;
    const mk = o.material.uuid + key;
    if (!dimCache.has(mk)) { const m = o.material.clone(); m.color = m.color.clone().multiplyScalar(k); if (tint) m.color.lerp(new THREE.Color(tint), .35); m.roughness = 1; m.metalness = 0; dimCache.set(mk, m); }
    o.material = dimCache.get(mk);
  });
  return c;
}

// neuf : les modèles du décor Blender de cette map sont chargés ; sinon l'ancien décor sert de secours
export function buildWorld(scene, map, models, seed = 1, neuf = false) {
  const r = rng(seed * 977 + map.id.length * 131);
  const night = !!map.night, soir = neuf && !!map.lune, W = map.w;
  // ---------- ciel ----------
  scene.background = new THREE.Color(map.sky[1]);
  scene.fog = new THREE.FogExp2(map.fog, map.fogD * .85);
  const sunDir = night ? new THREE.Vector3(.35, .55, -.6).normalize() : new THREE.Vector3(-.62, .42, -.55).normalize();
  const skyU = { a: { value: new THREE.Color(map.sky[0]) }, b: { value: new THREE.Color(map.sky[1]) }, f: { value: new THREE.Color(map.fog) }, sd: { value: sunDir }, sc: { value: new THREE.Color(map.sun) }, t: { value: 0 }, nt: { value: night ? 1 : soir ? .72 : 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 a,b,f,sd,sc;uniform float t,nt;varying vec3 vP;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(hs(i),hs(i+vec2(1.,0.)),q.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),q.x),q.y);}float fbm(vec2 p){float v=0.,w=.5;for(int i=0;i<5;i++){v+=w*vn(p);p=p*2.03+vec2(1.7,9.2);w*=.5;}return v;}' +
      'void main(){vec3 d=normalize(vP);float h=clamp(d.y,0.,1.);vec3 c=mix(b,a,pow(h,.45));float s=max(dot(d,sd),0.);c+=sc*(pow(s,8.)*.35+pow(s,64.)*.6)*(1.-nt*.6);' +
      'if(d.y>0.){vec2 uv=d.xz/(d.y+.15)*1.6+vec2(t*.006,t*.002);float n=fbm(uv);float cov=smoothstep(.42,.78,n)*smoothstep(.0,.22,d.y);float lit=pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(sd.x,0.,sd.z))),0.),2.);vec3 cc=mix(f*.55,mix(b,sc,.5)*1.15,.35+.55*lit)*(1.-nt*.75);c=mix(c,cc,cov*.85);}' +
      'float disk=smoothstep(.9994,.9998,s)*(nt>.5&&nt<.9?0.:1.);c=mix(c,sc*(nt>.5?1.2:3.5),disk);c=mix(f,c,smoothstep(-.03,.2,d.y));gl_FragColor=vec4(c,1.);}',
  }));
  sky.onBeforeRender = (R, S, cam) => { skyU.t.value = performance.now() / 1000; sky.matrixWorld.copyPosition(cam.matrixWorld); }; // le ciel suit la caméra : astre toujours au bon endroit
  sky.renderOrder = -1; scene.add(sky);
  if (night) {
    const g = new THREE.BufferGeometry(), p = [];
    const co = []; for (let i = 0; i < 900; i++) { const a = r() * 6.28, y = .15 + r() * .85, k = Math.sqrt(1 - y * y), l = .2 + (i * 37 % 100) / 125; p.push(Math.cos(a) * k * 1100, y * 1100, Math.sin(a) * k * 1100); co.push(l, l, l * 1.08); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: neuf ? 1.5 : 2.2, vertexColors: neuf, sizeAttenuation: false, fog: false, depthWrite: false })));
  }
  // ---------- lumières ----------
  const hemi = new THREE.HemisphereLight(map.hemi[0], map.hemi[1], night ? .55 : 1.05); scene.add(hemi);
  const sun = new THREE.DirectionalLight(map.sun, map.sunI);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = sc.bottom = -65; sc.right = sc.top = 65; sc.near = 10; sc.far = 420; sun.shadow.bias = -.0006; sun.shadow.normalBias = .4;
  scene.add(sun); scene.add(sun.target);

  // ---------- tracé ----------
  const curve = new THREE.CatmullRomCurve3(map.pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
  const len = curve.getLength(), N = Math.round(len / 2), P = curve.getSpacedPoints(N); P.pop();
  const n = P.length, px = new Float32Array(n), pz = new Float32Array(n), tx = new Float32Array(n), tz = new Float32Array(n), cum = new Float32Array(n), curv = new Float32Array(n);
  for (let i = 0; i < n; i++) { px[i] = P[i].x; pz[i] = P[i].z; }
  for (let i = 0; i < n; i++) {
    const a = (i + 1) % n, b = (i - 1 + n) % n, dx = px[a] - px[b], dz = pz[a] - pz[b], l = Math.hypot(dx, dz) || 1;
    tx[i] = dx / l; tz[i] = dz / l; if (i) cum[i] = cum[i - 1] + Math.hypot(px[i] - px[i - 1], pz[i] - pz[i - 1]);
  }
  const L = cum[n - 1] + Math.hypot(px[0] - px[n - 1], pz[0] - pz[n - 1]);
  for (let i = 0; i < n; i++) { const a = (i + 3) % n, b = (i - 3 + n) % n; curv[i] = (tx[b] * tz[a] - tz[b] * tx[a]) / 12; } // signe = sens du virage
  // côté : nx,nz = (tz,-tx)
  const T = { n, px, pz, tx, tz, cum, curv, L, W };
  // grille spatiale pour la distance au tracé
  const cell = 24, grid = new Map();
  for (let i = 0; i < n; i++) { const k = Math.floor(px[i] / cell) + ',' + Math.floor(pz[i] / cell); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); }
  T.dist = (x, z) => {
    const cx = Math.floor(x / cell), cz = Math.floor(z / cell); let best = 1e9;
    for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const l = grid.get((cx + a) + ',' + (cz + b)); if (l) for (const i of l) { const d = Math.hypot(px[i] - x, pz[i] - z); if (d < best) best = d; } }
    return best;
  };
  // point le plus proche à partir d'un indice connu
  T.near = (x, z, hint) => {
    let bi = hint, bd = 1e18;
    if (hint < 0) { for (let i = 0; i < n; i += 2) { const d = (px[i] - x) ** 2 + (pz[i] - z) ** 2; if (d < bd) { bd = d; bi = i; } } }
    else for (let k = -16; k <= 16; k++) { const i = (hint + k + n) % n, d = (px[i] - x) ** 2 + (pz[i] - z) ** 2; if (d < bd) { bd = d; bi = i; } }
    const dx = x - px[bi], dz = z - pz[bi];
    return { i: bi, off: dx * tz[bi] - dz * tx[bi], along: dx * tx[bi] + dz * tz[bi] };
  };

  // ---------- sol ----------
  const gt = groundTex(seed + 3, map.ground); gt.repeat.set(70, 70);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.05; ground.receiveShadow = true; scene.add(ground);

  // ---------- route (ruban) + bas-côtés ----------
  // oriente les triangles vers le haut (sinon le ruban est invisible vu de dessus)
  const upFix = g => { g.computeVertexNormals(); const nm = g.attributes.normal; let sy = 0; for (let i = 0; i < nm.count; i++) sy += nm.getY(i); if (sy < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.index.needsUpdate = true; g.computeVertexNormals(); } return g; };
  function ribbon(w0, w1, y, mat, vScale) {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const k = i % n, nx = tz[k], nz = -tx[k], v = (i === n ? L : cum[k]) / vScale;
      pos.push(px[k] + nx * w0, y, pz[k] + nz * w0, px[k] + nx * w1, y, pz[k] + nz * w1); uv.push(0, v, 1, v);
      if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); upFix(g);
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m;
  }
  const as = asphaltSet(seed + 7, night, neuf && map.sol || {});
  const routeM = new THREE.MeshStandardMaterial({ map: as.map, roughnessMap: as.rough, normalMap: as.normal, normalScale: new THREE.Vector2(.9, .9).multiplyScalar(neuf ? .3 : 1), roughness: 1, metalness: 0, envMapIntensity: night ? 1.4 : 1, color: neuf && map.route ? map.route : night ? 0x9aa0aa : 0xffffff });
  if (neuf) routeM.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = max(roughnessFactor, .62);'); }; // flaques : reflet doux, plus de tache blanche éblouissante
  ribbon(W / 2, -W / 2, .02, routeM, 28);
  // vibreurs dans les virages
  {
    const km = new THREE.MeshStandardMaterial({ map: kerbTex(), roughness: .6, color: night ? 0x8a8a90 : neuf ? 0xb8b2aa : 0xffffff });
    const sm = new Float32Array(n); for (let i = 0; i < n; i++) { let a = 0; for (let k = -6; k <= 6; k++) a += Math.abs(curv[(i + k + n) % n]); sm[i] = a / 13; }
    const pos = [], uv = [], idx = [];
    for (const side of [1, -1]) {
      let run = false;
      for (let i = 0; i <= n; i++) {
        const k = i % n, on = sm[k] > .006 && i < n;
        if (on) {
          const nx = tz[k], nz = -tx[k], w0 = side > 0 ? W / 2 - 1.3 : -(W / 2 + .1), w1 = side > 0 ? W / 2 + .1 : -(W / 2 - 1.3), y0 = side > 0 ? .045 : .07, y1 = side > 0 ? .07 : .045, v = cum[k] / 4, b = pos.length / 3;
          pos.push(px[k] + nx * w0, y0, pz[k] + nz * w0, px[k] + nx * w1, y1, pz[k] + nz * w1); uv.push(0, v, 1, v);
          if (run) idx.push(b - 2, b, b - 1, b - 1, b, b + 1);
          run = true;
        } else run = false;
      }
    }
    if (idx.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); upFix(g); const m = new THREE.Mesh(g, km); m.receiveShadow = true; scene.add(m); }
  }
  const st = groundTex(seed + 9, neuf && map.bord ? map.bord : '#3a332c');
  const shoulderMat = new THREE.MeshStandardMaterial({ map: st, roughness: 1, color: neuf && map.bord ? 0xffffff : 0x9a8f80 });
  ribbon(W / 2 + 4, W / 2, .01, shoulderMat, 12); ribbon(-W / 2, -W / 2 - 4, .01, shoulderMat, 12);
  if (map.style !== 'town') {
    const pv = concreteTex(seed + 5, false); pv.repeat.set(1, 1);
    const swM = new THREE.MeshStandardMaterial({ map: pv, roughness: .95, color: night ? 0x777b85 : 0xb5aea4 });
    ribbon(W / 2 + 8, W / 2 + 4, .16, swM, 4); ribbon(-W / 2 - 4, -W / 2 - 8, .16, swM, 4);
  }
  // ligne de départ
  {
    const ck = checkerTex(); ck.repeat.set(W / 4, 1);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(W, 2.4), new THREE.MeshStandardMaterial({ map: ck, roughness: .8 }));
    q.rotation.x = -Math.PI / 2; q.rotation.z = Math.atan2(tx[0], tz[0]); q.position.set(px[0], .04, pz[0]); q.receiveShadow = true; scene.add(q);
    const gm = new THREE.MeshStandardMaterial({ map: metalTex(seed, '#3b3b3b'), roughness: .7, metalness: .4 });
    const gan = new THREE.Group();
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1, 9, 1), gm); p.position.set(s * (W / 2 + 1.6), 4.5, 0); p.castShadow = true; gan.add(p); }
    const ban = new THREE.Mesh(new THREE.BoxGeometry(W + 4.2, 2.2, .5), [gm, gm, gm, gm, new THREE.MeshBasicMaterial({ map: bannerTex() }), new THREE.MeshBasicMaterial({ map: bannerTex() })]);
    ban.position.y = 8.6; ban.castShadow = true; gan.add(ban);
    gan.position.set(px[0], 0, pz[0]); gan.rotation.y = Math.atan2(tx[0], tz[0]); scene.add(gan);
  }

  // ---------- barrières (instanciées) ----------
  const shape = new THREE.Shape(); shape.moveTo(-.6, 0); shape.lineTo(.6, 0); shape.lineTo(.35, .3); shape.lineTo(.18, 1.05); shape.lineTo(-.18, 1.05); shape.lineTo(-.35, .3); shape.closePath();
  const bg = new THREE.ExtrudeGeometry(shape, { depth: 3.7, bevelEnabled: false }); bg.translate(0, 0, -1.85);
  const barMats = [new THREE.MeshStandardMaterial({ map: concreteTex(seed + 1, true), roughness: .95 }), new THREE.MeshStandardMaterial({ map: concreteTex(seed + 2, false), roughness: .95 })];
  const tireG = new THREE.CylinderGeometry(.55, .55, 1.6, 10); const tireM = new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: .9 });
  const typeMur = (i, s) => { const seg = Math.floor(cum[i] / 60) + (s > 0 ? 7 : 0); return map.style === 'industry' ? (seg % 4 === 1 ? 2 : seg % 2) : (seg % 5 === 3 ? 2 : seg % 2); };
  T.mur = (i, s) => typeMur(i, s) === 2 ? 1.6 : 1.05; // hauteur du muret : les zombies l'enjambent
  const counts = [0, 0, 0], plan = [];
  for (let i = 0; i < n; i += 2) {
    for (const s of [-1, 1]) {
      const type = typeMur(i, s);
      plan.push([i, s, type]); counts[type]++;
    }
  }
  const im = [new THREE.InstancedMesh(bg, barMats[0], counts[0]), new THREE.InstancedMesh(bg, barMats[1], counts[1]), new THREE.InstancedMesh(tireG, tireM, counts[2] * 3)];
  const o3 = new THREE.Object3D(), ci = [0, 0, 0];
  for (const [i, s, type] of plan) {
    const nx = tz[i], nz = -tx[i], off = s * (W / 2 + .9), x = px[i] + nx * off, z = pz[i] + nz * off, ry = Math.atan2(tx[i], tz[i]);
    if (type < 2) { o3.position.set(x, 0, z); o3.rotation.set(0, ry + (r() - .5) * .05, 0); o3.scale.set(1, .9 + r() * .2, 1); o3.updateMatrix(); im[type].setMatrixAt(ci[type]++, o3.matrix); }
    else for (let k = 0; k < 3; k++) { o3.position.set(x + tx[i] * (k - 1) * 1.25, .8, z + tz[i] * (k - 1) * 1.25); o3.rotation.set(0, r(), 0); o3.scale.set(1, 1, 1); o3.updateMatrix(); im[2].setMatrixAt(ci[2]++, o3.matrix); }
  }
  for (const m of im) { m.castShadow = m.receiveShadow = true; scene.add(m); }

  // ---------- placement des décors ----------
  const occ = new Map(), OC = 6;
  const free = (x, z, rad) => { for (let a = Math.floor((x - rad) / OC); a <= Math.floor((x + rad) / OC); a++) for (let b = Math.floor((z - rad) / OC); b <= Math.floor((z + rad) / OC); b++) if (occ.has(a + ',' + b)) return false; return true; };
  const take = (x, z, rad) => { for (let a = Math.floor((x - rad) / OC); a <= Math.floor((x + rad) / OC); a++) for (let b = Math.floor((z - rad) / OC); b <= Math.floor((z + rad) / OC); b++) occ.set(a + ',' + b, 1); };
  const fires = [], lamps = [], zSpots = [];
  const spot = (minOff, maxOff, rad) => {
    for (let tries = 0; tries < 12; tries++) {
      const i = r() * n | 0, s = r() < .5 ? -1 : 1, off = s * (W / 2 + minOff + r() * (maxOff - minOff)), x = px[i] + tz[i] * off, z = pz[i] - tx[i] * off;
      if (T.dist(x, z) < W / 2 + 3 + rad || !free(x, z, rad)) continue;
      take(x, z, rad); return { x, z, i, s, face: Math.atan2(-tz[i] * s, tx[i] * s) };
    }
    return null;
  };
  const anime = neuf && DECORS[map.id] ? DECORS[map.id].f({ scene, map, T, W, r, spot, take, free, fires, lamps, sunDir }) : null, vieux = !anime;
  const towers = [], houses = Object.keys(models).filter(k => k.startsWith('building-type'));

  // ---------- front de rue : bâtiments serrés le long du tracé ----------
  const facMat = (sd, lit) => { const t = facadeTex(sd, lit, map.ruin), m = new THREE.MeshStandardMaterial({ map: t, roughness: .9 }); if (night) { m.emissiveMap = EMI.get(t); m.emissive = new THREE.Color(1.6, 1.25, .9); } return m; };
  const facClone = (mat, rx, ry) => { const m = mat.clone(); m.map = mat.map.clone(); m.map.repeat.set(rx, ry); m.map.needsUpdate = true; if (mat.emissiveMap) { m.emissiveMap = mat.emissiveMap.clone(); m.emissiveMap.repeat.set(rx, ry); m.emissiveMap.needsUpdate = true; } return m; };
  const facadesF = [0, 1, 2, 3, 4, 5].map(k => facMat(seed * 31 + k, night ? .22 : .05));
  const roofF = new THREE.MeshStandardMaterial({ color: 0x3a3532, roughness: 1 }), trimM = new THREE.MeshStandardMaterial({ color: 0x5c554f, roughness: .9 });
  if (vieux && (map.style === 'city' || map.style === 'industry')) {
    for (let i = 0; i < n; i += 9) for (const s of [-1, 1]) {
      if (r() < .18) continue;
      const fw = 12 + r() * 10, fd = 12 + r() * 8, h = map.style === 'industry' ? 9 + r() * 8 : 12 + r() * 30;
      const off = s * (W / 2 + 10 + fd / 2 + r() * 2), x = px[i] + tz[i] * off, z = pz[i] - tx[i] * off;
      if (T.dist(x, z) < W / 2 + 8 + fd * .45 || !free(x, z, Math.max(fw, fd) * .5)) continue;
      take(x, z, Math.max(fw, fd) * .5);
      const fm = facClone(facadesF[r() * 6 | 0], Math.max(1, Math.round(fw / 13)), Math.max(1, Math.round(h / 26)));
      const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(fw, h, fd), [fm, fm, roofF, roofF, fm, fm]); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
      const cor = new THREE.Mesh(new THREE.BoxGeometry(fw + .6, .6, fd + .6), trimM); cor.position.y = h; g.add(cor);
      const ground_ = new THREE.Mesh(new THREE.BoxGeometry(fw + .2, 3.2, fd + .2), new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 1 })); ground_.position.y = 1.6; g.add(ground_);
      if (r() < .5) { const ac = new THREE.Mesh(new THREE.BoxGeometry(2, 1.2, 2), trimM); ac.position.set((r() - .5) * fw * .6, h + .9, (r() - .5) * fd * .6); g.add(ac); }
      if (r() < map.ruin * .6) { const cut = new THREE.Mesh(new THREE.BoxGeometry(fw * .5, h * .25, fd * .6), [fm, fm, roofF, roofF, fm, fm]); cut.position.set(fw * .25 * (r() < .5 ? -1 : 1), h + h * .1, 0); cut.rotation.z = (r() - .5) * .5; cut.castShadow = true; g.add(cut); }
      g.position.set(x, 0, z); g.rotation.y = Math.atan2(-tz[i] * s, tx[i] * s); scene.add(g);
      if (r() < map.ruin * .35) fires.push([x + (r() - .5) * fw * .4, h + .5, z + (r() - .5) * fd * .4, 2 + r() * 2]);
    }
  }
  // gravats (instanciés)
  {
    const rg = new THREE.DodecahedronGeometry(1, 0), rm = new THREE.MeshStandardMaterial({ color: neuf && map.pierre ? map.pierre : night ? 0x4a4a50 : 0x8a8178, roughness: 1, flatShading: true });
    const cnt = !vieux ? (map.style === 'city' ? 150 : 60) : map.style === 'town' ? 120 : 420, ir = new THREE.InstancedMesh(rg, rm, cnt), o = new THREE.Object3D(); let k = 0;
    while (k < cnt) {
      const i = r() * n | 0, s = r() < .5 ? -1 : 1, off = s * (W / 2 + 3.5 + r() * 9), x = px[i] + tz[i] * off, z = pz[i] - tx[i] * off;
      for (let j = 0; j < 4 && k < cnt; j++) { const sc = .25 + r() * .9; o.position.set(x + (r() - .5) * 3, sc * .3, z + (r() - .5) * 3); o.rotation.set(r() * 3, r() * 3, r() * 3); o.scale.set(sc * (1 + r()), sc * (.5 + r() * .6), sc * (1 + r())); o.updateMatrix(); ir.setMatrixAt(k++, o.matrix); }
    }
    ir.castShadow = ir.receiveShadow = true; scene.add(ir);
  }
  // panneaux publicitaires brûlés
  {
    const ads = [_T_('TWIKAP ARCADE'), _T_('BOLIDE'), _T_('ZONE INTERDITE'), _T_('NE PAS ENTRER'), _T_('TONGKITONG'), _T_('FIN DU MONDE -50%')];
    const pm = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: .7, metalness: .5 });
    for (let k = 0; k < 9; k++) {
      const i = (k * 97 + 40) % n, s = k % 2 ? 1 : -1, off = s * (W / 2 + 6.5), x = px[i] + tz[i] * off, z = pz[i] - tx[i] * off;
      const c = document.createElement('canvas'); c.width = 512; c.height = 192; const g2 = c.getContext('2d');
      const hue = (k * 67) % 360; const gr = g2.createLinearGradient(0, 0, 512, 192); gr.addColorStop(0, `hsl(${hue},70%,45%)`); gr.addColorStop(1, `hsl(${hue + 40},70%,25%)`); g2.fillStyle = gr; g2.fillRect(0, 0, 512, 192);
      g2.font = '900 54px Impact, Arial Black, sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#fff'; g2.fillText(ads[k % ads.length], 256, 96);
      for (let q = 0; q < 26; q++) { const rg2 = g2.createRadialGradient(0, 0, 0, 0, 0, 50); rg2.addColorStop(0, 'rgba(0,0,0,.85)'); rg2.addColorStop(1, 'rgba(0,0,0,0)'); g2.save(); g2.translate(r() * 512, r() * 192); g2.fillStyle = rg2; g2.fillRect(-50, -50, 100, 100); g2.restore(); }
      const t2 = new THREE.CanvasTexture(c); t2.colorSpace = THREE.SRGBColorSpace;
      const bb = new THREE.Group(), face = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.75), new THREE.MeshStandardMaterial({ map: t2, roughness: .8, emissive: night ? 0x222222 : 0, emissiveMap: night ? t2 : null }));
      face.position.y = 7; bb.add(face);
      const back = new THREE.Mesh(new THREE.BoxGeometry(10.3, 4, .3), pm); back.position.set(0, 7, -.2); bb.add(back);
      for (const q of [-3.5, 3.5]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 5.2, 6), pm); l.position.set(q, 2.6, -.2); bb.add(l); }
      bb.traverse(o => { if (o.isMesh) o.castShadow = true; });
      bb.position.set(x, 0, z); bb.rotation.y = Math.atan2(-tz[i] * s, tx[i] * s) + (r() - .5) * .3; if (r() < .3) bb.rotation.z = (r() - .5) * .3; scene.add(bb);
    }
  }
  // tours procédurales (villes)
  const facades = [0, 1, 2, 3].map(k => facMat(seed * 13 + k, night ? .2 : .04));
  const roofM = new THREE.MeshStandardMaterial({ color: 0x2b2725, roughness: 1 });
  for (let t = 0; vieux && t < map.towers; t++) {
    const fw = 14 + r() * 12, fd = 14 + r() * 12, h = 22 + r() * 55, p = spot(9, 70, Math.max(fw, fd) * .6 + 2); if (!p) continue;
    const fm = facClone(facades[t % 4], Math.max(1, Math.round(fw / 13)), Math.max(1, Math.round(h / 26)));
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(fw, h, fd), [fm, fm, roofM, roofM, fm, fm]); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
    if (r() < map.ruin) { // sommet effondré
      for (let k = 0; k < 5; k++) { const bw = fw * (.2 + r() * .4), bh = 2 + r() * 9, b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, fd * (.2 + r() * .5)), [fm, fm, roofM, roofM, fm, fm]); b.position.set((r() - .5) * (fw - bw), h + bh / 2 - 1, (r() - .5) * fd * .5); b.rotation.z = (r() - .5) * .4; b.castShadow = true; g.add(b); }
      if (r() < .35) g.rotation.z = (r() - .5) * .08;
    }
    g.position.set(p.x, 0, p.z); g.rotation.y = p.face + (r() - .5) * .3; scene.add(g); towers.push(g);
    if (r() < .45) fires.push([p.x + (r() - .5) * fw * .5, h + 1, p.z + (r() - .5) * fd * .5, 2.2 + r() * 2]);
  }
  // maisons Kenney (abîmées)
  const nHouses = map.style === 'suburb' ? 70 : map.style === 'town' ? 55 : map.style === 'city' ? 22 : 8;
  for (let t = 0; vieux && t < nHouses && houses.length; t++) {
    const name = houses[r() * houses.length | 0], sc = 10 + r() * 3, p = spot(6, map.style === 'suburb' ? 34 : 50, sc * .75 + 1); if (!p) continue;
    const burnt = r() < map.ruin * .6, h = dimmed(models[name], burnt ? .35 + r() * .2 : .62 + r() * .25, map.style === 'town' ? '#c8a070' : burnt ? '#2a1a10' : null);
    h.scale.setScalar(sc); h.position.set(p.x, 0, p.z); h.rotation.y = p.face + Math.PI + (r() < .3 ? (r() - .5) * .5 : 0);
    if (r() < map.ruin * .25) { h.rotation.z = (r() - .5) * .18; h.position.y = -.6; }
    scene.add(h);
    if (burnt && r() < .6) fires.push([p.x, sc * .55, p.z, 2 + r() * 1.5]);
  }
  // arbres morts / vivants
  const nTrees = map.style === 'suburb' ? 60 : map.style === 'town' ? 6 : 18;
  for (let t = 0; vieux && t < nTrees; t++) {
    const p = spot(4, 60, 2.5); if (!p) continue;
    const live = map.style === 'suburb', kind = live ? (r() < .35 ? 'pine' : 'leaf') : (r() < .75 ? 'dead' : 'dry');
    const tr = natureModel(kind, t); tr.scale.setScalar((live ? 3.6 : 3.2) + r() * 2); tr.position.set(p.x, 0, p.z); tr.rotation.y = r() * 6; scene.add(tr);
  }
  // cactus et virevoltants (désert)
  const tumble = [];
  if (vieux && map.style === 'town') {
    const cm = new THREE.MeshStandardMaterial({ color: 0x4f7a3a, roughness: .9 });
    for (let t = 0; t < 40; t++) { const p = spot(3, 80, 2); if (!p) continue; const g = new THREE.Group(), h = 3 + r() * 4; const tr = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, h, 8), cm); tr.position.y = h / 2; g.add(tr);
      for (const s of [-1, 1]) if (r() < .8) { const a = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 1.8, 7), cm); a.position.set(s * .9, h * .55 + .8, 0); g.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 1, 7), cm); b.rotation.z = Math.PI / 2; b.position.set(s * .5, h * .55, 0); g.add(b); }
      g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.position.set(p.x, 0, p.z); scene.add(g); }
    const tm = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, wireframe: true });
    for (let t = 0; t < 10; t++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 1), tm); const i = r() * n | 0; m.position.set(px[i], .8, pz[i]); scene.add(m); tumble.push({ m, i, off: (r() - .5) * W * 1.6, sp: 2 + r() * 3 }); }
  }
  // zone industrielle : containers, citernes, hangars, cheminées
  if (vieux && (map.style === 'industry' || map.style === 'city')) {
    const cols = ['#9a3b2b', '#2d5d8a', '#3f7a3a', '#a8862a', '#5b5b5b'];
    const cMats = cols.map((c, k) => new THREE.MeshStandardMaterial({ map: metalTex(seed + k, c), roughness: .8, metalness: .3 }));
    const cg = new THREE.BoxGeometry(6, 2.6, 2.5);
    const nC = map.style === 'industry' ? 60 : 14;
    for (let t = 0; t < nC; t++) {
      const p = spot(4, 40, 5); if (!p) continue;
      const stack = 1 + (r() * (map.style === 'industry' ? 3 : 2) | 0);
      for (let k = 0; k < stack; k++) { const c = new THREE.Mesh(cg, cMats[r() * 5 | 0]); c.position.set(p.x + (r() - .5) * .6, 1.3 + k * 2.6, p.z + (r() - .5) * .6); c.rotation.y = p.face + (r() - .5) * .3 + (k % 2 ? .1 : 0); c.castShadow = c.receiveShadow = true; scene.add(c); }
    }
    if (map.style === 'industry') {
      const hm = new THREE.MeshStandardMaterial({ map: metalTex(seed + 9, '#6b6f75'), roughness: .7, metalness: .5 });
      for (let t = 0; t < 14; t++) { const p = spot(14, 70, 18); if (!p) continue; const w = 26 + r() * 20, d = 20 + r() * 14, h = 10 + r() * 8;
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hm); b.position.set(p.x, h / 2, p.z); b.rotation.y = p.face; b.castShadow = b.receiveShadow = true; scene.add(b);
        const roof = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, w, 12, 1, false, 0, Math.PI), hm); roof.rotation.set(0, p.face, Math.PI / 2); roof.position.set(p.x, h, p.z); roof.castShadow = true; scene.add(roof); }
      const chm = new THREE.MeshStandardMaterial({ color: 0x5a4a44, roughness: 1 });
      for (let t = 0; t < 6; t++) { const p = spot(20, 90, 4); if (!p) continue; const h = 30 + r() * 25; const c = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, h, 12), chm); c.position.set(p.x, h / 2, p.z); c.castShadow = true; scene.add(c); fires.push([p.x, h + 1, p.z, 1.2, true]); }
    }
  }
  // épaves de voitures brûlées + débris
  const wreckNames = ['sedan', 'taxi', 'van', 'police', 'suv', 'delivery', 'truck', 'ambulance'].filter(k => models[k]);
  for (let t = 0; vieux && t < 26 && wreckNames.length; t++) {
    const p = spot(1.5, 14, 3); if (!p) continue;
    const w = dimmed(models[wreckNames[r() * wreckNames.length | 0]], .22 + r() * .12, '#1a120c'); w.scale.setScalar(1.8);
    w.position.set(p.x, 0, p.z); w.rotation.y = r() * 6.28; if (r() < .3) { w.rotation.z = Math.PI; w.position.y = 2.1; } else if (r() < .3) { w.rotation.z = Math.PI / 2 * (r() < .5 ? 1 : -1); w.position.y = 1.2; }
    scene.add(w); if (r() < .45) fires.push([p.x, 1.4, p.z, 1.4]);
  }
  const deb = ['debris-tire', 'debris-door', 'debris-bumper', 'debris-plate-a', 'debris-spoiler-a', 'cone', 'box'].filter(k => models[k]);
  for (let t = 0; vieux && t < 90 && deb.length; t++) {
    const i = r() * n | 0, s = r() < .5 ? -1 : 1, off = s * (W / 2 + 1.8 + r() * 3.5), x = px[i] + tz[i] * off, z = pz[i] - tx[i] * off;
    const d = dimmed(models[deb[r() * deb.length | 0]], .5 + r() * .3, null); d.scale.setScalar(1.6 + r()); d.position.set(x, 0, z); d.rotation.set(r() < .4 ? Math.PI / 2 : 0, r() * 6.28, 0); scene.add(d);
  }
  // fûts en feu le long du tracé
  const barrelM = new THREE.MeshStandardMaterial({ map: metalTex(seed + 21, '#5a3420'), roughness: .8 }), barrelG = new THREE.CylinderGeometry(.6, .6, 1.4, 12);
  for (let t = 0; vieux && t < map.fires; t++) {
    const i = r() * n | 0, s = r() < .5 ? -1 : 1, off = s * (W / 2 + 2.6), x = px[i] + tz[i] * off, z = pz[i] - tx[i] * off;
    const b = new THREE.Mesh(barrelG, barrelM); b.position.set(x, .7, z); b.castShadow = true; scene.add(b); fires.push([x, 1.4, z, .8]);
  }
  // lampadaires (nuit / zone industrielle) : halo lumineux
  if (vieux && (night || map.style === 'industry')) {
    const pm = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: .6, metalness: .6 }), bm = new THREE.MeshBasicMaterial({ color: 0xffc26b });
    for (let i = 0; i < n; i += 22) for (const s of [-1, 1]) {
      if ((i / 22 + (s > 0 ? 1 : 0)) % 2) continue;
      const off = s * (W / 2 + 2.2), x = px[i] + tz[i] * off, z = pz[i] - tx[i] * off;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(.15, .2, 9, 6), pm); p.position.set(x, 4.5, z); scene.add(p);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, 2.4), pm); arm.position.set(x - tz[i] * s * 1.1, 9, z + tx[i] * s * 1.1); arm.rotation.y = Math.atan2(tz[i], -tx[i]) * 0 + Math.atan2(-tz[i] * s, tx[i] * s) + Math.PI / 2; scene.add(arm);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(.35, 8, 6), bm); bulb.position.set(x - tz[i] * s * 2.1, 8.8, z + tx[i] * s * 2.1); scene.add(bulb);
      lamps.push([bulb.position.x, 8.8, bulb.position.z]);
    }
  }
  // points d'apparition des zombies
  for (let k = 0; k < map.zombies; k++) zSpots.push(r() * n | 0);

  // ---------- horizon : silhouettes lointaines (profondeur) ; le désert et la banlieue ont le leur ----------
  if (vieux || map.style === 'city' || map.style === 'industry') {
    let cx = 0, cz = 0; for (let i = 0; i < n; i++) { cx += px[i]; cz += pz[i]; } cx /= n; cz /= n;
    const far = map.style === 'town' ? 60 : 150, sil = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(map.fog).lerp(new THREE.Color(night ? '#02030a' : '#1a1410'), night ? .55 : .3), fog: false }), far);
    const o = new THREE.Object3D();
    for (let k = 0; k < far; k++) {
      const a = r() * 6.283, d = 520 + r() * 300, hh = map.style === 'town' ? 8 + r() * 25 : 25 + r() * r() * 150, w = 20 + r() * 40;
      o.position.set(cx + Math.cos(a) * d, hh / 2 - 4, cz + Math.sin(a) * d); o.rotation.set(0, r() * 3, 0); o.scale.set(w, hh, 15 + r() * 30); o.updateMatrix(); sil.setMatrixAt(k, o.matrix);
    }
    sil.frustumCulled = false; scene.add(sil);
  }
  // ---------- grille de départ ----------
  const grid7 = [];
  for (let k = 0; k < 8; k++) {
    const back = 10 + k * 7, row = k % 2 ? -1 : 1, i = (n - Math.round(back / 2)) % n, off = row * W * .22;
    grid7.push({ x: px[i] + tz[i] * off, z: pz[i] - tx[i] * off, h: Math.atan2(tx[i], tz[i]), i });
  }

  return { T, sun, sunDir, hemi, fires, lamps, zSpots, grid7, tumble, night, soir, map, anime };
}
