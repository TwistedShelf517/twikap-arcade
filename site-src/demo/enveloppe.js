// Enveloppe commune des démos 2D : place le vrai jeu dans l'iframe, donne les gestes, fait tourner la boucle,
// enchaîne les parties toute seule et montre l'aide du début.
//
// J (réglages d'un jeu) :
//  id, charge()                 module du jeu (demo:<id>)
//  haut, bas                    bandes libres au-dessus et au-dessous du jeu : nombre de px ou (largeur, hauteur) => px
//  plein                        le jeu prend toute l'iframe (Aventure, Bolide)
//  decor(x, l, h) ou 'app'      fond autour du jeu ('app' : celui de app/src/games/fond.js) ; cadre : bordure du plateau
//  pret(g)                      les images sont là ?
//  prepare(o, g), depart(g)     avant l'image fixe ; au moment du « go »
//  fin(titre, g)                message de fin de l'appli → { mot, bien, suite } ou rien ; attente : ms avant de repartir
//  score(g), chaque(g, dt)      score envoyé à la page ; à chaque image
//  geste                        'pointe' (pd/pm/pu du jeu), 'balaie' (4 directions), 'blocs', 'vise' (2048), 'saute'
//  aide, montre(g)              phrase et geste d'exemple : { de:[x,y], a:[x,y] } en points du jeu, ou { sur: 'sélecteur' }
//  bouton                       ['ordre', 'Texte'] : un seul bouton en bas à droite
//  aideBas                      hauteur de la pastille au-dessus du bas (jeux « plein » : calculée, au-dessus des touches)
//  recale(g)                    l'iframe change de taille avant le « go »
import VUES from 'demo:vues';
import { fondPage } from '../../app/src/games/fond.js';

const DOIGT = '<svg viewBox="0 0 48 48" width="100%" height="100%"><path d="M17 4.5c2.600 0 4.500 2 4.500 4.500v11.500c.6-.9 1.700-1.400 2.900-1.400 1.900 0 3.300 1.200 3.700 2.900.7-.8 1.700-1.200 2.800-1.200 2 0 3.500 1.400 3.800 3.200.6-.5 1.400-.8 2.300-.8 2.200 0 3.900 1.800 3.900 4V33c0 6.600-4.900 11.500-11.800 11.500h-3c-4 0-7.200-1.700-9.500-4.800L8.200 31c-1.500-2-1.200-4.700.7-6 1.200-.9 2.500-.8 3.600-.2V9c0-2.500 2-4.500 4.500-4.500z" fill="#fff" stroke="#14162b" stroke-width="2.600" stroke-linejoin="round"/><path d="M21.500 20.500V27M28.200 22v5.500M34.900 24v4.500" stroke="#14162b" stroke-width="2" stroke-linecap="round"/></svg>';
const val = (v, l, h) => typeof v === 'function' ? v(l, h) : v || 0;
const dodo = ms => new Promise(r => setTimeout(r, ms));

