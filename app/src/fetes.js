// Décors selon la date : fêtes, anniversaires (joueur, appli, les deux le même jour) et saisons. Un seul à la fois, choisi par themeDe().
// Chaque décor a ses grandes images (site/fetes/<thème>, faites par art/blender/decors*.py). Réglage « Décors de fête » (nodeco) pour tout enlever.
import { annivDe } from './anniv-regles.js';
export const APPLI = '11-29'; // anniversaire de l'appli : le premier jour du projet (2026)
// pays où les saisons sont inversées, d'après le fuseau horaire du téléphone
const SUD = /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Fiji|Noumea|Port_Moresby|Tongatapu|Apia|Tahiti)|^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Araguaina|Maceio|Santarem|Argentina|Buenos_Aires|Santiago|Punta_Arenas|Montevideo|Asuncion|La_Paz|Lima)|^Africa\/(Johannesburg|Harare|Lusaka|Maputo|Windhoek|Gaborone|Maseru|Mbabane|Luanda|Blantyre)|^Indian\/(Mauritius|Reunion|Antananarivo|Mayotte|Comoro)/;
// jour de Pâques, compté en mars (28 = 28 mars, 47 = 16 avril)
export const paques = y => { const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7; return h + l - 7 * ((a + 11 * h + 22 * l) / 451 | 0) + 22; };
export function themeDe(j, moi, tz) {
  const m = j.slice(5), appli = m === APPLI, jour = !!moi && annivDe(moi, j.slice(0, 4)) === j;
  if (appli || jour) return appli && jour ? 'deux' : jour ? 'joueur' : 'appli';
  if (m === '12-31' || m <= '01-02') return 'nouvelan';
  if (m >= '12-01') return 'noel';
  if (m >= '10-20' && m <= '11-01') return 'halloween';
  if (m >= '02-10' && m <= '02-15') return 'valentin';
  const p = (m.slice(0, 2) - 3) * 31 + +m.slice(3) - paques(+j.slice(0, 4)); if (p >= -7 && p <= 1) return 'paques'; // du dimanche d'avant au lundi de Pâques
  const s = m >= '03-20' && m < '06-21' ? 0 : m >= '06-21' && m < '09-22' ? 1 : m >= '09-22' && m < '12-01' ? 2 : 3;
  return ['printemps', 'ete', 'automne', 'hiver'][(s + (SUD.test(tz || '') ? 2 : 0)) % 4];
}
// sans réseau : v = ce qui vole (images ou couleurs de confettis), m = comment, n = combien, s = petit objet de l'écran de lancement ; o = les deux objets de la machine TwikapMaster
// h : largeur / hauteur de vol.webp, ce qui arrive au-dessus du logo au lancement puis passe dans le ciel (traîneau, sorcière, avion… : 6 images côte à côte, art/blender/decors_vol.py)
// d : grand décor (v = version des images, à augmenter si elles changent) ; u = couleurs de l'appli : fond, cartes, appuyé, bouton, texte du bouton, accent ; w = parts de la roue ; a = arche de la machine
const T = {
  noel: { n: 11, m: 'tombe', v: ['flocon'], o: ['sapin', 'cadeau'], s: 'bonnet', h: 2, d: { v: 1, a: '#1f8a4d', u: ['#0b1a45', '#142a63', '#24468f', '#d3203a', '#ffffff', '#ffd166'], w: ['#d11f38', '#137a41', '#f0a91b', '#8e1230', '#1c7ed6'] } },
  nouvelan: { n: 16, m: 'tombe', v: ['#ffd45e', '#ffffff', '#ff7eb6', '#7fc8ff'], o: ['etoile2', 'etoile'], s: 'etoile2', h: 1.7, d: { v: 1, a: '#3f33a8', u: ['#0a0a24', '#1b1646', '#3a2a7c', '#e0a51b', '#2a1600', '#ffe08a'], w: ['#d9971a', '#2b2a8a', '#d63a7a', '#1a1450', '#1c8fc9'] } },
  valentin: { n: 10, m: 'tombe', v: ['coeur', 'coeur2'], o: ['coeur', 'coeur2'], s: 'coeur', h: 1.6, d: { v: 1, a: '#c42a68', u: ['#3a0d33', '#5d1a4d', '#8c2a6b', '#e8326e', '#ffffff', '#ffc2d6'], w: ['#e8326e', '#a3216b', '#f0719b', '#6b1040', '#e0912a'] } },
  paques: { n: 10, m: 'tombe', v: ['oeuf', 'fleur', 'oeuf2'], o: ['oeuf', 'oeuf2'], s: 'oeuf', h: .74, d: { v: 1, a: '#7a52d0', u: ['#2b1f5c', '#43328a', '#6a4fbf', '#f0568f', '#ffffff', '#ffe08a'], w: ['#ee6fa3', '#6a4fd0', '#e8a01b', '#432a9a', '#27a3b8'] } },
  halloween: { n: 7, m: 'vole', v: ['chauve'], o: ['citrouille', 'fantome'], s: 'chauve', h: 1.55, d: { v: 1, a: '#5a24a8', u: ['#170a2b', '#2b1450', '#47207f', '#ff7a1a', '#2a0f00', '#ffb14a'], w: ['#f06a10', '#6a2fc0', '#5aa314', '#2f1259', '#cf3575'] } },
  printemps: { n: 10, m: 'tombe', v: ['fleur', 'fleur', 'papillon'], o: ['papillon', 'fleur'], s: 'fleur', h: 1.4, d: { v: 1, a: '#2f9a4f', u: ['#0d3b3a', '#14564f', '#1f7d6c', '#e8568e', '#ffffff', '#ffe27a'], w: ['#e8649a', '#3fa64b', '#e0a01b', '#14665a', '#3a8fd8'] } },
  ete: { n: 6, m: 'monte', v: ['ballon', 'soleil', 'glace'], o: ['glace', 'soleil'], s: 'soleil', h: 3, d: { v: 1, a: '#1593b0', u: ['#0b2e4f', '#0f4a73', '#1877a5', '#f2583a', '#ffffff', '#ffd75e'], w: ['#f2603f', '#129bb0', '#e89f22', '#0d5c8a', '#d63f82'] } },
  automne: { n: 11, m: 'tombe', v: ['feuille', 'feuille2'], o: ['champignon', 'feuille'], s: 'feuille', h: 1.4, d: { v: 1, a: '#a8481c', u: ['#3a1a12', '#5a2a18', '#8a4322', '#d9661a', '#ffffff', '#ffd36b'], w: ['#d9691a', '#a83218', '#d99a1e', '#6b2a12', '#76872a'] } },
  hiver: { n: 11, m: 'tombe', v: ['flocon'], o: ['bonhomme', 'flocon'], s: 'flocon', h: 1.3, d: { v: 1, a: '#2f7fd0', u: ['#101f4d', '#1d3272', '#34519f', '#1f86d8', '#ffffff', '#bfe6ff'], w: ['#2f7fe0', '#0f93ae', '#7c5fe0', '#16418f', '#d64f78'] } },
  joueur: { n: 16, m: 'tombe', v: ['#ff3d94', '#22d3ee', '#ffd43b', '#4ade80', '#a78bfa'], b: ['ballon'], o: ['gateau1', 'cadeau'], s: 'ballon', h: .72, d: { v: 1, a: '#8a2fd0', u: ['#22104f', '#3b1a7a', '#5f2bb0', '#f02a85', '#ffffff', '#ffe066'], w: ['#f03a8c', '#1fa5c4', '#e0a51b', '#5a22b0', '#2aa85c'] } },
  appli: { n: 16, m: 'tombe', v: ['#ff2eaa', '#00e5ff', '#ffffff'], b: ['ballon'], o: ['gateau2', 'cadeau2'], s: 'cadeau2', h: 1.6, d: { v: 1, a: '#2a3fd0', u: ['#0a0b2a', '#161a52', '#2a2f8c', '#ee1f9a', '#ffffff', '#8ff2ff'], w: ['#ee2a9c', '#0098bd', '#6a4dff', '#1c2080', '#12a08a'] } },
  deux: { n: 20, m: 'tombe', v: ['#ffd43b', '#ff2eaa', '#00e5ff', '#ffffff'], b: ['ballon', 'ballon'], o: ['gateau1', 'gateau2'], s: 'cadeau2', h: .72, d: { v: 1, a: '#6a2fd0', u: ['#1b0b3f', '#36176b', '#5a27a3', '#ee1f9a', '#ffffff', '#ffe066'], w: ['#d9a022', '#ee2a9c', '#0098bd', '#45209a', '#8455f0'] } },
};
export const NOMS = Object.keys(T), decor = k => T[k]; // decor : pour le site (site-src/page/page.js)
const U = k => 'ui/fetes/' + k + '.webp', IMG = (k, c) => '<img class="' + c + '" src="' + U(k) + '" alt="" draggable="false">';
export function feteMake(c) {
  let nom = '', G = null; const R = (a, b) => a + Math.random() * (b - a);
  // objets qui tombent, montent ou volent derrière le contenu
  const vol = () => { const un = (v, m, i, n) => '<i class="' + m + (v[0] === '#' ? ' cf' : '') + '" style="' + (v[0] === '#' ? 'background:' + v : 'background-image:url(' + U(v) + ')') + ';--x:' + ((i + R(.1, .9)) / n * 100).toFixed(1) + '%;--w:' + (v[0] === '#' ? R(6, 10) : m === 'vole' ? R(30, 52) : R(18, 34)).toFixed(0) + 'px;--d:' + R(9, 17).toFixed(1) + 's;--a:-' + R(0, 17).toFixed(1) + 's;--s:' + R(-46, 46).toFixed(0) + 'px;--r:' + R(-300, 300).toFixed(0) + 'deg;--h:' + R(0, 70).toFixed(0) + 'deg"></i>';
    return '<div class="fvol" aria-hidden="true">' + Array.from({ length: G.n }, (_, i) => un(G.v[i % G.v.length], G.m, i, G.n)).join('') + (G.b || []).flatMap((b, k) => [0, 1, 2].map(i => un(b, 'monte', i, 3))).join('') + '</div>'; };
  // ----- grand décor : images de site/fetes/<thème>, téléchargées une fois puis gardées sur le téléphone (comme les villages) -----
  const H = document.documentElement, SITE = location.hostname.endsWith('github.io') ? new URL('../fetes/', location.href).href : 'https://twistedshelf517.github.io/twikap-arcade/fetes/';
  const N = ['fond', 'haut', 'carte', 'barre', 'roue', 'n1', 'n2', 'n3', 'vol'], C = ['--u0', '--u3', '--u2', '--u1', '--u1t', '--u4']; let pack = '', urls = [];
  async function image(k, n, v) {
    const u = SITE + k + '/' + n + '.webp?' + v; let c = null, r = null; try { c = await caches.open('fetes'); r = await c.match(u); } catch (e) {}
    if (!r) { r = await fetch(u); if (!r.ok) throw new Error('décor ' + r.status); if (c) c.put(u, r.clone()).catch(() => {}); }
    return URL.createObjectURL(await r.blob());
  }
  function range() { H.classList.remove('fe', 'fnuit'); N.forEach(n => H.style.removeProperty('--f-' + n)); C.forEach(n => H.style.removeProperty(n)); urls.forEach(u => URL.revokeObjectURL(u)); urls = []; pack = ''; c.couleurs(); }
  async function grand(k) {
    const g = T[k] && T[k].d; if (pack === k) return; if (pack) range(); if (!g) return; pack = k;
    try {
      const l = await Promise.all(N.map(async n => [n, await image(k, n, g.v)])); if (pack !== k) { l.forEach(x => URL.revokeObjectURL(x[1])); return; }
      urls = l.map(x => x[1]); for (const [n, u] of l) H.style.setProperty('--f-' + n, 'url(' + u + ')'); C.forEach((n, i) => H.style.setProperty(n, g.u[i])); g.w.forEach((x, i) => H.style.setProperty('--fw' + i, x)); H.style.setProperty('--fa', g.a);
      H.classList.add('fe', 'fnuit'); c.couleurs(); pose();
      try { const o = await caches.open('fetes'); for (const q of await o.keys()) if (!q.url.includes('/fetes/' + k + '/')) o.delete(q); } catch (e) {} // les images des autres thèmes ne prennent pas de place
    } catch (e) { if (pack === k) range(); } // pas de réseau : l'appli reste normale, on réessaie à la prochaine ouverture
  }
  const vole = (cl, st) => '<div class="' + cl + '" aria-hidden="true" style="--ra:' + G.h + ';--k:' + ((G.h / 2) ** .7).toFixed(2) + ';' + (st || '') + '"><div class="ftl"></div><div class="fvl"><i></i></div></div>';
  const neige = () => '<div class="ffd" aria-hidden="true"></div>' + vole('fsky') + '<div class="fpl" aria-hidden="true"><i></i><i></i><i></i></div>';
  // au lancement : il arrive au-dessus du logo, y reste, puis repart quand l'appli s'ouvre (sans la faire attendre)
  let parti = false;
  function lance() {
    const s = document.getElementById('splash'), l = s && s.querySelector('img'); if (parti || !l || s.classList.contains('hide') || matchMedia('(prefers-reduced-motion:reduce)').matches) return; parti = true; window.__vol = performance.now() + 1500; // l'écran de lancement attend son arrivée (3 s au plus en tout, voir endSplash)
    const a = G.h, im = new Image(); im.src = urls[N.indexOf('vol')]; Promise.all([im.decode(), l.complete || new Promise(r => { l.onload = l.onerror = r; })]).then(() => {
      const r = l.getBoundingClientRect(), w = Math.min(innerWidth * .92, 440) * Math.min(1, (a / 2) ** .8); if (!r.width) return;
      document.body.insertAdjacentHTML('beforeend', vole('fvs', 'width:' + w + 'px;left:' + (r.left + r.width / 2 - w / 2) + 'px;top:' + Math.max(8, r.top + r.height * .03 - w / a * (a > 1.9 ? .83 : .93)) + 'px')); const e = document.body.lastElementChild, t = performance.now();
      const iv = setInterval(() => { const q = document.getElementById('splash'); if (performance.now() - t > 1350 && (!q || q.classList.contains('hide'))) { clearInterval(iv); e.classList.add('va'); setTimeout(() => e.remove(), 1200); } }, 100);
    }).catch(() => {});
  }
  const obj = () => (G ? IMG(G.o[0], 'ftm a') + IMG(G.o[1], 'ftm b') : '');
  const pose = () => {
    document.querySelectorAll('.fvol,.fspl,.ffd,.fpl,.fht,.fsky,.ftm').forEach(e => e.remove()); if (!G) return; const big = H.classList.contains('fe');
    const jeu = document.querySelector('.tm2'), ma = document.querySelector('.t2mach'); if (jeu) jeu.insertAdjacentHTML('afterbegin', big ? neige() : vol()); if (ma) ma.insertAdjacentHTML('beforeend', obj()); // TwikapMaster ouvert avant l'arrivée des images
    const av = document.getElementById('appv'), sc = document.getElementById(big ? 'screen' : 'launcher'), sp = document.querySelector('#splash img');
    if (av) av.insertAdjacentHTML('afterbegin', big ? neige() + '<div class="fht" aria-hidden="true"></div>' : vol());
    if (sc) sc.insertAdjacentHTML('afterbegin', big ? neige() : vol());
    if (sp && big) { document.getElementById('splash').insertAdjacentHTML('afterbegin', neige()); lance(); } else if (sp) sp.insertAdjacentHTML('afterend', IMG(G.s, 'fspl'));
  };
  function maj() {
    const d = new Date(), j = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); let tz = '', essai = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {} try { essai = sessionStorage.getItem('twk_fete') || ''; } catch (e) {}
    const k = c.off() ? '' : T[essai] ? essai : themeDe(j, c.date(), tz); if (k === nom && (!k || document.querySelector('.fvol,.fpl'))) return; nom = k; G = T[k] || null; H.dataset.fete = k; pose(); grand(k);
  }
  return { maj, pose, nuit: () => H.classList.contains('fnuit'), nom: () => nom, tm: () => (G ? (H.classList.contains('fe') ? neige() : vol()) : ''), tmObj: obj, img: U, essaie(k) { try { k ? sessionStorage.setItem('twk_fete', k) : sessionStorage.removeItem('twk_fete'); } catch (e) {} nom = '?'; maj(); } };
}
