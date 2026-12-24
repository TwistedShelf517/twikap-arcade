// TwikapMaster v2 : machine à sous, 200 villages à construire, collection de cartes, coffres, événements.
// Tout l'argent (pièces, tours, cartes, Éclats) est calculé par le serveur (worker/index.js, tmAct) : ici, seulement l'affichage.
import { tmHorsLigne } from './tm-horsligne.js';
import { t as _T_, tr as _TR_, LOC } from './i18n.js';
import { NOEL } from './games/noel.js';
import { villageN } from './noel-village.js';
import '@fontsource/lilita-one/400.css';

const O = '#3b1f0b';
// ---------- dessins (SVG maison, contour brun façon cartoon) ----------
const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  '<linearGradient id="t2gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4a3"/><stop offset=".45" stop-color="#ffc928"/><stop offset="1" stop-color="#e48a00"/></linearGradient>' +
  '<linearGradient id="t2wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9934a"/><stop offset="1" stop-color="#8c4f1c"/></linearGradient>' +
  '<linearGradient id="t2steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset="1" stop-color="#8a97aa"/></linearGradient>' +
  '<linearGradient id="t2bag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dfae"/><stop offset="1" stop-color="#c58f52"/></linearGradient>' +
  '<linearGradient id="t2blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdcff"/><stop offset="1" stop-color="#1d5fe0"/></linearGradient>' +
  '<linearGradient id="t2purp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ead8ff"/><stop offset="1" stop-color="#7a35e6"/></linearGradient>' +
  '<linearGradient id="t2grey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0f3"/><stop offset="1" stop-color="#7d8696"/></linearGradient>' +
  '<linearGradient id="t2magic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79bff"/><stop offset="1" stop-color="#5b21b6"/></linearGradient>' +
  '</defs></svg>';
const sv = (body, cls) => '<svg class="' + (cls || 't2sv') + '" viewBox="0 0 100 100" aria-hidden="true">' + body + '</svg>';
const st = 'stroke="' + O + '" stroke-linejoin="round"';
const SYM = {
  coin: sv('<circle cx="50" cy="54" r="40" fill="#c97400" ' + st + ' stroke-width="5"/><circle cx="50" cy="49" r="38" fill="url(#t2gold)" ' + st + ' stroke-width="5"/><circle cx="50" cy="49" r="27" fill="none" stroke="#e39200" stroke-width="4"/><path d="M37 35h26v9h-8.5v23h-9V44H37z" fill="#fff6c9" stroke="#b66a00" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="35" cy="29" rx="9" ry="5" fill="#fff" opacity=".65" transform="rotate(-32 35 29)"/>'),
  bag: sv('<path d="M28 42Q50 32 72 42L84 80Q50 98 16 80Z" fill="url(#t2bag)" ' + st + ' stroke-width="5"/><path d="M36 42L29 22Q50 13 71 22L64 42Z" fill="url(#t2bag)" ' + st + ' stroke-width="5"/><rect x="31" y="37" width="38" height="9" rx="4.5" fill="#a2541b" ' + st + ' stroke-width="3"/><circle cx="50" cy="68" r="14" fill="url(#t2gold)" ' + st + ' stroke-width="3.5"/><path d="M44 61h12v4h-4v10h-4V65h-4z" fill="#fff6c9"/>'),
  chest: sv('<rect x="13" y="45" width="74" height="40" rx="7" fill="url(#t2wood)" ' + st + ' stroke-width="5"/><path d="M13 47Q13 19 50 19Q87 19 87 47Z" fill="url(#t2wood)" ' + st + ' stroke-width="5"/><path d="M30 21V85M70 21V85" stroke="#f2b51b" stroke-width="7"/><path d="M30 21V85M70 21V85" stroke="' + O + '" stroke-width="1.5" opacity=".5"/><rect x="10" y="41" width="80" height="10" rx="4" fill="url(#t2gold)" ' + st + ' stroke-width="4"/><rect x="42" y="40" width="16" height="22" rx="4" fill="url(#t2gold)" ' + st + ' stroke-width="4"/><circle cx="50" cy="54" r="3" fill="' + O + '"/>'),
  hammer: sv('<g transform="rotate(-32 50 58)"><rect x="44" y="38" width="12" height="56" rx="5" fill="url(#t2wood)" ' + st + ' stroke-width="5"/><rect x="16" y="16" width="68" height="28" rx="9" fill="url(#t2steel)" ' + st + ' stroke-width="5"/><rect x="42" y="13" width="16" height="34" rx="4" fill="url(#t2gold)" ' + st + ' stroke-width="4"/><rect x="22" y="21" width="16" height="5" rx="2.5" fill="#fff" opacity=".7"/></g>'),
  mask: sv('<path d="M24 38L16 12L42 26Z" fill="#8b95a5" ' + st + ' stroke-width="4"/><path d="M76 38L84 12L58 26Z" fill="#8b95a5" ' + st + ' stroke-width="4"/><ellipse cx="50" cy="57" rx="37" ry="32" fill="url(#t2grey)" ' + st + ' stroke-width="5"/><path d="M15 52Q50 33 85 52Q79 68 62 64Q50 57 38 64Q21 68 15 52Z" fill="#1f2430" ' + st + ' stroke-width="3"/><circle cx="36" cy="53" r="7.5" fill="#fff"/><circle cx="64" cy="53" r="7.5" fill="#fff"/><circle cx="38" cy="54" r="3.8" fill="#111"/><circle cx="62" cy="54" r="3.8" fill="#111"/><ellipse cx="50" cy="76" rx="15" ry="10" fill="#f3f4f6" ' + st + ' stroke-width="3"/><ellipse cx="50" cy="72" rx="5.5" ry="3.8" fill="#111"/>'),
  shield: sv('<path d="M50 9L85 21Q85 64 50 91Q15 64 15 21Z" fill="url(#t2blue)" ' + st + ' stroke-width="5"/><path d="M50 20L75 29Q75 59 50 79Q25 59 25 29Z" fill="none" stroke="#ffd23f" stroke-width="5"/><path d="M50 34L55 45L67 46L58 54L61 66L50 60L39 66L42 54L33 46L45 45Z" fill="url(#t2gold)" ' + st + ' stroke-width="2.5"/>'),
  bolt: sv('<circle cx="50" cy="50" r="41" fill="url(#t2purp)" ' + st + ' stroke-width="5"/><path d="M57 14L27 57H48L41 87L75 41H54Z" fill="url(#t2gold)" ' + st + ' stroke-width="4"/>'),
};
// dessins Gemini (fond détouré, dans app/public/tm) : remplacent les SVG des symboles
for (const k of ['coin', 'bag', 'chest', 'hammer', 'mask', 'shield', 'bolt']) SYM[k] = '<img class="t2sv t2img" src="tm/sym-' + k + '.webp" alt="" draggable="false">';
const SK = Object.keys(SYM);
const chestSvg = k => sv('<rect x="13" y="45" width="74" height="40" rx="7" fill="url(#' + (k === 'or' ? 't2gold' : k === 'magie' ? 't2magic' : 't2wood') + ')" ' + st + ' stroke-width="5"/><path class="t2lid" d="M13 47Q13 19 50 19Q87 19 87 47Z" fill="url(#' + (k === 'or' ? 't2gold' : k === 'magie' ? 't2magic' : 't2wood') + ')" ' + st + ' stroke-width="5"/><path d="M30 21V85M70 21V85" stroke="' + (k === 'bois' ? '#f2b51b' : k === 'or' ? '#c2410c' : '#fde047') + '" stroke-width="7"/><rect x="10" y="41" width="80" height="10" rx="4" fill="' + (k === 'magie' ? '#fde047' : 'url(#t2gold)') + '" ' + st + ' stroke-width="4"/><rect x="42" y="40" width="16" height="22" rx="4" fill="url(#t2gold)" ' + st + ' stroke-width="4"/><circle cx="50" cy="54" r="3" fill="' + O + '"/>' + (k === 'magie' ? '<path d="M20 12l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM82 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff59d"/>' : ''), 't2sv t2chest');

