// CARNAGE — la course : physique arcade, IA, armes, tours, caméra
import { calme } from '../calme.js';
import * as THREE from 'three';
import { WEAPONS, LAPS } from './data.js';
import { allure, coups } from './niveau.js';
import { makeAudio } from './audio.js';
import { blobTex } from './fx.js';
import { creeFoule } from './zombies.js';
import { monteArmes, projectile } from './armes3d.js';

const WP = Object.fromEntries(WEAPONS.map(w => [w.id, w]));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const wrapA = a => { while (a > Math.PI) a -= 6.283185; while (a < -Math.PI) a += 6.283185; return a; };

// carré de la distance entre un point et le segment a→b
const dSeg = (px, pz, ax, az, bx, bz) => { const ex = bx - ax, ez = bz - az, u = clamp(((px - ax) * ex + (pz - az) * ez) / (ex * ex + ez * ez || 1), 0, 1), qx = ax + ex * u - px, qz = az + ez * u - pz; return qx * qx + qz * qz; };
// points les plus proches de deux segments (plan) → [x1, z1, x2, z2]
function proches(ax, az, bx, bz, cx, cz, dx, dz) {
  const ux = bx - ax, uz = bz - az, vx = dx - cx, vz = dz - cz, wx = ax - cx, wz = az - cz, a = ux * ux + uz * uz, e = vx * vx + vz * vz, f = vx * wx + vz * wz, c = ux * wx + uz * wz, b = ux * vx + uz * vz, den = a * e - b * b;
  let q = den > 1e-6 ? clamp((b * f - c * e) / den, 0, 1) : .5, t = (b * q + f) / (e || 1); if (t < 0) { t = 0; q = clamp(-c / (a || 1), 0, 1); } else if (t > 1) { t = 1; q = clamp((b - c) / (a || 1), 0, 1); }
  return [ax + ux * q, az + uz * q, cx + vx * t, cz + vz * t];
}

// ---------- zombie de secours (fait de blocs, si le fichier des modèles manque) ----------
function makeZombie(r) {
  const g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(.28 + r() * .06, .3, .35 + r() * .1), roughness: 1 });
  const cloth = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(r(), .25, .2 + r() * .15), roughness: 1 }), pants = new THREE.MeshStandardMaterial({ color: 0x2a2a35, roughness: 1 });
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; return b; };
  const body = box(.7, .9, .4, cloth, 0, 1.45, 0), head = box(.45, .45, .45, skin, 0, 2.15, .05);
  const armL = new THREE.Group(), armR = new THREE.Group(); armL.add(box(.2, .2, .8, skin, 0, 0, .4)); armR.add(box(.2, .2, .8, skin, 0, 0, .4)); armL.position.set(.45, 1.75, 0); armR.position.set(-.45, 1.75, 0);
  const legL = new THREE.Group(), legR = new THREE.Group(); legL.add(box(.26, .9, .28, pants, 0, -.45, 0)); legR.add(box(.26, .9, .28, pants, 0, -.45, 0)); legL.position.set(.18, 1, 0); legR.position.set(-.18, 1, 0);
  g.add(body, head, armL, armR, legL, legR); g.scale.setScalar(1.15);
  return { g, armL, armR, legL, legR, head };
}

