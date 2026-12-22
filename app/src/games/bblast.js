import { t as _T_ } from '../i18n.js';
import { hex } from './art2d.js';
// Block Blast : place les pièces sur la grille 8x8, complète lignes et colonnes
// Style « bonbons dans l'espace » : fond violet étoilé, blocs brillants, gros score, explosions en vague
export default function bblast({ G, $, st, snd, chord, buzz, shake, FX, show, hide, btn, hud }) {
  const SVK = 'arc_sv_bblast', svGet = () => { try { return JSON.parse(localStorage.getItem(SVK) || 'null'); } catch (e) { return null; } }, svSet = v => { try { v ? localStorage.setItem(SVK, JSON.stringify(v)) : localStorage.removeItem(SVK); } catch (e) {} };
  const c = $('bbC'), x = c.getContext('2d'), fx = FX(), CW = 360, CH = 580, N = 8, CS = 40, GX = 20, GY = 104;
  // Même ordre que l'ancienne palette (les parties sauvegardées gardent leurs couleurs)
  const COLS = ['#ef5560', '#f59e42', '#f8d35a', '#6ad27a', '#66dbfb', '#4f7bff', '#9b5de5', '#ee5ad5'];
  const SH = [
    [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]],
    [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
    [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
    [[0, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 2]], [[1, 0], [1, 1], [1, 2], [0, 2]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]],
    [[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], [[0, 0], [1, 1]], [[1, 0], [0, 1]]
  ];
  let bd, tray, drag, over, combo, ghost, pops, bursts, shown, T = 0, trayIn = 0;
  const fits = (sh, gx, gy) => sh.every(([a, b]) => { const X = gx + a, Y = gy + b; return X >= 0 && Y >= 0 && X < N && Y < N && bd[Y][X] < 0; });
  const anyFit = sh => { for (let y = 0; y < N; y++) for (let xx = 0; xx < N; xx++) if (fits(sh, xx, y)) return true; return false; };
  const dims = sh => [Math.max(...sh.map(p => p[0])) + 1, Math.max(...sh.map(p => p[1])) + 1];
  const fmt = n => Math.round(n).toLocaleString((window.__loc||'fr-FR'));
  function newTray() {
    tray = [];
    for (let i = 0; i < 3; i++) {
      let sh; for (let t = 0; t < 20; t++) { sh = SH[Math.random() * SH.length | 0]; if (anyFit(sh) || t > 15) break; }
      tray.push({ sh, col: COLS[Math.random() * COLS.length | 0] });
    }
    trayIn = 1;
  }
  const slotX = i => 20 + i * 110 + 55, SLOTY = 508, MINI = 22;
  function checkOver() {
    if (tray.every(p => !p)) return;
    if (!tray.some(p => p && anyFit(p.sh))) {
      over = true; svSet(null); hud(); window.__adRound && window.__adRound(); buzz(120); snd(160, .4, 'sawtooth', .05, -100);
      show('bblast', _T_('Plus de place !'), _T_('Score : ') + fmt(G.bblast.score) + '<span class="mb">' + btn('retry', _T_('Rejouer')) + '</span>');
    }
  }
  function lines(gx, gy, sh) {
    const tmp = bd.map(r => r.slice()); sh.forEach(([a, b]) => tmp[gy + b][gx + a] = 0);
    const rows = [], cols = [];
    for (let i = 0; i < N; i++) { if (tmp[i].every(v => v >= 0)) rows.push(i); if (tmp.every(r => r[i] >= 0)) cols.push(i); }
    return { rows, cols };
  }
  const WOW = ['', '', _T_('Super !'), _T_('Génial !'), _T_('Incroyable !'), _T_('Légendaire !')];
  function place(p, gx, gy) {
    const ci = COLS.indexOf(p.col);
    p.sh.forEach(([a, b]) => { bd[gy + b][gx + a] = ci; pops[(gy + b) * N + gx + a] = 1; });
    const { rows, cols } = lines(gx, gy, p.sh);
    let pts = p.sh.length; const n = rows.length + cols.length;
    snd(380 + Math.random() * 60, .05, 'triangle', .06); buzz(8);
    if (n) {
      combo++;
      pts += n * 10 * n * Math.max(1, combo);
      // explosion en vague, depuis la pièce posée
      const [w, h] = dims(p.sh), ox = gx + w / 2, oy = gy + h / 2, cells = new Set();
      rows.forEach(r => { for (let i = 0; i < N; i++) cells.add(r * N + i); });
      cols.forEach(cc => { for (let i = 0; i < N; i++) cells.add(i * N + cc); });
      cells.forEach(k => {
        const yy = k / N | 0, xx = k % N, col = COLS[bd[yy][xx]] || '#fff', d = Math.hypot(xx + .5 - ox, yy + .5 - oy);
        bursts.push({ xx, yy, col, t: -d * .07 });
        bd[yy][xx] = -1; delete pops[k];
      });
      const empty = bd.every(r => r.every(v => v < 0));
      if (empty) pts += 200;
      const notes = [523, 659, 784, 988, 1175, 1319];
      chord(notes.slice(0, Math.min(6, 1 + n + Math.min(combo, 3))), 55, .1); buzz(25 + n * 15); if (n > 1) shake(n > 2);
      if (n > 1) fx.text(CW / 2, GY + 140, WOW[Math.min(5, n)], '#ffe066', 30);
      fx.text(Math.max(40, Math.min(CW - 40, GX + ox * CS)), GY + oy * CS, '+' + fmt(pts), '#ffffff', n > 1 ? 24 : 20);
      if (combo > 1) fx.text(CW / 2, GY + (n > 1 ? 210 : 192), 'Combo x' + combo, '#7dd3fc', 18);
      if (empty) fx.text(CW / 2, GY + 250, _T_('Grille nette ! +200'), '#a7f3d0', 20);
    } else combo = 0;
    G.bblast.score += pts; hud();
    if (tray.every(q => !q)) newTray();
    checkOver();
    if (!over) svSet({ bd, tray, s: G.bblast.score, combo });
  }
  const g = G.bblast = {
    score: 0, key: 'bblast', app: true, title: _T_('Block Blast'), labels: ['', ''], ctrl: 'bar', bar: [['new', _T_('Nouvelle partie')]], cv: c,
    hudText: () => fmt(G.bblast.score) + ' pts · record ' + fmt(Math.max(st.get('bblast'), G.bblast.score)),
    help: _T_('Fais glisser les pièces sur la grille. Remplis une ligne ou une colonne entière pour la faire exploser. Enchaîne les lignes pour des combos, et vide toute la grille pour un bonus ! La partie s’arrête quand plus aucune pièce ne rentre.'),
    reset() { bd = Array.from({ length: N }, () => Array(N).fill(-1)); combo = 0; over = false; drag = null; ghost = null; pops = {}; bursts = []; g.score = 0; const sv = svGet(); if (sv && sv.bd) { bd = sv.bd; tray = sv.tray; g.score = sv.s; combo = sv.combo || 0; trayIn = 1; } else newTray(); shown = g.score; hide('bblast'); hud(); },
    input(k) { if (k === 'new') { svSet(null); g.reset(); snd(440, .06); } },
    onBtn(m) { if (m === 'retry') { svSet(null); g.reset(); snd(520, .08); } },
    pd(p) {
      if (over) return;
      for (let i = 0; i < 3; i++) {
        const t = tray[i]; if (!t) continue;
        if (Math.abs(p.x - slotX(i)) < 55 && p.y > SLOTY - 75 && p.y < SLOTY + 75) { drag = { i, x: p.x, y: p.y, s: 0 }; snd(600, .03, 'triangle', .03); buzz(5); return; }
      }
    },
    pm(p) { if (!drag) return; drag.x = p.x; drag.y = p.y; },
    pu() {
      if (!drag) return; const t = tray[drag.i];
      if (ghost && t) { tray[drag.i] = null; place(t, ghost.gx, ghost.gy); }
      else snd(200, .05, 'triangle', .03);
      drag = null; ghost = null;
    },
    tick(dt) {
      T += dt; trayIn = Math.max(0, trayIn - dt / 260);
      for (const k in pops) { pops[k] -= dt / 170; if (pops[k] <= 0) delete pops[k]; }
      for (const b of bursts) {
        const was = b.t; b.t += dt / 330;
        if (was < 0 && b.t >= 0) fx.burst(GX + b.xx * CS + CS / 2, GY + b.yy * CS + CS / 2, b.col, 6, 3.2);
      }
      bursts = bursts.filter(b => b.t < 1);
      shown += (g.score - shown) * Math.min(1, dt / 120); if (Math.abs(g.score - shown) < .5) shown = g.score;
      ghost = null;
      if (drag && tray[drag.i]) {
        drag.s = Math.min(1, drag.s + dt / 90);
        const sh = tray[drag.i].sh, [w, h] = dims(sh);
        const px = drag.x - w * CS / 2, py = drag.y - 90 - h * CS / 2;
        const gx = Math.round((px - GX) / CS), gy = Math.round((py - GY) / CS);
        if (fits(sh, gx, gy)) ghost = { gx, gy, ...lines(gx, gy, sh) };
      }
    },
    draw(dt) {
      background();
      // en-tête : record + score
      const best = Math.max(st.get('bblast') || 0, g.score);
      x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      x.font = '800 16px Rubik,sans-serif'; x.fillStyle = '#f8d35a'; x.fillText('🏆 ' + _T_('RECORD') + ' ' + fmt(best), CW / 2, 30);
      x.font = '800 44px Rubik,sans-serif'; x.fillStyle = 'rgba(0,0,0,.25)'; x.fillText(fmt(shown), CW / 2, 80); x.fillStyle = '#fff'; x.fillText(fmt(shown), CW / 2, 77);
      // plateau
      const P = 10, BW = N * CS + 2 * P;
      x.fillStyle = 'rgba(0,0,0,.28)'; rr(GX - P, GY - P + 5, BW, BW, 18); x.fill();
      x.fillStyle = '#0f1430'; rr(GX - P, GY - P, BW, BW, 18); x.fill();
      x.strokeStyle = 'rgba(160,170,255,.14)'; x.lineWidth = 1.5; rr(GX - P + .75, GY - P + .75, BW - 1.5, BW - 1.5, 17.5); x.stroke();
      const gcol = ghost && drag && tray[drag.i] ? tray[drag.i].col : null, pulse = .55 + .45 * Math.sin(T / 110);
      for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) {
        const v = bd[yy][xx], X = GX + xx * CS, Y = GY + yy * CS;
        const hl = gcol && (ghost.rows.includes(yy) || ghost.cols.includes(xx));
        if (v >= 0) {
          const pp = pops[yy * N + xx] || 0, sc = 1 + .16 * Math.sin(Math.min(1, pp) * Math.PI);
          candy(X + CS / 2, Y + CS / 2, CS * sc, hl ? gcol : COLS[v]);
          if (hl) { x.globalAlpha = .35 * pulse; x.fillStyle = '#fff'; rr(X + 3, Y + 3, CS - 6, CS - 6, 7); x.fill(); x.globalAlpha = 1; }
        } else {
          x.fillStyle = '#1a2042'; rr(X + 2.5, Y + 2.5, CS - 5, CS - 5, 8); x.fill();
          x.fillStyle = 'rgba(0,0,0,.22)'; rr(X + 2.5, Y + 2.5, CS - 5, 6, [8, 8, 2, 2]); x.fill();
          if (hl) { x.globalAlpha = .28 * pulse; x.fillStyle = gcol; rr(X + 2.5, Y + 2.5, CS - 5, CS - 5, 8); x.fill(); x.globalAlpha = 1; }
        }
      }
      // aperçu de la pose
      if (gcol) tray[drag.i].sh.forEach(([a, b]) => {
        const X = GX + (ghost.gx + a) * CS, Y = GY + (ghost.gy + b) * CS;
        x.globalAlpha = .6; candy(X + CS / 2, Y + CS / 2, CS, gcol); x.globalAlpha = .38; x.fillStyle = '#0b1030'; rr(X + 3, Y + 3, CS - 6, CS - 6, 7); x.fill(); x.globalAlpha = 1;
      });
      // blocs qui explosent
      for (const b of bursts) {
        const X = GX + b.xx * CS + CS / 2, Y = GY + b.yy * CS + CS / 2;
        if (b.t < 0) { candy(X, Y, CS, b.col); continue; }
        const k = b.t, s = CS * (1 + .25 * Math.sin(Math.min(1, k * 2.2) * Math.PI) - k * .9);
        x.globalAlpha = Math.max(0, 1 - k); if (s > 2) candy(X, Y, s, b.col);
        x.globalAlpha = Math.max(0, .9 - k * 1.6); x.fillStyle = '#fff'; rr(X - s / 2, Y - s / 2, s, s, 8); x.fill();
        x.globalAlpha = 1;
      }
      // pièces à poser
      for (let i = 0; i < 3; i++) {
        const t = tray[i]; if (!t || (drag && drag.i === i)) continue;
        const [w, h] = dims(t.sh), ok = anyFit(t.sh), e = 1 - trayIn, dy = (1 - easeOut(e)) * 60 * (1 + i * .3);
        x.globalAlpha = (ok ? 1 : .75) * Math.min(1, e * 1.6);
        if (ok) { x.shadowColor = t.col; x.shadowBlur = 14; }
        t.sh.forEach(([a, b]) => candy(slotX(i) - w * MINI / 2 + a * MINI + MINI / 2, SLOTY - h * MINI / 2 + b * MINI + MINI / 2 + dy, MINI, ok ? t.col : '#5b5873'));
        x.shadowBlur = 0; x.shadowColor = 'transparent'; x.globalAlpha = 1;
      }
      if (drag && tray[drag.i]) {
        const t = tray[drag.i], [w, h] = dims(t.sh), s = MINI + (CS - MINI) * easeOut(drag.s);
        const cx = drag.x, cy = drag.y - 90 * easeOut(drag.s);
        x.fillStyle = 'rgba(0,0,0,.22)'; t.sh.forEach(([a, b]) => { rr(cx - w * s / 2 + a * s + 4, cy - h * s / 2 + b * s + 8, s - 4, s - 4, 8); x.fill(); });
        t.sh.forEach(([a, b]) => candy(cx - w * s / 2 + a * s + s / 2, cy - h * s / 2 + b * s + s / 2, s, t.col));
      }
      fx.draw(x, dt);
    }
  };
  const easeOut = k => 1 - Math.pow(1 - k, 3);
  function rr(X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
  // Bloc bonbon (pré-dessiné une fois par couleur et par taille, à la résolution réelle de l'écran)
  const cache = new Map();
  const dpr = () => { try { const t = x.getTransform(); return Math.max(1, Math.min(4, Math.hypot(t.a, t.b))); } catch (e) { return 2; } };
  function candyImg(col, s) {
    const k = dpr(), S = Math.max(8, Math.round(s)), id = col + S + '@' + k;
    let im = cache.get(id); if (im) return im;
    im = document.createElement('canvas'); im.width = Math.ceil(S * k); im.height = Math.ceil(S * k);
    const q = im.getContext('2d'); q.scale(k, k);
    const p = S * .07, w = S - 2 * p, r = S * .17;
    const gr = q.createLinearGradient(0, p, 0, p + w); gr.addColorStop(0, hex(col, .12)); gr.addColorStop(1, hex(col, -.12));
    q.fillStyle = gr; q.beginPath(); q.roundRect(p, p, w, w, r); q.fill();
    q.fillStyle = 'rgba(0,0,0,.16)'; q.beginPath(); q.roundRect(p, p + w * .74, w, w * .26, [0, 0, r, r]); q.fill();
    q.strokeStyle = hex(col, .42); q.lineWidth = Math.max(1, S * .045); q.beginPath(); q.roundRect(p + q.lineWidth / 2, p + q.lineWidth / 2, w - q.lineWidth, w - q.lineWidth, r * .9); q.stroke();
    q.fillStyle = 'rgba(255,255,255,.38)'; q.beginPath(); q.roundRect(p + w * .15, p + w * .1, w * .7, w * .15, w * .07); q.fill();
    if (cache.size > 300) cache.clear();
    cache.set(id, im); return im;
  }
  function candy(cx, cy, s, col) { x.drawImage(candyImg(col, s), cx - s / 2, cy - s / 2, s, s); }
  // Fond : dégradé violet, étoiles, planète à anneau, petite lune bleue
  let bgIm = null, bgK = 0, stars = null;
  function background() {
    const k = dpr();
    if (!bgIm || bgK !== k) {
      bgK = k; bgIm = document.createElement('canvas'); bgIm.width = Math.ceil(CW * k); bgIm.height = Math.ceil(CH * k);
      const q = bgIm.getContext('2d'); q.scale(k, k);
      let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const gr = q.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, '#26206b'); gr.addColorStop(.55, '#3d2a8c'); gr.addColorStop(1, '#5a3399');
      q.fillStyle = gr; q.fillRect(0, 0, CW, CH);
      for (const [cx, cy, r, c] of [[300, 120, 200, 'rgba(255,79,216,.13)'], [40, 470, 220, 'rgba(0,229,255,.10)']]) { const g2 = q.createRadialGradient(cx, cy, 0, cx, cy, r); g2.addColorStop(0, c); g2.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g2; q.fillRect(0, 0, CW, CH); }
      for (let i = 0; i < 90; i++) { const a = R(); q.fillStyle = `rgba(255,255,255,${.15 + a * .5})`; q.beginPath(); q.arc(R() * CW, R() * CH, .4 + a * .9, 0, 7); q.fill(); }
      // planète à anneau (coin haut gauche, à moitié hors champ)
      const px = 18, py = 40, pr = 34;
      q.save(); q.translate(px, py); q.rotate(-.35);
      q.strokeStyle = 'rgba(255,190,140,.55)'; q.lineWidth = 5; q.beginPath(); q.ellipse(0, 0, pr * 1.75, pr * .42, 0, Math.PI, 2 * Math.PI); q.stroke();
      const pg = q.createRadialGradient(-pr * .35, -pr * .35, pr * .1, 0, 0, pr); pg.addColorStop(0, '#ffb07a'); pg.addColorStop(.6, '#f0726a'); pg.addColorStop(1, '#a8406a');
      q.fillStyle = pg; q.beginPath(); q.arc(0, 0, pr, 0, 7); q.fill();
      q.strokeStyle = 'rgba(255,190,140,.7)'; q.beginPath(); q.ellipse(0, 0, pr * 1.75, pr * .42, 0, 0, Math.PI); q.stroke();
      q.restore();
      // petite lune bleue (bas droite)
      const mx = 336, my = 560, mr = 26, mg = q.createRadialGradient(mx - 8, my - 8, 2, mx, my, mr); mg.addColorStop(0, '#9fe8ff'); mg.addColorStop(1, '#3b6fd8');
      q.fillStyle = 'rgba(120,200,255,.18)'; q.beginPath(); q.arc(mx, my, mr * 1.6, 0, 7); q.fill();
      q.fillStyle = mg; q.beginPath(); q.arc(mx, my, mr, 0, 7); q.fill();
      stars = []; for (let i = 0; i < 60 && stars.length < 14; i++) { const sx = R() * CW, sy = R() * CH; if ((sy < 96 && sx > 70 && sx < 290) || (sy > GY - 14 && sy < GY + N * CS + 14 && sx > GX - 14 && sx < GX + N * CS + 14)) continue; stars.push([sx, sy, 1 + R() * 1.6, R() * 6]); }
    }
    x.drawImage(bgIm, 0, 0, CW, CH);
    // étoiles scintillantes
    for (const [sx, sy, s, ph] of stars) {
      const a = .35 + .65 * Math.max(0, Math.sin(T / 600 + ph)); x.globalAlpha = a; x.fillStyle = '#fff';
      x.fillRect(sx - s * 2.2, sy - .5, s * 4.4, 1); x.fillRect(sx - .5, sy - s * 2.2, 1, s * 4.4);
      x.beginPath(); x.arc(sx, sy, s * .7, 0, 7); x.fill();
    }
    x.globalAlpha = 1;
  }
}
