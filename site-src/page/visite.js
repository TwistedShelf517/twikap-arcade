// La visite : couleur de la barre, pince du menu, vidéos des vignettes, bloc des onze noms, répétition de l'installation.
// Les grands jouets 3D (grands.js) arrivent après la cage, ou dès qu'on descend.
import { secoue, rangee, taille, aAccent } from './titres.js';
const $ = i => document.getElementById(i), H = document.documentElement, fin = matchMedia('(hover:hover) and (pointer:fine)').matches;

export function visite({ PAR, sobre, leger }) {
  const E = [...document.querySelectorAll('.ecran')], part = new Map(E.map(e => [e, 0])); let ici = null, G = null, demande = null;

  // ---------- partie affichée : couleur de la barre et pince du menu ----------
  const liens = [...$('liens').querySelectorAll('a')], griffe = $('griffe'); let gx = null;
  function menu() {
    const a = liens.find(l => l.dataset.pour.split(' ').includes(ici.id)); let x = a ? a.offsetLeft + a.offsetWidth / 2 : -9999; griffe.style.opacity = a ? 1 : 0; liens.forEach(l => l === a ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
    if (!a || x === gx) return; griffe.style.setProperty('--ga', (x < gx ? -24 : 24) + 'deg'); griffe.style.setProperty('--gx', x + 'px'); gx = x; griffe.classList.remove('va'); void griffe.offsetWidth; griffe.classList.add('va');
  }
  function arrive(e) {
    if (e === ici) return; ici = e; const f = ['rose', 'prune', 'jaune'].find(c => e.classList.contains(c)); H.dataset.fond = f; H.dataset.ici = e.id; menu();
    const c = getComputedStyle(H).getPropertyValue('--' + f).trim(); document.querySelector('meta[name=theme-color]').content = c;
    for (const v of document.querySelectorAll('.vig video')) { const la = e.contains(v); if (la && !sobre && !(navigator.connection || {}).saveData) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => { }); } else if (!v.paused) v.pause(); }
    if (G) G.ici(e); noms.actif(e.id === 'tickets');
  }
  const vue = new IntersectionObserver(l => { for (const o of l) part.set(o.target, o.intersectionRect.height / innerHeight); const [e, p] = [...part].reduce((a, b) => b[1] > a[1] ? b : a); if (p > .5 || !ici) arrive(e); }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }); E.forEach(e => vue.observe(e));

  // ---------- molette et clavier : le mouvement finit toujours sur un écran entier, dans le sens où l'on allait ----------
  if (fin && !sobre) {
    let sens = 0, attente = 0; const finit = () => {
      const s = sens, y = scrollY, h = innerHeight; sens = 0; if (!s || H.classList.contains('fige')) return; const i = E.findLastIndex(e => e.offsetTop <= y + 2), a = E[Math.max(0, i)], d = y - a.offsetTop, reste = a.offsetHeight - h; if (i < 0 || d < 3 || d < reste + 2) return; // partie plus haute que l'écran : on la lit d'abord
      const but = (s > 0 && d > h * .04) || d > h * .96 ? E[i + 1] : a; if (but) scrollTo({ top: but.offsetTop, behavior: 'smooth' });
    }, relance = () => { if (sens) { clearTimeout(attente); attente = setTimeout(finit, 130); } };
    addEventListener('wheel', e => { if (e.ctrlKey || !e.deltaY) return; sens = Math.sign(e.deltaY); relance(); }, { passive: true }); addEventListener('scroll', relance, { passive: true });
    addEventListener('keydown', e => { const k = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (k && !e.defaultPrevented && !e.target.closest('button,a,input,summary,[tabindex]')) { sens = k; relance(); } });
  }

  // ---------- les onze noms ----------
  const noms = (() => {
    const N = $('noms'), A = [...N.querySelectorAll('a')], P = $('phrase'), dit0 = P.textContent, grand = A.reduce((g, a) => { const r = a.parentNode; (g.get(r) || g.set(r, []).get(r)).push(a); return g; }, new Map()), larges = [...grand.values()]; let rangs = [], s = 0, W = 0, ou = '', k = -1, tour = 0, sur = false;
    A.forEach(a => { a.dataset.n = a.textContent; });
    function pose() {
      const h = innerHeight > innerWidth ? 'haut' : 'large'; if (h !== ou) { ou = h; N.replaceChildren(...(h === 'haut' ? [...A.slice(0, -2).map(a => [a]), A.slice(-2)] : larges).map(l => { const d = document.createElement('div'); d.className = 'rang'; d.append(...l); return d; })); rangs = [...N.children]; }
      rangs.forEach(r => { r.style.fontSize = '1px'; }); N.style.height = ''; W = N.clientWidth; const n = rangs.length, H1 = N.clientHeight; // place laissée par la grille
      const e = h === 'haut' ? .1 : .085, ac = rangs.map((r, i) => i && aAccent(r.textContent) ? .11 : 0), T = n * .675 + (n - 1) * e + ac.reduce((a, b) => a + b, 0); // les rangées à accent s'écartent un peu
      s = Math.min(H1 / T, taille(rangs.map(r => [...r.children].map(a => a.dataset.n)), W)); rangs.forEach((r, i) => { rangee(r, W, s); r.style.marginTop = i ? (Math.min(.3, (H1 / s - T) / Math.max(1, n - 1)) + e + ac[i]).toFixed(3) + 'em' : ''; });
    }
    function montre(i, main) {
      if (k >= 0 && A[k]) { A[k].classList.remove('ici'); if (A[k].parentNode !== (A[i] || {}).parentNode) rangee(A[k].parentNode, W, s); } k = i; if (i < 0) { P.textContent = dit0; if (G) G.nom(null); return; }
      const a = A[i], j = PAR[a.dataset.j]; a.classList.add('ici'); P.textContent = j.nom + ' : ' + j.phrase.charAt(0).toLowerCase() + j.phrase.slice(1) + '.'; rangee(a.parentNode, W, s, [...a.parentNode.children].indexOf(a)); if (G) G.nom(a.dataset.j, a, main);
    }
    A.forEach((a, i) => { a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { sur = true; montre(i, true); } }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { sur = true; montre(i, true); } }); a.addEventListener('blur', () => { sur = false; }); }); N.addEventListener('pointerleave', () => { sur = false; });
    const sec = N.closest('.ecran'), haute = () => getComputedStyle(sec).minHeight; let hs = haute(); pose(); addEventListener('resize', () => { if (N.clientWidth !== W || haute() !== hs) { hs = haute(); pose(); } }); document.fonts && document.fonts.ready.then(pose);
    // sans souris dessus, la pince visite les noms un par un
    return { pose, encore() { if (k >= 0) montre(k); }, actif(oui) { clearInterval(tour); if (!oui || sobre) { if (!oui && k >= 0) montre(-1); return; } let i = -1; const pas = () => { if (!sur && !document.hidden && !H.classList.contains('fige')) montre(i = (i + 1) % A.length); }; tour = setInterval(pas, 2300); setTimeout(() => { if (ici && ici.id === 'tickets' && k < 0) pas(); }, 450); } };
  })();

  // ---------- l'installation, pas à pas ----------
  // Le premier bouton du faux téléphone est le vrai : il télécharge, et le guide passe à la suite en même temps que le téléphone du visiteur.
  {
    const V = [...$('mobile').querySelectorAll('.vue')], L = [...$('etapes').children], O = [$('o-a'), $('o-i')], pil = $('pil'), dl = $('dl2'), note = $('note'), note0 = note.textContent, large = matchMedia('(hover:hover) and (pointer:fine) and (min-aspect-ratio:1/1)').matches, sansApk = () => H.dataset.sansapk; let t = 'a', n = 0;
    const suite = () => V.filter(v => v.dataset.e[0] === t || v.dataset.e === 'fin'), pas = () => L.filter(l => l.dataset.e[0] === t);
    const va = k => {
      const S = suite(), P = pas(); n = (k + S.length) % S.length; const e = S[n].dataset.e, un = S[n].dataset.pil !== undefined, r = e === 'fin' ? P.length - 1 : P.findIndex(l => l.dataset.e === e); V.forEach(v => v.classList.toggle('on', v === S[n])); $('coque').classList.toggle('un', un); pil.classList.toggle('ici2', un);
      L.forEach(l => l.classList.toggle('on', l === P[r])); $('rang4').lastChild.data = (r + 1) + '/' + P.length;
    };
    const choix = x => {
      t = x; const a = x === 'a', lien = a && !sansApk(); O.forEach(o => o.setAttribute('aria-pressed', o.dataset.t === x)); L.forEach(l => { l.hidden = l.dataset.e[0] !== x; }); pil.textContent = large ? 'Scanne-moi avec ton téléphone' : a ? 'Télécharger pour Android' : 'Jouer dans le navigateur';
      dl.textContent = !a ? 'Jouer dans le navigateur' : lien ? 'Télécharger pour Android' : 'APK bientôt disponible'; dl.toggleAttribute('download', lien); a && !lien ? dl.removeAttribute('href') : dl.setAttribute('href', a ? 'twikap-arcade.apk' : 'play/');
      if (lien && !large) { pil.href = 'twikap-arcade.apk'; pil.setAttribute('download', ''); } else { pil.removeAttribute('href'); pil.removeAttribute('download'); } note.textContent = a ? note0 : 'Pas d’appli iPhone pour l’instant : TWIKAP Arcade s’ajoute à l’écran d’accueil depuis Safari.'; va(0);
    };
    O.forEach(o => o.addEventListener('click', () => choix(o.dataset.t))); $('mobile').addEventListener('click', () => va(n + 1)); $('suite').addEventListener('click', () => { const S = suite(), e = S[n].dataset.e; let k = n; do k = (k + 1) % S.length; while (S[k].dataset.e === e); va(S[k].dataset.e === 'fin' ? 0 : k); });
    dl.addEventListener('click', () => { if (t === 'a' && !n) va(1); }); L.forEach(l => l.addEventListener('click', () => va(suite().findIndex(v => v.dataset.e === l.dataset.e))));
    choix(/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'i' : 'a');
  }

  // la première question reste ouverte seulement si tout tient sur l'écran
  { const f = $('faq'), d = f.querySelector('details'); if (f.scrollHeight > innerHeight * 1.03) d.open = false; }

  // ---------- grands jouets ----------
  const charge = () => demande || (demande = import('./grands.js').then(m => m.grands({ sobre, leger, secoue, fin })).then(g => { G = g; window.__grands = g; if (ici) G.ici(ici); if (ici && ici.id === 'tickets') noms.encore(); }).catch(e => { console.warn('jouets 3D indisponibles', e); document.querySelectorAll('.place[data-jouet]').forEach(p => p.classList.add('image')); }));
  addEventListener('scroll', charge, { once: true, passive: true });
  return charge;
}
