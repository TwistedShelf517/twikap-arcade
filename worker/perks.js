// Avantages payants (« pay to win ») : logique pure, sans accès réseau, testable.
// Désactivé tant que perks.json « enabled » vaut false : rien n'est vendu, rien n'est appliqué.
import PERKS from '../app/src/perks.json';

export const perksOn = (cfg = PERKS) => cfg.enabled === true;
const byId = (cfg) => Object.fromEntries(cfg.perks.map((p) => [p.id, p]));

// État d'un joueur : { pk_x: { until: ms (0 = à vie), n: nombre d'achats } }
export function active(state, now, cfg = PERKS) {
  if (!perksOn(cfg)) return [];
  const P = byId(cfg);
  return Object.entries(state || {}).filter(([id, s]) => P[id] && s && (s.until === 0 || s.until > now)).map(([id]) => P[id]);
}

// Valeur finale d'une cible (ex. « tm.coins ») : multiplicateurs multipliés, ajouts additionnés, plafonnés.
export function effect(state, target, now, base = 1, cfg = PERKS) {
  let mult = 1, add = 0;
  for (const p of active(state, now, cfg)) {
    if (p.target !== target) continue;
    if (p.kind === 'mult') mult *= p.value; else if (p.kind === 'add') add += p.value;
  }
  mult = Math.min(mult, cfg.cap.mult);
  return base * mult + Math.min(add, cfg.cap.wheelExtra);
}

export const hasFlag = (state, target, now, cfg = PERKS) => active(state, now, cfg).some((p) => p.kind === 'flag' && p.target === target);

// Calcule un achat sans rien écrire : renvoie { ok, error } ou { ok, eclats (nouveau solde), state (nouvel état) }.
export function planBuy(state, eclats, id, now, cfg = PERKS) {
  if (!perksOn(cfg)) return { ok: false, error: 'Bientôt disponible' };
  const p = byId(cfg)[id];
  if (!p) return { ok: false, error: 'Avantage inconnu' };
  const cur = (state || {})[id], live = cur && (cur.until === 0 || cur.until > now);
  if (live && p.days === 0) return { ok: false, error: 'Déjà possédé' };
  if (eclats < p.price) return { ok: false, error: 'Pas assez d’Éclats' };
  const until = p.days === 0 ? 0 : (live ? cur.until : now) + p.days * 864e5; // racheter prolonge
  if (live && p.days && until - now > p.days * 864e5 * Math.max(1, p.max) * 4) return { ok: false, error: 'Durée maximale atteinte' };
  return { ok: true, eclats: eclats - p.price, state: { ...(state || {}), [id]: { until, n: ((cur && cur.n) || 0) + 1 } } };
}

// Ce que l'appli peut afficher (vide quand c'est désactivé)
export const catalog = (cfg = PERKS) => (perksOn(cfg) ? cfg.perks : []);
