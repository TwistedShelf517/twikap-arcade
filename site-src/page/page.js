// Page d'accueil : joystick, pupitre, vitrine et volet des démos. La cage 3D (scene.js) arrive après le premier affichage.
import { titres } from './titres.js';
import { visite } from './visite.js';
import { themeDe, decor, NOMS } from '../../app/src/fetes.js';
const JEUX = [ // identifiant, nom, phrase, image, couleur du volet, 'j' jouable ou 'v' vidéo, unité du score
  ['carnage', 'Carnage', 'Combat en voiture, jusqu’à 7 en ligne', 'coupe', '#c2430a', 'v'],
  ['tong', 'Tongkitong', 'Plateformes 3D contre une tong géante', 'boss', '#a3246a', 'j', 'pts'],
  ['tm', 'TwikapMaster', 'Construis 40 villages et collectionne les cartes', 'coffre', '#1f6fae', 'v'],
  ['space', 'Astro', 'Shoot spatial et boss', 'fusee', '#1b2a6b', 'j', 'pts'],
  ['snake', 'Snake', 'Mange les pommes, évite ta queue', 'serpent', '#1c6b34', 'j', 'pts'],
  ['g2048', '2048', 'Lâche les tuiles et fusionne', 'cube2048', '#8a5200', 'j', 'pts'],
  ['plat', 'Aventure', 'Saute, cours, bats les niveaux', 'monstre', '#2a6d8f', 'j', 'pts'],
  ['p4', 'Puissance 4', 'Aligne 4 jetons, contre l’ordi ou un ami', 'jeton', '#23408f', 'j', 'vic'],
  ['potions', 'Fioles', 'Trie les couleurs', 'fiole', '#5a2a86', 'j', 'fio'],
  ['lizard', 'Lézard', 'Mange les mouches, file au terrier', 'lezard', '#3a6b1c', 'j', 'mou'],
  ['blocs', 'Blocs', 'Complète les lignes', 'tetris', '#43217f', 'j', 'pts'],
  ['arrows', 'Flèches', 'Libère la grille', 'fleche', '#0d6283', 'j', 'fle'],
  ['race', 'Bolide', 'Grimpe les collines', 'jeep', '#3c5a22', 'j', 'm'],
  ['bblast', 'Block Blast', 'Place les pièces, vide les lignes', 'blast', '#8f1f4b', 'j', 'pts'],
].map(([id, nom, phrase, im, fond, type, u], n) => ({ id, nom, phrase, im, fond, type, u, n })), PAR = Object.fromEntries(JEUX.map(j => [j.id, j]));
const $ = i => document.getElementById(i), sobre = matchMedia('(prefers-reduced-motion:reduce)').matches, attends = ms => new Promise(r => setTimeout(r, ms));
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const V = $('vitre'), E = $('ecran'), L = $('lots'), CADRE = $('cadre'), NOM = $('nom'), GO = $('go');
let S = null, touche = false, enCours = false;
const vibre = m => { if (touche && navigator.vibrate) navigator.vibrate(m); };

// ---------- décor du jour, le même que dans l'appli : couleurs, paysage derrière la machine, ce qui tombe et ce qui vole. ?fete=halloween pour en essayer un, ?fete=non pour rien ----------
{
  const d = new Date(), q = new URLSearchParams(location.search).get('fete'), deux = n => String(n).padStart(2, '0'), k = q ? q : themeDe(d.getFullYear() + '-' + deux(d.getMonth() + 1) + '-' + deux(d.getDate()), '', Intl.DateTimeFormat().resolvedOptions().timeZone), t = NOMS.includes(k) && decor(k), H = document.documentElement, abs = u => new URL(u, location.href).href;
  if (t) {
    const [u0, u3, u2, u1, u1t, u4] = t.d.u; Object.entries({ u0, u1, u2, u3, u4, u1t }).forEach(([n, c]) => H.style.setProperty('--' + n, c)); for (const n of ['fond', 'haut', 'barre', 'n1', 'n2', 'n3']) H.style.setProperty('--f-' + n, 'url(' + abs('fetes/' + k + '/' + n + '.webp?' + t.d.v) + ')');
    window.__fonds = { rose: [u1, u0, .5], prune: [u0, '#000000', .6], jaune: [u4, u0, .42] }; H.classList.add('fe'); document.querySelector('meta[name=theme-color]').content = u0;
    $('machine').insertAdjacentHTML('afterbegin', '<div class="ffd" aria-hidden="true"></div>' + (t.h && !sobre ? '<div class="fsky" aria-hidden="true" style="--vol:url(' + abs('play/ui/fetes/' + t.h + '.webp') + ');--tr:url(' + abs('play/ui/fetes/trainee.webp') + ')"><div class="ftl"></div><div class="fvl"><i></i></div></div>' : '')); document.body.insertAdjacentHTML('beforeend', '<div class="fpl" aria-hidden="true"><i></i><i></i><i></i></div>');
  }
}

