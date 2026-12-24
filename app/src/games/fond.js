// Fond pleine page des jeux en 2D : dessiné une seule fois derrière la zone de jeu, à la taille de l'écran (la zone de jeu reste transparente autour du plateau)
import * as ART from './art2d.js';
import { NOEL } from './noel.js';
const glow = (x, cx, cy, r, c) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c); g.addColorStop(1, c[0] === '#' ? c.slice(0, 7) + '00' : c.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); };
const hasard = sd => () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const boule = (x, r, a, b, c) => { const g = x.createRadialGradient(-r * .38, -r * .42, r * .08, 0, 0, r * 1.02); g.addColorStop(0, a); g.addColorStop(.55, b); g.addColorStop(1, c); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); };
const FONDS = {
  bblast(x, w, h) { // espace « bonbon » : nébuleuses, étoiles, planète à anneau, lune
    const R = hasard(11), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d1857'); g.addColorStop(.5, '#38277f'); g.addColorStop(1, '#54308f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (const [a, b, r, c] of [[.85, .2, .6, 'rgba(255,79,216,.2)'], [.1, .78, .65, 'rgba(0,229,255,.15)'], [.5, .5, .7, 'rgba(150,110,255,.14)'], [.2, .1, .4, 'rgba(110,90,255,.22)']]) glow(x, w * a, h * b, w * r, c);
    for (let i = 0; i < 26; i++) { const t = i / 26; glow(x, w * (t * 1.25 - .1) + (R() - .5) * 60, h * (.62 - t * .36) + (R() - .5) * 60, 26 + R() * 46, 'rgba(255,190,255,.035)'); } // voie lactée
    for (let i = 0; i < w * h / 1500; i++) { const a = R(); x.fillStyle = `rgba(255,255,255,${.12 + a * .55})`; x.beginPath(); x.arc(R() * w, R() * h, .4 + a * a * 1.1, 0, 7); x.fill(); }
    // planète à anneau, à moitié hors de l'écran
    const pr = Math.min(58, w * .14), anneau = (a, b) => { for (const [k, l, c] of [[1.95, 3, 'rgba(255,214,170,.5)'], [1.75, 6, 'rgba(255,182,132,.62)'], [1.52, 3, 'rgba(255,160,120,.42)']]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.ellipse(0, 0, pr * k, pr * k * .25, 0, a, b); x.stroke(); } };
    x.save(); x.translate(w * .045, h * .165); x.rotate(-.35); glow(x, 0, 0, pr * 2.1, 'rgba(255,150,120,.2)'); anneau(Math.PI, 2 * Math.PI); boule(x, pr, '#ffd0a0', '#f0726a', '#7d2c5c');
    x.save(); x.beginPath(); x.arc(0, 0, pr, 0, 7); x.clip(); for (const [y, l, c] of [[-.5, .12, 'rgba(255,235,210,.22)'], [-.12, .2, 'rgba(140,40,80,.22)'], [.3, .1, 'rgba(255,220,190,.18)'], [.55, .16, 'rgba(110,30,70,.25)']]) { x.fillStyle = c; x.beginPath(); x.ellipse(0, pr * y, pr * 1.1, pr * l, 0, 0, 7); x.fill(); } x.restore();
    anneau(0, Math.PI); x.restore();
    // lune
    const mr = Math.min(40, w * .1); x.save(); x.translate(w * .95, h * .835); glow(x, 0, 0, mr * 2, 'rgba(120,200,255,.26)'); boule(x, mr, '#c9f2ff', '#6aa7ee', '#27408f');
    x.save(); x.beginPath(); x.arc(0, 0, mr, 0, 7); x.clip(); for (const [a, b, r] of [[-.4, .1, .2], [-.05, -.45, .13], [.1, .35, .24], [-.5, .6, .14], [.35, -.1, .12]]) { x.fillStyle = 'rgba(30,60,140,.35)'; x.beginPath(); x.arc(mr * a, mr * b, mr * r, 0, 7); x.fill(); x.strokeStyle = 'rgba(230,248,255,.35)'; x.lineWidth = 1; x.beginPath(); x.arc(mr * a, mr * b, mr * r, .3, 2.2); x.stroke(); } x.restore(); x.restore();
  },
  arrows(x, w, h) { // mur d'ardoise éclairé par le haut
    ART.slate(x, 0, 0, w, h, { tint: '#1b1f2c' }); glow(x, w / 2, h * .08, w * .9, 'rgba(150,165,255,.13)');
    const v = x.createLinearGradient(0, h * .7, 0, h); v.addColorStop(0, 'rgba(8,10,18,0)'); v.addColorStop(1, 'rgba(8,10,18,.55)'); x.fillStyle = v; x.fillRect(0, h * .7, w, h * .3);
  },
  p4(x, w, h) { // fête foraine le soir : grande roue et chapiteaux en ombre, guirlandes d'ampoules
    const R = hasard(31), g = x.createLinearGradient(0, 0, 0, h), m = Math.min(w, h), AMP = ['#ffd83a', '#ff5d7a', '#4fd0ff', '#7ee08a', '#ffa14a']; g.addColorStop(0, '#0f1645'); g.addColorStop(.55, '#2b2a7c'); g.addColorStop(.86, '#5a3590'); g.addColorStop(1, '#2a1b57'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 3200; i++) { x.fillStyle = `rgba(255,255,255,${.1 + R() * .4})`; x.beginPath(); x.arc(R() * w, R() * h * .55, .5 + R() * .7, 0, 7); x.fill(); }
    glow(x, w * .5, h * .9, w * .75, 'rgba(255,150,120,.22)');
    const ampoule = (X, Y, r, c) => { glow(x, X, Y, r * 5, c + '55'); x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.arc(X - r * .3, Y - r * .35, r * .35, 0, 7); x.fill(); };
    // grande roue
    const rx = w * .8, ry = h - m * .42, rr = m * .33; x.strokeStyle = 'rgba(24,16,72,.75)'; x.lineCap = 'round'; x.lineWidth = 7; x.beginPath(); x.moveTo(rx - rr * .5, h); x.lineTo(rx, ry); x.lineTo(rx + rr * .5, h); x.stroke(); x.lineWidth = 4; for (const k of [1, .86]) { x.beginPath(); x.arc(rx, ry, rr * k, 0, 7); x.stroke(); }
    x.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .2, X = rx + Math.cos(a) * rr, Y = ry + Math.sin(a) * rr; x.beginPath(); x.moveTo(rx, ry); x.lineTo(X, Y); x.stroke(); x.fillStyle = 'rgba(24,16,72,.85)'; x.beginPath(); x.roundRect(X - 8, Y + 2, 16, 12, [3, 3, 6, 6]); x.fill(); ampoule(X, Y, 2, AMP[i % 5]); }
    // chapiteaux
    for (const [a, l, t] of [[.1, .34, .2], [.42, .26, .14]]) { const X = w * a, L = m * l, T = m * t, y = h - T; x.fillStyle = 'rgba(28,18,80,.92)'; x.beginPath(); x.moveTo(X, y - T * .75); x.quadraticCurveTo(X + L * .2, y - T * .2, X + L * .56, y); x.lineTo(X + L * .5, h); x.lineTo(X - L * .5, h); x.lineTo(X - L * .56, y); x.quadraticCurveTo(X - L * .2, y - T * .2, X, y - T * .75); x.fill(); x.fillStyle = 'rgba(255,120,150,.10)'; for (const k of [-.36, 0, .36]) { x.beginPath(); x.moveTo(X, y - T * .7); x.lineTo(X + L * (k + .1), y); x.lineTo(X + L * (k + .1), h); x.lineTo(X + L * (k - .1), h); x.lineTo(X + L * (k - .1), y); x.fill(); } x.strokeStyle = 'rgba(24,16,72,.9)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, y - T * .75); x.lineTo(X, y - T); x.stroke(); x.fillStyle = '#ff5d7a'; x.beginPath(); x.moveTo(X, y - T); x.lineTo(X + 12, y - T + 4); x.lineTo(X, y - T + 8); x.fill(); }
    // guirlandes
    const creux = Math.max(14, Math.min(44, (h - 560) * .14)); for (const [y0, f, d] of [[56, creux, 0], [61, creux * 1.35, 2]]) { const Y = t => y0 + Math.sin(Math.PI * ((t * 2) % 1)) * f, n = Math.max(12, Math.round(w / 30)); x.strokeStyle = 'rgba(10,8,40,.8)'; x.lineWidth = 1.6; x.beginPath(); for (let i = 0; i <= 80; i++) x.lineTo(w * i / 80, Y(Math.min(.9999, i / 80))); x.stroke(); for (let i = 0; i < n; i++) { const t = (i + .5) / n; ampoule(w * t, Y(t) + 4, 3.2, AMP[(i + d) % 5]); } }
  },
  potions(x, w, h) { // atelier d'alchimiste la nuit : mur de pierre, fenêtre en arc sur la lune, lanterne
    const R = hasard(23), g = x.createLinearGradient(0, 0, 0, h), H = 36; g.addColorStop(0, '#40237a'); g.addColorStop(.5, '#2f185f'); g.addColorStop(1, '#190b38'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += H) for (let X = -R() * 60; X < w;) { const l = 54 + R() * 46, a = R(); x.fillStyle = a > .5 ? `rgba(200,160,255,${.02 + a * .035})` : `rgba(10,2,40,${.05 + a * .16})`; x.beginPath(); x.roundRect(X + 1.5, y + 1.5, l - 3, H - 3, 7); x.fill(); x.strokeStyle = 'rgba(14,4,44,.38)'; x.lineWidth = 2; x.stroke(); x.strokeStyle = 'rgba(214,180,255,.07)'; x.lineWidth = 1; x.beginPath(); x.moveTo(X + 8, y + 3); x.lineTo(X + l - 8, y + 3); x.stroke(); X += l; }
    // fenêtre
    const L = Math.min(84, w * .22), T = L * 1.35, X = w * .2, Y = Math.max(66, h * .1), arc = q => { x.beginPath(); x.moveTo(X - L / 2 - q, Y + T + q); x.lineTo(X - L / 2 - q, Y + L / 2); x.arc(X, Y + L / 2, L / 2 + q, Math.PI, 0); x.lineTo(X + L / 2 + q, Y + T + q); x.closePath(); };
    glow(x, X, Y + T / 2, L * 1.7, 'rgba(120,170,255,.20)'); arc(8); x.fillStyle = '#1d0d42'; x.fill(); arc(5); x.fillStyle = '#54398c'; x.fill(); arc(0); x.save(); x.clip(); const c = x.createLinearGradient(0, Y, 0, Y + T); c.addColorStop(0, '#16205e'); c.addColorStop(1, '#4a57a8'); x.fillStyle = c; x.fillRect(X - L, Y, L * 2, T); for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(X + (R() - .5) * L, Y + R() * T * .7, 1.3, 1.3); } x.save(); x.translate(X + L * .12, Y + T * .36); boule(x, L * .17, '#fffbe0', '#ffe9a0', '#e2b45c'); x.restore(); x.restore();
    x.strokeStyle = '#1d0d42'; x.lineWidth = 4; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y + T); x.moveTo(X - L / 2, Y + T * .58); x.lineTo(X + L / 2, Y + T * .58); x.stroke(); x.fillStyle = '#6a4aa6'; x.beginPath(); x.roundRect(X - L / 2 - 14, Y + T + 4, L + 28, 9, 3); x.fill();
    // lanterne
    const a = w * .82, b = Math.max(104, h * .155); glow(x, a, b, Math.min(190, w * .5), 'rgba(255,170,70,.30)'); x.strokeStyle = '#1a0b34'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(a, 0); x.lineTo(a, b - 24); x.stroke(); x.fillStyle = '#1a0b34'; x.beginPath(); x.moveTo(a, b - 28); x.lineTo(a + 16, b - 15); x.lineTo(a - 16, b - 15); x.fill(); x.beginPath(); x.roundRect(a - 14, b + 15, 28, 6, 2); x.fill(); const f = x.createRadialGradient(a, b + 3, 1, a, b, 17); f.addColorStop(0, '#fff6cf'); f.addColorStop(.45, '#ffc65a'); f.addColorStop(1, '#d9701e'); x.fillStyle = f; x.beginPath(); x.roundRect(a - 11, b - 15, 22, 30, 4); x.fill(); x.fillStyle = '#1a0b34'; for (const q of [-12, -1.2, 9.6]) x.fillRect(a + q, b - 15, 2.4, 30);
    const v = x.createLinearGradient(0, h * .72, 0, h); v.addColorStop(0, 'rgba(12,4,32,0)'); v.addColorStop(1, 'rgba(12,4,32,.6)'); x.fillStyle = v; x.fillRect(0, h * .72, w, h * .28);
  },
};
let fait = '';
export function fondPage(id, el) {
  if (NOEL) { el.classList.toggle('pnoel', !!id && id !== 'social' && id !== 'settings'); return; } // le paysage du jour, derrière tous les jeux
  let c = document.getElementById('fondp'); const f = FONDS[id], w = el.clientWidth, h = el.clientHeight, cle = id + w + 'x' + h;
  if (!f || !w) { if (c) { c.hidden = true; c.width = c.height = 1; } fait = ''; return; }
  if (cle === fait) return;
  if (!c) { c = document.createElement('canvas'); c.id = 'fondp'; el.prepend(c); }
  const k = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(w * k); c.height = Math.round(h * k); c.hidden = false;
  const x = c.getContext('2d', { alpha: false }); x.scale(k, k); f(x, w, h); fait = cle;
}
