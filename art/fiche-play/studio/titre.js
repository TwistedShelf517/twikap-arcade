// Titre étiré de la marque : même police et mêmes mesures que le site
import src from '@page/titres.js?raw';
const CH = Function('return ' + src.match(/const CHASSE = (\{.*?\});/s)[1])();
const nu = c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(), L = c => c === ' ' ? [300, 0, 0, 700, 0, 0] : CH[nu(c)] || CH.O;
export const CAP = .675;
export function ligne(t, W, cap, coul, serreMin = 0) { // renvoie un <div> dont l'encre remplit exactement W, hauteur de capitale « cap »
  let s = cap / CAP, a = 0, b = 0; const l = [...t].map(L); for (const x of l) { a += x[0]; b += x[3]; } const d = l[0], f = l[l.length - 1]; a -= d[1] + f[2]; b -= d[4] + f[5]; a /= 2000; b = b / 2000 - a;
  if (W / s < a + b * serreMin) s = W / (a + b * serreMin); const k = Math.max(0, Math.min(1, (W / s - a) / b)), reste = Math.max(0, W / s - a - b * k);
  const e = document.createElement('div'); e.textContent = t; e.style.cssText = `font:900 ${s}px/1 Anybody;font-variation-settings:"wdth" ${50 + 100 * k};color:${coul};white-space:pre;margin-left:${-(d[1] + (d[4] - d[1]) * k) / 2000}em;letter-spacing:${reste / Math.max(1, l.length - 1)}em;height:${s * CAP}px;line-height:${s * CAP}px`;
  e.dataset.cap = s * CAP; return e;
}