// ---------- vitrine : jeux déjà attrapés, gardés sur cet appareil ----------
let G = []; try { const l = JSON.parse(localStorage.getItem('twk_lots')); if (Array.isArray(l)) G = [...new Set(l)].filter(i => JEUX[i]); } catch (e) { }
L.innerHTML = JEUX.map(j => '<li><button type="button" data-j="' + j.id + '" aria-label="' + j.nom + '" title="' + j.nom + '"><img src="m/' + j.im + '.webp" alt=""></button></li>').join('');
function vitrine() { [...L.children].forEach((l, i) => l.classList.toggle('ok', G.includes(i))); L.setAttribute('aria-label', 'Ta vitrine : ' + G.length + ' jeux sur ' + JEUX.length); }
function dit(t, p) { E.children[0].textContent = t; E.children[1].textContent = p; }
// l'écran du pupitre garde la hauteur de son texte le plus long : sinon le panneau grandit, la vitre rétrécit et l'image 3D saute
function cale() {
  const c = E.cloneNode(true); c.removeAttribute('id'); c.removeAttribute('role'); c.style.cssText = 'position:absolute;visibility:hidden;min-height:0;width:' + E.offsetWidth + 'px'; E.parentNode.appendChild(c); let h = 0;
  for (const [t, p] of [...JEUX.flatMap(j => [[j.nom, j.phrase + '.'], ['Ça charge !', j.nom + ' ' + CHARGE], ['Attrapé !', 'La pince ramène ' + j.nom + ' au-dessus du trou.']]), ['Raté !', RATE], ['Vitrine complète !', COMPLET]]) { c.children[0].textContent = t; c.children[1].textContent = p; h = Math.max(h, c.offsetHeight); }
  c.remove(); E.style.minHeight = h + 'px';
}
const CHARGE = 'arrive dès que les ampoules brillent.', RATE = 'Vise un jouet : les points deviennent jaunes.', COMPLET = 'Les 14 jeux sont à toi. Les vrais sont dans l’appli.';
const accueil = () => G.length === JEUX.length ? dit('Vitrine complète !', COMPLET) : dit('Attrape un jeu', 'Vise avec le joystick, puis appuie.');
function gagne(j) {
  const neuf = !G.includes(j.n); if (neuf) { G.push(j.n); try { localStorage.setItem('twk_lots', JSON.stringify(G)); } catch (e) { } } vitrine();
  if (!sobre) { L.children[j.n].firstChild.animate([{ transform: 'translateY(-22px) scale(1.7)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,1.5,.4,1)' }); CADRE.classList.add('fete'); setTimeout(() => CADRE.classList.remove('fete'), 1200); }
  if (neuf && G.length === JEUX.length) accueil(); else dit(neuf ? 'Gagné !' : 'Encore !', j.nom + (neuf ? ' rejoint ta vitrine.' : ' y était déjà.') + ' Attrape un autre jouet.');
}

// ---------- volet : une minute de jeu, ou une vidéo ----------
const ICI = location.origin === 'null' ? '*' : location.origin;
const volet = (() => {
  const D = $('volet'), zone = $('vzone'), fin = $('vfin'), rond = $('vrond'), sec = $('vsec'), sc = $('vscore'), bs = $('vson'); let c = null;
  const dis = m => { if (c && c.f && c.f.contentWindow) c.f.contentWindow.postMessage(m, ICI); };
  addEventListener('message', e => {
    if (!c || !c.f || e.source !== c.f.contentWindow || !e.data) return; const m = e.data;
    if (m.twk === 'progres') { c.v = Math.max(c.v, Math.min(.95, +m.v || 0)); if (!c.pret) arme(20000); } else if (m.twk === 'pret') pret(); else if (m.twk === 'score') { c.score = +m.v || 0; affiche(); } else if (m.twk === 'erreur') secours();
  });
  const TX = { pts: n => n + (n > 1 ? ' points' : ' point'), fio: n => n + (n > 1 ? ' fioles triées' : ' fiole triée'), mou: n => n + (n > 1 ? ' mouches' : ' mouche'), fle: n => n + (n > 1 ? ' flèches libérées' : ' flèche libérée'), m: n => n + ' m', vic: n => n + (n > 1 ? ' victoires' : ' victoire') };
  const ouvert = () => D.classList.contains('ouvert'), reste = [...document.body.children].filter(e => e !== D && !/^(SCRIPT|STYLE)$/.test(e.tagName));
  const affiche = () => { sc.textContent = c.score > 0 && c.j.u ? TX[c.j.u](c.score) : ''; };
  const arme = ms => { const moi = c; clearTimeout(moi.garde); moi.garde = setTimeout(() => { if (c === moi) secours(); }, ms); };
  function pret(moi = c) { if (!moi || moi !== c || c.pret) return; c.pret = true; c.v = 1; clearTimeout(c.garde); try { c.f.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape') ferme(); }); } catch (_) { } c.okPret(); }
  // la démo n'arrive pas : une vidéo à la place, sinon un lien vers le jeu ; une vidéo lente laisse voir son image fixe
  function secours() { if (!c || c.pret) return; if (c.type === 'v') { if (c.vid.error) c.panne = true; return pret(); } if (c.f) c.f.remove(); c.f = null; if (['tong', 'race'].includes(c.j.id)) film(); else { c.panne = true; pret(); } }
  function film() {
    const moi = c; c.type = 'v'; const v = document.createElement('video'); Object.assign(v, { muted: true, autoplay: true, loop: true, playsInline: true, preload: 'auto', poster: 'demo-video/' + c.j.id + '.webp', src: 'demo-video/' + c.j.id + '.mp4' }); v.setAttribute('playsinline', ''); v.setAttribute('aria-label', 'Vidéo de ' + c.j.nom);
    v.addEventListener('canplay', () => pret(moi), { once: true }); v.addEventListener('error', () => { if (c === moi && !c.pret) { c.panne = true; pret(); } }); zone.prepend(v); c.vid = v; v.load(); arme(9000);
  }
  function prepare(j) {
    c = { j, type: j.type, v: 0, score: 0, t: 60 }; c.quandPret = new Promise(r => { c.okPret = r; }); zone.querySelectorAll('iframe,video').forEach(e => e.remove());
    D.style.setProperty('--fond', j.fond); $('vnom').textContent = j.nom; $('vim').src = 'm/' + j.im + '.webp'; $('vjouet').src = 'm/' + j.im + '.webp'; fin.hidden = true; bs.setAttribute('aria-pressed', 'false'); sc.textContent = ''; sec.textContent = 60; rond.style.setProperty('--k', 1); rond.classList.remove('vite'); D.classList.remove('pret', 'film'); D.classList.add('charge'); bulbes(0);
    if (j.type === 'v') film(); else { arme(20000); const moi = c, f = document.createElement('iframe'); f.addEventListener('load', () => setTimeout(() => { if (c === moi && !moi.v) secours(); }, 5000)); // page absente : aucun message reçu
      f.title = 'Démo de ' + j.nom; f.allow = 'autoplay'; f.src = 'demo/index.html?jeu=' + j.id; zone.prepend(f); c.f = f; }
    return c;
  }
  const bulbes = k => { const n = Math.round(k * 16); [...$('vload').querySelectorAll('i')].forEach((b, i) => b.classList.toggle('on', i < n)); };
  function minuteur() {
    c.tour = setInterval(() => { if (!c || document.hidden || c.fini) return; c.t -= .25; const s = Math.max(0, Math.ceil(c.t)); sec.textContent = s; rond.style.setProperty('--k', c.t / 60); rond.classList.toggle('vite', s <= 10); if (c.t <= 0) termine(); }, 250);
  }
  function termine() {
    if (c.fini) return; c.fini = true; dis({ twk: 'pause', v: true }); $('vtitre').textContent = c.panne ? 'Démo indisponible ici' : c.type === 'v' ? c.j.nom + ', c’est ça !' : 'La minute est finie !';
    $('vtexte').textContent = c.panne ? 'Joue directement à ' + c.j.nom + ' dans ton navigateur.' : c.score > 0 && c.j.u ? 'Ton score : ' + TX[c.j.u](c.score) + '. La suite est dans l’appli, gratuite.' : 'La suite est dans l’appli, gratuite.'; $('vrejoue').hidden = c.type === 'v'; fin.hidden = false; if (!sobre) fin.animate([{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.9,.3,1)' }); $('vplus').focus({ preventScroll: true });
  }
  // ouvre le volet en cercle, à partir d'un point de l'écran
  async function ouvre(x, y, r) {
    c.x = x; c.y = y; c.r = r; if (c.pret) D.classList.add('pret'); D.classList.toggle('film', c.type === 'v'); c.avant = document.activeElement; D.classList.add('ouvert'); D.removeAttribute('inert'); reste.forEach(e => { e.inert = true; }); try { history.pushState({ demo: c.j.id }, ''); } catch (_) { } document.documentElement.classList.add('fige'); $('vx').focus({ preventScroll: true });
    if (!sobre) await D.animate([{ clipPath: 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)' }, { clipPath: 'circle(' + Math.hypot(innerWidth, innerHeight) + 'px at ' + x + 'px ' + y + 'px)' }], { duration: 620, easing: 'cubic-bezier(.45,0,.25,1)' }).finished;
  }
  async function lance() {
    const moi = c; if (!moi) return; moi.compteur = setInterval(() => bulbes(moi.montre = Math.max(moi.montre || 0, moi.v || Math.min(.8, (moi.montre || 0) + .03))), 90); await moi.quandPret; clearInterval(moi.compteur); if (c !== moi) return; bulbes(1); D.classList.add('pret');
    D.classList.toggle('film', moi.type === 'v'); if (moi.panne) return termine(); if (moi.type === 'v') { moi.vid.play().catch(() => { }); moi.fv = setTimeout(() => { if (c === moi) termine(); }, 15500); } else { sec.textContent = 60; dis({ twk: 'go' }); if (moi.f) moi.f.focus({ preventScroll: true }); minuteur(); }
  }
  async function ferme(retour) {
    if (!c) return; const k = c; c = null; clearInterval(k.tour); clearInterval(k.compteur); clearTimeout(k.garde); clearTimeout(k.fv); if (k.f && k.f.contentWindow) k.f.contentWindow.postMessage({ twk: 'stop' }, ICI); if (k.vid) k.vid.pause();
    if (ouvert()) { if (!sobre) await D.animate([{ clipPath: 'circle(' + Math.hypot(innerWidth, innerHeight) + 'px at ' + k.x + 'px ' + k.y + 'px)' }, { clipPath: 'circle(' + k.r + 'px at ' + k.x + 'px ' + k.y + 'px)' }], { duration: 420, easing: 'cubic-bezier(.5,0,.4,1)' }).finished; D.classList.remove('ouvert'); D.setAttribute('inert', ''); reste.forEach(e => { e.inert = false; }); if (k.avant && k.avant.focus) k.avant.focus({ preventScroll: true }); if (!retour && history.state && history.state.demo) history.back(); }
    D.classList.remove('charge', 'pret'); document.documentElement.classList.remove('fige'); zone.querySelectorAll('iframe,video').forEach(e => e.remove()); k.okFerme && k.okFerme();
  }
  addEventListener('popstate', () => { if (c && ouvert()) ferme(true); }); addEventListener('keydown', e => { if (e.key === 'Escape' && c && ouvert()) ferme(); });
  document.addEventListener('visibilitychange', () => { if (c) { dis({ twk: 'pause', v: document.hidden || !!c.fini }); if (c.vid) document.hidden ? c.vid.pause() : c.vid.play().catch(() => { }); } });
  $('vx').addEventListener('click', () => ferme()); $('vretour').addEventListener('click', () => ferme());
  $('vrejoue').addEventListener('click', async () => { const o = c, f = o.okFerme; clearInterval(o.tour); prepare(o.j); Object.assign(c, { x: o.x, y: o.y, r: o.r, avant: o.avant, okFerme: f }); lance(); });
  bs.addEventListener('click', () => { const on = bs.getAttribute('aria-pressed') !== 'true'; bs.setAttribute('aria-pressed', on); dis({ twk: 'son', v: on }); });
  if (ios) { const b = $('vplus'); b.textContent = 'Installer sur iPhone'; b.href = 'play/'; b.removeAttribute('download'); }
  $('vload').insertAdjacentHTML('beforeend', Array.from({ length: 16 }, (_, i) => '<i style="--a:' + i * 22.5 + 'deg"></i>').join(''));
  return { prepare, ouvre, lance, ferme, get c() { return c; }, fermeture: () => new Promise(r => { if (c) c.okFerme = r; else r(); }) };
})();

// essai direct : un ticket, un bouton « Essayer » ou une case de la vitrine
async function essaie(id, e) {
  if (enCours || volet.c) return; enCours = true; const j = PAR[id], b = e.currentTarget || e.target, r = b.getBoundingClientRect(); volet.prepare(j); const f = volet.fermeture();
  try { if (window.TWKStats) TWKStats.track('demo', { jeu: j.nom }); } catch (_) { }
  await volet.ouvre(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, 20); volet.lance(); await f; enCours = false; gagne(j);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (b && !e.ctrlKey && !e.metaKey) { e.preventDefault(); touche = true; essaie(b.dataset.j, { currentTarget: b, target: b, clientX: e.clientX, clientY: e.clientY }); } });

// ---------- la partie : attraper, revenir au-dessus du trou, lâcher, charger, jouer ----------
let relache = () => { };
async function attrape() {
  if (!S && !V.classList.contains('simple')) return dit('Une seconde !', 'La cage finit de charger.');
  if (!S || S.occupe || enCours) return; enCours = true; const foyer = GO === document.activeElement || $('manche') === document.activeElement ? document.activeElement : null; GO.classList.add('bas'); setTimeout(() => GO.classList.remove('bas'), 160); vibre(14); GO.disabled = true; dit('Et hop !', 'La pince descend.');
  const r = await S.attrape(id => { dit('Attrapé !', 'La pince ramène ' + PAR[id].nom + ' au-dessus du trou.'); vibre([20, 40, 30]); }); if (!r || r.rate) { dit('Raté !', RATE); GO.disabled = false; enCours = false; if (foyer) foyer.focus({ preventScroll: true }); return; }
  relache(); const j = PAR[r.id], c = volet.prepare(j), f = volet.fermeture(); try { if (window.TWKStats) TWKStats.track('demo', { jeu: j.nom }); } catch (_) { }
  S.couleur(j.fond); const chute = S.lache(); await attends(sobre ? 0 : 260); S.approche(true, .95); await chute; dit('Ça charge !', j.nom + ' ' + CHARGE);
  // l'anneau suit le vrai chargement, sans aller plus vite qu'une seconde par tour
  let k = 0, t = performance.now(); await new Promise(ok => { const tour = n => { const dt = Math.min(.1, (n - t) / 1000); t = n; const but = c.pret ? 1 : Math.max(c.v, Math.min(.86, k + .02)); k = Math.min(but, k + dt / (sobre ? .1 : 1.15)); S.charge(k); if (k >= 1 || volet.c !== c) ok(); else requestAnimationFrame(tour); }; requestAnimationFrame(tour); });
  await attends(sobre ? 0 : 160); const v = V.getBoundingClientRect(), p = S.ecran(S.TROU.x, .15, S.TROU.z), q = S.ecran(S.TROU.x + S.TROU.r, .15, S.TROU.z); await volet.ouvre(v.left + p.x, v.top + p.y, Math.max(20, Math.hypot(q.x - p.x, q.y - p.y))); volet.lance(); S.charge(0);
  await f; gagne(j); S.approche(false, .7); GO.disabled = false; enCours = false; if (foyer && (document.activeElement === document.body || $('volet').contains(document.activeElement))) foyer.focus({ preventScroll: true }); await S.rend(j.id);
}
// au lever du doigt plutôt qu'au clic : marche aussi avec un autre doigt sur le joystick ; le clic reste pour le clavier
{
  let doigt = null, t = -1e4; const annule = () => { doigt = null; GO.classList.remove('bas'); };
  GO.addEventListener('pointerdown', e => { if (!e.button) { doigt = e.pointerId; GO.classList.add('bas'); } }); GO.addEventListener('pointercancel', annule); GO.addEventListener('pointerleave', annule);
  GO.addEventListener('pointerup', e => { if (e.pointerId !== doigt) return; annule(); t = performance.now(); touche = true; attrape(); });
  GO.addEventListener('click', () => { if (performance.now() - t < 700) return; touche = true; attrape(); });
}

// ---------- joystick ----------
{
  const M = $('manche'), T = new Set(); let id = null;
  const pose = (x, z) => { M.style.setProperty('--x', x); M.style.setProperty('--y', z); if (S) S.pousse(Math.abs(x) < .12 ? 0 : x, Math.abs(z) < .12 ? 0 : z); };
  const suit = e => { const r = M.getBoundingClientRect(), R = r.width * .33; let x = (e.clientX - r.left - r.width / 2) / R, z = (e.clientY - r.top - r.height / 2) / R; const d = Math.hypot(x, z); if (d > 1) { x /= d; z /= d; } pose(x, z); };
  const lache = () => { id = null; M.classList.remove('tenu'); pose(0, 0); };
  relache = lache;
  M.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; touche = true; M.classList.add('tenu'); try { M.setPointerCapture(id); } catch (_) { } suit(e); });
  M.addEventListener('pointermove', e => { if (e.pointerId === id) suit(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) M.addEventListener(n, e => { if (e.pointerId === id) lache(); }); M.addEventListener('contextmenu', e => e.preventDefault());
  const F = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }, clavier = () => { let x = 0, z = 0; for (const k of T) { x += F[k][0]; z += F[k][1]; } const d = Math.hypot(x, z) || 1; pose(x / d, z / d); };
  $('machine').addEventListener('keydown', e => { if (F[e.key] && !volet.c) { e.preventDefault(); touche = true; T.add(e.key); clavier(); } else if ((e.key === 'Enter' || e.key === ' ') && e.target === M) { e.preventDefault(); touche = true; attrape(); } });
  $('machine').addEventListener('keyup', e => { if (T.delete(e.key)) clavier(); }); addEventListener('blur', () => { T.clear(); lache(); });
}

// ---------- toucher la vitre : un jouet pour l'attraper, un endroit pour y aller ----------
V.addEventListener('click', async e => { if (!S || S.occupe || enCours || e.target.closest('button')) return; touche = true; const r = V.getBoundingClientRect(), q = S.touche((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (!q) return; await S.va(q.x, q.z); if (q.id && S.cible === q.id) attrape(); });

vitrine(); accueil(); cale(); document.fonts.ready.then(cale); addEventListener('resize', cale);
// ---------- chargement de la cage ----------
function simple() { V.classList.add('simple'); V.insertAdjacentHTML('beforeend', '<div class="etal">' + JEUX.map(j => '<button type="button" data-j="' + j.id + '" aria-label="Essayer ' + j.nom + '"><img src="m/' + j.im + '.webp" alt=""></button>').join('') + '</div>'); dit('Choisis un jeu', 'Touche un jouet pour l’essayer.'); $('pup').classList.add('sansmanche'); }
async function cage() {
  try {
    const { creeScene } = await import('./scene.js'); let vu = null;
    S = await creeScene({ toile: $('toile'), vitre: V, sobre, leger: /[?&]leger/.test(location.search), surCible: id => { vu = id; const j = PAR[id]; NOM.hidden = !j; if (j) { NOM.textContent = j.nom; if (!enCours) dit(j.nom, j.phrase + '.'); } else if (!enCours && touche) accueil(); GO.classList.toggle('vise', !!j && !enCours); },
      surPerte: b => V.classList.toggle('pret', !b),
      surImage: s => { if (vu) { const j = s.J[vu], p = s.ecran(j.x, j.h + .32, j.z); NOM.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) translate(-50%,-100%)'; } } });
    V.classList.add('pret'); new ResizeObserver(() => S.taille()).observe(V); new IntersectionObserver(l => S.voit(l[0].isIntersecting), { rootMargin: '80px' }).observe(V);
    if (!enCours) accueil(); window.__cage = S; // démonstration : la pince fait un petit tour, puis revient au-dessus du trou
    if (!sobre && scrollY < 200) { await attends(500); for (const id of ['tm', 'carnage']) { if (touche || S.occupe) break; await S.va(S.J[id].x, S.J[id].z); await attends(650); } if (!touche && !S.occupe) await S.va(S.TROU.x, S.TROU.z); if (!touche) accueil(); }
  } catch (e) { console.warn('cage 3D indisponible', e); simple(); }
}
titres();
const suite = visite({ PAR, sobre, leger: /[?&]leger/.test(location.search) });
if (document.readyState === 'complete') cage().then(suite); else addEventListener('load', () => cage().then(suite));
