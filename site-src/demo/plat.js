// Aventure en démo : le vrai niveau 4 (sol presque sans trou, briques et pièces dès le départ, puis le château de Lumi), cinq vies, touches sous les pouces ; toucher le décor fait sauter aussi.
import { ouvre } from './enveloppe.js';
import { IM } from '../../app/src/games/plat2d.js';

export const lance = c => { localStorage.setItem('arc_platlvl', '4'); return ouvre(c, {
  id: 'plat', charge: () => import('demo:plat'), pret: () => IM.ok, plein: true, geste: 'saute', vitesse: .9,
  decor(x, l, h) { x.fillStyle = '#7dd3fc'; x.fillRect(0, 0, l, h / 2); x.fillStyle = '#6b3f12'; x.fillRect(0, h / 2, l, h / 2); }, // si l'écran est plus haut que la vue : ciel et terre
  aide: 'Avance vers la droite et saute', montre: () => ({ sur: '.tr' }),
  prepare(o, g) { g.reset(); },
  fin(t, g) { const bien = t.includes('terminé') || t.includes('sauvée'); return bien ? { mot: 'Niveau réussi !', bien, suite() { g.onBtn('next'); } } : t === 'Game over' ? { mot: 'Aïe ! On repart', suite() { g.onBtn('retry'); } } : null; },
}); };
