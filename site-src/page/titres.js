// Grands titres : la police est étirable (axe « wdth », 50 à 150). Chaque ligne est étirée pour remplir exactement la largeur de la page,
// les lettres s'écartent sous la souris et sautent quand un jouet tombe devant elles.
// Largeurs relevées dans la police (unités sur 2000) : [avance à 50, marge gauche, marge droite, avance à 150, marge gauche, marge droite]
const CHASSE = { 'A': [760, 10, 10, 2390, 99, 95], 'B': [744, 12, 12, 2194, 140, 162], 'C': [741, 14, 11, 2168, 52, 110], 'D': [741, 12, 11, 2170, 140, 88], 'E': [502, 12, 10, 1924, 120, 146], 'F': [500, 14, 12, 1754, 98, 122], 'G': [745, 12, 12, 2268, 80, 196], 'H': [743, 12, 13, 2256, 140, 196], 'I': [374, 12, 12, 1026, 224, 242], 'J': [737, 14, 13, 2174, 88, 180], 'K': [766, 12, 8, 2050, 140, 24], 'L': [508, 12, 14, 1706, 140, 112], 'M': [1209, 12, 11, 2816, 140, 194], 'N': [961, 12, 13, 2516, 140, 196], 'O': [737, 12, 11, 2260, 80, 86], 'P': [745, 12, 11, 2066, 140, 88], 'Q': [737, 12, 11, 2260, 80, 86], 'R': [752, 12, 0, 2147, 140, 100], 'S': [750, 12, 12, 2200, 96, 140], 'T': [621, 12, 13, 2138, 126, 128], 'U': [745, 14, 11, 2274, 132, 158], 'V': [772, 12, 10, 2232, 82, 92], 'W': [1218, 10, 6, 3220, 54, 78], 'X': [808, 4, 4, 2204, 0, 0], 'Y': [797, 4, 1, 2286, 3, -3], 'Z': [509, 14, 13, 1996, 100, 154], '0': [745, 12, 9, 1942, 92, 140], '1': [655, 12, 13, 1882, 88, 90], '2': [743, 12, 13, 2010, 124, 136], '3': [732, 12, 12, 2002, 106, 114], '4': [803, 12, 13, 1910, 72, 88], '5': [732, 12, 12, 1978, 90, 140], '6': [731, 12, 13, 2006, 86, 140], '7': [644, 14, 10, 1806, 26, 30], '8': [733, 12, 13, 1968, 118, 126], '9': [731, 12, 13, 2018, 126, 108], ' ': [200, 0, 0, 850, 0, 0], '?': [781, 12, 13, 2018, 114, 124], '!': [441, 36, 49, 788, 48, 36] };
const CAP = .675, JEU = .055, ACCENT = .145, MIN = 50, MAX = 150;
const nu = c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(), lettre = c => CHASSE[nu(c)] || CHASSE.O;
const accent = t => /[\u0300-\u0302\u0308]/.test(t.normalize('NFD'));
// largeur d'encre d'un texte, en cadratins : a + b × k, avec k = 0 à 50 et 1 à 150
function mesure(t) { let a = 0, b = 0; const L = [...t].map(lettre); for (const l of L) { a += l[0]; b += l[3]; } const d = L[0], f = L[L.length - 1]; a -= d[1] + f[2]; b -= d[4] + f[5]; return [a / 2000, (b - a) / 2000, d[1] / 2000, (d[4] - d[1]) / 2000]; }
const borne = (v, a, b) => Math.max(a, Math.min(b, v)), regle = k => '"wdth" ' + (MIN + k * (MAX - MIN)).toFixed(2);

const sobre = matchMedia('(prefers-reduced-motion:reduce)').matches, fin = matchMedia('(hover:hover) and (pointer:fine)').matches;
const T = [], haut = () => innerHeight > innerWidth;

