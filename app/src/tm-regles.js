// Règles de TwikapMaster, partagées : le serveur (worker/index.js) décide avec, et l'appli s'en sert pour continuer à jouer sans réseau.
// Rien n'est recopié ailleurs : la même action, à la même heure et avec le même hasard, donne toujours le même résultat des deux côtés.
// Les données gardent la forme de la base (Firestore) : { integerValue: '12' }, { stringValue: 'abc' }.
const iv = n => ({ integerValue: String(n | 0) }), ivL = n => ({ integerValue: String(Math.floor(n)) }), sv = s => ({ stringValue: String(s) });
const ival = (f, k) => (f && f[k] && +f[k].integerValue) || 0, str = (f, k) => (f && f[k] && f[k].stringValue) || '';
export function paris(t) {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t)).map(x => [x.type, x.value]));
    return { d: p.year + '-' + p.month + '-' + p.day, h: +p.hour, m: +p.minute, s: +p.second };
  } catch (e) { const d = new Date(t + 3600e3); return { d: d.toISOString().slice(0, 10), h: d.getUTCHours(), m: d.getUTCMinutes(), s: d.getUTCSeconds() }; }
}
// 5 tours de 0 h à 12 h, 5 tours de 12 h à minuit (heure de Paris) ; le compteur du Super Twist repart à zéro à minuit
export function clockNow(t) { const p = paris(t); return { day: p.d, half: p.d + (p.h < 12 ? 'a' : 'b'), next: t + ((p.h < 12 ? 12 : 24) - p.h) * 3600e3 - p.m * 60e3 - p.s * 1e3 }; }
export const TM = {
  max: 50, reg: 12 * 60e3, bets: [1, 2, 3, 5, 10], xcap: 200, rate: 10, // (100 × échelle) pièces = 10 Éclats, 200 Éclats max par jour
  sym: ['coin', 'bag', 'chest', 'hammer', 'mask', 'shield', 'bolt'], w: [30, 16, 6, 14, 10, 12, 12],
  small: { coin: 25, bag: 60, chest: 150 }, three: { coin: 300, bag: 1200, chest: 4000 }, // × échelle du village
  // 40 décors ; chacun revient 5 fois → 200 villages
  vil: ['Village des Tongs', 'Port Pixel', 'Cité Néon', 'Désert d’Ambre', 'Pic Glacé', 'Jungle Turquoise', 'Île Volcan', 'Station Lunaire',
    'Ferme Joyeuse', 'Château Royal', 'Fête Foraine', 'Récif Corail', 'Far West', 'Village Viking', 'Empire du Soleil', 'Pyramides',
    'Forêt Enchantée', 'Ville Fantôme', 'Studio Ciné', 'Cité Pirate', 'Pôle Nord', 'Safari', 'Labo Secret', 'Rome Antique',
    'Village Gourmand', 'Stade Champion', 'Cité Steampunk', 'Monde Sous-Marin', 'Montagne Zen', 'Planète Dino', 'Cirque Magique', 'Village Halloween',
    'Carnaval', 'Rallye Turbo', 'Royaume des Glaces', 'Archipel Tropical', 'Cité du Futur', 'Temple Perdu', 'Nuage Céleste', 'Palais d’Or'],
  foes: ['Capitaine Mouette', 'Baronne Cactus', 'Roi Crabe', 'Mamie Tornade', 'Docteur Patate', 'Lady Comète', 'Sergent Noix', 'Pirate Biscotte'],
  open: 40,                 // villages jouables pour l'instant ; au-delà : « À venir » (difficulté à venir)
  stars: 5,                 // étoiles par bâtiment (5 bâtiments → 25 étapes par village)
  slot: 6 * 3600e3,         // un événement toutes les 6 h
  ev: ['gold', 'raid', 'attack', 'build', 'cards'],
  bot: 3 * 3600e3,          // les voisins peuvent t'attaquer toutes les 3 h (1 chance sur 2)
  cs: [1, 1, 2, 2, 3, 3, 4, 4, 5], cfull: 100, // étoiles des 9 cartes d'une série ; série complète → +100 tours (+20 par série suivante)
  ser: 20,                  // 20 séries de 9 cartes, débloquées au fil des villages (voir tmUnl)
  // coffres payés en Éclats : nombre de cartes, étoiles minimum pour la 1re carte, chances par étoile (1 à 5)
  // les ★★★★★ ne sortent que du coffre magique (gagné tous les 10 villages ou acheté)
  chests: { bois: { e: 20, n: 2, min: 0, w: [60, 28, 10, 2, 0] }, or: { e: 60, n: 3, min: 3, w: [22, 33, 30, 15, 0] }, magie: { e: 150, n: 4, min: 4, w: [8, 17, 30, 28, 17] } },
  vbox: 65,                 // fin de village : % de chances d'avoir un coffre en bois (sinon en or) ; tous les 10 villages : coffre magique
  nmax: 10,                 // coffres achetables d'un coup
  packs: [[25, 30], [80, 80], [250, 200]], // tours, Éclats
  daily: 15,                // tours offerts chaque jour
  cap: 1000,                // tours max (achats et récompenses)
};
// ajoute n tours sans dépasser le plafond, et sans jamais retirer ceux qui sont déjà là (tours achetés au-dessus du plafond)
export const tmPlus = (s, n) => Math.max(s, Math.min(TM.cap, s + n));
export const tmUnl = lv => Math.min(TM.ser, 1 + Math.ceil(lv / 2)); // séries débloquées : 2 au village 1, puis 1 de plus tous les 2 villages
export const tmNC = () => TM.ser * 9;
const tmVBox = (done, u32) => done % 10 === 0 ? 'magie' : u32() % 100 < TM.vbox ? 'bois' : 'or';
const tmSc = lv => Math.max(1, Math.round(Math.pow(lv, 1.3))); // échelle des gains et des prix en pièces
const tmCost = (lv, i, k) => Math.round(60 * Math.pow(lv, 1.35) * (1 + i * 0.25) * (k + 1) / 10) * 10;
const tmHash = n => { let h = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
// ordre mélangé des 5 événements, renouvelé tous les 5 créneaux, sans jamais deux fois le même d'affilée
const tmPerm = q => { const o = [0, 1, 2, 3, 4]; for (let i = 4; i > 0; i--) { const j = tmHash(q * 7 + i) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const tmOrd = q => { const o = tmPerm(q); if (o[0] === tmPerm(q - 1)[4]) [o[0], o[1]] = [o[1], o[0]]; return o; };
function tmEvent(t) {
  const sl = Math.floor(t / TM.slot), at = k => TM.ev[tmOrd(Math.floor(k / 5))[((k % 5) + 5) % 5]];
  return { id: at(sl), end: (sl + 1) * TM.slot, next: at(sl + 1) };
}
export const tmList = (f, k, n) => { const a = (str(f, k) || '').split(',').map(x => +x || 0); while (a.length < n) a.push(0); return a.slice(0, n); };
export function tmLog(f) { try { const l = JSON.parse(str(f, 'lg') || '[]'); return Array.isArray(l) ? l.slice(-8) : []; } catch (_) { return []; } }
// u32 : source de hasard (entier de 32 bits) ; celle du serveur en ligne, une suite préparée par le serveur hors ligne
function pick(odds, u32) {
  const tot = odds.reduce((a, b) => a + b, 0), r = u32() / 4294967296 * tot;
  let acc = 0; for (let i = 0; i < odds.length; i++) { acc += odds[i]; if (r < acc) return i; } return odds.length - 1;
}
export function tmView(f, t, c) {
  let s = f.s ? ival(f, 's') : TM.max, st = +((f.st && f.st.integerValue) || t);
  if (s < TM.max) { const n = Math.floor((t - st) / TM.reg); if (n > 0) { s = Math.min(TM.max, s + n); st = s >= TM.max ? t : st + n * TM.reg; } } else st = t;
  const lv = ival(f, 'vl') || 1, bl = tmList(f, 'b', 5), dm = tmList(f, 'dm', 5), ev = tmEvent(t), disc = ev.id === 'build' ? 0.75 : 1;
  const xd = str(f, 'xk') === c.day ? ival(f, 'xn') : 0, k10 = x => Math.round(x / 10) * 10, sc = tmSc(lv);
  return { c: ival(f, 'c'), s, st, next: s >= TM.max ? 0 : st + TM.reg, max: TM.max, sh: ival(f, 'sh'), lv, b: bl, dm, stars: TM.stars,
    soon: lv > TM.open, vi: (lv - 1) % TM.vil.length, vr: Math.floor((lv - 1) / TM.vil.length) + 1, vname: TM.vil[(lv - 1) % TM.vil.length],
    costs: bl.map((k, i) => k >= TM.stars || dm[i] ? 0 : k10(tmCost(lv, i, k) * disc)),
    rep: bl.map((k, i) => dm[i] && k > 0 ? k10(tmCost(lv, i, k - 1) * 0.4 * disc) : 0),
    xleft: Math.max(0, TM.xcap - xd), rate: TM.rate, cpp: 100 * sc, bets: TM.bets, spins: ival(f, 'ts'),
    ev, cd: tmList(f, 'cd', tmNC()), sr: ival(f, 'sr'), cs: TM.cs, cfull: TM.cfull, ser: TM.ser, unl: tmUnl(lv), nmax: TM.nmax, vbox: TM.vbox, chests: Object.fromEntries(Object.entries(TM.chests).map(([k, x]) => [k, { e: x.e, n: x.n, min: x.min, w: x.w }])), packs: TM.packs,
    daily: str(f, 'dk') !== c.day, dnext: c.half.endsWith('a') ? c.next + 12 * 3600e3 : c.next, dgift: TM.daily, log: tmLog(f) };
}
// tire n cartes d'un coffre ; la première a au moins « min » étoiles
// (série au hasard parmi les « unl » séries débloquées ; une ★★★★★ seulement si le coffre en donne)
export function tmDraw(n, ch, unl, u32) {
  const rnd = k => u32() % k;
  const out = [], top = ch.w[4] ? TM.stars : 4;
  for (let i = 0; i < n; i++) {
    let star = pick(ch.w, u32) + 1; if (i === 0 && ch.min && star < ch.min) star = ch.min + rnd(top - ch.min + 1);
    const js = TM.cs.map((x, j) => x === star ? j : -1).filter(j => j >= 0);
    out.push(rnd(Math.max(1, unl | 0)) * 9 + js[rnd(js.length)]);
  }
  return out;
}
// collection complète pas encore récompensée → tours en plus
export function tmSeries(cd, sr) {
  const got = [];
  for (let s = 0; s < TM.ser; s++) if (!(sr & (1 << s)) && cd.slice(s * 9, s * 9 + 9).every(x => x > 0)) { sr |= 1 << s; got.push({ s, spins: TM.cfull + 20 * s }); }
  return { sr, got };
}
// ajoute des cartes gagnées (cd est modifié) ; renvoie les tours offerts par les séries complétées
export function tmAdd(cd, sr, ids, up, res) {
  ids.forEach(id => { cd[id]++; }); up.cd = sv(cd.join(','));
  const r = tmSeries(cd, sr); if (r.got.length) { up.sr = iv(r.sr); res.series = r.got; }
  return r.got.reduce((a, x) => a + x.spins, 0);
}
// Actions qui ne dépendent que de la partie : machine, construction, réparation, cadeau du jour.
// f : données, v : tmView(f, t, c). Renvoie { up : champs changés, res : détails à afficher } ou { error }.
export const TM_JEU = /^(spin|build|repair|daily)$/;
export function tmPlay(op, b, f, v, t, c, u32) {
  const up = { s: iv(v.s), st: ivL(v.st) }, res = {}, cd = v.cd.slice(), rnd = n => u32() % n, addCards = ids => tmAdd(cd, v.sr, ids, up, res);
  if (op === 'spin') {
    const bet = TM.bets.includes(b.bet | 0) ? b.bet | 0 : 1, ev = v.ev.id;
    if (v.s < bet) return { error: v.s ? 'Pas assez de tours pour miser ×' + bet : 'Plus de tours : 1 tour revient toutes les 12 minutes' };
    const r = [TM.sym[pick(TM.w, u32)], TM.sym[pick(TM.w, u32)], TM.sym[pick(TM.w, u32)]], three = r[0] === r[1] && r[1] === r[2], sc = tmSc(v.lv), gm = (ev === 'gold' ? 2 : 1) * sc;
    let gain = 0, spins = 0, sh = v.sh, kind = '';
    if (three && r[0] === 'chest') { gain = TM.three.chest * bet * gm; kind = 'coffre'; const ids = tmDraw(1 + (ev === 'cards' ? 1 : 0), TM.chests.bois, v.unl, u32); res.cards = ids; spins += addCards(ids); }
    else if (three && TM.three[r[0]]) { gain = TM.three[r[0]] * bet * gm; kind = 'jackpot'; }
    else if (three && r[0] === 'hammer') { gain = (500 + rnd(501)) * sc * bet * (ev === 'attack' ? 2 : 1); kind = 'attaque'; res.foe = TM.foes[rnd(TM.foes.length)]; res.fv = rnd(TM.vil.length); }
    else if (three && r[0] === 'mask') { const holes = [0, 0, 0].map(() => (600 + rnd(1401)) * sc * bet * (ev === 'raid' ? 2 : 1)); res.holes = holes; gain = holes[0]; kind = 'pillage'; }
    else if (three && r[0] === 'shield') { if (sh < 3) sh++; else gain = 300 * sc * bet; kind = 'bouclier'; }
    else if (three && r[0] === 'bolt') { spins += 5 * bet; kind = 'tours'; }
    else for (const x of r) gain += (TM.small[x] || 0) * bet * gm;
    const s2 = tmPlus(v.s - bet, spins);
    Object.assign(up, { s: iv(s2), c: iv(v.c + gain), sh: iv(sh), ts: iv(v.spins + 1) });
    if (!ival(f, 'la')) up.la = ivL(t);
    Object.assign(res, { reels: r, gain, spins, ev: kind, bet });
  } else if (op === 'build' || op === 'repair') {
    const i = b.i | 0; if (!(i >= 0 && i < 5)) return { error: 'requête' };
    if (v.soon) return { error: 'Nouveaux villages à venir' };
    const k = v.b[i], cost = op === 'build' ? v.costs[i] : v.rep[i];
    if (op === 'build' && v.dm[i]) return { error: 'Répare d’abord ce bâtiment' };
    if (op === 'build' && k >= TM.stars) return { error: 'Déjà construit' };
    if (op === 'repair' && !v.dm[i]) return { error: 'Rien à réparer' };
    if (v.c < cost) return { error: 'Il te manque ' + (cost - v.c).toLocaleString('fr-FR') + ' pièces' };
    const nb = v.b.slice(), dm = v.dm.slice(); if (op === 'build') nb[i] = k + 1; else dm[i] = 0;
    let lv = v.lv;
    if (nb.every(x => x >= TM.stars) && dm.every(x => !x)) { lv++; nb.fill(0); dm.fill(0); res.village = true; }
    Object.assign(up, { c: iv(v.c - cost), b: sv(nb.join(',')), dm: sv(dm.join(',')), vl: iv(lv) });
    if (res.village) {
      // coffre de fin de village (bois ou or au hasard, magique tous les 10 villages), tiré dans les séries du nouveau village
      const k = tmVBox(v.lv, u32), ch = TM.chests[k], ids = tmDraw(ch.n + (v.ev.id === 'cards' ? 1 : 0), ch, tmUnl(lv), u32);
      res.vchest = { k, cards: ids }; res.cards = ids; if (tmUnl(lv) > v.unl) res.newser = tmUnl(lv);
      up.s = iv(tmPlus(v.s, 10 + addCards(ids)));
    }
  } else if (op === 'daily') {
    if (!v.daily) return { error: 'Cadeau déjà récupéré aujourd’hui' };
    Object.assign(up, { s: iv(tmPlus(v.s, TM.daily)), dk: sv(c.day) }); res.daily = TM.daily;
  }
  return { up, res };
}
// ----- Parties sans réseau -----
// Le téléphone joue avec ces règles et note ses actions ; au retour du réseau, le serveur les rejoue à partir de ses propres données.
export const TM_LOT = 50; // actions envoyées d'un coup (le serveur a peu de temps de calcul par demande)
// hasard rejouable (sfc32) : même graine et mêmes numéros → même suite, sur le téléphone comme sur le serveur
export function tmRnd(k, a, n) {
  let x = k[0] ^ Math.imul(a + 1, 0x9e3779b1), y = k[1] ^ Math.imul(n + 1, 0x85ebca6b), z = k[2] | 0, w = k[3] | 1;
  const u = () => { const t = (x + y | 0) + w | 0; w = w + 1 | 0; x = y ^ y >>> 9; y = z + (z << 3) | 0; z = (z << 21 | z >>> 11) + t | 0; return t >>> 0; };
  for (let i = 0; i < 16; i++) u();
  return u;
}
// état affiché (tmView) → données : point de départ d'une partie sans réseau
export const tmFields = (v, c) => ({ s: iv(v.s), st: ivL(v.st), vl: iv(v.lv), b: sv(v.b.join(',')), dm: sv(v.dm.join(',')), c: iv(v.c), sh: iv(v.sh), ts: iv(v.spins),
  cd: sv(v.cd.join(',')), sr: iv(v.sr), lg: sv(JSON.stringify(v.log)), dk: sv(v.daily ? '' : c.day), xk: sv(c.day), xn: iv(TM.xcap - v.xleft) });
// Joue une action notée [type, mise ou bâtiment, heure, étoiles du bâtiment avant] : s machine, b construire, r réparer, d cadeau du jour.
// g = { f : données, os : tours déjà joués sans réseau pour chaque mise, k : graine } est mis à jour.
const TM_ACT = new Map([['s', 'spin'], ['b', 'build'], ['r', 'repair'], ['d', 'daily']]);
export function tmStep(g, a, t, c) {
  const [o, x, , n] = Array.isArray(a) ? a : [], op = TM_ACT.get(o), v = tmView(g.f, t, c), m = op === 'spin' ? TM.bets.indexOf(x) : 0;
  if (!op || m < 0 || (op === 'build' && v.b[x] !== n)) return { error: 'requête' };
  const r = tmPlay(op, { bet: x, i: x }, g.f, v, t, c, op === 'spin' ? tmRnd(g.k, m, g.os[m]) : tmRnd(g.k, 9, v.lv));
  if (r.error) return r;
  if (op === 'spin') g.os[m]++;
  g.f = { ...g.f, ...r.up };
  return r;
}
