// Faux module online.js pour l'aperçu local de l'interface (jamais dans le build de prod)
const noop = () => () => {};
const now = Date.now();
const TMV = { c: 1040, s: 50, st: now, next: 0, max: 50, sh: 0, lv: 1, b: [1, 1, 0, 0, 0], dm: [0, 0, 0, 0, 0], stars: 5, soon: false, vi: 0, vr: 1, vname: 'Village des Tongs',
  costs: [120, 150, 90, 110, 120], rep: [0, 0, 0, 0, 0], xleft: 200, rate: 10, cpp: 100, bets: [1, 2, 3, 5, 10], spins: 3,
  ev: { id: 'gold', end: now + 3.7e6, next: 'build' }, cd: [2, 1, 0, 1, 0, 0, 1, 0, 0], sr: 0, cs: [1, 1, 2, 2, 3, 3, 4, 4, 5], cfull: 100,
  chests: { bois: { e: 20, n: 2, min: 0 }, or: { e: 60, n: 3, min: 3 }, magie: { e: 150, n: 4, min: 4 } }, packs: [[25, 30], [80, 80], [250, 200]],
  daily: true, dnext: now + 3e6, dgift: 15, log: [] };
const W = { e: 608650, tot: 9000, left: 4, per: 5, next: now + 5e6, ads: 1, need: 3, superReady: false, superUsed: false, rc: false, ra: 0, rn: 3, own: ['f_neon', 'b_gold'],
  b: '', f: '', n: '', t: '', m: '', s: '', o: '', g: '', c: '', r: '', u: '', deal: '', dp: 0, cr: 0, ssv: false, gm: 0, ns: 0, fx: false, tma: true, exn: 0, gd: false, gs: 3, gn: 15, sc: (() => { try { return +localStorage.getItem('mock_sc') || 0; } catch (e) { return 0; } })(), st: (() => { try { return localStorage.getItem('mock_st') || ''; } catch (e) { return ''; } })() };
const WEEK = { wk: '2026-12-14', next: '2026-12-21', contest: null, list: [
  { label: 'Joue 10 parties', n: 10, r: 50, v: 4, ok: false, got: false }, { label: 'Ouvre 1 coffre', n: 1, r: 40, v: 1, ok: true, got: false },
  { label: 'Tourne la roue 25 fois', n: 25, r: 100, v: 0, ok: false, got: false }, { label: 'Échange 2 fois la monnaie d’un jeu', n: 2, r: 50, v: 2, ok: true, got: true }],
  x: { cap: 100, left: 100, g: { tong: 500, carnage: 1000 } } };
const VL = [{ id: 'a'.repeat(20), title: 'Quel jeu veux-tu en premier ?', desc: '', mode: 'q', a: 'Jeu de cartes', b: 'Jeu de course', st: 'open', n: 0, na: 12, nb: 7, me: '', isNew: true }, { id: 'b'.repeat(20), title: 'Mode sombre automatique', desc: 'Suit le thème du téléphone', mode: 'r', a: '', b: '', st: 'open', n: 31, na: 0, nb: 0, me: '', isNew: true }];
const vk = { a: 'na', b: 'nb', r: 'n' };
export async function api(op, b = {}) {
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
  if (op === 'lb') return { ok: true, t: now, n: 2, l: [['u1', 200], ['u2', 90]].map(([u, v]) => ({ u, p: PROF[u].pseudo, a: PROF[u].av, v })) };
  if (op === 'find') return { ok: true, l: /^#?(l|xyz)/i.test(b.q) ? [{ u: 'u2', p: 'Luna', a: 4 }] : [] };
  if (op === 'modme') return { ok: true, m: 0, b: false, cgu: 99 };
  if (op === 'week') return { ok: true, week: WEEK, e: W.e };
  if (op === 'tm') {
    if (b.op === 'state') return { ok: true, tm: TMV };
    if (b.op === 'top') return { ok: true, top: [{ p: 'Twist', lv: 3, st: 12, me: true }, { p: 'Luna', lv: 2, st: 7 }, { p: 'Max', lv: 1, st: 4 }] };
    if (b.op === 'spin') return { ok: true, tm: TMV, r: ['coin', 'bag', 'coin'], win: { c: 25 } };
    return { ok: true, tm: TMV };
  }
  return { ok: true, w: W };
}
export function onUser(cb) { setTimeout(() => cb({ uid: 'u1', email: 'a@b.c' }), 50); return () => {}; }
const PROF = { u1: { pseudo: 'Twist', code: 'ABC234', av: 2, out: ['u2'], sc: { snake: 120, g2048: 4096 }, xp: 5400, cgu: 1 }, u2: { pseudo: 'Luna', code: 'XYZ987', av: 4, out: ['u1'], sc: { snake: 90 }, xp: 1200, cgu: 1 } };
export function watchMine(uid, cb) { setTimeout(() => { cb('in', { u2: PROF.u2 }, true); cb('me', PROF.u1, true); }, 80); return () => {}; }
export const getMany = async (col, ids) => (col === 'users' ? Object.fromEntries(ids.filter(i => PROF[i]).map(i => [i, PROF[i]])) : {});
export function watchCos(ids, cb) { setTimeout(() => cb({}), 60); return () => {}; }
export const watchPriv = (u, cb) => { setTimeout(() => cb([]), 60); return () => {}; };
export const watchPhoto = (u, cb) => { setTimeout(() => cb(''), 60); return () => {}; };
export const watchReads = noop, watchChat = noop, watchGroups = (u, cb) => { setTimeout(() => cb([]), 60); return () => {}; };
export const savePriv = async () => {}, saveProfile = async () => {}, saveStats = async () => {}, getStats = async () => null;
export const google = async () => {}, emailIn = async () => {}, emailUp = async () => {}, resetPwd = async () => {}, deleteAccount = async () => {}, logout = async () => {};
export const sendCallLog = async () => {}, delMsg = async () => {}, newGroup = async () => ({}), addGroup = async () => {}, setGroup = async () => {};
export const newDuel = async () => {}, watchDuel = noop, myDuels = async () => [], playDuel = async () => {}, delDuel = async () => {}, getDaily = async () => null, putDaily = async () => {};
export const sendVideo = async () => {}, sendVoice = async () => {}, reactMsg = async () => {}, sendInvite = async () => {}, sendMsg = async () => {}, markChat = async () => {};
export const savePhoto = async () => {}, delPhoto = async () => {}, callCreate = async () => ({}), callUpdate = async () => {}, callWatch = noop, callIncoming = noop, callCand = async () => {}, callCands = noop;
export const saveToken = async () => {}, getPushUrl = () => '', pushStatus = async () => ({}), idToken = async () => '', pushBase = async () => '', push = async () => ({}), enablePush = async () => {}, enableWebPush = async () => {}, reportBug = async () => {};
export const search = async () => [], lock = async () => {}, unlock = async () => {}, reload = async () => {}, protocol = '', png = async () => '';

let mailOk = !(() => { try { return localStorage.getItem('mock_mail'); } catch (e) { return ''; } })();
export const mailToDo = () => !mailOk, mailSend = async () => {}, mailCheck = async () => { try { mailOk = localStorage.getItem('mock_mail') !== '1'; } catch (e) {} return mailOk; }, serverNow = async () => Date.now();
