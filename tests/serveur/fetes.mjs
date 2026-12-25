// Messages de fête (worker/fetes.js) : à chacun la fête de son pays, dans sa langue, une seule fois par appareil
import { put, get, S, user, check, end, env, setNow, tick, DB, P, stats, W } from './banc.mjs';
import { readFileSync } from 'node:fs';
globalThis.WebSocketRequestResponsePair = class {}; const ST = new Map(), G = k => structuredClone(ST.get(k)); let demandes = 0;
const storage = { async get(k) { if (Array.isArray(k)) { if (k.length > 128) throw new Error('128 au plus'); return new Map(k.filter(x => ST.has(x)).map(x => [x, G(x)])); } return G(k); }, async put(o, v) { if (typeof o === 'string') { ST.set(o, structuredClone(v)); return; } if (Object.keys(o).length > 128) throw new Error('128 au plus'); for (const k in o) ST.set(k, structuredClone(o[k])); }, async list() { return new Map(); } };
const PR = new W.Presence({ storage, setWebSocketAutoResponse() {}, getWebSockets: () => [] }, env), E = { ...env, PRESENCE: { idFromName: x => x, get: () => ({ fetch: (u, o) => { demandes++; return PR.fetch(new Request(u, o)); } }) } };
const CRON = '2-57/5 * * * *', toml = readFileSync(new URL('../../worker/wrangler.toml', import.meta.url), 'utf8'), crons = toml.match(/crons = \[(.*)\]/)[1];
check('programmé chez Cloudflare, 5 programmations au plus', [crons.includes('"' + CRON + '"'), crons.split(',').length <= 5], [true, true]);
const tel = (n, z, l, o = {}) => put('tokens/' + n, { t: S(o.t || ('jeton-' + n).padEnd(70, 'x')), p: S(o.p || 'android3'), l: S(l), ...(z ? { z: S(z) } : {}) });
const passe = async () => { const l = [], r0 = stats.reads; demandes = 0; stats.fcm.length = 0; await W.default.scheduled({ cron: CRON }, E, { waitUntil: p => l.push(p) }); await Promise.all(l); passe.cout = stats.reads - r0 + demandes + stats.fcm.length; return stats.fcm.map(m => [m.token.replace(/^jeton-|x+$/g, ''), m.notification.title]); };
const tour = async (n = 14) => { let r = []; for (let i = 0; i < n; i++) { r = r.concat(await passe()); tick(5 * 60e3); } return Object.fromEntries(r.sort()); }, vide = () => { for (const k of [...DB.keys()]) if (k.startsWith(P + 'tokens/')) DB.delete(k); ST.clear(); };

