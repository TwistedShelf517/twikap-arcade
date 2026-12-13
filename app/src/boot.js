// Démarrage : on charge d'abord la langue (dictionnaire de traduction), puis l'appli
import { initI18n, trDom } from './i18n.js';
initI18n().then(() => { trDom(document.body); return import('./main.js'); }).catch(e => { console.error(e); import('./main.js'); });
