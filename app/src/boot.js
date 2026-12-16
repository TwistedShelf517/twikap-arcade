// Démarrage : on charge d'abord la langue (dictionnaire de traduction), puis l'appli
import { initI18n, trDom } from './i18n.js';

// Étapes lues par la surveillance du démarrage (public/boot-watch.js) : si l'appli ne se charge pas
// sur le téléphone du fondateur, un rapport automatique part avec l'erreur exacte.
window.__twkBoot = 1;
const go = () => import('./main.js').then(() => { window.__twkMain = 1; }, e => {
  console.error(e);
  try { if (window.__twkReport) window.__twkReport('appli non chargée : ' + String((e && e.message) || e).slice(0, 150)); } catch (_) {}
});
initI18n().then(() => { trDom(document.body); return go(); }).catch(e => { console.error(e); go(); });
