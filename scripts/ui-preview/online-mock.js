// Faux module online.js pour l'aperçu local de l'interface (jamais dans le build de prod)
const noop = () => () => {};
const now = Date.now();
const TMV = { c: 1040, s: 50, st: now, next: 0, max: 50, sh: 0, lv: 1+ +(localStorage.getItem('mock_vi')||0), b: (()=>{try{return JSON.parse(localStorage.getItem('mock_b'))||[1,1,0,0,0]}catch(e){return [1,1,0,0,0]}})(), dm: (()=>{try{return JSON.parse(localStorage.getItem('mock_dm'))||[0,0,0,0,0]}catch(e){return [0,0,0,0,0]}})(), stars: 5, soon: false, vi: +(localStorage.getItem('mock_vi')||0), vr: 1, vname: 'Village des Tongs',
  costs: [120, 150, 90, 110, 120], rep: [130, 90, 100, 50, 130], xleft: 200, rate: 10, cpp: 100, bets: [1, 2, 3, 5, 10], spins: 3,
  ev: { id: 'gold', end: now + 3.7e6, next: 'build' }, cd: Array.from({length:180},(_,i)=>i<9?[2,1,1,1,0,1,1,0,1][i]:i<18?[1,1,0,1,1,0,1,0,0][i-9]:localStorage.getItem('mock_unl')?[3,1,1,1,0,1,1,2,1][i%9]:0), unl: +(localStorage.getItem('mock_unl')||2), ser: 20, nmax: 10, vbox: 65, sr: 0, cs: [1, 1, 2, 2, 3, 3, 4, 4, 5], cfull: 100,
  chests: { bois: { e: 20, n: 2, min: 0 }, or: { e: 60, n: 3, min: 3 }, magie: { e: 150, n: 4, min: 4 } }, packs: [[25, 30], [80, 80], [250, 200]],
  daily: true, dnext: now + 3e6, dgift: 15, log: [] };
const W = { e: 608650, tot: 9000, left: 4, per: 5, next: now + 5e6, ads: 1, need: 3, superReady: false, superUsed: false, rc: false, ra: 0, rn: 3, own: ['f_neon', 'b_gold'],
  b: '', f: '', n: '', t: '', m: '', s: '', o: '', g: '', c: '', r: '', u: '', deal: '', cc: (() => { try { const c = localStorage.getItem('mock_cc'); return c === null ? 'FR' : c; } catch (e) { return 'FR'; } })(), ch: (() => { try { return localStorage.getItem('mock_cc') === ''; } catch (e) { return false; } })(), dp: 0, cr: 0, ssv: false, gm: 0, ns: 0, fx: false, tma: true, exn: 0, gd: false, gs: 3, gn: 80, ga: 20, gx: 12, sc: (() => { try { return +localStorage.getItem('mock_sc') || 0; } catch (e) { return 0; } })(), st: (() => { try { return localStorage.getItem('mock_st') || ''; } catch (e) { return ''; } })() };
const WEEK = { wk: '2026-12-14', next: '2026-12-21', contest: null, list: [
  { label: 'Joue 10 parties', n: 10, r: 50, v: 4, ok: false, got: false }, { label: 'Ouvre 1 coffre', n: 1, r: 40, v: 1, ok: true, got: false },
  { label: 'Tourne la roue 25 fois', n: 25, r: 100, v: 0, ok: false, got: false }, { label: 'Échange 2 fois la monnaie d’un jeu', n: 2, r: 50, v: 2, ok: true, got: true }],
  x: { cap: 100, left: 100, g: { tong: 500, carnage: 1000 } } };
