import { t as _T_ } from '../i18n.js';
import { grass, rock as rockImg, scales } from './art2d.js';
import { IM, lizard2d } from './lizard2d.js';
// Lézard : guide le lézard, mange toutes les mouches puis rejoins le terrier. Il grandit à chaque mouche !
export default function lizard({ G, $, st, snd, chord, buzz, shake, FX, show, hide, btn, hud, rng, levelMap }) {
  const c = $('lizC'), x = c.getContext('2d'), fx = FX(), CW = 360, CH = 520;
  const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  let lvl = st.get('lizlvl') || 1, W, H, S, ox, oy, wall, flies, exit, body, from, eaten, hist, state, moves, t0 = null, anim = 0, face = [1, 0], bump = 0, drag = null, did = 0, lastBlk = '', sinkWait = 0, sunk = false;
  const AD = 115; // durée d'un pas (ms)
  const K = (a, b) => a + ',' + b;

  // Résout le niveau (BFS) : renvoie le nombre de coups minimum, ou -1
  function solve(Wd, Hd, wl, fl, ex, bd, cap) {
    const fi = new Map(fl.map((f, i) => [K(f[0], f[1]), i])), all = (1 << fl.length) - 1;
    const key = (b, m) => b.map(p => p[0] + p[1] * Wd).join('.') + '|' + m;
    let q = [[bd, 0]], seen = new Set([key(bd, 0)]), d = 0;
    while (q.length && seen.size < cap) {
      const nq = []; d++;
      for (const [b, m] of q) {
        for (const [dx, dy] of Object.values(DIR)) {
          const hx = b[0][0] + dx, hy = b[0][1] + dy;
          if (hx < 0 || hy < 0 || hx >= Wd || hy >= Hd || wl.has(K(hx, hy))) continue;
          const fk = fi.get(K(hx, hy)), grow = fk !== undefined && !(m >> fk & 1);
          const rest = grow ? b : b.slice(0, -1);
          if (rest.some(p => p[0] === hx && p[1] === hy)) continue;
          const nm = grow ? m | 1 << fk : m;
          if (hx === ex[0] && hy === ex[1]) { if (nm === all) return d; continue; }
          const nb = [[hx, hy], ...rest], k = key(nb, nm);
          if (!seen.has(k)) { seen.add(k); nq.push([nb, nm]); }
        }
      }
      q = nq;
    }
    return -1;
  }
  // Fabrique un niveau en faisant marcher le lézard au hasard : il est donc toujours faisable
  function walk(r, Wd, Hd, nf, L) {
    const vert = r() < .5, sx = vert ? (r() * Wd | 0) : (r() * (Wd - 2) | 0), sy = vert ? (r() * (Hd - 2) | 0) : (r() * Hd | 0);
    let b = vert ? [[sx, sy], [sx, sy + 1], [sx, sy + 2]] : [[sx + 2, sy], [sx + 1, sy], [sx, sy]];
    const start = b.map(p => p.slice()), vis = new Set(b.map(p => K(p[0], p[1]))), fl = [];
    const fsteps = new Set(); while (fsteps.size < nf) fsteps.add(2 + (r() * (L - 3) | 0));
    let pend = 0; const path = [];
    for (let i = 0; i < L + 10; i++) {
      if (fsteps.has(i)) pend++;
      const opts = [];
      for (const [dx, dy] of Object.values(DIR)) {
        const hx = b[0][0] + dx, hy = b[0][1] + dy, k = K(hx, hy);
        if (hx < 0 || hy < 0 || hx >= Wd || hy >= Hd) continue;
        const nw = !vis.has(k), grow = nw && pend > 0;
        if ((grow ? b : b.slice(0, -1)).some(p => p[0] === hx && p[1] === hy)) continue;
        for (let w = nw ? 4 : 1; w--;) opts.push([hx, hy, nw, grow]);
      }
      if (!opts.length) return null;
      const [hx, hy, nw, grow] = opts[r() * opts.length | 0];
      path.push([hx, hy]);
      if (i >= L - 1 && nw && !grow && pend === 0 && fl.length === nf) return { bd: start, fl, ex: [hx, hy], vis, path };
      if (grow) { fl.push([hx, hy]); pend--; }
      vis.add(K(hx, hy)); b = [[hx, hy], ...(grow ? b : b.slice(0, -1))];
    }
    return null;
  }
  function gen() {
    const r = rng(lvl * 7717 + 11);
    W = Math.min(8, 6 + Math.floor((lvl - 1) / 5)); H = Math.min(10, 7 + Math.floor((lvl - 1) / 4));
    const nf = Math.min(9, 3 + Math.floor((lvl - 1) / 2)), L = 10 + nf * 3 + lvl, want = Math.min(32, 9 + lvl * 1.5), dens = Math.min(.32, .15 + lvl * .01);
    let best = null, bs = -1;
    // jamais de rocher sur le terrier ; si les marches échouent (grands niveaux), on raccourcit le parcours
    for (let pass = 0; pass < 5 && !best; pass++) {
      const Lp = pass ? Math.max(10 + nf * 3, Math.round(L * (1 - pass * .18))) : L;
      for (let at = 0; at < 30; at++) {
        const w = walk(r, W, H, nf, Lp); if (!w) continue;
        const wl = new Set();
        for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (!w.vis.has(K(xx, yy)) && r() < dens && (xx !== w.ex[0] || yy !== w.ex[1])) wl.add(K(xx, yy));
        const d = solve(W, H, wl, w.fl, w.ex, w.bd, 9000), sc = d < 0 ? want * .95 : d;
        if (sc > bs) { bs = sc; best = { wl, fl: w.fl, ex: w.ex, bd: w.bd, path: w.path }; }
        if (sc >= want) break;
      }
    }
    if (!best) best = { wl: new Set(), fl: [[W - 1, 0], [0, 0], [W - 1, H - 2]], ex: [0, H - 1], bd: [[2, 3], [2, 4], [2, 5]] };
    wall = best.wl; flies = best.fl; exit = best.ex; body = best.bd.map(p => p.slice()); from = body.map(p => p.slice());
    eaten = flies.map(() => false); hist = []; moves = 0; state = 'play'; sunk = false; anim = 0; drag = null; face = [body[0][0] - body[1][0], body[0][1] - body[1][1]];
    S = Math.floor(Math.min((CW - 20) / W, (CH - 30) / H)); ox = (CW - S * W) / 2; oy = (CH - S * H) / 2 + 6;
  }
  function step(k, quiet) {
    if (state !== 'play') return false; const d = DIR[k]; if (!d) return false;
    const hx = body[0][0] + d[0], hy = body[0][1] + d[1];
    const blocked = () => { if (quiet) return false; bump = 180; face = d; snd(140, .08, 'sawtooth', .04); buzz(20); return false; };
    if (hx < 0 || hy < 0 || hx >= W || hy >= H || wall.has(K(hx, hy))) return blocked();
    const fi = flies.findIndex((f, i) => !eaten[i] && f[0] === hx && f[1] === hy);
    const rest = fi >= 0 ? body : body.slice(0, -1);
    if (rest.some(p => p[0] === hx && p[1] === hy)) return blocked();
    const isExit = hx === exit[0] && hy === exit[1], allEaten = eaten.every(Boolean) || (fi >= 0 && eaten.filter(e => !e).length === 1);
    if (isExit && !allEaten) return blocked();
    hist.push({ body: body.map(p => p.slice()), eaten: eaten.slice(), face });
    from = body.map(p => p.slice()); if (fi >= 0) from.push(body[body.length - 1].slice());
    body = [[hx, hy], ...rest]; face = d; moves++; anim = 1; did++; lastBlk = '';
    if (fi >= 0) { eaten[fi] = true; chord([659, 880], 50, .08); buzz(20); fx.burst(ox + hx * S + S / 2, oy + hy * S + S / 2, '#a3e635', 14, 2.5); fx.text(ox + hx * S + S / 2, oy + hy * S, _T_('Miam !'), '#d9f99d', 16); }
    else snd(330 + body.length * 20, .03, 'triangle', .03);
    if (isExit) { state = 'sink'; drag = null; snd(520, .12, 'triangle', .05, -260); }
    return true;
  }
  function sinkStep() {
    if (!body.length) return;
    from = body.slice(1).map(p => p.slice()); body = body.slice(0, -1); anim = 1; sunk = true;
    snd(300 - body.length * 12, .05, 'triangle', .03); fx.burst(ox + exit[0] * S + S / 2, oy + exit[1] * S + S * .6, '#a16207', 4, 1.4);
    if (!body.length) {
      state = 'win'; sinkWait = 260; chord([523, 659, 784, 1047, 1319], 80, .15); buzz(80);
      fx.burst(ox + exit[0] * S + S / 2, oy + exit[1] * S + S / 2, '#facc15', 30, 3.5); g.score = lvl; hud();
    }
  }
  // suit le doigt : avance vers la case visée, contourne si un axe est bloqué
  function follow() {
    const hx = body[0][0], hy = body[0][1], tx = (drag.x - ox) / S - .5, ty = (drag.y - oy) / S - .5, dx = tx - hx, dy = ty - hy;
    if (Math.abs(dx) < .6 && Math.abs(dy) < .6) return;
    const hk = dx > 0 ? 'right' : 'left', vk = dy > 0 ? 'down' : 'up', ax = Math.abs(dx) >= Math.abs(dy);
    const a = ax ? hk : vk, b = ax ? vk : hk, bOk = ax ? Math.abs(dy) >= .6 : Math.abs(dx) >= .6;
    if (step(a, true) || (bOk && step(b, true))) return;
    const key = hx + ',' + hy + a; if (lastBlk !== key) { lastBlk = key; step(a); }
  }
  const g = G.lizard = {
    score: 0, key: 'lizard', app: true, title: _T_('Lézard'), labels: ['', ''], ctrl: 'bar',
    bar: [['map', '🗺'], ['undo', _T_('↶ Annuler')], ['new', _T_('↺ Rejouer')]], cv: c,
    hudText: () => _T_('Niveau ') + lvl,
    help: _T_('Pose le doigt sur l’écran : le lézard le suit tant que rien ne le bloque. Mange toutes les mouches puis entre dans le terrier. Attention : le lézard grandit à chaque mouche et ne peut pas se traverser !'),
    reset() { gen(); g.score = lvl; hide('lizard'); hud(); },
    input(k) {
      if (k === 'map') { levelMap(_T_('Lézard · niveaux'), lvl, st.get('lizlvl') || 1, n => { lvl = n; g.reset(); }); return; }
      if (k === 'new') { gen(); hide('lizard'); snd(440, .06); return; }
      if (k === 'undo') { if (state === 'play' && hist.length) { const h = hist.pop(); body = h.body; from = body.map(p => p.slice()); anim = 0; eaten = h.eaten; face = h.face; moves--; snd(400, .08, 'triangle', .05, -150); } return; }
      if (DIR[k]) step(k);
    },
    onBtn(m) { if (m === 'next') { lvl++; if (lvl > (st.get('lizlvl') || 1)) st.set('lizlvl', lvl); g.reset(); snd(520, .08); } },
    pd(p) { t0 = p; drag = p; did = 0; lastBlk = ''; },
    pm(p) { if (drag) drag = p; },
    pu(p) {
      const s0 = t0; t0 = null; drag = null; if (!s0 || did || state !== 'play') return;
      const dx = p.x - s0.x, dy = p.y - s0.y;
      if (Math.hypot(dx, dy) > 22) { step(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); return; }
      const cx = Math.floor((p.x - ox) / S), cy = Math.floor((p.y - oy) / S), ddx = cx - body[0][0], ddy = cy - body[0][1];
      if (Math.abs(ddx) + Math.abs(ddy) === 0) return;
      step(Math.abs(ddx) >= Math.abs(ddy) ? (ddx > 0 ? 'right' : 'left') : (ddy > 0 ? 'down' : 'up'));
    },
    tick(dt) {
      if (anim > 0) anim = Math.max(0, anim - dt / (state === 'sink' ? 125 : AD)); if (bump > 0) bump -= dt;
      if (anim <= 0) { if (state === 'sink') sinkStep(); else if (state === 'play' && drag) follow(); }
      if (state === 'win' && sinkWait > 0 && (sinkWait -= dt) <= 0) { window.__adRound && window.__adRound(); show('lizard', _T_('Niveau ') + lvl + _T_(' réussi !'), moves + _T_(' déplacements<span class="mb">') + btn('next', _T_('Niveau suivant')) + '</span>'); }
    },
    draw(dt) {
      const T = performance.now();
      x.clearRect(0, 0, CW, CH);
      const k = c.width / CW, img = IM.fin(k);
      if (img) lizard2d(x, { k, W, H, S, ox, oy, wall, flies, eaten, exit, body, from, anim, state, sunk, face, bump, moves, drag, T, dt, lvl });
      else { // dessin d'avant : seulement si les images manquent
      x.save(); x.beginPath(); x.roundRect(ox - 4, oy - 4, W * S + 8, H * S + 8, 10); x.fillStyle = 'rgba(0,0,0,.35)'; x.fill(); x.restore();
      grass(x, ox, oy, W * S, H * S, { cell: S });
      // terrier
      const open = eaten.every(Boolean), ex = ox + exit[0] * S + S / 2, ey = oy + exit[1] * S + S / 2;
      x.fillStyle = '#3b2512'; x.beginPath(); x.ellipse(ex, ey + S * .05, S * .42, S * .34, 0, 0, 7); x.fill();
      x.fillStyle = open ? '#0c0a09' : '#1c130b'; x.beginPath(); x.ellipse(ex, ey + S * .08, S * .3, S * .22, 0, 0, 7); x.fill();
      if (open) { x.strokeStyle = 'rgba(250,204,21,' + (.5 + .4 * Math.sin(T / 200)) + ')'; x.lineWidth = 3; x.beginPath(); x.ellipse(ex, ey + S * .05, S * .45, S * .37, 0, 0, 7); x.stroke(); }
      // rochers
      wall.forEach(k => { const [xx, yy] = k.split(',').map(Number); rockImg(x, ox + xx * S - S * .04, oy + yy * S - S * .04, S * 1.08, xx * 7 + yy * 3); });
      // mouches
      flies.forEach((f, i) => {
        if (eaten[i]) return; const X = ox + f[0] * S + S / 2, Y = oy + f[1] * S + S / 2 + Math.sin(T / 160 + i) * S * .06;
        x.fillStyle = 'rgba(219,234,254,.75)'; const fl = Math.sin(T / 30 + i) * .3;
        x.beginPath(); x.ellipse(X - S * .12, Y - S * .1, S * .14, S * .08, -.6 + fl, 0, 7); x.fill();
        x.beginPath(); x.ellipse(X + S * .12, Y - S * .1, S * .14, S * .08, .6 - fl, 0, 7); x.fill();
        x.fillStyle = '#1c1917'; x.beginPath(); x.arc(X, Y, S * .13, 0, 7); x.fill();
        x.fillStyle = '#dc2626'; x.beginPath(); x.arc(X - S * .06, Y - S * .07, S * .04, 0, 7); x.arc(X + S * .06, Y - S * .07, S * .04, 0, 7); x.fill();
      });
      // lézard (de la queue à la tête)
      const e = 1 - (1 - (1 - anim)) ** 2, pts = body.map((p, i) => { const f = from[Math.min(i, from.length - 1)] || p; return [ox + (f[0] + (p[0] - f[0]) * e) * S + S / 2, oy + (f[1] + (p[1] - f[1]) * e) * S + S / 2]; });
      x.save();
      if (state === 'sink' || state === 'win') { x.beginPath(); x.rect(0, 0, CW, CH); x.ellipse(ex, ey + S * .08, S * .3, S * .24, 0, 0, 7); x.clip('evenodd'); }
      if (pts.length) {
      const bx = bump > 0 ? face[0] * Math.sin(bump / 180 * Math.PI) * S * .1 : 0, by = bump > 0 ? face[1] * Math.sin(bump / 180 * Math.PI) * S * .1 : 0;
      pts[0] = [pts[0][0] + bx, pts[0][1] + by];
      x.lineCap = 'round'; x.lineJoin = 'round';
      // queue effilée
      const tl = pts[pts.length - 1], tp = pts[pts.length - 2] || [tl[0] - face[0], tl[1] - face[1]], tdx = tl[0] - tp[0], tdy = tl[1] - tp[1], tn = Math.hypot(tdx, tdy) || 1;
      x.strokeStyle = '#15803d'; x.lineWidth = S * .22; x.beginPath(); x.moveTo(tl[0], tl[1]); x.lineTo(tl[0] + tdx / tn * S * .45, tl[1] + tdy / tn * S * .45); x.stroke();
      x.strokeStyle = '#166534'; x.lineWidth = S * .62; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
      x.strokeStyle = '#22c55e'; x.lineWidth = S * .5; x.stroke();
      x.globalAlpha = .6; x.strokeStyle = scales(x, '#1f9d4b'); x.lineWidth = S * .44; x.stroke(); x.globalAlpha = 1;
      x.strokeStyle = 'rgba(220,252,180,.28)'; x.lineWidth = S * .14; x.save(); x.translate(-S * .05, -S * .08); x.stroke(); x.restore();
      // pattes et taches
      pts.forEach((p, i) => {
        if (i === 0) return;
        x.fillStyle = '#a3e635'; x.beginPath(); x.arc(p[0], p[1], S * .08, 0, 7); x.fill();
        if (i === 1 || i === pts.length - 1) {
          const q = pts[i - 1], dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n;
          x.strokeStyle = '#15803d'; x.lineWidth = S * .1;
          x.beginPath(); x.moveTo(p[0] + nx * S * .2, p[1] + ny * S * .2); x.lineTo(p[0] + nx * S * .4 + dx / n * S * .1, p[1] + ny * S * .4 + dy / n * S * .1);
          x.moveTo(p[0] - nx * S * .2, p[1] - ny * S * .2); x.lineTo(p[0] - nx * S * .4 + dx / n * S * .1, p[1] - ny * S * .4 + dy / n * S * .1); x.stroke();
        }
      });
      // tête
      const [hx, hy] = pts[0], a = state === 'sink' && pts[1] ? Math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0]) : Math.atan2(face[1], face[0]);
      if (!sunk) { x.save(); x.translate(hx, hy); x.rotate(a);
      { const hg = x.createRadialGradient(S * .02, -S * .12, S * .04, S * .06, 0, S * .42); hg.addColorStop(0, '#86efac'); hg.addColorStop(.55, '#16a34a'); hg.addColorStop(1, '#0f5e2c'); x.fillStyle = hg; } x.beginPath(); x.ellipse(S * .06, 0, S * .4, S * .3, 0, 0, 7); x.fill();
      x.fillStyle = scales(x, '#15803d'); x.globalAlpha = .35; x.fill(); x.globalAlpha = 1;
      x.fillStyle = '#fff'; x.beginPath(); x.arc(S * .12, -S * .16, S * .1, 0, 7); x.arc(S * .12, S * .16, S * .1, 0, 7); x.fill();
      x.fillStyle = '#111'; x.beginPath(); x.arc(S * .15, -S * .16, S * .05, 0, 7); x.arc(S * .15, S * .16, S * .05, 0, 7); x.fill();
      if (Math.sin(T / 400) > .7) { x.strokeStyle = '#f43f5e'; x.lineWidth = S * .05; x.beginPath(); x.moveTo(S * .42, 0); x.lineTo(S * .6, 0); x.lineTo(S * .66, -S * .05); x.moveTo(S * .6, 0); x.lineTo(S * .66, S * .05); x.stroke(); }
      x.restore(); }
      }
      x.restore(); }
      // compteur
      x.textAlign = 'left'; x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '700 13px Rubik,sans-serif';
      x.fillText(_T_('Mouches : ') + eaten.filter(Boolean).length + '/' + flies.length + _T_('   Coups : ') + moves, ox, oy - (img ? 13 : 8));
      fx.draw(x, dt);
    }
  };
}
