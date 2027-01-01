// Saison du mois, ligues, clubs et parrainage : affichage seulement, tout est compté par le serveur (worker/plus.js)
import { t as _T_, tr as _TR_, LOC } from './i18n.js';
import SAISONS from './saisons.json';
const LIG = [['Ligue Bronze', '#c98a4b', '#7a4a1e'], ['Ligue Argent', '#c3cedd', '#5b6b82'], ['Ligue Or', '#ffd257', '#a86a06']];
let cssOk = false;
function css() {
  if (cssOk) return; cssOk = true; const s = document.createElement('style'); s.textContent = `
.szn{position:relative;border-radius:18px;padding:14px 14px 12px;background:linear-gradient(140deg,var(--a),var(--b));color:#fff;overflow:hidden;box-shadow:0 8px 20px -12px var(--b)}
.szn:before{content:'';position:absolute;inset:0;background:linear-gradient(#0000,#0006)}.szn>*{position:relative}
.szh{display:flex;align-items:center;gap:10px}.szh i{font-style:normal;font-size:30px;line-height:1}.szh div{flex:1;min-width:0}.szh b{display:block;font:800 18px/1.15 Rubik,sans-serif;text-shadow:0 1px 3px #0007}.szh small{display:block;font:600 12.5px/1.3 Rubik,sans-serif;color:#fffd;text-shadow:0 1px 3px #0007}.szh span{font:800 20px/1 Rubik,sans-serif;text-align:right;text-shadow:0 1px 3px #0007}.szh span small{font-size:11px}
.szp{display:flex;gap:0;overflow-x:auto;margin:12px -14px 0;padding:4px 14px 6px;scrollbar-width:none;overscroll-behavior-x:contain}.szp::-webkit-scrollbar{display:none}
.szs{flex:none;width:66px;display:grid;justify-items:center;gap:4px;position:relative;font:700 11px/1.1 Rubik,sans-serif;text-shadow:0 1px 2px #0008}
.szs:not(:first-child):before{content:'';position:absolute;right:50%;top:22px;width:66px;height:6px;margin-right:20px;background:#0005;z-index:0;width:26px}.szs.ok:not(:first-child):before,.szs.pr:not(:first-child):before{background:#fde047}
.szs i{position:relative;z-index:1;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-style:normal;font:800 13px/1 Rubik,sans-serif;background:#0007;border:2px solid #fff5;color:#fff}
.szs i img{width:34px;height:34px;object-fit:contain}.szs i .uii{width:16px;height:16px;margin:0}.szs i span{display:grid;justify-items:center;gap:1px}
.szs.pr i{background:#fff;border-color:#fde047;color:#4a2b00;box-shadow:0 0 0 3px #fde04766}.szs.ok i{background:#16a34a;border-color:#bbf7d0}.szs.ok i:after{content:'✓';position:absolute;right:-5px;bottom:-4px;width:18px;height:18px;border-radius:50%;background:#bbf7d0;color:#14532d;font:900 12px/18px Rubik,sans-serif;text-align:center}
.szb{display:block;width:100%;margin-top:10px;min-height:46px;border:0;border-radius:14px;background:#fde047;color:#3b2400;font:800 15.5px Rubik,sans-serif;box-shadow:0 4px 0 #a16207}.szb:active{transform:translateY(2px);box-shadow:0 2px 0 #a16207}.szb:disabled{opacity:.6}
.szg{margin:8px 2px 0!important}
.lgc{position:relative;display:flex;align-items:center;gap:12px;border-radius:18px;padding:12px 14px;margin:8px 0 10px;color:#fff;background:linear-gradient(135deg,var(--c1),var(--c2));box-shadow:inset 0 0 0 2px #ffffff40}
.lgc svg{width:46px;height:52px;flex:none;filter:drop-shadow(0 2px 2px #0006)}.lgc div{flex:1;min-width:0}.lgc b{display:block;font:800 18px/1.2 Rubik,sans-serif;text-shadow:0 1px 3px #0008}.lgc small{display:block;font:600 12.5px/1.35 Rubik,sans-serif;color:#fff;text-shadow:0 1px 3px #0008}.lgc>span{font:800 20px/1 Rubik,sans-serif;text-align:right;text-shadow:0 1px 3px #0008}.lgc>span small{font-size:11px}
.lgb{border-radius:16px;padding:12px;margin:8px 0;background:#3f2d06;color:#fff3cf;display:flex;align-items:center;gap:10px;font:600 14px/1.35 Rubik,sans-serif}.lgb span{flex:1}.lgb button{border:0;border-radius:12px;min-height:42px;padding:0 14px;background:#fde047;color:#3b2400;font:800 14px Rubik,sans-serif}
.lgz{display:flex;align-items:center;gap:8px;margin:6px 4px;font:700 12px Rubik,sans-serif;color:#4ade80}.lgz:before,.lgz:after{content:'';flex:1;height:2px;border-radius:1px;background:currentColor;opacity:.45}.lgz.b{color:#f87171}
.clr{border:0;width:32px;height:32px;border-radius:10px;background:#7f1d1d;color:#fff;font:800 13px Rubik,sans-serif}
.gclb{border-radius:16px;padding:12px;margin:12px 0 0;background:#1d2b4d;color:#e6ecff;text-align:left}.gclb b{display:block;font:800 15px Rubik,sans-serif}.gclb p{margin:4px 0 8px;font:500 13px/1.4 Rubik,sans-serif;color:#c3cdee}.gclb .sbig{margin:6px 0 0}.gclb .sbig.tb2{background:#ffffff1f;color:#e6ecff;box-shadow:none}
.par{border-radius:16px;padding:12px;margin:10px 0 0;background:linear-gradient(135deg,#7c3aed,#c0267e);color:#fff}.par b{display:block;font:800 15.5px Rubik,sans-serif}.par p{margin:4px 0 0;font:500 13.5px/1.4 Rubik,sans-serif;color:#fff}.par form{display:flex;gap:8px;margin-top:10px}.par input{flex:1;min-width:0;border:0;border-radius:12px;padding:11px 12px;background:#fff;color:#1e1b4b;font:700 16px Rubik,sans-serif;user-select:text}.par button{border:0;border-radius:12px;padding:0 16px;background:#fde047;color:#3b2400;font:800 14px Rubik,sans-serif}
html.th-light .lgz{color:#15803d}html.th-light .lgz.b{color:#b91c1c}`;
  document.head.appendChild(s);
}
const ecu = i => '<svg viewBox="0 0 46 52" aria-hidden="true"><path d="M23 1 43 8v18c0 13-9 21-20 25C12 47 3 39 3 26V8z" fill="' + LIG[i][1] + '" stroke="#0005" stroke-width="2"/><path d="M23 7 37 12v14c0 9-6 15-14 18z" fill="#fff" opacity=".28"/><path d="m23 13 3.6 7.6 8.3 1-6.1 5.7 1.6 8.2L23 31.4l-7.4 4.1 1.6-8.2-6.1-5.7 8.3-1z" fill="#fff" stroke="' + LIG[i][2] + '" stroke-width="1.5" stroke-linejoin="round"/></svg>';

