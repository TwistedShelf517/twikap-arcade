// Messages de fête : une notif à tous les appareils inscrits (Android, iPhone, navigateur), dans la langue de l'appli, le jour des fêtes de leur pays.
// Le pays vient du fuseau horaire de l'appareil (tokens/{joueur}, champ « z »), jamais d'une question sur la religion. Certaines langues comptent aussi :
// l'arabe, l'ourdou et le turc reçoivent l'Aïd partout dans le monde, et pas Noël ; le hindi, Diwali ; le chinois, le vietnamien et le coréen, le Nouvel An lunaire.
// Envoyé entre 9 h et 22 h, heure de l'appareil. Une fois par fête et par appareil : noté dans l'objet Presence, sous « v: » (l'appli réécrit sa fiche tokens à chaque ouverture).
import { nt } from './notif-i18n.js';
import { paysDe, fuseauxDe } from './fuseaux.js';
export const FETES_CRON = '2-57/5 * * * *'; // aussi dans wrangler.toml ; à part des rappels, pour avoir ses propres 50 demandes et 10 ms de calcul (offre gratuite de Cloudflare)
const LOT = 20, PAGE = 60, MATIN = 9, SOIR = 22, TOUR = 55 * 60e3;
const mots = s => new Set(s.split(/\s+/).filter(Boolean)), plus = (...l) => new Set(l.flatMap(x => [...x]));

// ---- pays ----
const EUROPE = mots('FR BE CH LU MC AD DE AT LI NL IE GB IM JE GG GI IT SM VA ES PT MT PL CZ SK HU SI HR LT LV EE FI SE NO DK IS FO GL AX SJ');
const AMERIQUES = mots('US CA MX GT BZ HN SV NI CR PA JM HT DO PR BS BB TT GD LC VC AG KN DM CO VE EC PE BO CL AR UY PY BR GY SR GF GP MQ BL MF PM AW CW SX BQ KY BM TC VG VI AI MS FK CU');
const PACIFIQUE = mots('AU NZ FJ PG SB VU WS TO KI FM MH PW NR TV NC PF WF GU AS MP CK NU TK NF PN');
const AFRIQUE = mots('ZA NA BW LS SZ ZW ZM MW MZ AO CG CD GA GQ ST CM CF GH TG BJ CI LR KE UG RW BI TZ MG RE SC CV NG SH');
const ORTHODOXES = mots('RU BY RS ME MK GE MD ET ER');
const CHRETIENS = plus(EUROPE, AMERIQUES, PACIFIQUE, AFRIQUE, mots('PH TL'));
const AID = mots('MA DZ TN LY EG MR EH SN ML NE TD SD SO DJ KM YT GM GN SL BF CI NG TR AZ KZ UZ TM KG TJ AF PK BD MV ID MY BN SA YE OM AE QA BH KW IQ IR SY JO LB PS');
// ---- dates qui changent chaque année ----  À prolonger avant fin 2033.
// Aïd : lendemain de la date du calendrier d'Arabie saoudite, pour que la fête ait commencé partout (la lune décide, à un jour près)
const AID_FITR = mots('2027-03-10 2028-02-27 2029-02-15 2030-02-05 2031-01-25 2032-01-15 2033-01-04 2033-12-24'), AID_ADHA = mots('2027-05-17 2028-05-06 2029-04-25 2030-04-14 2031-04-03 2032-03-23 2033-03-13');
const LUNE = mots('2027-02-06 2028-01-26 2029-02-13 2030-02-03 2031-01-23 2032-02-11 2033-01-31'), AUTOMNE = mots('2027-09-15 2028-10-03 2029-09-22 2030-09-12 2031-10-01 2032-09-19 2033-09-08');
const DIWALI = mots('2027-10-29 2028-10-17 2029-11-05 2030-10-26 2031-11-14 2032-11-02 2033-10-22'), HOLI = mots('2027-03-22 2028-03-11 2029-03-01 2030-03-20 2031-03-09 2032-03-27 2033-03-16');
const ROCH = mots('2027-10-02 2028-09-21 2029-09-10 2030-09-28 2031-09-18 2032-09-06 2033-09-24'), HANOUCCA = mots('2027-12-25 2028-12-13 2029-12-02 2030-12-21 2031-12-10 2032-11-28 2033-12-17');
const iso = t => new Date(t).toISOString().slice(0, 10);
function paques(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return iso(Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1)); }
function paquesO(y) { const d = (19 * (y % 19) + 15) % 30, e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7, n = d + e + 114; return iso(Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1) + 13 * 864e5); } // calendrier julien + 13 jours, bon jusqu'en 2099
const nieme = (y, mois, jour, n) => iso(Date.UTC(y, mois - 1, 1 + (jour - new Date(Date.UTC(y, mois - 1, 1)).getUTCDay() + 7) % 7 + 7 * (n - 1)));
// ---- fêtes nationales ---- (pays où la date est contestée ou en guerre : volontairement absents)
const NATION = new Map(('FR 07-14 GP 07-14 MQ 07-14 GF 07-14 RE 07-14 YT 07-14 PM 07-14 BL 07-14 MF 07-14 BE 07-21 CH 08-01 LU 06-23 MC 11-19 DE 10-03 AT 10-26 NL 04-27 IE 03-17 IT 06-02 ES 10-12 PT 06-10 MT 09-21 PL 11-11 CZ 10-28 HU 08-20 SI 06-25 HR 05-30 RO 12-01 GR 03-25 CY 10-01 BG 03-03 LT 02-16 LV 11-18 EE 02-24 FI 12-06 SE 06-06 NO 05-17 DK 06-05 IS 06-17 AL 11-28 RS 02-15 ME 07-13 MK 09-08 MD 08-27 GE 05-26 AM 09-21 AZ 05-28 TR 10-29 '
  + 'US 07-04 PR 07-04 CA 07-01 MX 09-16 GT 09-15 HN 09-15 SV 09-15 NI 09-15 CR 09-15 PA 11-03 JM 08-06 DO 02-27 BS 07-10 BB 11-30 TT 08-31 CO 07-20 VE 07-05 EC 08-10 PE 07-28 BO 08-06 CL 09-18 AR 07-09 UY 08-25 PY 05-14 BR 09-07 GY 02-23 SR 11-25 '
  + 'MA 11-18 DZ 07-05 TN 03-20 MR 11-28 SN 04-04 ML 09-22 GN 10-02 CI 08-07 BF 12-11 NE 12-18 TD 08-11 BJ 08-01 TG 04-27 GH 03-06 NG 10-01 CM 05-20 GA 08-17 CG 08-15 CD 06-30 CF 12-01 CV 07-05 GM 02-18 SL 04-27 LR 07-26 KE 12-12 UG 10-09 TZ 12-09 RW 07-01 BI 07-01 MG 06-26 MU 03-12 KM 07-06 DJ 06-27 SC 06-29 ZA 04-27 NA 03-21 BW 09-30 LS 10-04 ZW 04-18 ZM 10-24 MW 07-06 MZ 06-25 AO 11-11 SO 07-01 EG 07-23 '
  + 'SA 09-23 AE 12-02 QA 12-18 BH 12-16 KW 02-25 OM 11-20 JO 05-25 LB 11-22 IQ 10-03 PK 08-14 BD 03-26 IN 08-15 LK 02-04 BT 12-17 ID 08-17 MY 08-31 SG 08-09 BN 02-23 TH 12-05 KH 11-09 LA 12-02 VN 09-02 PH 06-12 KZ 12-16 UZ 09-01 TM 09-27 KG 08-31 TJ 09-09 FJ 10-10 PG 09-16 VU 07-30 WS 06-01 TO 11-04').match(/\w\w \d\d-\d\d/g).map(x => x.split(' ')));

