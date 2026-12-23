// Blocs en démo : des lignes presque pleines, les deux premières pièces tombent pile dans les trous.
import { ouvre } from './enveloppe.js';
import { cube } from '../../app/src/games/cube.js';
import * as ART from '../../app/src/games/art2d.js';

// du haut vers le bas, « . » = vide ; la suite de pièces est faite pour ces trous
const PILE = ['TTT....JJJ', 'ZZTL..JSSS', 'ZZLL..JJSS', '....LLOOII', 'SSS....JJJ', 'OOTT..ZZLL', 'OOTI..ZZLL', '..SSTTTOOI', '..SSLLTOOI'], SUITE = 'IOIIOOTLJOTIOLJSTZIO';
function charge(g) {
  const bd = Array.from({ length: 20 }, (_, y) => { const l = PILE[y - (20 - PILE.length)]; return Array.from({ length: 10 }, (_, x) => l && l[x] !== '.' ? l[x] : 0); });
  localStorage.setItem('arc_sv_blocs', JSON.stringify({ bd, s: 0, l: 0, lv: 7, np: 0 })); g.reset();
}
let total = 0;
export const lance = c => ouvre(c, {
  id: 'blocs', charge: () => import('demo:blocs'), pret: () => !!cube('#4dd6e8', 20, 1, true) || !!cube('#4dd6e8', 20, 1), geste: 'blocs', cadre: '#33477a',
  haut: (l, h) => Math.max(54, Math.min(100, h * .08)), bas: (l, h) => l < 460 ? 64 : 84, aideBas: 10,
  aide: 'Glisse pour bouger, touche pour tourner', montre: () => ({ de: [70, 215], a: [135, 215] }),
  decor(x, l, h) { ART.slate(x, 0, 0, l, h, { tint: '#1b2647' }); const v = x.createRadialGradient(l / 2, h * .45, l * .25, l / 2, h * .5, h * .7); v.addColorStop(0, 'rgba(100,140,255,.20)'); v.addColorStop(1, 'rgba(4,6,20,.55)'); x.fillStyle = v; x.fillRect(0, 0, l, h); },
  prepare(o, g) { g.hz = { sac: i => SUITE[i % SUITE.length] }; charge(g); },
  depart(g) { g.input('a'); }, score: g => total + g.score,
  fin: (t, g) => t.startsWith('Perdu') ? { mot: 'Plein ! On repart', suite() { total += g.score; charge(g); g.input('a'); } } : null,
});
