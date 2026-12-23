// node sim.mjs <bundle> <niveaux ex 1,2,3> <essais> <profil>
const [,, bundle, lv = '1', N = 100, prof = 'moyen', dbg] = process.argv;
let seed = 1; const R = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
Math.random = R; let botSeed = 9; const BR = () => { botSeed = (botSeed * 16807) % 2147483647; return botSeed / 2147483647; }; const gauss = () => Math.sqrt(-2 * Math.log(BR() + 1e-9)) * Math.cos(6.283 * BR());
const mk = () => { const f = function () {}; const st = {}; return new Proxy(f, { get(_, k) { if (k in st) return st[k]; if (k === Symbol.toPrimitive) return () => 0; if (k === 'width' || k === 'height') return 400; if (k === 'querySelectorAll') return () => []; if (k === 'data' ) return st.data = new Uint8ClampedArray(4); if (k === 'then' || k === 'dataset') return undefined; if (k === 'forEach') return () => {}; if (k === Symbol.iterator) return undefined; return st[k] = mk(); }, set(_, k, v) { st[k] = v; return true; }, apply() { return mk(); }, construct() { return mk(); } }); };
globalThis.window = globalThis; globalThis.addEventListener = globalThis.removeEventListener = () => {}; globalThis.innerWidth = 400; globalThis.innerHeight = 700;
globalThis.document = mk(); globalThis.localStorage = { getItem: () => null, setItem() {} }; globalThis.matchMedia = () => ({ matches: true, addEventListener() {} }); globalThis.fetch = () => Promise.reject(1);
Object.defineProperty(globalThis, 'navigator', { value: { language: 'fr', languages: ['fr'] }, configurable: true }); globalThis.location = { href: 'http://x/', search: '', hash: '' };
globalThis.__fauxRendu = function () { return mk(); };
let cb = null, clock = 0; globalThis.requestAnimationFrame = f => { cb = f; return 1; }; globalThis.cancelAnimationFrame = () => {}; Object.defineProperty(performance, 'now', { value: () => clock });
const { launch } = await import(bundle); launch({ sound: false }); await new Promise(r => setTimeout(r, 200)); while (!cb) await new Promise(r => setTimeout(r, 100));
const K = globalThis.__tk, yAt = (g, x) => g.yL + (g.yR - g.yL) * (x - g.x0) / (g.x1 - g.x0);
const P = { moyen: { sig: .07, look: .8, react: .22 }, bon: { sig: .035, look: .97, react: .15 }, debutant: { sig: .11, look: .6, react: .3 } }[prof];
const step = () => { clock += 1000 / 60; const f = cb; f(clock); };
const floorOf = (L, x, y) => L.girders.filter(g => x >= g.x0 && x <= g.x1 && Math.abs(yAt(g, x) - y) < .5)[0];
function plan(L) { // plus court chemin vers le but : distance de chaque poutre
  const G = L.girders, D = new Map(), via = new Map(); const goal = G.find(g => g.kind === 'goal'); if (goal) D.set(goal, 0);
  for (let it = 0; it < 20; it++) for (const l of L.ladders) { if (l.broken) continue; const a = floorOf(L, l.x, l.yb), b = floorOf(L, l.x, l.yt); if (!a || !b) continue; if (D.has(b) && (!D.has(a) || D.get(a) > D.get(b) + 1)) { D.set(a, D.get(b) + 1); via.set(a, l); } }
  return { D, via };
}
function run(n) {
  K.lives = 3; K.start(n); K.lives = 1; globalThis.__cause = null; const L = K.L, pl = plan(L);
  let jumpAt = null, seen = new Map(), commit = false, T = 0, maxY = 0, stuck = 0, back = 0;
  for (; T < 240 * 60; T++) {
    const H = K.H, I = K.input; I.l = I.r = I.u = I.d = 0; maxY = Math.max(maxY, H.y);
    if (K.mode === 'win') return { win: 1, y: maxY, s: T / 60, swat: 0 }; if (K.mode !== 'play') { const c = globalThis.__cause || (K.bonus <= 0 ? 'temps' : 'chute'); return { win: 0, y: H.y, x: H.x, cause: c, hm: H.pm, s: T / 60 }; }
    H.pm = H.mode === 'dead' ? H.pm : H.mode;
    const foes = K.barrels.map(b => { const vx = b.mode === 'roll' ? b.dir * L.barrelSpeed + (0) : b.vx || 0; return { o: b, x: b.x, y: b.y, vx, m: b.mode, r: .55 }; }).concat(K.crabs.map(c => ({ o: c, x: c.x, y: c.y, vx: c.mode === 'walk' ? c.dir * c.sp : 0, m: c.mode === 'lad' ? 'lad' : 'roll', r: .35 })), K.springs.map(s => ({ o: s, x: s.x, y: s.y, vx: s.vx, m: 'fall', r: .4 })));
    if (H.mode === 'climb') { if (K.kick && K.kickCd <= 0 && foes.some(f => Math.abs(f.x - H.x) < 1.4 && f.y > H.y && f.y - H.y < 2)) K.kick();
      const l = H.lad, over = foes.find(f => f.m === 'lad' && f.o.lad === l && f.y > H.y - .2 && f.y - H.y < 4);
      const cross = foes.find(f => f.m === 'roll' && Math.abs(f.y - l.yt) < 1.2 && l.yt - H.y < 2.6 && l.yt - H.y > 1.25 && Math.abs(f.x - l.x) < 3.2 && (l.x - f.x) * f.vx > -.8);
      if (over && !(H.swat > 0) && BR() < .999) I.d = 1; else if (cross && !(H.swat > 0) && commit) { if (l.yt - H.y < 1.9) I.d = 1; } else I.u = 1;
    } else if (H.mode === 'walk') {
      const g = floorOf(L, H.x, H.y); let tx = H.x, lad = null;
      if (L.type === 'rivets') {
        const rv = K.rivets.filter(r => r.on && Math.abs(r.y - H.y) < .5).sort((a, b) => Math.abs(a.x - H.x) - Math.abs(b.x - H.x))[0];
        if (rv) { tx = rv.x; } else { const c = L.ladders.filter(l => !l.broken && Math.abs(l.yb - H.y) < .5 && !K.holes.some(h => Math.abs(h.y - H.y) < .5 && (h.x - l.x) * (h.x - H.x) < 0)); lad = c.sort((a, b) => Math.abs(a.x - H.x) - Math.abs(b.x - H.x))[0] || L.ladders.find(l => Math.abs(l.yb - H.y) < .5); tx = lad ? lad.x : H.x; }
      } else if (L.type === 'ascenseurs') {
        const onLift = !g; if (onLift) { const lf = L.lifts[0]; tx = 5; if (H.y > 27.9) tx = 5; } else if (H.y > 28 && H.y < 29) { lad = L.ladders.find(l => l.yb === 28.5 && l.yt === 33); tx = lad.x; }
        else if (H.y < 15) { lad = pl.via.get(g) || L.ladders.find(l => l.x === 1.5 && Math.abs(l.yb - H.y) < .6); tx = lad ? lad.x : 1.5; }
        else { tx = 2.85; if (H.x > 2.6) { const lf = L.lifts[0]; for (let k = 0; k < lf.n; k++) { const y = K.liftY(lf, k), yl = y + lf.speed * .62; if (yl < H.y + .1 && yl > H.y - .9 && y < H.y + .2) { I.r = 1; K.jump(); } } } }
      } else if (g) { lad = pl.via.get(g); if (lad) tx = lad.x; if (g.kind === 'goal') tx = L.goal.x; }
      let dir = Math.abs(tx - H.x) > .25 ? Math.sign(tx - H.x) : 0;
      // menaces au même étage
      let th = null, bt = 9; const up = H.swat > 0 ? [] : foes;
      for (const f of up) { if (f.m === 'lad' || Math.abs(f.y - H.y) > 2) continue; if (!seen.has(f.o)) seen.set(f.o, { t0: T, e: gauss() * P.sig }); if ((T - seen.get(f.o).t0) / 60 < P.react) continue; const dx = f.x - H.x, rel = f.vx - dir * 5.2, tt = -dx / (rel || 1e-6); const app = f.vx * dx < 0; if (app && tt > 0 && tt < bt) { bt = tt; th = f; } else if (!app && Math.abs(dx) < 2.2 && dir * dx > 0) { dir = 0; } }
      if (th) { const e = seen.get(th.o), dx = th.x - H.x, side = Math.sign(dx);
        if (dir !== side && Math.abs(dx) < 4.5) dir = side; // on saute toujours vers le tonneau
        const rel = Math.abs(th.vx - dir * 5.2), tt = Math.abs(dx) / rel; if (tt < .335 + e.e) { K.jump(); seen.set(th.o, { t0: T, e: gauss() * P.sig }); } }
      if (K.kick && K.kickCd <= 0 && !(H.swat > 0)) { const f = foes.find(f => Math.abs(f.y + f.r - H.y - 1) < 1.5 && (f.x - H.x) * H.face > 0 && Math.abs(f.x - H.x) < 2 && f.vx * (f.x - H.x) < 0); if (f && BR() < .5) K.kick(); }
      // au pied de l'échelle : regarder avant de monter
      if (lad && Math.abs(H.x - lad.x) < .45 && Math.abs(H.y - lad.yb) < .5 && !(H.swat > 0 && !K.kick)) {
        const h = lad.yt - lad.yb, tc = h / 3.8; const bad = foes.some(f => (f.m === 'lad' && f.o.lad === lad) || (f.m === 'roll' && Math.abs(f.y - lad.yt) < 1.5 && (() => { const ta = (lad.x - f.x) / (f.vx || 1e-6); return ta > tc - .9 - (tc) * 0 && ta < tc + .35 || (ta > -.1 && ta < tc && f.o.dir != null && !f.o.legs && ta < 1.2); })()));
        if (stuck === 0) commit = BR() < P.look; stuck++;
        if (!bad || !commit) { I.u = 1; } dir = I.u ? 0 : dir;
      } else stuck = 0;
      if (dir && K.holes.some(h => Math.abs(h.y - H.y) < .3 && (h.x - H.x) * dir > 0 && Math.abs(h.x - H.x) < .8 + BR() * .3) && !(K.holes.some(h => h.neuf && Math.abs(h.x - H.x) < .6))) { if (H.swat > 0) dir = 0; else K.jump(); }
      if (dir > 0) I.r = 1; if (dir < 0) I.l = 1;
    }
    step();
  }
  return { win: 0, y: maxY, cause: 'bloqué', s: 240 };
}
for (const n of lv.split(',').map(Number)) {
  const res = []; for (let i = 0; i < +N; i++) { seed = i * 77 + 5; botSeed = i * 131 + 7; for (let k = 0; k < 200 && K.mode === 'win'; k++) step(); res.push(run(n)); }
  const L = K.L, w = res.filter(r => r.win).length, c = {}, e = {}; for (const r of res) if (!r.win) { c[r.cause] = (c[r.cause] || 0) + 1; const ys = [...new Set(L.girders.map(g => Math.round((g.yL + g.yR) / 2 * 2) / 2))].sort((a, b) => a - b); let f = 0; ys.forEach((y, i) => { if (r.y > y - 1) f = i; }); e[f] = (e[f] || 0) + 1; }
  console.log(`niveau ${n} ${L.type} [${prof}] réussite par vie ${(w / res.length * 100).toFixed(0)} % · morts par étage(0=sol)`, JSON.stringify(e), '· causes', JSON.stringify(c), '· durée moy', (res.reduce((a, r) => a + r.s, 0) / res.length).toFixed(0) + 's');
  if (dbg) console.log(res.slice(0, 12).map(r => JSON.stringify(r)).join('\n'));
}
process.exit(0);
