import { gem, slate } from './art2d.js';
// Block Blast : place les pièces sur la grille 8x8, complète lignes et colonnes
export default function bblast({ G, $, st, snd, chord, buzz, shake, FX, show, hide, btn, hud }) {
  const SVK = 'arc_sv_bblast', svGet = () => { try { return JSON.parse(localStorage.getItem(SVK) || 'null'); } catch (e) { return null; } }, svSet = v => { try { v ? localStorage.setItem(SVK, JSON.stringify(v)) : localStorage.removeItem(SVK); } catch (e) {} };
  const c = $('bbC'), x = c.getContext('2d'), fx = FX(), CW = 360, CH = 580, N = 8, CS = 40, GX = 20, GY = 64;
  const COLS = ['#f43f5e', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899'];
  const SH = [
    [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]],
    [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
    [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
    [[0, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 2]], [[1, 0], [1, 1], [1, 2], [0, 2]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]],
    [[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], [[0, 0], [1, 1]], [[1, 0], [0, 1]]
  ];
  let bd, tray, drag, over, combo, ghost, clearAnim, best0;
  const fits = (sh, gx, gy) => sh.every(([a, b]) => { const X = gx + a, Y = gy + b; return X >= 0 && Y >= 0 && X < N && Y < N && bd[Y][X] < 0; });
  const anyFit = sh => { for (let y = 0; y < N; y++) for (let xx = 0; xx < N; xx++) if (fits(sh, xx, y)) return true; return false; };
  const dims = sh => [Math.max(...sh.map(p => p[0])) + 1, Math.max(...sh.map(p => p[1])) + 1];
  function newTray() {
    tray = [];
    for (let i = 0; i < 3; i++) {
      let sh; for (let t = 0; t < 20; t++) { sh = SH[Math.random() * SH.length | 0]; if (anyFit(sh) || t > 15) break; }
      tray.push({ sh, col: COLS[Math.random() * COLS.length | 0] });
    }
  }
  const slotX = i => 20 + i * 110 + 55, SLOTY = 500, MINI = 20;
  function checkOver() {
    if (tray.every(p => !p) ) return;
    if (!tray.some(p => p && anyFit(p.sh))) {
      over = true; svSet(null); hud(); buzz(120); snd(160, .4, 'sawtooth', .05, -100);
      show('bblast', 'Plus de place !', 'Score : ' + G.bblast.score + '<span class="mb">' + btn('retry', 'Rejouer') + '</span>');
    }
  }
  function lines(gx, gy, sh) {
    const tmp = bd.map(r => r.slice()); sh.forEach(([a, b]) => tmp[gy + b][gx + a] = 0);
    const rows = [], cols = [];
    for (let i = 0; i < N; i++) { if (tmp[i].every(v => v >= 0)) rows.push(i); if (tmp.every(r => r[i] >= 0)) cols.push(i); }
    return { rows, cols };
  }
  function place(p, gx, gy) {
    p.sh.forEach(([a, b]) => bd[gy + b][gx + a] = COLS.indexOf(p.col));
    const { rows, cols } = lines(gx, gy, p.sh);
    let pts = p.sh.length; const n = rows.length + cols.length;
    snd(420, .05, 'triangle', .05);
    if (n) {
      combo++;
      pts += n * 10 * n * Math.max(1, combo);
      const cells = new Set();
      rows.forEach(r => { for (let i = 0; i < N; i++) cells.add(r * N + i); });
      cols.forEach(cc => { for (let i = 0; i < N; i++) cells.add(i * N + cc); });
      cells.forEach(k => { const yy = k / N | 0, xx = k % N, col = COLS[bd[yy][xx]] || '#fff'; fx.burst(GX + xx * CS + CS / 2, GY + yy * CS + CS / 2, col, 5, 3); bd[yy][xx] = -1; });
      clearAnim = { rows, cols, t: 1 };
      chord(n > 1 ? [523, 659, 784, 1047] : [523, 784], 55, .1); buzz(30 + n * 15); if (n > 1) shake(n > 2);
      fx.text(CW / 2, GY + 150, n > 1 ? (n + ' lignes ! +' + pts) : ('+' + pts), '#ffe066', n > 1 ? 26 : 20);
      if (combo > 1) fx.text(CW / 2, GY + 185, 'Combo x' + combo, '#7dd3fc', 18);
    } else combo = 0;
    G.bblast.score += pts; hud();
    if (tray.every(q => !q)) newTray();
    checkOver();
    if (!over) svSet({ bd, tray, s: G.bblast.score, combo });
  }
  const g = G.bblast = {
    score: 0, key: 'bblast', app: true, title: 'Block Blast', labels: ['', ''], ctrl: 'bar', bar: [['new', 'Nouvelle partie']], cv: c,
    hudText: () => G.bblast.score + ' pts · record ' + Math.max(st.get('bblast'), G.bblast.score),
    help: 'Fais glisser les pièces sur la grille. Remplis une ligne ou une colonne entière pour la faire exploser. Enchaîne les lignes pour des combos ! La partie s’arrête quand plus aucune pièce ne rentre.',
    reset() { bd = Array.from({ length: N }, () => Array(N).fill(-1)); combo = 0; over = false; drag = null; ghost = null; clearAnim = null; g.score = 0; const sv = svGet(); if (sv && sv.bd) { bd = sv.bd; tray = sv.tray; g.score = sv.s; combo = sv.combo || 0; } else newTray(); hide('bblast'); hud(); },
    input(k) { if (k === 'new') { svSet(null); g.reset(); snd(440, .06); } },
    onBtn(m) { if (m === 'retry') { svSet(null); g.reset(); snd(520, .08); } },
    pd(p) {
      if (over) return;
      for (let i = 0; i < 3; i++) {
        const t = tray[i]; if (!t) continue;
        if (Math.abs(p.x - slotX(i)) < 55 && p.y > SLOTY - 70 && p.y < SLOTY + 75) { drag = { i, x: p.x, y: p.y }; snd(600, .03, 'triangle', .03); return; }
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
      if (clearAnim) { clearAnim.t -= dt / 300; if (clearAnim.t <= 0) clearAnim = null; }
      ghost = null;
      if (drag && tray[drag.i]) {
        const sh = tray[drag.i].sh, [w, h] = dims(sh);
        const px = drag.x - w * CS / 2, py = drag.y - 90 - h * CS / 2;
        const gx = Math.round((px - GX) / CS), gy = Math.round((py - GY) / CS);
        if (fits(sh, gx, gy)) ghost = { gx, gy, ...lines(gx, gy, sh) };
      }
    },
    draw(dt) {
      x.clearRect(0, 0, CW, CH);
      // grille
      x.save(); rr(GX - 8, GY - 8, N * CS + 16, N * CS + 16, 16); x.clip(); slate(x, GX - 8, GY - 8, N * CS + 16, N * CS + 16, { tint: '#24205a' }); x.restore();
      x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 2; rr(GX - 8, GY - 8, N * CS + 16, N * CS + 16, 16); x.stroke();
      for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) {
        const v = bd[yy][xx], X = GX + xx * CS, Y = GY + yy * CS;
        const hl = ghost && (ghost.rows.includes(yy) || ghost.cols.includes(xx));
        if (v >= 0) cell(X, Y, CS, hl ? '#fff7cc' : COLS[v]);
        else { x.fillStyle = hl ? 'rgba(255,224,102,.25)' : 'rgba(10,8,40,.45)'; rr(X + 2, Y + 2, CS - 4, CS - 4, 6); x.fill(); x.strokeStyle = 'rgba(255,255,255,.05)'; x.lineWidth = 1; x.stroke(); }
      }
      if (ghost && drag) { const t = tray[drag.i]; x.globalAlpha = .45; t.sh.forEach(([a, b]) => cell(GX + (ghost.gx + a) * CS, GY + (ghost.gy + b) * CS, CS, t.col)); x.globalAlpha = 1; }
      if (clearAnim) {
        x.globalAlpha = clearAnim.t; x.fillStyle = '#fff';
        clearAnim.rows.forEach(r => { rr(GX, GY + r * CS, N * CS, CS, 8); x.fill(); });
        clearAnim.cols.forEach(cc => { rr(GX + cc * CS, GY, CS, N * CS, 8); x.fill(); });
        x.globalAlpha = 1;
      }
      // score
      x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '800 30px Rubik,sans-serif'; x.fillText(g.score, CW / 2, 34);
      // plateau des pièces
      x.fillStyle = 'rgba(255,255,255,.05)'; rr(10, SLOTY - 70, CW - 20, 145, 18); x.fill();
      for (let i = 0; i < 3; i++) {
        const t = tray[i]; if (!t || (drag && drag.i === i)) continue;
        const [w, h] = dims(t.sh), ok = anyFit(t.sh);
        x.globalAlpha = ok ? 1 : .3;
        t.sh.forEach(([a, b]) => cell(slotX(i) - w * MINI / 2 + a * MINI, SLOTY - h * MINI / 2 + b * MINI, MINI, t.col));
        x.globalAlpha = 1;
      }
      if (drag && tray[drag.i]) {
        const t = tray[drag.i], [w, h] = dims(t.sh);
        t.sh.forEach(([a, b]) => cell(drag.x - w * CS / 2 + a * CS, drag.y - 90 - h * CS / 2 + b * CS, CS, t.col));
      }
      fx.draw(x, dt);
    }
  };
  function rr(X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
  function cell(X, Y, s, col) {
    if (col[0] === '#' && col.length === 7) { gem(x, X, Y, s, col, { r: .2 }); return; }
    const p = Math.max(1.5, s * .05);
    x.fillStyle = col; rr(X + p, Y + p, s - 2 * p, s - 2 * p, s * .18); x.fill();
    x.fillStyle = 'rgba(255,255,255,.28)'; rr(X + p * 2, Y + p * 2, s - 4 * p, (s - 4 * p) * .38, s * .12); x.fill();
    x.fillStyle = 'rgba(0,0,0,.18)'; rr(X + p, Y + s * .72, s - 2 * p, s * .28 - p, s * .12); x.fill();
  }
}
