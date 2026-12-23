// Joueur automatique pour les essais et la vidéo : window.__pilote(tic) avant chaque image. Niveau : 'bon' saute et tape, 'nul' avance sans regarder.
window.__pilote = (niveau = 'bon') => {
  const K = window.__tk, H = K.H, L = K.L, I = K.input, y = (g, x) => g.yL + (g.yR - g.yL) * (x - g.x0) / (g.x1 - g.x0);
  I.l = I.r = I.u = I.d = 0; if (K.mode !== 'play') return;
  if (H.mode === 'climb') { I.u = 1; if (niveau === 'bon' && K.basket && K.kickCd <= 0 && K.barrels.some(b => Math.abs(b.x - H.x) < 1.4 && b.y > H.y - .5 && b.y - H.y < 1.9)) K.tape(); return; }
  if (H.mode !== 'walk') return;
  const l = L.ladders.find(l => Math.abs(l.yb - H.y) < 1.2 && Math.abs(l.yb - y(L.girders.find(g => Math.abs(y(g, l.x) - l.yb) < .1), l.x)) < .1 && H.y < l.yt - 2);
  const cible = L.items.find(i => i.k === 'basket' && !K.basket && Math.abs(i.y - H.y) < 2.2), tx = window.__cible != null ? window.__cible : cible ? cible.x : l ? l.x : L.goal.x;
  let dir = Math.abs(tx - H.x) > .25 ? Math.sign(tx - H.x) : 0; if (!dir && l && !cible && window.__cible == null) I.u = 1;
  if (niveau === 'bon') for (const b of K.barrels) if (b.mode === 'roll' && Math.abs(b.y - H.y) < 1.6) {
    const dx = b.x - H.x, vb = b.dir * L.barrelSpeed, rel = vb - dir * 5.2; if (dx * vb > 0) continue;
    if (Math.abs(dx) < 4 && dir !== Math.sign(dx)) { I.u = 0; dir = Math.sign(dx); }
    if (K.basket && K.kickCd <= 0 && !window.__saute) { if (Math.abs(dx) < 1.7 && dx * H.face > 0) K.tape(); }
    else if (Math.abs(dx) / Math.abs(vb - dir * 5.2) < .33) K.saute();
  }
  if (dir > 0) I.r = 1; if (dir < 0) I.l = 1;
};
