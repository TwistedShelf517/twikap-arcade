// Langues de l'appli : le français est la langue d'origine (les textes du code sont en français).
// t('texte') renvoie la traduction dans la langue choisie (ou le texte tel quel en français / si pas traduit).
// Les dictionnaires sont dans ./i18n/<langue>.json : { "texte français": "traduction" }, chargés seulement pour la langue choisie.
// les 20 langues les plus parlées au monde (classement Ethnologue ; le pidgin nigérian est remplacé par le coréen, ses locuteurs lisent l'anglais)
export const LANGS = [
  ['fr', 'Français'], ['en', 'English'], ['zh', '中文（简体）'], ['zt', '中文（繁體）'], ['hi', 'हिन्दी'], ['es', 'Español'],
  ['ar', 'العربية'], ['bn', 'বাংলা'], ['pt', 'Português'], ['ru', 'Русский'], ['id', 'Bahasa Indonesia'], ['ur', 'اردو'],
  ['de', 'Deutsch'], ['ja', '日本語'], ['mr', 'मराठी'], ['te', 'తెలుగు'], ['tr', 'Türkçe'], ['ta', 'தமிழ்'], ['vi', 'Tiếng Việt'], ['ko', '한국어'],
];
// langues qui s'écrivent de droite à gauche
export const RTL = new Set(['ar', 'ur']);
const DICTS = import.meta.glob('./i18n/*.json');
// seules les langues vraiment traduites sont proposées (sinon le joueur verrait du français) : français + celles qui ont un dictionnaire
const HAS = new Set(['fr', ...Object.keys(DICTS).map(k => k.replace(/^.*\/(\w+)\.json$/, '$1'))]);
export const LANGS_OK = () => LANGS.filter(l => HAS.has(l[0]));
const LOCS = { fr: 'fr-FR', en: 'en-US', zh: 'zh-CN', zt: 'zh-TW', hi: 'hi-IN', es: 'es-ES', ar: 'ar', bn: 'bn-IN', pt: 'pt-BR', ru: 'ru-RU', id: 'id-ID', ur: 'ur-PK',
  de: 'de-DE', ja: 'ja-JP', mr: 'mr-IN', te: 'te-IN', tr: 'tr-TR', ta: 'ta-IN', vi: 'vi-VN', ko: 'ko-KR' };
// code HTML de la langue (lang="…")
const HTML_LANG = { zt: 'zh-Hant', zh: 'zh-Hans' };
const OK = new Set(LANGS.map(l => l[0]).filter(c => HAS.has(c)));
function detect() {
  try { const s = localStorage.getItem('twk_lang'); if (s && OK.has(s)) return s; } catch (_) {}
  const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'fr']).map(x => String(x || '').toLowerCase());
  for (const l of list) {
    // chinois traditionnel : Taïwan, Hong Kong, Macao ou « Hant »
    if (/^zh/.test(l) && /hant|-tw|-hk|-mo/.test(l)) { if (OK.has('zt')) return 'zt'; continue; }
    const c = l.split('-')[0]; if (OK.has(c)) return c;
  }
  return 'en'; // langue du téléphone pas (encore) traduite : anglais
}
export let LANG = 'fr', LOC = 'fr-FR';
let D = null; const cache = new Map();
const fill = (s, a) => a.length ? s.replace(/\{(\d+)\}/g, (m, i) => (a[i] !== undefined ? a[i] : m)) : s;
// traduit un morceau en gardant ses espaces de début et de fin
function seg(x) {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(x); const v = D[m[2]];
  return typeof v === 'string' && v ? m[1] + v + m[3] : x;
}
const isHTML = s => /<[a-zA-Z/!]/.test(s);
function trans(s) {
  if (!isHTML(s)) return seg(s);
  return s.replace(/(^|>)([^<]+)/g, (_, a, x) => a + seg(x)).replace(/\b(aria-label|title|placeholder|alt)="([^"]*)"/g, (_, k, x) => k + '="' + seg(x).replace(/"/g, '&quot;') + '"');
}
export function t(s, ...a) {
  if (typeof s !== 'string') return s;
  if (!D) return fill(s, a);
  let r = cache.get(s); if (r === undefined) { r = trans(s); cache.set(s, r); }
  return fill(r, a);
}
// texte venu d'ailleurs (serveur, notification) : traduction exacte, sinon du plus long début connu (« Il faut 3 Éclats » → « You need 3 Shards »)
export function tr(s) {
  if (!D || typeof s !== 'string' || !s) return s;
  const e = seg(s); if (e !== s) return e;
  const st = s.trim(), nums = [];
  const pat = st.replace(/\d+(?:[\u202f\u00a0 .,]\d{3})*(?:[.,]\d+)?/g, m => '{' + (nums.push(m) - 1) + '}');
  if (nums.length && typeof D[pat] === 'string') return fill(D[pat], nums);
  let best = '';
  for (const k of PRE) if (k.length > best.length && st.startsWith(k)) best = k;
  return best ? s.replace(best, D[best]) : s;
}
let PRE = [];
// textes fixes de la page (index.html) : une seule passe au démarrage
export function trDom(root) {
  if (!D) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const n = [];
  while (w.nextNode()) n.push(w.currentNode);
  for (const x of n) { const v = seg(x.nodeValue); if (v !== x.nodeValue) x.nodeValue = v; }
  root.querySelectorAll('[aria-label],[title],[alt],[placeholder]').forEach(el => {
    for (const k of ['aria-label', 'title', 'alt', 'placeholder']) { const v = el.getAttribute(k); if (v) { const y = seg(v); if (y !== v) el.setAttribute(k, y); } }
  });
}
// noms des objets de la boutique, etc.
export function trObj(o, keys) {
  if (!D || !o) return o;
  if (Array.isArray(o)) { o.forEach(x => trObj(x, keys)); return o; }
  if (typeof o === 'object') for (const k in o) { if (keys.includes(k) && typeof o[k] === 'string') o[k] = seg(o[k]); else if (o[k] && typeof o[k] === 'object') trObj(o[k], keys); }
  return o;
}
export async function initI18n() {
  LANG = detect(); LOC = LOCS[LANG] || 'en-US'; window.__loc = LOC;
  try { const h = document.documentElement; h.lang = HTML_LANG[LANG] || LANG; h.dir = RTL.has(LANG) ? 'rtl' : 'ltr'; h.classList.toggle('rtl', RTL.has(LANG)); } catch (_) {}
  if (LANG === 'fr') return;
  const ld = DICTS['./i18n/' + LANG + '.json'];
  if (!ld) return;
  try {
    const m = await ld(); D = m.default || m;
    // texte pas encore traduit dans cette langue : anglais plutôt que français
    if (LANG !== 'en' && DICTS['./i18n/en.json']) { try { const e = await DICTS['./i18n/en.json'](); D = Object.assign({}, e.default || e, D); } catch (_) {} }
    PRE = Object.keys(D).filter(k => k.length >= 6); } catch (_) { D = null; }
  window.__t = t; window.__tr = tr;
}
export function setLang(code) {
  try { localStorage.setItem('twk_lang', code); } catch (_) {}
  location.reload();
}
export const langName = () => (LANGS.find(l => l[0] === LANG) || LANGS[0])[1];
