// Fond pleine page des jeux en 2D : dessiné une seule fois derrière la zone de jeu, à la taille de l'écran (la zone de jeu reste transparente autour du plateau)
import * as ART from './art2d.js';
const glow = (x, cx, cy, r, c) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c); g.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); };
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
