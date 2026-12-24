import { t as _T_ } from '../../i18n.js';
import { NOEL } from '../noel.js';
// CARNAGE — données : voitures, armes, améliorations, cartes
export const CARS = [
  { id: 'sedan', name: _T_('Berline'), model: 'sedan', price: 0, top: 31, acc: 12, grip: 1.0, hp: 100, mass: 1.0 },
  { id: 'hatch', name: _T_('Hot Hatch'), model: 'hatchback-sports', price: 1500, top: 33, acc: 13.5, grip: 1.06, hp: 90, mass: .9 },
  { id: 'suv', name: 'Tout-terrain', model: 'suv', price: 2500, top: 30, acc: 11.5, grip: .96, hp: 150, mass: 1.3 },
  { id: 'police', name: _T_('Interceptor'), model: 'police', price: 4000, top: 34, acc: 13.5, grip: 1.06, hp: 120, mass: 1.1 },
  { id: 'truck', name: _T_('Bélier'), model: 'truck', price: 5000, top: 28.5, acc: 10.5, grip: .92, hp: 230, mass: 1.7 },
  { id: 'gt', name: _T_('Bolide GT'), model: 'race', price: 8000, top: 37, acc: 15, grip: 1.15, hp: 95, mass: .9 },
  { id: 'proto', name: 'Prototype X', model: 'race-future', price: 14000, top: 39.5, acc: 16, grip: 1.2, hp: 115, mass: .95 },
  { id: 'taxi', name: _T_('Taxi fou'), model: 'taxi', price: 2000, top: 32.5, acc: 13, grip: 1.03, hp: 105, mass: 1.0 },
  { id: 'amb', name: _T_('Ambulance'), model: 'ambulance', price: 3500, top: 30.5, acc: 11.5, grip: .97, hp: 170, mass: 1.35, regen: 2.5 },
  { id: 'coupe', name: _T_('Coupé Sport'), model: 'sedan-sports', price: 10000, top: 38, acc: 15.5, grip: 1.17, hp: 100, mass: .92 },
  { id: 'broyeur', name: _T_('Broyeur'), model: 'garbage-truck', price: 11000, top: 29.5, acc: 11.5, grip: .93, hp: 300, mass: 2.1 },
];
CARS.sort((a, b) => a.price - b.price);
export const AI_MODELS = ['sedan-sports', 'taxi', 'van', 'suv-luxury', 'police', 'hatchback-sports', 'race', 'truck', 'ambulance', 'delivery'];
export const AI_NAMES = [_T_('Rouille'), _T_('Crâne'), _T_('Vipère'), _T_('Mad Dog'), _T_('Cendre'), _T_('Ferraille'), _T_('Zombie'), _T_('Kraken'), _T_('Nitro'), _T_('Brutus'), _T_('Scorpion'), _T_('Fantôme')];

// Améliorations par voiture (niveaux 0 → 5)
export const UPG = [
  { id: 'engine', name: _T_('Moteur'), desc: _T_('Vitesse max et accélération'), cost: [400, 900, 1700, 2800, 4500] },
  { id: 'turbo', name: _T_('Turbo'), desc: _T_('Puissance et réserve du boost'), cost: [350, 800, 1500, 2600, 4000] },
  { id: 'brakes', name: _T_('Freins'), desc: _T_('Freinage et adhérence'), cost: [300, 650, 1200, 2000, 3200] },
  { id: 'armor', name: _T_('Blindage'), desc: _T_('Points de vie'), cost: [350, 750, 1400, 2400, 3800] },
];

