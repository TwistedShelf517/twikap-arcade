// CARNAGE — difficulté : niveau de 0 à 1 (`skill` dans la sauvegarde, .05 pour un nouveau joueur). Mesuré avec tests/carnage/niveau.mjs.
import { CARS, AI_MODELS, carStats } from './data.js';
const borne = v => Math.max(0, Math.min(1, v)), H = Math.random;
const ARMES = ['mine', 'oil', 'shotgun', 'rocket', 'flame', 'homing', 'laser']; // de la plus facile à éviter à la plus dure

// un adversaire : plus le niveau monte, plus il a une bonne voiture, des améliorations et de grosses armes
export function adversaire(k, name, niveau, jour) {
  const sk = jour ? .05 + k * .04 : borne(niveau + (H() - .5) * .2);
  const base = CARS[Math.min(CARS.length - 1, Math.floor(sk * (CARS.length - 3) + H() * (.9 + sk * 1.6)))], lv = 1 + Math.round(sk * 2);
  const st = carStats(base.id, { engine: Math.round(sk * 4), turbo: Math.round(sk * 4), brakes: Math.round(sk * 3), armor: Math.round(sk * 3) });
  st.model = H() < .5 ? base.model : AI_MODELS[H() * AI_MODELS.length | 0];
  return { id: 'ai' + k, name, ai: true, skill: sk, stats: st, weapons: [{ id: 'mg', lvl: lv }, { id: ARMES[H() * Math.min(ARMES.length, 3 + sk * 8) | 0], lvl: lv }] };
}
// niveau pour la course suivante, selon la place : il baisse plus vite qu'il ne monte
export const suite = (niveau, place) => borne(niveau + (place === 1 ? .05 : place === 2 ? .015 : place === 3 ? 0 : place <= 5 ? -.05 : -.1));
// allure sur la piste (part de la vitesse max de leur voiture) et force de leurs coups contre le joueur
export const allure = sk => .88 + .12 * Math.min(1, sk / .6);
export const coups = sk => .45 + .55 * sk;
