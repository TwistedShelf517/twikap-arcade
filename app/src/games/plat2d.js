// Aventure : le monde dessiné avec les images de l'atlas (sols, blocs, pièces, drapeaux, gluants, Kap, Lumi).
// Rien ici ne touche au jeu : mêmes cases, mêmes zones de collision ; Kap dépasse seulement de sa case à l'écran.
import { atlas } from './atlas.js';
import { NOEL } from './noel.js';
import POS from './img/plat.json';
import POSN from './img/noel/plat.json';
export const IM = atlas('g/plat.webp', POS, POSN);
const MONDE = { Plaine: 0, 'Désert': 1, Banquise: 2, 'Château': 3 }, H = 36; // H : hauteur de Kap à l'écran
let auSol = true, tSol = -1e9, bloc = null, blocId = '';
const BL = 8, BH = 12; // bloc de terre de 8 × 12 cases peint une fois : le sous-sol se dessine en quelques recopies
// tirage fixe par case : quelle variante de sol, quel petit décor
const hz = (a, b) => { let h = Math.imul(a + 11, 374761393) + Math.imul(b + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function nuages(x, cam, CW) { for (let i = 0; i < 4; i++) { const u = (i * 140 - cam * .15) % 600; IM.d(x, i % 2 ? 'nua1' : 'nua0', (u < -60 ? u + 600 : u) + 16, 44 + i % 2 * 25, i % 3 ? 1 : .82); } }
// lune du château : halo, cratères ; peinte une fois, à l'écart du score
let lune_ = null;
export function lune(x, X, Y) {
  if (!lune_) { lune_ = document.createElement('canvas'); lune_.width = lune_.height = 240; const g = lune_.getContext('2d'), h = g.createRadialGradient(120, 120, 40, 120, 120, 118), b = g.createRadialGradient(100, 98, 8, 120, 120, 56); h.addColorStop(0, 'rgba(255,240,190,.55)'); h.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = h; g.fillRect(0, 0, 240, 240); b.addColorStop(0, '#fffdf0'); b.addColorStop(.7, '#fdeeb8'); b.addColorStop(1, '#e3c98a'); g.fillStyle = b; g.beginPath(); g.arc(120, 120, 54, 0, 7); g.fill(); g.fillStyle = 'rgba(190,150,90,.32)'; for (const [a, c, r] of [[98, 104, 11], [138, 96, 7], [134, 138, 14], [102, 142, 6], [152, 118, 5]]) { g.beginPath(); g.arc(a, c, r, 0, 7); g.fill(); } }
  x.drawImage(lune_, X - 44, Y - 44, 88, 88);
}
export function coeurs(x, n, X, Y) { for (let i = 0; i < n; i++) IM.d(x, 'coeur', X - 7 - (n - 1 - i) * 16, Y); }
export function monde(x, o) {
  const { map, cols, ROWS, T, cam, CW, CH, OY, k, t, dt } = o, m = MONDE[o.monde] || 0, R = v => Math.round(v * k) / k;
  const D = (n, X, Y, s, mi, b) => IM.d(x, n, R(X), R(Y), s, mi, b), G = (cx, cy) => cx < 0 || cx >= cols || (cy < ROWS ? map[cy][cx] === 1 : map[ROWS - 1][cx] === 1);
  const c0 = Math.max(0, Math.floor(cam / T)), c1 = Math.min(cols - 1, c0 + Math.ceil(CW / T) + 1), bas = ROWS * T, fond = CH - OY;
  // une case, ou une moitié de case (cote : 0 gauche, 1 droite), calée sur les pixels de l'écran : pas de trait entre les cases
  const pave = (n, X, Y, h, mi) => { const i = IM.im(n, 1, mi); if (!i) return; const a = R(X), b = R(Y + i.y); x.drawImage(i.c, a, b, R(X + T) - a, R(Y + h) - b); };
  const demi = (n, X, Y, h, cote) => { const i = IM.im(n); if (!i) return; const l = i.c.width / 2, a = R(X + cote * T / 2), b = R(Y + i.y); x.drawImage(i.c, cote * l, 0, l, i.c.height, a, b, R(X + (cote + 1) * T / 2) - a, R(Y + h) - b); };
  const bord = (n, X, Y, h, cote) => { const i = IM.im(n); if (!i) return; const a = cote ? R(X + T / 2) : R(X + i.x), b = R(Y + i.y); x.drawImage(i.c, a, b, (cote ? R(X + T / 2 + i.w) : R(X + T / 2)) - a, R(Y + h) - b); };
  const sol = (cx, cy) => {
    const X = cx * T, Y = cy * T, haut = cy === 0 || (cy < ROWS && map[cy - 1][cx] !== 1), g = !G(cx - 1, cy), d = !G(cx + 1, cy), u = hz(cx, cy);
    const n = (haut ? 'sol' : 'ter') + m, v = n + (haut ? (u < .17 ? 1 : 0) : u < .045 ? 2 : u < .22 ? 1 : 0);
    if (!g && !d) { pave(v, X, Y, T, !haut && u > .6); return; }
    if (g) bord(n + 'g', X, Y, T, 0); else demi(n + '0', X, Y, T, 0);
    if (d) bord(n + 'd', X, Y, T, 1); else demi(n + '0', X, Y, T, 1);
  };
  for (let cy = 0; cy < ROWS; cy++) for (let cx = c0; cx <= c1; cx++) {
    const v = map[cy][cx], X = cx * T, Y = cy * T; if (!v) continue;
    if (v === 1) { sol(cx, cy); if (cy > 0 && !map[cy - 1][cx] && hz(cx, 5) < .15) D('dec' + m + (hz(cx, 9) < .5 ? 0 : 1), X + T / 2, Y); }
    else if (v === 2) { pave('p' + m, X, Y, T); if (NOEL && !(cy && map[cy - 1][cx])) D('neige', X + T / 2, Y); }
    else if (v === 3) pave('pics', X, Y, T);
    else {
      const bp = o.bumps.find(b => b.cx === cx && b.cy === cy), YY = Y - (bp ? Math.sin(Math.min(1, bp.t / 180) * Math.PI) * 6 : 0);
      if (bp && bp.coin && bp.t < 420) { const q = bp.t / 420; x.globalAlpha = Math.min(1, 2 - q * 2); D('or' + [0, 1, 2, 3, 2, 1][Math.floor(q * 12) % 6], X + T / 2, Y - 10 - Math.sin(q * 1.9) * 34, 1, Math.floor(q * 12) % 6 > 3); x.globalAlpha = 1; }
      pave(v === 4 ? 'b' + m : v === 5 ? 'bq' : 'bu', X, YY, T);
      if (NOEL && !(cy && map[cy - 1][cx])) D('neige', X + T / 2, YY);
      if (v === 5) { x.fillStyle = 'rgba(255,250,220,' + (.10 + .10 * Math.sin(t / 220)) + ')'; x.fillRect(X + 3, YY + 3, T - 6, T - 6); }
    }
  }
  // sous la dernière ligne : la terre continue jusqu'en bas de l'écran, de plus en plus sombre ; au fond des trous, le noir
  if (fond > bas) {
    const n = Math.min(BH, Math.ceil((fond - bas) / T)), id = m + '|' + k;
    if (id !== blocId) { blocId = id; bloc = document.createElement('canvas'); bloc.width = Math.round(BL * T * k); bloc.height = Math.round(BH * T * k); const b = bloc.getContext('2d'), q = v => Math.round(v * T * k); for (let i = 0; i < BL; i++) for (let j = 0; j < BH; j++) { const u = hz(i, j + 40), t = IM.im('ter' + m + (u < .045 ? 2 : u < .22 ? 1 : 0), 1, u > .6); b.drawImage(t.c, q(i), q(j), q(i + 1) - q(i), q(j + 1) - q(j)); } }
    for (let cx = c0; cx <= c1; cx++) {
      if (map[ROWS - 1][cx] !== 1) continue;
      if (!G(cx - 1, ROWS) || !G(cx + 1, ROWS)) { for (let j = 0; j < n; j++) sol(cx, ROWS + j); continue; }
      let e = cx; while (e < c1 && (e + 1) % BL && map[ROWS - 1][e + 1] === 1 && G(e + 2, ROWS)) e++; // colonnes voisines d'un coup
      const a = R(cx * T), w = R((e + 1) * T) - a, q = bloc.width / BL; x.drawImage(bloc, cx % BL * q, 0, (e - cx + 1) * q, bloc.height * n / BH, a, R(bas), w, R(bas + n * T) - R(bas)); cx = e;
    }
    const g = x.createLinearGradient(0, bas - T, 0, fond), g2 = x.createLinearGradient(0, bas, 0, fond); g.addColorStop(0, 'rgba(20,8,30,0)'); g.addColorStop(1, 'rgba(20,8,30,.42)'); g2.addColorStop(0, 'rgba(0,0,0,.25)'); g2.addColorStop(1, 'rgba(0,0,0,.85)');
    x.fillStyle = g2; for (let cx = c0; cx <= c1; cx++) if (map[ROWS - 1][cx] !== 1) x.fillRect(R(cx * T), bas, R((cx + 1) * T) - R(cx * T), fond - bas);
    x.fillStyle = g; for (let cx = c0; cx <= c1; cx++) if (map[ROWS - 1][cx] === 1) x.fillRect(R(cx * T), bas - T, R((cx + 1) * T) - R(cx * T), fond - bas + T);
  }
  // pièces qui tournent
  for (const c of o.coins) if (!c.got && c.x > cam - 20 && c.x < cam + CW + 20) { const f = Math.floor(t / 95 + c.x / 24) % 6; D('or' + [0, 1, 2, 3, 2, 1][f], c.x, c.y + Math.sin(t / 320 + c.x / 40) * 1.6, 1, f > 3); }
  // arrivée : mât et drapeau, ou château de Lumi
  const F = o.endX + T * 2, y0 = o.flagY + T, f4 = Math.floor(t / 130) % 4;
  if (F > cam - 60 && F < cam + CW + 90) {
    if (o.princess) { D('chateau', F + 46, y0); D('lumi' + (o.state === 'win' ? 2 + Math.floor(t / 260) % 2 : t % 2900 < 170 ? 1 : 0), F - 14, y0); }
    else { D('drv' + f4, F + 3, y0 - 118); D('mat', F + 2, y0); }
  }
  if (o.midCheck) { const X = o.midCheck.x + T; if (X > cam - 40 && X < cam + CW + 40) { D((o.check === o.midCheck ? 'drv' : 'drr') + f4, X + 2, o.midCheck.y + T - 41, .62); D('mat2', X + 1, o.midCheck.y + T); } }
  // gluants
  for (const f of o.foes) { if (f.x < cam - 40 || f.x > cam + CW + 40) continue; ombre(x, f.x + f.w / 2, f.y + f.h, 11); D(f.dead ? 'glu' + m + 'x' : 'glu' + m + Math.floor(t / 130 + f.x / 90) % 4, f.x + f.w / 2, f.y + f.h + .5, 1, f.vx < 0); }
  // Kap touché : il saute en l'air puis tombe
  const q = o.fant; if (q && q.v < 14) { q.v += .5 * Math.min(2, dt / 16.67); q.y += q.v * Math.min(2, dt / 16.67); D('kap_coup', q.x + 7, q.y + 20, 1, q.d < 0); }
  if (o.state !== 'over' && !(o.inv > 0 && Math.floor(o.inv / 4) % 2)) kap(x, o, D, t);
}
function ombre(x, X, Y, r) { x.fillStyle = 'rgba(20,10,30,.20)'; x.beginPath(); x.ellipse(X, Y + .5, r, 2.2, 0, 0, 7); x.fill(); }
function kap(x, { p, state, map, T, cols }, D, t) {
  const X = p.x + p.w / 2, Y = p.y + p.h, g = p.dir < 0, v = Math.abs(p.vx);
  if (p.on && !auSol) tSol = t; auSol = p.on;
  const n = state === 'win' ? 'v' + (1 + Math.floor(t / 280) % 2) : !p.on ? (p.vy < 0 ? 'saut' : 'chute') : v > .35 ? 'c' + Math.floor(p.walk / 7) % 8 : t % 3100 < 140 ? 'rf' : 'r' + (1 + Math.floor(t / 520) % 2);
  // sous un bloc, il se tasse au lieu de passer la tête au travers ; à l'atterrissage, petit rebond
  let s = 1; const cy = Math.floor((p.y - 1) / T);
  for (let cx = Math.floor(p.x / T); cx <= Math.floor((p.x + p.w - 1) / T); cx++) if (cx >= 0 && cx < cols && map[cy] && map[cy][cx] && map[cy][cx] !== 3) s = Math.min(s, Math.max(.68, (Y - (cy + 1) * T) / H));
  const a = (t - tSol) / 150; if (s === 1 && a < 1 && state === 'play') s = 1 - .13 * Math.sin(a * Math.PI);
  if (p.on) ombre(x, X, Y, 9);
  if (s < 1) { x.save(); x.translate(X, Y); x.scale(1 + (1 - s) * .5, s); IM.d(x, 'kap_' + n, 0, .5, 1, g); x.restore(); }
  else D('kap_' + n, X, Y + .5, 1, g);
}
