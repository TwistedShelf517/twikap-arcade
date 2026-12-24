// Serpent et lézard : un corps continu et rond dans les virages. L'image d'une case de peau (tête vers la droite) est recopiée le long du
// chemin : une case droite = une recopie, un virage = quelques tranches fines. Et la pelouse en damier des deux jeux.

// Q : cases de la tête à la queue ; renvoie u → [x, y, sens de la marche], u = distance en cases depuis la première
import { NOEL } from './noel.js';
export function chemin(Q, S, ox = 0, oy = 0, dir = [1, 0]) {
  const L = []; for (const q of Q) { const a = L[L.length - 1]; if (!a || a[0] !== q[0] || a[1] !== q[1]) L.push(q); }
  const n = L.length, f = u => {
    const i = Math.max(0, Math.min(n - 1, Math.round(u))), t = u - i, q = L[i];
    let a = i ? [L[i - 1][0] - q[0], L[i - 1][1] - q[1]] : null, b = i < n - 1 ? [L[i + 1][0] - q[0], L[i + 1][1] - q[1]] : null;
    if (!a) a = b ? [-b[0], -b[1]] : dir; if (!b) b = [-a[0], -a[1]];
    if (a[0] === -b[0] && a[1] === -b[1]) return [ox + (q[0] + .5 + b[0] * t) * S, oy + (q[1] + .5 + b[1] * t) * S, Math.atan2(a[1], a[0])];
    const w = (t + .5) * Math.PI / 2, c = Math.cos(w) / 2, s = Math.sin(w) / 2; // virage : quart de cercle autour du coin de la case
    return [ox + (q[0] + .5 + (a[0] + b[0]) / 2 - b[0] * c - a[0] * s) * S, oy + (q[1] + .5 + (a[1] + b[1]) / 2 - b[1] * c - a[1] * s) * S, Math.atan2(a[1] * c - b[1] * s, a[0] * c - b[0] * s)];
  };
  f.n = n; f.droit = i => i <= 0 || i >= n - 1 || (L[i - 1][0] + L[i + 1][0] === 2 * L[i][0] && L[i - 1][1] + L[i + 1][1] === 2 * L[i][1]);
  return f;
}
// peau : { c, w, h } (une case de long) ; de u0 (tête) à u1 (bout de la queue) ; large(v) : largeur (1 = normale) à v cases de la tête ; plat(a, b) : largeur fixe entre a et b
export function peau(x, k, img, pos, u0, u1, S, large, plat) {
  const W = img.c.width, Hp = img.c.height, h = img.h;
  const bout = (a, b, plus) => { // de a à b (en cases depuis la tête), sans passer une limite de motif
    const m = (a + b) / 2, [X, Y, A] = pos(u0 + m), j = Math.floor(m), l = (b - a) * S / 2 + plus, e = h * large(m) / 2, c = Math.cos(A) * k, s = Math.sin(A) * k;
    x.setTransform(c, s, -s, c, X * k, Y * k); x.drawImage(img.c, Math.max(0, (1 - b + j) * W), 0, Math.max(1, (b - a) * W), Hp, -l, -e, l * 2, e * 2);
  };
  const seg = (a, b, plus) => { const j = Math.floor(b - 1e-6); if (j > a + 1e-6) { bout(j, b, plus); bout(a, j, plus); } else bout(a, b, plus); };
  const N = Math.ceil(S * 1.42 / 3.2); // tranches par virage
  for (let i = Math.round(u1); i >= Math.round(u0); i--) {
    const a = Math.max(0, i - .5 - u0), b = Math.min(u1, i + .5) - u0, d = pos.droit(i); if (b - a < 1e-3) continue;
    const fixe = plat(a, b); if (d && fixe) { seg(a, b, .4); continue; }
    // largeur qui change (queue, bosse) : tranches plus fines, pour un bord lisse
    for (let n = Math.max(1, Math.ceil((b - a) * (d ? S / 1.4 : fixe ? N : N * 1.8))), q = n; q--;) seg(a + (b - a) * q / n, a + (b - a) * (q + 1) / n, d ? .45 : fixe ? S * .02 + .8 : .75);
  }
  x.setTransform(k, 0, 0, k, 0, 0);
}
// Pelouse : damier doux, brins d'herbe, fleurs et cailloux de l'atlas. Dessinée une fois, puis recopiée.
export function pelouse(k, W, H, S, IM, graine, { deco = [], nb = .1, libre = () => true, c1 = '#7cc84e', c2 = '#70bd45', ech = 1, bord = .28 } = {}) {
  if (NOEL) { c1 = '#e9f3fc'; c2 = '#dae9f7'; nb *= 1.3; } // champ de neige
  const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); const x = c.getContext('2d'); x.scale(k, k);
  let g = graine * 7919 + 17; const R = () => (g = (g * 16807) % 2147483647) / 2147483647, nx = Math.round(W / S), ny = Math.round(H / S);
  x.fillStyle = c1; x.fillRect(0, 0, W, H); x.fillStyle = c2; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if ((i + j) % 2) x.fillRect(i * S, j * S, S, S);
  x.lineCap = 'round'; const n = W * H / 150; // brins en « v », plus clairs ou plus foncés que le fond
  for (let i = 0; i < n; i++) { const a = R() * W, b = R() * H, l = 1.6 + R() * 2.2; x.strokeStyle = R() < .5 ? (NOEL ? 'rgba(255,255,255,.95)' : 'rgba(190,240,120,.42)') : NOEL ? 'rgba(110,155,205,.28)' : 'rgba(40,110,40,.26)'; x.lineWidth = .9; x.beginPath(); x.moveTo(a - l * .6, b - l); x.lineTo(a, b); x.lineTo(a + l * .6, b - l); x.stroke(); }
  x.globalAlpha = .85; if (deco.length) for (let i = 0; i < nx * ny * nb; i++) { const cx = R() * nx | 0, cy = R() * ny | 0, d = deco[R() * deco.length | 0], u = .25 + R() * .5, v = .3 + R() * .5, s = Math.round((.8 + R() * .35) * ech * 20) / 20; if (libre(cx, cy)) IM.d(x, d, (cx + u) * S, (cy + v) * S, s, R() < .5); } x.globalAlpha = 1;
  const r = Math.max(W, H), v = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .42, W / 2, H / 2, r * .74); v.addColorStop(0, NOEL ? 'rgba(20,50,110,0)' : 'rgba(10,50,20,0)'); v.addColorStop(1, (NOEL ? 'rgba(20,50,110,' : 'rgba(10,50,20,') + bord + ')'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  return c;
}
