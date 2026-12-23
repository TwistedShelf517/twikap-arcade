// Règles de l'anniversaire, communes à l'appli (affichage) et au serveur (qui décide). Les jours sont des textes « AAAA-MM-JJ », un anniversaire est « MM-JJ » : jamais l'année.
// 500 Éclats + 1 par jour de connexion, multipliés selon l'assiduité ; sous 70 % : lot de consolation. Le multiplicateur ne compte qu'à partir de 30 jours (sinon : créer un compte la veille).
export const AN = { base: 500, max: 365, min: 30, conso: 50, pal: [[100, 2], [90, 1.75], [80, 1.5], [70, 1.25]] };
export const dnum = d => Math.floor(Date.parse(d + 'T12:00:00Z') / 864e5), jourDe = n => new Date(n * 864e5 + 432e5).toISOString().slice(0, 10);
const MOIS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], bis = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const valide = d => /^\d\d-\d\d$/.test(d) && +d.slice(3) >= 1 && +d.slice(3) <= (MOIS[+d.slice(0, 2) - 1] || 0);
// l'anniversaire d'une année ; le 29 février se fête le 28 les autres années
export const annivDe = (d, y) => y + '-' + (d === '02-29' && !bis(+y) ? '02-28' : d);
export const dernier = (d, auj) => { const y = +auj.slice(0, 4), a = annivDe(d, y); return a <= auj ? a : annivDe(d, y - 1); };
export const prochain = (d, auj) => { const y = +auj.slice(0, 4), a = annivDe(d, y); return a > auj ? a : annivDe(d, y + 1); };
// j jours de connexion sur n jours possibles : assiduité en %, multiplicateur, Éclats. tot : durée entière jusqu'à l'anniversaire, pour l'affichage en cours d'année
export function cagnotte(j, n, tot = n) {
  const pc = n > 0 ? Math.min(100, Math.floor(j / n * 100)) : 0, x = tot >= AN.min ? (AN.pal.find(p => pc >= p[0]) || [0, 1])[1] : 1;
  const s = AN.base + Math.min(j, AN.max), e = x > 1 ? Math.round(s * x) : s + AN.conso;
  return { pc, x, e, bonus: e - AN.base - Math.min(j, AN.max) };
}
// jours d'affilée à venir pour atteindre un palier (en %), sans dépasser reste ; 0 = déjà atteint, null = plus possible cette année
export function manque(pal, j, n, reste) { const p = pal / 100, k = p === 1 ? (j >= n ? 0 : Infinity) : Math.max(0, Math.ceil((p * n - j) / (1 - p) - 1e-9)); return k <= reste ? k : null; }
