// Écrans de saison : le choix du jour, les couleurs et les images sont dans public/decor.js, chargé avant la première image. Ici, seulement ce que l'appli lui demande.
const { T, choix, AUTO } = globalThis.__decor || { T: {}, choix: () => '' }, H = document.documentElement; // decor.js pas arrivé (réseau) : écran d'origine
export const NOMS = Object.keys(T), DECORS = AUTO;
const U = k => 'ui/fetes/' + k + '.webp', I = '<i></i>';
export function feteMake(c) {
  const nom = H.classList.contains('fe') ? H.dataset.fete : '', G = T[nom], img = (k, a) => '<img class="ftm ' + a + '" src="' + U(k) + '" alt="" draggable="false">';
  // l'écran du jour a changé (minuit passé, anniversaire) : au retour dans l'appli, si rien n'est en cours, la page repart avec le bon
  document.addEventListener('visibilitychange', () => { if (!document.hidden && choix() !== nom && c.libre()) location.reload(); });
  try { caches.delete('fetes').catch(() => {}); } catch (e) {} // images gardées par les versions 1.0.204 à 1.0.206
  return {
    nom: () => nom, img: U,
    tm: () => (G ? '<div class="fsky" aria-hidden="true"><div class="ftl"></div><div class="fvl">' + I + '</div></div><div class="fpl" aria-hidden="true">' + I.repeat(10) + '</div>' : ''), // TwikapMaster
    tmObj: () => (G ? img(G.o[0], 'a') + img(G.o[1], 'b') : ''),
    essaie(k) { try { k ? sessionStorage.setItem('twk_fete', k) : sessionStorage.removeItem('twk_fete'); } catch (e) {} location.reload(); }
  };
}