const AI_PAINT = [0x1d4ed8, 0x15803d, 0x7c3aed, 0xb45309, 0x0f766e, 0x9f1239, 0x334155, 0xca8a04, 0x6d28d9, 0x0e7490, 0x991b1b, 0x3f6212];
export function createRace({ scene, camera, world, models, fx, roster, opts = {} }) {
  const T = world.T, n = T.n, W = T.W;
  const audio = opts.audio || makeAudio(opts.sound !== false);
  const R = Math.random;
  const cars = [];
  const proj = [], mines = [];
  const zombies = []; let foule = null;
  let held = !!opts.hold; // multijoueur : on attend que tout le monde ait fini de charger avant le décompte
  const stable = calme(); // pas de secousses si le joueur ou son téléphone les refuse
  let fr = 1; // part d'image à 60 par seconde : 1 à 60 Hz, 0,5 à 120 Hz (mêmes quantités de fumée et de feu partout)
  let t = 0, state = 'count', countT = 3.2, finishOrder = [], lastBeep = 4, shake = 0, endT = 0;
  const me = () => cars.find(c => c.local);
  const input = { steer: 0, gas: 0, brake: 0, hand: 0, boost: 0, fire: 0 };

  // ---------- voitures ----------
  const rocketG = new THREE.CylinderGeometry(.14, .14, 1, 8); rocketG.rotateX(Math.PI / 2);
  const rocketM = new THREE.MeshStandardMaterial({ color: 0xdddddd, emissive: 0x331100, roughness: .4 });
  const mineG = new THREE.CylinderGeometry(.6, .7, .25, 14), mineM = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: .5, metalness: .6 }), mineL = new THREE.MeshBasicMaterial({ color: 0xff2222 });

  const oilG = new THREE.CircleGeometry(2.9, 20); oilG.rotateX(-Math.PI / 2);
  const oilM = new THREE.MeshStandardMaterial({ color: 0x07070a, roughness: .05, metalness: .6, transparent: true, opacity: .9, envMapIntensity: 2, polygonOffset: true, polygonOffsetFactor: -2 });
  const slicks = [], beams = [];
  function beam(x0, z0, x1, z1) {
    const len = Math.hypot(x1 - x0, z1 - z0), g = new THREE.CylinderGeometry(.09, .09, len, 6, 1, true); g.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x7df9ff, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set((x0 + x1) / 2, 1.15, (z0 + z1) / 2); m.lookAt(x1, 1.15, z1); scene.add(m); beams.push({ m, life: .22 });
  }
  const shiny = new Map();
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex(), color: 0, transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const glowMat = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,225,1)'); gr.addColorStop(.25, 'rgba(255,240,190,.6)'); gr.addColorStop(1, 'rgba(255,230,160,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: world.night ? .9 : .35, fog: false }); })();
  roster.forEach((p, k) => {
    const src = models[p.stats.model] || models.sedan;
    const g = new THREE.Group(), m = src.clone(true); m.scale.setScalar(1.8); g.add(m);
    const proc = !!src.userData.proc, tailM = proc ? new THREE.MeshBasicMaterial({ color: 0x550000 }) : null;
    const tint = proc && !p.local ? AI_PAINT[k % AI_PAINT.length] : null, tintM = new Map();
    m.traverse(o => { if (o.isMesh && proc) { const mt = o.material.userData || {}; if (mt.tail) o.material = tailM; else if (tint && mt.paint && !['taxi', 'police', 'ambulance', 'garbage-truck', 'firetruck', 'delivery'].includes(p.stats.model)) { if (!tintM.has(o.material)) { const c = o.material.clone(); c.color.set(tint); tintM.set(o.material, c); } o.material = tintM.get(o.material); } } });
    m.traverse(o => { if (o.isMesh) { o.castShadow = true; if (o.material.userData && o.material.userData.keep) return; if (!shiny.has(o.material)) { const s0 = o.material, sm = new THREE.MeshPhysicalMaterial({ map: s0.map, color: s0.color, metalness: .3, roughness: .32, clearcoat: .9, clearcoatRoughness: .12, envMapIntensity: 1.25 }); shiny.set(s0, sm); } o.material = shiny.get(o.material); } });
    const hp = proc ? src.userData.head.map(v => v * 1.8) : [.7, .9, 2.45];
    for (const sx of [-1, 1]) { const gl = new THREE.Sprite(glowMat); gl.scale.setScalar(p.local ? .9 : world.night || world.soir ? 2.6 : 1.2); gl.position.set(sx * hp[0], hp[1], hp[2]); g.add(gl); }
    const wheels = {}; m.traverse(o => { if (o.name && o.name.startsWith('wheel')) wheels[o.name.replace('wheel-', '')] = o; if (o.name === 'body') g.userData.body = o; });
    // ombre douce sous la voiture
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 6.2), blobMat);
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = .03; g.add(shadow);
    // phares
    if (world.night && p.local) { const sl = new THREE.SpotLight(0xfff2cc, 60, 70, .55, .6, 1.2); sl.position.set(0, 1.4, 1.5); sl.target.position.set(0, 0, 25); g.add(sl, sl.target); }
    let tail = { material: tailM };
    if (!proc) { const hl = new THREE.Mesh(new THREE.BoxGeometry(1.9, .18, .05), new THREE.MeshBasicMaterial({ color: world.night || world.soir ? 0xfff6d0 : 0xd8d2c0 })); hl.position.set(0, .9, 2.3); g.add(hl);
      tail = new THREE.Mesh(new THREE.BoxGeometry(1.9, .16, .05), new THREE.MeshBasicMaterial({ color: 0x550000 })); tail.position.set(0, 1, -2.3); g.add(tail); }
    // nom au-dessus des adversaires
    let tag = null;
    if (!p.local) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
      x.font = '800 34px Rubik, Arial, sans-serif'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.8)'; x.strokeText(p.name, 128, 44); x.fillStyle = p.remote ? '#67e8f9' : '#fde68a'; x.fillText(p.name, 128, 44);
      tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false, transparent: true, fog: false, color: 0xb0b0b0 })); tag.scale.set(6, 1.5, 1); tag.position.y = 4.2; g.add(tag);
    }
    // forme de choc : la vraie taille de la voiture (avant d'y poser les armes)
    m.updateMatrixWorld(true); const bo = new THREE.Box3().setFromObject(m), cr = Math.min(1.5, (bo.max.x - bo.min.x) * .45), av = Math.max(.1, bo.max.z - cr), ar = Math.min(-.1, bo.min.z + cr);
    const arme = monteArmes(m, src, p.weapons.map(w => w.id), !!p.local);
    scene.add(g);
    const s0 = world.grid7[k];
    cars.push({
      ...p, g, m, wheels, tail, tag, arme, cr, av, ar, x: s0.x, z: s0.z, h: s0.h, vx: 0, vz: 0, vF: 0, vL: 0, steer: 0, hp: p.stats.hp, boost: p.stats.boostCap,
      gear: 1, ti: s0.i, lap: 0, half: false, prog: 0, finished: false, fT: 0, kills: 0, deaths: 0, dead: 0, inv: 0, cd: 0, wi: 0, roll: 0, pitch: 0, spin: 0,
      stuck: 0, wrong: 0, aiRev: 0, aiOff: (R() - .5) * W * .3, aiT: R() * 5, burn: 0, lastHit: null, flash: 0, place: k + 1, money: 0,
      input: p.local ? input : { steer: 0, gas: 0, brake: 0, hand: 0, boost: 0, fire: 0 },
    });
  });

  // ---------- traces de pneus (anneau d'instances) ----------
  const SKN = 1600, skGeo = new THREE.PlaneGeometry(.38, .9); skGeo.rotateX(-Math.PI / 2);
  const skid = new THREE.InstancedMesh(skGeo, new THREE.MeshBasicMaterial({ color: 0x0a0a0a, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), SKN);
  skid.count = 0; skid.frustumCulled = false; skid.renderOrder = 1; scene.add(skid); let skI = 0; const skO = new THREE.Object3D();
  function skidMark(x, z, h) { skO.position.set(x, .035, z); skO.rotation.set(0, h, 0); skO.updateMatrix(); skid.setMatrixAt(skI, skO.matrix); skI = (skI + 1) % SKN; skid.count = Math.max(skid.count, skI === 0 ? SKN : skI); skid.instanceMatrix.needsUpdate = true; }
  // ---------- zombies ----------
  { let s = 7; const zr = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    foule = creeFoule(scene, world.zSpots.length, zr); let k = 0;
    for (const i of world.zSpots) { const z = foule ? foule.L[k++] : makeZombie(zr); if (!foule) scene.add(z.g); zombies.push(Object.assign(z, { i, off: (zr() - .5) * (W + 6), dir: zr() < .5 ? 1 : -1, sp: .8 + zr() * .8, ph: zr() * 6, dead: 0, x: 0, z: 0 })); }
  }

  // ---------- utilitaires ----------
  const fwd = c => [Math.sin(c.h), Math.cos(c.h)];
  const axe = c => { const a = Math.sin(c.h), b = Math.cos(c.h); return [c.x + a * c.ar, c.z + b * c.ar, c.x + a * c.av, c.z + b * c.av]; }; // de l'arrière à l'avant
  // vue dégagée : suit la piste de proche en proche ; dès que la ligne droite en sort, un mur la coupe. Rend le dernier point libre.
  function degage(c, x, z) {
    const d = Math.hypot(x - c.x, z - c.z), k = Math.max(1, Math.ceil(d / 4)); let i = c.ti, lx = c.x, lz = c.z;
    for (let q = 1; q <= k; q++) { const px = c.x + (x - c.x) * q / k, pz = c.z + (z - c.z) * q / k, v = T.near(px, pz, i); if (Math.abs(v.off) > W / 2 + .8 || Math.abs(v.along) > 5) return { ok: false, x: lx, z: lz }; i = v.i; lx = px; lz = pz; }
    return { ok: true, x, z };
  }
  // passages de la ligne d'arrivée, dans les deux sens ; sert aussi quand une explosion projette la voiture par-dessus
  function ligne(c, i) {
    const pi = c.ti; c.ti = i;
    if (pi > n * .85 && i < n * .15) { if (c.half || c.lap === 0) { c.lap++; c.half = false; if (c.lap > LAPS && !c.finished) finish(c); else if (c.local && c.lap > 1) opts.onLap && opts.onLap(c.lap); } }
    else if (pi < n * .15 && i > n * .85) { c.lap--; c.half = true; } // repoussée derrière la ligne : le tour revient dès qu'elle la repasse
    if (i > n * .4 && i < n * .6) c.half = true;
  }
  function placeAt(c, i, off = 0) {
    c.ti = i; c.x = T.px[i] + T.tz[i] * off; c.z = T.pz[i] - T.tx[i] * off; c.h = Math.atan2(T.tx[i], T.tz[i]); c.vx = c.vz = c.vF = c.vL = 0;
  }
  function damage(c, d, by, kind) {
    if (c.remote || c.dead > 0 || c.inv > 0 || (state === 'done' && !opts.net) || c.finished) return;
    if (c.local && by && by.ai) d *= coups(by.skill);
    c.hp -= d; c.flash = .12; c.lastHit = by;
    if (c.local) { shake = Math.min(1, shake + d / 40); audio.hit(); opts.onHit && opts.onHit(d); }
    else if (by && by.local && t - (by.tickT || 0) > .09) { by.tickT = t; audio.tick(); }
    if (c.hp <= 0) kill(c, by);
  }
  function kill(c, by, fromNet) {
    if (!fromNet && opts.onNetDead) opts.onNetDead(c, by);
    c.hp = 0; c.dead = 2.6; c.deaths++;
    fx.explode(c.x, 1, c.z, 1.4); audio.boom(c.local ? 1 : .6);
    if (by && by !== c) { by.kills++; if (by.local) { by.money += 80; audio.kill(); opts.onKill && opts.onKill(c); } }
    if (c.local) { shake = 1; opts.onDead && opts.onDead(by); }
    c.vy = 9; c.spinV = (R() - .5) * 8;
  }
  function respawn(c) {
    const q = T.near(c.x, c.z, c.ti); c.dead = 0; c.burn = c.slip = 0; c.steer = 0; ligne(c, q.i); placeAt(c, q.i, clamp(q.off, -W * .25, W * .25));
    c.hp = c.stats.hp; c.inv = 2; c.g.visible = true; c.y = 0; c.vy = 0; c.g.rotation.set(0, c.h, 0);
  }
  const blast = (x, z, rad, dmg, by) => {
    fx.explode(x, .8, z, rad / 6); audio.boom(.55);
    for (const c of cars) { const d = Math.hypot(c.x - x, c.z - z); if (d < rad) { damage(c, dmg * (1 - d / rad * .6), by); const k = (1 - d / rad) * 10 / c.stats.mass; c.vx += (c.x - x) / (d + .1) * k; c.vz += (c.z - z) / (d + .1) * k; } }
    for (const q of zombies) if (!(q.dead > 0)) { const d = Math.hypot(q.x - x, q.z - z); if (d < rad) creve(q, by, (q.x - x) / (d + .1) * 12, (q.z - z) / (d + .1) * 12); }
    const m = me(); if (m) { const d = Math.hypot(m.x - x, m.z - z); if (d < 40) shake = Math.min(1, shake + (1 - d / 40) * .6); }
  };
  function targetAhead(c, range, cone) {
    const [fx_, fz_] = fwd(c); let best = null, bd = range;
    for (const o of cars) { if (o === c || o.dead > 0 || o.finished) continue; const dx = o.x - c.x, dz = o.z - c.z, d = Math.hypot(dx, dz); if (d > bd || d < 1) continue; const a = Math.acos(clamp((dx * fx_ + dz * fz_) / d, -1, 1)); if (a < cone && degage(c, o.x, o.z).ok) { bd = d; best = o; } }
    return best;
  }

  // ---------- armes ----------
  function fire(c) {
    const w = c.weapons[c.wi] || { id: 'mg', lvl: 1 }, def = WP[w.id], lv = w.lvl || 1, mul = 1 + .25 * (lv - 1);
    if (c.cd > 0) return;
    c.cd = def.cd * (1 - .15 * (lv - 1));
    const [fx_, fz_] = fwd(c), sx = c.x + fx_ * 2.6, sz = c.z + fz_ * 2.6, vol = c.local ? 1 : clamp(1 - Math.hypot(c.x - (me() || c).x, c.z - (me() || c).z) / 80, 0, .6);
    // bout du canon : départ des flammes et des traçantes (les dégâts gardent leur calcul)
    const bt = c.arme && c.arme.bout(c.wi), by_ = bt ? bt.haut : 1.1, bx_ = bt ? c.x + fx_ * bt.av + fz_ * bt.cote : sx, bz_ = bt ? c.z + fz_ * bt.av - fx_ * bt.cote : sz; if (c.arme) c.arme.tir(c.wi);
    if (w.id === 'mg') {
      const sp = (c.ai ? .07 + (1 - c.skill) * .08 : .035), a = c.h + (R() - .5) * sp, dx = Math.sin(a), dz = Math.cos(a);
      proj.push({ k: 'bullet', x: sx, y: by_, z: sz, vx: dx * 230 + c.vx, vz: dz * 230 + c.vz, life: .5, dmg: def.dmg * mul, by: c });
      fx.muzzle(bx_, by_, bz_, dx, dz, [1, .8, .35]); audio.shot('mg', vol);
    } else if (w.id === 'shotgun') {
      for (let k = 0; k < 10; k++) { const a = c.h + (R() - .5) * .32, dx = Math.sin(a), dz = Math.cos(a); proj.push({ k: 'bullet', x: sx, y: by_, z: sz, vx: dx * 190 + c.vx, vz: dz * 190 + c.vz, life: .16, dmg: def.dmg * mul, by: c }); }
      fx.muzzle(bx_, by_, bz_, fx_, fz_, [1, .7, .3]); fx.muzzle(bx_, by_, bz_, fx_, fz_, [1, .7, .3]); audio.shot('shotgun', vol); if (c.local) shake = Math.min(1, shake + .15);
    } else if (w.id === 'rocket' || w.id === 'homing') {
      const mesh = projectile(w.id) || new THREE.Mesh(rocketG, rocketM); scene.add(mesh);
      const tg = w.id === 'homing' ? targetAhead(c, 160, .9) : null;
      proj.push({ k: w.id, x: sx, y: bt ? by_ : 1.2, z: sz, vx: fx_ * (w.id === 'homing' ? 62 : 85) + c.vx * .5, vz: fz_ * (w.id === 'homing' ? 62 : 85) + c.vz * .5, life: 3.2, dmg: def.dmg * mul, by: c, mesh, tg });
      audio.shot(w.id, vol);
    } else if (w.id === 'mine') {
      const mesh = new THREE.Group(), b = projectile('mine') || new THREE.Mesh(mineG, mineM), l = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), mineL); l.position.y = b.isMesh ? .2 : .42; mesh.add(b, l);
      const mx = c.x - fx_ * 3.2, mz = c.z - fz_ * 3.2; mesh.position.set(mx, .12, mz); scene.add(mesh);
      mines.push({ x: mx, z: mz, arm: .6, life: 40, dmg: def.dmg * mul, by: c, mesh, light: l }); audio.shot('mine', vol);
    } else if (w.id === 'oil') {
      const mx = c.x - fx_ * 3.6, mz = c.z - fz_ * 3.6, mesh = new THREE.Mesh(oilG, oilM.clone()); mesh.position.set(mx, .045, mz); mesh.rotation.z = R() * 6; scene.add(mesh);
      slicks.push({ x: mx, z: mz, life: 14, mesh, by: c }); audio.shot('mine', vol * .7);
    } else if (w.id === 'laser') {
      const tg = targetAhead(c, 95, .14), bl = tg || degage(c, c.x + fx_ * 95, c.z + fz_ * 95), ex = bl.x, ez = bl.z;
      beam(sx, sz, ex, ez); audio.shot('rocket', vol * .8);
      for (const z of zombies) if (!(z.dead > 0) && dSeg(z.x, z.z, sx, sz, ex, ez) < 1) creve(z, c, fx_ * 14, fz_ * 14);
      if (tg) { damage(tg, def.dmg * mul, c); fx.sparks(tg.x, 1.2, tg.z, -fx_, -fz_, 10); tg.vx += fx_ * 3; tg.vz += fz_ * 3; }
      if (c.local) shake = Math.min(1, shake + .12);
    } else if (w.id === 'flame') {
      for (let k = 0; k < 3; k++) fx.flameJet(bx_, by_, bz_, Math.sin(c.h + (R() - .5) * .25), Math.cos(c.h + (R() - .5) * .25), c.vx, c.vz);
      if (c.local) { audio.flame(true); c.flaming = t; }
      for (const o of cars) { if (o === c) continue; const dx = o.x - c.x, dz = o.z - c.z, d = Math.hypot(dx, dz); if (d < 15 && !(o.dead > 0) && (dx * fx_ + dz * fz_) / d > .9 && degage(c, o.x, o.z).ok) { damage(o, def.dmg * mul * .05, c); o.burn = 1.5; } }
      for (const z of zombies) { const dx = z.x - c.x, dz = z.z - c.z, d = Math.hypot(dx, dz); if (!(z.dead > 0) && d < 13 && (dx * fx_ + dz * fz_) / d > .9) creve(z, c, fx_ * 6, fz_ * 6); }
    }
  }
  function updProj(dt) {
    for (let i = proj.length - 1; i >= 0; i--) {
      const p = proj[i]; p.life -= dt;
      if (p.k === 'homing' && p.tg && p.tg.dead <= 0) {
        const a = Math.atan2(p.vx, p.vz), want = Math.atan2(p.tg.x - p.x, p.tg.z - p.z), d = clamp(wrapA(want - a), -2.8 * dt, 2.8 * dt), sp = Math.hypot(p.vx, p.vz) + 18 * dt;
        p.vx = Math.sin(a + d) * sp; p.vz = Math.cos(a + d) * sp;
      }
      const ox = p.x, oz = p.z; p.x += p.vx * dt; p.z += p.vz * dt; p.y += (1.1 - p.y) * Math.min(1, dt * 7);
      let hit = null;
      for (const c of cars) {
        if (c === p.by || c.dead > 0) continue;
        if (Math.abs(c.x - p.x) > 12 || Math.abs(c.z - p.z) > 12) continue;
        const v = axe(c), k = proches(ox, oz, p.x, p.z, v[0], v[1], v[2], v[3]), ra = c.cr + (p.k === 'bullet' ? .15 : .35);
        if ((k[0] - k[2]) ** 2 + (k[1] - k[3]) ** 2 < ra * ra) { hit = c; break; }
      }
      let zo = null; if (!hit) for (const z of zombies) if (!(z.dead > 0) && dSeg(z.x, z.z, ox, oz, p.x, p.z) < (p.k === 'bullet' ? .45 : .9)) { zo = z; break; }
      if (zo) { const v = Math.hypot(p.vx, p.vz) || 1; creve(zo, p.by, p.vx / v * 12, p.vz / v * 12); }
      const q = T.near(p.x, p.z, p.ti == null ? -1 : p.ti); p.ti = q.i;
      const wall = Math.abs(q.off) > W / 2 + .6;
      if (p.k === 'bullet') {
        if (R() < fr) fx.tracer(p.x, p.y, p.z, p.vx * .02, 0, p.vz * .02);
        if (hit) { damage(hit, p.dmg, p.by); fx.sparks(p.x, 1.2, p.z, -p.vx / 230, -p.vz / 230, 4); proj.splice(i, 1); continue; }
        if (zo) { proj.splice(i, 1); continue; }
        if (wall) { fx.sparks(p.x, 1, p.z, 0, 0, 3); proj.splice(i, 1); continue; }
      } else {
        p.mesh.position.set(p.x, p.y, p.z); p.mesh.rotation.y = Math.atan2(p.vx, p.vz); if (R() < fr) fx.trail(p.x, p.y, p.z);
        if (hit || zo || wall || p.life <= 0) { blast(p.x, p.z, 7, p.dmg, p.by); if (hit) damage(hit, p.dmg * .5, p.by); scene.remove(p.mesh); proj.splice(i, 1); continue; }
      }
      if (p.life <= 0) proj.splice(i, 1);
    }
    for (let i = slicks.length - 1; i >= 0; i--) {
      const s0 = slicks[i]; s0.life -= dt; if (s0.life < 1.5) s0.mesh.material.opacity = Math.max(0, s0.life / 1.5) * .9;
      for (const c of cars) if (c.dead <= 0 && Math.hypot(c.x - s0.x, c.z - s0.z) < 3 && (c !== s0.by || s0.life < 12.5)) { if (!(c.slip > 0)) { c.slipDir = R() < .5 ? -1 : 1; if (c.local) shake = Math.min(1, shake + .2); } c.slip = 1.4; }
      if (s0.life <= 0) { scene.remove(s0.mesh); s0.mesh.material.dispose(); slicks.splice(i, 1); }
    }
    for (let i = beams.length - 1; i >= 0; i--) { const b = beams[i]; b.life -= dt; b.m.material.opacity = Math.max(0, b.life / .22); if (b.life <= 0) { scene.remove(b.m); b.m.geometry.dispose(); beams.splice(i, 1); } }
    for (let i = mines.length - 1; i >= 0; i--) {
      const m = mines[i]; m.arm -= dt; m.life -= dt; m.light.visible = (t * 4 | 0) % 2 === 0;
      let boom = m.life <= 0;
      if (m.arm <= 0) for (const c of cars) if (c.dead <= 0 && (c !== m.by || m.arm < -1.5) && Math.hypot(c.x - m.x, c.z - m.z) < 2.9) { boom = true; break; }
      if (boom) { blast(m.x, m.z, 7.5, m.dmg, m.by); scene.remove(m.mesh); mines.splice(i, 1); }
    }
  }

  // ---------- IA ----------
  function think(c, dt) {
    const I = c.input, sk = c.skill, sp = c.vF;
    const la = clamp(Math.round((7 + Math.abs(sp) * .55) / 2), 4, 34), ta = (c.ti + la) % n;
    // virage à venir → ligne intérieure
    let kmax = 0, ksum = 0; for (let k = 6; k < 6 + clamp(Math.abs(sp) * .9, 12, 60) / 2; k++) { const v = T.curv[(c.ti + k) % n]; ksum += v; if (Math.abs(v) > kmax) kmax = Math.abs(v); }
    let off = -Math.sign(ksum) * W * .26 * clamp(Math.abs(ksum) * 3, 0, 1) * (.4 + sk * .6) + c.aiOff * .4;
    // évite la voiture devant
    for (const o of cars) { if (o === c || o.dead > 0) continue; const dx = o.x - c.x, dz = o.z - c.z, [fx_, fz_] = fwd(c), ahead = dx * fx_ + dz * fz_; if (ahead > 0 && ahead < 14) { const lat = dx * T.tz[c.ti] - dz * T.tx[c.ti]; if (Math.abs(lat) < 3.2) off += (lat > 0 ? -1 : 1) * 3.5; } }
    off = clamp(off, -W / 2 + 2.2, W / 2 - 2.2);
    const gx = T.px[ta] + T.tz[ta] * off, gz = T.pz[ta] - T.tx[ta] * off, [fx_, fz_] = fwd(c), dx = gx - c.x, dz = gz - c.z;
    const ang = Math.atan2(fx_ * dz - fz_ * dx, fx_ * dx + fz_ * dz);
    c.aiT -= dt; if (c.aiT < 0) { c.aiT = 2 + R() * 4; c.aiOff = (R() - .5) * W * .35; }
    I.steer = clamp(ang * 2.6 + (R() - .5) * (1 - sk) * .25, -1, 1);
    // vitesse de virage
    const lat = 21 * c.stats.grip * (.8 + sk * .28), vmax = kmax > .002 ? Math.sqrt(lat / kmax) : 999;
    const band = c.rubber || 1;
    I.gas = sp < vmax * band ? 1 : 0; I.brake = sp > vmax * 1.08 * band ? 1 : 0; I.hand = Math.abs(ang) > .7 && sp > 18 ? 1 : 0;
    I.boost = c.bLock ? 0 : (kmax < .006 && sk > .25 && c.boost > c.stats.boostCap * .3 && R() < (.02 + sk * .05) * fr ? 1 : (I.boost && kmax < .008 && c.boost > 0 ? 1 : 0));
    // coincée → marche arrière
    if (state === 'race' && Math.abs(sp) < 2.5) c.stuck += dt; else c.stuck = Math.max(0, c.stuck - dt);
    if (c.stuck > 1.6) { c.aiRev = 1.1; c.stuck = 0; }
    if (c.aiRev > 0) { c.aiRev -= dt; c.gear = -1; I.gas = 1; I.brake = 0; I.steer = -I.steer; } else c.gear = 1;
    // tirs
    const w = c.weapons[c.wi] || { id: 'mg' }; let want = false;
    if (w.id === 'mine' || w.id === 'oil') { want = cars.some(o => o !== c && o.dead <= 0 && Math.hypot(o.x - c.x, o.z - c.z) < 22 && ((o.x - c.x) * fx_ + (o.z - c.z) * fz_) < 0); }
    else { const tg = targetAhead(c, w.id === 'flame' ? 14 : w.id === 'shotgun' ? 26 : w.id === 'mg' ? 55 : w.id === 'laser' ? 90 : 110, w.id === 'homing' ? .8 : w.id === 'laser' ? .12 : .22); want = !!tg; }
    c.burst = (c.burst || 0) - dt;
    if (c.burst < -(2.6 - sk * 1.4)) c.burst = .5 + sk * .7;
    I.fire = want && c.burst > 0 ? 1 : 0;
    if (R() < dt * .1 && c.weapons.length > 1) c.wi = (c.wi + 1) % c.weapons.length;
  }

  // ---------- physique d'une voiture ----------
  function drive(c, dt) {
    const I = c.input, S = c.stats, [fx_, fz_] = fwd(c), rx = fz_, rz = -fx_; // r = côté gauche
    let vF = c.vx * fx_ + c.vz * fz_, vL = c.vx * rx + c.vz * rz;
    const racing = state === 'race' && !c.finished, top = S.top * (c.rubber || 1);
    if (c.boost <= 0) c.bLock = true; if (!I.boost && c.boost > S.boostCap * .25) c.bLock = false;
    let autoGas = false;
    if (c.local) { if (I.gas) { c.gasHeld = (c.gasHeld || 0) + dt; if (c.gasHeld >= 5) c.fireGas = 2; } else c.gasHeld = 0; if (c.fireGas === undefined) c.fireGas = 2; if (racing && I.fire && !I.gas && !I.brake && c.fireGas > 0) { autoGas = true; c.fireGas = Math.max(0, c.fireGas - dt); } }
    const gas = racing ? (I.gas || autoGas ? 1 : 0) : 0, boosting = racing && I.boost && c.boost > 0 && !c.bLock; c.boosting = boosting;
    if (c.gear > 0) { if (gas) vF += S.acc * Math.max(0, 1 - vF / top) * dt * 1.15 + (vF < 0 ? S.brake * dt : 0); }
    else if (gas) vF -= S.acc * .65 * Math.max(0, 1 + vF / (top * .35)) * dt + (vF > 0 ? S.brake * dt : 0);
    if (boosting) { vF += S.boostF * dt * (vF < top * 1.25 ? 1 : 0); c.boost = Math.max(0, c.boost - dt); }
    else if (!I.boost) c.boost = Math.min(S.boostCap, c.boost + dt * .18);
    if (vF > top * 1.27) vF -= (vF - top * 1.27) * Math.min(1, dt * 3);
    if (I.brake && racing) { const b = S.brake * dt; vF = Math.abs(vF) <= b ? 0 : vF - Math.sign(vF) * b; }
    if (!gas && !I.brake) { const d = (4 + Math.abs(vF) * .05) * dt; vF = Math.abs(vF) <= d ? 0 : vF - Math.sign(vF) * d; }
    if (state === 'count' || c.finished && !c.ai) { vF *= 1 - 2 * dt; }
    vF -= vF * Math.abs(vF) * .0009 * dt;
    // direction
    c.steer += (I.steer - c.steer) * clamp(dt * (c.ai ? 10 : 7), 0, 1);
    const spd = Math.abs(vF), hand = I.hand && racing;
    const yaw = c.steer * 2.2 * clamp(spd / 7, 0, 1) * (1 - .45 * clamp(spd / S.top, 0, 1)) * (hand ? 1.55 : 1) * (vF >= 0 ? 1 : -1);
    c.h -= yaw * dt;
    if (c.slip > 0) c.h += (c.slipDir || 1) * 1.7 * dt * clamp(spd / 14, 0, 1);
    // adhérence latérale (dérapage au frein à main)
    if (c.slip > 0) c.slip -= dt;
    const grip = (hand ? 1.4 : 7.5 * S.grip) * (c.slip > 0 ? .18 : 1);
    vL *= Math.exp(-grip * dt);
    if (hand) vF *= 1 - .35 * dt;
    // reconstruit la vitesse dans le nouveau repère
    const [f2x, f2z] = fwd(c), r2x = f2z, r2z = -f2x;
    c.vx = f2x * vF + r2x * vL; c.vz = f2z * vF + r2z * vL; c.vF = vF; c.vL = vL;
    c.x += c.vx * dt; c.z += c.vz * dt;
    // murs du tracé
    const q = T.near(c.x, c.z, c.ti), lim = W / 2 - 1.15;
    if (Math.abs(q.off) > lim) {
      const s = Math.sign(q.off), nx = T.tz[q.i] * s, nz = -T.tx[q.i] * s, pen = Math.abs(q.off) - lim;
      c.x -= nx * pen; c.z -= nz * pen;
      const vn = c.vx * nx + c.vz * nz;
      if (vn > 0) { c.vx -= nx * vn * 1.35; c.vz -= nz * vn * 1.35; { const f = Math.pow(.985, fr); c.vx *= f; c.vz *= f; } if (vn > 6) { fx.sparks(c.x + nx * 1.6, .8, c.z + nz * 1.6, -nx, -nz, 6 + vn | 0); if (vn > 14) damage(c, (vn - 14) * .9, null); if (c.local) { shake = Math.min(1, shake + vn / 50); audio.crash(vn / 28); } } }
    }
    // sens / progression
    ligne(c, q.i);
    c.prog = c.lap * T.L + T.cum[c.ti] + q.along;
    const dirDot = c.vx * T.tx[c.ti] + c.vz * T.tz[c.ti];
    c.wrong = racing && dirDot < -4 ? c.wrong + dt : 0;
    // effets
    const fast = Math.abs(vL) > 5 || (hand && spd > 10);
    if (fast && R() < .7 * fr) { const bx = c.x - f2x * 1.6, bz = c.z - f2z * 1.6; fx.drift(bx + r2x * 1, 0, bz + r2z * 1); fx.drift(bx - r2x * 1, 0, bz - r2z * 1); }
    if (fast || (I.brake && spd > 14)) { c.skD = (c.skD || 0) + spd * dt; if (c.skD > .7) { c.skD = 0; const bx = c.x - f2x * 1.5, bz = c.z - f2z * 1.5; skidMark(bx + r2x * .85, bz + r2z * .85, c.h); skidMark(bx - r2x * .85, bz - r2z * .85, c.h); } }
    if (boosting && R() < .9 * fr) { fx.add.add(c.x - f2x * 2.6, .7, c.z - f2z * 2.6, -f2x * 8, 0, -f2z * 8, .18, 1.4, .3, .5, .7, 1, 1); }
    if (c.hp < c.stats.hp * .35 && R() < .4 * fr) fx.smokeP(c.x + f2x * 1.6, 1.2, c.z + f2z * 1.6, .5, c.hp < c.stats.hp * .15 ? .05 : .4);
    if (c.stats.regen && c.dead <= 0 && c.hp < c.stats.hp) c.hp = Math.min(c.stats.hp, c.hp + c.stats.regen * dt);
    if (c.burn > 0) { c.burn -= dt; damage(c, 6 * dt, c.lastHit); if (R() < .6 * fr) fx.flame(c.x, 1.2, c.z, .9); }
    // visuel
    c.roll += ((-vL * .012 - c.steer * spd * .004) - c.roll) * clamp(dt * 6, 0, 1);
    c.pitch += (((gas ? -1 : 0) * .03 + (I.brake ? .05 : 0)) - c.pitch) * clamp(dt * 5, 0, 1);
    c.spin += vF * dt / .55;
  }

  function finish(c, ft) {
    if (c.finished) return;
    c.finished = true; c.fT = ft != null ? ft : t; finishOrder.push(c); finishOrder.sort((a, b) => a.fT - b.fT);
    if (ft == null && opts.onNetFin) opts.onNetFin(c, c.fT);
    if (c.local) { state = 'done'; endT = 0; opts.onFinish && opts.onFinish(); }
  }

  function collide() {
    for (let a = 0; a < cars.length; a++) for (let b = a + 1; b < cars.length; b++) {
      const A = cars[a], B = cars[b]; if (A.dead > 0 || B.dead > 0 || (A.remote && B.remote)) continue;
      const cx = B.x - A.x, cz = B.z - A.z, rr = A.cr + B.cr; if (cx * cx + cz * cz > 81) continue;
      const P = axe(A), Q = axe(B), k = proches(P[0], P[1], P[2], P[3], Q[0], Q[1], Q[2], Q[3]);
      let dx = k[2] - k[0], dz = k[3] - k[1], d = Math.hypot(dx, dz); if (d >= rr) continue;
      let pen = rr - d; if (d < .01) { dx = cx; dz = cz; d = Math.hypot(cx, cz); if (d < .001) continue; } // l'une dans l'autre : on les écarte par leurs centres
      pen = Math.min(pen, .5); const nx = dx / d, nz = dz / d, ma = B.remote ? A.stats.mass : A.remote ? 1e6 : A.stats.mass, mb = A.remote ? B.stats.mass : B.remote ? 1e6 : B.stats.mass, ka = mb / (ma + mb), kb = ma / (ma + mb);
      if (!A.remote) { A.x -= nx * pen * ka; A.z -= nz * pen * ka; } if (!B.remote) { B.x += nx * pen * kb; B.z += nz * pen * kb; }
      const rv = (B.vx - A.vx) * nx + (B.vz - A.vz) * nz;
      if (rv < 0) { const j = -1.4 * rv / (1 / ma + 1 / mb); if (!A.remote) { A.vx -= j * nx / ma; A.vz -= j * nz / ma; } if (!B.remote) { B.vx += j * nx / mb; B.vz += j * nz / mb; }
        if (-rv > 9) { const dm = (-rv - 9) * .8; damage(A, dm * kb * 1.4, B); damage(B, dm * ka * 1.4, A); fx.sparks(k[0] + nx * A.cr, 1, k[1] + nz * A.cr, nx, nz, 8); if (A.local || B.local) { shake = Math.min(1, shake + -rv / 40); audio.crash(-rv / 22); } } }
    }
  }

  // zombie abattu (voiture, balle, explosion, feu, laser) : les morceaux volent ; la prime ne compte que pendant la course
  function creve(z, by, vx, vz) {
    if (z.dead > 0) return;
    z.dead = 9; z.kx = vx; z.kz = vz; z.g.visible = false; fx.slime(z.x, z.g.position.y, z.z);
    const m = me(); if (m && Math.hypot(m.x - z.x, m.z - z.z) < 70) audio.splat();
    if (by && by.local && state === 'race' && !by.finished) { by.money += 25; opts.onZombie && opts.onZombie(); }
  }
  function updZombies(dt) {
    for (const z of zombies) {
      if (z.dead > 0) { z.dead -= dt; if (z.dead > 0) continue; z.g.visible = true; z.i = (z.i + 40 + (R() * 80 | 0)) % n; z.off = -z.dir * (W / 2 + 3.6); }
      // il enjambe le muret : il ralentit et monte dessus au lieu de passer au travers
      const i = z.i, u = clamp(1 - Math.abs(Math.abs(z.off) - W / 2 - .9) / .95, 0, 1), y = T.mur(i, z.off < 0 ? -1 : 1) * u * u * (3 - 2 * u); z.haut = u;
      z.off += z.dir * z.sp * dt * (1 - .5 * u); if (Math.abs(z.off) > W / 2 + 4) z.dir = -Math.sign(z.off);
      const x = T.px[i] + T.tz[i] * z.off, zz = T.pz[i] - T.tx[i] * z.off; z.x = x; z.z = zz;
      z.g.position.set(x, y, zz); z.g.rotation.y = Math.atan2(T.tz[i] * z.dir, -T.tx[i] * z.dir);
      z.ph += dt * z.sp * 5; const s = Math.sin(z.ph);
      if (!foule) { z.legL.rotation.x = s * .6; z.legR.rotation.x = -s * .6; z.armL.rotation.x = -.15 + s * .15; z.armR.rotation.x = -.15 - s * .15; z.head.rotation.z = Math.sin(z.ph * .5) * .25; }
      if (Math.abs(z.off) < W / 2 + .4) for (const c of cars) {
        if (c.dead > 0 || Math.abs(c.x - x) > 6 || Math.abs(c.z - zz) > 6) continue; const v = axe(c); if (dSeg(x, zz, v[0], v[1], v[2], v[3]) > (c.cr + .35) ** 2) continue;
        if (Math.hypot(c.vx, c.vz) > 3.5) { creve(z, c, c.vx, c.vz); c.vx *= .93; c.vz *= .93; }
        else z.dir = (x - c.x) * T.tz[i] - (zz - c.z) * T.tx[i] > 0 ? 1 : -1; // voiture à l'arrêt : il la contourne, il n'éclate pas dessus
        break;
      }
    }
    if (foule) foule.maj(dt);
  }

  // ---------- réseau ----------
  function netInterp(c, dt) {
    const s = c.net; if (!s) return;
    const age = Math.min(.35, (performance.now() - s.at) / 1000), tx = s.x + s.vx * age, tz = s.z + s.vz * age;
    if (Math.hypot(tx - c.x, tz - c.z) > 18) { c.x = tx; c.z = tz; c.h = s.h; }
    const k = clamp(dt * 11, 0, 1);
    c.x += (tx - c.x) * k; c.z += (tz - c.z) * k; c.h += wrapA(s.h - c.h) * k;
    c.vx = s.vx; c.vz = s.vz; const [fx_, fz_] = fwd(c); c.vF = c.vx * fx_ + c.vz * fz_; c.vL = c.vx * fz_ - c.vz * fx_;
    c.steer = s.s; c.lap = s.l; c.ti = s.i; c.prog = s.p; c.gear = s.g; c.wi = s.w || 0;
    if (!c.ai || c.remote) c.hp = s.hp;
    c.input.fire = s.f; c.input.brake = s.br; c.input.boost = s.b; c.input.gas = s.gs;
    c.spin += c.vF * dt / .55; c.roll += ((-c.vL * .012) - c.roll) * clamp(dt * 6, 0, 1);
    if (s.b && R() < .9 * fr) fx.add.add(c.x - fx_ * 2.6, .7, c.z - fz_ * 2.6, -fx_ * 8, 0, -fz_ * 8, .18, 1.4, .3, .5, .7, 1, 1);
    if (c.hp < c.stats.hp * .35 && R() < .4 * fr) fx.smokeP(c.x + fx_ * 1.6, 1.2, c.z + fz_ * 1.6, .5, .3);
  }
  const r2 = v => Math.round(v * 100) / 100;
  function netState(c) { return { x: r2(c.x), z: r2(c.z), h: r2(c.h), vx: r2(c.vx), vz: r2(c.vz), s: r2(c.steer), hp: Math.round(c.hp), l: c.lap, i: c.ti, p: Math.round(c.prog), g: c.gear, w: c.wi, f: c.input.fire ? 1 : 0, br: c.input.brake ? 1 : 0, b: c.input.boost && c.boost > 0 ? 1 : 0, gs: c.input.gas ? 1 : 0, d: c.dead > 0 ? 1 : 0 }; }

  // ---------- caméra ----------
  const cam = { x: 0, y: 6, z: 0, lx: 0, ly: 0, lz: 0, fov: 62 }, look = new THREE.Vector3();
  function updCam(dt, snap) {
    const c = me(); if (!c) return;
    const [fx_, fz_] = fwd(c), sp = Math.abs(c.vF), back = c.gear < 0 && c.vF < -2 ? -1 : 1;
    const dist = 8.5 + sp * .06, tx = c.x - fx_ * dist * back, tz = c.z - fz_ * dist * back, ty = 3.4 + sp * .02 + (c.dead > 0 ? 4 : 0);
    const k = snap ? 1 : clamp(dt * 5, 0, 1);
    cam.x += (tx - cam.x) * k; cam.z += (tz - cam.z) * k; cam.y += (ty - cam.y) * k;
    const lx = c.x + fx_ * 6 * back, lz = c.z + fz_ * 6 * back;
    cam.lx += (lx - cam.lx) * (snap ? 1 : clamp(dt * 9, 0, 1)); cam.lz += (lz - cam.lz) * (snap ? 1 : clamp(dt * 9, 0, 1)); cam.ly = 1.4;
    const sh = stable ? 0 : shake * shake * .9; shake = Math.max(0, shake - dt * 1.8);
    camera.position.set(cam.x + (R() - .5) * sh, cam.y + (R() - .5) * sh, cam.z + (R() - .5) * sh);
    look.set(cam.lx, cam.ly, cam.lz); camera.lookAt(look);
    const fov = 62 + clamp(sp / c.stats.top, 0, 1.4) * 14 + (c.boosting ? 7 : 0);
    cam.fov += (fov - cam.fov) * clamp(dt * 3, 0, 1); camera.fov = cam.fov; camera.updateProjectionMatrix();
    // l'ombre suit la voiture
    { const ox = c.x + fx_ * 28, oz = c.z + fz_ * 28; world.sun.position.set(ox + world.sunDir.x * 200, world.sunDir.y * 200, oz + world.sunDir.z * 200); world.sun.target.position.set(ox, 0, oz); }
  }

  // ---------- feux de décor ----------
  function updDecor(dt) {
    const c = me(); const cx = c ? c.x : 0, cz = c ? c.z : 0;
    for (const f of world.fires) { const d = Math.hypot(f[0] - cx, f[2] - cz); if (d > 260) continue; const rate = (d < 120 ? 1 : .4) * fr;
      if (!f[4] && R() < .9 * rate) fx.flame(f[0], f[1], f[2], f[3]); if (R() < .22 * rate) fx.smokeP(f[0], f[1] + f[3], f[2], f[3] * .9, f[4] ? .3 : .1); }
    for (const l of world.lamps) if (R() < .03 * fr) fx.add.add(l[0], l[1], l[2], 0, 0, 0, .6, 4.6, 4.6, 1, .72, .42, .2);
    for (const tb of world.tumble) { // virevoltants : quelques mètres par seconde, position entre deux points du tracé
      tb.f = ((tb.f ?? tb.i) + tb.sp * dt / 2) % n; const i = tb.f | 0, j = (i + 1) % n, k = tb.f - i, x = T.px[i] + (T.px[j] - T.px[i]) * k, z = T.pz[i] + (T.pz[j] - T.pz[i]) * k;
      tb.m.position.set(x + T.tz[i] * tb.off, .8 + Math.abs(Math.sin(t * 2.2 + tb.off)) * .6, z - T.tx[i] * tb.off); tb.m.rotation.x += dt * tb.sp / .8; }
    if (world.anime) world.anime(dt, t, cx, cz, fx, camera.position);
    const m = world.map;
    if (c && (m.ash || m.embers || m.dust || m.mist)) for (let k = 0; k < (m.mist ? 1 : 3); k++) {
      if (R() > fr) continue;
      const x = cx + (R() - .5) * 90, z = cz + (R() - .5) * 90;
      if (m.ash) fx.smoke.add(x, 14 + R() * 10, z, (R() - .5) * 2, -1.5, (R() - .5) * 2, 6, .35, .35, .75, .72, .7, .7);
      if (m.embers) fx.spark.add(x, R() * 6, z, (R() - .5) * 2, 2 + R() * 3, (R() - .5) * 2, 3, .3, .1, 1, .5, .15, 1, -.2, .2);
      if (m.dust) fx.smoke.add(x, .5, z, 3 + R() * 3, .3, (R() - .5), 4, 3, 9, .85, .72, .52, .18);
      if (m.mist) fx.smoke.add(x, 1 + R() * 2, z, (R() - .5), 0, (R() - .5), 8, 10, 22, .7, .78, .7, .06);
    }
  }

  // ---------- boucle ----------
  function step(dt) {
    fr = dt * 60;
    if (!held) t += dt;
    if (state === 'count' && !held) {
      countT -= dt; const s = Math.ceil(countT);
      if (s !== lastBeep && s >= 0) { lastBeep = s; if (s > 0) audio.beep(660); opts.onCount && opts.onCount(s); }
      if (countT <= 0) { state = 'race'; audio.go(); if (opts.music !== false) audio.music(true, opts.song || 0); opts.onCount && opts.onCount(0); }
    } else if (state === 'done') endT += dt;
    // élastique léger selon la place du joueur
    const m = me();
    for (const c of cars) {
      if (c.gone) continue;
      if (c.ai && m) { const gap = c.prog - m.prog; c.rubber = allure(c.skill) * (gap < -60 ? 1.1 - .04 * c.skill : gap > 70 ? .94 + .05 * c.skill : 1); }
      if (c.dead > 0) {
        c.dead -= dt; c.vy -= 22 * dt; c.y = Math.max(0, (c.y || 0) + c.vy * dt); c.x += c.vx * dt * .5; c.z += c.vz * dt * .5;
        if (c.dead < 1.2) c.g.visible = (t * 10 | 0) % 2 === 0;
        if (R() < .6 * fr) fx.flame(c.x, (c.y || 0) + .8, c.z, 1.2);
        if (c.dead <= 0) respawn(c);
        continue;
      }
      if (c.inv > 0) c.inv -= dt;
      if (c.ai && !c.remote) think(c, dt);
      if (!c.remote) drive(c, dt); else netInterp(c, dt);
      if (c.cd > 0) c.cd -= dt;
      if (state === 'race' && c.input.fire && !c.finished) fire(c);
      if (c.local && c.stuckT !== undefined) {}
    }
    collide(); updProj(dt); updZombies(dt); updDecor(dt);
    // places
    const order = cars.slice().sort((a, b) => (b.finished - a.finished) || (a.finished && b.finished ? a.fT - b.fT : b.prog - a.prog));
    order.forEach((c, k) => c.place = k + 1);
    // visuels
    for (const c of cars) {
      c.g.position.set(c.x, c.y || 0, c.z);
      if (c.dead > 0) { c.g.rotation.y += (c.spinV || 0) * dt; c.g.rotation.z += 3 * dt; }
      else { c.g.rotation.set(0, c.h, 0); c.m.rotation.set(c.pitch, 0, c.roll); }
      if (c.inv > 0 && c.dead <= 0) c.g.visible = (t * 12 | 0) % 2 === 0; else if (c.dead <= 0) c.g.visible = true;
      if (c.arme) c.arme.maj(dt, c.wi);
      const w = c.wheels; for (const k in w) { w[k].rotation.x = c.spin; if (k.startsWith('front')) w[k].rotation.y = -c.steer * .45; }
      c.tail.material.color.setHex(c.input.brake ? 0xff2020 : 0x550000);
    }
    fx.update(dt); updCam(dt);
    if (m) {
      const live = m.dead <= 0 && state !== 'count';
      audio.engine(Math.abs(m.vF), m.input.gas && state === 'race' ? 1 : 0, !!m.boosting);
      audio.skid(live ? clamp((Math.abs(m.vL) - 4) / 9, 0, 1) + (m.input.hand && Math.abs(m.vF) > 8 ? .4 : 0) : 0);
      audio.boost(live && !!m.boosting);
      if (m.flaming && t - m.flaming > .12) { m.flaming = 0; audio.flame(false); }
      let near = 0; for (const f of world.fires) { const d = Math.hypot(f[0] - m.x, f[2] - m.z); if (d < 60) near = Math.max(near, 1 - d / 60); } audio.ambient(near);
    }
  }
  updCam(0, true);

  return {
    cars, input, step, me, audio, get state() { return state; }, get held() { return held; }, go() { held = false; }, get time() { return t; }, finishOrder,
    netState, owned: () => cars.filter(c => !c.remote),
    netRecv(id, s) { const c = cars.find(x => x.id === id); if (!c || !c.remote) return; s.at = performance.now(); c.net = s; if (c.dead > 0 && !s.d && c.dead < 2) { c.dead = 0; c.g.visible = true; c.y = 0; } },
    netDead(id, by) { const c = cars.find(x => x.id === id), k = cars.find(x => x.id === by); if (c && c.remote && c.dead <= 0) kill(c, k, true); },
    netFin(id, ft) { const c = cars.find(x => x.id === id); if (c && c.remote) finish(c, ft); },
    netLeave(id) { const c = cars.find(x => x.id === id); if (c && !c.ai) { c.gone = true; c.g.visible = false; c.dead = 1e9; } },
    takeAI() { for (const c of cars) if (c.ai && !c.local) { c.remote = false; c.net = null; } },
    respawnMe() { const c = me(); if (c && c.dead <= 0 && state === 'race') { const q = T.near(c.x, c.z, c.ti); placeAt(c, q.i, 0); c.inv = 1.5; } },
    switchWeapon() { const c = me(); if (c && c.weapons.length > 1) { c.wi = (c.wi + 1) % c.weapons.length; return c.weapons[c.wi]; } return c && c.weapons[c.wi]; },
    toggleGear() { const c = me(); if (c) c.gear = c.gear > 0 ? -1 : 1; return c && c.gear; },
    results() {
      const left = cars.filter(c => !c.finished).sort((a, b) => b.prog - a.prog);
      return finishOrder.concat(left);
    },
    dispose() {
      if (opts.audio) audio.quiet(); else audio.stop();
      for (const p of proj) if (p.mesh) scene.remove(p.mesh);
      for (const m of mines) scene.remove(m.mesh);
      for (const s0 of slicks) scene.remove(s0.mesh); for (const b of beams) scene.remove(b.m);
    },
  };
}
