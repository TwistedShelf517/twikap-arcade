import { t as _T_ } from '../../i18n.js';
// TONGKITONG — génération des niveaux (4 types qui tournent, de plus en plus durs)
export const TYPES = ['plage', 'jetee', 'ascenseurs', 'rivets'];
export const TYPE_NAMES = { plage: _T_('La Plage'), jetee: _T_('La Jetée'), ascenseurs: _T_('Les Ascenseurs'), rivets: _T_('Les Rivets') };
export const WORLD_W = 26;

export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const yAt = (g, x) => g.yL + (g.yR - g.yL) * (x - g.x0) / (g.x1 - g.x0);
export { yAt };

export function genLevel(lvl, o = {}) {
  const type = o.type || TYPES[(lvl - 1) % 4], tier = o.tier != null ? o.tier : Math.floor((lvl - 1) / 4), r = rng((o.seed || lvl) * 7919 + 3);
  const e = tier * 4 + (lvl - 1) % 4, m = Math.min(1, e / 28); // m : difficulté, de 0 (niveau 1) à 1 (niveau 29), montée douce
  const L = { type, lvl, tier, bossV: tier % 4, girders: [], lifts: [], ladders: [], items: [], rivets: [], crabs: 0, springs: false, bucket: null,
    throwT: 4.1 - m * 2.6, barrelSpeed: 3.5 + m * 3.1, ladderP: .1 + m * .3, wildP: e < 4 ? 0 : .02 + m * .16, time: 6000 };
  const lad = (x, gb, gt, broken) => L.ladders.push({ x, yb: yAt(gb, x), yt: yAt(gt, x), broken: !!broken });
  const jitter = (a, b) => a + (b - a) * r();

  if (type === 'plage') {
    const G = [
      { x0: 0, x1: 26, yL: 0, yR: .8 },
      { x0: 0, x1: 24, yL: 5.9, yR: 5.1 },
      { x0: 2, x1: 26, yL: 10.3, yR: 11.1 },
      { x0: 0, x1: 24, yL: 16.3, yR: 15.5 },
      { x0: 2, x1: 26, yL: 20.7, yR: 21.5 },
      { x0: 0, x1: 20, yL: 26.6, yR: 26.1 },
      { x0: 8.5, x1: 15.5, yL: 31.4, yR: 31.4, kind: 'goal' },
    ];
    L.girders = G;
    lad(jitter(18, 21), G[0], G[1]); lad(jitter(8, 11), G[0], G[1], true);
    lad(jitter(3.5, 6), G[1], G[2]); lad(jitter(12, 16), G[1], G[2], tier < 1 || r() < .5);
    lad(jitter(18, 21), G[2], G[3]); lad(jitter(7, 10), G[2], G[3], true);
    lad(jitter(4, 7), G[3], G[4]); lad(jitter(13, 17), G[3], G[4], r() < .6);
    lad(jitter(16, 18.5), G[4], G[5]); lad(jitter(9, 11), G[4], G[5], true);
    lad(12, G[5], G[6]);
    L.boss = { x: 3.2, y: yAt(G[5], 3.2) }; L.goal = { x: 12, y: 31.4 }; L.start = { x: 6, y: 0 + .8 * 6 / 26 }; L.bucket = { x: 1.2, y: 0 };
    L.items.push({ k: 'swat', x: jitter(14, 18), y: yAt(G[1], 16) + 2.2 }, { k: 'swat', x: jitter(5, 8), y: yAt(G[3], 6) + 2.2 });
    L.crabs = 0;
  } else if (type === 'jetee') {
    const ys = [0, 6, 11.5, 17, 22.5, 28];
    L.girders.push({ x0: 0, x1: 26, yL: 0, yR: 0 });
    L.girders.push({ x0: 0, x1: 11, yL: 6, yR: 6, cv: 2.2 }, { x0: 14, x1: 26, yL: 6, yR: 6, cv: -2.2 });
    L.girders.push({ x0: 0, x1: 26, yL: 11.5, yR: 11.5, cv: 0 });
    L.girders.push({ x0: 0, x1: 11, yL: 17, yR: 17, cv: -2.6 }, { x0: 14, x1: 26, yL: 17, yR: 17, cv: 2.6 });
    L.girders.push({ x0: 1, x1: 25, yL: 22.5, yR: 22.5, cv: 0 });
    L.girders.push({ x0: 3, x1: 23, yL: 28, yR: 28 });
    L.girders.push({ x0: 9.5, x1: 16.5, yL: 32.6, yR: 32.6, kind: 'goal' });
    const g = L.girders, byY = y => g.filter(q => q.yL === y);
    const at = (y, x) => byY(y).find(q => x >= q.x0 && x <= q.x1);
    const ld = (x, y0, y1, br) => { const a = at(y0, x), b = at(y1, x); if (a && b) lad(x, a, b, br); };
    ld(3, 0, 6); ld(23, 0, 6); ld(12.5, 0, 6, true);
    ld(8, 6, 11.5); ld(18, 6, 11.5);
    ld(2.5, 11.5, 17); ld(23.5, 11.5, 17); ld(13, 11.5, 17, true);
    ld(9, 17, 22.5); ld(17, 17, 22.5);
    ld(5, 22.5, 28); ld(21, 22.5, 28); ld(13, 28, 32.6);
    // les tapis changent de sens régulièrement
    L.flip = 7 - Math.min(3, tier);
    L.boss = { x: 5, y: 28 }; L.goal = { x: 13, y: 32.6 }; L.start = { x: 2, y: 0 }; L.bucket = { x: 13, y: 0 };
    L.items.push({ k: 'swat', x: 20, y: 13.7 }, { k: 'swat', x: 4, y: 24.7 });
    L.crabs = 2 + Math.min(3, tier); L.throwT *= 1.25;
  } else if (type === 'ascenseurs') {
    L.girders.push({ x0: 0, x1: 4, yL: 0, yR: 0 }, { x0: 22, x1: 26, yL: 0, yR: 0 });
    L.girders.push({ x0: 0, x1: 3, yL: 8, yR: 8 }, { x0: 0, x1: 3, yL: 16, yR: 16 });
    L.girders.push({ x0: 9, x1: 12, yL: 6, yR: 6 }, { x0: 9, x1: 12, yL: 12, yR: 12 }, { x0: 9, x1: 12, yL: 18, yR: 18 });
    L.girders.push({ x0: 16.5, x1: 19.5, yL: 10, yR: 10 }, { x0: 16.5, x1: 19.5, yL: 20, yR: 20 });
    L.girders.push({ x0: 22, x1: 26, yL: 14, yR: 14 }, { x0: 21, x1: 26, yL: 24, yR: 24 });
    L.girders.push({ x0: 0, x1: 21, yL: 28.5, yR: 28.5 }, { x0: 2, x1: 8, yL: 33, yR: 33, kind: 'goal' });
    const g = L.girders, f = (x, y) => g.find(q => q.yL === y && x >= q.x0 && x <= q.x1);
    lad(1.5, f(1.5, 0), f(1.5, 8)); lad(1.5, f(1.5, 8), f(1.5, 16));
    lad(24, f(24, 0), f(24, 14)); lad(24, f(24, 14), f(24, 24)); lad(23, f(23, 24), f(23, 28.5) || { x0: 0, x1: 26, yL: 28.5, yR: 28.5 });
    lad(10.5, f(10.5, 12), f(10.5, 18)); lad(18, f(18, 10), f(18, 20));
    lad(5, f(5, 28.5), f(5, 33));
    const sp = 2.4 + tier * .4;
    L.lifts.push({ x0: 4.6, x1: 7.6, ymin: -1, ymax: 30, speed: sp, n: 4 });
    L.lifts.push({ x0: 13, x1: 16, ymin: -1, ymax: 30, speed: -sp, n: 4 });
    L.boss = { x: 14, y: 28.5 }; L.goal = { x: 5, y: 33 }; L.start = { x: 1.5, y: 0 };
    L.items.push({ k: 'swat', x: 10.5, y: 8.2 }, { k: 'swat', x: 1.5, y: 18.2 });
    L.springs = true; L.throwT = Math.max(1.4, 3 - tier * .4); L.crabs = Math.min(2, tier);
  } else {
    const ys = [0, 6, 12, 18, 24];
    for (let i = 0; i < ys.length; i++) {
      if (i === 0) { L.girders.push({ x0: 0, x1: 26, yL: 0, yR: 0 }); continue; }
      L.girders.push({ x0: 1, x1: 25, yL: ys[i], yR: ys[i] });
      L.rivets.push({ x: 7.5, y: ys[i] }, { x: 18.5, y: ys[i] });
    }
    L.girders.push({ x0: 6, x1: 20, yL: 29, yR: 29, kind: 'boss' });
    const g = L.girders, f = (x, y) => g.find(q => q.yL === y && x >= q.x0 && x <= q.x1);
    for (let i = 0; i < ys.length - 1; i++) { const a = ys[i], b = ys[i + 1]; for (const x of i % 2 ? [3, 13, 23] : [4.5, 21.5]) lad(x, f(x, a), f(x, b)); }
    L.boss = { x: 13, y: 29 }; L.goal = null; L.start = { x: 3, y: 0 };
    L.items.push({ k: 'swat', x: 13, y: 8.2 }, { k: 'swat', x: 13, y: 20.2 });
    L.crabs = 3 + Math.min(4, tier); L.throwT = 99;
  }
  // basket à casser les tonneaux : au 1er étage, gardée jusqu'à la fin du niveau (deux places possibles sur la Jetée, une seule basket)
  const bk = { plage: [[10, 1]], jetee: [[5.5, 1], [20.5, 2]], ascenseurs: [[2.4, 2]], rivets: [[10.5, 1]] }[type];
  for (const [x, i] of bk) L.items.push({ k: 'basket', x, y: yAt(L.girders[i], x) + 1.1 });
  // pièces le long des poutres
  for (const g of L.girders) { if (g.kind) continue; const n = Math.floor((g.x1 - g.x0) / 5); for (let k = 0; k < n; k++) { if (r() < .55) { const x = g.x0 + 2 + k * 5 + r() * 2; if (x < g.x1 - 1) L.items.push({ k: 'coin', x, y: yAt(g, x) + 1.1 }); } } }
  if (r() < .7) { const g = L.girders[2 + (r() * (L.girders.length - 4) | 0)]; if (g && !g.kind) L.items.push({ k: 'bonus', x: (g.x0 + g.x1) / 2, y: yAt(g, (g.x0 + g.x1) / 2) + 1.2 }); }
  return L;
}
