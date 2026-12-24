// Puissance 4 : plateau et jetons de l'atlas. Rien ici ne touche au jeu.
import { atlas } from './atlas.js';
import { NOEL } from './noel.js';
import POS from './img/p4.json';
import POSN from './img/noel/p4.json';
export const IM = atlas('g/p4.webp', POS, POSN);
export function jeton(x, X, Y, qui, a = 1) { x.globalAlpha = a; IM.d(x, qui === 1 ? 'j0' : 'j1', X, Y); x.globalAlpha = 1; }
// fond du plateau, vu par les trous vides
let creux = null, id = '';
export function fond(x, BX, BY, S, k, R) {
  if (id !== k + '') { id = k + ''; const w = 7 * S + 16, h = 6 * S + 16; creux = document.createElement('canvas'); creux.width = Math.round(w * k); creux.height = Math.round(h * k); const g = creux.getContext('2d'); g.scale(k, k); g.fillStyle = NOEL ? '#0c4a28' : '#14286e'; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 16); g.fill();
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { const X = 8 + (c + .5) * S, Y = 8 + (r + .5) * S, q = g.createRadialGradient(X + 3, Y + 7, 2, X, Y, R + 3); q.addColorStop(0, NOEL ? '#1b7a44' : '#21409c'); q.addColorStop(.7, NOEL ? '#0f5230' : '#152a72'); q.addColorStop(1, NOEL ? '#062a17' : '#0a1440'); g.fillStyle = q; g.beginPath(); g.arc(X, Y, R + 2, 0, 7); g.fill(); } }
  x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(BX + 3.5 * S, BY + 6 * S + 37, 3.7 * S, 7, 0, 0, 7); x.fill(); x.drawImage(creux, BX - 8, BY - 8, 7 * S + 16, 6 * S + 16);
}
export function plateau(x, BX, BY, S) { IM.d(x, 'plateau', BX + 3.5 * S, BY + 3 * S); }
export function gagne(x, L, BX, BY, S, qui) { // les quatre jetons gagnants battent
  const t = performance.now(), p = .5 + .5 * Math.sin(t / 170); for (const [c, r] of L) { const X = BX + (c + .5) * S, Y = BY + (r + .5) * S; IM.d(x, qui === 1 ? 'j0' : 'j1', X, Y, Math.round((1.02 + p * .10) * 50) / 50); x.strokeStyle = 'rgba(255,255,255,' + (.65 + .35 * p) + ')'; x.lineWidth = 3; x.beginPath(); x.arc(X, Y, S * .43 + p * 1.8, 0, 7); x.stroke(); }
}
