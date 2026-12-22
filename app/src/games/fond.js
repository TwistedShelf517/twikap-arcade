// Fond pleine page des jeux en 2D : dessiné une seule fois derrière la zone de jeu, à la taille de l'écran (la zone de jeu reste transparente autour du plateau)
import * as ART from './art2d.js';
const glow = (x, cx, cy, r, c) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c); g.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); };
const FONDS = {
  arrows(x, w, h) { // mur d'ardoise éclairé par le haut
    ART.slate(x, 0, 0, w, h, { tint: '#1b1f2c' }); glow(x, w / 2, h * .08, w * .9, 'rgba(150,165,255,.13)');
    const v = x.createLinearGradient(0, h * .7, 0, h); v.addColorStop(0, 'rgba(8,10,18,0)'); v.addColorStop(1, 'rgba(8,10,18,.55)'); x.fillStyle = v; x.fillRect(0, h * .7, w, h * .3);
  },
};
let fait = '';
export function fondPage(id, el) {
  let c = document.getElementById('fondp'); const f = FONDS[id], w = el.clientWidth, h = el.clientHeight, cle = id + w + 'x' + h;
  if (!f || !w) { if (c) { c.hidden = true; c.width = c.height = 1; } fait = ''; return; }
  if (cle === fait) return;
  if (!c) { c = document.createElement('canvas'); c.id = 'fondp'; el.prepend(c); }
  const k = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(w * k); c.height = Math.round(h * k); c.hidden = false;
  const x = c.getContext('2d', { alpha: false }); x.scale(k, k); f(x, w, h); fait = cle;
}
