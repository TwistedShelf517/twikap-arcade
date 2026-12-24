// Astro : vaisseaux, ennemis, boss, rochers, bonus, explosions et planètes dessinés avec les images de l'atlas. Rien ici ne touche au jeu.
import { atlas } from './atlas.js';
import POS from './img/astro.json';
import POSN from './img/noel/astro.json';
export const IM = atlas('g/astro.webp', POS, POSN);
const BLANC = 'rgba(255,255,255,.78)', NAV = { eclair: 0, faucon: 1, titan: 2 }, LUM = new Map(); let k = 2, bouts = [], lx = 150, inc = 0, py0 = 0, np = 0;
// sorties des réacteurs, en points à la taille 1 : [x, y, taille de la flamme]
const FEU = [[[0, 16.5, .95]], [[-2.6, 14.2, .80], [2.6, 14.2, .80]], [[-13.6, 17, .95], [0, 16, 1], [13.6, 17, .95]]];
// lueurs, tirs et bulle : peints une fois
function lum(id, w, h, f) { const n = id + '@' + k; let c = LUM.get(n); if (!c) { if (LUM.size > 40) LUM.clear(); c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext('2d'); x.scale(k, k); x.translate(w / 2, h / 2); f(x); LUM.set(n, c); } return c; }
const halo = (x, c, X, Y, r, a = 1) => { const i = lum('h' + c, 40, 40, g => { const q = g.createRadialGradient(0, 0, 0, 0, 0, 20); q.addColorStop(0, c + 'cc'); q.addColorStop(.4, c + '55'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(-20, -20, 40, 40); }); x.globalAlpha = a; x.drawImage(i, X - r, Y - r, r * 2, r * 2); x.globalAlpha = 1; };
export const pret = f => { k = f; return IM.fin(f); };
export function planetes(x, y) { if (y < py0 - 50) np++; py0 = y; IM.d(x, 'pla' + np % 3, [228, 78, 208][np % 3], y); }
export function navire(x, X, Y, s, nom, vie) {
  const i = NAV[nom] ?? 1; if (vie) { IM.d(x, 'nav' + i, X, Y, i === 2 ? .34 : .40); return; }
  inc += (Math.max(-1, Math.min(1, (X - lx) / 5)) - inc) * .25; lx = X; const t = performance.now(), f = Math.floor(t / 42) % 3; // il s'incline dans les virages
  x.save(); x.translate(X, Y); x.rotate(inc * .10); x.scale(1 - Math.abs(inc) * .16, 1);
  for (const [a, b, q] of FEU[i]) { halo(x, i ? '#ff9a2e' : '#39d0ff', a * s, (b + 5) * s, 11 * q * s); IM.d(x, (i ? 'fo' : 'fc') + (f + (a > 0)) % 3, a * s, (b - 1.5) * s, Math.round(q * s * 20) / 20); }
  IM.d(x, 'nav' + i, 0, 0, s); x.restore();
}
export function ennemi(x, e) {
  const hit = e.hit > 0 ? BLANC : ''; e.hit -= 16; const t = performance.now();
  if (e.type === 'rock') { const v = Math.floor(e.shape[0] * 997) % 5; x.save(); x.translate(e.x, e.y); x.rotate(e.rot); IM.d(x, 'roc' + v, 0, 0, Math.round(e.r) / 20, false, hit); x.restore(); return; }
  if (e.type === 'cruiser') { IM.d(x, 'e_cruiser', e.x, e.y, 1, false, hit); x.fillStyle = '#1b2030'; x.beginPath(); x.roundRect(e.x - 21, e.y - e.r - 11, 42, 6, 3); x.fill(); x.fillStyle = '#ff4d6d'; x.beginPath(); x.roundRect(e.x - 20, e.y - e.r - 10, Math.max(4, 40 * Math.max(0, e.hp / e.mhp)), 4, 2); x.fill(); return; }
  x.save(); x.translate(e.x, e.y);
  if (e.type === 'drone') x.rotate(Math.sin(t / 260 + e.ox) * .22);
  else if (e.type === 'diver') { x.rotate(Math.atan2(e.vy || 1, e.vx || 0) - Math.PI / 2); if (e.phase) { x.save(); x.rotate(Math.PI); IM.d(x, 'fo' + Math.floor(t / 42) % 3, 0, 10, 1); x.restore(); } }
  else if (e.type === 'fighter') x.rotate(Math.cos(e.t * .006) * -.22);
  IM.d(x, 'e_' + e.type, 0, 0, 1, false, hit); x.restore();
}
export function boss(x, b, n) {
  const t = performance.now(), hit = b.hit > 0 ? BLANC : b.hp < b.max / 2 && Math.floor(t / 160) % 4 === 0 ? 'rgba(255,60,40,.30)' : ''; b.hit -= 16; n %= 3;
  halo(x, ['#8b5cff', '#ff5a5a', '#ffb02e'][n], b.x, b.y, 78, .55 + .15 * Math.sin(t / 300)); x.save(); x.translate(b.x, b.y + Math.sin(t / 420) * 1.5); x.rotate(Math.sin(t / 700) * .035); IM.d(x, 'boss' + n, 0, 0, 1, false, hit); x.restore();
}
export function bonus(x, p) { const i = 'SLMBX+'.indexOf(p.t), t = performance.now(); halo(x, ['#ff4f9a', '#ff5a5a', '#ffa52e', '#3cc8ff', '#ffd83a', '#4fe08a'][i], p.x, p.y, 23 + 2 * Math.sin(t / 180)); IM.d(x, 'bon' + i, p.x, p.y + Math.sin(t / 240 + p.x) * 1.2); }
export function tirEnnemi(x, b) { const i = lum('orbe', 20, 20, g => { const q = g.createRadialGradient(0, 0, 0, 0, 0, 10); q.addColorStop(0, 'rgba(255,70,140,.9)'); q.addColorStop(1, 'rgba(255,70,140,0)'); g.fillStyle = q; g.fillRect(-10, -10, 20, 20); g.fillStyle = '#7a0f3c'; g.beginPath(); g.arc(0, 0, 5.2, 0, 7); g.fill(); g.fillStyle = '#ff4f93'; g.beginPath(); g.arc(0, 0, 4.3, 0, 7); g.fill(); g.fillStyle = '#ffe3ef'; g.beginPath(); g.arc(-.8, -.9, 2.1, 0, 7); g.fill(); }), r = b.r * 2.4; x.drawImage(i, b.x - r, b.y - r, r * 2, r * 2); }
export function tir(x, b) {
  const i = lum('tir', 14, 24, g => { const q = g.createLinearGradient(0, -11, 0, 11); q.addColorStop(0, 'rgba(90,220,255,.95)'); q.addColorStop(1, 'rgba(60,150,255,0)'); g.shadowColor = '#46d5ff'; g.shadowBlur = 5 * k; g.fillStyle = q; g.beginPath(); g.roundRect(-2.4, -9, 4.8, 18, 2.4); g.fill(); g.shadowBlur = 0; g.fillStyle = '#f2fdff'; g.beginPath(); g.roundRect(-1.2, -8, 2.4, 11, 1.2); g.fill(); });
  if (Math.abs(b.vx) < .2) x.drawImage(i, b.x - 7, b.y - 12, 14, 24); else { x.save(); x.translate(b.x, b.y); x.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2); x.drawImage(i, -7, -12, 14, 24); x.restore(); }
}
export function missile(x, m) { x.save(); x.translate(m.x, m.y); x.rotate(Math.atan2(m.vy, m.vx) + Math.PI / 2); IM.d(x, 'fo' + Math.floor(performance.now() / 42 + m.x) % 3, 0, 5, .55); IM.d(x, 'missile', 0, 0); x.restore(); }
export function bulle(x, X, Y, r, fin) {
  const i = lum('bulle', 80, 80, g => { const q = g.createRadialGradient(0, 0, 24, 0, 0, 38); q.addColorStop(0, 'rgba(90,210,255,.04)'); q.addColorStop(.75, 'rgba(90,210,255,.26)'); q.addColorStop(1, 'rgba(190,245,255,.95)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 38, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineCap = 'round'; g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, 30, 3.5, 4.5); g.stroke(); g.beginPath(); g.arc(0, 0, 30, 4.75, 4.9); g.stroke(); }), q = r + Math.sin(performance.now() / 130) * .8;
  x.globalAlpha = fin ? .3 : 1; x.drawImage(i, X - q, Y - q, q * 2, q * 2); x.globalAlpha = 1;
}
export function laser(x, X, y0, y1, w) {
  const i = lum('laser', 48, 4, g => { const q = g.createLinearGradient(-24, 0, 24, 0); for (const [a, c] of [[0, 'rgba(255,50,110,0)'], [.22, 'rgba(255,50,110,.30)'], [.36, 'rgba(255,90,140,.85)'], [.43, '#fff'], [.57, '#fff'], [.64, 'rgba(255,90,140,.85)'], [.78, 'rgba(255,50,110,.30)'], [1, 'rgba(255,50,110,0)']]) q.addColorStop(a, c); g.fillStyle = q; g.fillRect(-24, -2, 48, 4); }), l = w * (1.75 + .18 * Math.sin(performance.now() / 45));
  x.drawImage(i, X - l, y0, l * 2, Math.max(0, y1 - y0)); halo(x, '#ff6a9a', X, y1 + 1, w * 2.1); if (y0 > 0) { halo(x, '#ffd0de', X, y0, w * 2.6); halo(x, '#ff4d86', X, y0, w * 3.6, .7); }
}
// petite image d'un vaisseau pour le menu
export function vignette(nom) { const [a, b, w, h] = POS.i['nav' + (NAV[nom] ?? 1)], q = 2.2; return '<i style="display:block;margin:0 auto 5px;width:' + w / q + 'px;height:' + h / q + 'px;background:url(g/astro.webp) ' + -a / q + 'px ' + -b / q + 'px/' + POS.l / q + 'px auto no-repeat"></i>'; }
// explosions : une suite de 7 images, taille selon la cible ; plusieurs à la suite pour un boss
export function boum(X, Y, r, n = 1) { const t = performance.now(); for (let i = 0; i < n; i++) bouts.push({ x: X + (i ? (Math.random() - .5) * r * 2.6 : 0), y: Y + (i ? (Math.random() - .5) * r * 1.4 : 0), t: t + i * 110, s: Math.round(Math.max(.6, Math.min(2.6, r / 12)) * 5) / 5, a: Math.random() * 6 }); if (bouts.length > 40) bouts.splice(0, bouts.length - 40); }
export function explosions(x) {
  const t = performance.now(); bouts = bouts.filter(b => t - b.t < 380);
  for (const b of bouts) { const q = (t - b.t) / 380; if (q < 0) continue; if (q < .45) halo(x, '#ffb03a', b.x, b.y, 34 * b.s, .8 - q * 1.7); x.save(); x.translate(b.x, b.y); x.rotate(b.a); IM.d(x, 'boum' + Math.min(6, Math.floor(q * 7)), 0, 0, b.s); x.restore(); }
}
