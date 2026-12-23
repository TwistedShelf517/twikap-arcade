// Décors selon la date : Noël, Halloween, anniversaires (joueur, appli, les deux le même jour) et les 4 saisons. Un seul à la fois, choisi par themeDe().
// Les images (public/ui/fetes, faites par art/blender/fetes.py) ne sont chargées que pour le décor du jour. Réglage « Décors de fête » (nodeco) pour tout enlever.
import { annivDe } from './anniv-regles.js';
export const APPLI = '11-29'; // anniversaire de l'appli : le premier jour du projet (2026)
// pays où les saisons sont inversées, d'après le fuseau horaire du téléphone
const SUD = /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Fiji|Noumea|Port_Moresby|Tongatapu|Apia|Tahiti)|^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Araguaina|Maceio|Santarem|Argentina|Buenos_Aires|Santiago|Punta_Arenas|Montevideo|Asuncion|La_Paz|Lima)|^Africa\/(Johannesburg|Harare|Lusaka|Maputo|Windhoek|Gaborone|Maseru|Mbabane|Luanda|Blantyre)|^Indian\/(Mauritius|Reunion|Antananarivo|Mayotte|Comoro)/;
export function themeDe(j, moi, tz) {
  const m = j.slice(5), appli = m === APPLI, jour = !!moi && annivDe(moi, j.slice(0, 4)) === j;
  if (appli || jour) return appli && jour ? 'deux' : jour ? 'joueur' : 'appli';
  if (m >= '12-01' || m <= '01-05') return 'noel';
  if (m >= '10-20' && m <= '11-01') return 'halloween';
  const s = m >= '03-20' && m < '06-21' ? 0 : m >= '06-21' && m < '09-22' ? 1 : m >= '09-22' && m < '12-01' ? 2 : 3;
  return ['printemps', 'ete', 'automne', 'hiver'][(s + (SUD.test(tz || '') ? 2 : 0)) % 4];
}
// g : ce qui pend à la guirlande (images, ou couleurs = fanions) ; v : ce qui vole (images ou couleurs de confettis) ; m : comment ; n : combien ; o : les deux grands objets ; f : couleur du fil
const T = {
  noel: { n: 11, m: 'tombe', v: ['flocon'], g: ['boule', 'sucre', 'flocon'], o: ['sapin', 'cadeau'], s: 'bonnet', f: '#1f9d4d' },
  halloween: { n: 7, m: 'vole', v: ['chauve'], g: ['citrouille', 'fantome', 'chauve'], o: ['citrouille', 'fantome'], s: 'chauve', f: '#7c3aed' },
  printemps: { n: 10, m: 'tombe', v: ['fleur', 'fleur', 'papillon'], g: ['fleur', 'papillon', 'fleur'], o: ['papillon', 'fleur'], s: 'fleur', f: '#22a052' },
  ete: { n: 6, m: 'monte', v: ['ballon', 'soleil', 'glace'], g: ['soleil', 'glace', 'papillon'], o: ['glace', 'soleil'], s: 'soleil', f: '#f59e0b' },
  automne: { n: 11, m: 'tombe', v: ['feuille', 'feuille2'], g: ['feuille', 'feuille2', 'champignon'], o: ['champignon', 'feuille'], s: 'feuille', f: '#a16207' },
  hiver: { n: 11, m: 'tombe', v: ['flocon'], g: ['flocon', 'bonhomme', 'flocon'], o: ['bonhomme', 'flocon'], s: 'flocon', f: '#7dd3fc' },
  joueur: { n: 16, m: 'tombe', v: ['#ff3d94', '#22d3ee', '#ffd43b', '#4ade80', '#a78bfa'], b: ['ballon'], g: ['#ff3d94', '#ffd43b', '#22d3ee', '#4ade80'], o: ['gateau1', 'cadeau'], s: 'ballon', f: '#ffffff' },
  appli: { n: 16, m: 'tombe', v: ['#ff2eaa', '#00e5ff', '#ffffff'], b: ['ballon'], g: ['#ff2eaa', '#00e5ff'], o: ['gateau2', 'cadeau2'], s: 'cadeau2', f: '#ffffff' },
  deux: { n: 20, m: 'tombe', v: ['#ffd43b', '#ff2eaa', '#00e5ff', '#ffffff'], b: ['ballon', 'ballon'], g: ['#ffd43b', '#ff2eaa', '#ffd43b', '#00e5ff'], o: ['gateau1', 'gateau2'], s: 'cadeau2', f: '#ffd43b' },
};
export const NOMS = Object.keys(T);
const U = k => 'ui/fetes/' + k + '.webp', IMG = (k, c) => '<img class="' + c + '" src="' + U(k) + '" alt="" draggable="false">';
export function feteMake(c) {
  let nom = '', G = null; const R = (a, b) => a + Math.random() * (b - a);
  // objets qui tombent, montent ou volent derrière le contenu
  const vol = () => { const un = (v, m, i, n) => '<i class="' + m + (v[0] === '#' ? ' cf' : '') + '" style="' + (v[0] === '#' ? 'background:' + v : 'background-image:url(' + U(v) + ')') + ';--x:' + ((i + R(.1, .9)) / n * 100).toFixed(1) + '%;--w:' + (v[0] === '#' ? R(6, 10) : m === 'vole' ? R(30, 52) : R(18, 34)).toFixed(0) + 'px;--d:' + R(9, 17).toFixed(1) + 's;--a:-' + R(0, 17).toFixed(1) + 's;--s:' + R(-46, 46).toFixed(0) + 'px;--r:' + R(-300, 300).toFixed(0) + 'deg;--h:' + R(0, 70).toFixed(0) + 'deg"></i>';
    return '<div class="fvol" aria-hidden="true">' + Array.from({ length: G.n }, (_, i) => un(G.v[i % G.v.length], G.m, i, G.n)).join('') + (G.b || []).flatMap((b, k) => [0, 1, 2].map(i => un(b, 'monte', i, 3))).join('') + '</div>'; };
  const fil = () => { const n = 11; return '<div class="fgui" aria-hidden="true" style="--f:' + G.f + '"><svg viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 0Q25 14 50 2Q75 14 100 0" fill="none" stroke="' + G.f + '" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>' + Array.from({ length: n }, (_, i) => { const x = (i + .5) / n, t = x < .5 ? 2 * x : 2 - 2 * x, y = (28 * t * (1 - t) + 2 * t * t) / 10, k = G.g[i % G.g.length]; return '<i class="' + (k[0] === '#' ? 'fn' : '') + '" style="left:' + (x * 100).toFixed(1) + '%;top:' + (y * 100).toFixed(0) + '%;' + (k[0] === '#' ? '--c:' + k : 'background-image:url(' + U(k) + ')') + ';--a:-' + (i * .37).toFixed(2) + 's"></i>'; }).join('') + '</div>'; };
  const obj = () => (G ? IMG(G.o[0], 'ftm a') + IMG(G.o[1], 'ftm b') : '');
  const pose = () => {
    document.querySelectorAll('.fvol,.fgui,.fobj,.fspl,.ftm').forEach(e => e.remove()); if (!G) return;
    const jeu = document.querySelector('.tm2'), ma = document.querySelector('.t2mach'); if (jeu) jeu.insertAdjacentHTML('afterbegin', vol()); if (ma) ma.insertAdjacentHTML('beforeend', obj()); // TwikapMaster déjà ouvert
    const av = document.getElementById('appv'), sc = document.getElementById('launcher'), sp = document.querySelector('#splash img');
    if (av) av.insertAdjacentHTML('afterbegin', vol() + fil());
    if (sc) { sc.insertAdjacentHTML('afterbegin', vol()); sc.closest('.bezel').insertAdjacentHTML('afterbegin', fil()); const g = sc.querySelectorAll('.grid')[1]; if (g) g.insertAdjacentHTML('beforeend', '<div class="fobj" aria-hidden="true">' + IMG(G.o[0], '') + IMG(G.o[1], '') + '</div>'); }
    if (sp) sp.insertAdjacentHTML('afterend', IMG(G.s, 'fspl'));
  };
  function maj() {
    const d = new Date(), j = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); let tz = '', essai = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {} try { essai = sessionStorage.getItem('twk_fete') || ''; } catch (e) {}
    const k = c.off() ? '' : T[essai] ? essai : themeDe(j, c.date(), tz); if (k === nom && (!k || document.querySelector('.fvol'))) return; nom = k; G = T[k] || null; document.documentElement.dataset.fete = k; pose();
  }
  return { maj, pose, nom: () => nom, tm: () => (G ? vol() : ''), tmObj: obj, img: U, essaie(k) { try { k ? sessionStorage.setItem('twk_fete', k) : sessionStorage.removeItem('twk_fete'); } catch (e) {} nom = '?'; maj(); } };
}
