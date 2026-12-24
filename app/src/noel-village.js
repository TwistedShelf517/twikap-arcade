// Villages de TwikapMaster à Noël : la neige est posée par le téléphone sur les îles et les bâtiments des 40 villages. Rien de plus à télécharger, et les images d'origine ne bougent pas.
const R = new Map(), EN = new Map(), FAIT = new Set(); // image d'origine → image enneigée ; calculs en cours ; images déjà faites
const lisse = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };

// bâtiments : une couche de neige sur chaque bord tourné vers le haut
export function toits(a, w, h, ep = h * .046, trait = h * .008) {
  for (let x = 0; x < w; x++) {
    const e = ep * (1 + .35 * Math.sin(x * .16 * 384 / w) + .25 * Math.sin(x * .066 * 384 / w + 1));
    for (let y = 0; y < h; y++) {
      if (a[(y * w + x) * 4 + 3] < 128) continue; let z = y; while (z < h && a[(z * w + x) * 4 + 3] >= 128) z++;
      const t = Math.min(e, (z - y - trait) * .5); if (t > 2) for (let q = 0; q < t + 5 && y + trait + q < z; q++) {
        const i = ((y + trait + q | 0) * w + x) * 4, k = Math.min(1, q + .4) * Math.min(1, Math.max(0, t - q)), f = q / t, o = 1 - .30 * (1 - k) * (q > t - 1 ? 1 - Math.max(0, q - t) / 5 : 0);
        for (let c = 0; c < 3; c++) a[i + c] = a[i + c] * o * (1 - k) + (255 - f * [52, 28, 5][c]) * k;
      }
      y = z;
    }
  }
}
// îles : l'herbe devient de la neige, et des congères couvrent le reste du plateau sans toucher aux 5 terrains (P : leurs places, en % de l'image)
export function ile(a, w, h, P) {
  const n = (x, y) => Math.sin(x * 9.1 + y * 5.3) * .5 + Math.sin(x * 21.7 - y * 13.9 + 2) * .3 + Math.sin(x * 43.3 + y * 37.1) * .2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, r = a[i], g = a[i + 1], b = a[i + 2], u = x / w, v = y / h, mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0, l = (r * .3 + g * .59 + b * .11) / 255;
    let k = g > r * .93 && g > b * 1.12 && sat > .22 ? lisse(.20, .42, sat) * .92 : 0; // verdure
    const du = (u - .5) / .47, dv = (v - .575) / .245, d = du * du + dv * dv;
    if (d < 1) { let m = 1; for (const p of P) { const X = (u - p[0] / 100) / .095, Y = (v - p[1] / 100 - .012) / .036, q = X * X + Y * Y; if (q < 1.6) m = Math.min(m, lisse(1.05, 1.6, q)); } k = Math.max(k * (m < 1 ? .35 + .65 * m : 1), m * (1 - lisse(.78, 1, d)) * lisse(-.25, .35, n(u * 1.1, v * 2.2)) * .78 * (sat > .72 && l < .5 ? .35 : 1)); }
    if (k > .01) { const s = lisse(.02, .62, l); a[i] = r * (1 - k) + (104 + 146 * s) * k; a[i + 1] = g * (1 - k) + (136 + 115 * s) * k; a[i + 2] = b * (1 - k) + (186 + 69 * s) * k; }
  }
}
const enneige = (src, P) => EN.get(src) || EN.set(src, new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; }).then(i => {
  const c = document.createElement('canvas'), w = c.width = i.naturalWidth, h = c.height = i.naturalHeight, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, w, h);
  P ? ile(d.data, w, h, P) : toits(d.data, w, h); x.putImageData(d, 0, 0); return new Promise(ok => c.toBlob(ok, 'image/webp', .9));
}).then(b => { const u = URL.createObjectURL(b); R.set(src, u); FAIT.add(u); return u; })).get(src);
// à appeler après chaque dessin d'un village ; P : places des terrains
export function villageN(el, P) {
  el.querySelectorAll('.t2art,.t2artbg').forEach(e => { const s = (/url\("?([^")]+)/.exec(e.style.backgroundImage) || [])[1]; if (!s || FAIT.has(s)) return; const src = new URL(s, location.href).href, met = u => { e.style.backgroundImage = 'url(' + u + ')'; }; R.has(src) ? met(R.get(src)) : enneige(src, P).then(met, () => {}); });
  el.querySelectorAll('.t2im').forEach(im => {
    const f = () => { const s = im.src; if (!s || FAIT.has(s)) return; R.has(s) ? im.src = R.get(s) : enneige(s).then(u => { if (im.src === s) im.src = u; }, () => {}); };
    f(); im.addEventListener('load', f);
  });
}
