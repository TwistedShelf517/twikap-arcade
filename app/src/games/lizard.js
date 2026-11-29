// Lézard : guide le lézard, mange toutes les mouches puis rejoins le terrier. Il grandit à chaque mouche !
export default function lizard({ G, $, st, snd, chord, buzz, shake, FX, show, hide, btn, hud, rng, levelMap }) {
  const c = $('lizC'), x = c.getContext('2d'), fx = FX(), CW = 360, CH = 520;
  const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  let lvl = st.get('lizlvl') || 1, W, H, S, ox, oy, wall, flies, exit, body, eaten, hist, state, moves, t0 = null, anim = 0, face = [1, 0], bump = 0;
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
  function gen() {
    const r = rng(lvl * 7717 + 3);
    W = Math.min(8, 5 + Math.floor((lvl - 1) / 6)); H = Math.min(10, 6 + Math.floor((lvl - 1) / 5));
    const nf = Math.min(4, 1 + Math.floor((lvl + 1) / 3)), want = Math.min(26, 6 + lvl), dens = Math.min(.28, .1 + lvl * .01);
    let bestL = null, bestD = -1;
    for (let at = 0; at < 70; at++) {
      const wl = new Set(), free = [];
      for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (r() < dens) wl.add(K(xx, yy));
      // lézard de 3 cases en ligne
      const sx = 1 + (r() * (W - 2) | 0), sy = 1 + (r() * (H - 3) | 0), vert = r() < .5;
      const bd = vert ? [[sx, sy], [sx, sy + 1], [sx, sy + 2]] : [[Math.min(W - 3, sx), sy], [Math.min(W - 3, sx) + 1, sy], [Math.min(W - 3, sx) + 2, sy]];
      if (bd.some(p => p[0] >= W || p[1] >= H)) continue;
      bd.forEach(p => wl.delete(K(p[0], p[1])));
      for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (!wl.has(K(xx, yy)) && !bd.some(p => p[0] === xx && p[1] === yy)) free.push([xx, yy]);
      if (free.length < nf + 4) continue;
      for (let i = free.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[free[i], free[j]] = [free[j], free[i]]; }
      const fl = free.slice(0, nf), ex = free[nf];
      const d = solve(W, H, wl, fl, ex, bd, 14000);
      if (d > bestD) { bestD = d; bestL = { wl, fl, ex, bd }; }
      if (d >= want) break;
    }
    if (!bestL || bestD < 0) { // secours : grille vide
      bestL = { wl: new Set(), fl: [[W - 1, 0]], ex: [0, H - 1], bd: [[1, 1], [1, 2], [1, 3]] };
    }
    wall = bestL.wl; flies = bestL.fl; exit = bestL.ex; body = bestL.bd.map(p => p.slice());
    eaten = flies.map(() => false); hist = []; moves = 0; state = 'play'; face = [body[0][0] - body[1][0], body[0][1] - body[1][1]];
    S = Math.floor(Math.min((CW - 20) / W, (CH - 30) / H)); ox = (CW - S * W) / 2; oy = (CH - S * H) / 2;
  }
  function step(k) {
    if (state !== 'play') return; const d = DIR[k]; if (!d) return;
    const hx = body[0][0] + d[0], hy = body[0][1] + d[1];
    const blocked = () => { bump = 180; face = d; snd(140, .08, 'sawtooth', .04); buzz(20); };
    if (hx < 0 || hy < 0 || hx >= W || hy >= H || wall.has(K(hx, hy))) return blocked();
    const fi = flies.findIndex((f, i) => !eaten[i] && f[0] === hx && f[1] === hy);
    const rest = fi >= 0 ? body : body.slice(0, -1);
    if (rest.some(p => p[0] === hx && p[1] === hy)) return blocked();
    const isExit = hx === exit[0] && hy === exit[1], allEaten = eaten.every(Boolean) || (fi >= 0 && eaten.filter(e => !e).length === 1);
    if (isExit && !allEaten) return blocked();
    hist.push({ body: body.map(p => p.slice()), eaten: eaten.slice(), face });
    body = [[hx, hy], ...rest]; face = d; moves++; anim = 1;
    if (fi >= 0) { eaten[fi] = true; chord([659, 880], 50, .08); buzz(20); fx.burst(ox + hx * S + S / 2, oy + hy * S + S / 2, '#a3e635', 14, 2.5); fx.text(ox + hx * S + S / 2, oy + hy * S, 'Miam !', '#d9f99d', 16); }
    else snd(330 + body.length * 20, .03, 'triangle', .03);
    if (isExit) {
      state = 'win'; chord([523, 659, 784, 1047, 1319], 80, .15); buzz(80);
      fx.burst(ox + hx * S + S / 2, oy + hy * S + S / 2, '#facc15', 30, 3.5);
      g.score = lvl; hud();
      show('lizard', 'Niveau ' + lvl + ' réussi !', moves + ' déplacements<span class="mb">' + btn('next', 'Niveau suivant') + '</span>');
    }
  }
  const g = G.lizard = {
    score: 0, key: 'lizard', app: true, title: 'Lézard', labels: ['', ''], ctrl: 'bar',
    bar: [['map', '🗺'], ['undo', '↶ Annuler'], ['new', 'Recommencer']], cv: c,
    hudText: () => 'Niveau ' + lvl,
    help: 'Glisse le doigt (ou touche une case à côté de la tête) pour avancer. Mange toutes les mouches puis entre dans le terrier. Attention : le lézard grandit à chaque mouche et ne peut pas se traverser !',
    reset() { gen(); g.score = lvl; hide('lizard'); hud(); },
    input(k) {
      if (k === 'map') { levelMap('Lézard · niveaux', lvl, st.get('lizlvl') || 1, n => { lvl = n; g.reset(); }); return; }
      if (k === 'new') { gen(); hide('lizard'); snd(440, .06); return; }
      if (k === 'undo') { if (state === 'play' && hist.length) { const h = hist.pop(); body = h.body; eaten = h.eaten; face = h.face; moves--; snd(400, .08, 'triangle', .05, -150); } return; }
      if (DIR[k]) step(k);
    },
    onBtn(m) { if (m === 'next') { lvl++; if (lvl > (st.get('lizlvl') || 1)) st.set('lizlvl', lvl); g.reset(); snd(520, .08); } },
    pd(p) { t0 = p; },
    pu(p) {
      if (!t0) return; const dx = p.x - t0.x, dy = p.y - t0.y; t0 = null;
      if (Math.hypot(dx, dy) > 22) { step(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); return; }
      const cx = Math.floor((p.x - ox) / S), cy = Math.floor((p.y - oy) / S), hx = body[0][0], hy = body[0][1];
      const ddx = cx - hx, ddy = cy - hy;
      if (Math.abs(ddx) + Math.abs(ddy) === 0) return;
      step(Math.abs(ddx) >= Math.abs(ddy) ? (ddx > 0 ? 'right' : 'left') : (ddy > 0 ? 'down' : 'up'));
    },
    tick(dt) { if (anim > 0) anim = Math.max(0, anim - dt / 120); if (bump > 0) bump -= dt; },
    draw(dt) {
      const T = performance.now();
      x.clearRect(0, 0, CW, CH);
      for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
        const X = ox + xx * S, Y = oy + yy * S;
        x.fillStyle = (xx + yy) % 2 ? '#4d7c0f' : '#57891a'; x.fillRect(X, Y, S, S);
      }
      // terrier
      const open = eaten.every(Boolean), ex = ox + exit[0] * S + S / 2, ey = oy + exit[1] * S + S / 2;
      x.fillStyle = '#3b2512'; x.beginPath(); x.ellipse(ex, ey + S * .05, S * .42, S * .34, 0, 0, 7); x.fill();
      x.fillStyle = open ? '#0c0a09' : '#1c130b'; x.beginPath(); x.ellipse(ex, ey + S * .08, S * .3, S * .22, 0, 0, 7); x.fill();
      if (open) { x.strokeStyle = 'rgba(250,204,21,' + (.5 + .4 * Math.sin(T / 200)) + ')'; x.lineWidth = 3; x.beginPath(); x.ellipse(ex, ey + S * .05, S * .45, S * .37, 0, 0, 7); x.stroke(); }
      // rochers
      wall.forEach(k => {
        const [xx, yy] = k.split(',').map(Number), X = ox + xx * S, Y = oy + yy * S;
        x.fillStyle = '#57534e'; x.beginPath(); x.roundRect(X + S * .08, Y + S * .12, S * .84, S * .8, S * .3); x.fill();
        x.fillStyle = '#78716c'; x.beginPath(); x.roundRect(X + S * .16, Y + S * .14, S * .6, S * .38, S * .2); x.fill();
      });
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
      const pts = body.map(p => [ox + p[0] * S + S / 2, oy + p[1] * S + S / 2]);
      const bx = bump > 0 ? face[0] * Math.sin(bump / 180 * Math.PI) * S * .1 : 0, by = bump > 0 ? face[1] * Math.sin(bump / 180 * Math.PI) * S * .1 : 0;
      pts[0] = [pts[0][0] + bx, pts[0][1] + by];
      x.lineCap = 'round'; x.lineJoin = 'round';
      // queue effilée
      const tl = pts[pts.length - 1], tp = pts[pts.length - 2] || tl, tdx = tl[0] - tp[0], tdy = tl[1] - tp[1], tn = Math.hypot(tdx, tdy) || 1;
      x.strokeStyle = '#15803d'; x.lineWidth = S * .22; x.beginPath(); x.moveTo(tl[0], tl[1]); x.lineTo(tl[0] + tdx / tn * S * .45, tl[1] + tdy / tn * S * .45); x.stroke();
      x.strokeStyle = '#166534'; x.lineWidth = S * .62; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
      x.strokeStyle = '#22c55e'; x.lineWidth = S * .5; x.stroke();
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
      const [hx, hy] = pts[0], a = Math.atan2(face[1], face[0]);
      x.save(); x.translate(hx, hy); x.rotate(a);
      x.fillStyle = '#16a34a'; x.beginPath(); x.ellipse(S * .06, 0, S * .4, S * .3, 0, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(S * .12, -S * .16, S * .1, 0, 7); x.arc(S * .12, S * .16, S * .1, 0, 7); x.fill();
      x.fillStyle = '#111'; x.beginPath(); x.arc(S * .15, -S * .16, S * .05, 0, 7); x.arc(S * .15, S * .16, S * .05, 0, 7); x.fill();
      if (Math.sin(T / 400) > .7) { x.strokeStyle = '#f43f5e'; x.lineWidth = S * .05; x.beginPath(); x.moveTo(S * .42, 0); x.lineTo(S * .6, 0); x.lineTo(S * .66, -S * .05); x.moveTo(S * .6, 0); x.lineTo(S * .66, S * .05); x.stroke(); }
      x.restore();
      // compteur
      x.textAlign = 'left'; x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '700 13px Rubik,sans-serif';
      x.fillText('Mouches : ' + eaten.filter(Boolean).length + '/' + flies.length + '   Coups : ' + moves, ox, oy - 8);
      fx.draw(x, dt);
    }
  };
}