function decoupe(h) {
  const l = (haut() && h.dataset.l || h.dataset.p || (h.dataset.l || '').replace(/\|/g, '') || h.textContent).split('|');
  if (h._l === l.join('|')) return T.find(t => t.h === h); h._l = l.join('|'); if (!h.hasAttribute('aria-label')) h.setAttribute('aria-label', h.textContent.trim());
  h.innerHTML = l.map(x => '<span class="l" aria-hidden="true">' + [...x].map(c => c === ' ' ? '<i class="v">\u00a0</i>' : '<i>' + c + '</i>').join('') + '</span>').join('');
  const t = { h, lignes: [...h.children].map((el, i) => ({ el, t: l[i].toUpperCase(), i: [...el.children].map((e, n) => ({ e, c: lettre(l[i][n]), y: 0, v: 0, r: 0, w: 0, k: 0 })) })) };
  const n = T.findIndex(q => q.h === h); if (n < 0) T.push(t); else T[n] = t; return t;
}
// hauteur disponible : le max-height du titre ; la taille baisse seulement si une ligne ne tient pas, même serrée
function posee(h) {
  const t = decoupe(h), W = h.clientWidth, H = parseFloat(getComputedStyle(h).maxHeight) || innerHeight * .2, serre = +(h.dataset.min || 0), m = t.lignes.map(l => mesure(l.t)), n = m.length; if (!W) return;
  let s = H / (n * CAP + (n - 1) * JEU + t.lignes.reduce((a, l) => a + (accent(l.t) ? ACCENT : 0), 0)); for (const [a, b] of m) s = Math.min(s, W / (a + b * serre)); h.style.fontSize = s.toFixed(2) + 'px'; t.s = s; t.W = W;
  t.lignes.forEach((l, i) => {
    const [a, b, g, dg] = m[i], k = borne((W / s - a) / b, 0, 1), reste = Math.max(0, W / s - a - b * k); l.k = k; l.el.style.fontVariationSettings = regle(k); l.el.style.marginLeft = (-(g + dg * k)).toFixed(4) + 'em';
    l.el.style.letterSpacing = reste > .004 ? Math.min(.2, reste / Math.max(1, l.t.length - 1)).toFixed(4) + 'em' : ''; l.el.style.marginTop = ((i ? JEU : 0) + (accent(l.t) ? ACCENT : 0)).toFixed(3) + 'em';
    for (const q of l.i) { q.k = q.w = k; q.e.style.fontVariationSettings = ''; }
  });
}

// ---------- lettres élastiques ----------
let marche = 0, avant = 0; const actifs = new Set();
function boucle(n) {
  const dt = Math.min(.033, (n - avant) / 1000); avant = n;
  for (const t of actifs) {
    let vivant = false;
    for (const l of t.lignes) for (const q of l.i) {
      if (q.tient > 0) { q.tient -= dt; vivant = true; continue; }
      if (q.att > 0) { q.att -= dt; vivant = true; if (q.att <= 0) { q.v -= q.f; q.vr = (q.vr || 0) + q.g; } }
      if (q.y || q.v || q.r || q.vr) { q.v += (-520 * q.y - 15 * q.v) * dt; q.y += q.v * dt; q.vr = (q.vr || 0) + (-420 * q.r - 13 * (q.vr || 0)) * dt; q.r += q.vr * dt; if (q.y > .05) { q.y = .05; q.v *= -.35; }
        if (Math.abs(q.y) + Math.abs(q.v) * .02 + Math.abs(q.r) * .01 < .0012) { q.y = q.v = q.r = q.vr = 0; q.e.style.transform = ''; } else { vivant = true; const e = borne(1 - q.v * .035, .8, 1.22); q.e.style.transform = 'translateY(' + (q.y).toFixed(4) + 'em) rotate(' + q.r.toFixed(2) + 'deg) scale(' + (2 - e).toFixed(3) + ',' + e.toFixed(3) + ')'; } }
      if (Math.abs(q.w - q.k) > .002) { q.w += (q.k - q.w) * Math.min(1, dt * 11); vivant = true; q.e.style.fontVariationSettings = regle(q.w); } else if (q.w !== q.k) { q.w = q.k; q.e.style.fontVariationSettings = q.k === l.k ? '' : regle(q.k); }
    }
    if (!vivant) actifs.delete(t);
  }
  if (actifs.size) requestAnimationFrame(boucle); else marche = 0;
}
const reveille = t => { actifs.add(t); if (!marche) { marche = 1; avant = performance.now(); requestAnimationFrame(boucle); } };
// un choc à la position x de la fenêtre : les lettres proches sautent plus haut, les autres suivent
export function secoue(h, x, f = 1) {
  const t = T.find(q => q.h === h); if (!t || sobre) return;
  for (const l of t.lignes) for (const q of l.i) { const r = q.e.getBoundingClientRect(), d = (r.left + r.width / 2 - x) / innerWidth, p = Math.exp(-d * d * 7); q.att = .001 + Math.abs(d) * .16; q.f = f * (1.1 + 2.6 * p); q.g = f * borne(d * 260, -90, 90) * (.4 + p); }
  reveille(t);
}
// arrivée sur la page : les lettres du grand titre tombent une par une
function tombe(h) { const t = T.find(q => q.h === h); let n = 0; for (const l of t.lignes) for (const q of l.i) { q.y = -1.6 - t.lignes.indexOf(l) * .8; q.tient = .05 + n++ * .045; q.e.style.transform = 'translateY(' + q.y + 'em)'; } reveille(t); }
function ecarte(t, l, x) { // la lettre sous la souris s'élargit, ses voisines se serrent, la ligne garde sa largeur
  const C = l.i.map(q => { const r = q.e.getBoundingClientRect(); return (r.left + r.width / 2 - x) / (t.s * .62); }), P = C.map(d => Math.exp(-d * d)); let c = 0; const but = l.i.reduce((s, q) => s + q.c[0] + (q.c[3] - q.c[0]) * l.k, 0);
  for (let n = 0; n < 6; n++) { let s = 0, ds = 0; l.i.forEach((q, i) => { const k = borne(l.k + P[i] * .75 - c, 0, 1); s += q.c[0] + (q.c[3] - q.c[0]) * k; if (k > 0 && k < 1) ds += q.c[3] - q.c[0]; }); if (!ds) break; c += (s - but) / ds; }
  l.i.forEach((q, i) => { q.k = borne(l.k + P[i] * .75 - c, 0, 1); }); reveille(t);
}
const calme = t => { for (const l of t.lignes) for (const q of l.i) q.k = l.k; reveille(t); };