export async function ouvre({ hote, score, progres, son }, J) {
  hote.innerHTML = '<div id="screen"><canvas id="decor"></canvas><div id="astage">' + VUES[J.id] + '</div></div><div id="cache"><div id="msg"></div>'
    + ['mu', 'sc', 'be', 'asc', 'bl', 'al', 'lv', 'ln', 'nx2', 'md', 'gl-t', 'gl', 'nextC'].filter(i => !VUES[J.id].includes('id="' + i + '"')).map(i => '<i id="' + i + '"></i>').join('') + '</div>';
  const $ = i => document.getElementById(i), ac = new AbortController(), sig = { signal: ac.signal }, scene = $('astage'), vue = $('v-' + J.id);
  let g, etat = 'image', pause = false, raf = 0, dern = 0, sc = null, apres = null, cv, bw, bh, plan = { s: 1, x: 0, y: 0 };
  if (J.cadre) { vue.classList.add('cadre'); vue.style.setProperty('--cadre', J.cadre); }

  // hauteur des jeux « plein écran », en points du jeu, pour remplir l'iframe
  window.__demoH = (w, h0) => Math.max(h0, Math.min(Math.round(w * 2.5), Math.round(w * hote.clientHeight / Math.max(1, hote.clientWidth))));
  // messages de l'appli (fin de partie, menus) : jamais affichés, la partie suivante part toute seule
  window.__demoShow = (id, titre) => {
    const f = etat !== 'arret' && !apres && J.fin && J.fin(String(titre), g); if (!f) return;
    mot(f.mot, f.bien); apres = { t: J.attente || 800, f: f.suite };
  };
  function mot(t, bien) { const e = document.createElement('div'); e.className = 'mot' + (bien ? ' bien' : ''); e.textContent = t; hote.append(e); setTimeout(() => e.remove(), 950); }

  const mod = await J.charge(), o = await import('demo:outils'); g = mod.default; window.__jeu = g; progres(.5);
  o.regleSon(!!son); o.ouvre(J.id);

  // ---------- taille : le jeu entier, jamais coupé ni déformé, à la finesse de l'écran ----------
  let tCale = 0, pretes = false;
  // Aventure et Bolide : la pastille d'aide se pose toujours au-dessus des touches, où qu'elles soient
  const aideAuDessus = () => { const b = J.plein && vue.querySelector('.tcb'); if (b) hote.style.setProperty('--ab', hote.getBoundingClientRect().bottom - b.getBoundingClientRect().top + 16 + 'px'); };
  function cale() {
    const L = hote.clientWidth, H = hote.clientHeight; if (!L || !H) return;
    const dpr = window.devicePixelRatio || 1, haut = val(J.haut, L, H), bas = val(J.bas, L, H);
    hote.style.setProperty('--haut', haut + 'px'); hote.style.setProperty('--ab', val(J.aideBas, L, H) + 'px');
    if (J.plein) {
      const p = vue.querySelector('.pwrap'), w0 = +cv.getAttribute('data-l'), h = window.__demoH(w0, +cv.getAttribute('data-h')), l = Math.min(L, H * w0 / h);
      p.style.width = l + 'px'; p.style.height = l * h / w0 + 'px'; /* la hauteur aussi : le jeu se recale même si seule la hauteur de l'iframe change */ p.style.left = (L - l) / 2 + 'px'; p.style.top = Math.max(0, (H - l * h / w0) / 2) + 'px'; vue.style.setProperty('--ray', '0px'); vue.style.setProperty('--larg', l + 'px');
    } else {
      const m = val(J.marge ?? 8, L, H), s = Math.min((L - 2 * m) / bw, (H - haut - bas - (haut ? 0 : m)) / bh), l = bw * s, h = bh * s;
      plan = { s, x: (L - l) / 2, y: haut + Math.max(haut ? 0 : m, (H - haut - bas - h) / 2) };
      cv.style.cssText += `;left:${plan.x}px;top:${plan.y}px;width:${l}px;height:${h}px;aspect-ratio:auto`;
      const k = Math.max(1, Math.min(s * dpr, Math.sqrt(4.4e6 / (bw * bh)))); // 4,4 millions de points au plus
      if (cv._k !== k) { cv._k = k; cv.width = Math.round(bw * k); cv.height = Math.round(bh * k); cv.getContext('2d').setTransform(k, 0, 0, k, 0, 0); }
    }
    if (J.decor === 'app') { const e = $('screen'); fondPage(J.id, e); if (e.classList.contains('pnoel')) e.style.background = 'url(../play/ui/fetes/noel/fond.webp) 50% 100%/cover'; }
    else if (J.decor) { const d = $('decor'), k = Math.min(2, dpr); d.width = Math.round(L * k); d.height = Math.round(H * k); const x = d.getContext('2d'); x.scale(k, k); J.decor(x, L, H, plan); }
    aideAuDessus();
    if (etat === 'image' || pause) { clearTimeout(tCale); tCale = setTimeout(() => { if (etat === 'arret' || !pretes) return; if (etat === 'image' && J.recale) J.recale(g); aideAuDessus(); g.draw(0); bougeAide(0); }, 60); }
  }
  cv = g.cv || vue.querySelector('canvas'); bw = cv._lw || +cv.getAttribute('width'); bh = cv._lh || +cv.getAttribute('height');
  if (J.plein) { const m = /<canvas[^>]*width="(\d+)" height="(\d+)"/.exec(VUES[J.id]); cv.setAttribute('data-l', m[1]); cv.setAttribute('data-h', m[2]); } else { cv._lw = bw; cv._lh = bh; }
  cale(); try { const ro = new ResizeObserver(cale); ro.observe(hote); ac.signal.addEventListener('abort', () => ro.disconnect()); } catch (_) { addEventListener('resize', cale, sig); }

  // ---------- gestes : doigt, souris, clavier (mêmes ordres que l'appli) ----------
  const joue = () => etat === 'joue' && !pause;
  const envoie = (k, e) => { if (joue() && !apres) g.input(k, e); };
  const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * (cv._lw || cv.width), y: (e.clientY - r.top) / r.height * (cv._lh || cv.height) }; };
  let t0 = null;
  const bas = e => {
    if (etat !== 'joue') return; finAide(); if (!joue() || apres || e.target.closest('button')) return; try { scene.setPointerCapture(e.pointerId); } catch (_) {}
    if (J.geste === 'pointe') { g.pd(pt(e), e); return; }
    if (J.geste === 'saute') { envoie('jump+'); return; }
    if (t0) return; t0 = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), n: 0 };
    if (J.geste === 'vise') g.aim(e);
  };
  const bouge = e => {
    if (!joue()) return;
    if (J.geste === 'pointe') { if (g.pm && (e.buttons || e.pointerType !== 'touch')) g.pm(pt(e), e); return; }
    if (J.geste === 'vise') { if (t0 || e.pointerType === 'mouse') g.aim(e); return; }
    if (!t0 || t0.id !== e.pointerId) return;
    const dx = e.clientX - t0.x, dy = e.clientY - t0.y, ax = Math.abs(dx), ay = Math.abs(dy);
    if (J.geste === 'balaie' && Math.max(ax, ay) > 20) { envoie(ax > ay ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); t0.x = e.clientX; t0.y = e.clientY; t0.n++; }
    if (J.geste === 'blocs') { const pas = Math.max(24, plan.s * 17); if (ax > pas && ax > ay * .7) { envoie(dx > 0 ? 'right' : 'left'); t0.x += Math.sign(dx) * pas; t0.y = e.clientY; t0.n++; } } // la pièce suit le doigt
  };
  const haut = (e, annule) => {
    if (J.geste === 'pointe') { if (g.pu && etat === 'joue') g.pu(pt(e), e); return; }
    if (J.geste === 'saute') { if (etat === 'joue') g.input('jump-'); return; }
    if (!t0 || t0.id !== e.pointerId) return; const d = t0; t0 = null; if (annule) return;
    const dy = e.clientY - d.y0, ax = Math.abs(e.clientX - d.x0);
    if (J.geste === 'vise') envoie('tap', e);
    else if (J.geste === 'blocs') { if (dy > 42 && dy > ax * 1.3) envoie('b'); else if (!d.n && ax < 16 && Math.abs(dy) < 16) envoie('tap'); }
    else if (!d.n) envoie('tap', e);
  };
  hote.addEventListener('pointerdown', e => { if (e.target.closest('button')) finAide(); }, { capture: true, ...sig });
  scene.addEventListener('pointerdown', bas, sig); scene.addEventListener('pointermove', bouge, sig); scene.addEventListener('pointerup', e => haut(e), sig); scene.addEventListener('pointercancel', e => haut(e, true), sig);
  addEventListener('contextmenu', e => e.preventDefault(), sig); addEventListener('touchmove', e => e.preventDefault(), { passive: false, ...sig });
  addEventListener('keydown', e => {
    const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', ' ': J.espace || 'b', Enter: 'a' }[e.key]; if (!k || e.target.closest?.('button')) return;
    e.preventDefault(); if (etat !== 'joue') return; finAide(); if (!e.repeat || !(g.pd || J.plein)) envoie(k);
  }, sig);
  addEventListener('keyup', e => { const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (k && etat === 'joue') g.input(k + '-'); }, sig);
  if (J.bouton) { const b = document.createElement('button'); b.className = 'plus'; b.textContent = J.bouton[1]; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); finAide(); envoie(J.bouton[0]); }, sig); hote.append(b); }

  // ---------- aide du début ----------
  let aide = null, doigt = null, ta = 0;
  if (J.aide) { aide = document.createElement('div'); aide.className = 'aide'; aide.innerHTML = '<span></span>'; aide.firstChild.textContent = J.aide; aide.style.setProperty('--n', J.aide.length); hote.append(aide); hote.classList.add('aidee'); doigt = document.createElement('div'); doigt.className = 'doigt finie'; doigt.innerHTML = DOIGT; hote.append(doigt); }
  function finAide() { if (!aide) return; hote.classList.remove('aidee'); for (const e of [aide, doigt]) { e.classList.add('finie'); setTimeout(() => e.remove(), 300); } aide = doigt = null; }
  function bougeAide(dt) { // le doigt glisse de « de » vers « a », ou tapote sur place
    if (!aide) return; ta += dt; const m = J.montre && J.montre(g); if (!m) { doigt.classList.add('finie'); return; }
    let p, q; const h = hote.getBoundingClientRect(), r = cv.getBoundingClientRect(), en = ([X, Y]) => [r.left - h.left + X / (cv._lw || bw) * r.width, r.top - h.top + Y / (cv._lh || bh) * r.height];
    if (m.sur) { const b = hote.querySelector(m.sur); if (!b) return; const c = b.getBoundingClientRect(); p = q = [c.left - h.left + c.width * .62, c.top - h.top + c.height * .5]; } else { p = en(m.de); q = m.a ? en(m.a) : p; }
    const T = p === q ? 900 : 1700, u = ta % T / T, v = p === q ? 0 : Math.max(0, Math.min(1, (u - .15) / .6)), f = v * v * (3 - 2 * v), z = p === q ? 1 - .16 * Math.max(0, Math.sin(u * Math.PI * 2)) : u < .1 ? 1.2 - u * 2 : 1;
    doigt.classList.remove('finie'); doigt.style.opacity = p !== q && u > .85 ? (1 - u) / .15 : 1;
    doigt.style.transform = `translate(${p[0] + (q[0] - p[0]) * f}px,${p[1] + (q[1] - p[1]) * f}px) scale(${z})`;
  }

  // ---------- boucle ----------
  let base = 0; const brut = () => Math.round(J.score ? J.score(g) : g.score) || 0; // le score envoyé ne redescend jamais : les parties s'ajoutent
  const compte = () => { const v = base + brut(); if (v !== sc) score(sc = v); };
  function tour(dt) {
    if (apres && (apres.t -= dt) <= 0) { const f = apres.f; apres = null; try { localStorage.removeItem('arc_' + g.key); } catch (_) {} const v = brut(); f(); if (brut() < v) base += v; }
    g.tick(dt * (J.vitesse || 1)); if (J.chaque) J.chaque(g, dt); g.draw(dt); compte(); bougeAide(dt);
  }
  function boucle(t) { raf = requestAnimationFrame(boucle); const dt = Math.min(100, Math.max(0, t - dern)); dern = t; tour(dt); }
  const file = () => { cancelAnimationFrame(raf); raf = 0; if (joue()) { dern = performance.now(); raf = requestAnimationFrame(boucle); } };

  // ---------- première image : on attend les dessins et la police ----------
  if (J.prepare) await J.prepare(o, g);
  const police = document.fonts.load('800 16px Rubik').catch(() => {}); const t1 = performance.now(); let ok = false;
  while (performance.now() - t1 < 9000) { g.draw(0); if (!J.pret || J.pret(g)) { ok = true; break; } progres(Math.min(.95, .5 + (performance.now() - t1) / 9000)); await dodo(50); }
  await Promise.race([police, dodo(2500)]); cale(); g.draw(0); if (!ok) console.warn('démo ' + J.id + ' : images absentes, dessin de secours');
  pretes = true; ta = 0; bougeAide(0);

  return {
    go() { if (etat !== 'image') return; etat = 'joue'; clearTimeout(tCale); if (J.plein) cale(); sc = null; if (J.depart) J.depart(g); compte(); file(); },
    pause(b) { pause = b; if (b && joue() === false && etat === 'joue' && g.bg && J.plein) g.bg(); file(); },
    son(b) { if (etat !== 'arret') o.regleSon(b); },
    stop() {
      if (etat === 'arret') return; etat = 'arret'; cancelAnimationFrame(raf); raf = 0; ac.abort(); o.coupe(); if (J.libere) J.libere(g);
      let n = setTimeout(() => {}, 0); while (n > 0) { clearTimeout(n); n--; } // plus aucun minuteur du jeu
      try { navigator.vibrate && navigator.vibrate(0); } catch (_) {}
    },
  };
}
