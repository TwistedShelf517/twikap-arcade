// Cube brillant neutre (rendu dans Blender), teinté une fois par couleur et par taille : Blocs, Block Blast et 2048.
// Renvoie null tant que l'image n'est pas là : le jeu garde alors son bloc dessiné.
import POS from './img/cube.json';
import { NOEL } from './noel.js';
let im = null, ok = false; const C = new Map();
export function cube(col, s, k, plat) {
  if (!im) { im = new Image(); im.onload = () => { ok = true; }; im.onerror = () => { setTimeout(() => { im = null; }, 5000); }; im.src = NOEL ? 'g/noel/cube.webp' : 'g/cube.webp'; }
  if (!ok) return null;
  const id = col + s + '@' + k + (plat ? 'p' : ''); let c = C.get(id); if (c) return c;
  const n = Math.max(2, Math.ceil(s * k)), o = POS.i[plat ? 'p0' : 'c0'], r = POS.i[plat ? 'p1' : 'c1']; c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  const pose = q => x.drawImage(im, q[0], q[1], q[2], q[3], 0, 0, n, n);
  pose(o); x.globalCompositeOperation = 'multiply'; x.fillStyle = col; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'destination-in'; pose(o); x.globalCompositeOperation = 'source-atop'; pose(r);
  if (C.size > 300) C.clear(); C.set(id, c); return c;
}
