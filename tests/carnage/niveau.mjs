// niveau.mjs [joueurs] [courses] [carte] : mesure la difficulté de Carnage. Le vrai moteur (race.js), sans image ni son, avec un faux joueur humain :
// retard, visée approximative, virages mal jugés. Des joueurs neufs enchaînent les courses, gagnent de l'argent et achètent. Environ 0,3 s par course.
import { rolldown } from 'rolldown'; import fs from 'node:fs'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
const R0 = fileURLToPath(new URL('../../', import.meta.url)), C = R0 + 'app/src/games/carnage/', [, , nP = 14, nC = 20, mi = 0] = process.argv.map((v, i) => i > 1 ? +v : v);
const faux = { 'audio.js': 'const n=()=>{};export const makeAudio=()=>new Proxy({},{get:()=>n});', 'fx.js': 'export const blobTex=()=>null;', 'zombies.js': 'export const creeFoule=(s,nb)=>({L:Array.from({length:nb},()=>({g:{visible:true,position:{y:0,set(){}},rotation:{y:0}}})),maj(){}});', 'armes3d.js': 'export const monteArmes=()=>null;export const projectile=()=>null;', 'calme.js': 'export const calme=()=>true;', 'i18n.js': 'export const t=x=>x;', 'noel.js': 'export const NOEL=false;' };
const w = fs.readFileSync(C + 'world.js', 'utf8'), bout = (a, b) => { const i = w.indexOf(a), j = w.indexOf(b, i + a.length); if (i < 0 || j < 0) throw Error('repère absent dans world.js : ' + a); return w.slice(i, j); }; // le vrai tracé et la vraie grille
const entree = `import * as THREE from 'three';import {createRace} from '${C}race.js';import * as D from '${C}data.js';import * as N from '${C}niveau.js';const piste=map=>{const W=map.w;${bout('  // ---------- tracé', '  // ----------')};T.mur=()=>.9;${bout('  // ---------- grille de départ', '  if (NOEL)')};return{T,grid7}};export{THREE,createRace,D,N,piste};`;
const b = await rolldown({ input: 'v:e', platform: 'neutral', logLevel: 'silent', resolve: { mainFields: ['module', 'main'] }, plugins: [{ name: 'v', resolveId(id, de) { if (id === 'v:e') return id; if (id === 'three') return fs.realpathSync(R0 + 'node_modules/three/build/three.module.js'); const f = id.split('/').pop(); return faux[f] && de !== 'v:e' ? 'v:' + f : null; }, load: id => id === 'v:e' ? entree : id.startsWith('v:') ? faux[id.slice(2)] : null }] });
const f = os.tmpdir() + '/carnage-moteur.mjs'; await b.write({ file: f, format: 'esm' }); await b.close();
const nul = () => {}, x2 = new Proxy({}, { get: (o, k) => k in o ? o[k] : /Gradient$/.test(String(k)) ? () => ({ addColorStop: nul }) : nul, set: (o, k, v) => (o[k] = v, true) }), rien = new Proxy(nul, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : rien, apply: () => rien });
globalThis.document = { createElement: () => ({ getContext: () => x2 }) };
const { THREE, createRace, D, N, piste } = await import(f), borne = (v, a, c) => v < a ? a : v > c ? c : v, M = Math, moy = L => L.reduce((a, c) => a + c, 0) / L.length, gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += M.random(); return (u - 3) / .7071; };
const map = D.MAPS[mi], { T, grid7 } = piste(map), monde = { T, grid7, map, zSpots: Array.from({ length: map.zombies }, (_, k) => (k * 137) % T.n), fires: [], lamps: [], tumble: [], sun: new THREE.DirectionalLight(), sunDir: new THREE.Vector3(0, 1, 0) };
const auto = new THREE.Group(); auto.add(new THREE.Mesh(new THREE.BoxGeometry(1.15, .8, 2.55), new THREE.MeshBasicMaterial()));
// retard (s), erreur de visée (m), vitesse du doigt, confiance en virage (moyenne, écart), freine, tire, boost, change d'arme (probabilités)
const JOUEURS = { débutant: [.22, 2, 5, 1.12, .2, .5, .45, .25, .02], moyen: [.18, 1.3, 7, 1.02, .13, .8, .65, .5, .06], bon: [.13, .7, 10, 1, .07, .95, .85, .85, .12] };
function pilote(race, [ret, lat, doigt, vm, ve, pf, pt, pb, ps]) {
  const n = T.n, mem = []; let err = 0, conf = vm, fr = true, seg = -1, vb = false, st = 0, vt = false, tt = 0, co = 0, rec = 0;
  return (c, dt, t) => {
    const I = race.input; mem.push([t, c.x, c.z, c.h, c.vF, c.ti]); while (mem.length > 1 && mem[1][0] <= t - ret) mem.shift(); const [, x, z, h, v, ti] = mem[0], va = M.abs(v); err += -err / 1.1 * dt + lat * M.sqrt(1.82 * dt) * gauss();
    let km = 0, ks = 0; for (let k = 3; k < 3 + borne(va, 12, 60) / 2; k++) { const q = T.curv[(ti + k) % n]; ks += q; km = M.max(km, M.abs(q)); }
    const s = km > .012 ? 1 : 0; if (s !== seg) { seg = s; if (s) { conf = vm + ve * gauss(); fr = M.random() < pf; } vb = !s && M.random() < pb; }
    const ta = (ti + borne(M.round((6 + va * .5) / 2), 4, 30)) % n, off = borne(err - M.sign(ks) * T.W * .12, 1.6 - T.W / 2, T.W / 2 - 1.6), dx = T.px[ta] + T.tz[ta] * off - x, dz = T.pz[ta] - T.tx[ta] * off - z, a = M.sin(h), g = M.cos(h); let but = borne(M.atan2(a * dz - g * dx, a * dx + g * dz) * 2.2, -1, 1);
    const vx = km > .002 ? M.sqrt(20 * c.stats.grip / km) * conf : 999; I.gas = v < vx * (fr ? 1 : 1.25) ? 1 : 0; I.brake = fr && v > vx * 1.12 ? 1 : 0; I.boost = vb && km < .008 && c.boost > .15 ? 1 : 0;
    co = race.state === 'race' && M.abs(c.vF) < 2.2 ? co + dt : M.max(0, co - dt); if (co > 1.5) { rec = 1; co = 0; } if (rec > 0) { rec -= dt; c.gear = -1; I.gas = 1; I.brake = 0; but = -but; } else c.gear = 1; st += borne(but - st, -doigt * dt, doigt * dt); I.steer = st;
    if ((tt -= dt) <= 0) { tt = .5; vt = M.random() < pt && race.cars.some(o => { if (o === c || o.dead > 0 || o.finished) return false; const p = o.x - x, q = o.z - z, d = M.hypot(p, q); return d < 50 && (p * a + q * g) / d > .96; }); if (M.random() < ps && c.weapons.length > 1) c.wi = (c.wi + 1) % c.weapons.length; } I.fire = vt ? 1 : 0;
  };
}
function course(s, prof) {
  const place = M.floor(M.random() * 3) + 4, G = Array.from({ length: 7 }, (_, k) => k === place ? { id: 'me', name: 'Moi', local: true, stats: D.carStats(s.car, s.cars[s.car]), weapons: s.wpn.map(id => ({ id, lvl: s.weapons[id] })) } : N.adversaire(k, 'a', s.skill)); let zk = 0, t = 0;
  const race = createRace({ scene: { add: nul, remove: nul }, camera: new THREE.PerspectiveCamera(), world: monde, models: new Proxy({}, { get: () => auto }), fx: rien, roster: G, opts: { sound: false, onZombie: () => zk++ } }), me = race.me(), p = pilote(race, prof);
  while (race.state !== 'done' && t < 260) { if (me.dead <= 0) p(me, 1 / 60, t); race.step(1 / 60); t += 1 / 60; } return { place: race.results().indexOf(me) + 1, kills: me.kills, morts: me.deaths, zk };
}
function achete(s) { for (;;) { const u = s.cars[s.car], pay = (p, g) => s.money >= p && (s.money -= p, g(), true), prix = Object.fromEntries(D.UPG.map(q => [q.id, q.cost])), k = ['engine', 'armor', 'turbo', 'brakes'].sort((a, c) => u[a] - u[c])[0], c = D.CARS.find(q => q.id === s.car), m = D.CARS.find(q => !s.cars[q.id] && q.top > c.top + 1);
  if (u.engine && u.armor && u.turbo && !s.weapons.rocket) { if (!pay(1800, () => { s.weapons.rocket = 1; s.wpn = ['mg', 'rocket']; })) return; } else if (s.weapons.rocket && m && s.races > 5) { if (!pay(m.price, () => { s.cars[m.id] = { engine: 0, turbo: 0, brakes: 0, armor: 0 }; s.car = m.id; })) return; } else if (u[k] > 4 || !pay(prix[k][u[k]], () => u[k]++)) return; } }
