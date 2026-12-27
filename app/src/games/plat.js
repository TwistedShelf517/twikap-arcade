import { t as _T_ } from '../i18n.js';
import { hex } from './art2d.js';
import { decor } from './decor.js';
import { NOEL, flocons, traineau2d } from './noel.js';
// ciels de Noël : matin de neige, pays du pain d'épices, soir d'aurore, nuit étoilée
const CIELN = { Plaine: ['#86c5f4', '#eaf6ff'], 'Désert': ['#ff9fbd', '#fff0e2'], Banquise: ['#0f2f6b', '#5fb3cf'], 'Château': ['#0a1440', '#33408f'] };
import { IM, monde, nuages, coeurs, lune } from './plat2d.js';
// Aventure : plateformer original. Kap traverse les mondes pour retrouver la princesse Lumi.
export default function plat({ G, $, st, snd, chord, buzz, shake, FX, show, hide, btn, hud, rng, levelMap }) {
  const c = $('platC'), x = c.getContext('2d'), fx = FX(), T = 24, ROWS = 12;
  let CW = 384, CH = 460, OY = CH - ROWS * T - 104, land = false;
  // Taille du canvas gérée ici (portrait / plein écran paysage) + touches tactiles transparentes
  const host = $('v-plat'), wrap = document.createElement('div'); wrap.className = 'pwrap'; host.insertBefore(wrap, c); wrap.appendChild(c);
  wrap.insertAdjacentHTML('beforeend', _T_('<div class="tc"><button class="tcb tl" data-t="left" aria-label="Gauche">◀</button><button class="tcb tr" data-t="right" aria-label="Droite">▶</button><button class="tcb tj" data-t="jump" aria-label="Sauter">⤒</button><button class="tcx" data-t="rot" aria-label="Plein écran">⤢</button></div>'));
  function fit() {
    if (land) { const r = wrap.getBoundingClientRect(), rotd = host.classList.contains('rot'), w = rotd ? r.height : r.width, h = rotd ? r.width : r.height; CH = 360; CW = Math.max(480, Math.min(820, Math.round(360 * (w / Math.max(1, h))))); }
    else { CW = 384; CH = window.__hautJeu ? window.__hautJeu(384, 460, 640) : 460; } // écran haut : plus de ciel, pas de vide sous le jeu
    OY = CH - ROWS * T - (land ? 0 : 104); c._lw = CW; c._lh = CH; wrap.style.setProperty('--pa', CW + '/' + CH);
    const rr = c.getBoundingClientRect(), k = Math.min(4, Math.max(1, (window.devicePixelRatio || 1) * (rr.width || CW) / CW));
    c.width = Math.round(CW * k); c.height = Math.round(CH * k); x.setTransform(k, 0, 0, k, 0, 0);
  }
  function setLand(on) {
    land = on; if (window.__gameMode) window.__gameMode(on, true); host.classList.toggle('land', on);
    host.classList.toggle('rot', on && window.innerHeight > window.innerWidth);
    wrap.querySelector('.tcx').textContent = on ? '✕' : '⤢';
    if (window.__paint) window.__paint();
    requestAnimationFrame(fit);
  }
  try { new ResizeObserver(() => { if (land) host.classList.toggle('rot', window.innerHeight > window.innerWidth); fit(); }).observe(wrap); } catch (e) { window.addEventListener('resize', fit); }
  wrap.querySelectorAll('.tcb,.tcx').forEach(b => {
    const t = b.dataset.t;
    const down = e => { e.preventDefault(); e.stopPropagation(); if (t === 'rot') { setLand(!land); return; } try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('on'); G.plat.input(t + '+'); };
    const up = e => { e.stopPropagation(); if (t === 'rot') return; b.classList.remove('on'); G.plat.input(t + '-'); };
    b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
  const THEMES = [
    { n: 'Plaine', sky: ['#7dd3fc', '#e0f2fe'], g: '#65a30d', d: '#854d0e', b: '#b45309', hill: '#86efac' },
    { n: 'Désert', sky: ['#fdba74', '#fef3c7'], g: '#eab308', d: '#a16207', b: '#c2410c', hill: '#fcd34d' },
    { n: 'Banquise', sky: ['#bae6fd', '#f8fafc'], g: '#e0f2fe', d: '#7dd3fc', b: '#38bdf8', hill: '#ffffff' },
    { n: 'Château', sky: ['#1e1b4b', '#4c1d95'], g: '#6b7280', d: '#374151', b: '#7f1d1d', hill: '#312e81' }
  ];
  let lvl = st.get('platlvl') || 1, midCheck = null, map, coins, foes, cols, p, cam, keys, lives, state, check, time, theme, endX, flagY, princess, jumpBuf = 0, coyote = 0, inv = 0, runCoins = 0, fant = null;
  const solid = (cx, cy) => { if (cx < 0) return true; if (cx >= cols || cy < 0) return false; if (cy >= ROWS) return false; const v = map[cy][cx]; return v === 1 || v === 2 || v >= 4; };
  const tileAt = (cx, cy) => (cx < 0 || cx >= cols || cy < 0 || cy >= ROWS) ? 0 : map[cy][cx];

  // ---------- tuiles détaillées (pré-dessinées une fois par décor) ----------
  const TT = new Map();
  function tileImg(kind) {
    const k = Math.max(1, Math.min(4, x.getTransform().a || 1)), th = theme, key = kind + th.n + k;
    let c = TT.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = Math.ceil(T * k); const g = c.getContext('2d'); g.scale(k, k);
    let sd = kind.length * 977 + th.n.length * 131; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const dirt = () => { const gr = g.createLinearGradient(0, 0, 0, T); gr.addColorStop(0, hex(th.d, .08)); gr.addColorStop(1, hex(th.d, -.18)); g.fillStyle = gr; g.fillRect(0, 0, T, T);
      for (let i = 0; i < 40; i++) { g.fillStyle = R() < .5 ? 'rgba(0,0,0,.14)' : 'rgba(255,240,220,.1)'; g.fillRect(R() * T, R() * T, 1 + R() * 2, 1 + R() * 1.5); }
      for (let i = 0; i < 3; i++) { const px = R() * T, py = R() * T, r = 1.2 + R() * 2.2; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(px + .6, py + .8, r, r * .7, 0, 0, 7); g.fill(); g.fillStyle = hex(th.d, .25); g.beginPath(); g.ellipse(px, py, r, r * .7, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(px - r * .4, py - r * .4, r * .5, r * .3); } };
    if (kind === 'dirt') dirt();
    else if (kind === 'top') { dirt(); const gg = g.createLinearGradient(0, 0, 0, 9); gg.addColorStop(0, hex(th.g, .22)); gg.addColorStop(1, hex(th.g, -.2)); g.fillStyle = gg; g.fillRect(0, 0, T, 8);
      for (let i = 0; i < 16; i++) { const px = i * 1.6 + R(); g.fillStyle = hex(th.g, (R() - .3) * .4); g.fillRect(px, 7, 1.4, 1.5 + R() * 3.5); }
      g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, 0, T, 1.2); for (let i = 0; i < 8; i++) { g.fillStyle = hex(th.g, .35); g.fillRect(R() * T, R() * 5, 1, 1.4); } }
    else if (kind === 'brick') { g.fillStyle = hex(th.b, -.45); g.fillRect(0, 0, T, T);
      const rowH = T / 2; for (let r = 0; r < 2; r++) for (let cI = -1; cI < 3; cI++) { const bx = cI * (T / 2) + (r ? T / 4 : 0) + 1, by = r * rowH + 1, bw = T / 2 - 2, bh = rowH - 2; const gr = g.createLinearGradient(0, by, 0, by + bh); gr.addColorStop(0, hex(th.b, .18 - R() * .1)); gr.addColorStop(1, hex(th.b, -.22 - R() * .1)); g.fillStyle = gr; g.fillRect(bx, by, bw, bh); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(bx, by, bw, 1); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(bx, by + bh - 1, bw, 1); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(bx + R() * bw, by + R() * bh, 1, 1); } } }
    else if (kind === 'stone') { const gr = g.createLinearGradient(0, 0, T, T); gr.addColorStop(0, hex(th.b, .25)); gr.addColorStop(1, hex(th.b, -.3)); g.fillStyle = gr; g.fillRect(0, 0, T, T); for (let i = 0; i < 30; i++) { g.fillStyle = R() < .5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.1)'; g.fillRect(R() * T, R() * T, 1 + R() * 2, 1 + R() * 2); } g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; g.strokeRect(.75, .75, T - 1.5, T - 1.5); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1; g.beginPath(); g.moveTo(1.5, T - 2); g.lineTo(1.5, 1.5); g.lineTo(T - 2, 1.5); g.stroke(); }
    else if (kind === 'gold') { const gr = g.createLinearGradient(0, 0, T, T); gr.addColorStop(0, '#fde68a'); gr.addColorStop(.45, '#f59e0b'); gr.addColorStop(1, '#b45309'); g.fillStyle = gr; g.fillRect(0, 0, T, T); g.strokeStyle = '#78350f'; g.lineWidth = 1.5; g.strokeRect(.75, .75, T - 1.5, T - 1.5); g.strokeStyle = 'rgba(255,250,220,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, T - 3); g.lineTo(2, 2); g.lineTo(T - 3, 2); g.stroke();
      for (const [a, b] of [[4, 4], [T - 4, 4], [4, T - 4], [T - 4, T - 4]]) { g.fillStyle = '#78350f'; g.beginPath(); g.arc(a, b, 1.6, 0, 7); g.fill(); g.fillStyle = '#fef3c7'; g.beginPath(); g.arc(a - .4, b - .4, .6, 0, 7); g.fill(); }
      g.fillStyle = '#78350f'; g.font = '900 15px Rubik,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', T / 2 + .8, T / 2 + 1.8); g.fillStyle = '#fffbeb'; g.fillText('?', T / 2, T / 2 + 1); }
    else if (kind === 'used') { const gr = g.createLinearGradient(0, 0, T, T); gr.addColorStop(0, '#a16207'); gr.addColorStop(1, '#5b3410'); g.fillStyle = gr; g.fillRect(0, 0, T, T); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.strokeRect(1, 1, T - 2, T - 2); for (let i = 0; i < 20; i++) { g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(R() * T, R() * T, 1.5, 1.5); } }
    TT.set(key, c); return c;
  }
  function gen() {
    const r = rng(lvl * 9173 + 11), len = Math.min(260, 90 + lvl * 8);
    theme = THEMES[Math.floor((lvl - 1) / 5) % THEMES.length]; if (NOEL) theme = { ...theme, sky: CIELN[theme.n] || theme.sky };
    midCheck = null; bumps = []; cols = len; map = Array.from({ length: ROWS }, () => Array(len).fill(0)); coins = []; foes = [];
    let h = 10; // hauteur du sol (ligne du dessus du sol)
    const ground = (cx, top) => { for (let y = top; y < ROWS; y++) map[y][cx] = 1; };
    let cx = 0;
    const flat = n => { for (let i = 0; i < n && cx < len - 14; i++, cx++) ground(cx, h); };
    flat(10); check = { x: 3 * T, y: (h - 1) * T };
    const diff = Math.min(1, lvl / 25);
    while (cx < len - 16) {
      const k = r();
      if (k < .2) { // trou
        const w = 2 + (r() < diff ? 1 : 0); cx += w;
        if (r() < .5) for (let i = 0; i < w; i++) coins.push({ x: (cx - w + i) * T + T / 2, y: (h - 3) * T, got: false });
        flat(3);
      } else if (k < .35) { // marche
        const nh = Math.max(6, Math.min(10, h + (r() < .5 ? -1 : 1) * (1 + (r() < .3 ? 1 : 0))));
        h = nh; flat(4 + (r() * 3 | 0));
      } else if (k < .5) { // ennemi
        flat(2); const n = 1 + (r() < diff ? 1 : 0);
        for (let i = 0; i < n; i++) foes.push({ x: (cx + i * 2) * T + 4, y: (h - 1) * T + 6, vx: -.6 - diff * .5, w: 18, h: 18, dead: 0 });
        flat(5);
      } else if (k < .62) { // plateforme de briques avec pièces
        flat(1); const py = h - 3, w = 3 + (r() * 2 | 0), q = 1 + (r() * (w - 2) | 0);
        for (let i = 0; i < w; i++) { map[py][cx + i] = i === q ? 5 : 4; if (i !== q) coins.push({ x: (cx + i) * T + T / 2, y: (py - 1) * T + T / 2, got: false }); }
        flat(w + 1);
      } else if (k < .72 && lvl > 2) { // piques
        flat(2); const w = 1 + (r() < diff ? 1 : 0); for (let i = 0; i < w; i++) { ground(cx, h); map[h - 1][cx] = 3; cx++; } flat(3);
      } else if (k < .82) { // pont flottant au-dessus d'un grand trou
        const w = 4 + (r() < diff ? 1 : 0); const py = h - 2;
        for (let i = 0; i < w; i++) { if (i >= 1 && i <= w - 2) map[py][cx + i] = 2; if (i === Math.floor(w / 2)) coins.push({ x: (cx + i) * T + T / 2, y: (py - 2) * T, got: false }); }
        cx += w; flat(3);
      } else if (k < .9) { // colonne
        flat(1); const ch = 2 + (r() < .5 ? 1 : 0); for (let y = h - ch; y < h; y++) map[y][cx] = 2; ground(cx, h); cx++; flat(3);
      } else { // arc de pièces
        flat(1); for (let i = 0; i < 5; i++) coins.push({ x: (cx + i) * T + T / 2, y: (h - 2 - Math.round(Math.sin(i / 4 * Math.PI) * 2)) * T + T / 2, got: false }); flat(5);
      }
      if (!midCheck && cx > len / 2) midCheck = { x: cx * T - 2 * T, y: (h - 1) * T };
    }
    while (cx < len) { ground(cx, h); cx++; }
    endX = (len - 8) * T; flagY = (h - 1) * T; princess = lvl % 5 === 0;
  }
  function spawn() { p = { x: check.x, y: check.y - 4, vx: 0, vy: 0, w: 14, h: 20, on: false, dir: 1, walk: 0 }; inv = 60; }
  function hurt() {
    if (inv > 0 || state !== 'play') return;
    lives--; buzz(120); shake(true); snd(180, .35, 'sawtooth', .06, -120);
    fx.burst(p.x + 7 - cam, p.y + 10 + OY, '#ef4444', 18, 3); fant = { x: p.x, y: p.y, d: p.dir, v: -7 }; // image de Kap touché, sans effet sur le jeu
    if (lives <= 0) {
      state = 'over'; hud();
      window.__fin && window.__fin(); show('plat', _T_('Game over'), _T_('Score : ') + g.score + '<span class="mb">' + btn('retry', _T_('Réessayer le niveau')) + '</span>');
      return;
    }
    spawn();
  }
  function win() {
    state = 'win'; const bonus = 500 + Math.max(0, Math.round((200 - time / 1000) * 5));
    g.score += bonus; hud(); window.__adRound && window.__adRound(); chord([523, 659, 784, 1047, 1319], 90, .15); buzz(80);
    show('plat', princess ? _T_('Lumi est sauvée !') : _T_('Niveau ') + lvl + _T_(' terminé !'),
      (princess ? _T_('Bravo Kap ! Mais une nouvelle aventure commence…<br>') : _T_('La princesse est dans un autre château… continue !<br>')) + '+' + bonus + _T_(' points<span class="mb">') + btn('next', _T_('Niveau suivant')) + '</span>');
  }
  function moveX(o, dx) {
    o.x += dx;
    const y0 = Math.floor(o.y / T), y1 = Math.floor((o.y + o.h - 1) / T);
    if (dx > 0) { const cx = Math.floor((o.x + o.w) / T); for (let y = y0; y <= y1; y++) if (solid(cx, y)) { o.x = cx * T - o.w; return true; } }
    else if (dx < 0) { const cx = Math.floor(o.x / T); for (let y = y0; y <= y1; y++) if (solid(cx, y)) { o.x = (cx + 1) * T; return true; } }
    return false;
  }
  function moveY(o, dy) {
    o.y += dy; o.on = false;
    const x0 = Math.floor(o.x / T), x1 = Math.floor((o.x + o.w - 1) / T);
    if (dy > 0) { const cy = Math.floor((o.y + o.h) / T); for (let cx = x0; cx <= x1; cx++) if (solid(cx, cy)) { o.y = cy * T - o.h; o.vy = 0; o.on = true; return; } }
    else if (dy < 0) { const cy = Math.floor(o.y / T); let hit = -1;
      for (let cx = x0; cx <= x1; cx++) if (solid(cx, cy)) { if (hit < 0 || Math.abs(cx * T + T / 2 - (o.x + o.w / 2)) < Math.abs(hit * T + T / 2 - (o.x + o.w / 2))) hit = cx; }
      if (hit >= 0) { o.y = (cy + 1) * T; o.vy = 0; if (o === p) headBump(hit, cy); else snd(200, .04, 'square', .03); return; } }
  }
  // Coup de tête dans un bloc (par en dessous) : les briques cassent, les blocs « ? » donnent une pièce
  let bumps = [];
  function headBump(cx, cy) {
    const v = tileAt(cx, cy), X = cx * T + T / 2, Y = cy * T + T / 2;
    for (const f of foes) if (!f.dead && f.x + f.w > cx * T && f.x < (cx + 1) * T && Math.abs(f.y + f.h - cy * T) < 6) { f.dead = 30; g.score += 50; fx.burst(f.x + f.w / 2 - cam, f.y + OY, '#a855f7', 12, 2.5); }
    if (v === 4) {
      map[cy][cx] = 0; g.score += 5; hud(); buzz(25); snd(150, .12, 'square', .05, -80); snd(90, .15, 'triangle', .05);
      fx.burst(X - cam, Y + OY, theme.b, 16, 3.2); fx.burst(X - cam, Y + OY, '#1f2937', 6, 2);
      for (const cn of coins) if (!cn.got && Math.abs(cn.x - X) < 4 && cn.y < Y && cn.y > Y - T * 1.6) { cn.got = true; g.score += 10; runCoins++; fx.burst(cn.x - cam, cn.y + OY, '#facc15', 8, 2.2); setTimeout(() => snd(1319, .08, 'square', .04), 60); }
    } else if (v === 5) {
      map[cy][cx] = 6; bumps.push({ cx, cy, t: 0, coin: true }); g.score += 10; runCoins++; hud(); buzz(15);
      snd(988, .05, 'square', .04); setTimeout(() => snd(1319, .1, 'square', .04), 70);
      fx.text && fx.text(X - cam, Y + OY - 20, '+10', '#ffe066');
    } else { bumps.push({ cx, cy, t: 0 }); snd(200, .04, 'square', .03); }
  }
  window.__platDbg = { get p() { return p; }, get map() { return map; }, get coins() { return coins; }, get score() { return g.score; } };
  const g = G.plat = {
    score: 0, key: 'plat', app: true, title: _T_('Aventure'), labels: ['', ''], ctrl: 'bar',
    bar: [['map', _T_('🗺 Niveaux')], ['rot', _T_('⤢ Plein écran')]], cv: c,
    hudText: () => _T_('Niveau ') + lvl,
    leave() { if (land) setLand(false); keys = { l: false, r: false, j: false }; },
    bg() { keys = { l: false, r: false, j: false }; },
    help: _T_('Aide Kap à retrouver la princesse Lumi ! Touches ◀ ▶ et ⤒ sur l’écran (reste appuyé pour sauter plus haut). « Plein écran » pour jouer en paysage. Saute sur les gluants pour les écraser, évite les piques et les trous. Ramasse les pièces et atteins le drapeau.'),
    reset() { lives = 3; g.score = 0; runCoins = 0; start(); },
    input(k) {
      if (k === 'rot') { setLand(!land); return; }
      if (k === 'map') { if (land) setLand(false); levelMap('Aventure · niveaux', lvl, st.get('platlvl') || 1, n => { lvl = n; g.reset(); }); return; }
      if (k === 'left+' || k === 'left') keys.l = true; else if (k === 'left-') keys.l = false;
      else if (k === 'right+' || k === 'right') keys.r = true; else if (k === 'right-') keys.r = false;
      else if (k === 'jump+' || k === 'up' || k === 'a' || k === 'b') { keys.j = true; jumpBuf = 8; }
      else if (k === 'jump-' || k === 'up-') keys.j = false;
    },
    onBtn(m) {
      if (m === 'next') { lvl++; if (lvl > (st.get('platlvl') || 1)) st.set('platlvl', lvl); start(); snd(520, .08); }
      else if (m === 'retry') { lives = 3; g.score = 0; start(); }
    },
    tick(dt) {
      if (inv > 0) inv -= dt / 16.67;
      if (bumps.length) { for (const b of bumps) b.t += dt; bumps = bumps.filter(b => b.t < 450); }
      if (state !== 'play') return;
      const k = Math.min(2, dt / 16.67); time += dt;
      if (jumpBuf > 0) jumpBuf -= k;
      // keyboard up releases (keyup sends 'up-' only for arrows) : release jump if no key
      const acc = p.on ? .45 : .3, max = 3.1;
      if (keys.l && !keys.r) { p.vx = Math.max(-max, p.vx - acc * k); p.dir = -1; }
      else if (keys.r && !keys.l) { p.vx = Math.min(max, p.vx + acc * k); p.dir = 1; }
      else { p.vx *= Math.pow(theme.n === 'Banquise' ? .97 : .78, k); if (Math.abs(p.vx) < .05) p.vx = 0; }
      coyote = p.on ? 6 : coyote - k;
      if (jumpBuf > 0 && coyote > 0) { p.vy = -9.6; jumpBuf = 0; coyote = 0; snd(520, .09, 'square', .04, 300); }
      if (!keys.j && p.vy < -3.5) p.vy = -3.5;
      p.vy = Math.min(10, p.vy + .5 * k);
      moveX(p, p.vx * k); moveY(p, p.vy * k);
      p.walk += Math.abs(p.vx) * k;
      // tomber dans un trou
      if (p.y > ROWS * T + 40) { hurt(); return; }
      // piques
      const cxL = Math.floor((p.x + 2) / T), cxR = Math.floor((p.x + p.w - 3) / T), cyB = Math.floor((p.y + p.h - 2) / T);
      if (tileAt(cxL, cyB) === 3 || tileAt(cxR, cyB) === 3) { hurt(); return; }
      // pièces
      for (const cn of coins) if (!cn.got && Math.abs(cn.x - (p.x + 7)) < 14 && Math.abs(cn.y - (p.y + 10)) < 16) {
        cn.got = true; g.score += 10; runCoins++; snd(988, .05, 'square', .04); setTimeout(() => snd(1319, .08, 'square', .04), 60);
        fx.burst(cn.x - cam, cn.y + OY, '#facc15', 6, 2); hud();
      }
      // ennemis
      for (const f of foes) {
        if (f.dead) { f.dead -= k; if (f.dead <= 0) f.gone = true; continue; }
        if (Math.abs(f.x - p.x) > CW) continue;
        const nx = f.x + f.vx * k, ahead = f.vx < 0 ? Math.floor(nx / T) : Math.floor((nx + f.w) / T), fy = Math.floor((f.y + f.h + 2) / T);
        if (solid(ahead, Math.floor((f.y + 4) / T)) || !solid(ahead, fy)) f.vx = -f.vx; else f.x = nx;
        if (p.x < f.x + f.w && p.x + p.w > f.x && p.y < f.y + f.h && p.y + p.h > f.y) {
          if (p.vy > 0 && p.y + p.h - f.y < 12) {
            f.dead = 30; p.vy = keys.j ? -9 : -6; g.score += 50; hud(); snd(330, .12, 'square', .05, -200); buzz(25);
            fx.burst(f.x + 9 - cam, f.y + 9 + OY, '#a855f7', 14, 2.5); fx.text(f.x + 9 - cam, f.y + OY, '+50', '#fff', 14);
          } else hurt();
        }
      }
      foes = foes.filter(f => !f.gone);
      // checkpoint et drapeau
      if (midCheck && check !== midCheck && p.x > midCheck.x && p.on) { check = midCheck; chord([784, 988], 60, .08); fx.text(p.x + 7 - cam, p.y + OY - 10, _T_('Point de passage !'), '#fff', 15); }
      if (p.x >= endX) { win(); return; }
      cam += ((p.x - CW * .4) - cam) * Math.min(1, .15 * k); cam = Math.max(0, Math.min(cols * T - CW, cam));
    },
    draw(dt) {
      const th = theme, k = c.width / CW, img = IM.fin(k), gr = x.createLinearGradient(0, 0, 0, CH);
      gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]); x.fillStyle = gr; x.fillRect(0, 0, CW, CH);
      // décor parallaxe : soleil, montagnes, collines, nuages, oiseaux, particules
      const tt = performance.now();
      if (th.n !== 'Château') { x.fillStyle = 'rgba(255,240,170,.35)'; x.beginPath(); x.arc(CW - 60, 46, 34 + Math.sin(tt / 700) * 3, 0, 7); x.fill(); x.fillStyle = '#fff7c2'; x.beginPath(); x.arc(CW - 60, 46, 22, 0, 7); x.fill(); }
      if (th.n !== 'Château' && !NOEL) { x.strokeStyle = '#1f2937'; x.lineWidth = 2; for (let i = 0; i < 3; i++) { const bx = ((tt / 30 + i * 170) % (CW + 80)) - 40, by = 70 + i * 22 + Math.sin(tt / 400 + i) * 6, w = Math.sin(tt / 120 + i) * 4; x.beginPath(); x.moveTo(bx - 7, by - w); x.quadraticCurveTo(bx - 3, by - 3, bx, by); x.quadraticCurveTo(bx + 3, by - 3, bx + 7, by - w); x.stroke(); } }
      if (th.n === 'Château' && img) lune(x, CW * .6, 84);
      else if (th.n === 'Château') { x.fillStyle = '#fef9c3'; x.beginPath(); x.arc(300, 50, 18, 0, 7); x.fill(); }
      else if (img) nuages(x, cam, CW);
      else { for (let i = 0; i < 4; i++) { const cx = (i * 140 - cam * .15) % 600, X = cx < -60 ? cx + 600 : cx, Y0 = 40 + i % 2 * 25;
          for (const [dx, dy, r] of [[0, 0, 16], [16, -6, 14], [30, 0, 13], [12, 4, 15]]) { const cg = x.createRadialGradient(X + dx - 4, Y0 + dy - 6, 2, X + dx, Y0 + dy, r); cg.addColorStop(0, 'rgba(255,255,255,.98)'); cg.addColorStop(.7, 'rgba(240,246,255,.85)'); cg.addColorStop(1, 'rgba(210,225,245,0)'); x.fillStyle = cg; x.beginPath(); x.arc(X + dx, Y0 + dy, r, 0, 7); x.fill(); } } }
      { const pc = th.n === 'Banquise' ? '#ffffff' : th.n === 'Château' ? '#fde047' : th.n === 'Désert' ? '#fde68a' : '#ffffff'; x.fillStyle = pc;
        for (let i = 0; i < 26; i++) { const sp = th.n === 'Banquise' ? .03 : .012, px = ((i * 97 + tt * sp * (i % 3 + 1) - cam * .2) % (CW + 20) + CW + 20) % (CW + 20) - 10, py = th.n === 'Banquise' ? ((i * 53 + tt * .04 * (1 + i % 2)) % CH) : (i * 61 % (CH - 40)) + Math.sin(tt / 900 + i) * 8;
          x.globalAlpha = th.n === 'Château' ? .4 + .4 * Math.sin(tt / 300 + i) : th.n === 'Banquise' ? .8 : .25; x.beginPath(); x.arc(px, py, th.n === 'Banquise' ? 1.8 : 1.4, 0, 7); x.fill(); }
        x.globalAlpha = 1; }
      if (NOEL) traineau2d(x, CW, CH > 460 ? CH * .24 : 46);
      decor(x, th.n, cam, CW, OY + ROWS * T, c.width / CW, land ? 1 : 1 + Math.max(0, CH - 460) / 400); // trois plans de décor qui défilent à des vitesses différentes
      x.save();
      if (img) { x.translate(-Math.round(cam * k) / k, Math.round(OY * k) / k); monde(x, { monde: th.n, map, cols, ROWS, T, coins, foes, bumps, p, cam, CW, CH, OY, k, dt, inv, state, endX, flagY, princess, midCheck, check, fant, t: tt }); }
      else { x.translate(-Math.round(cam), OY);
      const c0 = Math.max(0, Math.floor(cam / T)), c1 = Math.min(cols - 1, c0 + Math.ceil(CW / T) + 1);
      for (let cy = 0; cy < ROWS; cy++) for (let cx = c0; cx <= c1; cx++) {
        const v = map[cy][cx], X = cx * T, Y = cy * T;
        if (v === 1) { const top = cy === 0 || map[cy - 1][cx] !== 1; x.drawImage(tileImg(top ? 'top' : 'dirt'), X, Y, T + .5, T + .5); if (top) { const hsh = (cx * 7919) % 11; if (cy > 0 && map[cy - 1][cx] === 0) { if (hsh === 0 && th.n === 'Plaine') { x.fillStyle = '#15803d'; x.fillRect(X + 11, Y - 7, 2, 7); x.fillStyle = cx % 2 ? '#f472b6' : '#facc15'; x.beginPath(); x.arc(X + 12, Y - 8, 3.2, 0, 7); x.fill(); } else if (hsh === 3 && th.n === 'Désert') { x.fillStyle = '#4d7c0f'; x.fillRect(X + 9, Y - 16, 6, 16); x.fillRect(X + 4, Y - 11, 5, 3); x.fillRect(X + 4, Y - 14, 3, 5); } else if (hsh < 3 && th.n !== 'Château') { x.fillStyle = th.n === 'Banquise' ? '#e0f2fe' : '#4d7c0f'; for (let q = 0; q < 3; q++) { x.beginPath(); x.moveTo(X + 6 + q * 5, Y); x.lineTo(X + 8 + q * 5, Y - 5 - Math.sin(tt / 300 + cx + q) * 1.5); x.lineTo(X + 10 + q * 5, Y); x.fill(); } } } } else { x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(X + 4, Y + 6, 4, 4); x.fillRect(X + 14, Y + 14, 4, 4); } }
        else if (v === 2) { x.drawImage(tileImg('stone'), X, Y, T, T); }
        else if (v >= 4) {
          const bp = bumps.find(b => b.cx === cx && b.cy === cy), oy = bp ? -Math.sin(Math.min(1, bp.t / 180) * Math.PI) * 6 : 0, YY = Y + oy;
          if (v === 4) x.drawImage(tileImg('brick'), X, YY, T, T);
          else if (v === 5) { const pulse = .5 + .5 * Math.sin(performance.now() / 220); x.drawImage(tileImg('gold'), X, YY, T, T); x.fillStyle = 'rgba(255,250,220,' + (.18 * pulse) + ')'; x.fillRect(X + 2, YY + 2, T - 4, T - 4); }
          else x.drawImage(tileImg('used'), X, YY, T, T);
          if (bp && bp.coin && bp.t < 420) { const k = bp.t / 420; x.globalAlpha = 1 - k; x.fillStyle = '#facc15'; x.beginPath(); x.ellipse(X + T / 2, Y - 10 - k * 34, 6 * Math.abs(Math.cos(k * 9)) + 1, 8, 0, 0, 7); x.fill(); x.globalAlpha = 1; }
        }
        else if (v === 3) { for (let i = 0; i < 3; i++) { const sx = X + i * 8, sg = x.createLinearGradient(sx, 0, sx + 8, 0); sg.addColorStop(0, '#f8fafc'); sg.addColorStop(.5, '#cbd5e1'); sg.addColorStop(1, '#64748b'); x.fillStyle = sg; x.beginPath(); x.moveTo(sx, Y + T); x.lineTo(sx + 4, Y + 7); x.lineTo(sx + 8, Y + T); x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(sx + 3.5, Y + 9, .8, 6); } }
      }
      { const yb = ROWS * T; if (OY + yb < CH) for (let cx = c0; cx <= c1; cx++) { const X = cx * T; if (map[ROWS - 1][cx] === 1) { const di = tileImg('dirt'); for (let yy = yb; yy < CH - OY; yy += T) x.drawImage(di, X, yy, T + .5, T + .5); } else { const gg = x.createLinearGradient(0, yb, 0, CH - OY); gg.addColorStop(0, 'rgba(0,0,0,.25)'); gg.addColorStop(1, 'rgba(0,0,0,.85)'); x.fillStyle = gg; x.fillRect(X, yb, T, CH - OY - yb); } } }
      // pièces
      const t = performance.now();
      for (const cn of coins) if (!cn.got && cn.x > cam - 20 && cn.x < cam + CW + 20) { const w = Math.abs(Math.sin(t / 250 + cn.x)) * 7 + 1; x.fillStyle = '#facc15'; x.beginPath(); x.ellipse(cn.x, cn.y, w, 8, 0, 0, 7); x.fill(); x.fillStyle = '#fde68a'; x.fillRect(cn.x - 1, cn.y - 5, 2, 10); }
      // drapeau / château
      const fxp = endX + T * 2;
      if (princess) {
        x.fillStyle = '#9ca3af'; x.fillRect(fxp - 10, flagY - 70, 90, 70 + T); x.fillStyle = '#4b5563'; for (let i = 0; i < 5; i++) x.fillRect(fxp - 10 + i * 20, flagY - 82, 12, 12); x.fillStyle = '#1f2937'; x.beginPath(); x.roundRect(fxp + 22, flagY - 26, 26, 26 + T, [13, 13, 0, 0]); x.fill();
        // Lumi
        const ly = flagY - 22 + Math.sin(t / 300) * 2; x.fillStyle = '#f472b6'; x.beginPath(); x.moveTo(fxp + 8, ly + 26); x.lineTo(fxp + 26, ly + 26); x.lineTo(fxp + 17, ly + 6); x.fill();
        x.fillStyle = '#fed7aa'; x.beginPath(); x.arc(fxp + 17, ly + 4, 6, 0, 7); x.fill(); x.fillStyle = '#facc15'; x.fillRect(fxp + 12, ly - 5, 10, 4);
      } else {
        x.fillStyle = '#e5e7eb'; x.fillRect(fxp, flagY - 110, 4, 110 + T); x.fillStyle = '#22c55e'; x.beginPath(); x.moveTo(fxp + 4, flagY - 108); x.lineTo(fxp + 34, flagY - 96 + Math.sin(t / 200) * 3); x.lineTo(fxp + 4, flagY - 84); x.fill();
      }
      if (midCheck) { const mx = midCheck.x + T; x.fillStyle = '#e5e7eb'; x.fillRect(mx, midCheck.y - 26, 3, 50); x.fillStyle = check === midCheck ? '#22c55e' : '#ef4444'; x.beginPath(); x.moveTo(mx + 3, midCheck.y - 26); x.lineTo(mx + 19, midCheck.y - 20); x.lineTo(mx + 3, midCheck.y - 14); x.fill(); }
      // ennemis (gluants)
      for (const f of foes) {
        if (f.x < cam - 30 || f.x > cam + CW + 30) continue;
        const sq = f.dead ? .3 : 1 + Math.sin(t / 120 + f.x) * .08, hh = f.h * sq;
        x.fillStyle = '#a855f7'; x.beginPath(); x.roundRect(f.x, f.y + f.h - hh, f.w, hh, [9, 9, 3, 3]); x.fill();
        if (!f.dead) { x.fillStyle = '#fff'; const ex = f.vx < 0 ? 3 : 7; x.fillRect(f.x + ex, f.y + 5, 4, 5); x.fillRect(f.x + ex + 6, f.y + 5, 4, 5); x.fillStyle = '#111'; x.fillRect(f.x + ex + (f.vx < 0 ? 0 : 2), f.y + 7, 2, 3); x.fillRect(f.x + ex + 6 + (f.vx < 0 ? 0 : 2), f.y + 7, 2, 3); }
      }
      // Kap
      if (!(inv > 0 && Math.floor(inv / 4) % 2)) {
        const X = Math.round(p.x), Y = Math.round(p.y), d = p.dir, leg = p.on && Math.abs(p.vx) > .3 ? Math.sin(p.walk / 5) * 3 : 0;
        x.fillStyle = '#1e3a8a'; x.fillRect(X + 3 + leg, Y + 15, 4, 5); x.fillRect(X + 8 - leg, Y + 15, 4, 5);
        x.fillStyle = '#2563eb'; x.beginPath(); x.roundRect(X + 1, Y + 7, 12, 10, 3); x.fill();
        x.fillStyle = '#f97316'; x.fillRect(X + (d > 0 ? -3 : 9), Y + 7, 8, 3);
        x.fillStyle = '#fed7aa'; x.beginPath(); x.arc(X + 7, Y + 4, 6, 0, 7); x.fill();
        x.fillStyle = '#14b8a6'; x.beginPath(); x.arc(X + 7, Y + 2, 6.3, Math.PI, 0); x.fill(); x.fillRect(X + (d > 0 ? 7 : -1), Y + 1, 8, 2.5);
        x.fillStyle = '#111'; x.fillRect(X + 7 + d * 2, Y + 4, 2, 2);
      } }
      x.restore();
      fx.draw(x, dt); if (NOEL) flocons(x, CW, CH, 40);
      // barre de progression
      x.font = '800 15px Rubik,sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#0006'; x.fillText(_T_('Niv. ') + lvl + ' · ' + _T_(theme.n), 13, 31); x.fillStyle = '#fff'; x.fillText(_T_('Niv. ') + lvl + ' · ' + _T_(theme.n), 12, 30);
      x.textAlign = 'right'; const hs = (img ? '' : '♥'.repeat(Math.max(0, lives)) + '  ') + g.score; x.fillStyle = '#0006'; x.fillText(hs, CW - 59, 31); x.fillStyle = '#fff'; x.fillText(hs, CW - 60, 30); if (img) coeurs(x, lives, CW - 66 - x.measureText(g.score).width, 29); else { x.fillStyle = '#ef4444'; x.fillText('♥'.repeat(Math.max(0, lives)), CW - 60 - x.measureText('  ' + g.score).width, 30); }
      x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(12, 10, CW - 24, 6); x.fillStyle = '#facc15'; x.fillRect(12, 10, (CW - 24) * Math.min(1, p.x / endX), 6);
    }
  };
  function start() { keys = { l: false, r: false, j: false }; gen(); state = 'play'; time = 0; cam = 0; fant = null; spawn(); hide('plat'); hud(); }
  keys = { l: false, r: false, j: false }; theme = THEMES[0]; lives = 3;
}
