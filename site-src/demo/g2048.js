// 2048 en démo : mode Objectif 128, grille déjà prête pour qu'un seul lâcher lance une grande cascade.
import { ouvre } from './enveloppe.js';
import { cube } from '../../app/src/games/cube.js';
import * as ART from '../../app/src/games/art2d.js';

// colonnes, du haut vers le bas ; posées sur le fond de la grille (7 lignes)
const GRILLES = [
  { col: [[16, 8], [64, 32], [2, 4, 8, 16, 32], [8, 4], [4, 16, 2]], c: 2, n: 4 },
  { col: [[8, 2], [4, 32, 16], [4, 8, 16, 32], [64, 8], [2, 16]], c: 4, n: 8 },
  { col: [[32, 64], [2, 8, 16], [8, 16, 32, 64], [4, 2], [16, 4, 8]], c: 8, n: 2 },
];
let tour = 0;
function charge(g) {
  const G = GRILLES[tour++ % GRILLES.length], g7 = Array.from({ length: 7 }, () => Array(5).fill(0));
  G.col.forEach((c, x) => c.forEach((v, i) => { g7[7 - c.length + i][x] = v; }));
  localStorage.setItem('arc_sv_g2048goal', JSON.stringify({ v: 2, g: g7, s: 0, c: G.c, n: G.n, minV: 2, nextMile: 128, u: 3, gl: 0, nt: 0 }));
  g.start('cont-goal');
}
let total = 0;
export const lance = c => ouvre(c, {
  id: 'g2048', charge: () => import('demo:g2048'), pret: () => !!cube('#f4b26b', 54, 1), geste: 'vise', cadre: '#39435a', espace: 'a', attente: 900,
  haut: (l, h) => Math.max(58, Math.min(110, h * .085)), bas: (l, h) => l < 460 ? 66 : 84, aideBas: 12,
  aide: 'Touche une colonne pour lâcher la tuile', montre: () => ({ de: [2 * 60 + 34, 300] }),
  decor(x, l, h) { ART.slate(x, 0, 0, l, h, { tint: '#232c44' }); const v = x.createRadialGradient(l / 2, h * .4, l * .2, l / 2, h * .5, h * .7); v.addColorStop(0, 'rgba(120,150,255,.16)'); v.addColorStop(1, 'rgba(5,8,20,.55)'); x.fillStyle = v; x.fillRect(0, 0, l, h); },
  prepare(o, g) { charge(g); },
  score: g => total + g.score,
  fin(t, g) { const bien = t.includes('atteint'); return bien || t.startsWith('Plus de place') ? { mot: bien ? '128, bravo !' : 'Plein ! On repart', bien, suite() { total += g.score; charge(g); } } : null; },
});
