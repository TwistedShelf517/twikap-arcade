// Puissance 4 en démo : contre un ordi très facile, revanche automatique.
import { ouvre } from './enveloppe.js';
import { IM } from '../../app/src/games/p42d.js';

let gagne = 0;
export const lance = c => ouvre(c, {
  id: 'p4', charge: () => import('demo:p4'), pret: () => IM.ok, geste: 'pointe', decor: 'app', attente: 400, bas: l => l < 460 ? 58 : 80, aideBas: 12, marge: 4,
  aide: 'Aligne 4 jetons rouges avant l’ordi', montre: () => ({ de: [180, 300] }),
  prepare(o, g) { g.onBtn('ai0'); }, score: () => gagne,
  fin(t, g) {
    const bien = t.startsWith('Tu as gagné'), fini = bien || t.startsWith('L’ordi') || t.startsWith('Match nul'); if (!fini) return null;
    if (bien) gagne++; return { mot: bien ? 'Gagné !' : t.startsWith('Match') ? 'Égalité, revanche !' : 'Raté, revanche !', bien, suite() { g.onBtn('ai0'); } };
  },
});
