// Dessins 2D « réalistes » partagés : blocs vernis, herbe, espace, bois, pierre, verre…
// Tout est pré-dessiné une fois dans des canvas hors écran (à la résolution réelle de l'écran), puis recopié : rapide sur téléphone.
import { cube } from './cube.js';
const cache = new Map();
const dprOf = ctx => { try { const t = ctx.getTransform(); return Math.max(1, Math.min(4, Math.hypot(t.a, t.b))); } catch (e) { return 2; } };
function off(key, w, h, k, draw) {
  const id = key + '|' + w + 'x' + h + '@' + k;
  let c = cache.get(id); if (c) return c;
  c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
  const x = c.getContext('2d'); x.scale(k, k); draw(x, w, h);
  if (cache.size > 400) cache.clear();
  cache.set(id, c); return c;
}
let sd = 1; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const seed = s => { sd = (Math.abs(s | 0) % 2147483646) + 1; };
import { NOEL } from './noel.js';
export const hex = (c, k) => { // éclaircir (k>0) / assombrir (k<0) une couleur #rrggbb
  const n = parseInt(c.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const f = v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k));
  return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
};

export const hslHex = (h, s, l) => { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))); return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join(''); };

// Bloc vernis : biseau, dégradé, reflet brillant, ombre portée douce
export function gem(ctx, X, Y, s, col, o = {}) {
  const k = dprOf(ctx), r = o.r ?? .2, cu = cube(col, Math.round(s), k, o.flat); if (cu) { ctx.drawImage(cu, X, Y, s, s); return; } // dessin ci-dessous : seulement si l'image manque
  const im = off('gem' + col + r + (o.flat ? 'f' : ''), s, s, k, (x, w) => {
    const p = Math.max(1, w * .045), q = w - 2 * p, rr = w * r;
    // ombre
    x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.roundRect(p + w * .03, p + w * .06, q, q, rr); x.fill();
    // corps
    const g = x.createLinearGradient(0, p, 0, p + q); g.addColorStop(0, hex(col, .28)); g.addColorStop(.5, col); g.addColorStop(1, hex(col, -.35));
    x.fillStyle = g; x.beginPath(); x.roundRect(p, p, q, q, rr); x.fill();
    // biseau intérieur
    const e = w * .12; x.lineWidth = Math.max(1, w * .05);
    const gb = x.createLinearGradient(p, p, p + q, p + q); gb.addColorStop(0, 'rgba(255,255,255,.55)'); gb.addColorStop(.5, 'rgba(255,255,255,0)'); gb.addColorStop(1, 'rgba(0,0,0,.35)');
    x.strokeStyle = gb; x.beginPath(); x.roundRect(p + x.lineWidth / 2, p + x.lineWidth / 2, q - x.lineWidth, q - x.lineWidth, rr * .85); x.stroke();
    // facette centrale légèrement bombée
    const gc = x.createRadialGradient(p + q * .38, p + q * .32, q * .05, p + q * .5, p + q * .5, q * .75); gc.addColorStop(0, 'rgba(255,255,255,.28)'); gc.addColorStop(.6, 'rgba(255,255,255,0)'); gc.addColorStop(1, 'rgba(0,0,0,.18)');
    x.fillStyle = gc; x.beginPath(); x.roundRect(p + e, p + e, q - 2 * e, q - 2 * e, rr * .6); x.fill();
    if (!o.flat) { // reflet
      x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(p + q * .32, p + q * .2, q * .2, q * .07, -.35, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(p + q * .76, p + q * .2, q * .035, 0, 7); x.fill();
    }
    x.strokeStyle = hex(col, -.55); x.lineWidth = Math.max(.6, w * .02); x.beginPath(); x.roundRect(p, p, q, q, rr); x.stroke();
  });
  ctx.drawImage(im, X, Y, s, s);
}

// Pelouse réaliste (brins d'herbe, bandes de tonte, petites fleurs)
export function grass(ctx, X, Y, w, h, o = {}) {
  const k = dprOf(ctx);
  const im = off('grass' + (o.dark ? 'd' : '') + (o.cell || 0), w, h, k, (x) => {
    seed(42); const base = NOEL ? o.dark ? [176, 200, 226] : [214, 229, 244] : o.dark ? [44, 92, 46] : [70, 132, 52];
    x.fillStyle = `rgb(${base})`; x.fillRect(0, 0, w, h);
    if (o.cell) for (let i = 0; i < w / o.cell; i++) for (let j = 0; j < h / o.cell; j++) if ((i + j) % 2) { x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(i * o.cell, j * o.cell, o.cell, o.cell); }
    for (let i = 0; i < w * h / 9; i++) { const px = R() * w, py = R() * h, l = 2 + R() * 5, d = (R() - .5) * 46; x.strokeStyle = `rgba(${base[0] + d},${base[1] + d * 1.3},${base[2] + d * .6},.7)`; x.lineWidth = .7 + R() * .7; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - .5) * 2.5, py - l); x.stroke(); }
    for (let i = 0; i < w * h / 900; i++) { x.fillStyle = R() < .5 ? 'rgba(255,255,240,.8)' : 'rgba(250,215,90,.8)'; x.beginPath(); x.arc(R() * w, R() * h, .9, 0, 7); x.fill(); }
    const v = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.4)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
  });
  ctx.drawImage(im, X, Y, w, h);
}