// Armes : achat une fois, puis niveaux 1 → 3
export const WEAPONS = [
  { id: 'mg', name: _T_('Mitrailleuse'), price: 0, icon: '⁘', dmg: 2.4, cd: .09, desc: _T_('Tir rapide en continu') },
  { id: 'shotgun', name: _T_('Fusil à pompe'), price: 1400, icon: '✸', dmg: 5, cd: .9, desc: _T_('Gerbe de plombs à courte portée') },
  { id: 'rocket', name: _T_('Roquettes'), price: 1800, icon: '➤', dmg: 34, cd: 1.3, desc: _T_('Explose à l’impact') },
  { id: 'mine', name: _T_('Mines'), price: 1100, icon: '◉', dmg: 42, cd: 2.2, desc: _T_('Posées derrière toi') },
  { id: 'flame', name: 'Lance-flammes', price: 2800, icon: '♨', dmg: 34, cd: .05, desc: _T_('Brûle tout devant toi') },
  { id: 'homing', name: _T_('Missile guidé'), price: 4200, icon: '⌖', dmg: 46, cd: 3.2, desc: _T_('Suit la voiture devant toi') },
  { id: 'oil', name: _T_('Flaque d’huile'), price: 1600, icon: '◍', dmg: 0, cd: 2.6, desc: _T_('Fait déraper ceux qui roulent dessus') },
  { id: 'laser', name: _T_('Rayon laser'), price: 5200, icon: '⚡', dmg: 30, cd: .95, desc: _T_('Touche instantanément la voiture visée') },
];
export const wUpCost = (w, lvl) => Math.round((w.price || 900) * (lvl === 1 ? .7 : 1.3));

export const REWARD = [700, 520, 400, 300, 220, 150, 100];
export const KILL_BONUS = 80;
export const LAPS = 3;

// Cartes : points du tracé (x, z), largeur, ambiance
export const MAPS = [
  {
    id: 'ruines', name: _T_('Ville en ruines'), desc: _T_('Avenues effondrées sous un ciel de poussière'), mult: 1,
    pts: [[0, 0], [120, -10], [210, 30], [240, 120], [180, 190], [90, 170], [40, 230], [-60, 240], [-150, 190], [-170, 90], [-110, 40]],
    w: 17, sky: ['#5f86b8', '#ffb673'], fog: '#e3a878', fogD: .0036, sun: '#ffcf9e', sunI: 2.5, hemi: ['#b5ccff', '#7a5238'], ground: '#7b6248',
    style: 'city', fires: 12, ruin: .6, towers: 18, zombies: 6, ash: true,
  },
  {
    id: 'fantome', name: _T_('Ville fantôme'), desc: _T_('Désert brûlant et maisons abandonnées'), mult: 1.15,
    pts: [[0, 0], [150, 0], [230, -60], [300, 10], [270, 120], [160, 140], [110, 230], [0, 250], [-90, 170], [-40, 90], [-110, 40], [-80, -30]],
    w: 18, sky: ['#4a90d9', '#f8e6c0'], fog: '#ecd5aa', fogD: .0026, sun: '#fff0cf', sunI: 2.6, hemi: ['#cfe6ff', '#b88d5a'], ground: '#d2a86c', route: '#efe2cb', bord: '#c79c62', pierre: '#b0683f', sol: { flaques: 0, voile: '205,166,106', force: .5 },
    style: 'town', fires: 4, ruin: .5, towers: 0, zombies: 4, dust: true,
  },
  {
    id: 'flammes', name: _T_('Centre en flammes'), desc: _T_('Le centre-ville brûle, attention aux tours'), mult: 1.3,
    pts: [[0, 0], [100, 0], [140, 60], [100, 120], [150, 180], [250, 170], [260, 260], [140, 300], [20, 260], [-40, 180], [-120, 150], [-130, 60], [-60, 40]],
    w: 16, sky: ['#2c121f', '#ff7a35'], fog: '#8a3318', fogD: .0048, sun: '#ff9d63', sunI: 1.8, hemi: ['#ffa37c', '#54261a'], ground: '#3b2a24', sol: { flaques: 4, voile: '20,15,14', force: .55 },
    style: 'city', fires: 30, ruin: .8, towers: 30, zombies: 3, embers: true,
  },
  {
    id: 'banlieue', name: _T_('Banlieue zombie'), desc: _T_('Pavillons envahis, les zombies traversent'), mult: 1.45,
    pts: [[0, 0], [90, -40], [190, -20], [230, 70], [170, 120], [220, 200], [130, 260], [30, 210], [-30, 270], [-130, 230], [-120, 130], [-170, 60], [-90, -20]],
    w: 16, sky: ['#1b1250', '#86b05c'], fog: '#4f7058', fogD: .0052, sun: '#dff5cc', sunI: 1.25, hemi: ['#93b9b6', '#323f2b'], ground: '#465833', bord: '#414c2c', lune: true, sol: { flaques: 5, voile: '66,78,44', force: .3 },
    style: 'suburb', fires: 8, ruin: .45, towers: 0, zombies: 26, mist: true,
  },
  {
    id: 'usine', name: _T_('Zone industrielle'), desc: _T_('Course de nuit entre containers et hangars'), mult: 1.6,
    pts: [[0, 0], [140, 0], [180, 70], [120, 110], [170, 170], [260, 150], [300, 240], [200, 300], [80, 260], [10, 300], [-90, 250], [-60, 160], [-140, 110], [-110, 30]],
    w: 15, sky: ['#0b2a56', '#54504e'], fog: '#1a2f3a', fogD: .0052, sun: '#a9ccff', sunI: 1.0, hemi: ['#86a6cf', '#2a2622'], ground: '#33383b', bord: '#2f3436', sol: { flaques: 13, voile: '18,28,34', force: .3 },
    style: 'industry', fires: 10, ruin: .5, towers: 10, zombies: 4, night: true,
  },
];

