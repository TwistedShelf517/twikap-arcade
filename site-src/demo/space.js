// Astro en démo : le vaisseau Faucon part tout de suite, il tire tout seul, les bonus d'armes tombent souvent.
import { ouvre } from './enveloppe.js';
import { IM } from '../../app/src/games/astro2d.js';
import * as ART from '../../app/src/games/art2d.js';

const zone = l => Math.max(72, Math.min(118, l * .17));
export const lance = c => ouvre(c, {
  id: 'space', charge: () => import('demo:space'), pret: () => IM.ok, geste: 'pointe', cadre: '#ffffff1c', vitesse: .85, bas: zone, marge: 6, aideBas: 12,
  bouton: ['bomb', 'Bombe'], aide: 'Glisse le doigt pour piloter le vaisseau', montre: () => ({ de: [85, 400], a: [215, 400] }),
  decor(x, l, h) { ART.space(x, 0, 0, l, h); let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < l * h / 3000; i++) { x.fillStyle = `rgba(255,255,255,${.2 + R() * .6})`; const q = R() > .85 ? 2 : 1; x.fillRect(R() * l, R() * h, q, q); } },
  prepare(o, g) { g.onBtn('faucon'); },
  fin: (t, g) => t === 'Game over' ? { mot: 'Boum ! On repart', suite() { g.onBtn('retry'); } } : null,
});
