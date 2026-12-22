// Démarrage : on charge d'abord la langue (dictionnaire de traduction), puis l'appli
import { initI18n, trDom } from './i18n.js';

// iOS 15 et WebView d'avant la version 99 : le canvas ne sait pas faire de rectangle arrondi, et l'appli restait sur l'écran de lancement
const C2 = CanvasRenderingContext2D.prototype;
if (!C2.roundRect) C2.roundRect = function (x, y, w, h, r = 0) {
  const m = Math.min(w, h) / 2, [a, b = a, c = a, d = b] = [].concat(r).map(v => Math.max(0, Math.min(+v || 0, m)));
  this.moveTo(x + a, y); this.arcTo(x + w, y, x + w, y + h, b); this.arcTo(x + w, y + h, x, y + h, c); this.arcTo(x, y + h, x, y, d); this.arcTo(x, y, x + w, y, a); this.closePath();
};

// Étapes lues par la surveillance du démarrage (public/boot-watch.js) : si l'appli ne se charge pas
// sur le téléphone du fondateur, un rapport automatique part avec l'erreur exacte.
window.__twkBoot = 1;
const go = () => import('./main.js').then(() => { window.__twkMain = 1; }, e => {
  console.error(e);
  try { if (window.__twkReport) window.__twkReport('appli non chargée : ' + String((e && e.message) || e).slice(0, 150)); } catch (_) {}
});
initI18n().then(() => { trDom(document.body); return go(); }).catch(e => { console.error(e); go(); });
