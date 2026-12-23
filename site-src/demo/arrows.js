// Flèches en démo : une petite grille pour commencer, puis les niveaux de l'appli s'enchaînent.
import { ouvre } from './enveloppe.js';

let avant = 0, parties = 0;
const V = () => window.__vue;
const libre = () => { const { arrows, occ, W, H, DIRS } = V(); return arrows.findIndex((a, i) => { if (a.gone) return false; const [dx, dy] = DIRS[a.dir]; let [x, y] = a.cells[a.cells.length - 1]; for (x += dx, y += dy; x >= 0 && y >= 0 && x < W && y < H; x += dx, y += dy) if (occ[y][x] >= 0 && occ[y][x] !== i) return false; return true; }); };
window.__libre = libre;
export const lance = c => { localStorage.setItem('arc_arrlvl', '-3'); return ouvre(c, {
  id: 'arrows', charge: () => import('demo:arrows'), geste: 'pointe', decor: 'app', bas: l => l < 460 ? 62 : 80, aideBas: 12, marge: 2,
  aide: 'Touche une flèche qui a la voie libre', montre() { const v = V(), i = v.state === 'play' ? libre() : -1; if (i < 0) return null; const c = v.arrows[i].cells, p = c[c.length - 1]; return { de: [v.ox + (p[0] + .5) * v.S, v.oy + (p[1] + .6) * v.S] }; },
  prepare(o, g) { g.reset(); },
  chaque() { parties = V().arrows.filter(a => a.gone).length; }, score: () => avant + parties,
  fin(t, g) { const bien = t.includes('réussi'); return bien ? { mot: 'Bravo !', bien, suite() { avant += parties; parties = 0; g.onBtn('next'); } } : t.startsWith('Plus de cœurs') ? { mot: 'Raté, on recommence', suite() { g.onBtn('retry'); } } : null; },
}); };
