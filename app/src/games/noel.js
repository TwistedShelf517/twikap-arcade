// Noël dans les jeux : maps sous la neige et persos déguisés, seulement quand l'écran du jour est Noël (public/decor.js). Les autres jours, rien ne change.
// Rien ici ne touche aux règles des jeux : mêmes cases, mêmes zones de collision. Dessins : art/blender/jeux2d/noel_*.py et jeux3d/trois_noel.py (recette dans art/blender/LISEZMOI.md).
export const NOEL = document.documentElement.dataset.fete === 'noel';
// neige qui tombe devant un jeu en 2D
export function flocons(x, W, H, n = 36) {
  const t = performance.now() / 1000; x.save(); x.fillStyle = '#fff';
  for (let i = 0; i < n; i++) { const r = .8 + i * 17 % 10 / 7, X = ((i * 61.7 + Math.sin(t * .8 + i) * 12) % W + W) % W; x.globalAlpha = .35 + i * 37 % 50 / 100; x.beginPath(); x.arc(X, (t * (20 + i * 31 % 23) + i * 53) % (H + 12) - 6, r, 0, 7); x.fill(); }
  x.restore();
}
const img = n => { if (!NOEL) return null; const i = new Image(); i.src = (import.meta.env.BASE_URL || './') + 'ui/fetes/noel/' + n + '.webp'; return i; }, CARTE = img('carte'), VOL = img('vol');
export const neigePrete = () => !!(CARTE && CARTE.naturalWidth);
// neige posée sur le bord haut d'un plateau
export function rebord(x, X, Y, w, h = w * .13) { if (neigePrete()) x.drawImage(CARTE, X - w * .02, Y - h * .42, w * 1.04, h); }
// le traîneau du Père Noël passe dans le ciel de temps en temps
export function traineau2d(x, W, Y, l = 132) { if (!VOL || !VOL.naturalWidth) return; const t = performance.now() / 1000, X = (t * 34) % ((W + l * 2) * 1.8) - l; if (X < W) x.drawImage(VOL, (t * 8 | 0) % 6 * 660, 0, 660, 330, X, Y + Math.sin(t * 1.3) * 8, l, l / 2); }
// nuit de Noël derrière les jeux de blocs : aurore, étoiles, collines enneigées ; dessinée une fois
let nuit = null, cleN = '';
export function fondNuit(x, W, H) {
  const k = x.getTransform().a, id = W + 'x' + H + '@' + k;
  if (cleN !== id) {
    cleN = id; nuit = document.createElement('canvas'); nuit.width = Math.ceil(W * k); nuit.height = Math.ceil(H * k); const g = nuit.getContext('2d'); g.scale(k, k); let s = 9; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
    let d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, '#071438'); d.addColorStop(.62, '#133070'); d.addColorStop(1, '#2a5596'); g.fillStyle = d; g.fillRect(0, 0, W, H);
    for (const [c, y, a, p] of [['60,240,190', .30, .05, 1], ['80,170,255', .42, .04, 3]]) for (let u = 0; u < W; u += 2) { const v = H * (y + a * Math.sin(u / W * 7 + p) + a * .4 * Math.sin(u / W * 19 + p)); d = g.createLinearGradient(0, v - H * .15, 0, v); d.addColorStop(0, `rgba(${c},0)`); d.addColorStop(1, `rgba(${c},.17)`); g.fillStyle = d; g.fillRect(u, v - H * .15, 2, H * .15); }
    for (let i = 0; i < W * H / 900; i++) { g.fillStyle = `rgba(255,255,255,${.15 + R() * .6})`; g.beginPath(); g.arc(R() * W, R() * H * .8, .4 + R() * .9, 0, 7); g.fill(); }
    for (const [y, a, c, b] of [[.86, .025, '#6d8fc4', '#4a6ca5'], [.93, .018, '#b9cfec', '#86a5d2']]) { const f = u => H * (y + a * Math.sin(u / W * 5 + y * 40)); for (let i = 0; i < 9; i++) { const u = (i + R() * .7) * W / 9, h = H * (.05 + R() * .05); g.fillStyle = y < .9 ? '#17355f' : '#1c4a4a'; for (const q of [0, .28, .56]) { g.beginPath(); g.moveTo(u, f(u) - h * (q + .5)); g.lineTo(u - h * (.30 - q * .3), f(u) - h * q + 2); g.lineTo(u + h * (.30 - q * .3), f(u) - h * q + 2); g.fill(); } } d = g.createLinearGradient(0, H * y, 0, H); d.addColorStop(0, c); d.addColorStop(1, b); g.fillStyle = d; g.beginPath(); g.moveTo(0, H); for (let u = 0; u <= W; u += 4) g.lineTo(u, f(u)); g.lineTo(W, H); g.fill(); }
    g.fillStyle = 'rgba(5,12,36,.30)'; g.fillRect(0, 0, W, H); // les pièces restent devant
  }
  x.drawImage(nuit, 0, 0, W, H);
}
