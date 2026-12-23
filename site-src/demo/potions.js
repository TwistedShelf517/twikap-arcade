// Fioles en démo : on commence avec deux couleurs seulement, puis les niveaux de l'appli s'enchaînent.
import { ouvre } from './enveloppe.js';
import { IM } from '../../app/src/games/fioles2d.js';

let niveaux = 0, pleines = 0;
const V = () => window.__vue, haut = t => t[t.length - 1];
// un versement utile à montrer : deux fioles de même couleur en haut, sinon vers une fiole vide
function paire() {
  const { b, complete } = V(); let r = null;
  for (let i = 0; i < b.length; i++) for (let j = 0; j < b.length; j++) { if (i === j || !b[i].length || complete(i) || b[j].length > 3) continue; if (b[j].length && haut(b[i]) === haut(b[j])) return [i, j]; if (!b[j].length && !r) r = [i, j]; }
  return r;
}
const centre = i => { const q = V().pos[i]; return [q.x + q.w * .6, q.y + q.h * .55]; };
export const lance = c => { localStorage.setItem('arc_potlvl', '-1'); return ouvre(c, {
  id: 'potions', charge: () => import('demo:potions'), pret: () => IM.ok, geste: 'pointe', decor: 'app', bouton: ['undo', 'Annuler'], bas: l => Math.max(72, Math.min(118, l * .17)), aideBas: 12, marge: 0,
  aide: 'Verse : une seule couleur par fiole', montre() { if (V().state !== 'play') return null; const p = paire(); return p && { de: centre(p[0]), a: centre(p[1]) }; },
  prepare(o, g) { g.reset(); },
  chaque() { const v = V(); if (v.state === 'play' || v.state === 'win') pleines = v.b.filter((t, i) => v.complete(i)).length; },
  score: () => niveaux + pleines,
  fin(t, g) { return t.includes('réussi') ? { mot: 'Bravo !', bien: true, suite() { niveaux += pleines; pleines = 0; g.onBtn('next'); } } : null; },
}); };
