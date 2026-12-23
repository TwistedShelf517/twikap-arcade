// Démo d'un jeu dans l'iframe du site : lit ?jeu=, charge le bon module et parle avec la page.
// démo → page : {twk:'progres',v} {twk:'pret'} {twk:'score',v} {twk:'erreur',m}   ·   page → démo : {twk:'go'} {twk:'pause',v} {twk:'son',v} {twk:'stop'}
// Chaque module : export async function lance({ hote, score, progres, son }) → { go(), pause(b), son(b), stop() }
import './demo.css';

const tong = import.meta.glob('./tong.js'); // vide tant que le module n'est pas là
const JEUX = {
  snake: () => import('./snake.js'), g2048: () => import('./g2048.js'), blocs: () => import('./blocs.js'), space: () => import('./space.js'), plat: () => import('./plat.js'), p4: () => import('./p4.js'),
  potions: () => import('./potions.js'), lizard: () => import('./lizard.js'), arrows: () => import('./arrows.js'), bblast: () => import('./bblast.js'), race: () => import('./race.js'), tong: tong['./tong.js'],
};
const id = new URLSearchParams(location.search).get('jeu') || '';
const dis = m => { if (parent !== window) parent.postMessage(m, location.origin); };
let ctl = null, mort = false, vu = -1, dernier = null; const attente = []; // ordres arrivés avant la fin du chargement
const erreur = m => { if (mort) return; mort = true; dis({ twk: 'erreur', m: String(m) }); };
const ordre = d => {
  if (d.twk === 'go') { ctl.go(); try { window.focus(); } catch (_) {} } else if (d.twk === 'pause') ctl.pause(!!d.v); else if (d.twk === 'son') ctl.son(!!d.v);
  else if (d.twk === 'stop') { mort = true; ctl.stop(); }
};
addEventListener('message', e => {
  if (e.origin !== location.origin || e.source !== parent || !e.data || !e.data.twk || mort) return;
  if (ctl) ordre(e.data); else if (e.data.twk === 'stop') mort = true; else attente.push(e.data);
});
(async () => {
  try {
    if (!window.__isole) throw new Error('mémoire non isolée');
    const charge = Object.hasOwn(JEUX, id) && JEUX[id]; if (!charge) throw new Error('pas de démo pour « ' + id + ' »');
    document.body.dataset.jeu = id;
    const progres = v => { v = Math.max(0, Math.min(1, v)); if (v > vu && !mort) dis({ twk: 'progres', v: vu = v }); };
    progres(.05);
    const m = await charge(); progres(.3);
    const c = await m.lance({ hote: document.getElementById('hote'), score: v => { if (v !== dernier && !mort) dis({ twk: 'score', v: dernier = v }); }, progres, son: false });
    if (mort) { c.stop(); return; }
    ctl = c; progres(1); dis({ twk: 'pret' }); attente.splice(0).forEach(ordre);
  } catch (e) { console.error('démo ' + id, e); erreur((e && e.message) || e); }
})();
