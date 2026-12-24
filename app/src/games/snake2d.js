// Snake : le terrain, la pomme et le serpent dessinés avec les images de l'atlas. Rien ici ne touche au jeu.
import { atlas } from './atlas.js';
import { NOEL, flocons } from './noel.js';
import { chemin, peau, pelouse } from './corps.js';
import POS from './img/snake.json';
import POSN from './img/noel/snake.json';
export const IM = atlas('g/snake.webp', POS, POSN);
let herbe = null, cle = '', long = 0, bosses = [];
export function snake2d(x, { k, s, ps, d, f, t, fini, joue, pas, temps, score, N, S }) {
  const C = N * S; if (cle !== k + '') { cle = k + ''; herbe = pelouse(k, C, C, S, IM, 5, { deco: ['d_touffe', 'd_fb', NOEL ? 'd_trefle' : 'd_fl'], nb: .06, ech: 1 }); }
  x.drawImage(herbe, 0, 0, C, C); x.strokeStyle = NOEL ? 'rgba(200,30,55,.8)' : 'rgba(20,70,25,.55)'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, C - 3, C - 3); // le bord tue : on le voit
  // pomme : elle palpite sur son ombre
  const ax = f.x * S + S / 2, ay = f.y * S + S / 2, q = 1 + Math.sin(temps / 170) * .07;
  x.fillStyle = 'rgba(255,240,170,.30)'; x.beginPath(); x.arc(ax, ay, 15 + Math.sin(temps / 170) * 1.5, 0, 7); x.fill(); x.fillStyle = 'rgba(15,50,20,.28)'; x.beginPath(); x.ellipse(ax + 1, ay + 9.5, 8, 2.8, 0, 0, 7); x.fill();
  x.save(); x.translate(ax, ay + 10.5); x.scale(2 - q, q); IM.d(x, score / 10 % 3 === 2 ? 'pom1' : 'pom0', 0, 0); x.restore();
  // chemin : la tête avance vers s[0], le bout de la queue quitte la dernière case (sauf quand le serpent vient de grandir)
  const n = s.length, fin = ps && ps[n - 1] ? ps[n - 1] : { x: s[n - 1].x - d.x, y: s[n - 1].y - d.y }, Q = [...s, ...(ps ? [fin] : [])].map(e => [e.x, e.y]), pos = chemin(Q, S, 0, 0, [d.x, d.y]);
  const u0 = ps ? 1 - t : 0, u1 = Math.min(pos.n - 1, n - 1 + u0) + .42, L = u1 - u0;
  // chaque pomme avalée fait une bosse qui descend le long du corps
  if (n > long && long > 0 && joue) bosses.push(temps); if (n < long) bosses = []; long = n; bosses = bosses.filter(b => (temps - b) / pas < n + 1);
  const bo = bosses.map(b => (temps - b) / pas), effile = 1.5;
  const large = v => { const e = L - v; let w = e < effile ? .16 + .84 * Math.sin(Math.max(0, e) / effile * 1.5708) : 1; for (const b of bo) w += .24 * Math.exp(-((v - b) ** 2) * 6) * Math.min(1, e); return w; };
  const plat = (a, b) => L - b >= effile && !bo.some(c => c > a - 1.1 && c < b + 1.1);
  x.lineCap = x.lineJoin = 'round'; x.strokeStyle = 'rgba(12,45,18,.30)'; x.lineWidth = S * .74; x.beginPath(); // ombre
  for (let v = 0, m = Math.max(.2, L - .5); ; v = Math.min(m, v + .25)) { const [X, Y] = pos(u0 + v); v ? x.lineTo(X + 2, Y + 3.5) : x.moveTo(X + 2, Y + 3.5); if (v >= m) break; } x.stroke();
  const gris = fini ? 'rgba(128,138,138,.78)' : '', im = IM.im('peau', 1, false, gris); if (im) peau(x, k, im, pos, u0, u1, S, large, plat);
  // tête, langue
  const [hx, hy, A] = pos(u0), g = bo.length && bo[bo.length - 1] < .9 ? 1 + .16 * Math.sin(Math.PI * bo[bo.length - 1] / .9) : 1; x.save(); x.translate(hx, hy); x.rotate(A); x.scale(g, g);
  if (!fini && Math.sin(temps / 260) > .55) { const l = 13 + 6 * Math.sin((Math.sin(temps / 260) - .55) / .45 * 1.5708); for (const [w, c] of [[4, '#2b1420'], [2, '#ff4d6d']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(9, 0); x.lineTo(l, 0); x.lineTo(l + 3, -2.4); x.moveTo(l, 0); x.lineTo(l + 3, 2.4); x.stroke(); } }
  IM.d(x, fini ? 'mort' : 'tete', 0, 0); x.restore(); if (NOEL) flocons(x, C, C);
}