// Noël, 25 décembre 2026, 14 h à Paris
setNow('2026-12-25T13:00:00Z');
tel('paris', 'Europe/Paris', 'fr'); tel('berlin', 'Europe/Berlin', 'de'); tel('iphone', 'Europe/Paris', 'es', { p: 'web' }); tel('rio', 'America/Sao_Paulo', 'pt'); tel('manille', 'Asia/Manila', 'en'); tel('beyrouth', 'Asia/Beirut', 'ar'); tel('ancien', '', 'fr', { p: 'legacy3' });
tel('casa', 'Africa/Casablanca', 'fr'); tel('istanbul', 'Europe/Istanbul', 'tr'); tel('parisar', 'Europe/Paris', 'ar'); tel('moscou', 'Europe/Moscow', 'ru'); tel('delhi', 'Asia/Calcutta', 'hi'); tel('vieuxar', '', 'ar'); tel('tokyo', 'Asia/Tokyo', 'ja'); tel('la', 'America/Los_Angeles', 'en'); tel('jakarta', 'Asia/Jakarta', 'id');
let r = await tour(3); check('Noël : ceux qui le fêtent, dans leur langue, iPhone et vieilles versions compris ; pas la nuit, pas au Maroc, en Turquie, en Russie, en Inde', r, { ancien: '🎄 Joyeux Noël !', berlin: '🎄 Frohe Weihnachten!', beyrouth: '🎄 عيد ميلاد مجيد!', iphone: '🎄 ¡Feliz Navidad!', manille: '🎄 Merry Christmas!', paris: '🎄 Joyeux Noël !', rio: '🎄 Feliz Natal!' });
tel('paris', 'Europe/Paris', 'fr'); tel('paris2', 'Europe/Paris', 'fr', { t: 'jeton-paris'.padEnd(70, 'x') }); tick(3600e3); check('appli rouverte, ou deuxième compte sur le même téléphone : pas de deuxième message', await tour(14), {});
setNow('2026-12-25T17:30:00Z'); check('le soir, au tour des États-Unis de l’ouest', await tour(3), { la: '🎄 Merry Christmas!' });
setNow('2026-12-26T12:00:00Z'); check('le lendemain : rien', await tour(3), {}); check('et rien n’est lu', passe.cout, 0);
// contenu
vide(); setNow('2026-12-25T13:00:00Z'); tel('a', 'Europe/Paris', 'fr'); tel('b', '', 'fr', { p: 'android2' }); await passe(); let m = Object.fromEntries(stats.fcm.map(x => [x.token.slice(6, 7), x]));
check('contenu : réglage « Rappels » des téléphones à jour, ancien réglage sinon, disparaît à 22 h', [m.a.data, m.a.android.notification.channel_id, m.a.android.notification.tag, m.a.android.ttl, m.a.webpush.headers.TTL, m.b.android.notification.channel_id, m.a.notification.body.includes('TWIKAP Arcade')], [{ type: 'fete' }, 'rappels', 'fete', '28800s', '28800', 'social2', true]);
// beaucoup d'appareils : chacun une fois, dans les limites de l'offre gratuite
vide(); for (let i = 0; i < 150; i++) tel('n' + String(i).padStart(3, '0'), i % 3 ? 'Europe/Paris' : 'Africa/Casablanca', 'fr'); let max = 0, tous = [], cout = 0; for (let i = 0; i < 14; i++) { const x = await passe(); max = Math.max(max, x.length); cout = Math.max(cout, passe.cout); tous = tous.concat(x.map(y => y[0])); tick(5 * 60e3); }
check('150 appareils : les 100 de Paris, une fois chacun, 20 par passage', [tous.length, new Set(tous).size, max, cout <= 50], [100, 100, 20, true]);
stats.morts.add('jeton-mort'.padEnd(70, 'x')); vide(); tel('mort', 'Europe/Paris', 'fr'); await passe(); check('appli désinstallée : fiche effacée', get('tokens/mort') === undefined);

