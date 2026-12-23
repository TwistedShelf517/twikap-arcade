// Block Blast en démo : trois pièces qui vont pile dans les trous ; posées toutes les trois, la grille est nette.
import { ouvre } from './enveloppe.js';
import { cube } from '../../app/src/games/cube.js';

const J = '#f8d35a', B = '#66dbfb', R = '#ef5560', H3 = [[0, 0], [1, 0], [2, 0]], C4 = [[0, 0], [1, 0], [0, 1], [1, 1]], V3 = [[0, 0], [0, 1], [0, 2]];
// « . » = vide, chiffres = couleurs de l'appli
const TABLES = [
  { l: ['........', '........', '........', '........', '66611...', '...22555', '333..444', '733..477'], t: [[H3, B], [C4, J], [H3, R]] },
  { l: ['........', '........', '........', '........', '........', '4455.112', '4666.772', '3336.722'], t: [[C4, J], [V3, R], [H3, B]] },
];
let tour = 0, total = 0;
function charge(g) {
  const T = TABLES[tour++ % TABLES.length];
  localStorage.setItem('arc_sv_bblast', JSON.stringify({ bd: T.l.map(l => [...l].map(c => c === '.' ? -1 : +c)), tray: T.t.map(([sh, col]) => ({ sh, col })), s: 0, combo: 0 })); g.reset();
}
export const lance = c => ouvre(c, {
  id: 'bblast', charge: () => import('demo:bblast'), pret: () => !!cube(J, 40, 1), geste: 'pointe', decor: 'app', bas: l => l < 460 ? 60 : 80, aideBas: 10, marge: 2,
  aide: 'Glisse les pièces pour remplir les lignes', montre: () => ({ de: [185, 508], a: [180, 472] }),
  prepare(o, g) { charge(g); }, score: g => total + g.score,
  fin: (t, g) => t.startsWith('Plus de place') ? { mot: 'Plein ! On repart', suite() { total += g.score; charge(g); } } : null,
});
