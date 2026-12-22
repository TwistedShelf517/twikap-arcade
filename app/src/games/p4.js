import { t as _T_ } from '../i18n.js';
import * as P4 from './p42d.js';
// Puissance 4 : contre l'ordi (3 niveaux) ou contre un ami en ligne, au tour par tour (notif quand c'est ton tour)
export default function p4({ G, $, st, snd, chord, buzz, shake, FX, show, hide, btn, hud }) {
  const c = $('p4C'), x = c.getContext('2d'), fx = FX(), CW = 360, CH = 520, COLS = 7, ROWS = 6;
  const S = 46, BX = (CW - COLS * S) / 2, BY = 150, R = 18;
  const RED = ['#ff5a5f', '#c81e3a'], YEL = ['#ffe066', '#e0a100'];
  const ended = new Set();
  let bd, turn = 1, mode = 'menu', ai = 1, over = null, drop = null, hover = -1, duel = null, unsub = null, listUnsub = null, duels = [], line = null, busy = false, pending = null;
  const on = () => window.__socOnline && window.__socOnline();
  const myId = () => window.__myUid && window.__myUid();
  const nm = id => (window.__socName && window.__socName(id)) || _T_('Ami');
  const empty = () => Array(COLS * ROWS).fill(0);
  const at = (b, cc, r) => b[r * COLS + cc];
  const top = (b, cc) => { for (let r = ROWS - 1; r >= 0; r--) if (!at(b, cc, r)) return r; return -1; };

  function winner(b) {
    const D = [[1, 0], [0, 1], [1, 1], [1, -1]];
    for (let r = 0; r < ROWS; r++) for (let cc = 0; cc < COLS; cc++) {
      const v = at(b, cc, r); if (!v) continue;
      for (const [dx, dy] of D) {
        const L = [[cc, r]];
        for (let k = 1; k < 4; k++) { const X = cc + dx * k, Y = r + dy * k; if (X < 0 || X >= COLS || Y < 0 || Y >= ROWS || at(b, X, Y) !== v) break; L.push([X, Y]); }
        if (L.length === 4) return { v, L };
      }
    }
    return b.every(Boolean) ? { v: 0, L: [] } : null;
  }
  // ---------- IA (minimax alpha-bêta) ----------
  function score(b, me) {
    let s = 0; const op = me === 1 ? 2 : 1;
    for (let r = 0; r < ROWS; r++) if (at(b, 3, r) === me) s += 3;
    const win = (a) => { let m = 0, o = 0, e = 0; for (const v of a) { if (v === me) m++; else if (v === op) o++; else e++; } if (m === 4) return 1000; if (m === 3 && e === 1) return 6; if (m === 2 && e === 2) return 2; if (o === 3 && e === 1) return -8; return 0; };
    for (let r = 0; r < ROWS; r++) for (let cc = 0; cc < COLS - 3; cc++) s += win([0, 1, 2, 3].map(k => at(b, cc + k, r)));
    for (let cc = 0; cc < COLS; cc++) for (let r = 0; r < ROWS - 3; r++) s += win([0, 1, 2, 3].map(k => at(b, cc, r + k)));
    for (let r = 0; r < ROWS - 3; r++) for (let cc = 0; cc < COLS - 3; cc++) { s += win([0, 1, 2, 3].map(k => at(b, cc + k, r + k))); s += win([0, 1, 2, 3].map(k => at(b, cc + k, r + 3 - k))); }
    return s;
  }
  function mm(b, depth, a, be, max, me) {
    const w = winner(b), op = me === 1 ? 2 : 1;
    if (w) return w.v === me ? 100000 + depth : w.v === op ? -100000 - depth : 0;
    if (!depth) return score(b, me);
    const order = [3, 2, 4, 1, 5, 0, 6];
    let best = max ? -Infinity : Infinity;
    for (const cc of order) {
      const r = top(b, cc); if (r < 0) continue;
      b[r * COLS + cc] = max ? me : op;
      const v = mm(b, depth - 1, a, be, !max, me);
      b[r * COLS + cc] = 0;
      if (max) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); be = Math.min(be, v); }
      if (be <= a) break;
    }
    return best;
  }
  // Ordi : facile = joue souvent au hasard, moyen = voit les coups gagnants mais fait des erreurs, difficile = cherche 5 coups à l'avance
  const legal = () => [0, 1, 2, 3, 4, 5, 6].filter(cc => top(bd, cc) >= 0);
  const pick = a => a[Math.random() * a.length | 0];
  function winsAt(cc, who) { const r = top(bd, cc); if (r < 0) return false; bd[r * COLS + cc] = who; const w = winner(bd); bd[r * COLS + cc] = 0; return !!(w && w.v === who); }
  function aiMove() {
    const ok = legal(), win = ok.filter(cc => winsAt(cc, 2)), block = ok.filter(cc => winsAt(cc, 1));
    if (ai === 0) {
      if (win.length && Math.random() < .6) return win[0];
      if (block.length && Math.random() < .35) return block[0];
      const mid = ok.filter(cc => cc >= 1 && cc <= 5);
      return pick(mid.length && Math.random() < .6 ? mid : ok);
    }
    if (ai === 1) {
      if (win.length) return win[0];
      if (block.length && Math.random() < .8) return block[0];
      if (Math.random() < .35) return pick(ok);
    }
    const depth = ai === 1 ? 2 : 5;
    let best = -Infinity, bcs = [3];
    for (const cc of [3, 2, 4, 1, 5, 0, 6]) {
      const r = top(bd, cc); if (r < 0) continue;
      bd[r * COLS + cc] = 2; const v = mm(bd, depth - 1, -Infinity, Infinity, false, 2); bd[r * COLS + cc] = 0;
      if (v > best) { best = v; bcs = [cc]; } else if (v === best) bcs.push(cc);
    }
    return pick(bcs);
  }

  // ---------- partie ----------
  function startAI(level) {
    stopDuel(); ai = level; mode = 'ai'; bd = empty(); turn = 1; over = null; line = null; drop = null; hide('p4'); hud();
    snd(520, .06, 'triangle', .04, 200);
  }
  function place(cc, who, done) {
    const r = top(bd, cc); if (r < 0) return false;
    drop = { cc, r, who, y: BY - S, vy: 0, done };
    snd(300 + who * 60, .05, 'triangle', .03);
    return true;
  }
  function landed() {
    const { cc, r, who, done } = drop; bd[r * COLS + cc] = who; drop = null; buzz(12); snd(140, .06, 'square', .03);
    fx.burst(BX + cc * S + S / 2, BY + r * S + S / 2 + 10, who === 1 ? RED[0] : YEL[0], 6, 1.6);
    if (done) done();
  }
  function endCheck() {
    const w = winner(bd); if (!w) return false;
    over = w; line = w.L;
    return true;
  }
  function tapCol(cc) {
    if (drop || busy || cc < 0 || cc >= COLS || top(bd, cc) < 0) return;
    if (mode === 'ai') {
      if (over || turn !== 1) return;
      place(cc, 1, () => {
        if (endCheck()) return finishAI();
        turn = 2; setTimeout(() => { if (mode !== 'ai' || over) return; const m = aiMove(); place(m, 2, () => { if (endCheck()) return finishAI(); turn = 1; }); }, 380);
      });
    } else if (mode === 'duel' && duel) {
      const me = myId(), mine = duel.a === me ? 1 : 2;
      if (over || duel.w || duel.tn !== me) { if (!over && !duel.w) { snd(160, .08, 'sawtooth', .03); G.p4.toast = _T_('Pas ton tour !'); G.p4.toastT = 900; } return; }
      busy = true;
      place(cc, mine, async () => {
        const w = winner(bd), other = duel.a === me ? duel.b : duel.a;
        const upd = { bd: bd.join(''), tn: other, n: duel.n + 1, lc: cc, w: w ? (w.v === 0 ? 'nul' : me) : '' };
        if (w) { over = w; line = w.L; }
        pending = upd.bd;
        try { await on().playDuel(duel.id, cc); on().push('duel', other, { id: duel.id, k: w ? 'end' : 'turn', text: w ? (w.v === 0 ? _T_('Match nul !') : nm(me) + _T_(' a gagné. Revanche ?')) : '' }); }
        catch (e) { bd = duel.bd.split('').map(Number); over = null; line = null; G.p4.toast = _T_('Coup non envoyé (réseau ?)'); G.p4.toastT = 2000; }
        busy = false;
        if (w) finishDuel();
      });
    }
  }
  function finishAI() {
    const w = over;
    window.__adRound && window.__adRound(); 
    if (w.v === 1) { chord([523, 659, 784, 1047], 80, .14); buzz(60); if (ai === 2 && window.__p4Win) window.__p4Win(); st.set('p4ai' + ai, st.get('p4ai' + ai) + 1); }
    else if (w.v === 2) { snd(200, .4, 'sawtooth', .05, -120); shake(); }
    setTimeout(() => show('p4', w.v === 1 ? _T_('Tu as gagné ! 🎉') : w.v === 2 ? _T_('L’ordi a gagné') : _T_('Match nul'), (w.v === 1 && ai < 2 ? _T_('Essaie le niveau supérieur !') : '') + '<span class="mb">' + btn('ai' + ai, _T_('Rejouer')) + (w.v === 1 && ai < 2 ? btn('ai' + (ai + 1), _T_('Niveau ') + [_T_('moyen'), _T_('difficile')][ai]) : '') + btn('menu', _T_('Menu')) + '</span>'), 900);
  }
  function finishDuel() {
    const me = myId(), w = duel && duel.w;
    if (!w || ended.has(duel.id)) return; ended.add(duel.id);
    if (w === me) { chord([523, 659, 784, 1047], 80, .14); buzz(60); }
    const key = 'arc_p4done_' + duel.id;
    if (w === me && !localStorage.getItem(key)) { try { localStorage.setItem(key, '1'); } catch (e) {} window.__p4Win && window.__p4Win(); }
    const other = duel.a === me ? duel.b : duel.a;
    setTimeout(() => show('p4', w === 'nul' ? _T_('Match nul') : w === me ? 'Victoire ! 🏆' : nm(other) + _T_(' a gagné'), '<span class="mb">' + btn('dare:' + other, _T_('Revanche')) + btn('list', _T_('Mes parties')) + btn('menu', _T_('Menu')) + '</span>'), 900);
  }
  function stopDuel() { if (unsub) { try { unsub(); } catch (e) {} } unsub = null; duel = null; }
  function openDuel(id) {
    const o = on(); if (!o) { menu(); return; }
    stopDuel(); mode = 'duel'; bd = empty(); over = null; line = null; drop = null; hide('p4');
    unsub = o.watchDuel(id, d => {
      if (!d) { if (mode === 'duel') { stopDuel(); G.p4.toast = _T_('Partie introuvable'); G.p4.toastT = 1500; menu(); } return; }
      const prev = duel; duel = d;
      const nb = d.bd.split('').map(Number);
      if (pending && d.bd === pending) { pending = null; }
      else if (!drop && !busy) {
        // coup de l'adversaire : on l'anime
        const diff = nb.findIndex((v, i) => v && !bd[i]), cnt = nb.filter((v, i) => v !== bd[i]).length;
        if (prev && cnt === 1 && diff >= 0) { const cc = diff % COLS, who = nb[diff]; bd[diff] = 0; place(cc, who, () => { bd = nb; afterSync(); }); return; }
        bd = nb;
      }
      afterSync();
    });
  }
  function afterSync() {
    if (!duel) return;
    if (duel.w) { const w = winner(bd); over = w || { v: 0, L: [] }; line = w ? w.L : null; finishDuel(); }
    hud();
  }
  async function dare(fid) {
    const o = on(), me = myId(); if (!o || !me) return;
    hide('p4');
    try { const ref = await o.newDuel(me, fid); o.push('duel', fid, { id: ref.id, k: 'new' }); if (o.sendInvite) o.sendInvite(me, fid, 'p4', ref.id, _T_('🔴 Je te défie à Puissance 4 ! À toi de commencer.')).catch(() => {}); openDuel(ref.id); G.p4.toast = _T_('Défi envoyé à ') + nm(fid) + _T_(' : il commence'); G.p4.toastT = 2600; }
    catch (e) { show('p4', _T_('Défi impossible'), _T_('Vérifie ta connexion. (Si ça persiste, les règles Firebase doivent être mises à jour.)<span class="mb">') + btn('menu', _T_('Menu')) + '</span>'); }
  }
  function friendsPick() {
    const fr = (window.__socFriends && window.__socFriends()) || [];
    if (!on()) { show('p4', _T_('Connexion requise'), _T_('Connecte-toi dans Social pour défier tes amis.<span class="mb">') + btn('menu', _T_('Menu')) + '</span>'); return; }
    if (!fr.length) { show('p4', _T_('Pas encore d’amis'), _T_('Ajoute des amis dans Social, puis reviens les défier.<span class="mb">') + btn('menu', _T_('Menu')) + '</span>'); return; }
    show('p4', _T_('Défier un ami'), '<span class="mb col">' + fr.slice(0, 12).map(f => btn('dare:' + f.id, '🔴 ' + f.name)).join('') + btn('menu', _T_('◀ Retour')) + '</span>');
  }
  function listView() {
    const me = myId();
    if (!on() || !me) { friendsPick(); return; }
    const L = duels.slice(0, 10);
    const lab = d => { const o = d.a === me ? d.b : d.a; return (d.w ? (d.w === me ? '🏆 ' : d.w === 'nul' ? '🤝 ' : '❌ ') : d.tn === me ? '🔴 ' : '⏳ ') + nm(o) + ' · ' + (d.w ? (d.w === me ? _T_('gagné') : d.w === 'nul' ? 'nul' : 'perdu') : d.tn === me ? _T_('à toi') : _T_('son tour')); };
    show('p4', _T_('Mes parties'), L.length ? '<span class="mb col">' + L.map(d => btn('open:' + d.id, lab(d))).join('') + btn('menu', _T_('◀ Retour')) + '</span>' : _T_('Aucune partie en cours.<span class="mb">') + btn('friends', _T_('Défier un ami')) + btn('menu', _T_('Menu')) + '</span>');
  }
  function menu() {
    stopDuel(); mode = 'menu'; bd = bd || empty(); over = null; line = null;
    const me = myId(), mine = duels.filter(d => !d.w && d.tn === me).length;
    show('p4', _T_('Puissance 4'), _T_('Aligne 4 jetons avant l’adversaire !<span class="mb col">') + btn('ai0', _T_('🤖 Ordi facile')) + btn('ai1', _T_('🤖 Ordi moyen')) + btn('ai2', _T_('🤖 Ordi difficile')) + btn('friends', _T_('🔴 Défier un ami')) + btn('list', _T_('📋 Mes parties') + (mine ? ' (' + mine + _T_(' à toi)') : '')) + '</span>');
  }
  function watchList() {
    const o = on(), me = myId();
    if (listUnsub || !o || !me) return;
    listUnsub = o.myDuels(me, l => { duels = l; });
  }
  window.__p4Open = id => { watchList(); if (id) openDuel(id); };

  // ---------- dessin ----------
  function disc(cx, cy, who, a = 1) {
    if (P4.IM.ok) { P4.jeton(x, cx, cy, who, a); return; } // dessin d'avant : seulement si les images manquent
    const [c1, c2] = who === 1 ? RED : YEL, g = x.createRadialGradient(cx - 5, cy - 6, 2, cx, cy, R);
    g.addColorStop(0, c1); g.addColorStop(1, c2); x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, R - 5, 0, 7); x.stroke(); x.globalAlpha = 1;
  }
  const g = G.p4 = {
    score: 0, key: 'p4', app: true, title: _T_('Puissance 4'), labels: ['', ''], ctrl: 'bar', bar: [['menu', _T_('☰ Menu')], ['again', _T_('↺ Rejouer')]], cv: c, toast: '', toastT: 0,
    hudText: () => mode === 'ai' ? _T_('Ordi ') + [_T_('facile'), _T_('moyen'), _T_('difficile')][ai] : mode === 'duel' && duel ? _T_('contre ') + nm(duel.a === myId() ? duel.b : duel.a) : _T_('Duel'),
    help: _T_('Touche une colonne pour lâcher ton jeton. Le premier qui aligne 4 jetons (ligne, colonne ou diagonale) gagne. Contre un ami, la partie se joue à ton rythme : tu reçois une notif quand c’est ton tour.'),
    reset() { bd = empty(); watchList(); menu(); },
    leave() { },
    input(k) { if (k === 'menu') menu(); else if (k === 'again') { if (mode === 'ai') startAI(ai); else if (mode === 'duel' && duel) dare(duel.a === myId() ? duel.b : duel.a); else menu(); } },
    onBtn(m) {
      if (m.startsWith('ai')) startAI(+m.slice(2));
      else if (m === 'friends') friendsPick();
      else if (m === 'list') listView();
      else if (m === 'menu') menu();
      else if (m.startsWith('dare:')) dare(m.slice(5));
      else if (m.startsWith('open:')) openDuel(m.slice(5));
    },
    pd(p) { if (p.y > BY - 70 && p.y < BY + ROWS * S + 20) { const cc = Math.floor((p.x - BX) / S); hover = cc; tapCol(cc); } },
    pm(p) { hover = Math.floor((p.x - BX) / S); },
    tick(dt) {
      if (drop) { drop.vy += dt * .0035; drop.y += drop.vy * dt; const ty = BY + drop.r * S; if (drop.y >= ty) { drop.y = ty; landed(); } }
      if (g.toastT > 0) g.toastT -= dt;
    },
    draw(dt) {
      const bg = x.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, '#16213e'); bg.addColorStop(1, '#0b1020'); x.fillStyle = bg; x.fillRect(0, 0, CW, CH);
      if (!bd) bd = empty();
      const k = c.width / CW, img = P4.IM.fin(k);
      // bandeau joueurs
      const me = myId();
      let n1 = _T_('Toi'), n2 = mode === 'ai' ? _T_('Ordi') : _T_('Ami'), t1 = turn === 1, t2 = turn === 2;
      if (mode === 'duel' && duel) { const iA = duel.a === me; n1 = iA ? _T_('Toi') : nm(duel.a); n2 = iA ? nm(duel.b) : _T_('Toi'); t1 = !duel.w && duel.tn === duel.a; t2 = !duel.w && duel.tn === duel.b; }
      const pill = (X, who, name, act) => { x.fillStyle = act ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.05)'; x.beginPath(); x.roundRect ? x.roundRect(X, 22, 160, 46, 23) : x.rect(X, 22, 160, 46); x.fill(); if (act) { x.strokeStyle = who === 1 ? RED[0] : YEL[0]; x.lineWidth = 2; x.stroke(); } disc(X + 24, 45, who); x.fillStyle = '#fff'; x.font = '700 15px Rubik,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(String(name).slice(0, 12), X + 50, 45); };
      pill(14, 1, n1, t1); pill(186, 2, n2, t2);
      // statut
      let msg = '';
      if (mode === 'ai') msg = over ? '' : turn === 1 ? _T_('À toi de jouer') : _T_('L’ordi réfléchit…');
      else if (mode === 'duel' && duel) msg = duel.w ? '' : duel.tn === me ? _T_('À toi de jouer !') : _T_('En attente de ') + nm(duel.tn) + '…';
      x.fillStyle = '#cbd5e1'; x.font = '600 14px Rubik,sans-serif'; x.textAlign = 'center'; x.fillText(g.toastT > 0 ? g.toast : msg, CW / 2, 98);
      // aperçu du jeton au-dessus de la colonne
      const myColor = mode === 'duel' && duel ? (duel.a === me ? 1 : 2) : 1;
      const canPlay = !over && !drop && (mode === 'ai' ? turn === 1 : mode === 'duel' && duel && !duel.w && duel.tn === me);
      if (canPlay && hover >= 0 && hover < COLS) disc(BX + hover * S + S / 2, BY - 22, myColor, .55);
      if (img) P4.fond(x, BX, BY, S, k, R);
      // jeton qui tombe (derrière la grille)
      if (drop) disc(BX + drop.cc * S + S / 2, drop.y + S / 2, drop.who);
      // jetons posés
      for (let r = 0; r < ROWS; r++) for (let cc = 0; cc < COLS; cc++) { const v = at(bd, cc, r); if (v) disc(BX + cc * S + S / 2, BY + r * S + S / 2, v); }
      // grille bleue trouée
      if (img) P4.plateau(x, BX, BY, S); else {
      x.save(); x.beginPath(); const rx = BX - 8, ry = BY - 8, rw = COLS * S + 16, rh = ROWS * S + 16;
      if (x.roundRect) x.roundRect(rx, ry, rw, rh, 16); else x.rect(rx, ry, rw, rh);
      for (let r = 0; r < ROWS; r++) for (let cc = 0; cc < COLS; cc++) { const cx = BX + cc * S + S / 2, cy = BY + r * S + S / 2; x.moveTo(cx + R + 1, cy); x.arc(cx, cy, R + 1, 0, Math.PI * 2, true); }
      const gb = x.createLinearGradient(0, ry, 0, ry + rh); gb.addColorStop(0, '#2f6bff'); gb.addColorStop(1, '#1d3fb8'); x.fillStyle = gb; x.fill('evenodd');
      x.restore();
      x.fillStyle = '#1a3399'; x.fillRect(BX - 14, BY + ROWS * S + 8, 10, 26); x.fillRect(BX + COLS * S + 4, BY + ROWS * S + 8, 10, 26); }
      // ligne gagnante
      if (line && line.length && img) P4.gagne(x, line, BX, BY, S, at(bd, line[0][0], line[0][1]));
      else if (line && line.length) { const t = performance.now() / 200; x.strokeStyle = 'rgba(255,255,255,' + (.6 + .4 * Math.sin(t)) + ')'; x.lineWidth = 4; for (const [cc, r] of line) { x.beginPath(); x.arc(BX + cc * S + S / 2, BY + r * S + S / 2, R + 2, 0, 7); x.stroke(); } }
      fx.draw(x, dt);
    }
  };
}
