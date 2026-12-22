// Règles communes au téléphone et au serveur (worker/idees.js) : défis « bats mon score » entre amis, partie du jour.
// ---------- Défis ----------
// Jeux où un score se compare d'une partie à l'autre (pas les jeux à niveaux, ni les victoires de Carnage)
export const DEF_J = new Set(['snake', 'g2048i', 'blocs', 'space', 'bblast', 'plat', 'tong', 'race0', 'race1', 'race2', 'race3']);
export const DEF_T = 3 * 864e5; // un défi se joue dans les 3 jours
// ---------- Partie du jour ----------
// Le jeu et le tirage ne dépendent que de la date (AAAA-MM-JJ, heure de Paris) : tout le monde joue la même partie.
const JEUX_J = ['snake', 'blocs', 'g2048i'];
export const jourJeu = d => JEUX_J[Math.round(Date.parse(d + 'T12:00:00Z') / 864e5) % 3];
// hasard à graine (mulberry32) : même date et même numéro de tirage → mêmes nombres sur tous les téléphones
const alea = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const graine = x => { let h = 2166136261; for (const c of x) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; return (h ^ h >>> 13) >>> 0; };
// hz(n) : suite de nombres du tirage n (Snake : pomme posée à n points ; 2048 : n-ième tuile) ; hz.sac(n) : n-ième pièce de Blocs, par sacs des 7 pièces mélangées
export function jourHasard(d) {
  const hz = n => alea(graine(d + '|' + n));
  hz.sac = n => { const l = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'], r = hz('sac' + Math.floor(n / 7)); for (let i = 6; i > 0; i--) { const k = Math.floor(r() * (i + 1)), x = l[i]; l[i] = l[k]; l[k] = x; } return l[n % 7]; };
  return hz;
}
