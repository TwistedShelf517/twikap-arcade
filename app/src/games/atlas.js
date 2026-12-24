// Images des jeux (rendues dans Blender) : un atlas webp par jeu (public/g), chargé à l'ouverture du jeu, positions dans img/*.json.
// Chaque image est découpée une seule fois à la finesse de l'écran, puis recopiée telle quelle : rapide sur les petits téléphones.
// Tant que l'atlas n'est pas là (ou s'il manque), rien n'est dessiné ici : le jeu garde son ancien dessin.
// N : positions de l'atlas de Noël (public/g/noel), même jeu de noms
import { NOEL } from './noel.js';
export function atlas(src, O, N) {
  if (NOEL && N) src = src.replace(/g\/(?=\w+\.webp$)/, '$&noel/'); const { e, i: P } = NOEL && N ? N : O;
  const C = new Map(); let im = null, ok = false, k = 0;
  // P[nom] = [x, y, largeur, hauteur, ancre x, ancre y, pixels par point de jeu (e par défaut)]
  const coupe = (n, s, m, b) => {
    const p = P[n]; if (!p) return null;
    const f = s / (p[6] || e), w = Math.max(1, Math.round(p[2] * f * k)), h = Math.max(1, Math.round(p[3] * f * k)), c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; if (m) { x.translate(w, 0); x.scale(-1, 1); } x.drawImage(im, p[0], p[1], p[2], p[3], 0, 0, w, h);
    if (b) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = b; x.fillRect(0, 0, w, h); }
    return { c, w: w / k, h: h / k, x: (m ? p[4] - p[2] : -p[4]) * f, y: -p[5] * f };
  };
  const A = {
    get ok() { return ok; },
    charge() { if (im) return; im = new Image(); const pret = () => { ok = true; }; im.onload = () => { im.decode ? im.decode().then(pret, pret) : pret(); }; im.onerror = () => { setTimeout(() => { im = null; }, 5000); }; im.src = src; },
    // à appeler au début de chaque image, avec les pixels réels par point de jeu ; répond true quand l'atlas est prêt
    fin(v) { if (Math.abs(v - k) > .01) { k = v; C.clear(); } if (!ok) A.charge(); return ok; },
    // image prête à recopier ; s : agrandissement, m : miroir, b : couleur posée par-dessus (coup reçu)
    im(n, s = 1, m = false, b = '') { const id = n + '|' + s + (m ? 'm' : '') + b; let o = C.get(id); if (o === undefined) { if (C.size > 600) C.clear(); o = coupe(n, s, m, b); C.set(id, o); } return o; },
    d(x, n, X, Y, s, m, b) { const o = A.im(n, s, m, b); if (o) x.drawImage(o.c, X + o.x, Y + o.y, o.w, o.h); },
  };
  return A;
}