// Ciel étoilé avec nébuleuses et poussière
export function space(ctx, X, Y, w, h, o = {}) {
  const k = dprOf(ctx);
  const im = off('space' + (o.v || 0), w, h, k, (x) => {
    seed(7 + (o.v || 0) * 13);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#05060f'); g.addColorStop(1, '#0b0f24'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const neb = [['rgba(120,60,200,', .55, .3], ['rgba(40,120,220,', .3, .65], ['rgba(220,70,120,', .75, .75], ['rgba(40,180,170,', .2, .2]];
    for (const [c, nx, ny] of neb) for (let i = 0; i < 9; i++) { const cx = (nx + (R() - .5) * .35) * w, cy = (ny + (R() - .5) * .3) * h, r = (.12 + R() * .2) * Math.max(w, h), gr = x.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, c + (.1 + R() * .1) + ')'); gr.addColorStop(1, c + '0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }
    for (let i = 0; i < w * h / 60; i++) { const a = R(); x.fillStyle = `rgba(255,255,255,${a * a * .9})`; x.fillRect(R() * w, R() * h, a > .95 ? 1.6 : .8, a > .95 ? 1.6 : .8); }
    for (let i = 0; i < 14; i++) { const sx = R() * w, sy = R() * h, s2 = 1 + R() * 1.5, gr = x.createRadialGradient(sx, sy, 0, sx, sy, s2 * 5); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.2, 'rgba(200,220,255,.35)'); gr.addColorStop(1, 'rgba(200,220,255,0)'); x.fillStyle = gr; x.beginPath(); x.arc(sx, sy, s2 * 5, 0, 7); x.fill(); x.strokeStyle = 'rgba(220,235,255,.45)'; x.lineWidth = .6; x.beginPath(); x.moveTo(sx - s2 * 6, sy); x.lineTo(sx + s2 * 6, sy); x.moveTo(sx, sy - s2 * 6); x.lineTo(sx, sy + s2 * 6); x.stroke(); }
  });
  ctx.drawImage(im, X, Y, w, h);
}

// Planche de bois vernie (étagères, plateaux)
export function wood(ctx, X, Y, w, h, o = {}) {
  const k = dprOf(ctx);
  const im = off('wood' + (o.dark ? 'd' : ''), w, h, k, (x) => {
    seed(3); const b = o.dark ? [62, 38, 24] : [128, 82, 46];
    x.fillStyle = `rgb(${b})`; x.fillRect(0, 0, w, h);
    const pl = o.plank || 46;
    for (let py = 0; py < h; py += pl) {
      const t = (R() - .5) * 30; x.fillStyle = `rgba(${b[0] + t},${b[1] + t * .7},${b[2] + t * .5},1)`; x.fillRect(0, py, w, pl);
      for (let i = 0; i < 26; i++) { const yy = py + R() * pl, a = .05 + R() * .12; x.strokeStyle = R() < .5 ? `rgba(0,0,0,${a})` : `rgba(255,220,180,${a * .7})`; x.lineWidth = .6 + R() * 1.4; x.beginPath(); x.moveTo(0, yy); for (let xx = 0; xx < w + 20; xx += 20) x.lineTo(xx, yy + Math.sin(xx * .03 + i) * 1.6); x.stroke(); }
      if (R() < .6) { const kx = R() * w, ky = py + pl * (.3 + R() * .4); x.strokeStyle = 'rgba(40,20,10,.35)'; for (let r = 2; r < 9; r += 2) { x.beginPath(); x.ellipse(kx, ky, r * 1.8, r * .6, 0, 0, 7); x.stroke(); } }
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, py + pl - 1.5, w, 1.5); x.fillStyle = 'rgba(255,230,200,.12)'; x.fillRect(0, py, w, 1);
    }
    const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(255,255,255,.06)'); v.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
  });
  ctx.drawImage(im, X, Y, w, h);
}