// ---- les fêtes ----  k : texte de notif-i18n.js, ou s : le vœu dans la langue du pays ; p : pays ; l : langues, où que soit l'appareil ; sauf : langues qui ne la reçoivent pas ; monde : fêtée presque partout
const F = [
  { id: 'songkran', s: '💦 สุขสันต์วันสงกรานต์!', p: mots('TH'), le: y => y + '-04-13' }, { id: 'khmer', s: '💦 សួស្តីឆ្នាំថ្មី!', p: mots('KH'), le: y => y + '-04-14' },
  { id: 'pimai', s: '💦 ສະບາຍດີປີໃໝ່!', p: mots('LA'), le: y => y + '-04-14' }, { id: 'thingyan', s: '💦 မင်္ဂလာနှစ်သစ်ပါ!', p: mots('MM'), le: y => y + '-04-17' },
  { id: 'avurudu', s: '🌸 සුභ අලුත් අවුරුද්දක් වේවා! இனிய புத்தாண்டு வாழ்த்துகள்!', p: mots('LK'), le: y => y + '-04-14' }, { id: 'boishakh', s: '🌸 শুভ নববর্ষ!', p: mots('BD'), le: y => y + '-04-14' }, { id: 'nepal', s: '🌸 नयाँ वर्षको शुभकामना!', p: mots('NP'), le: y => y + '-04-14' },
  { id: 'enkutatash', s: '🌼 መልካም አዲስ ዓመት!', p: mots('ET'), le: y => y + (y % 4 === 3 ? '-09-12' : '-09-11') },
  { id: 'roch', s: '🍎 שנה טובה!', p: mots('IL'), sauf: mots('ar'), t: ROCH }, { id: 'hanoucca', s: '🕎 חג חנוכה שמח!', p: mots('IL'), sauf: mots('ar'), t: HANOUCCA },
  { id: 'nation', k: 'fNation', sur: 1, p: { has: (c, d) => NATION.get(c) === d.slice(5) } },
  { id: 'noel', k: 'fNoel', monde: 1, p: plus(CHRETIENS, mots('RO GR CY BG UA MU SN BF SL TD LB JP KR HK MO SG')), sauf: mots('ar ur tr'), le: y => y + '-12-25' },
  { id: 'noelo', k: 'fNoel', p: ORTHODOXES, sauf: mots('ar ur tr'), le: y => y + '-01-07' }, { id: 'noela', k: 'fNoel', p: mots('AM'), le: y => y + '-01-06' },
  { id: 'an', k: 'fAn', monde: 1, p: { has: c => !/^(IR|AF|SA|ET)$/.test(c) }, le: y => y + '-01-01' },
  { id: 'paques', k: 'fPaques', monde: 1, p: plus(CHRETIENS, mots('AM')), sauf: mots('ar ur tr'), le: paques }, { id: 'paqueso', k: 'fPaques', p: plus(ORTHODOXES, mots('RO GR CY BG UA')), sauf: mots('ar ur tr'), le: paquesO },
  { id: 'fitr', k: 'fFitr', p: AID, l: mots('ar ur tr'), t: AID_FITR }, { id: 'adha', k: 'fAdha', p: AID, l: mots('ar ur tr'), t: AID_ADHA },
  { id: 'lune', k: 'fLune', p: mots('CN TW HK MO SG MY VN KR'), l: mots('zh zt vi ko'), sauf: mots('ar ur id'), t: LUNE }, { id: 'automne', k: 'fAutomne', p: mots('CN TW HK MO SG VN KR'), l: mots('zh zt vi ko'), t: AUTOMNE },
  { id: 'diwali', k: 'fDiwali', p: mots('IN NP MU FJ TT GY SR SG MY LK'), l: mots('hi mr te ta'), sauf: mots('ar ur'), t: DIWALI }, { id: 'holi', k: 'fHoli', p: mots('IN NP GY SR'), l: mots('hi mr te'), sauf: mots('ar ur ta'), t: HOLI },
  { id: 'norouz', k: 'fNorouz', p: mots('IR AF AZ KZ KG UZ TM TJ'), le: y => y + '-03-21' },
  { id: 'thanks', k: 'fThanks', sur: 1, p: mots('US PR'), le: y => nieme(y, 11, 4, 4) }, { id: 'thanksc', k: 'fThanks', sur: 1, p: mots('CA'), le: y => nieme(y, 10, 1, 2) }
];
const vides = { fr: 'FR', en: 'GB', es: 'ES', pt: 'PT', de: 'DE', ja: 'JP', ko: 'KR', zh: 'CN', zt: 'TW', vi: 'VN', ru: 'RU', tr: 'TR', id: 'ID', ur: 'PK', ar: 'MA', bn: 'BD', hi: 'IN', mr: 'IN', te: 'IN', ta: 'IN' }; // fuseau inconnu (vieille version de l'appli) : le pays le plus probable pour cette langue, sans fête nationale
const jour = (f, d) => (f.t ? f.t.has(d) : f.le ? f.le(+d.slice(0, 4)) === d : f.id === 'nation' && [...NATION.values()].includes(d.slice(5)));
// la fête de cet appareil ce jour-là (une seule au plus)
export function feteDe(z, l, d) { const c = paysDe(z), p = c || vides[l] || ''; return F.find(f => jour(f, d) && !(f.sur && !c) && !(f.sauf && f.sauf.has(l) && !(f.monde && AID.has(p))) && (f.p.has(p, d) || (f.l && f.l.has(l)))) || null; }
export const titreDe = (f, l, d) => f.s || nt(l, f.k, { y: d.slice(0, 4) });

