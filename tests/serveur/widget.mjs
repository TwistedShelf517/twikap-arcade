// Widget Android : ce que l'appli lui prépare d'avance (app/src/widget.js), pour qu'il change de jour sans ouvrir l'appli
import { check, end } from './banc.mjs';
import { widgetJours } from '../../app/src/widget.js';
const T = x => x, nf = v => v.toLocaleString('fr-FR'), perdu = { n: 1, f: 0, s: 'À toi de jouer !', m: '×1', g: '+30' }, J = (w, d) => widgetJours(w, d, T, nf);
check('à valider : aujourd’hui seulement, ensuite la série est perdue', J({ gd: false, gs: 5, gx: 14, gn: 105 }, '2027-01-15'), { '2027-01-15': { n: 5, f: 0, s: '4 jours', m: '×1,4', g: '+105' }, '': perdu });
check('validée : demain est déjà prêt, même au changement de mois', J({ gd: true, gs: 5, gx: 15, gn: 135 }, '2027-01-31'), { '2027-01-31': { n: 5, f: 1, s: '5 jours', m: '×1,5', g: '+135' }, '2027-02-01': { n: 6, f: 0, s: '5 jours', m: '×1,5', g: '+135' }, '': perdu });
check('premier jour : pas de « 0 jour »', J({ gd: false, gs: 1, gx: 10, gn: 30 }, '2027-01-15')['2027-01-15'], perdu);
check('un seul jour : singulier', J({ gd: true, gs: 1, gx: 11, gn: 45 }, '2027-01-15')['2027-01-15'].s, '1 jour');
end();
