// S7 et B9 : le statut « en ligne » ne se voit qu'entre amis, et plus de 128 amis ne fait plus planter
import { put, S, A, setNow, getNow, tick, user, check, end, W, env, stats } from './banc.mjs';
const RR = globalThis.Response; globalThis.Response = class extends RR { constructor(b, i = {}) { if (i.status === 101) { super(null, { status: 200 }); this.webSocket = i.webSocket; } else super(b, i); } };
class WS { constructor() { this.readyState = 1; this.recu = []; } serializeAttachment(x) { const s = JSON.stringify(x); if (s.length > 16384) throw new Error('attachement trop gros'); this.at = s; } deserializeAttachment() { return this.at ? JSON.parse(this.at) : null; } send(m) { this.recu.push(JSON.parse(m)); } close() { this.readyState = 3; } }
globalThis.WebSocketPair = class { constructor() { this[0] = new WS(); this[1] = new WS(); } }; globalThis.WebSocketRequestResponsePair = class {};
const ST = new Map(); let sockets = [], alarme = null;
const storage = { async get(k) { if (Array.isArray(k)) { if (k.length > 128) throw new Error('Maximum number of keys is 128.'); return new Map(k.filter(x => ST.has(x)).map(x => [x, structuredClone(ST.get(x))])); } return structuredClone(ST.get(k)); }, async put(k, v) { ST.set(k, structuredClone(v)); }, async delete(k) { ST.delete(k); }, async list({ prefix }) { return new Map([...ST].filter(([k]) => k.startsWith(prefix))); }, async getAlarm() { return alarme; }, async setAlarm(t) { alarme = t; } };
const state = { storage, setWebSocketAutoResponse() {}, acceptWebSocket(w) { sockets.push(w); }, getWebSockets: () => sockets, getWebSocketAutoResponseTimestamp: () => null };
let P = new W.Presence(state, env); setNow('2026-12-22T09:00:00Z');
const entre = async (uid, h) => { await P.fetch(new Request('https://x/presence' + (h ? '?h=1' : ''), { headers: { 'X-Uid': uid } })); return sockets[sockets.length - 1]; };
const dit = (ws, m) => P.webSocketMessage(ws, JSON.stringify(m)), sort = async ws => { ws.readyState = 3; sockets = sockets.filter(x => x !== ws); await P.gone(ws); };
const tout = ws => (ws.recu.filter(x => x.t === 'all').pop() || {}).s || {}, vu = (ws, u) => ws.recu.filter(x => x.t === 'p' && x.u === u).pop();
const id = x => ('joueurPres' + x).padEnd(28, 'x'), [AA, BB, CC, DD] = ['A', 'B', 'C', 'D'].map(id);
user(AA, 'A', [BB]); user(BB, 'B', [AA]); user(CC, 'C', [AA]); user(DD, 'D', []); // A et B amis ; C a seulement envoyé une demande à A ; D ne connaît personne
{
  const a = await entre(AA); await dit(a, { t: 'sub', ids: [BB] }); await dit(a, { t: 'act', g: 'Snake' });
  const b = await entre(BB), c = await entre(CC), d = await entre(DD); await dit(b, { t: 'sub', ids: [AA] }); await dit(c, { t: 'sub', ids: [AA] }); await dit(d, { t: 'sub', ids: [AA, BB] });
  check('un ami voit le statut et le jeu', tout(b)[AA], { on: 1, act: 'Snake' }); const cache = x => !x || (!x.on && !x.act && !x.seen);
  check('demande pas acceptée : rien', cache(tout(c)[AA])); check('inconnu : rien', [cache(tout(d)[AA]), cache(tout(d)[BB])], [true, true]);
  await dit(a, { t: 'act', g: 'Carnage' }); check('changement de jeu : l’ami est prévenu, pas les autres', [vu(b, AA) && vu(b, AA).act, vu(c, AA), vu(d, AA)], ['Carnage', undefined, undefined]);
  // A accepte C pendant que tout le monde est connecté
  user(AA, 'A', [BB, CC]); await dit(a, { t: 'sub', ids: [BB, CC] }); await dit(a, { t: 'act', g: 'Tong' }); check('demande acceptée : C le voit', vu(c, AA) && vu(c, AA).act, 'Tong');
  // A retire B
  user(AA, 'A', [CC]); await dit(a, { t: 'sub', ids: [CC] }); const n = b.recu.length; await dit(a, { t: 'act', g: '' }); check('ami retiré : B ne reçoit plus rien', b.recu.length, n); await dit(b, { t: 'sub', ids: [AA] }); check('et ne voit plus rien', cache(tout(b)[AA]));
  tick(60e3); await sort(a); check('déconnexion : C voit « vu à »', [vu(c, AA).on, vu(c, AA).seen], [0, getNow()]); await dit(c, { t: 'sub', ids: [AA] }); check('dernière connexion pour un ami', tout(c)[AA].seen, getNow()); await dit(d, { t: 'sub', ids: [AA, CC] }); check('dernière connexion : pas pour un inconnu', cache(tout(d)[AA]));
  // l'objet est mis en veille puis réveillé (mémoire perdue)
  P = new W.Presence(state, env); const a2 = await entre(AA); check('après une mise en veille : C prévenu', vu(c, AA).on, 1); await sort(a2);
}
{ // statut caché
  user(id('H'), 'H', [CC]); user(CC, 'C', [AA, id('H')]); const c = sockets.find(x => x.deserializeAttachment().uid === CC); await dit(c, { t: 'sub', ids: [AA, id('H')] }); const n = c.recu.length, h = await entre(id('H'), true); await dit(h, { t: 'sub', ids: [CC] }); await dit(h, { t: 'act', g: 'Snake' }); check('statut masqué : personne ne voit', c.recu.length, n); await sort(h);
}
{ // 200 amis hors ligne
  const am = Array.from({ length: 200 }, (_, i) => id('Z' + i)); user(id('G'), 'G', am); for (const x of am) { user(x, 'z', [id('G')]); } for (const x of am.slice(0, 190)) { const w = await entre(x); await sort(w); }
  const g = await entre(id('G')); let err = ''; try { await dit(g, { t: 'sub', ids: am }); } catch (e) { err = e.message; } check('200 amis : pas de plantage', err, ''); check('dernières connexions reçues', Object.values(tout(g)).filter(x => x.seen).length, 190);
}
{ const r0 = stats.reads; const w = await entre(DD); await dit(w, { t: 'sub', ids: [] }); check('une connexion coûte 1 lecture de la base au plus', stats.reads - r0 <= 1); }
{ // premier ami : ajouté pendant la connexion, avant la première liste demandée
  const N1 = id('N'), M1 = id('M'); user(N1, 'N', []); user(M1, 'M', [N1]); const x = await entre(N1), y = await entre(M1); user(N1, 'N', [M1]); await dit(x, { t: 'sub', ids: [M1] }); await dit(y, { t: 'sub', ids: [N1] }); await dit(x, { t: 'act', g: 'Snake' }); check('premier ami : il voit le nouveau en ligne', !!(tout(y)[N1] || {}).on, true);
  const r0 = stats.reads; for (let i = 0; i < 6; i++) await dit(y, { t: 'sub', ids: [N1] }); await dit(x, { t: 'sub', ids: [M1] }); check('la liste d’amis n’est pas relue sans raison', stats.reads - r0 <= 7, true); }
{ // rappels : dernier passage demandé par le serveur, même pour un statut masqué ; ne réveille ni ne prévient personne
  const V = [id('V'), id('W'), id('X')], v = await entre(V[0]), h = await entre(V[1], true), n = sockets.map(x => x.recu.length); const p = await entre(V[2]); await sort(p); const t = getNow(); tick(9e5);
  const r = await (await P.fetch(new Request('https://presence/vus', { method: 'POST', body: JSON.stringify([...V, id('inconnu'), ...Array.from({ length: 150 }, (_, i) => id('Q' + i))]) }))).json();
  check('dernier passage : en ligne, masqué, parti, jamais vu', [r[V[0]], r[V[1]], r[V[2]], r[id('inconnu')]], [getNow(), getNow(), t, 0]); check('sans connexion ni message en plus', [sockets.length, sockets.map(x => x.recu.length)], [n.length, n]); await sort(v); await sort(h); }
end();