// les autres fêtes
const le = async (t, l, n = 4) => { vide(); setNow(t); for (const [k, z, g] of l) tel(k, z, g); return tour(n); };
check('Nouvel An : tout le monde sauf calendriers à part, avec l’année', await le('2027-01-01T11:00:00Z', [['fr', 'Europe/Paris', 'fr'], ['ma', 'Africa/Casablanca', 'ar'], ['ru', 'Europe/Moscow', 'ru'], ['ir', 'Asia/Tehran', 'en']]), { fr: '🎉 Bonne année 2027 !', ma: '🎉 سنة 2027 سعيدة!', ru: '🎉 С Новым 2027 годом!' });
check('Noël orthodoxe', await le('2027-01-07T11:00:00Z', [['ru', 'Europe/Moscow', 'ru'], ['fr', 'Europe/Paris', 'fr']]), { ru: '🎄 С Рождеством!' });
check('Aïd el-Fitr 2027 : pays, et arabe ou turc partout', await le('2027-03-10T11:00:00Z', [['ma', 'Africa/Casablanca', 'fr'], ['dz', 'Africa/Algiers', 'ar'], ['tr', 'Europe/Istanbul', 'tr'], ['par', 'Europe/Paris', 'ar'], ['ber', 'Europe/Berlin', 'tr'], ['id', 'Asia/Jakarta', 'id'], ['pfr', 'Europe/Paris', 'fr'], ['in', 'Asia/Calcutta', 'hi']], 6), { ber: '🌙 Ramazan Bayramınız kutlu olsun!', dz: '🌙 عيد مبارك!', id: '🌙 Selamat Idulfitri!', ma: '🌙 Aïd Moubarak !', par: '🌙 عيد مبارك!', tr: '🌙 Ramazan Bayramınız kutlu olsun!' });
check('Nouvel An lunaire 2027', await le('2027-02-06T07:00:00Z', [['vn', 'Asia/Saigon', 'vi'], ['tw', 'Asia/Taipei', 'zt'], ['pzh', 'Europe/Paris', 'zh'], ['pfr', 'Europe/Paris', 'fr'], ['jp', 'Asia/Tokyo', 'ja']]), { tw: '🧧 春節快樂！', vn: '🧧 Chúc mừng năm mới!' });
check('Diwali 2027 : Inde, ancien nom du fuseau compris', await le('2027-10-29T11:00:00Z', [['a', 'Asia/Calcutta', 'hi'], ['b', 'Asia/Kolkata', 'en'], ['c', 'Asia/Calcutta', 'ur'], ['d', 'Europe/Paris', 'ta'], ['e', 'Asia/Karachi', 'ur']]), { a: '🪔 दीपावली की शुभकामनाएँ!', b: '🪔 Happy Diwali!', d: '🪔 தீபாவளி வாழ்த்துகள்!' });
check('14 juillet : France et outre-mer, pas la Belgique', await le('2027-07-14T10:00:00Z', [['fr', 'Europe/Paris', 'fr'], ['re', 'Indian/Reunion', 'fr'], ['be', 'Europe/Brussels', 'fr'], ['vieux', '', 'fr']]), { fr: '🎆 Bonne fête nationale !', re: '🎆 Bonne fête nationale !' }); check('seules les fiches de ces pays sont lues', stats.docs < 1e9 && passe.cout <= 3);
check('21 juillet : Belgique', await le('2027-07-21T10:00:00Z', [['fr', 'Europe/Paris', 'fr'], ['be', 'Europe/Brussels', 'fr']]), { be: '🎆 Bonne fête nationale !' });
check('Pâques 28 mars 2027, orthodoxe 2 mai', [await le('2027-03-28T10:00:00Z', [['fr', 'Europe/Paris', 'fr'], ['gr', 'Europe/Athens', 'en']]), await le('2027-05-02T10:00:00Z', [['fr', 'Europe/Paris', 'fr'], ['gr', 'Europe/Athens', 'en']])], [{ fr: '🐣 Joyeuses Pâques !' }, { gr: '🐣 Happy Easter!' }]);
check('Thanksgiving : États-Unis 25 novembre 2027, Canada 11 octobre', [await le('2027-11-25T18:00:00Z', [['us', 'America/New_York', 'en'], ['ca', 'America/Toronto', 'en']]), await le('2027-10-11T18:00:00Z', [['us', 'America/New_York', 'en'], ['ca', 'America/Toronto', 'fr']])], [{ us: '🦃 Happy Thanksgiving!' }, { ca: '🦃 Joyeux Thanksgiving !' }]);
check('vœu dans la langue du pays', [await le('2027-04-13T06:00:00Z', [['th', 'Asia/Bangkok', 'en']]), await le('2027-10-02T09:00:00Z', [['il', 'Asia/Jerusalem', 'en'], ['ila', 'Asia/Jerusalem', 'ar']])], [{ th: '💦 สุขสันต์วันสงกรานต์!' }, { il: '🍎 שנה טובה!' }]);
check('jour sans fête : rien n’est lu', [await le('2027-06-08T11:00:00Z', [['fr', 'Europe/Paris', 'fr']]), passe.cout], [{}, 0]);
end();