// Ardoise / pierre sombre (fonds de plateaux)
export function slate(ctx, X, Y, w, h, o = {}) {
  const k = dprOf(ctx), tint = o.tint || '#1d2333';
  const im = off('slate' + tint, w, h, k, (x) => {
    seed(11); x.fillStyle = tint; x.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 25; i++) { const a = R() * .08; x.fillStyle = R() < .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.5})`; x.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); }
    for (let i = 0; i < 8; i++) { x.strokeStyle = 'rgba(255,255,255,.035)'; x.lineWidth = 1; x.beginPath(); let px = R() * w, py = R() * h; x.moveTo(px, py); for (let j = 0; j < 6; j++) { px += (R() - .5) * 60; py += (R() - .5) * 60; x.lineTo(px, py); } x.stroke(); }
    const v = x.createRadialGradient(w / 2, h * .4, Math.min(w, h) * .2, w / 2, h / 2, Math.max(w, h) * .8); v.addColorStop(0, 'rgba(255,255,255,.05)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
  });
  ctx.drawImage(im, X, Y, w, h);
}

// Rocher texturé (vu de dessus, éclairé en haut à gauche)
export function rock(ctx, X, Y, s, v = 0) {
  const k = dprOf(ctx);
  const im = off('rock' + (v % 4), s, s, k, (x, w) => {
    seed(5 + v * 31); const pts = [], n = 9; for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = w * (.36 + R() * .1); pts.push([w / 2 + Math.cos(a) * r, w * .52 + Math.sin(a) * r * .9]); }
    const path = () => { x.beginPath(); pts.forEach((p, i) => { const q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; i ? x.quadraticCurveTo(p[0], p[1], mx, my) : x.moveTo(mx, my); }); x.closePath(); };
    x.save(); x.translate(w * .04, w * .07); path(); x.fillStyle = 'rgba(0,0,0,.35)'; x.fill(); x.restore();
    path(); const g = x.createRadialGradient(w * .38, w * .34, w * .05, w * .5, w * .55, w * .55); g.addColorStop(0, '#a8a29e'); g.addColorStop(.55, '#6b6560'); g.addColorStop(1, '#3f3a36'); x.fillStyle = g; x.fill();
    x.save(); path(); x.clip(); for (let i = 0; i < 70; i++) { const a = R() * .25; x.fillStyle = R() < .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; x.fillRect(R() * w, R() * w, 1 + R() * 2.5, 1 + R() * 2); }
    x.strokeStyle = 'rgba(30,26,24,.5)'; x.lineWidth = Math.max(.6, w * .015); for (let i = 0; i < 3; i++) { x.beginPath(); let px = w * (.3 + R() * .4), py = w * (.3 + R() * .4); x.moveTo(px, py); for (let j = 0; j < 3; j++) { px += (R() - .5) * w * .25; py += (R() - .5) * w * .25; x.lineTo(px, py); } x.stroke(); }
    if (R() < .7) { x.fillStyle = 'rgba(90,140,60,.55)'; x.beginPath(); x.ellipse(w * (.35 + R() * .3), w * .7, w * .12, w * .05, 0, 0, 7); x.fill(); }
    x.restore();
  });
  ctx.drawImage(im, X, Y, s, s);
}

// Motif d'écailles (pour remplir/tracer un corps de serpent ou de lézard)
export function scales(ctx, col) {
  const k = dprOf(ctx), s = 10;
  const im = off('scales' + col, s, s, k, (x, w) => {
    x.fillStyle = col; x.fillRect(0, 0, w, w);
    const d = (cx, cy) => { const g = x.createRadialGradient(cx - 1, cy - 1.5, .3, cx, cy, w * .45); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.7, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, w * .42, 0, 7); x.fill(); };
    d(w / 2, w * .3); d(0, w * .8); d(w, w * .8);
  });
  const p = ctx.createPattern(im, 'repeat'); try { p.setTransform(new DOMMatrix([1 / k, 0, 0, 1 / k, 0, 0])); } catch (e) {}
  return p;
}