export function plusUi({ api, uid, on, esc, nfr, uiImg, av, nmc, toast, chord, buzz, dem, adm, walletGet, need }) {
  const S = {}, vu = {}, F = 5 * 60e3;
  const charge = (k, b, force) => { const c = S[k]; if (!on() || !navigator.onLine || (c && c.u === uid() && !force && Date.now() - c.at < F) || vu[k]) return vu[k] || Promise.resolve(); vu[k] = api(b.type, b).then(r => { if (r && r.ok) S[k] = { at: Date.now(), u: uid(), d: r }; }).catch(() => {}).finally(() => { vu[k] = null; dem(k); }); return vu[k]; };
  const d = k => S[k] && S[k].u === uid() ? S[k].d : null, dJ = (j, o) => new Date(j + 'T12:00:00').toLocaleDateString(LOC, o || { day: 'numeric', month: 'long' });
  const finMois = m => { const [a, b] = m.split('-').map(Number); return dJ(m + '-' + new Date(a, b, 0).getDate()); };
  const jourTxt = x => _T_('Points du jour : {0} / {1}', nfr(x.dn), nfr(x.cap));

  // ----- saison du mois, dans TWIKAP+ -----
  const moisDe = m => SAISONS.mois[+m.slice(5) - 1], num = s => String(s.m).padStart(2, '0');
  function saisonHtml() {
    css(); charge('sz', { type: 'saison' }); const now = new Date(), x = d('sz') || { m: now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0'), ms: 0, mr: 0, dn: 0, cap: 100, vide: 1 }, s = moisDe(x.m), P = SAISONS.paliers;
    const n = P.filter(p => x.ms >= p.p).length, nx = P[n], e = P.slice(x.mr, n).reduce((a, p) => a + (p.e || 0), 0), ob = P.slice(x.mr, n).filter(p => p.o).length; setTimeout(() => { const l = document.querySelector('.szp'); if (l) l.scrollLeft = Math.max(0, x.mr - 2) * 66; });
    return '<h4>' + _T_('🎖️ Saison du mois') + '</h4><div class="szn" style="--a:' + s.c[0] + ';--b:' + s.c[1] + '"><div class="szh"><i>' + s.x + '</i><div><b>' + _T_(s.n) + '</b><small>' + _T_('Jusqu’au {0}', finMois(x.m)) + '</small></div><span>' + (x.vide ? '…' : nfr(x.ms)) + '<small>' + (nx ? '/ ' + nfr(nx.p) + ' ' : '') + _T_('points') + '</small></span></div>' +
      '<div class="szp">' + P.map((p, i) => '<div class="szs' + (i < x.mr ? ' ok' : i < n ? ' pr' : '') + '"><i>' + (p.o === 'g' ? '<img src="shop/g_s' + num(s) + '.webp" alt="" draggable="false">' : p.o === 't' ? '<span>🏷️</span>' : '<span>+' + p.e + uiImg('gem') + '</span>') + '</i>' + nfr(p.p) + '</div>').join('') + '</div>' +
      (n > x.mr ? '<button class="szb" data-b="szprend">' + _T_('Récupérer') + (e ? ' +' + nfr(e) + ' 💎' : '') + (ob ? ' + 🎁' : '') + '</button>' : '') + '</div>' +
      '<p class="mut tiny szg">' + jourTxt(x) + '. ' + _T_('Partie finie +3, nouveau record +10, tour de roue +2, cadeau du jour +10 à +20, défi de la semaine +10. Au bout du parcours : un titre et un badge souvenir du mois.') + '</p>';
  }
  async function saisonPrend(b) {
    b.disabled = true; const r = await api('saison', { op: 'prend' }).catch(() => null); if (!r || !r.ok) { b.disabled = false; toast((r && r.error) || _T_('Erreur, réessaie.')); return; }
    S.sz = { at: Date.now(), u: uid(), d: r }; const w = r.win || { e: 0, o: [] }; if (w.e) toast('🎖️ +' + nfr(w.e) + _T_(' Éclats !')); if (w.o.length) setTimeout(() => toast(_T_('🎁 Objet de saison gagné : équipe-le dans la boutique !')), w.e ? 1400 : 0); chord([523, 659, 784, 1047, 1319], 80, .1); buzz([30, 40, 30, 40, 80]); walletGet(true); dem('sz');
  }

  // ----- ligue de la semaine, dans Classements -----
  function ligueHtml() {
    css(); charge('lg', { type: 'ligue' }); const x = d('lg'); if (!x) return '<p class="mut center">' + _T_(navigator.onLine ? 'Chargement…' : 'Classement indisponible pour l’instant.') + '</p>';
    const L = LIG[x.lg], me = uid(), r = x.l.findIndex(p => p.u === me) + 1, n = x.l.length, b = x.bl; x.l.forEach(p => need(p.u));
    const rang = r ? _T_('Place {0} sur {1}', r, n) : _T_('Joue une partie pour entrer dans la ligue');
    return (b ? '<div class="lgb"><span>' + (b.r ? _T_('Semaine dernière : place {0} sur {1}.', b.r, b.n) : _T_('La semaine dernière est finie.')) + ' ' + (b.a > b.de ? _T_('Tu montes en {0} 🎉', _T_(LIG[b.a][0])) : b.a < b.de ? _T_('Tu descends en {0}.', _T_(LIG[b.a][0])) : _T_('Tu restes en {0}.', _T_(LIG[b.a][0]))) + (b.e ? ' <b>+' + nfr(b.e) + ' 💎</b>' : '') + '</span><button data-act="lgvu">OK</button></div>' : '') +
      '<div class="lgc" style="--c1:' + L[1] + ';--c2:' + L[2] + '">' + ecu(x.lg) + '<div><b>' + _T_(L[0]) + '</b><small>' + rang + '<br>' + _T_('Finit dans la nuit du {0}', dJ(new Date(new Date(x.fin + 'T12:00:00') - 864e5).toISOString().slice(0, 10), { weekday: 'long', day: 'numeric' })) + '</small></div><span>' + nfr(x.s) + '<small>' + _T_('points') + '</small></span></div>' +
      (n ? '<ol class="rlist">' + x.l.map((p, i) => (x.lg < 2 && i === x.haut && x.l[i - 1].s >= x.min ? '<div class="lgz">' + _T_('Montent') + ' ▲</div>' : '') + (x.bas && x.lg > 0 && i === n - x.bas ? '<div class="lgz b">' + _T_('Descendent') + ' ▼</div>' : '') + '<li data-act="card" data-v="' + p.u + '" class="' + (p.u === me ? 'me' : '') + '"><span class="rk r' + i + '">' + (i + 1) + '</span>' + av(p.u, 34) + '<span class="nm">' + (nmc(p.u, p.p)) + (p.u === me ? _T_(' (toi)') : '') + (i < 3 && p.s >= x.min ? '<small>+' + x.prix[i] + ' 💎</small>' : '') + '</span><span class="pt">' + nfr(p.s) + '</span></li>').join('') + '</ol>' : '') +
      '<p class="mut tiny center">' + jourTxt(x) + '. ' + _T_('Tu joues contre 19 joueurs de ta ligue au maximum. Lundi, les {0} premiers montent (avec au moins {1} points), et le podium gagne des Éclats.', x.haut, x.min) + '</p>';
  }
  function ligueVu() { const x = d('lg'); if (x) x.bl = null; api('ligue', { vu: 1 }).catch(() => {}); dem('lg'); }

  // ----- clubs : un groupe de discussion qui joue ensemble -----
  function clubsHtml() {
    css(); charge('cl', { type: 'club' }); const x = d('cl'); if (!x) return '<p class="mut center">' + _T_(navigator.onLine ? 'Chargement…' : 'Classement indisponible pour l’instant.') + '</p>'; const m = x.moi;
    return (m ? '<div class="lgc" style="--c1:#6366f1;--c2:#1e1b4b"><div><b>🛡️ ' + esc(m.n) + '</b><small>' + _T_('Ton club · {0} points depuis le début', nfr(m.t)) + '</small></div><span>' + nfr(m.s) + '<small>' + _T_('cette semaine') + '</small></span></div>' : '<p class="mut center">' + _T_('Tu n’as pas encore de club. Ouvre un de tes groupes dans Discussions, touche son nom, puis « Jouer pour ce club ».') + '</p><button class="sbig" data-act="tab" data-v="chat">' + _T_('Voir mes groupes') + '</button>') +
      (x.l.length ? '<ol class="rlist">' + x.l.map((c, i) => '<li class="' + (m && c.id === m.id ? 'me' : '') + '"><span class="rk r' + i + '">' + (i + 1) + '</span><span class="nm">' + esc(c.n) + '<small>' + _T_('{0} membres', c.mb) + '</small></span><span class="pt">' + nfr(c.s) + _T_(' pts') + '</span>' + (adm() ? '<button class="clr" data-act="clubx" data-v="' + c.id + '" aria-label="' + _T_('Retirer') + '">✕</button>' : '') + '</li>').join('') + '</ol>' : '<p class="mut center">' + _T_('Aucun club n’a encore marqué de points cette semaine.') + '</p>') +
      '<p class="mut tiny center">' + _T_('Un club, c’est un groupe de discussion de 12 joueurs au maximum. Les points que chacun gagne en jouant s’additionnent chaque semaine.') + '</p>';
  }
  async function clubX(b) { if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = '?'; return; } b.disabled = true; const r = await api('club', { op: 'admoff', id: b.dataset.v, admin: localStorage.getItem('twk_admin') || '' }).catch(() => null); toast(r && r.ok ? 'Club retiré du classement' : (r && r.error) || _T_('Erreur, réessaie.')); charge('cl', { type: 'club' }, true); }
  // dans la fenêtre d'un groupe : inscrire le groupe, jouer pour lui, arrêter
  async function groupeClub(id, box) {
    css(); if (!box || !on() || !navigator.onLine) return; const r = await api('club', { op: 'etat', id }).catch(() => null); if (!r || !r.ok || !box.isConnected) return;
    const B = (op, t, c) => '<button class="sbig' + (c || '') + '" data-club="' + op + '">' + t + '</button>';
    box.innerHTML = '<div class="gclb"><b>' + _T_('🛡️ Club') + '</b>' + (!r.club ? '<p>' + (r.chef ? _T_('Inscris ce groupe au classement des clubs : les points de ses membres s’additionnent chaque semaine. Le nom du groupe sera visible par tous les joueurs.') : _T_('Le créateur du groupe peut l’inscrire au classement des clubs.')) + '</p>' + (r.chef ? B('joue', _T_('Inscrire ce groupe')) : '') :
      '<p>' + _T_('{0} points cette semaine · {1} depuis le début', nfr(r.s), nfr(r.t)) + '</p>' + (r.moi ? '<p>' + _T_('✅ Tu joues pour ce club.') + '</p>' + B('quitte', _T_('Ne plus jouer pour ce club'), ' tb2') : B('joue', _T_('Jouer pour ce club'))) + (r.chef ? B('ferme', _T_('Retirer du classement'), ' tb2') : '')) + '</div>';
    box.onclick = async e => { const b = e.target.closest('[data-club]'); if (!b) return; e.stopPropagation(); if (b.dataset.club === 'ferme' && !b.dataset.ok) { b.dataset.ok = '1'; b.textContent = _T_('Sûr ?'); return; } b.disabled = true; const q = await api('club', { op: b.dataset.club, id }).catch(() => null); if (!q || !q.ok) toast((q && q.error) || _T_('Erreur, réessaie.')); else if (b.dataset.club === 'joue') { chord([523, 659, 784], 70, .09); toast(_T_('🛡️ Tes points comptent maintenant pour ce club')); } delete S.cl; groupeClub(id, box); };
  }

  // ----- parrainage -----
  function parrainHtml() {
    css(); charge('pa', { type: 'parrain' }); const x = d('pa'), g = x || { moi: 300, ami: 200, faut: 150, fautj: 3, filleuls: 0 };
    return '<div class="par"><b>' + _T_('🎁 Parrainage') + '</b><p>' + _T_('Ton ami entre ton code ami en créant son compte. Quand il a joué {0} jours et gagné {1} points : +{2} 💎 pour toi, +{3} 💎 pour lui.', g.fautj, g.faut, nfr(g.moi), nfr(g.ami)) + '</p>' + (g.filleuls ? '<p><b>' + _T_('Amis parrainés : {0}', nfr(g.filleuls)) + '</b></p>' : '') + (x && x.a && !x.paye ? '<p>' + _T_('Toi aussi tu as un parrain : {0} / {1} points, {2} / {3} jours.', Math.min(x.pts, x.faut), x.faut, Math.min(x.jours, x.fautj), x.fautj) + '</p>' : '') + '</div>';
  }
  async function parrainCode(code) { code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 6) return null; const r = await api('parrain', { op: 'code', code }).catch(() => null); if (r && r.ok) { S.pa = { at: Date.now(), u: uid(), d: r }; try { localStorage.removeItem('twk_ami'); } catch (_) {} } return r; }

  // ----- fin d'une partie : le serveur compte les points (40 s d'écart, 12 parties par jour : inutile d'en envoyer plus) -----
  function partie() {
    if (!on() || !uid() || !navigator.onLine) return; let o = {}; try { o = JSON.parse(localStorage.getItem('twk_pts') || '{}'); } catch (_) {} const j = new Date().toDateString(), t = Date.now(); if (o.j !== j) o = { j, n: 0, t: 0 }; if (o.n >= 12 || t - o.t < 40e3) return; o.n++; o.t = t; try { localStorage.setItem('twk_pts', JSON.stringify(o)); } catch (_) {}
    api('pts').then(r => { if (r && r.n) for (const k of ['sz', 'lg', 'cl']) if (S[k]) S[k].at = 0; if (r && r.parrain) { toast(_T_('🎁 Parrainage réussi : +{0} Éclats !', nfr(r.parrain))); walletGet(true); } }).catch(() => {});
  }
  return { saisonHtml, saisonPrend, ligueHtml, ligueVu, clubsHtml, clubX, groupeClub, parrainHtml, parrainCode, partie, aPrendre: () => { const x = d('sz'); return x ? SAISONS.paliers.filter(p => x.ms >= p.p).length - x.mr : 0; } };
}