// ---------- 40 décors de village (chacun revient 5 fois : 200 villages) ----------
// [ciel haut, ciel bas, sol, bord du sol, 5 bâtiments, décor]
const TH = [
  ['#5ec8f5', '#d6f3ff', '#f3d48c', '#d9a957', ['🛖', '🍹', '⛱️', '🗿', '🚤'], '🌴🐚'],
  ['#6fb7f2', '#e1efff', '#8fca6c', '#5f9e45', ['🏠', '⚓', '🏪', '🗼', '🚢'], '🦀🐟'],
  ['#2a1b6e', '#7c3aed', '#2b2f45', '#22d3ee', ['🏢', '🕹️', '🚗', '🎡', '🛸'], '✨💜'],
  ['#f6a65a', '#ffe9c7', '#e8b56b', '#c4863b', ['⛺', '🐪', '🏺', '🌵', '🕌'], '🦂☀️'],
  ['#9fd8f7', '#f2fbff', '#eef6fb', '#b9d4e4', ['🏔️', '⛄', '🛷', '🐧', '🏰'], '❄️🌲'],
  ['#5fd49a', '#e2fbe9', '#4d8a2a', '#2f5e17', ['🛖', '🐒', '🌺', '🦜', '🛕'], '🌴🍌'],
  ['#f2733a', '#ffd8a1', '#5b524d', '#f97316', ['🌋', '🔥', '🦖', '💎', '🏯'], '🔥🪨'],
  ['#0b1230', '#3b0764', '#a7aec0', '#6b7280', ['🚀', '🛰️', '👽', '🌙', '🪐'], '⭐✨'],
  ['#7fd3f7', '#eafaff', '#7cb342', '#558b2f', ['🏡', '🐄', '🌻', '🚜', '🐓'], '🌾🐑'],
  ['#a79cf7', '#efeaff', '#86b94a', '#5e8a2e', ['🏰', '👑', '🐴', '⚔️', '🛡️'], '🚩🌷'],
  ['#f6a2d0', '#fff0f8', '#9ed36a', '#6ea83f', ['🎪', '🎠', '🍭', '🎢', '🎈'], '🎉🍿'],
  ['#1fb7d9', '#9ff0ff', '#e9c98a', '#c79a52', ['🐠', '🪸', '🐙', '🐚', '🤿'], '🫧🐡'],
  ['#f7c75b', '#fff3d0', '#d9954a', '#a8692c', ['🤠', '🐎', '🌵', '🏜️', '💰'], '🐍🌵'],
  ['#8aa0b8', '#e6edf4', '#6e9a3c', '#4c7026', ['⛵', '🪓', '🛡️', '🐺', '🍺'], '🌲⛰️'],
  ['#f9b4c4', '#fff0f3', '#8bc34a', '#5f8f2b', ['🏯', '🎎', '🌸', '🐉', '🍣'], '🌸🎋'],
  ['#f5d36b', '#fff7d6', '#e9c46a', '#c99a3a', ['🔺', '🐫', '🏺', '👁️', '🐍'], '☀️🌴'],
  ['#7ee0b8', '#e6fff4', '#2f7a3b', '#1d4f26', ['🍄', '🧚', '🦉', '🌳', '🔮'], '✨🍀'],
  ['#3b1d6e', '#8b5cf6', '#4b4453', '#2a2530', ['👻', '🏚️', '🦇', '🕯️', '⚰️'], '🌙🕸️'],
  ['#f59bb0', '#ffe6ec', '#8b8f99', '#5e626b', ['🎬', '🎥', '🍿', '⭐', '🎭'], '💡🎞️'],
  ['#6ec3f0', '#e3f5ff', '#c9a24f', '#9a7533', ['🏴‍☠️', '💰', '🦜', '🗺️', '⚓'], '🌊🦈'],
  ['#bfe6fb', '#ffffff', '#f4f9fc', '#c9dbe6', ['🎅', '🦌', '🎁', '🛷', '❄️'], '🌲⛄'],
  ['#f8d95a', '#fff6c8', '#d6a84a', '#a37a2b', ['🦁', '🦒', '🐘', '🦓', '⛺'], '🌳☀️'],
  ['#5fd8ec', '#e2fbff', '#5b6575', '#3a4250', ['🧪', '🤖', '⚗️', '🔬', '🧬'], '💡⚡'],
  ['#f6d77a', '#fff8e1', '#b8b09a', '#8c836b', ['🏛️', '🛡️', '🍇', '🏺', '🐺'], '🌿☀️'],
  ['#f8b7d8', '#fff1f8', '#f6a9c9', '#e07aa6', ['🍰', '🍕', '🍔', '🧁', '🍩'], '🍬🍓'],
  ['#a8cdf7', '#eef6ff', '#3fa34d', '#2b7a36', ['🏟️', '⚽', '🏆', '🏀', '🥇'], '📣🎉'],
  ['#caa274', '#f3e6d4', '#7a5535', '#553a22', ['⚙️', '🎩', '🚂', '🕰️', '🔧'], '💨🔩'],
  ['#0f86c9', '#62d2ff', '#0b5e8a', '#08405f', ['🐳', '🦑', '🐡', '🧜', '🔱'], '🫧🐠'],
  ['#a9edc4', '#effff5', '#6aa84f', '#4a7a35', ['🏔️', '🧘', '🎋', '🍵', '🐼'], '🌸⛩️'],
  ['#b8e65e', '#f3ffd8', '#6b9a2c', '#4a6f1b', ['🦕', '🦖', '🌋', '🥚', '🌿'], '🦴🌴'],
  ['#d7b6f7', '#f7efff', '#a04fd8', '#7a35aa', ['🎩', '🐇', '🃏', '🎪', '🤹'], '🎈✨'],
  ['#f2843a', '#ffd6a8', '#3b2218', '#1f120c', ['🎃', '🧙', '🕸️', '🍬', '🏚️'], '🦇🌙'],
  ['#fbe66a', '#fffbe0', '#e0569c', '#b23b78', ['🎭', '🎉', '💃', '🥁', '🎊'], '🎶✨'],
  ['#f8b4b4', '#fff1f1', '#5b5f66', '#3b3e43', ['🏎️', '🏁', '⛽', '🛞', '🏆'], '💨🚦'],
  ['#b5f0fb', '#f3fdff', '#dff4fb', '#a9d6e6', ['🧊', '👸', '🦭', '🏔️', '❄️'], '✨🐧'],
  ['#43d6c6', '#d8fff9', '#f3d99a', '#d2b066', ['🏝️', '🌴', '🥥', '🐢', '🛶'], '🐬🌺'],
  ['#93a2f5', '#eef0ff', '#465066', '#2e3547', ['🏙️', '🚁', '🤖', '🔋', '🛸'], '⚡💠'],
  ['#79dba4', '#e8fff1', '#7b7468', '#55504a', ['🛕', '🗝️', '🐍', '💎', '🔥'], '🌿🪨'],
  ['#c9e7fb', '#ffffff', '#ffffff', '#d6e6f2', ['☁️', '🌈', '🕊️', '👼', '⭐'], '✨🌟'],
  ['#f8d545', '#fff7cc', '#e7b928', '#b88a0c', ['🏰', '💎', '👑', '💰', '🪙'], '✨💫'],
];
const ROM = ['', '', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'];
// Bâtiments dessinés (Blender) : 3 étapes, chacune avec sa version cassée. Le village 1 est dans l'appli ; les 39 autres sont des paquets
// de 30 images (0,5 Mo, site/tm/b/NN.bin) téléchargés une seule fois puis gardés sur le téléphone : ils s'affichent ensuite sans réseau.
const BU = location.hostname === 'twistedshelf517.github.io' ? '../tm/b/' : 'https://twistedshelf517.github.io/twikap-arcade/tm/b/', BC = 'tmb1', BP = {};
const BV = {}; // village -> numéro à augmenter quand ses images changent (sinon le téléphone garde les anciennes)
const burl = v => BU + String(v).padStart(2, '0') + '.bin' + (BV[v] ? '?' + BV[v] : '');
async function pget(u, m) { // paquet de m images : m tailles (4 octets chacune), puis les images
  let c = null, r = null;
  try { c = await caches.open(BC); r = await c.match(u); } catch (_) {}
  const neuf = !r; if (neuf) { r = await fetch(u); if (!r.ok) throw new Error('tmb ' + r.status); }
  const b = await r.arrayBuffer(), d = new DataView(b), L = []; let t = m * 4;
  for (let j = 0; j < m; j++) { const n = d.getUint32(j * 4, true); L.push([t, n]); t += n; }
  if (t !== b.byteLength) { if (c) c.delete(u).catch(() => {}); throw new Error('tmb incomplet'); }
  if (neuf && c) await c.put(u, new Response(b.slice(0))).catch(() => {});
  return L.map(([o, n]) => new Blob([new Uint8Array(b, o, n)], { type: 'image/webp' }));
}
const pack = (P, k, u, m) => P[k] || (P[k] = pget(u, m).then(L => (P[k].u = L.map(x => URL.createObjectURL(x))), e => { delete P[k]; throw e; }));
const bpack = v => pack(BP, v, burl(v), 30);
const bsrc = (v, j) => v ? BP[v] && BP[v].u ? BP[v].u[j] : '' : 'tm/b/00-' + (j / 6 | 0) + '-' + ((j % 6 >> 1) + 1) + (j & 1 ? 'x' : '') + '.webp';
const bat = (v, i, k, dm) => { const j = i * 6 + (k < 3 ? 0 : k < 5 ? 2 : 4) + (dm ? 1 : 0), s = bsrc(v, j); return '<img class="t2im" alt="" decoding="sync" data-v="' + v + '" data-j="' + j + '"' + (s ? ' src="' + s + '"' : '') + '>'; };
function bemo(im) { // paquet introuvable (jamais téléchargé et pas de réseau) : l'emoji reprend sa place
  const i = document.createElement('i'), b = im.closest('.t2bd'); i.textContent = TH[+im.dataset.v][4][im.dataset.j / 6 | 0];
  if (b) { b.classList.remove('im'); i.style.fontSize = 26 + 7 * +((/\bk(\d)/.exec(b.className) || [0, 3])[1]) + 'px'; }
  im.replaceWith(i);
}
const bfill = (el, P) => { if (!el) return; el.querySelectorAll('.t2im:not([src])').forEach(im => bpack(+im.dataset.v).then(o => { im.src = o[im.dataset.j]; }, () => bemo(im))); if (NOEL) villageN(el, P); };
let bwT = 0;
function bwarm(v) { // garde les villages suivants sur le téléphone, un par un : tous en Wi-Fi, les 2 prochains sinon
  if (bwT) return; bwT = setTimeout(async () => {
    const cx = navigator.connection, n = cx && (cx.type === 'wifi' || cx.type === 'ethernet') && !cx.saveData ? TH.length - 1 : 2;
    try {
      const c = await caches.open(BC);
      for (let q = 1; q <= n; q++) { const w = (v + q) % TH.length; if (w && !(await c.match(burl(w)))) { await pget(burl(w), 30); await new Promise(r => setTimeout(r, 400)); } }
      if (n > 2) for (let k = 1; k < SER.length; k++) if (!(await c.match(curl(k)))) { await pget(curl(k), 9); await new Promise(r => setTimeout(r, 400)); }
    } catch (_) {}
    bwT = 0;
  }, 4000);
}
const SPOT = [[24, 52], [50, 40], [76, 52], [34, 74], [66, 74]]; // emplacements des 5 bâtiments (% de la scène)
// îles dessinées par Gemini pour les 10 premiers décors (app/public/tm/isl-XX.webp) : emplacements des 5 terrains en % de l'image
const ISL = [[[50,37],[25,49],[50,49],[75,49],[50,61]],[[50,37],[23,50],[50,50],[77,50],[50,62]],[[31,41],[68,41],[50,48],[31,57],[68,57]],[[34,43],[66,43],[50,50],[34,58],[66,58]],[[33,41],[67,41],[50,50],[33,58],[67,58]],[[35,43],[65,43],[50,50],[35,57],[65,57]],[[33,42],[67,42],[50,50],[33,58],[67,58]],[[32,42],[68,42],[50,50],[32,58],[68,58]],[[33,42],[67,42],[50,50],[33,58],[67,58]],[[35,43],[65,43],[50,50],[35,57],[65,57]],[[35,43],[67,43],[50,50],[35,57],[67,57]],[[28,45],[50,38],[72,45],[35,57],[65,57]],[[27,43],[50,36],[73,43],[34,57],[66,57]],[[25,50],[39,40],[63,40],[40,60],[75,50]],[[32,40],[68,40],[50,49],[32,58],[68,58]],[[31,38],[69,38],[50,47],[31,56],[69,56]],[[32,40],[68,40],[50,49],[32,59],[68,59]],[[32,41],[68,41],[50,49],[31,58],[69,58]],[[31,41],[69,41],[50,50],[31,58],[69,58]],[[32,41],[67,41],[50,50],[32,59],[67,59]],[[31,39],[68,39],[50,48],[31,56],[68,56]],[[32,41],[67,41],[50,49],[32,59],[68,59]],[[31,37],[69,37],[50,46],[31,55],[69,55]],[[31,40],[69,40],[50,49],[31,59],[69,59]],[[32,40],[68,40],[50,48],[31,57],[69,57]],[[33,42],[67,42],[50,50],[33,58],[67,58]],[[31,41],[68,41],[50,49],[31,58],[68,58]],[[32,40],[67,40],[50,48],[32,56],[67,56]],[[33,43],[68,43],[50,50],[33,58],[68,58]],[[31,41],[69,41],[50,49],[31,59],[69,59]],[[31,41],[69,41],[50,49],[31,58],[69,58]],[[31,40],[69,40],[50,50],[31,60],[69,60]],[[31,41],[69,41],[49,49],[31,58],[69,58]],[[31,41],[69,41],[50,50],[31,59],[69,59]],[[32,43],[68,43],[50,50],[32,58],[68,58]],[[25,47],[50,34],[75,46],[50,59],[50,47]],[[34,43],[67,43],[50,51],[34,58],[67,58]],[[27,48],[36,35],[64,35],[50,57],[73,48]],[[28,45],[50,36],[72,45],[37,57],[64,57]],[[30,43],[50,37],[70,43],[34,56],[66,56]]];
// 20 séries de 9 cartes (★ : 1,1,2,2,3,3,4,4,5) ; la série 1 est dans l'appli (tm/card-X.webp), les 19 autres sont des paquets de 9 images (0,1 Mo, site/tm/c/NN.bin)
const SER = [
  ['Trésors TWIKAP', '🦀 Crabe farceur|🍉 Pastèque|🦜 Perroquet|🛹 Skate|🐪 Chameau|🐧 Pingouin|🦖 Dino|🦄 Licorne|👑 Couronne TWIKAP'],
  ['Fruits fous', '🍌 Banane|🍓 Fraise|🍍 Ananas|🥥 Noix de coco|🍒 Cerises|🥭 Mangue|🍇 Raisin royal|🍑 Pêche dorée|🍋 Citron d’or'],
  ['Océan', '🐟 Poisson|🐚 Coquillage|🦐 Crevette|🐙 Poulpe|🐢 Tortue|🐬 Dauphin|🦈 Requin|🐋 Baleine|🧜 Sirène'],
  ['Désert', '🌵 Cactus|🦂 Scorpion|🐍 Serpent|🦎 Lézard|🏺 Amphore|🐫 Dromadaire|🗿 Statue|🏜️ Oasis|🧞 Génie'],
  ['Banquise', '❄️ Flocon|⛄ Bonhomme|🧤 Moufles|🦭 Phoque|🛷 Luge|🐻‍❄️ Ours polaire|🏔️ Sommet|🧊 Cristal|🐺 Loup blanc'],
  ['Jungle', '🍃 Feuille|🐸 Grenouille|🦋 Papillon|🐒 Singe|🦥 Paresseux|🐆 Jaguar|🦍 Gorille|🐅 Tigre|🗺️ Carte au trésor'],
  ['Volcan', '🪨 Roche|🔥 Flamme|🌶️ Piment|🧨 Pétard|🌋 Volcan|☄️ Météore|💎 Rubis|🐦‍🔥 Phénix|🐲 Dragon de lave'],
  ['Espace', '🌑 Lune|🛰️ Satellite|👨‍🚀 Astronaute|🚀 Fusée|🪐 Saturne|🛸 Soucoupe|👽 Alien|🌌 Galaxie|🌟 Supernova'],
  ['Ferme', '🐔 Poule|🐷 Cochon|🐑 Mouton|🐄 Vache|🌻 Tournesol|🚜 Tracteur|🐴 Cheval|🦚 Paon|🥚 Œuf d’or'],
  ['Château', '🛡️ Bouclier|🏹 Arc|⚔️ Épées|🤴 Prince|🏰 Donjon|🧙 Mage|🐉 Dragon|💍 Anneau royal|🗡️ Épée légendaire'],
  ['Fête foraine', '🎈 Ballon|🍿 Pop-corn|🍭 Sucette|🎪 Chapiteau|🎠 Manège|🎡 Grande roue|🎢 Grand huit|🤡 Clown|🎟️ Ticket d’or'],
  ['Récif', '🐠 Poisson-clown|🪸 Corail|🐡 Poisson-globe|🦞 Homard|🦑 Calamar|🪼 Méduse|🐳 Cachalot|⚓ Ancre|🔱 Trident'],
  ['Far West', '🥾 Bottes|🪢 Lasso|🤠 Cowboy|💰 Butin|🚂 Locomotive|🦬 Bison|🐎 Mustang|🌅 Coucher de soleil|⭐ Étoile du shérif'],
  ['Vikings', '🥩 Festin|🪓 Hache|🐺 Loup|🛶 Drakkar|🐻 Ours|🦅 Aigle|🔨 Marteau des dieux|🌈 Pont arc-en-ciel|🪖 Casque du roi'],
  ['Pyramides', '🐈 Chat sacré|🪲 Scarabée|🌾 Papyrus|🐊 Crocodile|🔺 Pyramide|🦅 Faucon|⚱️ Urne|🧿 Œil d’Horus|🤴 Pharaon'],
  ['Forêt enchantée', '🍄 Champignon|🦔 Hérisson|🦉 Hibou|🦊 Renard|🧚 Fée|🌳 Chêne ancien|🦌 Cerf|🧝 Elfe|🔮 Boule magique'],
  ['Pirates', '🦜 Ara|🧭 Boussole|🍾 Message|🗺️ Carte|☠️ Drapeau|⛵ Galion|🦑 Kraken|💰 Coffre perdu|🏴‍☠️ Capitaine'],
  ['Pôle Nord', '🦌 Renne|🍪 Biscuit|🧦 Chaussette|🎄 Sapin|🔔 Clochette|🎁 Cadeau|🛷 Traîneau|🧝 Lutin|🎅 Père Noël'],
  ['Safari', '🦓 Zèbre|🦒 Girafe|🐗 Phacochère|🦛 Hippo|🐘 Éléphant|🦏 Rhinocéros|🐆 Guépard|🦁 Lion|🌍 Roi de la savane'],
  ['Labo secret', '🧪 Fiole|🔬 Microscope|🧲 Aimant|⚗️ Alambic|🤖 Robot|🧬 ADN|💡 Idée géniale|🦾 Bras bionique|🧠 Super cerveau'],
];
const CARDS = SER.flatMap((s, si) => s[1].split('|').map((x, j) => { const k = x.indexOf(' '); return [si === 0 ? '<img class="t2ci" src="tm/card-' + j + '.webp" alt="" draggable="false">' : '<span class="t2ce">' + x.slice(0, k) + '</span>', x.slice(k + 1), si]; }));
const curl = k => BU.replace(/b\/$/, 'c/') + String(k).padStart(2, '0') + '.bin', CP = {};
const cimg = i => '<img class="t2ci" alt="" draggable="false" src="' + CP[i / 9 | 0].u[i % 9] + '">';
function cim(i) { // image de la carte ; l'emoji s'affiche en attendant son paquet, et sans réseau
  const k = i / 9 | 0; if (!k) return CARDS[i][0]; if (CP[k] && CP[k].u) return cimg(i);
  if (!CP[k]) pack(CP, k, curl(k), 9).then(() => document.querySelectorAll('.t2ce[data-ci]').forEach(e => { if ((e.dataset.ci / 9 | 0) === k) e.outerHTML = cimg(+e.dataset.ci); }), () => {});
  return CARDS[i][0].replace('>', ' data-ci="' + i + '">');
}
const serLv = s => s <= 1 ? 1 : 2 * s - 1; // village où la série se débloque (comme tmUnl côté serveur)
const RAR = ['#60a5fa', '#34d399', '#a78bfa', '#f59e0b', '#f43f5e'];
const CHEST = { bois: ['Coffre en bois', 'Surtout ★ et ★★'], or: ['Coffre en or', '★★★ ou mieux garanti'], magie: ['Coffre magique', '★★★★ ou mieux garanti · ★★★★★ ici seulement'] };
const EVD = {
  gold: ['🪙', 'Ruée vers l’or', 'Les pièces gagnées à la machine sont doublées.', '#f59e0b'],
  raid: ['🦝', 'Folie des pillages', 'Les pillages rapportent deux fois plus.', '#64748b'],
  attack: ['🔨', 'Folie des attaques', 'Les attaques rapportent deux fois plus.', '#ef4444'],
  build: ['🏗️', 'Chantier en promo', 'Bâtiments et réparations à −25 %.', '#22c55e'],
  cards: ['🃏', 'Pluie de cartes', 'Une carte en plus dans chaque coffre.', '#8b5cf6'],
};
for (const k in EVD) EVD[k][0] = '<img class="t2ei" src="tm/ev-' + k + '.webp" alt="" draggable="false">';
const GIFT = '<img class="t2ei" src="tm/gift.webp" alt="" draggable="false">', CHIMG = k => '<img class="t2chi" src="tm/ch-' + k + '.webp" alt="" draggable="false">';
const wait = ms => new Promise(z => setTimeout(z, ms));
const hms = ms => { ms = Math.max(0, ms); const h = Math.floor(ms / 3600e3), m = Math.floor(ms / 60e3) % 60, s = Math.floor(ms / 1e3) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };

// paysage du fond (collines, palmiers, village au loin) : remplit l'écran derrière la machine
const LAND = '<svg class="t2land" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
  '<path d="M0 150Q60 105 120 130T240 118T400 128V300H0Z" fill="#a7e3a1"/>' +
  '<g fill="#e9f6ff" opacity=".9"><path d="M150 128l14-22 14 22z"/><rect x="153" y="128" width="22" height="16" fill="#fde68a"/><path d="M260 120l10-16 10 16z"/><rect x="262" y="120" width="16" height="12" fill="#fca5a5"/><rect x="205" y="98" width="8" height="30" fill="#c4b5fd"/><path d="M201 98l8-12 8 12z" fill="#7c3aed"/><rect x="219" y="104" width="10" height="24" fill="#c4b5fd"/><path d="M216 104l8-12 8 12z" fill="#7c3aed"/></g>' +
  '<path d="M0 190Q80 140 170 175T330 160T400 170V300H0Z" fill="#6cc46a"/>' +
  '<path d="M0 230Q100 190 200 222T400 205V300H0Z" fill="#43a047"/>' +
  '<g stroke="#2e7d32" stroke-width="2" fill="none" opacity=".35"><path d="M30 250q6-8 12 0M80 262q6-8 12 0M300 248q6-8 12 0M350 266q6-8 12 0M200 270q6-8 12 0"/></g>' +
  '<g transform="translate(26 196)"><path d="M10 60Q14 30 8 0" stroke="#8d5a2b" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#2f9e44"><path d="M8 2Q-14 -6 -26 10Q-8 0 8 6Z"/><path d="M8 2Q30 -8 40 8Q22 0 8 6Z"/><path d="M8 2Q-4 -22 -20 -22Q-2 -14 8 6Z"/><path d="M8 2Q24 -22 36 -16Q18 -12 8 6Z"/></g></g>' +
  '<g transform="translate(352 186) scale(.85)"><path d="M10 60Q4 30 10 0" stroke="#8d5a2b" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#2b8a3e"><path d="M10 2Q-12 -6 -24 10Q-6 0 10 6Z"/><path d="M10 2Q32 -8 42 8Q24 0 10 6Z"/><path d="M10 2Q-2 -22 -18 -22Q0 -14 10 6Z"/><path d="M10 2Q26 -22 38 -16Q20 -12 10 6Z"/></g></g>' +
  '<g fill="#f472b6"><circle cx="70" cy="240" r="3"/><circle cx="76" cy="244" r="3"/><circle cx="320" cy="232" r="3"/></g><g fill="#fde047"><circle cx="120" cy="256" r="3"/><circle cx="280" cy="252" r="3"/><circle cx="240" cy="276" r="3"/></g>' +
  '</svg>';
let cssOn = false;
function css() {
  if (cssOn) return; cssOn = true;
  const s = document.createElement('style'); s.textContent = `
.tm2{position:fixed;inset:0;z-index:86;display:flex;flex-direction:column;font-family:'Lilita One',Rubik,system-ui,sans-serif;color:#fff;overflow:hidden;background:linear-gradient(#4fb3ee,#bfe8ff 55%,#eaf8ff);padding-top:var(--sat,0px);user-select:none;-webkit-user-select:none}
.tm2 *{box-sizing:border-box}
.tm2 button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.tm2 .o,.tm2 .t2o{-webkit-text-stroke:1.6px ${O};paint-order:stroke fill;text-shadow:0 2px 0 ${O}}
.t2sv{width:100%;height:100%;display:block;overflow:visible}
.t2cloud{position:absolute;width:160px;height:46px;border-radius:40px;background:#fff;opacity:.85;filter:blur(.3px);box-shadow:40px -18px 0 6px #fff,86px 2px 0 -2px #fff}
.t2top{position:relative;z-index:3;display:flex;align-items:center;gap:7px;padding:8px 10px 6px}
.t2pill{position:relative;display:flex;align-items:center;height:34px;min-width:0;flex:1 1 0;max-width:170px;padding:0 26px 0 34px;border-radius:12px;border:3px solid #4a250d;background:linear-gradient(#b4743f,#7b4421);box-shadow:inset 0 2px 0 #d49a62,0 3px 0 ${O};color:#fff;font-size:16px}
.t2pill i{position:absolute;left:-8px;top:50%;transform:translateY(-50%);width:40px;height:40px;font-style:normal;font-size:26px;line-height:40px;text-align:center}
.t2pill b{font-weight:400;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.t2pill em{position:absolute;right:-6px;top:-8px;width:22px;height:22px;border-radius:7px;background:linear-gradient(#7ee04f,#2f9e1b);border:2px solid ${O};font-style:normal;font-size:17px;line-height:16px;text-align:center}
.t2sh{display:flex;gap:1px;flex:none}.t2sh span{width:22px;height:24px;display:block}.t2sh span.off{filter:grayscale(1) brightness(.85);opacity:.55}
.t2menu{flex:none;width:38px;height:38px;border-radius:11px;border:3px solid #7c2d12;background:linear-gradient(#fb923c,#ea580c);box-shadow:0 3px 0 ${O};color:#fff;font-size:20px;line-height:26px}
.t2main{position:relative;z-index:2;flex:1;width:100%;align-self:stretch;min-height:0;display:flex;flex-direction:column;align-items:center;overflow:hidden}
.t2side{position:absolute;right:6px;top:4px;z-index:4;display:flex;flex-direction:column;gap:12px}.t2side.lo{top:auto;bottom:118px}.t2side.lo .t2ev{width:48px;height:48px;font-size:25px;line-height:40px}
.t2ev{position:relative;width:54px;height:54px;border-radius:50%;border:3px solid ${O};background:radial-gradient(circle at 35% 30%,#fff8,transparent 45%),var(--c,#f59e0b);box-shadow:0 3px 0 ${O};font-size:28px;line-height:46px;text-align:center;padding:0}
.t2ev.dim{filter:saturate(.35) brightness(.9)}.t2ev.glow{animation:t2glow 1.4s ease-in-out infinite}
.t2ev small{position:absolute;left:50%;bottom:-11px;transform:translateX(-50%);white-space:nowrap;font-size:11px;line-height:15px;padding:0 6px;border-radius:8px;background:#7a1d0d;border:2px solid ${O};color:#fff}
.t2ev b{position:absolute;right:-4px;top:-4px;width:18px;height:18px;border-radius:50%;background:#ef4444;border:2px solid #fff;font-size:12px;line-height:14px;font-weight:400}
@keyframes t2glow{50%{box-shadow:0 3px 0 ${O},0 0 18px 4px #fff8}}
.t2ban{position:relative;color:#fff;margin:6px auto 0;padding:5px 28px 7px;background:linear-gradient(#ef4444,#b91c1c);border:3px solid #7f1d1d;border-radius:8px;box-shadow:0 3px 0 ${O};font-size:19px;line-height:1.1;text-align:center;max-width:78%}
.t2ban small{display:block;font-size:12px;opacity:.95}
.t2ban:before,.t2ban:after{content:'';position:absolute;top:8px;width:18px;height:100%;background:#991b1b;z-index:-1;border:3px solid #7f1d1d}
.t2ban:before{left:-14px;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,40% 50%)}.t2ban:after{right:-14px;clip-path:polygon(0 0,100% 0,60% 50%,100% 100%,0 100%)}
.t2prog{position:relative;width:min(260px,60%);height:22px;margin:8px auto 0;border-radius:11px;border:3px solid #4a250d;background:#5b2e10;overflow:hidden;box-shadow:0 2px 0 ${O}}
.t2prog i{position:absolute;inset:0 auto 0 0;background:linear-gradient(#86ef5b,#2f9e1b);border-radius:8px 0 0 8px}
.t2prog span{position:relative;display:block;text-align:center;font-size:14px;line-height:16px;color:#fff}
.t2mach{position:relative;margin:22px auto 0;width:min(372px,80%);padding:11px;border-radius:24px;background:linear-gradient(#ffe27a,#e59a14);border:4px solid #7a3d0a;box-shadow:inset 0 3px 0 #fff3b0,0 5px 0 ${O},0 10px 24px #0004}
.t2mach:before{content:'';position:absolute;left:18px;right:18px;top:-14px;height:18px;border-radius:12px 12px 0 0;background:linear-gradient(#ef4444,#b91c1c);border:3px solid #7f1d1d;border-bottom:0}
.t2win{display:flex;gap:6px;padding:8px;border-radius:16px;background:#7a3d0a;box-shadow:inset 0 3px 8px #0008}
.t2reel{--h:min(108px,23vw);position:relative;flex:1;height:var(--h);border-radius:12px;overflow:hidden;background:linear-gradient(#e9e2d3,#fffdf6 30%,#fffdf6 70%,#e2d9c5)}
.t2reel:after{content:'';position:absolute;inset:0;background:linear-gradient(#0004,transparent 25%,transparent 75%,#0004);pointer-events:none}
.t2strip{will-change:transform}
.t2cell{height:var(--h);padding:10%;display:flex;align-items:center;justify-content:center}
.t2strip.spin{animation:t2roll .22s linear infinite;filter:blur(1.5px)}
@keyframes t2roll{from{transform:translateY(0)}to{transform:translateY(calc(var(--h) * -7))}}
.t2reel.win{box-shadow:inset 0 0 0 4px #fde047;animation:t2pop .5s}
@keyframes t2pop{40%{transform:scale(1.08)}}
.t2msg{min-height:30px;margin:8px auto 0;padding:3px 14px;border-radius:14px;background:#0005;font-size:17px;text-align:center;max-width:92%}
.t2msg.big{font-size:21px;background:linear-gradient(#f97316,#c2410c);border:3px solid ${O};animation:t2pop .5s}
.t2nrg{position:relative;width:min(300px,72%);height:30px;margin:8px auto 0;border-radius:15px;border:3px solid #0c4a6e;background:#0b3a57;overflow:hidden;box-shadow:0 3px 0 ${O}}
.t2nrg i{position:absolute;inset:0 auto 0 0;background:linear-gradient(#67e8f9,#0891b2)}
.t2nrg span{position:relative;display:block;text-align:center;font-size:18px;line-height:24px}
.t2nx{margin-top:3px;font-size:13px;color:#0c4a6e;text-shadow:none;text-align:center}
.t2ctl{display:flex;align-items:center;gap:10px;margin:auto auto 12px;padding-top:8px}
.t2slot{flex:1;display:flex;flex-direction:column;justify-content:center;width:100%}
.t2bet{width:64px;height:64px;border-radius:50%;border:4px solid #7c2d12;background:radial-gradient(circle at 35% 30%,#fdba74,#ea580c 60%);box-shadow:0 4px 0 ${O};color:#fff;font-size:22px}
.t2spin{position:relative;width:min(210px,52vw);height:86px;border-radius:26px;border:4px solid #7a3d0a;background:linear-gradient(#fff3a0,#ffcc2e 45%,#f0a000);box-shadow:inset 0 4px 0 #fffbe0,0 7px 0 #7a3d0a,0 12px 20px #0005;color:#b45309;transition:transform .08s,box-shadow .08s}
.t2spin b{display:block;font-size:34px;font-weight:400;color:#fff;-webkit-text-stroke:2px #9a3412;paint-order:stroke fill;text-shadow:0 3px 0 #9a3412}
.t2spin small{display:block;font-size:12px;color:#9a3412}
.t2spin:active,.t2spin.down{transform:translateY(5px);box-shadow:inset 0 4px 0 #fffbe0,0 2px 0 #7a3d0a}
.t2spin:disabled{filter:grayscale(.7);opacity:.85}
.t2spin.auto{background:linear-gradient(#bbf7d0,#4ade80 45%,#16a34a)}.t2spin.auto b{-webkit-text-stroke-color:#14532d;text-shadow:0 3px 0 #14532d}.t2spin.auto small{color:#14532d}
.t2nav{position:relative;z-index:3;display:flex;gap:4px;padding:6px 6px calc(6px + var(--sab,0px));background:linear-gradient(#a8693a,#6e3b18);border-top:3px solid #4a250d}
.t2nav button{position:relative;flex:1;border:0;border-radius:12px;background:transparent;color:#fde8c8;font-size:12px;padding:4px 0 2px}
.t2nav button i{display:block;font-style:normal;font-size:24px;line-height:28px}
.t2nav button.on{background:linear-gradient(#ffd75e,#e59a14);color:#fff;box-shadow:inset 0 2px 0 #fff3b0,0 2px 0 ${O};transform:translateY(-4px)}
.t2nav button b{position:absolute;right:16%;top:0;min-width:18px;height:18px;border-radius:9px;background:#ef4444;border:2px solid #fff;font-size:11px;line-height:14px;color:#fff;font-weight:400}
.t2scene{position:relative;width:100%;align-self:stretch;flex:1;min-height:220px;overflow:hidden}
.t2isl{position:absolute;left:4%;right:4%;top:30%;bottom:6%;border-radius:50%;box-shadow:inset 0 -10px 0 var(--e),0 10px 0 #0002}
.t2deco{position:absolute;font-size:26px;opacity:.95;pointer-events:none}
.t2bd{position:absolute;transform:translate(-50%,-80%);display:flex;flex-direction:column;align-items:center;border:0;background:none;padding:0}
.t2bd i{font-style:normal;line-height:1;filter:drop-shadow(0 4px 0 #0003);transition:font-size .3s}
.t2bd.k0 i{opacity:.28;filter:grayscale(1)}
.t2bd.dm i{filter:grayscale(.85) brightness(.75) drop-shadow(0 4px 0 #0003)}
.t2bd .boom{position:absolute;top:-6px;right:-10px;font-size:20px;animation:t2wob 1s infinite}
.t2bd .smk{position:absolute;top:-20px;left:30%;font-size:18px;opacity:.7;animation:t2smoke 2s infinite}
@keyframes t2wob{50%{transform:rotate(12deg) scale(1.1)}}
@keyframes t2smoke{from{transform:translateY(0);opacity:.7}to{transform:translateY(-18px);opacity:0}}
.t2bd u{text-decoration:none;font-size:10px;letter-spacing:-1px;color:#fde047;-webkit-text-stroke:1px ${O};paint-order:stroke fill}
.t2bd.up i{animation:t2grow .6s}@keyframes t2grow{40%{transform:scale(1.35) translateY(-8px)}}
.t2bcs{display:flex;gap:5px;width:100%;padding:6px 6px 8px}
.t2bc{flex:1;min-width:0;border-radius:12px;border:3px solid #8a5a2b;background:linear-gradient(#fff6e5,#f3dcb5);box-shadow:0 3px 0 ${O};padding:4px 2px 0;color:${O};display:flex;flex-direction:column;align-items:center}
.t2bc .ss{font-size:9px;letter-spacing:-1px;color:#d6c3a3;white-space:nowrap}.t2bc .ss b{color:#f59e0b;font-weight:400}
.t2bc i{font-style:normal;font-size:28px;line-height:36px}
.t2bc em{width:100%;margin-top:3px;border-radius:0 0 8px 8px;font-style:normal;font-size:12px;line-height:20px;color:#fff;background:#9ca3af;-webkit-text-stroke:1px ${O};paint-order:stroke fill;white-space:nowrap;overflow:hidden}
.t2bc.can em{background:linear-gradient(#86ef5b,#2f9e1b)}.t2bc.rep em{background:linear-gradient(#fdba74,#ea580c)}.t2bc.done{opacity:.7}.t2bc.done em{background:#a16207}
.t2pane{width:100%;flex:1;min-height:0;overflow:auto;padding:4px 10px 12px}
.t2h{margin:10px 0 4px;font-size:22px;text-align:center}
.t2box{border-radius:18px;border:3px solid #8a5a2b;background:linear-gradient(#fff6e5,#f3dcb5);box-shadow:0 4px 0 ${O};padding:10px;color:${O};margin:8px auto;max-width:520px}
.t2grid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.t2card{position:relative;aspect-ratio:3/4;border-radius:12px;border:3px solid ${O};background:linear-gradient(160deg,#fff,var(--r));box-shadow:0 3px 0 ${O};padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff}
.t2card i{font-style:normal;font-size:clamp(30px,10vw,44px);line-height:1.1}.t2card i .t2ci{width:clamp(56px,19vw,84px);height:auto;display:block;filter:drop-shadow(0 3px 2px #0004)}.big .t2ci{width:130px;height:auto}
.t2card .st{position:absolute;top:-9px;left:0;right:0;text-align:center;font-size:13px;color:#fde047;-webkit-text-stroke:1px ${O};paint-order:stroke fill;letter-spacing:-1px}
.t2card .nm{position:absolute;bottom:0;left:0;right:0;font-size:11px;line-height:16px;padding:1px 2px 2px;background:#0006;border-radius:0 0 9px 9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.t2card .n{position:absolute;right:-6px;bottom:14px;min-width:28px;height:24px;border-radius:12px;background:#fde8e8;border:2px solid ${O};color:#7f1d1d;font-size:13px;line-height:20px}
.t2card.no{background:linear-gradient(160deg,#6b7280,#374151)}.t2card.no i{filter:brightness(0);opacity:.35}
.t2card.new:after{content:attr(data-nw);position:absolute;top:12px;left:-4px;padding:1px 5px;border-radius:6px;background:#ef4444;border:2px solid #fff;font-size:9px}
.t2chs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.t2ch{border-radius:14px;border:3px solid #8a5a2b;background:linear-gradient(#fff6e5,#f3dcb5);box-shadow:0 3px 0 ${O};padding:6px 4px 0;color:${O};display:flex;flex-direction:column;align-items:center;text-align:center}
.t2ch .ic{width:64px;height:64px}.t2ch b{font-weight:400;font-size:13px;line-height:1.1}.t2ch small{font-family:Rubik,sans-serif;font-size:10px;color:#7c5a3a;min-height:24px}
.t2buy{margin:4px 0 0;width:100%;border:0;border-top:3px solid #8a5a2b;border-radius:0 0 10px 10px;padding:6px 0;background:linear-gradient(#86ef5b,#2f9e1b);color:#fff;font-size:15px;-webkit-text-stroke:1px ${O};paint-order:stroke fill}
.t2buy.sure{background:linear-gradient(#fdba74,#ea580c)}
.t2row{display:flex;gap:8px}.t2row>*{flex:1}
.t2wbtn{border-radius:14px;border:3px solid #1e3a8a;background:linear-gradient(#93c5fd,#2563eb);box-shadow:0 3px 0 ${O};color:#fff;font-size:15px;padding:10px 6px}
.t2wbtn.g{border-color:#14532d;background:linear-gradient(#86ef5b,#2f9e1b)}.t2wbtn.p{border-color:#4c1d95;background:linear-gradient(#c4b5fd,#7c3aed)}
.t2note{font-family:Rubik,sans-serif;font-size:12px;color:#7c5a3a;text-align:center;margin:6px 0 0}
.t2ov{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:#0009;animation:t2fade .2s;padding:16px}
@keyframes t2fade{from{opacity:0}}
.t2pop{position:relative;width:min(380px,100%);max-height:92%;overflow:auto;overscroll-behavior:contain;border-radius:22px;border:4px solid #7a3d0a;background:linear-gradient(#fff6e5,#f0d2a2);box-shadow:0 6px 0 ${O};padding:16px 12px 14px;color:${O};text-align:center;animation:t2in .35s cubic-bezier(.2,1.5,.4,1)}
@keyframes t2in{from{transform:scale(.6);opacity:0}}
.t2pop h3{margin:0 auto 10px;width:max-content;max-width:100%;padding:6px 22px;border-radius:12px;background:linear-gradient(#60a5fa,#1d4ed8);border:3px solid #1e3a8a;color:#fff;font-weight:400;font-size:22px}
.t2pop p{font-family:Rubik,sans-serif;font-size:14px;margin:6px 0}
.t2pop .big{font-size:56px;line-height:1.2}.t2ei{width:78%;height:78%;object-fit:contain;vertical-align:middle;filter:drop-shadow(0 2px 1px #0005)}.t2pop .big .t2ei{width:110px;height:110px}.t2chi{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 3px 2px #0004)}
.t2ok{margin-top:10px;min-width:150px;border-radius:14px;border:3px solid #14532d;background:linear-gradient(#86ef5b,#2f9e1b);box-shadow:0 3px 0 ${O};color:#fff;font-size:20px;padding:8px 18px}
.t2x{position:absolute;right:6px;top:6px;width:36px;height:36px;border-radius:50%;border:3px solid #7f1d1d;background:linear-gradient(#f87171,#dc2626);color:#fff;font-size:20px;line-height:24px;box-shadow:0 3px 0 ${O}}
.t2foe{position:relative;height:200px;margin:6px 0;border-radius:16px;overflow:hidden}
.t2holes{display:flex;gap:10px;justify-content:center;margin:14px 0 4px}
.t2hole{width:92px;height:70px;border-radius:50%;border:4px solid #5b3412;background:radial-gradient(ellipse at 50% 40%,#3b2414,#8a5a2b 70%);box-shadow:0 4px 0 ${O};color:#fff;font-size:30px}
.t2hole small{display:block;font-size:13px}.t2hole.win{background:radial-gradient(#fde047,#f59e0b);color:${O}}.t2hole.dim{opacity:.55}
.t2hit{position:absolute;font-size:46px;animation:t2drop .45s ease-in forwards;pointer-events:none}
@keyframes t2drop{from{transform:translate(-50%,-160%) rotate(-40deg)}to{transform:translate(-50%,-60%) rotate(20deg)}}
.t2chbig{width:150px;height:150px;margin:6px auto;animation:t2bob 1.2s ease-in-out infinite}
.t2chbig.open{animation:t2shk .5s}
@keyframes t2bob{50%{transform:translateY(-8px)}}@keyframes t2shk{20%,60%{transform:rotate(-8deg)}40%,80%{transform:rotate(8deg)}}
.t2got{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.t2got .t2card{width:82px;animation:t2flip .45s both}
@keyframes t2flip{from{transform:rotateY(90deg) scale(.6)}}
.t2toast{position:absolute;left:50%;top:70px;transform:translateX(-50%);z-index:30;max-width:90%;padding:8px 14px;border-radius:14px;background:#111c;font-family:Rubik,sans-serif;font-size:14px;text-align:center;animation:t2fade .2s}
.t2conf{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:25;opacity:.85}.t2conf i{position:absolute;top:-20px;width:9px;height:14px;animation:t2fall 1.8s linear forwards}
@keyframes t2fall{to{transform:translateY(110vh) rotate(720deg)}}
.tm2.dark .t2nx{color:#e0f2fe}
@media (max-width:380px){.t2top{gap:5px;padding:8px 8px 6px}.t2pill{padding:0 18px 0 28px;font-size:14px;height:32px}.t2pill i{width:34px;height:34px;line-height:34px;left:-7px;font-size:22px}.t2sh span{width:15px;height:17px}.t2menu{width:34px;height:34px}.t2ev{width:44px;height:44px;font-size:22px;line-height:36px}.t2side{gap:9px}.t2bc i{font-size:24px}.t2bc em{font-size:11px}}
@media (max-height:640px){.t2mach{margin-top:14px}.t2reel{--h:min(84px,21vw)}.t2spin{height:72px}.t2spin b{font-size:28px}.t2bet{width:56px;height:56px}}
.tm2.shake{animation:t2shk .4s}
.t2soon{display:flex;align-items:center;justify-content:center;background:repeating-linear-gradient(135deg,#1e1b4b 0 26px,#272466 26px 52px)}.t2soonc{text-align:center;color:#fff;padding:70px 22px 20px;max-width:330px}.t2soonb{font-size:74px;animation:t2bob 3s ease-in-out infinite}@keyframes t2bob{50%{transform:translateY(-8px)}}.t2soonc h3{font-size:34px;margin:6px 0 10px;color:#fde047}.t2soonc p{margin:6px 0;font-size:15px;opacity:.92}.t2soonl{display:flex;justify-content:center;gap:8px;margin-top:16px}.t2soonl i{width:34px;height:12px;border-radius:3px;background:repeating-linear-gradient(135deg,#facc15 0 8px,#111 8px 16px)}
.t2scene.art{container-type:size}.t2artbg{position:absolute;inset:-20px;background:center/cover;filter:blur(14px) saturate(1.1)}.t2art{position:absolute;left:50%;top:50%;transform:translate(-50%,-46%);width:min(100cqw,75cqh);height:min(133.3cqw,100cqh);background:center/100% 100% no-repeat;animation:t2float 5s ease-in-out infinite}
@keyframes t2float{50%{transform:translate(-50%,-48%)}}
.t2art .t2bd i{filter:drop-shadow(0 5px 2px #0005)}
.t2img{object-fit:contain;pointer-events:none;-webkit-user-drag:none}
.tm2.art{background:url(tm/bg-slot.webp) 50% 40%/cover no-repeat,#7cc36a}.tm2.art .t2land,.tm2.art .t2sun{display:none}.tm2.art .t2sky .t2cloud{opacity:.45}.tm2.art .t2nx{color:#fff;text-shadow:0 1px 2px #0008}
.tm2.pn .t2pane>.t2note{color:#fff;text-shadow:0 1px 3px #000}
.tm2.art.pn{background:url(tm/bg-pane.webp) 50% 30%/cover no-repeat,#8a5a2b}.tm2.art.pn .t2sky{display:none}

/* ---- paysage du fond et machine v3 ---- */
.t2land{position:absolute;left:0;right:0;bottom:0;width:100%;height:66%;display:block}
.tm2.dark .t2land{filter:brightness(.45) saturate(.7) hue-rotate(200deg)}
.t2mach{background:linear-gradient(90deg,#c97a06,#ffe27a 18%,#ffd34d 50%,#ffe27a 82%,#c97a06)}
.t2mach:after{content:'';position:absolute;right:-26px;top:18%;width:14px;height:56%;border-radius:7px;background:linear-gradient(90deg,#9ca3af,#f3f4f6,#6b7280);border:3px solid ${O};z-index:-1}
.t2lever{position:absolute;right:-36px;top:4%;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fca5a5,#dc2626 55%,#7f1d1d);border:3px solid ${O};box-shadow:0 3px 0 ${O};transition:transform .25s;z-index:1}
.t2mach.go .t2lever{transform:translateY(60px)}
.t2riv{position:absolute;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#b45309);border:2px solid #7a3d0a}
.t2win{background:linear-gradient(#5b2a06,#7a3d0a);gap:7px}
.t2reel{border:3px solid #b45309;box-shadow:inset 0 0 0 2px #fde68a,inset 0 8px 14px #0003,inset 0 -8px 14px #0003;background:url(tm/reel-bg.webp) center/100% 100%,linear-gradient(#efe6d2,#fffdf6 28%,#fffdf6 72%,#e7dcc3)}
.t2reel:before{content:'';position:absolute;left:6%;right:6%;top:4%;height:26%;border-radius:10px;background:linear-gradient(#ffffffb0,#fff0);z-index:1;pointer-events:none}
.t2cell{filter:drop-shadow(0 3px 0 #0002)}
.t2pane{background:radial-gradient(circle at 50% 0,#ffffff55,transparent 60%)}

/* ---- graphismes v3 : ciel vivant, machine lumineuse, pièces qui volent, île avec mer ---- */
.t2sky{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.t2sun{position:absolute;right:-90px;top:-90px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,#fff9c4 0 22%,#ffe57a55 23% 34%,transparent 35%)}
.t2sun:before{content:'';position:absolute;inset:-60px;background:repeating-conic-gradient(#fff6 0 8deg,transparent 8deg 22deg);border-radius:50%;-webkit-mask:radial-gradient(circle,#000 20%,transparent 70%);mask:radial-gradient(circle,#000 20%,transparent 70%);animation:t2rot 40s linear infinite}
@keyframes t2rot{to{transform:rotate(360deg)}}
.t2sky .t2cloud{animation:t2drift 60s linear infinite}.t2sky .t2cloud.b{animation-duration:85s;animation-delay:-30s}.t2sky .t2cloud.c{animation-duration:110s;animation-delay:-70s;opacity:.6}
@keyframes t2drift{from{transform:translateX(-220px) scale(var(--s,1))}to{transform:translateX(calc(100vw + 60px)) scale(var(--s,1))}}
.tm2.dark .t2sun{display:none}.tm2.dark .t2sky:after{content:'';position:absolute;inset:0;background:radial-gradient(1.5px 1.5px at 20% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 18%,#fff,transparent),radial-gradient(2px 2px at 85% 45%,#fff,transparent),radial-gradient(1.5px 1.5px at 40% 60%,#fff,transparent),radial-gradient(1.5px 1.5px at 10% 75%,#fff,transparent);animation:t2tw 3s ease-in-out infinite}
@keyframes t2tw{50%{opacity:.4}}
.t2lights{position:absolute;left:10px;right:10px;top:-11px;height:12px;display:flex;justify-content:space-around;z-index:2;pointer-events:none}
.t2lights i{width:9px;height:9px;border-radius:50%;background:#fff7c2;border:2px solid #7f1d1d;box-shadow:0 0 6px #fde047;animation:t2bulb 1.2s steps(1) infinite}
.t2lights i:nth-child(2n){animation-delay:-.6s}
@keyframes t2bulb{50%{background:#f59e0b;box-shadow:none}}
.t2mach.go .t2lights i{animation-duration:.3s}.t2mach.won .t2lights i{animation-duration:.15s;background:#fff}
.t2mach.won{animation:t2pop .5s}
.t2pay{position:absolute;left:14px;right:14px;top:50%;height:4px;margin-top:-2px;border-radius:2px;background:#ef444499;box-shadow:0 0 6px #ef4444;z-index:2;pointer-events:none;opacity:.55}
.t2mach.won .t2pay{background:#fde047;box-shadow:0 0 12px #fde047;opacity:1}
.t2win{position:relative}
.t2reel.win .t2cell:first-child{animation:t2glowc .6s ease-in-out 3}
@keyframes t2glowc{50%{filter:drop-shadow(0 0 10px #fde047) brightness(1.2);transform:scale(1.12)}}
.t2fly{position:absolute;z-index:40;width:30px;height:30px;pointer-events:none;transition:transform .7s cubic-bezier(.5,-.3,.7,1),opacity .7s}
.t2bigwin{position:absolute;inset:0;z-index:35;display:flex;align-items:center;justify-content:center;pointer-events:none}
.t2bigwin:before{content:'';position:absolute;width:520px;height:520px;background:repeating-conic-gradient(#fde04788 0 10deg,transparent 10deg 24deg);border-radius:50%;-webkit-mask:radial-gradient(circle,#000 25%,transparent 68%);mask:radial-gradient(circle,#000 25%,transparent 68%);animation:t2rot 6s linear infinite}
.t2bigwin b{position:relative;font-weight:400;font-size:clamp(44px,14vw,72px);line-height:1;color:#ffe14d;-webkit-text-stroke:3px #7a3d0a;paint-order:stroke fill;text-shadow:0 5px 0 #7a3d0a,0 0 30px #fde047;animation:t2zoom 1.8s cubic-bezier(.2,1.6,.4,1) forwards;text-align:center}
.t2bigwin b small{display:block;font-size:.45em;color:#fff;-webkit-text-stroke-width:2px}
@keyframes t2zoom{0%{transform:scale(.2) rotate(-10deg);opacity:0}20%{transform:scale(1.1) rotate(3deg);opacity:1}85%{transform:scale(1);opacity:1}100%{transform:scale(1.2);opacity:0}}
.t2sea{position:absolute;left:0;right:0;bottom:0;height:34%;background:linear-gradient(#38bdf8,#0369a1);overflow:hidden}
.t2sea:before,.t2sea:after{content:'';position:absolute;left:-50%;width:200%;height:14px;top:-2px;background:radial-gradient(circle at 10px -2px,transparent 9px,#e0f2fe 10px 12px,transparent 13px) 0 0/40px 14px repeat-x;opacity:.8;animation:t2wave 6s linear infinite}
.t2sea:after{top:22px;opacity:.35;animation-duration:9s;animation-direction:reverse}
@keyframes t2wave{to{transform:translateX(40px)}}
.t2scene .t2isl{bottom:11%;box-shadow:inset 0 -14px 0 var(--e),inset 0 10px 18px #fff6,0 14px 0 #0003,0 0 0 8px #fde68a99}
.t2bd.im{width:24%;aspect-ratio:1;transform:translate(-50%,-78.6%);display:block;pointer-events:none}.t2bd.im:after{content:'';position:absolute;left:12%;right:12%;top:30%;bottom:0;pointer-events:auto}.t2bd.im:before,.t2bd.im .boom,.t2bd.im .smk{display:none}.t2bd.im .t2im{width:100%;height:100%;display:block}.t2bd.im .t2im:not([src]){background:radial-gradient(ellipse 34% 15% at 50% 78%,#0005 55%,#0000);animation:t2att 1s infinite}@keyframes t2att{50%{opacity:.3}}.t2foe .t2bd.im{width:31%}.t2bd.im.k0 .t2im{opacity:.3;filter:grayscale(.7)}.t2st{position:absolute;transform:translate(-50%,-50%);z-index:3;pointer-events:none;text-decoration:none;white-space:nowrap;font-size:12px;letter-spacing:-1px;padding:0 4px;border-radius:8px;background:#0006;color:#fde047;-webkit-text-stroke:1px ${O};paint-order:stroke fill}.t2bd.im.up .t2im{animation:t2grow .6s}.t2bc .t2im{width:58px;height:58px;margin:-4px 0 -2px;object-fit:contain}
.t2bd:before{content:'';position:absolute;left:50%;bottom:6px;width:70%;height:12px;transform:translateX(-50%);border-radius:50%;background:#0003;z-index:-1}
.t2bd.k5 i{filter:drop-shadow(0 4px 0 #0003) drop-shadow(0 0 8px #fde047)}
.t2spark{position:absolute;z-index:6;pointer-events:none;font-size:18px;animation:t2spk .9s ease-out forwards}
@keyframes t2spk{from{transform:translate(-50%,-50%) scale(.4);opacity:1}to{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(1.2);opacity:0}}
.t2card[style*="#f59e0b"],.t2card[style*="#f43f5e"]{overflow:hidden}
.t2card[style*="#f59e0b"]:not(.no):before,.t2card[style*="#f43f5e"]:not(.no):before{content:'';position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,#fff8,transparent);transform:skewX(-18deg);animation:t2shine 3s ease-in-out infinite;pointer-events:none}
@keyframes t2shine{60%,100%{left:130%}}
.t2nav button.on i{animation:t2hop .4s}
@keyframes t2hop{40%{transform:translateY(-6px) scale(1.15)}}
.t2top3{display:flex;align-items:flex-end;justify-content:center;gap:8px;margin:6px 0 10px}
.t2top3 div{flex:1;max-width:110px;border-radius:12px 12px 0 0;border:3px solid ${O};border-bottom:0;text-align:center;padding:6px 4px;color:#fff;font-size:13px;overflow:hidden}
.t2top3 div i{display:block;font-style:normal;font-size:28px}.t2top3 div b{display:block;font-weight:400;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.t2sg{display:flex;justify-content:center;gap:6px;margin:0 0 8px}.t2sg button{flex:1;max-width:180px;min-height:42px;padding:4px 6px;border:3px solid #4c1d95;border-radius:14px;background:linear-gradient(#8b5cf6,#5b21b6);color:#fff;font:inherit;font-size:14px;line-height:1.1}.t2sg button.on{border-color:#92400e;background:linear-gradient(#fde047,#f59e0b);color:#431407}
.t2trow{display:flex;align-items:center;gap:8px;padding:7px 8px;margin:4px 0;border-radius:10px;background:#fff8;font-size:15px}
.t2trow.me{background:linear-gradient(#fde68a,#fbbf24)}.t2trow em{font-style:normal;width:28px;text-align:center}.t2trow span{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.t2trow small{font-family:Rubik,sans-serif;font-size:12px;color:#7c5a3a}
/* ---- refonte v4 : composition plus équilibrée (île pleine largeur, machine plus grande, contrôles regroupés) ---- */
.t2ban{max-width:calc(100% - 150px);min-width:190px;padding:6px 22px 8px;font-size:21px}
.t2ban small{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.t2prog{width:min(250px,calc(100% - 150px));height:24px}
.t2side.l{right:auto;left:6px}
.t2vhd{position:absolute;left:0;right:0;top:0;z-index:3;pointer-events:none;padding-bottom:10px}
.t2scene.art{background:linear-gradient(#5ec2f2,#9fdcf7 45%,#d8f1fb)}
.t2artbg{opacity:.85}
.t2art{transform:translateX(-50%);will-change:transform}
@keyframes t2float{50%{transform:translate(-50%,-6px)}}
.t2art .t2bd i{filter:drop-shadow(0 6px 3px #0006)}
.t2art .t2bd u{font-size:12px;padding:0 4px;border-radius:8px;background:#0005}
.t2bcs{gap:6px;padding:8px 8px 10px;background:linear-gradient(#0000,#0004 40%);margin-top:-30px;position:relative;z-index:3}
.t2bc{border-radius:14px;padding:5px 2px 0;transition:transform .12s}
.t2bc:active{transform:translateY(2px)}
.t2bc .ss{font-size:11px;letter-spacing:0}
.t2bc i{font-size:32px;line-height:40px}
.t2bc em{font-size:13px;line-height:22px;border-radius:0 0 10px 10px}
.t2bc.can{border-color:#2f9e1b;box-shadow:0 3px 0 ${O},0 0 0 2px #86ef5b88}
.t2slot{justify-content:center;gap:clamp(10px,2.6vh,26px);padding-top:8px}
.t2mach{width:min(440px,calc(100% - 64px));margin:20px auto 0;padding:12px}
.t2mach:before{left:22px;right:22px}
.t2mach>.t2glow{position:absolute;inset:-40px -60px;z-index:-2;border-radius:50%;background:radial-gradient(closest-side,#fff7c2aa,#fde04733 55%,transparent);pointer-events:none;animation:t2breathe 3s ease-in-out infinite}
@keyframes t2breathe{50%{opacity:.55}}
.t2reel{--h:clamp(82px,min(27vw,15vh),140px)}
.t2win{padding:9px;gap:8px}
.t2info{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%}
.t2msg{margin:0 auto;min-height:32px;padding:4px 16px;border-radius:16px;background:#0006;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
.t2nrg{margin:0 auto;width:min(320px,76%);height:32px}
.t2nrg span{font-size:19px;line-height:26px}
.t2nx{margin-top:-2px;font-size:13px}
.t2ctl{margin:0 auto calc(10px + var(--sab,0px) * 0);padding:6px 0 12px;gap:12px}
.t2spin{width:min(250px,58vw);height:88px}
.t2bet{width:68px;height:68px;font-size:24px}
.t2ch{padding:8px 4px 0;justify-content:flex-start}.t2ch .t2buy{margin-top:auto}.t2ch small{margin-bottom:4px}.t2ch .ic{width:72px;height:72px}.t2ch b{font-size:14px;margin-top:2px}.t2ch small{font-size:11px;line-height:1.25;min-height:28px;padding:0 2px}
.t2buy{font-size:16px;padding:7px 0}
.t2box{padding:12px}
.t2top3 div{max-width:120px;box-shadow:inset 0 3px 0 #fff6}
.t2trow{padding:9px 10px;font-size:16px}
.t2pays{display:flex;justify-content:center;gap:4px;width:min(440px,calc(100% - 20px));margin:0 auto;padding:6px 6px 5px;border-radius:16px;background:#0004;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
.t2pays>*{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:1px;font-size:10px;color:#fff}
.t2pays i{display:block;width:30px;height:30px;font-style:normal}
.t2pays small{font-family:Rubik,sans-serif;font-size:10px;line-height:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;text-shadow:0 1px 2px #000}
.t2pays button{border:0;background:none;padding:0;font-size:22px;line-height:30px;color:#fff}
@media (max-height:735px){.t2pays{display:none}}
@media (max-height:700px){.t2mach{margin-top:12px}.t2reel{--h:clamp(70px,min(24vw,13vh),110px)}.t2spin{height:74px}.t2spin b{font-size:29px}.t2bet{width:58px;height:58px}.t2ctl{padding:2px 0 8px}}
@media (max-width:360px){.t2ban{max-width:calc(100% - 120px);min-width:0;font-size:18px}.t2prog{width:calc(100% - 130px)}.t2mach{width:calc(100% - 52px)}}
@media (prefers-reduced-motion:reduce){.tm2 *,.tm2 *:before,.tm2 *:after{animation-duration:.01s!important;animation-iteration-count:1!important}}
/* ===== v4 : machine façon salle de jeu (fond violet, cabinet rouge et or, couronne, bouton JOUER) ===== */
.tm2.sl{background:radial-gradient(90% 55% at 50% 40%,#9333ea 0,#5b21b6 32%,#2e1065 62%,#14052b)}
.tm2.sl .t2sky{display:none}
.tm2.sl .t2main:before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background:
 conic-gradient(from 200deg at 50% -10%,transparent 0 8deg,#fde04714 8deg 14deg,transparent 14deg 26deg,#f0abfc12 26deg 33deg,transparent 33deg 46deg,#fde04714 46deg 52deg,transparent 52deg),
 url(tm/sym-coin.webp) 6% 34%/30px no-repeat,url(tm/sym-coin.webp) 93% 58%/24px no-repeat,url(tm/sym-coin.webp) 12% 70%/22px no-repeat,url(tm/sym-coin.webp) 88% 26%/20px no-repeat}
.tm2.sl .t2main:after{content:'';position:absolute;left:0;right:0;bottom:0;height:34%;z-index:-1;pointer-events:none;background:radial-gradient(70% 90% at 50% 100%,#f59e0b33,transparent 70%)}
.tm2.sl .t2mach{width:min(380px,calc(100% - 78px));margin:78px auto 0;padding:14px 14px 12px;border-radius:26px 26px 20px 20px;
 background:linear-gradient(90deg,#7f1d1d,#dc2626 14%,#f87171 32%,#ef4444 50%,#f87171 68%,#dc2626 86%,#7f1d1d);
 border:5px solid #fbbf24;box-shadow:0 0 0 3px #78350f,inset 0 0 0 3px #fde68a66,inset 0 10px 18px #fff3,0 10px 0 #450a0a,0 0 46px #f59e0b77}
.tm2.sl .t2mach:before{display:none}
.tm2.sl .t2mach>.t2glow{inset:-70px -80px;background:radial-gradient(closest-side,#f0abfc66,#a855f733 55%,transparent)}
.t2crown{display:none}
.tm2.sl .t2crown{display:block;position:absolute;left:50%;top:-118px;width:78px;margin-left:-39px;z-index:4;filter:drop-shadow(0 0 14px #fde047);animation:t2bob 2.4s ease-in-out infinite;pointer-events:none}
.t2arch{display:none}
.tm2.sl .t2arch{display:flex;position:absolute;left:7%;right:7%;top:-60px;height:62px;border-radius:70px 70px 0 0;align-items:center;justify-content:center;
 background:radial-gradient(120% 100% at 50% 100%,#c026d3,#7e22ce 60%,#581c87);border:5px solid #fbbf24;border-bottom:0;box-shadow:0 0 0 3px #78350f,inset 0 4px 10px #fff4;z-index:1}
.tm2.sl .t2arch b{font-size:27px;font-weight:400;color:#fff7d6;letter-spacing:1px;text-shadow:0 0 12px #f0abfc,0 0 4px #fde047;-webkit-text-stroke:1.5px #6b21a8;paint-order:stroke fill;margin-top:10px}
.tm2.sl .t2lights{left:12px;right:12px;top:3px;height:12px}
.tm2.sl .t2lights i{width:10px;height:10px;border-color:#92400e}
.tm2.sl .t2riv{display:none}
.tm2.sl .t2win{padding:9px;gap:8px;border-radius:16px;background:linear-gradient(#2e1065,#1e0b3e);border:4px solid #fbbf24;box-shadow:inset 0 0 0 2px #78350f,inset 0 8px 16px #000b}
.tm2.sl .t2reel{--h:clamp(86px,min(26vw,15vh),132px);border:3px solid #fbbf24;border-radius:14px}
.tm2.sl .t2pay{left:16px;right:16px;opacity:.35}
.t2disp,.t2base,.t2pile{display:none}
.tm2.sl .t2disp{display:block;margin:10px auto 0;width:90%;border-radius:12px;background:linear-gradient(#1a0b2e,#2e1065);border:3px solid #fbbf24;box-shadow:inset 0 3px 8px #000c,0 0 0 2px #78350f}
.tm2.sl .t2disp .t2msg{margin:0;max-width:100%;min-height:34px;padding:4px 10px;background:none;border:0;border-radius:10px;backdrop-filter:none;-webkit-backdrop-filter:none;color:#fde047;font-size:18px;line-height:26px;text-shadow:0 0 10px #f59e0b}
.tm2.sl .t2disp .t2msg.big{font-size:21px;color:#fff;text-shadow:0 0 12px #fde047,0 0 4px #f97316;animation:t2pop .5s}
.tm2.sl .t2base{display:block;position:absolute;left:-12px;right:-12px;bottom:-22px;height:20px;border-radius:0 0 18px 18px;background:linear-gradient(#b45309,#78350f);border:4px solid #fbbf24;border-top:0;z-index:-1;box-shadow:0 6px 0 #3b0a0a}
.tm2.sl .t2pile{display:block;position:absolute;bottom:-34px;width:76px;z-index:3;pointer-events:none;filter:drop-shadow(0 6px 5px #000a)}
.tm2.sl .t2pile.l{left:-46px}.tm2.sl .t2pile.r{right:-46px;transform:scaleX(-1)}
.tm2.sl .t2mach:after{right:-30px}
.tm2.sl .t2lever{right:-40px}
.tm2.sl .t2slot{gap:clamp(12px,2.4vh,24px)}
.tm2.sl .t2info{margin-top:18px}
.tm2.sl .t2nrg{border-color:#fbbf24;background:#2e1065;box-shadow:0 0 0 2px #78350f,0 0 14px #a855f766}
.tm2.sl .t2nrg i{background:linear-gradient(#67e8f9,#3b82f6 55%,#6d28d9)}
.tm2.sl .t2nx{color:#e9d5ff}
.tm2.sl .t2pays{background:#1e0b3e99;border:2px solid #a855f766}
.tm2.sl .t2spin{width:min(240px,56vw);height:86px;border:4px solid #fbbf24;border-radius:28px;background:linear-gradient(#f0abfc,#c026d3 38%,#7e22ce 70%,#581c87);box-shadow:inset 0 4px 0 #fae8ff,0 7px 0 #3b0764,0 0 28px #d946ef99,0 0 0 3px #78350f}
.tm2.sl .t2spin b{font-size:38px;-webkit-text-stroke:2px #3b0764;text-shadow:0 3px 0 #3b0764}
.tm2.sl .t2spin small{color:#fde68a}
.tm2.sl .t2spin:active,.tm2.sl .t2spin.down{box-shadow:inset 0 4px 0 #fae8ff,0 2px 0 #3b0764,0 0 18px #d946ef99,0 0 0 3px #78350f}
.tm2.sl .t2spin.auto{background:linear-gradient(#bbf7d0,#4ade80 45%,#16a34a)}
.tm2.sl .t2bet{border-color:#92400e;background:radial-gradient(circle at 35% 30%,#fff3b0,#fbbf24 45%,#d97706 75%,#92400e);color:#7c2d12;-webkit-text-stroke:0;text-shadow:0 1px 0 #fff8;box-shadow:0 4px 0 #451a03,0 0 16px #fbbf2499}
.tm2.sl .t2ban{background:linear-gradient(#c026d3,#7e22ce);border-color:#fbbf24}
@media (max-height:800px){.tm2.sl .t2crown{width:54px;margin-left:-27px;top:-96px}}
@media (max-height:760px){.tm2.sl .t2crown{display:none}}
@media (max-height:765px){.tm2.sl .t2mach{margin-top:64px}.tm2.sl .t2arch{height:50px;top:-48px}.tm2.sl .t2arch b{font-size:22px}.tm2.sl .t2reel{--h:clamp(70px,min(22vw,12vh),104px)}.tm2.sl .t2spin{height:72px}.tm2.sl .t2spin b{font-size:30px}}
@media (max-height:625px){.tm2.sl .t2mach{margin-top:58px;padding-top:9px;padding-bottom:8px}.tm2.sl .t2reel{--h:62px}.tm2.sl .t2info{margin-top:10px}.tm2.sl .t2spin{height:64px}}
@media (max-width:360px){.tm2.sl .t2mach{width:calc(100% - 70px)}.tm2.sl .t2pile{width:58px}.tm2.sl .t2pile.l{left:-34px}.tm2.sl .t2pile.r{right:-34px}}
/* ===== v4 : séries de cartes, quantité de coffres, scène d'ouverture, mini-carte ===== */
.t2ce{font-size:clamp(34px,11vw,50px);line-height:1;filter:drop-shadow(0 3px 2px #0004)}
.t2sers{display:flex;gap:7px;overflow-x:auto;padding:2px 10px 8px;margin:0 -10px 6px;scroll-snap-type:x proximity;scrollbar-width:none}
.t2sers::-webkit-scrollbar{display:none}
.t2ser{flex:none;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;gap:1px;min-width:76px;max-width:96px;padding:6px 6px 5px;border-radius:14px;border:3px solid #8a5a2b;background:linear-gradient(#fff6e5,#f3dcb5);color:#5b3a1a;box-shadow:0 3px 0 #0006;font-family:inherit}
.t2ser b{font-weight:400;font-size:18px;line-height:1}
.t2ser span{font-family:Rubik,sans-serif;font-size:11px;font-weight:700;line-height:1.15;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.t2ser em{font-style:normal;font-size:12px;color:#92400e}
.t2ser.on{background:linear-gradient(#fde68a,#f59e0b);border-color:#7a3d0a;transform:translateY(-2px)}
.t2ser.ok b{color:#15803d}
.t2ser.lock{opacity:.7;background:linear-gradient(#d1d5db,#9ca3af);border-color:#4b5563;color:#1f2937}
.t2qty{display:flex;align-items:center;justify-content:center;gap:8px;margin:10px 0 2px;color:#5b3a1a;font-family:Rubik,sans-serif;font-weight:700;font-size:14px}
.t2qty button{width:38px;height:38px;border-radius:50%;border:3px solid #7a3d0a;background:linear-gradient(#fde68a,#f59e0b);color:#fff;font-size:22px;line-height:1;padding:0;box-shadow:0 3px 0 #7a3d0a}
.t2qty b{min-width:44px;text-align:center;font-size:24px;font-weight:400;color:#fff;-webkit-text-stroke:1.5px #7a3d0a;paint-order:stroke fill}
.t2qty .t2rt{width:auto;border-radius:14px;padding:0 12px;font-size:14px;font-family:inherit;background:linear-gradient(#c4b5fd,#7c3aed);border-color:#4c1d95;box-shadow:0 3px 0 #4c1d95}
.t2ch .ic{position:relative}
.t2xn{position:absolute;right:-6px;bottom:-2px;font-style:normal;font-size:16px;color:#fff;-webkit-text-stroke:1.5px #7a3d0a;paint-order:stroke fill}
.t2ch.top{border-color:#7c3aed;background:linear-gradient(#f5f3ff,#ddd6fe)}
.t2tab{width:100%;border-collapse:collapse;margin:6px 0;font-family:Rubik,sans-serif;font-size:14px;color:#5b3a1a}
.t2tab th,.t2tab td{padding:4px 2px;text-align:center;border-bottom:1px solid #8a5a2b33}
.t2tab th .t2chi{width:46px;height:46px}
.t2tab td:first-child{text-align:left;font-size:15px;white-space:nowrap}
.t2ov.chx{background:radial-gradient(70% 55% at 50% 42%,#7e22ce,#3b0764 60%,#12062a);background:radial-gradient(70% 55% at 50% 42%,#7e22ce,#3b0764 60%,#12062a)}
.t2ov.chx .t2pop{background:none;border:0;box-shadow:none;color:#fff;width:min(420px,100%)}
.t2cx{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
.t2cxh{font-size:28px;color:#fde68a;text-shadow:0 0 12px #f0abfc;display:flex;flex-direction:column;align-items:center}
.t2cxh small{font-size:15px;color:#e9d5ff}
.t2cxs{position:relative;width:210px;height:210px;display:flex;align-items:center;justify-content:center;cursor:pointer}
.t2rays{position:absolute;inset:-60px;border-radius:50%;background:repeating-conic-gradient(#fde04733 0 10deg,transparent 10deg 22deg);-webkit-mask:radial-gradient(closest-side,#000 35%,transparent);mask:radial-gradient(closest-side,#000 35%,transparent);animation:t2spinr 9s linear infinite;opacity:.6}
.t2flash{position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px;border-radius:50%;background:#fff;opacity:0;pointer-events:none}
.t2cxb{position:relative;width:170px;height:170px;animation:t2bob 1.4s ease-in-out infinite}
.t2cxb .t2chi{filter:drop-shadow(0 10px 10px #000a) drop-shadow(0 0 18px #fde04788)}
.t2cxb.shk{animation:t2shk2 .65s ease-in both}
.t2cxs.boom .t2flash{animation:t2flash .6s ease-out both}
.t2cxs.boom .t2cxb{animation:t2gone .5s ease-in both}
.t2cxs.boom .t2rays{opacity:1;animation-duration:3s}
.t2cxs.boom{height:120px;transition:height .4s .2s}
.t2cxt{margin:2px 0;font-size:17px;color:#fff;text-shadow:0 1px 3px #000}
.t2ov.chx .t2got{max-height:46vh;overflow:auto;padding:4px}
.t2ov.chx .t2got .t2card{width:88px}
.t2cxa{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:6px}
.t2skip{border:0;background:none;color:#e9d5ff;font-family:Rubik,sans-serif;font-size:14px;text-decoration:underline;padding:6px}
.t2map{position:relative;width:100%;max-width:330px;height:150px;margin:4px auto}
.t2map svg{position:absolute;left:0;top:10px;width:100%;height:120px}
.t2node{position:absolute;display:flex;flex-direction:column;align-items:center;gap:3px;width:96px;margin-left:-48px}
.t2node:nth-of-type(1){left:15%;top:52px}.t2node:nth-of-type(2){left:50%;top:14px}.t2node:nth-of-type(3){left:85%;top:44px}
.t2nimg{width:68px;height:68px;border-radius:50%;border:4px solid #fbbf24;background:#3b0764 center/150% no-repeat;box-shadow:0 4px 0 #78350f,0 0 14px #0008;display:flex;align-items:center;justify-content:center;font-size:30px}
.t2nimg b{font-size:30px;font-weight:400;color:#fff;-webkit-text-stroke:2px #15803d;paint-order:stroke fill;text-shadow:0 2px 4px #000}
.t2node.done .t2nimg{filter:saturate(.6) brightness(.85)}
.t2node.nx .t2nimg{filter:grayscale(.8) brightness(.6);border-color:#9ca3af}
.t2node.cur .t2nimg{width:84px;height:84px;margin-top:-8px;box-shadow:0 4px 0 #78350f,0 0 26px #fde047;animation:t2pop 1s .9s}
.t2node small{font-size:13px;color:#fde68a;white-space:nowrap}
.t2pin{position:absolute;font-size:34px;left:15%;top:22px;margin-left:-17px;animation:t2pin 1.1s .3s cubic-bezier(.4,1.4,.5,1) forwards;filter:drop-shadow(0 3px 3px #000a);z-index:2}
.t2rw{display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;font-size:22px;color:#fff;text-shadow:0 2px 3px #000}
.t2rw>span{padding:4px 12px;border-radius:14px;background:#0005;border:2px solid #fbbf2477}
.t2rw .ch{display:flex;align-items:center;gap:6px;font-size:15px}.t2rw .ch .t2chi{width:40px;height:40px}
@keyframes t2spinr{to{transform:rotate(1turn)}}
@keyframes t2shk2{0%,100%{transform:none}10%{transform:rotate(-6deg) scale(1.02)}25%{transform:rotate(7deg) scale(1.05)}40%{transform:rotate(-9deg) scale(1.08)}55%{transform:rotate(10deg) scale(1.1)}70%{transform:rotate(-11deg) scale(1.13)}85%{transform:rotate(8deg) scale(1.16)}}
@keyframes t2flash{0%{opacity:.95;transform:scale(1)}100%{opacity:0;transform:scale(28)}}
@keyframes t2gone{to{transform:scale(1.5);opacity:0}}
@keyframes t2pin{0%{left:15%;top:22px}50%{top:-14px}100%{left:50%;top:-22px}}
`;
  document.head.appendChild(s);
}

export function tmMake(ctx) {
  const { esc, nfr, snd, chord, buzz } = ctx;
  let root = null, D = null, tab = 'slot', bet = 1, busy = false, auto = false, autoAt = 0, tick = null, holdT = null, layer = null, lastCd = null, ser = -1, nq = 1, tv = '', tp = false; // tv, tp : onglet Classement (villages ou dons, monde ou mon pays)
  const q = s => root && root.querySelector(s);
  const fmt = n => n >= 1e9 ? (n / 1e9).toFixed(n < 1e10 ? 1 : 0).replace('.', ',') + _T_(' Md') : n >= 1e6 ? (n / 1e6).toFixed(n < 1e7 ? 1 : 0).replace('.', ',') + ' M' : n >= 1e4 ? Math.round(n / 1e3) + ' k' : nfr(n);
  const th = () => TH[(D ? D.vi : 0) % TH.length];
  const vTitle = () => D && D.soon ? _T_('À venir') : D ? _TR_(D.vname) + (ROM[D.vr] || (D.vr > 1 ? ' ' + D.vr : '')) : '';
  const stars = (k, n, on, off) => (on || '★').repeat(k) + (off || '☆').repeat(Math.max(0, n - k));
  function toast(t) { if (!root) return; const d = document.createElement('div'); d.className = 't2toast'; d.textContent = _TR_(t); root.appendChild(d); setTimeout(() => d.remove(), 2600); }
  // sans réseau, la partie continue sur le téléphone (tm-horsligne.js) ; elle est envoyée au serveur dès que le réseau revient
  const HL = tmHorsLigne({ api: ctx.api, uid: ctx.uid, plus: ctx.plus, onSync: r => { ctx.walletGet(true).then(() => drawTop()); toast(_T_('Réseau revenu : ta partie est enregistrée ✅')); if (root && !busy && !layer) { D = r.tm; drawAll(); } } });
  let hl = false;
  const api = async (op, x) => { try { const r = await HL.api(op, x); if (r && r.ok) { if (r.off && !hl) toast(_T_('Hors ligne : joue normalement, tout sera envoyé au retour du réseau.')); hl = !!r.off; } return r; } catch (_) { return null; } };
  function confetti(n) { if (!root) return; const c = document.createElement('div'); c.className = 't2conf'; const cols = ['#fde047', '#f472b6', '#60a5fa', '#34d399', '#f97316']; for (let i = 0; i < (n || 60); i++) { const e = document.createElement('i'); e.style.left = Math.random() * 100 + '%'; e.style.background = cols[i % cols.length]; e.style.animationDelay = Math.random() * .6 + 's'; c.appendChild(e); } root.appendChild(c); setTimeout(() => c.remove(), 2600); }
  // fenêtre par-dessus le jeu ; renvoie une promesse résolue à la fermeture
  function pop(html, opt) {
    return new Promise(res => {
      if (!root) { res(null); return; }
      const o = document.createElement('div'); o.className = 't2ov' + (opt && opt.cls ? ' ' + opt.cls : ''); o.innerHTML = '<div class="t2pop">' + (opt && opt.x === false ? '' : '<button class="t2x" data-p="x" aria-label="' + _T_('Fermer') + '">×</button>') + html + '</div>'; root.appendChild(o); layer = o;
      const done = v => { if (!o.isConnected) return; o.remove(); if (layer === o) layer = null; res(v); };
      o._done = done; o._lock = !!(opt && opt.x === false);
      o.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { if (b.dataset.p === 'x') done(null); else if (!opt || !opt.onPick || opt.onPick(b.dataset.p, o, done) !== false) done(b.dataset.p); return; } if (e.target === o && (!opt || opt.x !== false)) done(null); });
      if (opt && opt.init) opt.init(o, done);
    });
  }

  // ---------- ouverture / fermeture ----------
  function open(t) {
    if (root) return; css();
    root = document.createElement('div'); root.className = 'tm2 art';
    root.innerHTML = DEFS + (window.__fete ? window.__fete.tm() : '') + '<div class="t2sky">' + LAND + '<div class="t2sun"></div><div class="t2cloud" style="left:0;top:110px"></div><div class="t2cloud b" style="left:0;top:240px;--s:.8"></div><div class="t2cloud c" style="left:0;top:60px;--s:.55"></div></div>' +
      '<header class="t2top"><button class="t2pill" data-a="shop"><i>' + SYM.coin + '</i><b class="o" id="t2c">…</b><em>+</em></button><button class="t2pill" data-a="eclats"><i>💎</i><b class="o" id="t2e">…</b><em>+</em></button><div class="t2sh" id="t2sh"></div><button class="t2menu" data-a="menu" aria-label="Menu">☰</button></header>' +
      '<main class="t2main" id="t2m"></main><nav class="t2nav" id="t2nav"></nav>';
        document.body.appendChild(root);
    root.addEventListener('click', onClick);
    root.addEventListener('pointerdown', onDown); root.addEventListener('pointerup', onUp); root.addEventListener('pointercancel', onUp); root.addEventListener('pointerleave', onUp);
    tick = setInterval(clock, 1000);
    tab = t || 'slot'; drawAll(); msg(_T_('Chargement…'));
    ctx.walletGet(true).then(() => drawTop());
    api('state').then(r => {
      if (!root) return;
      if (!r || !r.ok) { msg((r && _TR_(r.error)) || _T_('Erreur de chargement')); return; }
      D = r.tm; lastCd = D.cd.slice(); drawAll(); msg(_T_('Aligne 3 symboles !')); if (D.vi) bpack(D.vi).catch(() => {}); bwarm(D.vi || 0);
      const n = (r.news || []).length ? r.news : (D.log || []).filter(x => x.k === 'gift' && x.t > (+localStorage.getItem('t2seen') || 0));
      if (n && n.length) newsPop(n);
      if (r.series) seriesPop(r.series);
    });
  }
  function close() { if (!root || busy) return; auto = false; clearInterval(tick); root.remove(); root = null; layer = null; if (ctx.onClose) ctx.onClose(); }

  // ---------- dessin ----------
  function drawAll() { if (!root) return; root.classList.toggle('dark', ['#2a1b6e', '#0b1230', '#3b1d6e'].includes(th()[0])); root.classList.toggle('pn', ['cards', 'shop', 'top'].includes(tab)); root.classList.toggle('sl', tab === 'slot'); drawTop(); drawNav(); drawMain(); }
  function drawTop() {
    if (!root) return; const w = ctx.wal();
    q('#t2c').textContent = D ? fmt(D.c) : '…'; q('#t2e').textContent = w ? fmt(w.e) : '…';
    q('#t2sh').innerHTML = [0, 1, 2].map(i => '<span class="' + (D && i < D.sh ? '' : 'off') + '">' + SYM.shield + '</span>').join('');
  }
  function drawNav() {
    const dm = D ? D.dm.filter(Boolean).length : 0, can = D ? D.costs.some((c, i) => c && D.c >= c) : false, dup = D ? D.cd.filter(x => x > 1).length : 0;
    q('#t2nav').innerHTML = [['village', '🏘️', _T_('Village'), dm ? '!' : can ? '↑' : ''], ['slot', '🎰', _T_('Machine'), ''], ['cards', '🃏', _T_('Cartes'), dup ? String(dup) : ''], ['shop', '🛍️', _T_('Boutique'), ''], ['top', '🏆', _T_('Classement'), '']]
      .map(([k, i, l, b]) => '<button data-tab="' + k + '" class="' + (tab === k ? 'on o' : '') + '"><i>' + i + '</i>' + l + (b ? '<b>' + b + '</b>' : '') + '</button>').join('');
  }
  function side(lo) {
    if (!D) return '';
    const e = EVD[D.ev.id], n = EVD[D.ev.next];
    return '<div class="t2side' + (lo ? ' lo' : '') + '"><button class="t2ev glow" data-a="ev" style="--c:' + e[3] + '">' + e[0] + '<small id="t2evt">' + hms(D.ev.end - Date.now()) + '</small></button>' +
      '<button class="t2ev dim" data-a="evn" style="--c:' + n[3] + '">' + n[0] + '<small>' + _T_('ensuite') + '</small></button>' +
      '</div><div class="t2side l">' +
      '<button class="t2ev" data-a="daily" style="--c:#ec4899">' + GIFT + (D.daily ? '<b>!</b><small>' + _T_('prêt') + '</small>' : '<small id="t2dt">' + hms(D.dnext - Date.now()) + '</small>') + '</button></div>';
  }
  function banner() {
    if (!D) return '<div class="t2ban o">TwikapMaster</div>';
    const done = D.b.reduce((a, k) => a + k, 0), tot = 5 * D.stars;
    if (D.soon) return '<div class="t2ban o">' + _T_('Village') + ' ' + D.lv + '<small>' + esc(vTitle()) + '</small></div>';
    return '<div class="t2ban o">' + _T_('Village') + ' ' + D.lv + '<small>' + esc(vTitle()) + '</small></div><div class="t2prog"><i style="width:' + Math.round(done / tot * 100) + '%"></i><span class="o">' + done + '/' + tot + '</span></div>';
  }
  // taille de l'île calculée en JS (certains WebView gèrent mal les unités cqw/cqh) :
  // l'île prend toute la largeur (on rogne un peu le ciel et les bords) et se centre sous le bandeau du village
  function fitArt() {
    const sc = q('.t2scene.art'), a = sc && sc.querySelector('.t2art'); if (!a) return;
    const W = sc.clientWidth, H = sc.clientHeight; if (!(W > 0 && H > 0)) return;
    const hd = q('.t2vhd'), top = hd ? Math.min(H * .3, hd.offsetHeight) : 0;
    const w = Math.max(W * .96, Math.min(W * 1.12, (H - top) * .82)), h = w / .75;
    a.style.width = w + 'px'; a.style.height = h + 'px';
    a.style.top = (top + (H - top) / 2 - h * .5) + 'px';
  }
  addEventListener('resize', () => fitArt());
  function drawMain() {
    const m = q('#t2m'); if (!m) return;
    if (tab === 'slot') {
      const strip = k => '<div class="t2strip" data-r="' + k + '"><div class="t2cell">' + SYM[SK[(k * 3 + 1) % SK.length]] + '</div></div>';
      m.innerHTML = side() + banner() + '<div class="t2slot"><div class="t2mach" id="t2mc"><i class="t2glow"></i><img class="t2crown" src="tm/card-8.webp" alt="" draggable="false"><div class="t2arch"><span class="t2lights">' + '<i></i>'.repeat(13) + '</span><b class="o">TWIKAP</b></div><div class="t2lever"></div>' + (window.__fete ? window.__fete.tmObj() : '') +
        '<div class="t2win">' + [0, 1, 2].map(k => '<div class="t2reel" data-reel="' + k + '">' + strip(k) + '</div>').join('') + '<div class="t2pay"></div></div>' +
        '<div class="t2disp"><div class="t2msg o" id="t2msg">' + _T_('Aligne 3 symboles !') + '</div></div><div class="t2base"></div>' +
        '<img class="t2pile l" src="tm/ev-gold.webp" alt="" draggable="false"><img class="t2pile r" src="tm/ev-gold.webp" alt="" draggable="false"></div>' +
        '<div class="t2info"><div class="t2nrg"><i id="t2ni"></i><span class="o" id="t2ns">…</span></div><div class="t2nx" id="t2nx"></div></div>' +
        '<div class="t2pays">' + [['coin', _T_('pièces')], ['bag', _T_('sac')], ['chest', _T_('coffre')], ['hammer', _T_('attaque')], ['mask', _T_('pillage')], ['shield', _T_('bouclier')], ['bolt', _T_('tours')]].map(([k, l]) => '<span><i>' + SYM[k] + '</i><small>' + l + '</small></span>').join('') + '<button data-a="menu" aria-label="' + _T_('Règles') + '">ℹ️<small>' + _T_('Règles') + '</small></button></div></div>' +
        '<div class="t2ctl"><button class="t2bet o" data-a="bet" id="t2bet">×' + bet + '</button><button class="t2spin" id="t2go"><b>' + _T_('JOUER') + '</b><small>' + _T_('Maintiens : tours auto') + '</small></button></div>';
      drawEnergy();
    } else if (tab === 'village') {
      if (D && D.soon) {
        m.innerHTML = side() + '<div style="position:absolute;left:0;right:0;top:0;z-index:2;pointer-events:none">' + banner() + '</div><div class="t2scene t2soon"><div class="t2soonc"><div class="t2soonb">🚧</div><h3 class="o">' + _T_('À venir') + '</h3><p>' + _T_('Bravo, tu as construit les 40 villages !') + '</p><p>' + _T_('Les prochains arrivent bientôt, en plus difficile. Garde tes pièces !') + '</p><div class="t2soonl">' + '<i></i>'.repeat(5) + '</div></div></div>';
        return;
      }
      const t = th(), vi = D ? D.vi : 0, art = ISL[vi], pos = art || SPOT;
      const bds = D ? D.b.map((k, i) => '<button class="t2bd im k' + k + (D.dm[i] ? ' dm' : '') + '" data-b="' + i + '" style="left:' + pos[i][0] + '%;top:' + pos[i][1] + '%">' + bat(vi, i, k, D.dm[i]) + (D.dm[i] ? '<span class="boom">💥</span><span class="smk">💨</span>' : '') + '</button>').join('') + D.b.map((k, i) => '<u class="t2st" style="left:' + pos[i][0] + '%;top:' + (pos[i][1] + 4.6) + '%">' + stars(k, D.stars) + '</u>').join('') : '';
      const src = art ? 'tm/isl-' + String(vi).padStart(2, '0') + '.webp' : '';
      const sc = art ? '<div class="t2scene art"><div class="t2artbg" style="background-image:url(' + src + ')"></div><div class="t2art" style="background-image:url(' + src + ')">' + bds + '</div></div>'
        : '<div class="t2scene" style="background:linear-gradient(' + t[0] + ',' + t[1] + ')"><div class="t2sea"></div>' + '<div class="t2isl" style="background:radial-gradient(ellipse at 50% 30%,' + t[2] + ',' + t[3] + ');--e:' + t[3] + '"></div>' +
        [...t[5]].filter(x => x.trim()).slice(0, 2).map((x, i) => '<span class="t2deco" style="left:' + (i ? 86 : 6) + '%;top:' + (i ? 70 : 64) + '%">' + x + '</span>').join('') + bds + '</div>';
      m.innerHTML = side() + '<div class="t2vhd">' + banner() + '</div>' + sc + '<div class="t2bcs">' + (D ? D.b.map((k, i) => {
        const dm = D.dm[i], done = k >= D.stars && !dm, price = dm ? D.rep[i] : D.costs[i];
        return '<button class="t2bc' + (done ? ' done' : dm ? ' rep' : D.c >= price ? ' can' : '') + '" data-b="' + i + '"><span class="ss">' + stars(k, D.stars, '<b>★</b>', '★') + '</span>' + bat(vi, i, dm || done ? k : k + 1, dm) + '<em>' + (done ? _T_('FINI') : dm ? '🔧 ' + fmt(price) : '🪙 ' + fmt(price)) + '</em></button>';
      }).join('') : '') + '</div>';
      fitArt(); requestAnimationFrame(fitArt);
      bfill(m, pos); if (D) bwarm(vi);
    } else if (tab === 'cards') {
      const unl = D ? D.unl : 1; if (ser < 0 || ser >= unl) ser = Math.max(0, Math.min(unl - 1, SER.findIndex((x, k) => k < unl && D && !(D.sr & (1 << k)))));
      const ids = [...Array(9)].map((_, j) => ser * 9 + j), got = D ? ids.filter(i => D.cd[i] > 0).length : 0, full = D && D.sr & (1 << ser), dup = D ? D.cd.reduce((a, x) => a + Math.max(0, x - 1), 0) : 0;
      m.innerHTML = '<div class="t2pane"><h3 class="t2h o">' + _T_('CENTRE DE CARTES') + '</h3>' +
        '<div class="t2sers">' + SER.map((x, k) => {
          if (k >= unl) return '<button class="t2ser lock" data-ser="' + k + '"><b>🔒</b><span>' + _T_('Village') + ' ' + serLv(k) + '</span></button>';
          const g = D ? D.cd.slice(k * 9, k * 9 + 9).filter(n => n > 0).length : 0;
          return '<button class="t2ser' + (k === ser ? ' on' : '') + (D && D.sr & (1 << k) ? ' ok' : '') + '" data-ser="' + k + '"><b>' + (D && D.sr & (1 << k) ? '✓' : k + 1) + '</b><span>' + _T_(x[0]) + '</span><em>' + g + '/9</em></button>';
        }).join('') + '</div>' +
        '<div class="t2box"><div class="t2ban o" style="margin:-2px auto 8px">' + _T_(SER[ser][0]) + '</div>' +
        '<div class="t2prog" style="margin:0 auto 4px"><i style="width:' + Math.round(got / 9 * 100) + '%"></i><span class="o">' + got + '/9</span></div><p class="t2note">' + (full ? _T_('Série complète : récompense récupérée ✓') : _T_('Complète la série pour gagner ') + ((D ? D.cfull : 100) + 20 * ser) + _T_(' tours !')) + '</p>' +
        '<div class="t2grid" style="margin-top:12px">' + ids.map(i => card(i)).join('') + '</div>' +
        '<div class="t2row" style="margin-top:10px"><button class="t2wbtn o" data-a="dups">' + _T_('🔁 Mes doubles') + ' (' + dup + ')</button><button class="t2wbtn g o" data-a="toshop">' + _T_('🎁 Obtenir des cartes') + '</button></div>' +
        '<p class="t2note">' + unl + '/' + SER.length + _T_(' séries débloquées · une nouvelle tous les 2 villages') + '</p></div></div>';
    } else if (tab === 'top') {
      const B = (k, v, on, l) => '<button class="' + (on ? 'on' : '') + '" data-' + k + '="' + v + '">' + l + '</button>';
      m.innerHTML = '<div class="t2pane"><h3 class="t2h o">' + _T_('CLASSEMENT') + '</h3><div class="t2sg">' + B('tv', '', !tv, '🏘️ ' + _T_('Village')) + B('tv', 'don', tv, '💛 ' + _T_('Dons')) + '</div><div class="t2sg">' + B('tp', '', !tp, '🌍 ' + _T_('Monde')) + B('tp', '1', tp, (ctx.drapeau((ctx.wal() || {}).cc) || '🏳️') + ' ' + _T_('Mon pays')) + '</div><div class="t2box" id="t2tp"><p class="t2note">' + _T_('Chargement…') + '</p></div>' + (tv ? '<div id="t2dp"></div>' : '<p class="t2note">' + _T_('Les plus grands bâtisseurs de TwikapMaster.') + '</p>') + '</div>';
      topLoad();
    } else if (tab === 'shop') {
      const w = ctx.wal(), A = __MASTER__ ? ctx.argent() : { packs: [], subs: [] }, paye = (x, abo) => '<button class="t2buy" data-eur="' + x.id + '"' + (abo ? ' data-abo="1"' : '') + (A.occupe ? ' disabled' : '') + '>' + esc(x.prix) + '</button>';
      m.innerHTML = '<div class="t2pane"><h3 class="t2h o">' + _T_('BOUTIQUE') + '</h3>' +
        '<div class="t2box"><div class="t2row" style="align-items:center"><div style="font-size:18px">💎 ' + (w ? nfr(w.e) : '…') + _T_(' Éclats') + '</div>' + (__MASTER__ ? '<button class="t2wbtn p o" data-a="roue">' + _T_('🎡 Roue') + '</button></div>' + (w && w.lk ? '<p class="t2note">🔒 ' + nfr(w.lk) + _T_(' Éclats achetés dans TWIKAP\u00a0Arcade, à dépenser là-bas.') + '</p>' : '') : '<button class="t2wbtn p o" data-a="eclats">' + _T_('💳 Acheter des Éclats') + '</button></div>') + '</div>' +
        // appli TwikapMaster : packs payés avec Google Play, chances des coffres juste à côté
        (A.packs.length ? '<div class="t2box"><div class="t2ban o" style="margin:-2px auto 10px">' + _T_('Packs') + '</div><div class="t2chs" style="grid-template-columns:1fr 1fr">' + A.packs.map((p, i) =>
          '<div class="t2ch' + (i === 2 ? ' top' : '') + '"><div class="ic">' + (p.ch ? CHIMG('magie') : SYM.bolt) + '</div><b>' + _T_(p.n) + '</b><small>+' + nfr(p.s) + _T_(' tours') + Object.entries(p.ch || {}).map(([k, n]) => '<br>' + n + ' × ' + _T_(CHEST[k][0])).join('') + '</small>' + paye(p) + '</div>').join('') +
          '</div><div class="t2qty"><span>' + _T_('Paiement sécurisé par Google Play.') + '</span><button class="t2rt" data-a="rates">📊 ' + _T_('Taux') + '</button></div></div>' : '') +
        '<div class="t2box"><div class="t2ban o" style="margin:-2px auto 10px">' + _T_('Coffres de cartes') + '</div><div class="t2chs">' + ['bois', 'or', 'magie'].map(k => {
          const c = D ? D.chests[k] : { e: '…', n: '…' };
          return '<div class="t2ch' + (k === 'magie' ? ' top' : '') + '"><div class="ic">' + CHIMG(k) + (nq > 1 ? '<em class="t2xn o">×' + nq + '</em>' : '') + '</div><b>' + _T_(CHEST[k][0]) + '</b><small>' + c.n + _T_(' cartes') + ' · ' + _T_(CHEST[k][1]) + '</small><button class="t2buy" data-buy="chest:' + k + '">💎 ' + (typeof c.e === 'number' ? nfr(c.e * nq) : c.e) + '</button></div>';
        }).join('') + '</div><div class="t2qty"><span>' + _T_('Quantité') + '</span><button class="o" data-a="nq-">−</button><b class="o">×' + nq + '</b><button class="o" data-a="nq+">+</button><button class="t2rt" data-a="rates">📊 ' + _T_('Taux') + '</button></div>' + (D && D.ev.id === 'cards' ? '<p class="t2note">🃏 ' + _T_('Pluie de cartes : une carte en plus par coffre !') + '</p>' : '') + '</div>' +
        '<div class="t2box"><div class="t2ban o" style="margin:-2px auto 10px">' + _T_('Tours') + '</div><div class="t2chs">' + (D ? D.packs : [[25, 30], [80, 80], [250, 200]]).map((p, i) =>
          '<div class="t2ch"><div class="ic">' + SYM.bolt + '</div><b>+' + p[0] + _T_(' tours') + '</b><small>' + (i === 2 ? _T_('Le meilleur prix') : i === 1 ? _T_('Populaire') : '') + '</small><button class="t2buy" data-buy="pack:' + i + '">💎 ' + p[1] + '</button></div>').join('') + '</div></div>' +
        '<div class="t2box"><div class="t2ban o" style="margin:-2px auto 10px">' + _T_('Pièces') + '</div><div class="t2row"><button class="t2wbtn o" data-a="buyc">' + _T_('💎 → 🪙 Acheter') + '</button><button class="t2wbtn g o" data-a="conv">' + _T_('🪙 → 💎 Convertir') + '</button></div><p class="t2note">' + (D ? nfr(D.cpp) + _T_(' pièces = ') + D.rate + _T_(' Éclats · encore ') + nfr(D.xleft) + _T_(' 💎 convertibles aujourd’hui') : '') + '</p></div>' +
        (A.subs.length || A.fin ? '<div class="t2box"><div class="t2ban o" style="margin:-2px auto 10px">' + _T_('🚫 Sans pub') + '</div>' + (A.fin ? '<p class="t2note">' + (A.fin > 2e14 ? _T_('✅ Pubs retirées à vie 🏆 (lot « Stop pub à vie » de la roue). Les pubs de la roue restent : elles te donnent des Éclats.') : _T_('✅ Bandeaux retirés jusqu’au ') + new Date(A.fin).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' })) + '</p>' :
          '<div class="t2chs" style="grid-template-columns:1fr 1fr">' + A.subs.map(x => '<div class="t2ch"><b>' + x.n + '</b>' + paye(x, 1) + '</div>').join('') + '</div><p class="t2note">' + _T_('Retire les bandeaux. Renouvelé automatiquement, annulable à tout moment dans Google Play.') + '</p>') + '</div>' : '') + '</div>';
    }
  }
  // podium et lignes ; val(x) = ce qui est écrit à droite
  function rangs(T, val, det) {
    const med = ['🥇', '🥈', '🥉'], col = ['#f59e0b', '#94a3b8', '#c2763a'], pod = [1, 0, 2].filter(i => T[i]), nom = x => esc(x.p) + (x.cc ? ' ' + ctx.drapeau(x.cc) : '');
    return '<div class="t2top3">' + pod.map(i => '<div class="o" style="background:linear-gradient(#fff6,' + col[i] + ');min-height:' + [128, 110, 98][i] + 'px"><i>' + med[i] + '</i><b>' + nom(T[i]) + '</b>' + val(T[i]) + '</div>').join('') + '</div>' +
      T.map((x, i) => '<div class="t2trow' + (x.me ? ' me' : '') + '"><em>' + (med[i] || i + 1) + '</em><span>' + nom(x) + '</span><small>' + val(x) + (det ? det(x) : '') + '</small></div>').join('');
  }
  function donsVue() { const box = q('#t2tp'), p = q('#t2dp'), N = ctx.dons(); if (!box || !p || !tv) return; const T = N.liste(tp).map(x => ({ ...x, me: x.id === ctx.uid() })); box.innerHTML = T.length ? rangs(T, x => nfr(x.v) + ' ' + _T_('pts')) : '<p class="t2note">' + N.vide(tp) + '</p>'; p.innerHTML = N.pied(); }
  document.addEventListener('twk-dons', () => { if (root && tab === 'top') donsVue(); });
  async function topLoad() {
    if (tv) { donsVue(); ctx.dons().besoin(); return; }
    let r = await api('top'), vieux = false; const box = q('#t2tp'); if (!box || tab !== 'top' || tv) return;
    // sans réseau : le dernier classement vu
    try { if (r && r.ok) localStorage.setItem('t2top', JSON.stringify(r.top)); else if (!r || r.net) { const T = JSON.parse(localStorage.getItem('t2top') || 'null'); if (T) { r = { ok: true, top: T }; vieux = true; } } } catch (_) {}
    if (!r || !r.ok) { box.innerHTML = '<p class="t2note">' + esc((r && _TR_(r.error)) || _T_('Erreur de chargement')) + '</p>'; return; }
    const cc = (ctx.wal() || {}).cc, T = (r.top || []).filter(x => !tp || (cc && (x.me || x.cc === cc))).slice(0, 20); if (tp && !T.length) { box.innerHTML = '<p class="t2note">' + (cc ? _T_('Personne de ton pays pour l’instant.') : ctx.dons().caché()) + '</p>'; return; }
    if (!T.length) { box.innerHTML = '<p class="t2note">' + _T_('Personne n’a encore construit : sois le premier !') + '</p>'; return; }
    box.innerHTML = (vieux ? '<p class="t2note">' + _T_('Hors ligne : dernier classement vu.') + '</p>' : '') + rangs(T, x => _T_('Village') + ' ' + x.lv, x => ' · ' + x.st + '★');
  }
  function card(i, cls) {
    const n = D ? D.cd[i] : 0, s = D ? D.cs[i % 9] : 1, c = CARDS[i];
    return '<button class="t2card' + (n ? '' : ' no') + (cls || '') + '" data-nw="' + _T_('NOUVELLE') + '" data-card="' + i + '" style="--r:' + RAR[s - 1] + '"><span class="st">' + '★'.repeat(s) + '</span><i>' + cim(i) + '</i><span class="nm">' + (n ? _T_(c[1]) : '?') + '</span>' + (n > 1 ? '<span class="n">+' + (n - 1) + '</span>' : '') + '</button>';
  }
  function drawEnergy() {
    if (!D || tab !== 'slot') return; const i = q('#t2ni'); if (!i) return;
    i.style.width = Math.min(100, D.s / D.max * 100) + '%'; q('#t2ns').textContent = nfr(D.s) + '/' + D.max;
    const go = q('#t2go'), b = q('#t2bet'); if (b) b.textContent = '×' + bet;
    if (go) { go.disabled = busy && !auto; go.classList.toggle('auto', auto); go.querySelector('b').textContent = auto ? 'AUTO' : D.s < bet ? (D.s ? _T_('MISE') : _T_('PLUS DE TOURS')) : _T_('JOUER'); go.querySelector('small').textContent = auto ? _T_('Touche pour arrêter') : D.s < bet ? (D.s ? _T_('Baisse la mise') : _T_('Touche pour en acheter')) : _T_('Maintiens : tours auto'); }
    clock();
  }
  function msg(h, big) { const m = q('#t2msg'); if (!m) return; m.className = 't2msg o' + (big ? ' big' : ''); m.textContent = h; }
  function clock() {
    if (!root || !D) return; const now = Date.now();
    const nx = q('#t2nx'); if (nx) nx.textContent = D.next ? _T_('+1 tour dans ') + hms(D.next - now) : D.s >= D.max ? _T_('Réserve pleine') : '';
    const ev = q('#t2evt'); if (ev) ev.textContent = hms(D.ev.end - now);
    const dt = q('#t2dt'); if (dt) dt.textContent = hms(D.dnext - now);
    if ((D.next && now >= D.next) || now >= D.ev.end || (!D.daily && now >= D.dnext)) { D.next = 0; D.ev.end = now + 60e3; D.dnext = now + 60e3; api('state').then(r => { if (r && r.ok && root) { D = r.tm; if (!busy) drawAll(); } }); }
  }

  // ---------- actions ----------
  function onDown(e) { const g = e.target.closest('#t2go'); if (!g || auto || busy) return; g.classList.add('down'); clearTimeout(holdT); holdT = setTimeout(() => { holdT = null; auto = true; autoAt = Date.now(); buzz([20, 30, 20]); snd(700, .08, 'triangle', .05, 300); drawEnergy(); spin(); }, 650); }
  function onUp() { const g = q('#t2go'); if (g) g.classList.remove('down'); clearTimeout(holdT); holdT = null; }
  function onClick(e) {
    const t = e.target;
    if (layer && layer.contains(t)) return;
    const g = t.closest('#t2go');
    if (g) { if (auto && Date.now() - autoAt < 900) return; if (auto) { auto = false; drawEnergy(); toast(_T_('Tours auto arrêtés')); return; } if (D && D.s < bet && !D.s) { tab = 'shop'; drawAll(); return; } spin(); return; }
    const tb = t.closest('[data-tab]'); if (tb) { if (busy && !auto) return; tab = tb.dataset.tab; snd(500, .04, 'triangle', .03); drawAll(); return; }
    const vb = t.closest('[data-tv],[data-tp]'); if (vb) { if (vb.dataset.tv !== undefined) tv = vb.dataset.tv; else tp = !!vb.dataset.tp; snd(500, .04, 'triangle', .03); drawMain(); return; }
    const b = t.closest('[data-b]'); if (b && D) { build(+b.dataset.b); return; }
    const c = t.closest('[data-card]'); if (c && D) { cardTap(+c.dataset.card); return; }
    const sr = t.closest('[data-ser]'); if (sr && D) { const k = +sr.dataset.ser; if (k >= D.unl) { toast(_T_('Série débloquée au village ') + serLv(k)); return; } ser = k; snd(500, .04, 'triangle', .03); drawMain(); return; }
    const by = t.closest('[data-buy]'); if (by && D) { buy(by); return; }
    const eu = t.closest('[data-eur]'); if (eu) { if (eu.dataset.abo) ctx.abonner(eu.dataset.eur); else ctx.payer(eu.dataset.eur); return; }
    const a = t.closest('[data-a]'); if (!a) return;
    const k = a.dataset.a;
    if (k === 'menu') menu();
    else if (k === 'shop' || k === 'toshop') { tab = 'shop'; drawAll(); }
    else if (k === 'eclats') { if (__MASTER__) { tab = 'shop'; drawAll(); } else { close(); ctx.buyEclats(); } }
    else if (k === 'roue') { close(); ctx.aller('roue'); }
    else if (k === 'bet' && D && !busy) { const B = D.bets; bet = B[(B.indexOf(bet) + 1) % B.length]; snd(500, .04, 'triangle', .03); drawEnergy(); }
    else if (k === 'ev' || k === 'evn') evPop(k === 'ev');
    else if (k === 'daily') daily();
    else if (k === 'buyc' || k === 'conv') coins(k);
    else if (k === 'nq-' || k === 'nq+') { nq = Math.max(1, Math.min(D ? D.nmax : 10, nq + (k === 'nq+' ? 1 : -1))); snd(500, .04, 'triangle', .03); drawMain(); }
    else if (k === 'rates') rates();
    else if (k === 'dups') dups();
  }
  function stripSpin(on) {
    root.querySelectorAll('.t2strip').forEach((s, k) => {
      if (on) { s.style.transition = 'none'; s.style.transform = ''; s.innerHTML = [...SK, ...SK].map((x, j) => '<div class="t2cell">' + SYM[SK[(j + k * 2) % SK.length]] + '</div>').join(''); s.classList.add('spin'); s.parentNode.classList.remove('win'); }
    });
  }
  async function stopReel(k, sym) {
    const s = root && root.querySelector('[data-r="' + k + '"]'); if (!s) return;
    const fill = [sym, ...[0, 1, 2, 3].map(j => SK[(j * 2 + k + 3) % SK.length])];
    s.classList.remove('spin'); s.innerHTML = fill.map(x => '<div class="t2cell">' + SYM[x] + '</div>').join('');
    const h = s.firstChild.getBoundingClientRect().height; s.style.transition = 'none'; s.style.transform = 'translateY(' + (-4 * h) + 'px)'; void s.offsetWidth;
    s.style.transition = 'transform .42s cubic-bezier(.25,1.45,.45,1)'; s.style.transform = 'translateY(0)';
  }
  async function spin() {
    if (busy || !D || !root) return;
    if (D.s < bet) { if (auto) { auto = false; drawEnergy(); } if (D.s) { bet = D.bets.filter(x => x <= D.s).pop() || 1; drawEnergy(); } else toast(_T_('Plus de tours : achète-en dans la boutique ou attends.')); return; }
    if (tab !== 'slot') { tab = 'slot'; drawAll(); }
    busy = true; drawEnergy(); msg(''); buzz(12); snd(300, .05, 'square', .03, 200); stripSpin(true); mach('go');
    const prevC = D.c, prevSh = D.sh;
    const [r] = await Promise.all([api('spin', { bet }), wait(650)]);
    if (!root) return;
    if (!r || !r.ok) {
      for (let k = 0; k < 3; k++) stopReel(k, SK[k]);
      busy = false; auto = false; mach(''); if (r && r.tm) D = r.tm; drawEnergy(); toast((r && r.error) || _T_('Erreur, réessaie.')); return;
    }
    D.s = r.tm.s; drawEnergy(); if (r.fv) bpack(r.fv).catch(() => {}); // village à attaquer : chargé pendant que les rouleaux s'arrêtent
    for (let k = 0; k < 3; k++) { await wait(k ? 300 : 80); stopReel(k, r.reels[k]); snd(520 + k * 90, .05, 'triangle', .04); }
    await wait(420); if (!root) return;
    D = r.tm; if (r.e != null && ctx.wal()) ctx.wal().e = r.e;
    const three = r.reels[0] === r.reels[1] && r.reels[1] === r.reels[2];
    if (three) root.querySelectorAll('.t2reel').forEach(x => x.classList.add('win'));
    mach(three ? 'won' : ''); if (D.c > prevC) coinFly(three ? 12 : 4);
    countUp(prevC, D.c);
    if (r.ev === 'jackpot') { msg(_T_('JACKPOT ! +') + fmt(r.gain) + ' 🪙', true); if (!auto) bigWin(_T_('JACKPOT !'), '+' + fmt(r.gain) + ' 🪙'); chord([523, 659, 784, 1047, 1319], 60, .1); buzz([40, 40, 40, 40, 80]); confetti(50); }
    else if (r.ev === 'coffre') { msg(_T_('COFFRE ! +') + fmt(r.gain) + ' 🪙', true); chord([523, 659, 784, 1047], 60, .09); await chestOpen('bois', r.cards, r.series, true); }
    else if (r.ev === 'attaque') { msg('🔨 +' + fmt(r.gain) + ' 🪙', true); await attack(r); }
    else if (r.ev === 'pillage') { msg('🦝 +' + fmt(r.gain) + ' 🪙', true); await raid(r); }
    else if (r.ev === 'bouclier') { msg(prevSh >= 3 && r.gain ? _T_('🛡️ Boucliers au max : +') + fmt(r.gain) + ' 🪙' : _T_('🛡️ Bouclier gagné !'), true); chord([440, 660, 880], 70, .08); }
    else if (r.ev === 'tours') { msg('⚡ +' + r.spins + _T_(' tours !'), true); chord([660, 880, 1100], 60, .08); buzz([30, 30, 30]); }
    else msg(r.gain ? '+' + fmt(r.gain) + ' 🪙' : _T_('Pas de chance…'));
    busy = false; drawTop(); drawNav(); drawEnergy();
    if (auto) { await wait(three ? 900 : 380); if (auto && root && !layer) spin(); else if (auto && layer) { const iv = setInterval(() => { if (!root || !auto) { clearInterval(iv); return; } if (!layer) { clearInterval(iv); spin(); } }, 300); } }
  }
  function countUp(a, b) {
    const el = q('#t2c'); if (!el || a === b) { if (el) el.textContent = fmt(b); return; }
    const t0 = performance.now(), d = 600, step = now => { if (!root) return; const p = Math.min(1, (now - t0) / d); el.textContent = fmt(Math.round(a + (b - a) * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function mach(c) { const m = q('#t2mc'); if (!m) return; m.className = 't2mach' + (c ? ' ' + c : ''); if (c === 'won') setTimeout(() => { if (m.classList.contains('won')) m.className = 't2mach'; }, 1500); }
  // pièces qui volent de la machine jusqu'au compteur
  function coinFly(n) {
    const from = q('#t2mc'), to = q('#t2c'); if (!from || !to || !root) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), R0 = root.getBoundingClientRect();
    for (let i = 0; i < n; i++) setTimeout(() => {
      if (!root) return; const e = document.createElement('div'); e.className = 't2fly'; e.innerHTML = SYM.coin;
      const x = a.left - R0.left + a.width * (.25 + Math.random() * .5), y = a.top - R0.top + a.height * (.3 + Math.random() * .4);
      e.style.left = x + 'px'; e.style.top = y + 'px'; root.appendChild(e); void e.offsetWidth;
      e.style.transform = 'translate(' + (b.left - R0.left - x) + 'px,' + (b.top - R0.top - y) + 'px) scale(.6)'; e.style.opacity = '.3';
      setTimeout(() => { e.remove(); if (i === n - 1 && to.isConnected) { to.parentNode.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], 250); } snd(1200 + i * 40, .03, 'triangle', .02); }, 720);
    }, i * 55);
  }
  function bigWin(t, sub) { if (!root) return; const d = document.createElement('div'); d.className = 't2bigwin'; d.innerHTML = '<b>' + t + '<small>' + sub + '</small></b>'; root.appendChild(d); setTimeout(() => d.remove(), 1900); }
  function sparks(el) { if (!el || !root) return; const r = el.getBoundingClientRect(), R0 = root.getBoundingClientRect(); for (let i = 0; i < 10; i++) { const s = document.createElement('span'); s.className = 't2spark'; s.textContent = i % 2 ? '✨' : '⭐'; const a = i / 10 * Math.PI * 2; s.style.left = (r.left - R0.left + r.width / 2) + 'px'; s.style.top = (r.top - R0.top + r.height / 3) + 'px'; s.style.setProperty('--x', Math.cos(a) * 60 + 'px'); s.style.setProperty('--y', Math.sin(a) * 60 + 'px'); root.appendChild(s); setTimeout(() => s.remove(), 950); } }
  function foeScene(fv, hit) {
    const t = TH[fv % TH.length];
    return '<div class="t2foe" style="background:linear-gradient(' + t[0] + ',' + t[1] + ')"><div class="t2isl" style="top:26%;background:radial-gradient(ellipse at 50% 30%,' + t[2] + ',' + t[3] + ');--e:' + t[3] + '"></div>' +
      t[4].map((x, i) => '<button class="t2bd im k3" data-p="' + i + '" style="left:' + SPOT[i][0] + '%;top:' + (SPOT[i][1] + 8) + '%">' + bat(fv % TH.length, i, 3) + '</button>').join('') + (hit != null ? '' : '') + '</div>';
  }
  function attack(r) {
    snd(220, .2, 'sawtooth', .06, -60); buzz([60, 40, 60]);
    return pop('<h3 class="o">' + _T_('🔨 Attaque !') + '</h3><p>' + _T_('Choisis un bâtiment de ') + '<b>' + esc(_TR_(r.foe)) + '</b>' + _T_(' à démolir') + '</p>' + foeScene(r.fv || 0) + '<p id="t2ag"></p>', {
      x: false,
      init: (o, done) => { bfill(o); if (auto) setTimeout(() => { const b = o.querySelectorAll('[data-p]')[Math.floor(Math.random() * 5)]; if (b) b.click(); }, 700); o._done = done; },
      onPick: (p, o, done) => {
        if (o.dataset.hit) return false; o.dataset.hit = 1; const b = o.querySelector('[data-p="' + p + '"]'), sc = o.querySelector('.t2foe');
        const h = document.createElement('span'); h.className = 't2hit'; h.textContent = '🔨'; h.style.left = b.style.left; h.style.top = b.style.top; sc.appendChild(h);
        setTimeout(() => { b.classList.add('dm'); const im = b.querySelector('.t2im'), cas = im && bsrc(+im.dataset.v, +im.dataset.j + 1); if (cas) im.src = cas; b.insertAdjacentHTML('beforeend', '<span class="boom">💥</span><span class="smk">💨</span>'); root && root.classList.add('shake'); setTimeout(() => root && root.classList.remove('shake'), 450); snd(90, .25, 'sawtooth', .08, -40); buzz([80, 30, 80]); o.querySelector('#t2ag').innerHTML = '<b style="font-size:22px">+' + fmt(r.gain) + ' 🪙</b>'; }, 430);
        setTimeout(() => done(p), auto ? 1300 : 1700); return false;
      },
    });
  }
  function raid(r) {
    snd(440, .08, 'triangle', .05, 200);
    return pop('<h3 class="o">' + _T_('🦝 Pillage !') + '</h3><p>' + _T_('Choisis où creuser chez ton voisin') + '</p><div class="t2holes">' + [0, 1, 2].map(i => '<button class="t2hole" data-p="' + i + '">⛏️</button>').join('') + '</div><p id="t2rg"></p>', {
      x: false,
      init: o => { if (auto) setTimeout(() => { const b = o.querySelectorAll('[data-p]')[Math.floor(Math.random() * 3)]; if (b) b.click(); }, 700); },
      onPick: (p, o, done) => {
        if (o.dataset.dug) return false; o.dataset.dug = 1; const others = r.holes.slice(1); let k = 0;
        o.querySelectorAll('[data-p]').forEach(x => { const mine = x.dataset.p === p; x.innerHTML = mine ? '💰<small>+' + fmt(r.holes[0]) + '</small>' : '<small>' + fmt(others[k++]) + '</small>'; x.classList.add(mine ? 'win' : 'dim'); });
        chord([523, 659, 784], 70, .09); buzz([30, 40, 30]); o.querySelector('#t2rg').innerHTML = '<b style="font-size:22px">+' + fmt(r.gain) + ' 🪙</b>';
        setTimeout(() => done(p), auto ? 1200 : 1600); return false;
      },
    });
  }
  // ---------- coffres : ouverture animée, un par un (jusqu'à 10), avec « Tout ouvrir » ----------
  function chestOpen(kind, ids, series, quick) { return openChests([{ k: kind, cards: ids }], series, quick); }
  async function openChests(list, series, quick) {
    const before = (lastCd || D.cd).slice(), seen = new Set(), isNew = id => !before[id] && !seen.has(id);
    const cardHtml = (id, nw, x) => card(id, nw ? ' new' : '').replace('class="t2card no', 'class="t2card').replace('<span class="nm">?</span>', '<span class="nm">' + _T_(CARDS[id][1]) + '</span>').replace(x > 1 ? /<span class="n">[^<]*<\/span>/ : /^$/, '').replace('</button>', (x > 1 ? '<span class="n">×' + x + '</span>' : '') + '</button>');
    for (let n = 0; n < list.length; n++) {
      if (!root) return;
      const { k, cards } = list[n], last = n === list.length - 1;
      const v = await pop('<div class="t2cx"><div class="t2cxh o">' + _T_(CHEST[k][0]) + (list.length > 1 ? '<small>' + (n + 1) + ' / ' + list.length + '</small>' : '') + '</div>' +
        '<div class="t2cxs" id="t2cs"><i class="t2rays"></i><i class="t2flash"></i><div class="t2cxb" id="t2cb">' + CHIMG(k) + '</div></div>' +
        '<p class="t2cxt" id="t2ct">' + _T_('Touche le coffre !') + '</p><div class="t2got" id="t2cg"></div>' +
        '<div class="t2cxa"><button class="t2ok o" data-p="ok" id="t2co" hidden>' + (last ? _T_('Super !') : _T_('Coffre suivant')) + '</button>' + (list.length - n > 2 ? '<button class="t2skip" data-p="all" id="t2ca">' + _T_('Tout ouvrir') + '</button>' : '') + '</div></div>', {
        x: false, cls: 'chx',
        init: o => {
          const go = () => {
            if (o.dataset.op) return; o.dataset.op = 1; const cb = o.querySelector('#t2cb'), sc = o.querySelector('#t2cs');
            cb.classList.add('shk'); snd(180, .35, 'square', .04, 300); buzz([20, 40, 20, 40, 60]);
            setTimeout(() => {
              sc.classList.add('boom'); snd(300, .12, 'square', .05, 600); chord([523, 784, 1047], 40, .07); buzz(60);
              o.querySelector('#t2ct').textContent = cards.length > 1 ? cards.length + _T_(' cartes !') : _T_('1 carte !'); const g = o.querySelector('#t2cg');
              cards.forEach((id, j) => setTimeout(() => { const nw = isNew(id); seen.add(id); g.insertAdjacentHTML('beforeend', cardHtml(id, nw)); snd(600 + 80 * D.cs[id % 9], .05, 'triangle', .04); if (D.cs[id % 9] >= 4) { buzz([30, 30, 30]); confetti(D.cs[id % 9] >= 5 ? 50 : 20); } }, 380 + 230 * j));
              setTimeout(() => { const ok = o.querySelector('#t2co'); ok.hidden = false; if (auto || quick) setTimeout(() => ok.isConnected && ok.click(), auto ? 900 : 4000); }, 380 + 230 * cards.length + 150);
            }, 650);
          };
          o.querySelector('#t2cs').addEventListener('click', go); if (auto || quick) setTimeout(go, auto ? 400 : 900);
        },
      });
      if (v === 'all') {
        // tous les coffres restants d'un coup : récap des cartes (×n)
        const rest = list.slice(n).flatMap(x => x.cards), cnt = new Map(); rest.forEach(id => cnt.set(id, (cnt.get(id) || 0) + 1));
        const order = [...cnt.keys()].sort((a, b) => D.cs[b % 9] - D.cs[a % 9]);
        confetti(60); chord([523, 659, 784, 1047], 50, .08);
        await pop('<h3 class="o">' + (list.length - n) + _T_(' coffres ouverts') + '</h3><p>' + rest.length + _T_(' cartes !') + '</p><div class="t2got">' + order.map(id => { const nw = isNew(id); seen.add(id); return cardHtml(id, nw, cnt.get(id)); }).join('') + '</div><button class="t2ok o" data-p="ok">' + _T_('Super !') + '</button>', { x: false, cls: 'chx' });
        break;
      }
    }
    lastCd = D.cd.slice();
    if (series && series.length) await seriesPop(series);
  }
  // fin de village : mini-carte (village d'avant, celui où tu arrives, le suivant), récompenses, puis le coffre
  async function villageDone(r) {
    const lv = D.lv, node = (l, c, lab) => { const soon = l > 40; return '<div class="t2node ' + c + '"><div class="t2nimg"' + (soon ? '' : ' style="background-image:url(tm/isl-' + String((l - 1) % 40).padStart(2, '0') + '.webp)"') + '>' + (soon ? '🚧' : c === 'done' ? '<b>✓</b>' : c === 'nx' ? '<b>🔒</b>' : '') + '</div><small class="o">' + lab + '</small></div>'; };
    const vc = r.vchest || { k: 'bois', cards: [] };
    confetti(120); chord([523, 659, 784, 1047, 1319, 1568], 70, .1); buzz([40, 40, 40, 40, 120]);
    await pop('<div class="t2cx"><div class="t2cxh o">' + _T_('Village terminé !') + '</div>' +
      '<div class="t2map"><svg viewBox="0 0 300 120" preserveAspectRatio="none"><path d="M45 85 C95 20,125 20,150 60 S215 105,255 40" fill="none" stroke="#fde68a" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/></svg>' +
      node(lv - 1, 'done', _T_('Village') + ' ' + (lv - 1)) + node(lv, 'cur', _T_('Village') + ' ' + lv) + node(lv + 1, 'nx', lv + 1 > 40 ? _T_('À venir') : _T_('Village') + ' ' + (lv + 1)) +
      '<span class="t2pin">📍</span></div>' +
      '<p class="t2cxt">' + (D.soon ? _T_('Tu as construit les 40 villages !') : _T_('Bienvenue au village ') + lv + ' : <b>' + esc(vTitle()) + '</b>') + '</p>' +
      '<div class="t2rw"><span>⚡ +10</span><span>💎 +' + (r.bonus || 0) + '</span><span class="ch">' + CHIMG(vc.k) + '<small>' + _T_(CHEST[vc.k][0]) + '</small></span></div>' +
      (r.newser ? '<p class="t2cxt">🃏 ' + _T_('Nouvelle série débloquée : ') + '<b>' + _T_(SER[r.newser - 1][0]) + '</b></p>' : '') +
      '<div class="t2cxa"><button class="t2ok o" data-p="ok">' + _T_('Ouvrir le coffre') + '</button></div></div>', { x: false, cls: 'chx' });
    if (vc.cards.length) await openChests([vc], r.series);
    else if (r.series) await seriesPop(r.series);
  }
  function rates() {
    if (!D) return; const K = ['bois', 'or', 'magie'], pc = (w, i) => { const t = w.reduce((a, x) => a + x, 0); return w[i] ? Math.round(w[i] / t * 100) + ' %' : '—'; };
    pop('<h3 class="o">' + _T_('Taux des coffres') + '</h3><table class="t2tab"><tr><th></th>' + K.map(k => '<th>' + CHIMG(k) + '</th>').join('') + '</tr>' +
      [0, 1, 2, 3, 4].map(i => '<tr><td style="color:' + RAR[i] + '">' + '★'.repeat(i + 1) + '</td>' + K.map(k => '<td>' + pc(D.chests[k].w, i) + '</td>').join('') + '</tr>').join('') +
      '<tr><td>' + _T_('Cartes') + '</td>' + K.map(k => '<td>' + D.chests[k].n + '</td>').join('') + '</tr></table>' +
      '<p style="font-size:13px;text-align:left">• ' + _T_('Coffre en or : la 1re carte est ★★★ ou mieux.') + '<br>• ' + _T_('Coffre magique : la 1re carte est ★★★★ ou mieux. C’est le seul qui donne des ★★★★★.') + '<br>• ' + _T_('Fin de village : coffre en bois ou en or au hasard, coffre magique tous les 10 villages.') + '<br>• ' + _T_('Les cartes viennent de tes séries débloquées : ') + D.unl + '/' + SER.length + '.</p>');
  }
  async function dups() {
    if (!D) return; const ids = D.cd.map((n, i) => n > 1 ? i : -1).filter(i => i >= 0);
    if (!ids.length) { toast(_T_('Pas encore de doubles : ouvre des coffres !')); return; }
    const v = await pop('<h3 class="o">' + _T_('Mes doubles') + '</h3><p style="font-size:13px">' + _T_('Touche une carte pour l’envoyer à un ami.') + '</p><div class="t2got">' + ids.map(i => card(i).replace('data-card=', 'data-p=')).join('') + '</div>');
    if (v != null && v !== 'x' && v !== 'ok') cardTap(+v);
  }
  function seriesPop(series) { confetti(90); chord([523, 659, 784, 1047, 1319, 1568], 70, .1); buzz([40, 40, 40, 40, 120]); return pop('<h3 class="o">' + _T_('Série complète !') + '</h3><div class="big">👑</div><p>' + series.map(x => '<b>' + _T_(SER[x.s] ? SER[x.s][0] : '') + '</b>').join(', ') + '</p><p style="font-size:22px;font-family:inherit">⚡ +' + series.reduce((a, x) => a + x.spins, 0) + _T_(' tours') + '</p><button class="t2ok o" data-p="ok">' + _T_('Génial !') + '</button>'); }
  async function build(i) {
    if (busy || !D) return; const k = D.b[i], dm = D.dm[i];
    if (!dm && k >= D.stars) { toast(_T_('Ce bâtiment est terminé.')); return; }
    if (tab !== 'village') { tab = 'village'; drawAll(); }
    const price = dm ? D.rep[i] : D.costs[i];
    if (D.c < price) { toast(_T_('Il te manque ') + fmt(price - D.c) + _T_(' pièces')); snd(160, .1, 'square', .04); return; }
    busy = true; const prevC = D.c, r = await api(dm ? 'repair' : 'build', { i }); busy = false; if (!root) return;
    if (!r || !r.ok) { if (r && r.tm) D = r.tm; toast((r && r.error) || _T_('Erreur, réessaie.')); drawAll(); return; }
    D = r.tm; if (r.e != null && ctx.wal()) ctx.wal().e = r.e; countUp(prevC, D.c); drawNav(); drawMain();
    if (r.village) { await villageDone(r); drawAll(); return; }
    const el = root.querySelector('.t2bd[data-b="' + i + '"]'); if (el) { el.classList.add('up'); if (!dm) sparks(el); }
    snd(dm ? 500 : 700, .06, 'triangle', .05, 300); buzz(20); if (!dm) chord([660, 880], 50, .06);
  }
  async function cardTap(i) {
    const n = D.cd[i]; if (!n) { toast(_T_('Tu n’as pas encore cette carte : ouvre des coffres !')); return; }
    const c = CARDS[i];
    if (n < 2) { pop('<h3 class="o">' + _T_(c[1]) + '</h3><div class="big">' + cim(i) + '</div><p style="color:#f59e0b;font-size:20px;font-family:inherit">' + '★'.repeat(D.cs[i % 9]) + '</p><p>' + _T_('Pas de double à envoyer pour l’instant.') + '</p>'); return; }
    const fr = (ctx.friends() || []).slice(0, 30);
    if (!fr.length) { toast(_T_('Ajoute des amis dans Social pour leur envoyer des cartes.')); return; }
    const to = await pop('<h3 class="o">' + _T_('Envoyer à un ami') + '</h3><div class="big">' + cim(i) + '</div><p>' + _T_('Tu as ') + (n - 1) + _T_(' double(s) de ') + '<b>' + _T_(c[1]) + '</b>.</p>' + fr.map(f => '<button class="t2wbtn o" style="display:block;width:100%;margin:6px 0" data-p="' + esc(f.id) + '">' + esc(f.name) + '</button>').join(''));
    if (!to || to === 'ok') return;
    const r = await api('gift', { to, id: i }); if (!root) return;
    if (!r || !r.ok) { toast((r && r.error) || _T_('Erreur, réessaie.')); return; }
    D = r.tm; lastCd = D.cd.slice(); drawMain(); drawNav(); toast(_T_('Carte envoyée à ') + (r.sent && r.sent.to ? r.sent.to : _T_('ton ami')) + ' 🎁'); chord([660, 880], 60, .07);
  }
  async function buy(btn) {
    if (busy) return; const [kind, k] = btn.dataset.buy.split(':');
    if (!btn.classList.contains('sure')) { root.querySelectorAll('.t2buy.sure').forEach(x => { x.classList.remove('sure'); x.textContent = x.dataset.t; }); btn.dataset.t = btn.textContent; btn.classList.add('sure'); btn.textContent = _T_('Confirmer ?'); setTimeout(() => { if (btn.isConnected && btn.classList.contains('sure')) { btn.classList.remove('sure'); btn.textContent = btn.dataset.t; } }, 3500); return; }
    busy = true; btn.disabled = true; lastCd = D.cd.slice();
    const r = await api(kind, kind === 'pack' ? { k: +k } : { k, n: nq }); busy = false; if (!root) return;
    if (!r || !r.ok) { btn.disabled = false; btn.classList.remove('sure'); btn.textContent = btn.dataset.t; toast((r && r.error) || _T_('Erreur, réessaie.')); return; }
    D = r.tm; if (r.e != null && ctx.wal()) ctx.wal().e = r.e; drawTop(); drawNav();
    if (kind === 'chest') await openChests(r.opens || [{ k, cards: r.cards }], r.series);
    else { toast('⚡ +' + r.got + _T_(' tours !')); chord([660, 880, 1100], 60, .08); confetti(30); }
    drawMain();
  }
  async function daily() {
    if (!D) return;
    if (!D.daily) { pop('<h3 class="o">' + _T_('Cadeau du jour') + '</h3><div class="big">' + GIFT + '</div><p>' + _T_('Reviens dans ') + hms(D.dnext - Date.now()) + _T_(' pour ') + D.dgift + _T_(' tours gratuits.') + '</p>'); return; }
    const r = await api('daily'); if (!root) return;
    if (!r || !r.ok) { toast((r && r.error) || _T_('Erreur, réessaie.')); return; }
    D = r.tm; drawAll(); chord([660, 880, 1100], 60, .08); confetti(40);
    pop('<h3 class="o">' + _T_('Cadeau du jour') + '</h3><div class="big">' + GIFT + '</div><p style="font-size:22px;font-family:inherit">⚡ +' + r.daily + _T_(' tours') + '</p><button class="t2ok o" data-p="ok">' + _T_('Merci !') + '</button>');
  }
  function evPop(cur) {
    const id = cur ? D.ev.id : D.ev.next, e = EVD[id];
    pop('<h3 class="o">' + _T_(e[1]) + '</h3><div class="big">' + e[0] + '</div><p>' + _T_(e[2]) + '</p><p><b>' + (cur ? _T_('Se termine dans ') + hms(D.ev.end - Date.now()) : _T_('Commence dans ') + hms(D.ev.end - Date.now())) + '</b></p><p style="font-size:12px">' + _T_('Un nouvel événement toutes les 6 heures.') + '</p>');
  }
  async function coins(op) {
    const conv = op === 'conv', w = ctx.wal();
    const n = conv ? Math.min(Math.floor(D.c / D.cpp), Math.floor(D.xleft / D.rate)) : Math.min(100, Math.floor((w ? w.e : 0) / D.rate));
    if (n < 1) { toast(conv ? (D.xleft < D.rate ? _T_('Limite du jour atteinte') : _T_('Il faut au moins ') + nfr(D.cpp) + _T_(' pièces')) : _T_('Il faut au moins ') + D.rate + _T_(' Éclats')); return; }
    const opts = [1, Math.ceil(n / 2), n].filter((v, i, a) => v >= 1 && a.indexOf(v) === i);
    const v = await pop('<h3 class="o">' + (conv ? _T_('Convertir') : _T_('Acheter des pièces')) + '</h3><p>' + nfr(D.cpp) + _T_(' pièces = ') + D.rate + _T_(' Éclats') + '</p>' + opts.map(x => '<button class="t2wbtn ' + (conv ? 'g' : '') + ' o" style="display:block;width:100%;margin:6px 0" data-p="' + x + '">' + (conv ? fmt(x * D.cpp) + ' 🪙 → ' + nfr(x * D.rate) + ' 💎' : nfr(x * D.rate) + ' 💎 → ' + fmt(x * D.cpp) + ' 🪙') + '</button>').join(''));
    const k = +v; if (!(k >= 1)) return;
    const prevC = D.c, r = await api(op, { n: k }); if (!root) return;
    if (!r || !r.ok) { if (r && r.tm) D = r.tm; toast((r && r.error) || _T_('Erreur, réessaie.')); return; }
    D = r.tm; if (ctx.wal() && r.e != null) ctx.wal().e = r.e; countUp(prevC, D.c); drawTop(); drawMain(); toast(conv ? '+' + nfr(r.got) + ' 💎' : '+' + fmt(r.got) + ' 🪙'); chord([660, 880], 60, .07);
  }
  function newsPop(n) {
    try { localStorage.setItem('t2seen', String(Date.now())); } catch (_) {}
    const t = th(), line = x => x.k === 'att' ? '⚔️ <b>' + esc(_TR_(x.f)) + '</b>' + _T_(' a abîmé ton ') + (t[4][x.i] || '🏠') : x.k === 'blk' ? '🛡️ ' + _T_('Ton bouclier a bloqué ') + '<b>' + esc(_TR_(x.f)) + '</b>' : x.k === 'gift' ? '🎁 <b>' + esc(x.f) + '</b>' + _T_(' t’a envoyé ') + (CARDS[x.id] ? CARDS[x.id][0] + ' ' + _T_(CARDS[x.id][1]) : _T_('une carte')) : '';
    const L = n.map(line).filter(Boolean); if (!L.length) return;
    pop('<h3 class="o">' + _T_('Pendant ton absence') + '</h3>' + L.map(l => '<p style="text-align:left">' + l + '</p>').join('') + (n.some(x => x.k === 'att') ? '<p style="font-size:12px">' + _T_('Répare tes bâtiments dans l’onglet Village. Les boucliers protègent ton village.') + '</p>' : '') + '<button class="t2ok o" data-p="ok">OK</button>');
  }
  function menu() {
    pop('<h3 class="o">TwikapMaster</h3><p style="text-align:left">' + _T_('🎰 <b>Machine</b> : 3 symboles identiques = gain. 🪙 💰 = pièces · 🎁 coffre = pièces + carte · 🔨 = attaque un voisin · 🦝 = pillage · 🛡️ = bouclier (3 max) · ⚡ = tours en plus. Maintiens TOURNER pour les tours auto.') + '</p>' +
      '<p style="text-align:left">' + _T_('🏘️ <b>Village</b> : monte les 5 bâtiments au niveau 5 pour passer au village suivant (+10 tours, +100 💎). 200 villages à construire ! Tes voisins peuvent abîmer tes bâtiments : répare-les.') + '</p>' +
      '<p style="text-align:left">' + _T_('🃏 <b>Cartes</b> : 20 séries de 9 cartes, débloquées au fil des villages. Chaque série complète rapporte des tours. Les ★★★★★ ne sortent que du coffre magique. Envoie tes doubles à tes amis.') + '</p>' +
      '<p style="text-align:left">' + _T_('⏱️ <b>Événements</b> : un bonus différent toutes les 6 heures, et un cadeau de tours chaque jour.') + '</p>' +
      '<p style="text-align:left">' + _T_('⚡ 1 tour revient toutes les 12 minutes (50 max).') + '</p>' +
      (__MASTER__ ? '<div class="t2row"><button class="t2wbtn o" data-p="amis">👥 ' + _T_('Amis') + '</button><button class="t2wbtn o" data-p="reglages">⚙️ ' + _T_('Paramètres') + '</button><button class="t2wbtn g o" data-p="arcade">🎮 Arcade</button></div>' :
      '<div class="t2row"><button class="t2wbtn o" data-p="ok">' + _T_('Compris') + '</button><button class="t2wbtn o" style="border-color:#7f1d1d;background:linear-gradient(#f87171,#dc2626)" data-p="quit">' + _T_('Quitter') + '</button></div>')).then(v => { if (v === 'quit') close(); else if (__MASTER__ && v) { if (v !== 'arcade') close(); ctx.aller(v); } });
  }
  // bouton retour d'Android : ferme la fenêtre du dessus, puis le jeu (jamais pendant une attaque, un pillage ou un coffre)
  function back() { if (!root) return false; if (layer) { if (!layer._lock) layer._done(null); return true; } if (busy) return true; if (__MASTER__) return false; close(); return true; }
  const onglet = t => { if (root && !busy) { tab = t; drawAll(); } }, maj = () => { if (root && tab === 'shop' && !busy && !layer) drawMain(); };
  // pack payé : le serveur a déjà tout ajouté à la partie, on le montre
  async function recu(r) {
    const av = D; D = r.tm; if (!root) return; lastCd = (av || D).cd.slice(); drawAll();
    toast('⚡ +' + nfr(r.tours) + _T_(' tours !')); chord([523, 659, 784, 1047, 1319], 70, .1); confetti(60);
    if (r.opens && r.opens.length) await openChests(r.opens, r.series); drawAll();
  }
  return { open, close, back, onglet, maj, recu, isOpen: () => !!root, sync: HL.sync, attente: HL.attente };
}