const VL = [{ id: 'a'.repeat(20), title: 'Quel jeu veux-tu en premier ?', desc: '', mode: 'q', a: 'Jeu de cartes', b: 'Jeu de course', st: 'open', n: 0, na: 12, nb: 7, me: '', isNew: true }, { id: 'b'.repeat(20), title: 'Mode sombre automatique', desc: 'Suit le thème du téléphone', mode: 'r', a: '', b: '', st: 'open', n: 31, na: 0, nb: 0, me: '', isNew: true }];
const vk = { a: 'na', b: 'nb', r: 'n' };
window.__lbme = [];
export async function api(op, b = {}) {
  if (op === 'lbme') window.__lbme.push(b);
  // branché sur le vrai serveur local (sec/local.mjs) : mêmes réponses et mêmes pannes qu'en vrai
  if (localStorage.getItem('mock_srv')) {
    if (!navigator.onLine) return { error: 'pas de connexion internet', net: true };
    try { const r = await fetch('/srv/', { method: 'POST', body: JSON.stringify({ type: op, uid: (localStorage.getItem('mock_uid') || 'u1').replace(/^joueur0*/, ''), ...b }) }); const j = await r.json(); if (j && j.w && window.__walKeep) window.__walKeep(j); return j; } catch (e) { return { error: 'pas de connexion internet', net: true }; }
  }
  if (op === 'vote' || op === 'admvote') {
    if (b.op === 'vote' || b.op === 'unvote') { const x = VL.find(y => y.id === b.id); if (x.me) x[vk[x.me]]--; x.me = b.op === 'vote' ? b.c : ''; if (x.me) x[vk[x.me]]++; }
    if (b.op === 'add') VL.unshift({ id: 'd'.repeat(20), title: b.title, desc: b.desc, mode: b.mode, a: b.a, b: b.b, st: 'open', n: 0, na: 0, nb: 0, me: '', isNew: true });
    if (b.op === 'status') VL.find(y => y.id === b.id).st = b.st;
    if (b.op === 'notify') return { ok: true, sent: 3, next: null };
    return { ok: true, list: VL.map(x => ({ ...x })), unseen: 2, id: 'd'.repeat(20) };
  }
  if (op === 'wheel') return { ok: true, w: W };
  if (op === 'startset') { if (W.st === b.v) return { ok: true, same: true, w: W }; if (W.sc < 1) return { error: 'Il faut acheter un changement d’écran d’ouverture', w: W }; W.sc--; W.st = b.v; return { ok: true, w: W }; }
  if (op === 'admunl') return b.dry ? { ok: true, pseudo: 'Luna', code: 'XYZ987', has: true, n: b.f === 'af' ? 0 : 1, st: 'rank', end: b.f === 'af' ? now + 5 * 864e5 : 0 } : { ok: true, pseudo: 'Luna', code: 'XYZ987', on: !b.off, n: b.off ? 0 : 1 + (b.n | 0), end: b.f === 'af' && !b.off ? now + (5 + (b.n | 0)) * 864e5 : 0 };
  if (op === 'spin') return { ok: true, w: W, idx: 3, win: 60, mode: b.mode };
  if (op === 'gift') { const deja = W.gd; if (!deja) { W.gd = true; W.gx = 13; W.gn = 100; W.e += 80; } return { ok: true, ...(deja ? { already: true } : { win: 80, streak: W.gs }), w: { ...W } }; }
  // classement de la semaine : « mock_sem » = combien de joueurs
  if (op === 'lb' && b.g === 'sem') { const v = W.gd ? 402 : 390, L = [...[['u2', 398, 'BE'], ['u1', v, 'FR']].sort((x, y) => y[1] - x[1]), ...Array.from({ length: +(localStorage.getItem('mock_sem') || 0) }, (_, i) => ['z' + i, 380 - 7 * i, 'FR'])]; return { ok: true, l: L.map(([u, v, cc]) => ({ u, p: PROF[u] ? PROF[u].pseudo : 'Joueur ' + u, a: v % 8, v, c: { cc } })), me: L.findIndex(x => x[0] === 'u1') + 1, mv: v, fin: new Date(now + ((8 - new Date(now).getDay()) % 7 || 7) * 864e5).toISOString().slice(0, 10) }; }
  if (op === 'lb') return { ok: true, t: now, n: 2, l: [['u1', 200, 'FR'], ['u2', 90, 'BE']].map(([u, v, cc]) => ({ u, p: PROF[u].pseudo, a: PROF[u].av, v, c: { cc } })) };
  // donateurs : « mock_don » = mes points ; pays : « mock_cc »
  if (op === 'don') { const o = window.__don = window.__don || { p: +(localStorage.getItem('mock_don') || 0), on: !!localStorage.getItem('mock_don') }; if (b.v !== undefined) o.on = !!b.v; return { ok: true, ...o, l: localStorage.getItem('mock_vide') ? [] : [['u2', 'Luna', 1500, 'BE'], ['u3', 'Maxence', 1099, 'FR'], ['u4', 'Zoé', 600, 'FR'], ['u5', 'KarimLePilote', 199, 'MA']].map(([u, p, v, cc]) => ({ u, p, a: v % 7, v, c: { cc } })) }; }
  if (op === 'pays') { W.ch = !b.v; W.cc = b.v ? 'FR' : ''; return { ok: true, w: { ...W } }; }
  if (op === 'find') return { ok: true, l: /^#?(l|xyz)/i.test(b.q) ? [{ u: 'u2', p: 'Luna', a: 4 }] : [] };
  if (op === 'jour') return { ok: true, t: Date.now(), d: new Date().toISOString().slice(0, 10), n: 2, l: [{ u: 'u2', p: 'Luna', a: 4, v: 420 }, { u: 'u1', p: 'Twist', a: 2, v: b.v || 340 }], me: { r: 2, v: b.v || 340 }, ...(b.op === 'put' ? { jour: 1 } : {}) };
  if (op === 'modme') return { ok: true, m: 0, b: false, cgu: 99 };
  // rappel touché : payé une fois par clé ; « 1 » dans mock_panne = pas de réseau
  if (op === 'rappel') { (window.__rap = window.__rap || []).push(b.k); if (localStorage.getItem('mock_panne')) return { error: 'pas de connexion internet', net: true }; const neuf = window.__rap.filter(k => k === b.k).length === 1 || localStorage.getItem('mock_reprise'); if (neuf) W.e += 5; return { ok: true, ...(neuf ? { win: 5 } : { already: true }), w: { ...W } }; }
  // anniversaire : « mock_an » = état de départ (JSON)
  if (op === 'anniv') {
    const A = window.__an = window.__an || { d: '12-17', n: 1, j0: new Date(now - 39 * 864e5).toISOString().slice(0, 10), j: 38, p: 0, pj: 0, pn: 0, px: 1, ...JSON.parse(localStorage.getItem('mock_an') || '{}') };
    if (b.op === 'date') { if (A.n >= 2) return { error: 'Tu as déjà modifié ta date une fois', an: A }; A.d = b.d; A.n++; }
    const win = b.op === 'prend' ? A.p : 0; if (win) { A.p = 0; W.e += win; } return { ok: true, an: { ...A }, ...(win ? { win, w: W } : {}) };
  }
  if (op === 'week') return { ok: true, week: WEEK, e: W.e };
  if (op === 'tm') {
    if (b.op === 'state') return { ok: true, tm: TMV };
    if (b.op === 'top') return { ok: true, top: [{ p: 'Twist', lv: 3, st: 12, me: true }, { p: 'Luna', lv: 2, st: 7 }, { p: 'Max', lv: 1+ +(localStorage.getItem('mock_vi')||0), st: 4, cc: 'BE' }] };
    if (b.op === 'spin') return { ok: true, tm: TMV, r: ['coin', 'bag', 'coin'], win: { c: 25 } };
    return { ok: true, tm: TMV };
  }
  return { ok: true, w: W };
}
export function onUser(cb) { if (localStorage.getItem('mock_anon')) { setTimeout(() => cb(null), 50); return () => {}; } setTimeout(() => cb({ uid: localStorage.getItem('mock_uid') || 'u1', email: 'a@b.c' }), 50); return () => {}; }
const PROF = { u1: { pseudo: 'Twist', code: 'ABC234', av: 2, fr: ['u2'], out: ['u2'], sc: { snake: 120, g2048: 4096 }, xp: 5400, cgu: 1 }, u2: { pseudo: 'Luna', code: 'XYZ987', av: 4, fr: ['u1'], out: ['u1'], sc: { snake: 90 }, xp: 1200, cgu: 1 } };
const SRV = () => localStorage.getItem('mock_srv'), ctl = async o => (await fetch('/srv/ctl', { method: 'POST', body: JSON.stringify(o) })).json();
window.__lus = {}; const lu = (k, n) => { window.__lus[k] = (window.__lus[k] || 0) + n; };
export function watchMine(uid, cb) {
  if (SRV()) { Promise.all([ctl({ docs: ['users/' + uid] }), ctl({ qui: uid })]).then(([m, o]) => { lu('profils', 1 + Object.keys(o).length); cb('me', m['users/' + uid] || null, false); cb('in', o, false); }); return () => {}; }
  setTimeout(() => { cb('in', { u2: PROF.u2 }, true); cb('me', PROF.u1, true); }, 80); return () => {};
}
export const getMany = async (col, ids) => { if (!ids.length) return {}; if (SRV()) { const o = await ctl({ docs: ids.map(i => col + '/' + i) }), r = {}; for (const k in o) if (o[k]) r[k.split('/')[1]] = o[k]; lu(col, Object.keys(r).length); return r; } return col === 'users' ? Object.fromEntries(ids.filter(i => PROF[i]).map(i => [i, PROF[i]])) : {}; };
export function watchCos(ids, cb) { if (SRV()) { getMany('cos', ids).then(cb); return () => {}; } setTimeout(() => cb({}), 60); return () => {}; }
export const watchPriv = (u, cb) => { setTimeout(() => cb([]), 60); return () => {}; };
export const watchPhoto = (u, cb) => { setTimeout(() => cb(''), 60); return () => {}; };
window.__ch = [];
export function watchReads(a, b, cb) { window.__ch.push('vu+ ' + b); setTimeout(() => cb({ r: 0, d: 0 }), 40); return () => window.__ch.push('vu- ' + b); }
export function watchChat(a, b, cb, err, nb = 60) {
  const N = +(localStorage.getItem('mock_msgs') || 0), t0 = Date.now() - 3600e3; window.__ch.push('+' + nb + ' ' + b);
  // vrais messages du serveur local (défis entre amis), relus toutes les 600 ms
  if (SRV() && !N && !b.startsWith('g:')) {
    let vu = ''; const lit = async () => { if (!navigator.onLine) return; const l = await ctl({ chat: [a, b].sort().join('_') }).catch(() => null), j = JSON.stringify(l); if (Array.isArray(l) && j !== vu) { vu = j; cb(l.slice(-nb).map(m => ({ img: '', au: '', vd: '', re: {}, ...m, x: m.x || '', k: m.k || '', g: m.g || '', v: m.v | 0, r: typeof m.r === 'number' ? m.r : -1 }))); } }, i = setInterval(lit, 600);
    lit(); return () => { clearInterval(i); window.__ch.push('-' + nb + ' ' + b); };
  }
  if (N) setTimeout(() => cb(Array.from({ length: N }, (_, i) => ({ id: 'm' + i, from: b.startsWith('g:') ? 'joueur00000000u2' : b, x: 'Message ' + i, img: '', au: '', vd: '', re: {}, k: '', g: '', t: t0 + i * 1000 })).slice(-nb)), 60);
  return () => window.__ch.push('-' + nb + ' ' + b);
}
export const watchGroups = (u, cb) => { setTimeout(() => cb(localStorage.getItem('mock_msgs') ? [{ id: 'grp1', n: 'Les bolides', m: [u, 'joueur00000000u2', 'a00000000000005'], o: u }] : []), 60); return () => {}; };
export const savePriv = async () => {}, saveProfile = async (u, d) => { if (SRV()) { const V = x => typeof x === 'number' ? { integerValue: String(Math.round(x)) } : typeof x === 'boolean' ? { booleanValue: x } : Array.isArray(x) ? { arrayValue: { values: x.map(V) } } : x && typeof x === 'object' ? { mapValue: { fields: Object.fromEntries(Object.entries(x).map(([k, v]) => [k, V(v)])) } } : { stringValue: String(x) }; await ctl({ put: ['users/' + u, V(d).mapValue.fields] }); } }, saveStats = async () => {}, getStats = async () => null;
export const google = async () => {}, emailIn = async () => {}, emailUp = async () => {}, resetPwd = async () => {}, deleteAccount = async () => {}, logout = async () => {};
export const sendCallLog = async () => {}, delMsg = async () => {}, newGroup = async () => ({}), addGroup = async () => {}, setGroup = async () => {};
export const newDuel = async () => {}, watchDuel = noop, myDuels = async () => [], playDuel = async () => {}, delDuel = async () => {}, getDaily = async () => null, putDaily = async () => {};
export const sendVideo = async (...a) => { (window.__sv = window.__sv || []).push(a); }, sendVoice = async () => {}, reactMsg = async () => {}, sendInvite = async () => {}, sendMsg = async (...a) => { (window.__sm = window.__sm || []).push(a); }, markChat = async () => {};
export const savePhoto = async () => {}, delPhoto = async () => {}, callCreate = async () => ({}), callUpdate = async () => {}, callWatch = noop, callIncoming = noop, callCand = async () => {}, callCands = noop;
export const saveToken = async () => {}, getPushUrl = () => '', pushStatus = async () => ({}), idToken = async () => '', pushBase = async () => '', push = async () => ({}), enablePush = async (u, touche, recue) => { window.__recue = recue; const k = localStorage.getItem('mock_notif'); if (k) setTimeout(() => touche({ type: 'rappel', k }), 200); }, enableWebPush = async () => {}, reportBug = async () => {};
export const search = async () => [], lock = async () => {}, unlock = async () => {}, reload = async () => {}, protocol = '', png = async () => '';

let mailOk = !(() => { try { return localStorage.getItem('mock_mail'); } catch (e) { return ''; } })();
export const mailToDo = () => !mailOk, mailSend = async () => {}, mailCheck = async () => { try { mailOk = localStorage.getItem('mock_mail') !== '1'; } catch (e) {} return mailOk; }, serverNow = async () => Date.now();
