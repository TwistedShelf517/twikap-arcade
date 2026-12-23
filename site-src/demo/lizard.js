// Lézard en démo : un petit jardin et une ou deux mouches pour commencer, puis de plus en plus.
import { ouvre } from './enveloppe.js';
import { IM } from '../../app/src/games/lizard2d.js';
import * as ART from '../../app/src/games/art2d.js';

let avant = 0, mouches = 0;
const V = () => window.__vue;
// prochain but (mouche, puis terrier) et premier pas du plus court chemin
function chemin() {
  const { body, flies, eaten, exit, wall, W, H } = V(); if (!body.length) return null;
  const buts = eaten.every(Boolean) ? [exit] : flies.filter((f, i) => !eaten[i]), dep = body[0] + '', q = [body[0]], de = new Map([[dep, null]]);
  while (q.length) {
    const p = q.shift(); if (buts.some(b => b[0] === p[0] && b[1] === p[1])) { const L = [p]; let k = p; while ((k = de.get(k + ''))) L.unshift(k); return L; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [p[0] + a, p[1] + b], k = n + ''; if (n[0] < 0 || n[1] < 0 || n[0] >= W || n[1] >= H || de.has(k) || wall.has(k) || body.some(e => e + '' === k) || (k === exit + '' && !eaten.every(Boolean))) continue; de.set(k, p); q.push(n); }
  }
  return null;
}
window.__chemin = chemin;
let bloque = 0;
const coince = () => { const { body: b, wall, W, H, exit, eaten } = V(); return b.length > 1 && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => { const x = b[0][0] + i, y = b[0][1] + j; return x >= 0 && y >= 0 && x < W && y < H && !wall.has(x + ',' + y) && !b.slice(0, -1).some(e => e[0] === x && e[1] === y) && (eaten.every(Boolean) || x !== exit[0] || y !== exit[1]); }); };
const pt = p => { const { S, ox, oy } = V(); return [ox + (p[0] + .5) * S, oy + (p[1] + .5) * S]; };
export const lance = c => { localStorage.setItem('arc_lizlvl', '-3'); return ouvre(c, {
  id: 'lizard', charge: () => import('demo:lizard'), pret: () => IM.ok, geste: 'pointe', bouton: ['undo', 'Annuler'], bas: l => Math.max(72, Math.min(118, l * .17)), aideBas: 12, marge: 2,
  aide: 'Mange les mouches, puis file au terrier', montre() { if (V().state !== 'play') return null; const l = chemin(); return l && l.length > 1 ? { de: pt(l[0]), a: pt(l[Math.min(l.length - 1, 3)]) } : null; },
  decor(x, l, h) { ART.grass(x, 0, 0, l, h, { dark: true, cell: Math.max(30, l / 11) }); const v = x.createRadialGradient(l / 2, h * .45, l * .3, l / 2, h * .5, h * .72); v.addColorStop(0, 'rgba(180,230,90,.14)'); v.addColorStop(1, 'rgba(6,24,8,.6)'); x.fillStyle = v; x.fillRect(0, 0, l, h); },
  prepare(o, g) { g.reset(); },
  chaque(g, dt) {
    mouches = V().eaten.filter(Boolean).length;
    if (V().state === 'play' && coince()) { if ((bloque += dt) > 1200) { bloque = 0; g.input('new'); } } else bloque = 0; // enroulé sur lui-même : le jardin recommence
  }, score: () => avant + mouches,
  fin(t, g) { return t.includes('réussi') ? { mot: 'Miam, bravo !', bien: true, suite() { avant += mouches; mouches = 0; g.onBtn('next'); } } : null; },
}); };
