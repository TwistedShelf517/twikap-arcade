// Anniversaire du joueur : demander la date (jour et mois), montrer la cagnotte dans le profil, ouvrir le cadeau. Tout est compté par le serveur (worker/anniv.js), règles communes : anniv-regles.js.
import { t as _T_, tr as _TR_, LOC } from './i18n.js';
import { AN, cagnotte, dnum, prochain, manque } from './anniv-regles.js';
export function annivMake(c) {
  const { esc, nfr, chooser, notify, toast, chord, buzz } = c, K = 'twk_anniv';
  const jour = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const lis = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }, ecris = o => { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} };
  let A = null, vu = '', M = lis(); // M : gardé sur le téléphone { u, d, n } (décor sans réseau) et { dem, nb } (demandes déjà faites)
  const date = () => (A ? A.d : M.u === c.uid() ? M.d : '') || '', jm = d => new Date('2024-' + d + 'T12:00:00Z').toLocaleDateString(LOC, { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const libre = () => !document.querySelector('#splash,.news,.dly,.bugv,.top,#ios,.adm,.callv,.annc') && !c.enJeu();
  async function maj(op, x) {
    if (!c.uid()) { A = null; return null; }
    const u = c.uid(), r = await c.api('anniv', { loc: jour(), ...(op ? { op } : {}), ...(x || {}) }); if (c.uid() !== u) return null;
    if (r && r.an) { A = r.an; vu = jour(); M = { ...M, u, d: A.d, n: A.n }; ecris(M); c.change(); }
    return r;
  }
  // une question à la fois : seulement quand rien d'autre n'est ouvert
  const plusTard = (f, n = 0) => { if (libre()) f(); else if (n < 200) setTimeout(() => plusTard(f, n + 1), 1500); };
  function suite() { if (!A) return; if (A.p > 0) plusTard(cadeau); else if (!A.d && (M.nb | 0) < 3 && Date.now() - (M.dem || 0) > 3 * 864e5) plusTard(() => { M.dem = Date.now(); M.nb = (M.nb | 0) + 1; ecris(M); choisir(); }); }
  async function entre() { const r = await maj(); if (r && r.ok) setTimeout(suite, 2500); }

  function choisir() {
    if (!A) { maj().then(r => (r && r.ok ? choisir() : toast((r && _TR_(r.error)) || _T_('Erreur, réessaie.')))); return; }
    if (A.n >= 2) { notify(_T_('🎂 Anniversaire'), _T_('Tu as déjà modifié ta date une fois')); return; }
    const mois = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2024, i, 15)).toLocaleDateString(LOC, { month: 'long', timeZone: 'UTC' })), [m0, j0] = (A.d || '-').split('-').map(Number);
    const d = chooser('<h3>' + _T_('🎂 C’est quand ton anniversaire ?') + '</h3><p class="antx">' + _T_('Ce jour-là : un message le matin et un cadeau. On garde seulement le jour et le mois, jamais l’année.') + '</p>' +
      '<div class="ansel"><select data-j aria-label="' + _T_('Jour') + '"><option value="">' + _T_('Jour') + '</option>' + Array.from({ length: 31 }, (_, i) => '<option' + (i + 1 === j0 ? ' selected' : '') + '>' + (i + 1) + '</option>').join('') + '</select><select data-m aria-label="' + _T_('Mois') + '"><option value="">' + _T_('Mois') + '</option>' + mois.map((x, i) => '<option value="' + (i + 1) + '"' + (i + 1 === m0 ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div>' +
      '<p class="antx c">' + (A.n ? _T_('⚠️ Dernière modification possible, à vie : vérifie bien.') : _T_('Tu pourras la changer une seule fois, à vie.')) + '</p><button class="sbig" data-c="ok">' + _T_('Valider') + '</button><button class="sbig alt" data-c="x">' + _T_('Plus tard') + '</button>', async (k, dd, b) => {
      if (k !== 'ok') return; const p = n => String(n).padStart(2, '0'), J = +d.querySelector('[data-j]').value, m = +d.querySelector('[data-m]').value; if (!J || !m) { toast(_T_('Choisis le jour et le mois.')); return; }
      b.disabled = true; const r = await maj('date', { d: p(m) + '-' + p(J) }); b.disabled = false;
      if (r && r.ok) { dd.remove(); toast(_T_('🎂 C’est noté : ') + jm(A.d)); chord([523, 659, 784], 60, .08); } else toast((r && _TR_(r.error)) || _T_('Erreur, réessaie.'));
    });
  }

  // compteur du profil : multiplicateur du moment, bonus qu'il rapporte, ce qui manque pour le palier d'après
  function carte() {
    if (!A) return ''; const j = jour(), n = Math.max(1, dnum(j) - dnum(A.j0) + 1), fin = A.d ? prochain(A.d, j) : '', tot = fin ? dnum(fin) - dnum(A.j0) : 999, g = cagnotte(A.j, n, tot), x = v => '×' + String(v).replace('.', ',');
    const pal = [...AN.pal].reverse(), suiv = pal.find(p => p[1] > g.x), k = suiv && tot >= AN.min ? manque(suiv[0], A.j, n, fin ? tot - n : 364) : null;
    return '<div class="anc"><div class="anj" style="--p:' + g.pc + '"><b>' + x(g.x) + '</b><small>' + g.pc + ' %</small></div><div class="ant"><h4>' + _T_('🎂 Ma cagnotte d’anniversaire') + '</h4><b class="ane">' + nfr(g.e) + ' 💎</b><small>' + nfr(AN.base) + ' + ' + nfr(Math.min(A.j, AN.max)) + ' ' + _T_(A.j > 1 ? 'jours de connexion' : 'jour de connexion') + '</small><em>' + (g.x > 1 ? _T_('Bonus d’assiduité : ') : _T_('Lot de consolation : ')) + '+' + nfr(g.bonus) + ' 💎</em></div>' +
      '<div class="anp">' + pal.map(p => '<i class="' + (g.pc >= p[0] && tot >= AN.min ? 'on' : '') + '"><b>' + x(p[1]) + '</b>' + p[0] + ' %</i>').join('') + '</div>' +
      '<p class="mut tiny">' + (tot < AN.min ? _T_('Le multiplicateur compte à partir de 30 jours dans l’appli.') : k ? _T_('Encore {0} jours d’affilée pour ', k) + x(suiv[1]) + '.' : g.x === 2 ? _T_('Année parfaite pour l’instant : continue !') : _T_('Connecte-toi chaque jour pour garder ton bonus.')) + '</p>' +
      '<div class="and">' + (A.d ? '<span>' + _T_('À ouvrir le ') + '<b>' + jm(A.d) + '</b></span>' + (A.n < 2 ? '<button data-act="annivd">' + _T_('Modifier') + '</button>' : '') : '<button data-act="annivd" class="go">' + _T_('Donner ma date') + '</button>') + '</div></div>';
  }

  function cadeau() {
    if (!A || !(A.p > 0) || document.querySelector('.annc')) return; const nom = c.nom(), F = Array.from({ length: 46 }, (_, i) => '<i style="left:' + Math.random() * 100 + '%;background:' + ['#ff3d94', '#22d3ee', '#ffd43b', '#4ade80', '#fff'][i % 5] + ';animation-delay:-' + (Math.random() * 6).toFixed(1) + 's;animation-duration:' + (4 + Math.random() * 4).toFixed(1) + 's"></i>').join('');
    const d = document.createElement('div'), x = String(A.px || 1).replace('.', ','); d.className = 'annc'; d.setAttribute('role', 'dialog');
    d.innerHTML = '<div class="annf" aria-hidden="true">' + F + '</div><img src="' + c.img('gateau1') + '" alt=""><h2>' + _T_('Joyeux anniversaire') + (nom ? '<br>' + esc(nom) : '') + ' !</h2><p>' + _T_('Toute l’équipe TWIKAP te souhaite une super journée.') + '</p><button class="anng" aria-label="' + _T_('Ouvrir mon cadeau') + '"><img src="' + c.img('cadeau') + '" alt=""><span>' + _T_('Ouvrir mon cadeau') + '</span></button>';
    document.body.appendChild(d); chord([523, 523, 587, 523, 698, 659], 190, .09); buzz([60, 60, 60]);
    d.querySelector('.anng').onclick = async e => {
      const b = e.currentTarget; b.disabled = true; b.classList.add('ouv'); const pj = A.pj, r = await maj('prend');
      if (!r || !r.ok || !r.win) { b.disabled = false; b.classList.remove('ouv'); if (r && r.ok) { d.remove(); return; } toast((r && _TR_(r.error)) || _T_('Erreur, réessaie.')); return; }
      if (r.w) c.portefeuille(r.w); chord([523, 659, 784, 1047, 1319, 1568], 80, .1); buzz([40, 40, 40, 40, 160]);
      b.outerHTML = '<div class="annw"><b>+' + nfr(r.win) + ' 💎</b><small>' + nfr(AN.base) + ' + ' + nfr(pj) + ' ' + _T_(pj > 1 ? 'jours de connexion' : 'jour de connexion') + (A.px > 1 ? ' · ×' + x : '') + '</small></div><button class="sbig annx">' + _T_('Merci !') + '</button>'; d.querySelector('.annx').onclick = () => d.remove();
    };
  }
  // appli restée ouverte jusqu'au lendemain : le nouveau jour compte aussi
  document.addEventListener('visibilitychange', () => { if (!document.hidden && c.uid() && vu && vu !== jour()) entre(); else if (!document.hidden) c.change(); });
  return { entre, choisir, carte, date, plusTard, cadeau: () => plusTard(cadeau) };
}