// ---------- rangées de noms : même principe, un mot entier s'élargit et les autres lui font de la place ----------
export function rangee(R, W, s, k = -1) {
  const M = [...R.children].map(e => e.dataset.n || e.textContent), U = M.map(t => { let a = 0, b = 0; for (const c of t.toUpperCase()) { const l = lettre(c); a += l[0]; b += l[3]; } return [a / 2000, (b - a) / 2000]; });
  const esp = M.length > 1 ? .16 : 0, d = lettre(M[0][0]), f = lettre(M[M.length - 1].slice(-1)), but = W / s - esp * (M.length - 1) + (d[1] + f[2]) / 2000, A = U.reduce((x, u) => x + u[0], 0), B = U.reduce((x, u) => x + u[1], 0), base = borne((but - A) / B, 0, 1);
  let K = U.map(() => base); if (k >= 0 && M.length > 1) { const plus = borne(base + .3, 0, 1), autres = B - U[k][1]; let r = (but - A - plus * U[k][1]) / autres; if (r < 0) r = 0; K = U.map((u, i) => i === k ? borne((but - A - r * autres) / u[1], 0, 1) : r); }
  const manque = but - A - B * K[0]; R.style.letterSpacing = K[0] === 1 && manque > 0 ? Math.min(.1, manque / Math.max(1, M.join('').length - 1)).toFixed(4) + 'em' : ''; R.style.fontSize = s.toFixed(2) + 'px'; [...R.children].forEach((e, i) => { e.style.fontVariationSettings = regle(K[i]); }); return base;
}
export const aAccent = accent;
export const taille = (noms, W) => Math.min(...noms.map(M => { let a = 0; for (const t of M) for (const c of t.toUpperCase()) a += lettre(c)[0] / 2000; return W / (a + .16 * (M.length - 1)); }));

export function titres() {
  const L = [...document.querySelectorAll('.t1')], tout = () => L.forEach(posee); tout(); document.documentElement.classList.add('pose'); let w = innerWidth, h = innerHeight; if (!sobre && scrollY < 50 && !document.hidden) document.fonts.load('900 40px Anybody').then(() => tombe(L[0])).catch(() => { });
  new ResizeObserver(() => { if (innerWidth !== w || Math.abs(innerHeight - h) > 90) { w = innerWidth; h = innerHeight; tout(); } }).observe(document.documentElement);
  if (!sobre) for (const h1 of L) h1.addEventListener('click', e => secoue(h1, e.clientX, .8)); // on tape dessus : elles sautent
  if (fin && !sobre) for (const h1 of L) { h1.addEventListener('pointermove', e => { const t = T.find(q => q.h === h1), l = t && t.lignes.find(q => { const r = q.el.getBoundingClientRect(); return e.clientY < r.bottom; }) || t.lignes[t.lignes.length - 1]; for (const o of t.lignes) if (o !== l) for (const q of o.i) q.k = o.k; ecarte(t, l, e.clientX); }); h1.addEventListener('pointerleave', () => calme(T.find(q => q.h === h1))); }
}
