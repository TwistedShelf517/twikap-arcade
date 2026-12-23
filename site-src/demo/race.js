// Bolide en démo : la Campagne, sans menu ni panne d'essence. Seule démo qui charge three.js.
import { ouvre } from './enveloppe.js';
import { DefaultLoadingManager as DLM } from 'three';
import '../../app/src/games/bolide3d.js';

let faits = 0, prevus = 0, images = 0; const p0 = DLM.onProgress; DLM.onProgress = (u, a, b) => { faits = a; prevus = b; p0 && p0(u, a, b); };
export const lance = c => ouvre(c, {
  id: 'race', charge: () => import('demo:race'), plein: true, geste: 'pointe', attente: 300,
  aideBas: l => Math.max(12, Math.min(24, l * .03)) + Math.max(76, Math.min(118, l * .19)) + 16,
  aide: 'Reste appuyé sur GAZ', montre: () => ({ sur: '.tj' }),
  async prepare(o, g) { await new Promise(r => setTimeout(r, 120)); g.onBtn('st0'); }, // le canvas a d'abord pris sa taille : la caméra se cale dessus
  pret: () => ++images > 3 && (!window.__vue.B3 || (prevus > 0 && faits >= prevus)), // modèles 3D arrivés (ou pas de WebGL : dessin 2D de l'appli)
  fin(t, g) { return /tête|toit|essence/.test(t) ? { mot: 'Oups, on repart !', suite() { g.onBtn('retry'); } } : null; },
  libere() { const c = document.querySelector('.b3d'), x = c && c.getContext('webgl2'); if (x) { const e = x.getExtension('WEBGL_lose_context'); e && e.loseContext(); } },
});