export function fetesMake({ DOCS, PROJECT, sv, str, commitRaw, fsPost, googleToken }) {
  const H = new Map(), PARIS = 'Europe/Paris';
  const local = (z, t) => { if (!H.has(z)) { const f = x => new Intl.DateTimeFormat('en-GB', { timeZone: x, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }); let v; try { v = f(z || PARIS); } catch (e) { v = f(PARIS); } H.set(z, v); } const [, j, m, a, h] = /(\d+)\D+(\d+)\D+(\d+)\D+(\d+)/.exec(H.get(z).format(t)); return { d: a + '-' + m + '-' + j, h: +h }; };
  // quelles fiches lire : toutes pour une fête mondiale, sinon seulement celles des pays et des langues de la fête
  function plan(t) {
    const js = [...new Set([-12, 0, 14].map(h => iso(t + h * 3600e3)))], l = []; let monde = false; const zs = new Set(), ls = new Set();
    for (const d of js) for (const f of F) if (jour(f, d)) { l.push(f.id + d); if (f.monde) monde = true; const p = f.id === 'nation' ? [...NATION].filter(([, x]) => x === d.slice(5)).map(([c]) => c) : f.p instanceof Set ? [...f.p] : []; for (const c of p) for (const z of fuseauxDe(c)) zs.add(z); for (const x of f.l || []) ls.add(x); }
    if (!l.length) return null; const q = [], Z = [...zs].sort(); if (monde) q.push(null); else { for (let i = 0; i < Z.length; i += 30) q.push(['z', Z.slice(i, i + 30)]); if (ls.size) q.push(['l', [...ls].sort()]); }
    return { cle: l.join(), q };
  }
  async function envoie(env, t = Date.now()) {
    const p = plan(t); if (!p || !env.PRESENCE) return 0; // aucune fête nulle part : rien à lire
    const obj = env.PRESENCE.get(env.PRESENCE.idFromName('all')), demande = async b => (await obj.fetch('https://presence/fete', b ? { method: 'POST', body: JSON.stringify(b) } : {})).json();
    // où en est le tour de la liste : i = question du plan, n = dernière fiche lue, at = début du tour. Un tour par heure au plus
    let c = await demande(); if (c.cle !== p.cle) c = { cle: p.cle, i: 0, n: '', at: t }; else if (c.fini) { if (t - c.at < TOUR) return 0; c = { cle: p.cle, i: 0, n: '', at: t }; }
    const q = p.q[c.i], l = (await fsPost(env, ':runQuery', { structuredQuery: { from: [{ collectionId: 'tokens' }], ...(q ? { where: { fieldFilter: { field: { fieldPath: q[0] }, op: 'IN', value: { arrayValue: { values: q[1].map(sv) } } } } } : {}), orderBy: [{ field: { fieldPath: '__name__' }, direction: 'ASCENDING' }], ...(c.n ? { startAt: { values: [{ referenceValue: c.n }], before: false } } : {}), limit: PAGE } })).filter(x => x.document).map(x => x.document);
    const J = new Map(); // un appareil = un début de jeton, même s'il sert à plusieurs comptes
    for (const { name, fields: f = {} } of l) { const j = str(f, 't'), z = str(f, 'z'), lg = str(f, 'l') || 'fr'; if (!j || J.has(j.slice(0, 60))) continue; const { d, h } = local(z, t); if (h < MATIN || h >= SOIR) continue; const x = feteDe(z, lg, d); if (x) J.set(j.slice(0, 60), { name, j, lg, d, h, z, p: str(f, 'p'), x }); }
    const suite = l.length === PAGE ? { ...c, n: l[l.length - 1].name } : c.i + 1 < p.q.length ? { ...c, i: c.i + 1, n: '' } : { cle: c.cle, at: c.at, fini: 1 };
    // Presence note d'abord, puis dit à qui envoyer : jamais deux fois. S'il en reste après LOT, la même page est relue au passage suivant
    const ok = await demande({ k: [...J].map(([k, v]) => [k, v.x.id + v.d.slice(0, 4)]), max: LOT, suite, ici: c });
    if (!ok.length) return 0;
    const tok = await googleToken(env), partis = [];
    await Promise.all(ok.map(async k => {
      const { name, j, lg, d, h, z, p: pf, x } = J.get(k), ttl = (SOIR - h) * 3600 + 's';
      const message = { token: j, notification: { title: titreDe(x, lg, d), body: nt(lg, 'fCorps') }, data: { type: 'fete' }, webpush: { headers: { TTL: String((SOIR - h) * 3600) } },
        android: { priority: 'HIGH', ttl, notification: { channel_id: z ? 'rappels' : /3$/.test(pf) ? 'social3' : pf === 'android2' ? 'social2' : 'social', sound: 'default', tag: 'fete' } } };
      const r = await fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ message }) });
      if (r.status === 404) partis.push(name); // appli désinstallée
    }));
    if (partis.length) await commitRaw(env, partis.map(n => ({ delete: n })));
    return ok.length;
  }
  return { envoie };
}
