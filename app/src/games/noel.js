// Noël dans les jeux : maps sous la neige et persos déguisés, seulement quand l'écran du jour est Noël (public/decor.js). Les autres jours, rien ne change.
// Rien ici ne touche aux règles des jeux : mêmes cases, mêmes zones de collision. Dessins : art/blender/jeux2d/noel_*.py et jeux3d/trois_noel.py.
export const NOEL = document.documentElement.dataset.fete === 'noel';
// neige qui tombe devant un jeu en 2D
export function flocons(x, W, H, n = 36) {
  const t = performance.now() / 1000; x.save(); x.fillStyle = '#fff';
  for (let i = 0; i < n; i++) { const r = .8 + i * 17 % 10 / 7, X = ((i * 61.7 + Math.sin(t * .8 + i) * 12) % W + W) % W; x.globalAlpha = .35 + i * 37 % 50 / 100; x.beginPath(); x.arc(X, (t * (20 + i * 31 % 23) + i * 53) % (H + 12) - 6, r, 0, 7); x.fill(); }
  x.restore();
}
