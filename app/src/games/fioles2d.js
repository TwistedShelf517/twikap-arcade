// Fioles : verre, liquides, bouchons et étagère. Rien ici ne touche au jeu.
import { atlas } from './atlas.js';
import { hex } from './art2d.js';
import POS from './img/fioles.json';
import POSN from './img/noel/fioles.json';
export const IM = atlas('g/fioles.webp', POS, POSN);
const V = new Map(); let K = 0;
export const pret = k => { if (k !== K) { K = k; V.clear(); } return IM.fin(k); };
// forme de la fiole : col étroit, épaules, fond rond ; m : épaisseur du verre à enlever
function forme(x, W, H, m = 0) { const n = W * .56, a = (W - n) / 2, r = W / 2 - m; x.beginPath(); x.moveTo(a + m, 2); x.lineTo(a + m, 13); x.bezierCurveTo(a + m, 20, m, 19, m, 29); x.lineTo(m, H - W / 2); x.arc(W / 2, H - W / 2, r, Math.PI, 0, true); x.lineTo(W - m, 29); x.bezierCurveTo(W - m, 19, W - a - m, 20, W - a - m, 13); x.lineTo(W - a - m, 2); x.closePath(); }
function verre(W, H, devant, choisi) {
  const id = [W, H, devant, choisi].join('|'); let c = V.get(id); if (c) return c; const b = 8; c = document.createElement('canvas'); c.width = Math.ceil((W + 2 * b) * K); c.height = Math.ceil((H + 2 * b) * K); const x = c.getContext('2d'); x.scale(K, K); x.translate(b, b);
  if (!devant) { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(150,180,255,.34)'); g.addColorStop(.25, 'rgba(190,210,255,.13)'); g.addColorStop(.75, 'rgba(190,210,255,.10)'); g.addColorStop(1, 'rgba(120,150,235,.34)'); forme(x, W, H); x.fillStyle = 'rgba(16,10,44,.42)'; x.fill(); x.fillStyle = g; x.fill(); }
  else {
    x.save(); forme(x, W, H); x.clip(); const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(14,8,40,.42)'); g.addColorStop(.17, 'rgba(14,8,40,0)'); g.addColorStop(.84, 'rgba(14,8,40,0)'); g.addColorStop(1, 'rgba(14,8,40,.46)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.62)'; x.lineWidth = W * .085; x.beginPath(); x.moveTo(W * .215, 36); x.lineTo(W * .215, H * .56); x.stroke(); x.beginPath(); x.moveTo(W * .215, H * .56 + W * .24); x.lineTo(W * .215, H * .56 + W * .30); x.stroke(); // reflets
    x.strokeStyle = 'rgba(255,255,255,.26)'; x.lineWidth = W * .05; x.beginPath(); x.moveTo(W * .84, 40); x.lineTo(W * .84, H - W * .62); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.30)'; x.lineWidth = 1.6; x.beginPath(); x.arc(W / 2, H - W / 2, W / 2 - 4.5, .35, 1.35); x.stroke(); x.restore();
    if (choisi) { x.save(); x.shadowColor = '#ffd83a'; x.shadowBlur = 7 * K; forme(x, W, H); x.strokeStyle = '#ffe066'; x.lineWidth = 3; x.stroke(); x.restore(); }
    forme(x, W, H, -.4); x.strokeStyle = choisi ? '#7a5200' : '#140c33'; x.lineWidth = 2.8; x.stroke(); forme(x, W, H, 1.3); x.strokeStyle = choisi ? '#ffe98a' : 'rgba(214,228,255,.92)'; x.lineWidth = 1.5; x.stroke();
  }
  c.b = b; c.w = W + 2 * b; c.h = H + 2 * b; V.set(id, c); return c;
}
export function etagere(x, y, CW) { x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(CW / 2, y + 15, CW * .46, 7, 0, 0, 7); x.fill(); IM.d(x, 'etagere', CW / 2, y - 1); }
// L : [{ c: couleur, h: hauteur en parts, cache }] du fond vers le haut
export function fiole(x, X, Y, W, H, seg, L, i, choisi, pleine, jet) {
  const t = performance.now(), D = verre(W, H, false, false), F = verre(W, H, true, choisi), b = D.b;
  x.fillStyle = 'rgba(0,0,0,.30)'; x.beginPath(); x.ellipse(X + W / 2, Y + H - 1, W * .40, 3, 0, 0, 7); x.fill(); x.drawImage(D, X - b, Y - b, D.w, D.h);
  x.save(); x.translate(X, Y); forme(x, W, H, 2.6); x.clip(); let y = H - 3, haut = null;
  L.forEach((s, n) => {
    if (s.h <= 0) return; const h = s.h * seg; y -= h; const c = s.cache ? '#2c3152' : s.c, g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, hex(c, -.38)); g.addColorStop(.28, hex(c, .16)); g.addColorStop(.6, c); g.addColorStop(1, hex(c, -.42)); x.fillStyle = g; x.fillRect(0, y, W, h + .7);
    if (n) { x.fillStyle = 'rgba(20,8,40,.22)'; x.beginPath(); x.ellipse(W / 2, y + h, W * .5, 3, 0, 0, Math.PI); x.fill(); } haut = [y, c, s.cache];
    if (!s.cache && s.h > .3) for (let q = 0; q < 3; q++) { const v = (t / (2600 + q * 700) + q * .37 + i * .21) % 1, r = 1 + (q + i) % 3 * .55; x.fillStyle = 'rgba(255,255,255,' + .42 * Math.sin(v * Math.PI) + ')'; x.beginPath(); x.arc(W * (.34 + (q * 17 + i * 7) % 10 / 28) + Math.sin(t / 420 + q) * 1.2, y + h * (1 - v), r, 0, 7); x.fill(); }
    if (s.cache && s.h > .6) { x.fillStyle = 'rgba(16,10,40,.6)'; x.font = '900 ' + Math.round(seg * .52) + 'px Rubik,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', W / 2 + 1, y + h / 2 + 2); x.fillStyle = '#aab4ea'; x.fillText('?', W / 2, y + h / 2); }
  });
  if (haut) { x.fillStyle = hex(haut[1], haut[2] ? .18 : .42); x.beginPath(); x.ellipse(W / 2, haut[0] + .6, W * .5, 3.4, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(W * .38, haut[0] + .2, W * .16, 1.1, 0, 0, 7); x.fill(); }
  if (jet) { x.fillStyle = jet; x.fillRect(W / 2 - 3, 0, 6, (haut ? haut[0] : H - 6) + 1); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(W / 2 - 1.6, 0, 1.6, haut ? haut[0] : H - 6); }
  x.restore(); x.drawImage(F, X - b, Y - b, F.w, F.h);
  const s = Math.round(W / 42 * 40) / 40; if (pleine) IM.d(x, 'bouchon', X + W / 2, Y + 4, s); IM.d(x, 'goulot', X + W / 2, Y + 7.5 * s, s);
}
export function filet(x, sx, sy, ex, ey, c) { x.lineCap = 'round'; const m = Math.min(sy, ey) - 40; for (const [w, q] of [[8.5, '#140c33'], [6, c], [2, hex(c, .55)]]) { x.strokeStyle = q; x.lineWidth = w; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo((sx + ex) / 2, m, ex, ey); x.stroke(); } }
