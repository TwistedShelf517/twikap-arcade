// Fin de partie : partager une image de son score, défier un ami de le battre. Partie du jour : le même tirage pour tout le monde.
// (Dessin et partage du téléphone : partage.js ; règles communes avec le serveur : idees-regles.js.)
import { t as _T_ } from './i18n.js';
import { Capacitor } from '@capacitor/core';
import { carte, prepare, partager, SITE } from './partage.js';
import { DEF_J, DEF_T, jourJeu, jourHasard } from './idees-regles.js';
import { clockNow } from './tm-regles.js';
const NIV = new Set(['arrows', 'potions', 'lizard']); // jeux à niveaux : le « score » est le niveau atteint
const idDe = k => (/^g2048/.test(k) ? 'g2048' : /^race/.test(k) ? 'race' : k); // record → jeu
const SAUVE = { blocs: 'arc_sv_blocs', g2048: 'arc_sv_g2048inf', bblast: 'arc_sv_bblast' }; // parties normales sauvegardées
const lis = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) || v; } catch (e) { return v; } }, ecris = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) {} };

export function ideesMake(c) {
  const { G, M, GAMES, st, rt, msgEl, esc, nfr, chooser, notify, toast, TN, chord, buzz } = c;
  const jeu = k => (GAMES.find(g => g[0] === k) || [k, k, ''])[1];
  const unite = (k, v) => (NIV.has(k) ? '' : /^race/.test(k) ? 'm' : k === 'carnage' ? _T_(v > 1 ? 'victoires' : 'victoire') : _T_('pts'));
  const pts = (k, v) => (NIV.has(k) ? _T_('Niveau ') + nfr(v) : nfr(v) + ' ' + unite(k, v));
  const defiable = k => DEF_J.has(k) && !!c.moi() && c.amis().length > 0;
  const devant = d => { if (window.__tkBack || window.__c3dBack) d.style.zIndex = 400; return d; }; // par-dessus les jeux 3D

  // ---------- image à partager ----------
  function feuille(k, v, titre, defi = true) {
    const moi = c.moi() || {}, code = moi.code || ''; let p = null;
    const d = devant(chooser('<h3 class="chx2">' + _T_('📤 Partager mon score') + '</h3><div class="ptv"></div><button class="sbig" data-c="env" disabled>' + _T_('Partager') + '</button>' + (defi && defiable(k) ? '<button class="sbig dfb" data-c="defi">' + _T_('⚔️ Défier un ami') + '</button>' : ''), async (a, dd, b) => {
      if (a === 'defi') { dd.remove(); defier(k, v); return; }
      if (a !== 'env' || !p) return; b.disabled = true;
      const t = (NIV.has(k) ? _T_('Je suis au niveau {0} de {1} sur TWIKAP Arcade ! Tu fais mieux ?', nfr(v), jeu(k)) : _T_('J’ai fait {0} à {1} sur TWIKAP Arcade ! Tu fais mieux ?', pts(k, v), jeu(k))) + (code ? ' ' + _T_('Mon code ami : #{0}', code) : '');
      const r = await partager(p, { texte: t, url: 'https://' + SITE + '/' + (code ? '?ami=' + code : ''), titre: _T_('Partager mon score'), plat: Capacitor.getPlatform(), TN, Share: { share: async o => (await import('@capacitor/share')).Share.share(o) } });
      b.disabled = false; if (r === 'annule') return; dd.remove();
      if (r === 'colle') notify(_T_('Image copiée'), _T_('Colle-la dans ton message.')); else if (r === 'image') toast(_T_('Image enregistrée'));
    }));
    carte({ ic: idDe(k), jeu: jeu(k), titre, score: NIV.has(k) ? _T_('Niveau ') + nfr(v) : nfr(v), unite: unite(k, v), pseudo: moi.pseudo || '', code }).then(async cv => { p = await prepare(cv, idDe(k)); const z = d.querySelector('.ptv'), b = d.querySelector('[data-c=env]'); if (z) z.appendChild(cv); if (b) b.disabled = false; })
      .catch(() => { d.remove(); notify(_T_('Partager mon score'), _T_('Image impossible à préparer.')); });
  }
  const record = k => { const v = Math.max(c.sc(k), st.get(k)); if (v > 0) feuille(k, v, _T_('Mon record')); };

  // ---------- à envoyer au serveur : gardé sur le téléphone tant qu'il n'a pas répondu ----------
  // arc_env = [{ u : joueur, t, id, a : action, b : demande }…] : réponse à un défi, score de la partie du jour
  let envoi = false, encore = false;
  function attends(id, a, b, u) { ecris('arc_env', [...lis('arc_env', []).filter(x => x.id !== id), { u, t: Date.now(), id, a, b }].slice(-20)); return envoie(); }
  async function envoie() {
    if (envoi) { encore = true; return; } if (!c.uid()) return; envoi = true; encore = false;
    try {
      for (const o of lis('arc_env', [])) {
        if (o.u && o.u !== c.uid()) continue; const r = await c.api(o.a, o.b);
        if (!r || r.net || (!r.ok && ![400, 403, 404].includes(r.status) && Date.now() - o.t < DEF_T)) break; // pas de réseau, ou serveur occupé : plus tard
        ecris('arc_env', lis('arc_env', []).filter(x => x.id !== o.id || x.t !== o.t)); if (o.a === 'jour') recuJour(r); if (!r.ok) toast(r.error || _T_('Erreur, réessaie.'));
      }
    } catch (e) {} finally { envoi = false; } if (encore) return envoie();
  }
  addEventListener('online', () => setTimeout(envoie, 300)); setInterval(() => { if (navigator.onLine && localStorage.getItem('arc_env')) envoie(); tuile(); }, 30e3);

  // ---------- défi « bats mon score » ----------
  function defier(k, v) {
    if (c.bloque()) return; const l = c.amis().slice(0, 60);
    devant(chooser('<h3 class="chx2">' + _T_('⚔️ Défier un ami') + '</h3><p>' + _T_('{0} à battre à {1}, en une seule partie. Ton ami a 3 jours pour jouer.', '<b>' + pts(k, v) + '</b>', jeu(k)) + '</p><div class="dfl">' + l.map(f => '<button data-c="u:' + f + '">' + c.av(f, 36) + '<span>' + c.nmc(f) + '</span><em>' + _T_('Défier') + '</em></button>').join('') + '</div>', async (a, dd, b) => {
      if (!a.startsWith('u:')) return; b.disabled = true; const e = b.querySelector('em'); e.textContent = '…';
      const r = await c.api('defi', { op: 'new', to: a.slice(2), g: k, v, d: c.durees([k])[k] });
      if (r && r.ok) { b.classList.add('ok'); e.textContent = _T_('Envoyé ✓'); buzz(15); chord([660, 880], 60, .07); } else { b.disabled = false; e.textContent = _T_('Défier'); toast((r && r.error) || _T_('Erreur, réessaie.')); }
    }));
  }
  const reste = t => { const h = Math.ceil((t + DEF_T - Date.now()) / 36e5); return h > 24 ? _T_('encore {0} j', Math.ceil(h / 24)) : _T_('encore {0} h', Math.max(1, h)); };
  const apercu = m => '⚔️ ' + esc(_T_('Défi {0}', jeu(m.g)));
  // message de la discussion : le défi (df) et son résultat (dr)
  function message(m, f) {
    if (!DEF_J.has(m.g)) return '<div class="clog">' + esc(m.x) + '</div>';
    const moi = m.from === c.uid(), nom = esc(c.nom(moi ? f : m.from)), J = esc(jeu(m.g)), ic = '<img src="ui/ic-' + idDe(m.g) + '.webp" alt="">', h = c.hm(m.t);
    if (m.k === 'dr') { // m.from a joué : m.r points, il fallait plus de m.v
      const jaiGagne = moi === (m.r > m.v); return '<div class="clog dfm ' + (jaiGagne ? 'gg' : 'pp') + '">' + ic + '<span><b>' + (moi ? _T_('Tu as fait {0} à {1}', pts(m.g, m.r), J) : _T_('{0} a fait {1} à {2}', nom, pts(m.g, m.r), J)) + '</b><small>' + (jaiGagne ? _T_('Tu gagnes ce défi ! 🏆') : _T_('Défi perdu')) + ' · ' + _T_('{0} à battre', pts(m.g, m.v)) + ' · ' + h + '</small></span></div>';
    }
    const joue = m.r >= 0, passe = !joue && Date.now() - m.t > DEF_T, etat = joue ? _T_('Joué : {0}', pts(m.g, m.r)) : passe ? _T_('Pas joué à temps') : reste(m.t);
    return '<div class="clog dfm' + (joue || passe ? ' fin' : '') + '">' + ic + '<span><b>' + (moi ? _T_('Tu as défié {0} à {1}', nom, J) : _T_('{0} te défie à {1}', nom, J)) + '</b><i>' + _T_('{0} à battre', pts(m.g, m.v)) + '</i><small>' + etat + ' · ' + h + '</small></span>' + (moi || joue || passe ? '' : '<button data-act="dfjoue" data-v="' + esc(m.id) + '">' + _T_('Jouer') + '</button>') + '</div>';
  }

  // ---------- partie à part (défi, partie du jour) ----------
  // La partie normale sauvegardée est mise de côté ; tout est remis en place quand on rouvre le jeu normalement, ou au prochain lancement.
  // arc_apart = { id : jeu, sv : sauvegarde normale, jour : date si c'est la partie du jour } ; arc_sv_jour = { d, sv } : partie du jour commencée
  let P = null; // défi en cours : { id : jeu, k : record, df : { id, f, v }, att : score prêt à partir (2048, tant qu'on peut annuler un coup), t0 }
  const cleR = id => (id === 'g2048' ? 'g2048i' : id), avance = t => { try { return JSON.parse(t).s | 0; } catch (e) { return 0; } }; // chrono du jeu ; score d'une partie sauvegardée
  function normal(lancement) {
    const o = lis('arc_apart', null), k = o && SAUVE[o.id]; ecris('arc_apart', null);
    if (k && o.jour) { const s = localStorage.getItem(k); ecris('arc_sv_jour', s ? { d: o.jour, sv: s } : null); ecris(k, null); }
    if (k && o.sv && !(o.fini && avance(localStorage.getItem(k)) > avance(o.sv))) { ecris(k, o.sv); if (o.rt) rt[cleR(o.id)] = o.rt; } // après un défi, on garde la partie la plus avancée
    for (const id of ['snake', ...Object.keys(SAUVE)]) { const g = G[id]; if (!g || !(g.hz || (k && o.id === id && o.sv))) continue; if (g.hz) { g.hz = null; g.key = id === 'g2048' ? 'g2048i' : undefined; } if (!lancement) g.reset(); }
  }
  function deCote(id, jour) {
    normal(); const k = SAUVE[id]; if (!k) return; ecris('arc_apart', { id, sv: localStorage.getItem(k) || '', jour, rt: rt[cleR(id)] }); ecris(k, null);
    if (jour) { const s = lis('arc_sv_jour', null); if (s && s.d === jour) ecris(k, s.sv); }
  }
  normal(true);
  let entree = false; const ouvre = id => { entree = true; try { c.openApp(id); } finally { entree = false; } };
  window.__ouvre = id => { if (!entree && ((G[id] && G[id].hz) || (lis('arc_apart', null) || {}).id === id)) normal(); };
  // une partie normale en pause et pas sauvegardée (Snake, Astro…) serait perdue : on demande d'abord
  function siPause(id, k, va) {
    if (SAUVE[id] || (G[id] && G[id].hz) || (M[id] ? M[id][0] !== _T_('Pause') : !(G[id] && G[id].score > 0))) { va(); return; }
    chooser('<h3 class="chx2">' + _T_('Partie en pause') + '</h3><p>' + _T_('Ta partie de {0} en cours sera perdue.', jeu(k)) + '</p><button class="sbig" data-c="oui">' + _T_('Jouer quand même') + '</button>', (a, d) => { if (a === 'oui') { d.remove(); va(); } });
  }
  function jouer(mid, f) {
    const m = c.msgs(f).find(x => x.id === mid); if (!m || m.k !== 'df' || m.r >= 0) return; if (Date.now() - m.t > DEF_T) { toast(_T_('Ce défi est terminé')); return; }
    if (!c.bloque()) siPause(idDe(m.g), m.g, () => demarre(idDe(m.g), m.g, { id: mid, f, v: m.v }));
  }
  function demarre(id, k, df) {
    const aide = localStorage.getItem('arc_help_' + id); deCote(id); ouvre(id); P = { id, k, df, att: null, t0: Date.now() };
    if (id === 'g2048') G.g2048.start('inf'); else if (id === 'race') G.race.onBtn('st' + k.slice(4)); else if (G[id]) G[id].reset();
    rt[k] = [0, 0]; if (G[id]) G[id]._ls = 0;
    setTimeout(() => notify('⚔️ ' + _T_('Défi de {0}', c.nom(df.f)), _T_('Fais plus de {0} à {1}. Ta première partie terminée compte.', pts(k, df.v), jeu(k))), aide || !G[id] ? 350 : 1500);
  }
  function repond(v) {
    const { id, k, df, t0 } = P, s = id === 'tong' ? (Date.now() - t0) / 1000 : (rt[k] || [0])[0] + 1; P.df = null; P.att = null; P.res = { f: df.f, v, but: df.v };
    { const o = lis('arc_apart', null); if (o && !o.jour && SAUVE[o.id]) { ecris(SAUVE[o.id], null); o.fini = 1; ecris('arc_apart', o); } }
    attends(df.id, 'defi', { op: 'rep', f: df.f, id: df.id, v, d: [Math.ceil(s)] }, c.uid()); if (v > df.v) { chord([523, 659, 784, 1047, 1319], 80, .12); buzz([30, 40, 80]); }
  }
  window.__quitte = id => { if (G[id] && G[id].hz) noteJour(id); if (P && P.id === id) { if (P.att != null && M[id]) repond(P.att); P = null; } tuile(); };

  // ---------- partie du jour ----------
  let decal = 0, JR = null; // écart entre l'heure du serveur et celle du téléphone ; dernier classement reçu
  const auj = () => clockNow(Date.now() + decal).day, monJour = d => { const o = lis('arc_jourx', null); return o && o.d === d ? o.v : 0; }; // arc_jourx = { d, v } : mon meilleur score du jour
  function recuJour(r) { if (!r || !r.ok || !Array.isArray(r.l)) return; decal = r.t - Date.now(); JR = r; tuile(); majJour(); }
  // garde mon meilleur score et l'envoie (st « jour » et arc_rr.jour = [score, secondes] sont tenus par hud(), comme un record)
  function noteJour(id) {
    const d = G[id].jr, r = lis('arc_rr', {}).jour, v = st.get('jour'); if (!r || r[0] !== v || v <= monJour(d)) return;
    ecris('arc_jourx', { d, v }); attends('j' + d, 'jour', { op: 'put', d, g: jourJeu(d), v, s: r[1] }, c.uid() || '');
  }
  const attendJ = d => lis('arc_env', []).some(x => x.id === 'j' + d);
  function rangJour(d) {
    const me = JR && JR.d === d && JR.me, v = monJour(d);
    const t = !c.moi() ? _T_('Connecte-toi dans Social pour entrer dans le classement.') : attendJ(d) ? (navigator.onLine ? _T_('Envoi de ton score…') : _T_('Ton score partira au retour du réseau.')) : me ? _T_('N° {0} sur {1} aujourd’hui', nfr(me.r), nfr(JR.n)) : '';
    return (t ? '<b>' + t + '</b>' : '') + (v ? '<small>' + _T_('Ton meilleur score du jour : {0}', nfr(v)) + '</small>' : '');
  }
  function majJour() { document.querySelectorAll('[data-jr]').forEach(e => { e.innerHTML = rangJour(e.dataset.jr); }); for (const id in M) if (M[id] && M[id][2] && G[id].hz) { const x = document.createElement('div'); x.innerHTML = M[id][2]; const e = x.querySelector('[data-jr]'); if (e) { e.innerHTML = rangJour(G[id].jr); M[id][2] = x.innerHTML; } } }
  function joueJour() {
    const d = auj(), k = jourJeu(d), id = idDe(k), g = G[id], titre = () => c.titre(_T_('Partie du jour'));
    if (g.hz && g.jr === d) { ouvre(id); titre(); return; } // déjà en cours : on continue
    siPause(id, k, () => {
      deCote(id, d); const o = lis('arc_jourx', null); if (!o || o.d !== d) { ecris('arc_jourx', { d, v: 0 }); st.set('jour', 0); }
      const repris = !!(SAUVE[id] && localStorage.getItem(SAUVE[id])); if (!repris) rt.jour = [0, 0];
      g.hz = jourHasard(d); g.jr = d; g.key = 'jour'; g._ls = 0; ouvre(id); titre();
      if (id === 'g2048') g.start(repris ? 'cont-inf' : 'inf'); else { g.reset(); M[id][0] = '📅 ' + _T_('Partie du jour'); c.paint(); }
    });
  }
  const listeJour = d => {
    if (!c.moi()) return '<p>' + _T_('Connecte-toi dans Social pour entrer dans le classement.') + '</p>'; const r = JR && JR.d === d ? JR : null, moi = c.uid();
    if (!r) return '<p>' + (navigator.onLine ? _T_('Chargement…') : _T_('Classement indisponible sans réseau.')) + '</p>'; if (!r.l.length) return '<p>' + _T_('Personne n’a encore joué aujourd’hui. À toi !') + '</p>';
    const ligne = (x, i) => '<li' + (x.u === moi ? ' class="me"' : '') + '><i>' + (['🥇', '🥈', '🥉'][i] || i + 1) + '</i>' + c.av(c.voir(x), 30) + '<span>' + c.nmc(x.u) + '</span><b>' + nfr(x.v) + '</b></li>';
    return '<ol>' + r.l.map(ligne).join('') + (r.me && r.me.r > r.l.length ? ligne({ u: moi, v: r.me.v }, r.me.r - 1) : '') + '</ol>';
  };
  async function voirJour() {
    const d = auj(), k = jourJeu(d);
    const x = devant(chooser('<h3 class="chx2">📅 ' + _T_('Partie du jour') + '</h3><p>' + _T_('Le même tirage pour tout le monde aujourd’hui. Le meilleur score gagne.') + '</p><div class="jrh"><img src="ui/ic-' + idDe(k) + '.webp" alt=""><div><b>' + jeu(k) + '</b><span data-jr="' + d + '">' + rangJour(d) + '</span></div></div><button class="sbig" data-c="go">' + _T_('Jouer') + '</button><h4>' + _T_('Classement du jour') + '</h4><div class="jrl">' + listeJour(d) + '</div>', (a, e) => { if (a === 'go') { e.remove(); joueJour(); } }));
    if (!c.uid() || !navigator.onLine) return; await envoie(); const r = await c.api('jour', { op: 'top' }); recuJour(r); const z = x.querySelector('.jrl'); if (!z) return;
    if (r && r.ok && r.d !== d) { x.remove(); voirJour(); return; } // l'horloge du téléphone n'est pas à l'heure
    z.innerHTML = JR && JR.d === d ? listeJour(d) : '<p>' + _T_('Classement indisponible pour l’instant.') + '</p>';
  }
  window.__jourOuvre = voirJour;
  // grande tuile de l'accueil, à côté de la roue
  function tuile() {
    const e = document.querySelector('#launcher [data-open=jour]'); if (!e) return; const d = auj(), k = jourJeu(d), v = monJour(d), me = v && JR && JR.d === d && JR.me;
    const h = '<img src="ui/ic-' + idDe(k) + '.webp" alt=""><span><b>📅 ' + _T_('Partie du jour') + '</b><small>' + jeu(k) + ' · ' + (v ? pts(k, v) + (me ? ' · ' + _T_('N° {0}', nfr(me.r)) : '') : _T_('à toi de jouer !')) + '</small></span><i>▶</i>'; if (e._h !== h) { e._h = h; e.innerHTML = h; }
  }
  window.__jourTuile = tuile;

  // ---------- fin d'une partie ----------
  let fini = '', F = null; // F = partie qui vient de finir : { id, k, v, j : partie du jour }
  // __fin : appelé par chaque jeu juste avant son écran de fin (__adRound aussi, sauf dans Aventure où il veut dire « niveau réussi »)
  window.__fin = () => { fini = c.cur() || ''; };
  { const r = window.__adRound; window.__adRound = () => { if (c.cur() !== 'plat') window.__fin(); if (r) r(); }; }
  const bt = (a, t) => '<button data-fin="' + a + '">' + t + '</button>';
  const resultat = () => { const { f, v, but } = P.res, g = v > but; return '<em class="mfd' + (g ? ' ok' : '') + '">⚔️ ' + _T_(g ? 'Défi gagné contre {0} !' : 'Défi perdu contre {0}', esc(c.nom(f))) + '<small>' + _T_('{0} contre {1}', pts(P.k, v), pts(P.k, but)) + '</small></em>'; };
  function boutons(id, k, v) {
    F = { id, k, v }; const df = P && P.id === id && P.k === k; let h = '';
    if (df && P.df) { if (id === 'g2048' && G.g2048.peutAnnuler()) { P.att = v; h = bt('env', _T_('⚔️ Envoyer mon score')); } else repond(v); }
    if (df && P.res) { h = resultat() + bt('disc', _T_('💬 Discussion')); F.f = P.res.f; P.res = null; }
    return h || v > 0 ? '<span class="mfin">' + h + (v > 0 ? bt('part', _T_('📤 Partager')) + (!h && defiable(k) ? bt('defi', _T_('⚔️ Défier un ami')) : '') : '') + '</span>' : '';
  }
  const boutonsJour = (id, v) => { const d = G[id].jr; F = { id, k: jourJeu(d), v, j: 1 }; noteJour(id); return '<span class="mfin"><em class="mfd jr" data-jr="' + d + '">' + rangJour(d) + '</em>' + bt('jour', _T_('🏆 Classement du jour')) + (v > 0 ? bt('part', _T_('📤 Partager')) : '') + '</span>'; };
  // boutons ajoutés sous le message de fin (voir show dans main.js)
  window.__finHtml = id => { if (fini !== id) return ''; fini = ''; const g = G[id], k = g.key || id, v = Math.floor(g.score) || 0; F = null; return g.hz ? boutonsJour(id, v) : GAMES.some(x => x[0] === k) ? boutons(id, k, v) : ''; };
  function clic(e) {
    const b = e.target.closest('[data-fin]'); if (!b || !F) return; const a = b.dataset.fin;
    if (a === 'part') feuille(F.k, F.v, F.j ? _T_('Partie du jour') : F.v >= st.get(F.k) ? _T_('Nouveau record') : _T_('Mon score'), !F.j); else if (a === 'defi') defier(F.k, F.v); else if (a === 'jour') voirJour();
    else if (a === 'disc') { const f = F.f; if (window.__tk && window.__tk.close) window.__tk.close(); c.discussion(f); }
    else if (a === 'env' && P && P.att != null) { repond(P.att); const m = M[F.id]; M[F.id] = [m[0], m[1].replace(/^[^<]*/, ''), boutons(F.id, F.k, F.v)]; c.paint(); }
  }
  // jeux 3D : ils ont leur propre écran de fin
  window.__fin3d = (el, k, v) => { if (!el) return; const h = boutons(k, k, v); if (h) { el.insertAdjacentHTML('beforeend', h); el.addEventListener('click', clic); } };
  for (const e of ['pointerdown', 'pointerup']) msgEl.addEventListener(e, x => { if (x.target.closest('.mfin button')) x.stopPropagation(); }); // ne relance pas la partie
  msgEl.addEventListener('click', clic);
  msgEl.addEventListener('click', e => { if (P && P.att != null && e.target.closest('[data-mode]')) repond(P.att); }, true); // « Rejouer » sans avoir annulé : le score part
  return { record, message, apercu, jouer };
}
