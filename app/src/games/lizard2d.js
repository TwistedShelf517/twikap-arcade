// Lézard : le pré, les cailloux, le terrier, les mouches et le lézard dessinés avec les images de l'atlas. Rien ici ne touche au jeu.
import { atlas } from './atlas.js';
import { NOEL, flocons } from './noel.js';
import { chemin, peau, pelouse } from './corps.js';
import POS from './img/lezard.json';
import POSN from './img/noel/lezard.json';
export const IM = atlas('g/lezard.webp', POS, POSN);
const REF = 56; let pre = null, cle = '', ang = null; // REF : taille de case des images
export function lizard2d(x, o) {
  const { k, W, H, S, ox, oy, wall, flies, eaten, exit, body, from, anim, state, sunk, face, bump, moves, drag, T, dt, lvl } = o, z = S / REF, mur = (a, b) => wall.has(a + ',' + b);
  // pré et cailloux : dessinés une fois par niveau
  const id = [k, S, W, H, lvl, wall.size, exit].join('|');
  if (id !== cle) {
    cle = id; pre = pelouse(k, W * S, H * S, S, IM, lvl, { deco: NOEL ? ['d_touffe', 'd_touffe', 'd_trefle', 'd_fb', 'd_fr', 'd_champi', 'd_caillou'] : ['d_touffe', 'd_touffe', 'd_trefle', 'd_fb', 'd_fr', 'd_fl', 'd_caillou'], nb: .30, ech: z, bord: .30, libre: (a, b) => !mur(a, b) && (a !== exit[0] || b !== exit[1]) });
    const g = pre.getContext('2d'); [...wall].map(q => q.split(',').map(Number)).sort((a, b) => a[1] - b[1]).forEach(([a, b]) => { const X = (a + .5) * S, Y = (b + .5) * S; g.fillStyle = 'rgba(15,50,20,.30)'; g.beginPath(); g.ellipse(X + S * .04, Y + S * .22, S * .46, S * .27, 0, 0, 7); g.fill(); IM.d(g, 'hroc' + (a * 7 + b * 3) % 4, X, Y, z, (a * 5 + b) % 2 > 0); });
  }
  // cadre en bois
  x.fillStyle = 'rgba(0,0,0,.30)'; x.beginPath(); x.roundRect(ox - 8, oy - 5, W * S + 16, H * S + 15, 11); x.fill();
  for (const [e, c] of [[7, '#3a2010'], [6, '#a5672f'], [6, 'rgba(255,214,150,.0)']]) { x.fillStyle = c; x.beginPath(); x.roundRect(ox - e, oy - e, W * S + 2 * e, H * S + 2 * e, 9); x.fill(); }
  x.strokeStyle = 'rgba(255,220,160,.55)'; x.lineWidth = 1.4; x.beginPath(); x.roundRect(ox - 4.6, oy - 4.6, W * S + 9.2, H * S + 9.2, 7.5); x.stroke(); x.strokeStyle = 'rgba(50,22,8,.65)'; x.lineWidth = 1.6; x.strokeRect(ox - .8, oy - .8, W * S + 1.6, H * S + 1.6);
  x.drawImage(pre, ox, oy, W * S, H * S);
  // terrier : une trappe le ferme tant qu'il reste des mouches
  const ouvert = eaten.every(Boolean), ex = ox + (exit[0] + .5) * S, ey = oy + (exit[1] + .5) * S;
  if (ouvert && state === 'play') { const a = .5 + .5 * Math.sin(T / 200), g = x.createRadialGradient(ex, ey, S * .2, ex, ey, S * (.72 + a * .08)); g.addColorStop(0, 'rgba(255,225,90,' + (.75 + a * .2) + ')'); g.addColorStop(1, 'rgba(255,225,90,0)'); x.fillStyle = g; x.fillRect(ex - S, ey - S, S * 2, S * 2); }
  IM.d(x, ouvert ? 'ter_o' : 'ter_f', ex, ey + S * .05, z);
  // mouches
  flies.forEach((f, i) => {
    if (eaten[i]) return; const X = ox + (f[0] + .5) * S + Math.sin(T / 610 + i * 2.1) * S * .05, Y = oy + (f[1] + .5) * S, h = S * (.10 + .05 * Math.sin(T / 210 + i));
    x.fillStyle = 'rgba(15,50,20,.26)'; x.beginPath(); x.ellipse(X + S * .03, Y + S * .24, S * .20, S * .075, 0, 0, 7); x.fill(); IM.d(x, 'mou' + [0, 1, 2, 1][Math.floor(T / 34 + i) % 4], X, Y - h, z);
  });
  // lézard
  if (!body.length) return;
  const e = 1 - anim * anim, Q = [...body, from[from.length - 1] || body[body.length - 1]], pos0 = chemin(Q, S, ox, oy, face), u0 = 1 - e, gr = pos0.n < Q.length, u1 = body.length - 1 + (gr ? 0 : u0) + .46, L = u1 - u0;
  const bk = bump > 0 ? Math.sin(bump / 180 * Math.PI) * S * .1 : 0, dansTrou = state === 'sink' || state === 'win';
  const pos = u => { const p = pos0(u), r = L - (u - u0), v = Math.max(0, 1 - u), w = r < 1.3 ? Math.sin(T / 330) * S * .07 * (1 - r / 1.3) ** 1.6 : 0; return [p[0] + face[0] * bk * v - Math.sin(p[2]) * w, p[1] + face[1] * bk * v + Math.cos(p[2]) * w, p[2]]; }; pos.droit = pos0.droit;
  x.save(); if (dansTrou) { x.beginPath(); x.rect(0, 0, 4000, 4000); x.ellipse(ex, ey - S * .02, S * .30, S * .235, 0, 0, 7); x.clip('evenodd'); }
  const large = v => { const r = L - v; return (r < 1.3 ? .13 + .87 * Math.sin(Math.max(0, r) / 1.3 * 1.5708) : 1) * (v < .8 ? .84 + .16 * v / .8 : 1); }, plat = (a, b) => a >= .8 && L - b >= 1.3;
  // ombre
  x.lineCap = x.lineJoin = 'round'; x.strokeStyle = 'rgba(12,45,18,.28)'; x.lineWidth = S * .56; x.beginPath(); for (let v = 0, m = Math.max(.1, L - .7); ; v = Math.min(m, v + .2)) { const [X, Y] = pos(u0 + v); v ? x.lineTo(X + S * .05, Y + S * .10) : x.moveTo(X + S * .05, Y + S * .10); if (v >= m) break; } x.stroke();
  // pattes : elles avancent en diagonale à chaque pas
  const pas = Math.sin(Math.PI * e) * .42 * ((dansTrou ? body.length : moves) % 2 ? 1 : -1), pt = IM.im('patte', z);
  if (pt) for (const [v, av] of [[.74, 1], [Math.max(1.0, L - 1.02), -1]]) { if (v > L - .5 || (sunk && v < .5)) continue; const [X, Y, A] = pos(u0 + v); for (const c of [1, -1]) { x.save(); x.translate(X, Y); x.rotate(A); x.scale(av, c); x.translate(0, S * .20 * large(v)); x.rotate(pas * c); x.drawImage(pt.c, pt.x, pt.y, pt.w, pt.h); x.restore(); } }
  const im = IM.im('peau', z); if (im) peau(x, k, im, pos, u0, u1, S, large, plat);
  if (!sunk) {
    const [hx, hy, A0] = pos(u0), but = anim > 0 || state !== 'play' ? A0 : Math.atan2(face[1], face[0]); if (ang === null) ang = but;
    let da = (but - ang) % 6.2832; if (da > Math.PI) da -= 6.2832; if (da < -Math.PI) da += 6.2832; ang += da * Math.min(1, dt / 55);
    x.save(); x.translate(hx, hy); x.rotate(ang); const li = Math.sin(T / 400);
    if (li > .7) { const l = S * (.44 + .22 * Math.sin((li - .7) / .3 * 1.5708)); for (const [w, c] of [[.095, '#2b1420'], [.050, '#ff4d6d']]) { x.strokeStyle = c; x.lineWidth = S * w; x.beginPath(); x.moveTo(S * .36, 0); x.lineTo(l, 0); x.lineTo(l + S * .07, -S * .055); x.moveTo(l, 0); x.lineTo(l + S * .07, S * .055); x.stroke(); } }
    const clin = T % 3300 < 130; IM.d(x, clin ? 'tete2' : 'tete', 0, 0, z);
    if (!clin) { // les yeux suivent le doigt, sinon la mouche la plus proche, sinon le terrier
      let c = drag ? [drag.x, drag.y] : null, m = 1e9; if (!c) { flies.forEach((f, i) => { if (eaten[i]) return; const X = ox + (f[0] + .5) * S, Y = oy + (f[1] + .5) * S, d = Math.hypot(X - hx, Y - hy); if (d < m) { m = d; c = [X, Y]; } }); if (!c) c = [ex, ey]; }
      const w = Math.atan2(c[1] - hy, c[0] - hx) - ang; for (const q of [-1, 1]) { const X = S * (.092 + .050 * Math.cos(w)), Y = S * (q * .236 + .050 * Math.sin(w)); x.fillStyle = '#1b1022'; x.beginPath(); x.arc(X, Y, S * .078, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X - S * .022, Y - S * .028, S * .024, 0, 7); x.fill(); }
    }
    x.restore();
  }
  x.restore();
  if (NOEL) { x.save(); x.translate(ox, oy); flocons(x, W * S, H * S, 30); x.restore(); }
}
