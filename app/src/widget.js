// Widget Android (native/android/TwikapWidget.java) : ce qu'il montre aujourd'hui, demain, et ensuite si la série est perdue ('').
// Préparé d'avance ici : le widget regarde seulement la date de Paris, sans ouvrir l'appli. w = portefeuille du serveur (gd : validé, gs : série, gx : multiplicateur ×10, gn : prochain gain).
// n = jour de la série, f = validé, puis les textes : série, multiplicateur, gain.
export function widgetJours(w, jour, T, nf) {
  const k = x => x + T(x > 1 ? ' jours' : ' jour'), etat = (n, f, x, g) => { const s = f ? n : n - 1; return { n, f, s: s ? k(s) : T('À toi de jouer !'), m: '×' + nf(x / 10), g: '+' + nf(g) }; };
  const demain = new Date(jour + 'T12:00:00Z'); demain.setUTCDate(demain.getUTCDate() + 1);
  return { [jour]: etat(w.gs, w.gd ? 1 : 0, w.gx, w.gn), ...(w.gd ? { [demain.toISOString().slice(0, 10)]: etat(w.gs + 1, 0, w.gx, w.gn) } : {}), '': etat(1, 0, 10, 30) }; // 30 = premier jour (GIFT, worker/index.js)
}
