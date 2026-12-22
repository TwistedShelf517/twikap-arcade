// Petit interprète des règles Firestore, pour tester firestore.rules sans base ni connexion (seulement ce dont nos règles ont besoin).
// Une erreur dans une condition vaut refus, comme sur Firebase.
export class Ts { constructor(ms) { this.ms = ms; } }
class Dur { constructor(ms) { this.ms = ms; } }
class Chemin { constructor(p) { this.p = p; } }
class Diff { constructor(a, b) { this.a = a; this.b = b; } }
const estMap = v => v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Set) && !(v instanceof Ts) && !(v instanceof Dur) && !(v instanceof Chemin) && !(v instanceof Diff);
const egal = (a, b) => {
  if (a instanceof Ts || a instanceof Dur) return !!b && a.constructor === b.constructor && a.ms === b.ms;
  if (a instanceof Set) return b instanceof Set && a.size === b.size && [...a].every(x => b.has(x));
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => egal(x, b[i]));
  if (estMap(a)) { if (!estMap(b)) return false; const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => x in b && egal(a[x], b[x])); }
  return a === b;
};
const erreur = m => { throw new Error(m); };

// ---- lecture du texte des règles ----
function jetons(src) {
  const l = []; let i = 0;
  while (i < src.length) {
    const r = src.slice(i); let m;
    if ((m = /^\s+/.exec(r)) || (m = /^\/\/[^\n]*/.exec(r))) { i += m[0].length; continue; }
    if ((m = /^'((?:[^'\\]|\\.)*)'/.exec(r)) || (m = /^"((?:[^"\\]|\\.)*)"/.exec(r))) l.push({ t: 'txt', v: m[1].replace(/\\(.)/g, '$1'), i });
    else if ((m = /^\d+(\.\d+)?/.exec(r))) l.push({ t: 'nb', v: +m[0], i });
    else if ((m = /^[A-Za-z_]\w*/.exec(r))) l.push({ t: 'nom', v: m[0], i });
    else if ((m = /^(\|\||&&|==|!=|<=|>=|=\*\*|\$\(|[{}()[\].,:;?!<>=+\-*/%])/.exec(r))) l.push({ t: 'op', v: m[0], i });
    else erreur('caractère inattendu ligne ' + src.slice(0, i).split('\n').length + ' : ' + r[0]);
    i += m[0].length;
  }
  l.push({ t: 'fin', v: '', i }); return l;
}
export function lire(src) {
  const T = jetons(src); let p = 0;
  const vu = v => T[p].v === v && T[p].t !== 'txt', mange = v => vu(v) ? T[p++] : erreur('ligne ' + src.slice(0, T[p].i).split('\n').length + ' : « ' + v + ' » attendu, « ' + T[p].v + ' » trouvé');
  const si = v => vu(v) && !!++p, nom = () => (T[p].t === 'nom' ? T[p++].v : erreur('nom attendu ligne ' + src.slice(0, T[p].i).split('\n').length));
  const PRIO = [['||'], ['&&'], ['==', '!='], ['<', '<=', '>', '>=', 'in', 'is'], ['+', '-'], ['*', '/', '%']];
  function expr(n = -1) {
    if (n < 0) { const c = expr(0); if (!si('?')) return c; const a = expr(); mange(':'); return { k: 'si', c, a, b: expr() }; }
    if (n === PRIO.length) return unaire();
    let a = expr(n + 1);
    while (PRIO[n].some(vu)) { const o = T[p++].v; a = o === 'is' ? { k: 'est', a, ty: nom() } : { k: 'bin', o, a, b: expr(n + 1) }; }
    return a;
  }
  function unaire() { if (si('!')) return { k: 'non', a: unaire() }; if (si('-')) return { k: 'neg', a: unaire() }; return suite(base()); }
  function suite(a) {
    for (;;) {
      if (si('.')) { const n = nom(); a = si('(') ? { k: 'met', a, n, l: args(')') } : { k: 'pro', a, n }; }
      else if (si('[')) { const i = expr(); a = si(':') ? { k: 'tra', a, i, j: expr() } : { k: 'ind', a, i }; mange(']'); }
      else return a;
    }
  }
  function args(f) { const l = []; while (!vu(f)) { l.push(expr()); if (!si(',')) break; } mange(f); return l; }
  function base() {
    const j = T[p];
    if (j.t === 'txt' || j.t === 'nb') { p++; return { k: 'val', v: j.v }; }
    if (si('(')) { const a = expr(); mange(')'); return a; }
    if (si('[')) return { k: 'lis', l: args(']') };
    if (si('{')) { const l = []; while (!vu('}')) { const c = expr(); mange(':'); l.push([c, expr()]); if (!si(',')) break; } mange('}'); return { k: 'map', l }; }
    if (vu('/')) { const l = []; while (si('/')) { if (si('$(')) { l.push(expr()); mange(')'); } else { let s = ''; while (T[p].t === 'nom' || T[p].t === 'nb') s += T[p++].v; l.push({ k: 'val', v: s }); } } return { k: 'che', l }; }
    if (j.t === 'nom') { p++; if (j.v === 'true' || j.v === 'false') return { k: 'val', v: j.v === 'true' }; if (j.v === 'null') return { k: 'val', v: null }; return si('(') ? { k: 'app', n: j.v, l: args(')') } : { k: 'var', n: j.v }; }
    return erreur('expression attendue ligne ' + src.slice(0, j.i).split('\n').length + ', « ' + j.v + ' » trouvé');
  }
  function motif() { const l = []; while (si('/')) { if (si('{')) { const n = nom(), tout = !!si('=**'); mange('}'); l.push({ n, tout }); } else { let s = ''; while (T[p].t === 'nom') s += T[p++].v; l.push(s); } } return l; }
  function bloc() {
    const b = { regles: [], fonctions: {}, dedans: [] }; mange('{');
    while (!si('}')) {
      if (si('match')) { const m = motif(); b.dedans.push({ m, ...bloc() }); }
      else if (si('function')) { const n = nom(); mange('('); const a = []; while (!vu(')')) { a.push(nom()); si(','); } mange(')'); mange('{'); const lets = []; while (si('let')) { const x = nom(); mange('='); lets.push([x, expr()]); mange(';'); } mange('return'); const r = expr(); mange(';'); mange('}'); b.fonctions[n] = { a, lets, r }; }
      else { mange('allow'); const ops = [nom()]; while (si(',')) ops.push(nom()); let c = { k: 'val', v: true }; if (si(':')) { mange('if'); c = expr(); } mange(';'); b.regles.push({ ops, c }); }
    }
    return b;
  }
  if (si('rules_version')) { mange('='); p++; mange(';'); }
  mange('service'); nom(); mange('.'); nom(); const b = bloc(); if (T[p].t !== 'fin') erreur('texte en trop à la fin'); return b;
}