// Noël : les cinq mêmes circuits sous la neige ; seules les couleurs changent
if (NOEL) for (const [id, o] of Object.entries({
  ruines: { sky: ['#4d8ddb', '#ffd9c6'], fog: '#dde6f2', sun: '#ffe0bf', hemi: ['#d3e3ff', '#93a4bd'], ground: '#e6eef7', bord: '#dde7f2', pierre: '#aab6c6', route: '#e4ebf4', sol: { flaques: 2, voile: '236,243,251', force: .7 }, ash: false },
  fantome: { sky: ['#3f8fe0', '#eaf4ff'], fog: '#e2edf8', sun: '#fff4dc', hemi: ['#d9e9ff', '#a3b4cc'], ground: '#eaf1f9', bord: '#e0eaf5', route: '#dbe5f0', pierre: '#b88a70', sol: { flaques: 0, voile: '238,245,252', force: .7 }, dust: false },
  flammes: { sky: ['#1a1840', '#e8764a'], fog: '#7d5a72', sun: '#ffb487', hemi: ['#ffc4a6', '#6d7799'], ground: '#c3cde2', bord: '#b7c3da', sol: { flaques: 3, voile: '214,224,242', force: .55 } },
  banlieue: { sky: ['#0c1648', '#6b93c9'], fog: '#6d8bb5', sun: '#dfeaff', sunI: 1.5, hemi: ['#a9c3ee', '#55678c'], ground: '#c4d3ea', bord: '#b9cae3', sol: { flaques: 3, voile: '214,226,244', force: .5 } },
  usine: { sky: ['#0a1f52', '#4f7099'], fog: '#33506f', sun: '#bcd6ff', sunI: 1.25, hemi: ['#9dbbe6', '#4a5a75'], ground: '#aebfd6', bord: '#a3b5ce', sol: { flaques: 6, voile: '196,212,234', force: .5 } },
})) Object.assign(MAPS.find(m => m.id === id), o);

// Sauvegarde locale
const KEY = 'arc_c3d';
export function loadSave() {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  s = s || {};
  return Object.assign({ money: 600, car: 'sedan', cars: { sedan: { engine: 0, turbo: 0, brakes: 0, armor: 0 } }, weapons: { mg: 1 }, wpn: ['mg'], skill: .35, races: 0, wins: 0, best: {} }, s);
}
export function writeSave(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

// Statistiques finales d'une voiture avec ses améliorations
export function carStats(id, up) {
  const c = CARS.find(x => x.id === id) || CARS[0], u = up || {};
  const e = u.engine || 0, t = u.turbo || 0, b = u.brakes || 0, a = u.armor || 0;
  return {
    id: c.id, model: c.model, name: c.name, mass: c.mass, regen: c.regen || 0,
    top: c.top * (1 + e * .035), acc: c.acc * (1 + e * .06), grip: c.grip * (1 + b * .035),
    brake: 34 * (1 + b * .15), hp: Math.round(c.hp * (1 + a * .13)),
    boostF: 9 * (1 + t * .08), boostCap: 2.6 * (1 + t * .12),
  };
}
