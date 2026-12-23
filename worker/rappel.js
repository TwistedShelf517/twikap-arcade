// Rappel « reviens jouer » : une notif toutes les 5 h aux joueurs de l'appli Android, +5 Éclats quand ils la touchent. Rien la nuit (22 h à 9 h, heure du joueur).
// Pas de liste à tenir : « up » dans tokens/{joueur} est l'heure à partir de laquelle on compte les 5 h. L'appli l'écrit à chaque ouverture, le serveur à chaque rappel.
// « o » = dernière vraie ouverture, gardée quand le serveur change « up » (l'appli l'efface en réécrivant sa fiche). « z » = fuseau horaire, écrit par les versions de l'appli qui savent donner les Éclats. « a » = 'jeux' : appli sans TwikapMaster (textes rapA).
import { nt } from './notif-i18n.js';
export const RAPPEL_CRON = '*/5 * * * *'; // aussi dans wrangler.toml
const PAUSE = 5 * 3600e3, LOIN = 30 * 864e5, GAIN = 5, MATIN = 9 * 60, SOIR = 22 * 60;
const LOT = 15; // par passage, pour rester sous les 50 demandes et les 10 ms de calcul de l'offre gratuite de Cloudflare : 180 rappels par heure, assez pour environ 700 joueurs
// Essai du 23/12/2026 à 18 h 30 (heure de Paris), demandé par Luca : un rappel pour le compte admin seulement, une fois, sans attendre 5 h. À retirer ensuite avec essai().
export const ESSAI = Date.UTC(2026, 11, 23, 17, 30);
const PARIS = 'Europe/Paris', heures = new Map();
// minutes depuis minuit chez le joueur (fuseau absent ou inconnu : Paris)
function minutes(z, t) {
  if (!heures.has(z)) { const f = x => new Intl.DateTimeFormat('en-GB', { timeZone: x, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); let v; try { v = f(z || PARIS); } catch (e) { v = f(PARIS); } heures.set(z, v); }
  const [h, m] = heures.get(z).format(t).split(':'); return h * 60 + +m;
}
export function rappelMake({ DOCS, PROJECT, sv, iv, ivL, str, ival, getRaw, getDoc, commitRaw, fsPost, googleToken, hmacKey, b64u, ub64u, enc, clockNow, walletView }) {
  const D = x => DOCS + '/' + x, ts = x => ({ timestampValue: new Date(x).toISOString() }), ms = (f, k) => Date.parse((f && f[k] && f[k].timestampValue) || '') || 0;
  const liste = async (env, q) => (await fsPost(env, ':runQuery', { structuredQuery: { from: [{ collectionId: 'tokens' }], ...q } })).filter(x => x.document).map(({ document: d }) => ({ uid: d.name.split('/').pop(), f: d.fields || {}, u: d.updateTime }));
  const plus = (path, k, n) => ({ update: { name: D(path), fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [{ fieldPath: k, increment: iv(n) }] });
  const texte = (uid, at) => enc.encode('rappel|' + uid + '|' + at);
  // dernier passage de chaque joueur, donné par le statut en ligne (en ligne : maintenant)
  async function vus(env, ids) { try { return await (await env.PRESENCE.get(env.PRESENCE.idFromName('all')).fetch('https://presence/vus', { method: 'POST', body: JSON.stringify(ids) })).json(); } catch (e) { return {}; } }

  async function envoie(env) {
    const t = Date.now(), l = await liste(env, { where: { fieldFilter: { field: { fieldPath: 'up' }, op: 'LESS_THAN_OR_EQUAL', value: ts(t - PAUSE) } }, orderBy: [{ field: { fieldPath: 'up' }, direction: 'ASCENDING' }], limit: LOT });
    if (!l.length) return;
    // plusieurs comptes sur le même téléphone : seul le dernier ouvert reçoit le rappel
    const J = [...new Set(l.map(x => str(x.f, 't')).filter(Boolean))], actif = new Map(), ouvert = f => ms(f, 'o') || ms(f, 'up');
    const [memes, v] = await Promise.all([J.length ? liste(env, { where: { fieldFilter: { field: { fieldPath: 't' }, op: 'IN', value: { arrayValue: { values: J.map(sv) } } } } }) : [], vus(env, l.map(x => x.uid))]);
    for (const x of memes) { const j = str(x.f, 't'), a = actif.get(j); if (!a || ouvert(x.f) > a[1]) actif.set(j, [x.uid, ouvert(x.f)]); }
    const W = [], envois = [];
    for (const x of l) {
      const j = str(x.f, 't'), mn = minutes(str(x.f, 'z'), t), vu = v[x.uid] || 0; let up = t;
      if (!j || str(x.f, 'p') === 'web' || (actif.get(j) || [])[0] !== x.uid) up = t + LOIN; // site, iPhone, ou téléphone passé à un autre compte
      else if (vu > t - PAUSE) up = vu; // appli restée ouverte : il jouait il y a moins de 5 h
      else if (mn < MATIN || mn >= SOIR) up = t + (MATIN - mn + 1440) % 1440 * 60e3 - PAUSE; // la nuit : reporté au matin
      else envois.push({ ...x, j, mn });
      W.push({ update: { name: D('tokens/' + x.uid), fields: { up: ts(up), o: x.f.o || x.f.up } }, updateMask: { fieldPaths: ['up', 'o'] }, currentDocument: { updateTime: x.u } });
    }
    if (envois.length) W.push(plus('stat/' + clockNow(t).day, 'rs', envois.length));
    // toujours noter avant d'envoyer : jamais deux fois le même rappel. Refusé = une fiche vient de changer (appli ouverte à l'instant) : on recommence au passage suivant
    if (!(await commitRaw(env, W)).ok || !envois.length) return;
    await pousse(env, envois, t);
  }

  async function essai(env) {
    const t = Date.now(); if (t < ESSAI || t >= ESSAI + 15 * 60e3) return;
    const uid = str((await getRaw(env, 'cfg/admin')).fields, 'u'), f = uid ? (await getRaw(env, 'tokens/' + uid)).fields : 0, j = str(f, 't');
    if (!j || str(f, 'p') === 'web') return;
    // la fiche cfg/rappel ne se crée qu'une fois : un seul envoi, même si le passage suivant arrive pendant ce temps
    if ((await commitRaw(env, [{ update: { name: D('cfg/rappel'), fields: { essai: ts(t) } }, currentDocument: { exists: false } }, plus('stat/' + clockNow(t).day, 'rs', 1)])).ok) await pousse(env, [{ uid, f, j, mn: minutes(str(f, 'z'), t) }], t);
  }

  async function pousse(env, envois, t) {
    const tok = await googleToken(env), cle = await hmacKey(env), num = Math.floor(t / PAUSE) % 3 + 1, partis = [];
    await Promise.all(envois.map(async x => {
      const lg = str(x.f, 'l'), neuf = !!str(x.f, 'z'), p = str(x.f, 'p');
      const message = { token: x.j, notification: { title: nt(lg, (str(x.f, 'a') === 'jeux' ? 'rapA' : 'rap') + num), body: nt(lg, neuf ? 'rapB' : 'rapV', { k: GAIN }) }, data: { type: 'rappel', k: t + '.' + b64u(await crypto.subtle.sign('HMAC', cle, texte(x.uid, t))) },
        android: { priority: 'HIGH', ttl: Math.max(600, Math.min(PAUSE / 1e3, (SOIR - x.mn) * 60)) + 's', notification: { channel_id: neuf ? 'rappels' : /3$/.test(p) ? 'social3' : p === 'android2' ? 'social2' : 'social', sound: 'default', tag: 'rappel' } } };
      const r = await fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ message }) });
      if (r.status === 404) partis.push(x.uid); // appli désinstallée
    }));
    if (partis.length) await commitRaw(env, partis.map(u => ({ delete: D('tokens/' + u) })));
  }

  // Notif touchée : la clé prouve que le rappel vient d'ici et pour ce joueur. « rp » = dernier rappel payé : chacun ne paie qu'une fois, et jamais deux en moins de 5 h
  // (l'appli écrit elle-même « up » : un tricheur pourrait le reculer pour recevoir plus de rappels)
  async function pris(env, uid, b, t) {
    const m = /^(\d{13})\.([\w-]{43})$/.exec(String(b.k || ''));
    if (!m || !(await crypto.subtle.verify('HMAC', await hmacKey(env), ub64u(m[2]), texte(uid, m[1])))) return { error: 'Rappel inconnu', status: 400 };
    for (let tries = 0; tries < 4; tries++) {
      const [w, cos] = await Promise.all([getRaw(env, 'wallet/' + uid), getDoc(env, 'cos/' + uid)]), f = w.fields || {};
      if (+m[1] < ival(f, 'rp') + PAUSE) return { ok: true, already: true, w: walletView(env, f, cos, t) };
      const up = { e: iv(ival(f, 'e') + GAIN), tot: iv(ival(f, 'tot') + GAIN), rp: ivL(+m[1]) };
      const r = await commitRaw(env, [{ update: { name: D('wallet/' + uid), fields: up }, updateMask: { fieldPaths: Object.keys(up) }, currentDocument: w.updateTime ? { updateTime: w.updateTime } : { exists: false } }, plus('stat/' + clockNow(t).day, 'rc', 1)]);
      if (r.ok) return { ok: true, win: GAIN, w: walletView(env, { ...f, ...up }, cos, t) };
      if (r.status !== 400 && r.status !== 409) throw new Error('écriture ' + r.status);
    }
    return { error: 'Réessaie', status: 503 };
  }
  return { envoie, essai, pris };
}