// ---- calcul d'une condition ----
const taille = v => (typeof v === 'string' || Array.isArray(v) ? v.length : v instanceof Set ? v.size : estMap(v) ? Object.keys(v).length : erreur('size() impossible'));
const TYPES = { string: v => typeof v === 'string', int: v => Number.isInteger(v), float: v => typeof v === 'number' && !Number.isInteger(v), number: v => typeof v === 'number', bool: v => typeof v === 'boolean', list: Array.isArray, map: estMap, timestamp: v => v instanceof Ts, set: v => v instanceof Set };
const lst = v => (v instanceof Set ? [...v] : Array.isArray(v) ? v : erreur('liste attendue')), bool = v => (typeof v === 'boolean' ? v : erreur('vrai ou faux attendu'));
function methode(o, n, a) {
  if (n === 'size') return taille(o);
  if (typeof o === 'string') { if (n === 'matches') return new RegExp('^(?:' + a[0] + ')$').test(o); if (n === 'split') return o.split(new RegExp(a[0])); if (n === 'lower') return o.toLowerCase(); if (n === 'upper') return o.toUpperCase(); if (n === 'trim') return o.trim(); }
  if (o instanceof Ts && n === 'toMillis') return o.ms;
  if (Array.isArray(o) || o instanceof Set) {
    const l = [...o], b = a[0] === undefined || typeof a[0] === 'string' ? null : lst(a[0]);
    if (n === 'hasOnly') return l.every(x => b.includes(x)); if (n === 'hasAny') return l.some(x => b.includes(x)); if (n === 'hasAll') return b.every(x => l.includes(x));
    if (n === 'toSet') return new Set(l); if (n === 'join') return l.every(x => typeof x === 'string') ? l.join(a[0]) : erreur('join : textes attendus'); if (n === 'difference') return new Set(l.filter(x => !b.includes(x)));
  }
  if (o instanceof Diff && n === 'affectedKeys') return new Set([...new Set([...Object.keys(o.a), ...Object.keys(o.b)])].filter(k => !(k in o.a && k in o.b && egal(o.a[k], o.b[k]))));
  if (estMap(o)) { if (n === 'keys') return Object.keys(o); if (n === 'get') return a[0] in o ? o[a[0]] : a[1]; if (n === 'diff') return new Diff(o, a[0]); }
  if (o === 'duration' && n === 'value') return new Dur(a[0] * { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }[a[1]]);
  if (o === 'timestamp' && n === 'date') { const t = Date.UTC(a[0], a[1] - 1, a[2]); return new Date(t).getUTCMonth() === a[1] - 1 ? new Ts(t) : erreur('date impossible'); }
  return erreur('méthode inconnue : ' + n);
}
function calc(e, x) {
  const v = y => calc(y, x);
  switch (e.k) {
    case 'val': return e.v;
    case 'var': return e.n in x.v ? x.v[e.n] : e.n === 'duration' ? 'duration' : erreur('variable inconnue : ' + e.n);
    case 'lis': return e.l.map(v);
    case 'map': return Object.fromEntries(e.l.map(([c, d]) => [v(c), v(d)]));
    case 'che': return new Chemin(e.l.map(v).join('/'));
    case 'si': return bool(v(e.c)) ? v(e.a) : v(e.b);
    case 'non': return !bool(v(e.a));
    case 'neg': return -v(e.a);
    case 'est': return TYPES[e.ty] ? TYPES[e.ty](v(e.a)) : erreur('type inconnu : ' + e.ty);
    case 'pro': { const o = v(e.a); return estMap(o) && e.n in o ? o[e.n] : erreur('champ absent : ' + e.n); }
    case 'ind': { const o = v(e.a), i = v(e.i); return (Array.isArray(o) ? i < o.length : estMap(o) && i in o) ? o[i] : erreur('élément absent : ' + i); }
    case 'tra': { const o = v(e.a); return typeof o === 'string' || Array.isArray(o) ? o.slice(v(e.i), v(e.j)) : erreur('tranche impossible'); }
    case 'met': return e.a.k === 'var' && (e.a.n === 'duration' || e.a.n === 'timestamp') ? methode(e.a.n, e.n, e.l.map(v)) : methode(v(e.a), e.n, e.l.map(v));
    case 'app': {
      if (e.n === 'get' || e.n === 'exists') { const c = v(e.l[0]); if (!(c instanceof Chemin)) erreur('chemin attendu'); const k = c.p.replace(/^databases\/[^/]+\/documents\//, ''), d = x.base[k]; x.lus.add(k); return e.n === 'exists' ? !!d : d ? { data: d, id: k.split('/').pop() } : erreur('document absent : ' + k); }
      if (e.n === 'int') { const n = v(e.l[0]); return /^-?\d+$/.test(String(n)) ? +n : erreur('int() impossible'); }
      const f = x.f[e.n]; if (!f) erreur('fonction inconnue : ' + e.n); if (f.a.length !== e.l.length) erreur('nombre d’arguments : ' + e.n);
      const y = { ...x, v: { ...f.ctx.v } , f: f.ctx.f }; f.a.forEach((n, i) => { y.v[n] = v(e.l[i]); }); for (const [n, z] of f.lets) y.v[n] = calc(z, y); return calc(f.r, y);
    }
    case 'bin': {
      if (e.o === '&&') return bool(v(e.a)) && bool(v(e.b)); if (e.o === '||') return bool(v(e.a)) || bool(v(e.b));
      const a = v(e.a), b = v(e.b);
      if (e.o === '==') return egal(a, b); if (e.o === '!=') return !egal(a, b);
      if (e.o === 'in') return Array.isArray(b) ? b.some(y => egal(y, a)) : b instanceof Set ? b.has(a) : estMap(b) ? a in b : erreur('« in » impossible');
      if (e.o === '+' && a instanceof Ts && b instanceof Dur) return new Ts(a.ms + b.ms);
      if (e.o === '+' && Array.isArray(a) && Array.isArray(b)) return [...a, ...b];
      const m = a instanceof Ts && b instanceof Ts ? [a.ms, b.ms] : typeof a === typeof b && (typeof a === 'number' || typeof a === 'string') ? [a, b] : erreur('comparaison impossible (' + e.o + ')');
      return { '<': m[0] < m[1], '<=': m[0] <= m[1], '>': m[0] > m[1], '>=': m[0] >= m[1], '+': m[0] + m[1], '-': m[0] - m[1], '*': m[0] * m[1], '/': m[0] / m[1], '%': m[0] % m[1] }[e.o];
    }
  }
  return erreur('expression inconnue');
}
const OPS = { read: ['get', 'list'], write: ['create', 'update', 'delete'] };
// demande : { op, chemin, moi, donnees (après écriture), base (documents existants, chemin → champs), heure }
export function autorise(regles, { op, chemin, moi, mail, donnees, base = {}, heure = 1.8e12, trace }) {
  const avant = base[chemin], req = { auth: moi ? { uid: moi, token: { email_verified: !!mail } } : null, time: new Ts(heure), method: op, path: chemin };
  if (donnees) req.resource = { data: donnees, id: chemin.split('/').pop() };
  const lus = new Set(); let ok = false; const segs = ['databases', '(default)', 'documents', ...chemin.split('/')];
  const va = (b, reste, ctx) => {
    const c = { v: { ...ctx.v }, f: { ...ctx.f } }; for (const n in b.fonctions) c.f[n] = { ...b.fonctions[n], ctx: c };
    if (!reste.length) for (const r of b.regles) if (r.ops.some(o => o === op || (OPS[o] || []).includes(op))) try { if (calc(r.c, { ...c, base, lus }) === true) ok = true; } catch (e) { if (trace) trace(e.message); }
    for (const d of b.dedans) {
      const v = {}; let i = 0, bon = true;
      for (const m of d.m) { if (typeof m === 'string') { if (reste[i++] !== m) { bon = false; break; } } else if (m.tout) { v[m.n] = reste.slice(i).join('/'); i = reste.length; } else if (i < reste.length) v[m.n] = reste[i++]; else { bon = false; break; } }
      if (bon) va(d, reste.slice(i), { v: { ...c.v, ...v }, f: c.f });
    }
  };
  va(regles, segs, { v: { request: req, resource: avant ? { data: avant, id: req.path.split('/').pop() } : null }, f: {} });
  return ok;
}
