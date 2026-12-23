// Snake en démo : il part tout seul, la première pomme est droit devant, et il tourne tout seul au bord d'un mur.
import { ouvre } from './enveloppe.js';
import { IM } from '../../app/src/games/snake2d.js';
import { pelouse } from '../../app/src/games/corps.js';

const POMMES = [[13, 10], [13, 5], [6, 5], [6, 13], [14, 13]];
const sur = (s, x, y, N) => x >= 0 && y >= 0 && x < N && y < N && !s.slice(0, -1).some(e => e.x === x && e.y === y);
window.__esquive = (s, d, f, N) => {
  const h = s[0]; if (sur(s, h.x + d.x, h.y + d.y, N)) return d;
  const place = (x, y) => { const vu = new Set(), q = [[x, y]]; while (q.length && vu.size < 60) { const [a, b] = q.pop(), k = a + ',' + b; if (vu.has(k) || !sur(s, a, b, N)) continue; vu.add(k); q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } return vu.size; };
  return [{ x: d.y, y: d.x }, { x: -d.y, y: -d.x }].filter(v => sur(s, h.x + v.x, h.y + v.y, N))
    .sort((a, b) => place(h.x + b.x, h.y + b.y) - place(h.x + a.x, h.y + a.y) || (b.x - a.x) * (f.x - h.x) + (b.y - a.y) * (f.y - h.y))[0] || d;
};
export const lance = c => ouvre(c, {
  id: 'snake', charge: () => import('demo:snake'), pret: () => IM.ok, geste: 'balaie', cadre: '#1f5a2a', bas: 74, aideBas: 14,
  aide: 'Glisse le doigt pour diriger le serpent', montre: () => ({ de: [250, 330], a: [250, 215] }),
  decor(x, l, h) { if (!IM.ok) return; const S = Math.max(20, l / 19), k = Math.min(2, devicePixelRatio || 1); x.drawImage(pelouse(k, l, h, S, IM, 9, { deco: ['d_touffe', 'd_fb', 'd_fl'], nb: .16, ech: S / 20 }), 0, 0, l, h); x.fillStyle = 'rgba(8,40,20,.42)'; x.fillRect(0, 0, l, h); },
  prepare(o, g) {
    g.hz = sc => { const p = POMMES[sc / 10]; let n = 0; return () => { n++; return p && n < 3 ? (p[n - 1] + .5) / 20 : .12 + Math.random() * .76; }; };
    IM.fin(1); g.reset();
  },
  depart(g) { g.input('a'); },
  fin: (t, g) => t.startsWith('Perdu') ? { mot: 'Oups, on repart !', suite() { g.reset(); g.input('a'); } } : null,
});