globalThis.localStorage = { getItem: () => null, setItem: nul };
console.log(map.name + ', ' + nP + ' joueurs neufs par profil. Victoires / podiums / place moyenne :');
for (const [nom, prof] of Object.entries(JOUEURS)) {
  const L = Array.from({ length: nC }, () => []), un = [];
  for (let g = 0; g < nP; g++) { const s = D.loadSave(); s.cars = { sedan: { engine: 0, turbo: 0, brakes: 0, armor: 0 } }; let p1 = 0; for (let k = 0; k < nC; k++) { const o = course(s, prof); L[k].push(o.place); if (o.place === 1 && !p1) p1 = k + 1; s.money += M.round((D.REWARD[o.place - 1] + o.kills * D.KILL_BONUS + o.zk * 25) * map.mult); s.races++; s.skill = N.suite(s.skill, o.place); achete(s); } un.push(p1 || 99); }
  const dit = (a, c) => { const P = L.slice(a, c).flat(), q = j => M.round(P.filter(v => v <= j).length / P.length * 100); return `${q(1)} % / ${q(3)} % / ${moy(P).toFixed(1)}`; }; un.sort((a, c) => a - c); let o = nom.padEnd(9) + ' 1re course ' + dit(0, 1); for (let a = 0; a < nC; a += 5) o += ` | ${a + 1} à ${a + 5} : ${dit(a, a + 5)}`; console.log(o + ' | 1re victoire (médiane) : course ' + un[un.length >> 1]);
}
