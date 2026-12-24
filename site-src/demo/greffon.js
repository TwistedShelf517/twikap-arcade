// Greffon Vite des démos : il lit les vrais jeux de l'appli à la construction, sans jamais en recopier le code.
// - `demo:outils`  : les outils communs de app/src/main.js (son, score, effets…), de « const $= » jusqu'à SNAKE ;
// - `demo:<jeu>`   : la tranche d'un jeu de main.js (repérée par son commentaire /* ---------- NOM ---------- */) ;
// - `demo:vues`    : les balises des jeux prises dans app/index.html ;
// - les réglages de démo (RETOUCHES) sont posés ici, un par un. Si un motif a disparu de l'appli, la construction s'arrête avec un message clair.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isAbsolute, resolve } from 'node:path';

const APP = fileURLToPath(new URL('../../app/', import.meta.url)), SRC = APP + 'src/';
const stop = m => { throw new Error('[démos] ' + m + ' : l’appli a changé, mettre à jour site-src/demo/greffon.js'); };

const REPERES = { snake: 'SNAKE', g2048: '2048 DROP', blocs: 'BLOCS', arrows: 'FLÈCHES', potions: 'FIOLES', race: 'BOLIDE', space: 'ASTRO' };
const FICHIERS = { plat: 'plat.js', p4: 'p4.js', lizard: 'lizard.js', bblast: 'bblast.js' };
export const JEUX = [...Object.keys(REPERES), ...Object.keys(FICHIERS)];

// variables internes montrées à l'enveloppe (geste d'exemple, score, essais) : window.__vue
const VUES = {
  snake: ['s', 'd', 'f', 'N', 'over'], g2048: ['grid', 'curV', 'cx', 'busy', 'state'], blocs: ['bd', 'p', 'over', 'lines'], arrows: ['arrows', 'occ', 'W', 'H', 'S', 'ox', 'oy', 'state', 'anim', 'DIRS'],
  potions: ['b', 'pos', 'state', 'pour', 'complete'], race: ['w1', 'bd', 'ang', 'state', 'B3', 'fuel'], space: ['ship', 'ens', 'lives', 'state', 'wave'],
  plat: ['p', 'map', 'foes', 'lives', 'state', 'cam', 'endX'], p4: ['bd', 'turn', 'over', 'drop', 'winsAt', 'mode'], lizard: ['body', 'flies', 'eaten', 'exit', 'state', 'S', 'ox', 'oy', 'wall', 'W', 'H', 'lvl'], bblast: ['bd', 'tray', 'over', 'drag'],
};

// réglages de démo : [motif exact, remplacement]
const RETOUCHES = {
  outils: [
    ['const show=(id,t,s)=>{', 'const show=(id,t,s)=>{if(window.__demoShow)return window.__demoShow(id,t,s);'], // messages de fin : l'enveloppe enchaîne toute seule
    [/const hJeu=\(w,h0,mx\)=>[^;]+;/, 'const hJeu=(w,h0,mx)=>window.__demoH(w,h0,mx);'], // hauteur d'Aventure et de Bolide : toute l'iframe
    ['function newRec(){', 'function newRec(){return;'],
  ],
  snake: [
    ['step=150', 'step=185'], ['Math.max(65,step-4)', 'Math.max(135,step-3)'], // vitesse douce
    ['if(q.length)d=q.shift();', 'if(q.length)d=q.shift();d=window.__esquive(s,d,f,N);'], // au bord d'un mur, le serpent tourne tout seul
  ],
  space: [['Math.random()<.1)drop(e)', 'Math.random()<.3)drop(e)']], // plus de bonus d'armes
  race: [['crashT>1300', 'crashT>550'], ['fuel-1/60/26', 'fuel-1/60/60'], ['Math.min(1,X/9000)', 'Math.min(1,X/40000)']],
  plat: [['lives = 3', 'lives = 5'], ["_T_('Niv. ') + lvl + ' · '", "_T_('Niv. ') + Math.max(1, lvl - 3) + ' · '"]], // la démo part du niveau 4 : pour le visiteur, c'est le premier
  p4: [['win.length && Math.random() < .6', 'win.length && Math.random() < .12'], ['block.length && Math.random() < .35', 'block.length && Math.random() < .2']],
  bblast: [["x.fillText('🏆 ' + _T_('RECORD') + ' ' + fmt(best), CW / 2, 30);", '']],
};

function retouche(code, liste, ou) {
  for (const [a, b] of liste || []) {
    if (typeof a === 'string' ? !code.includes(a) : !a.test(code)) stop('motif « ' + a + ' » introuvable dans ' + ou);
    code = typeof a === 'string' ? code.split(a).join(b) : code.replace(a, () => b);
  }
  return code;
}
function montre(code, id, ou) {
  const re = new RegExp('const g\\s*=\\s*G\\.' + id + '\\s*=\\s*\\{'), m = re.exec(code); if (!m) stop('objet G.' + id + ' introuvable dans ' + ou);
  for (const n of VUES[id]) if (!new RegExp('(^|[^\\w$.])' + n.replace('$', '\\$') + '($|[^\\w$])').test(code)) stop('variable « ' + n + ' » introuvable dans ' + ou);
  return code.slice(0, m.index) + 'window.__vue={' + VUES[id].map(n => 'get ' + n + '(){return ' + n + '}').join(',') + '};\n' + code.slice(m.index);
}
const main = () => readFileSync(SRC + 'main.js', 'utf8');
const TRAIT = '\n/* ---------- ';
function tranche(src, nom) {
  const i = src.indexOf(TRAIT + nom); if (i < 0) stop('repère « ' + nom + ' » introuvable dans app/src/main.js');
  const j = src.indexOf(TRAIT, i + 5); if (j < 0) stop('fin de « ' + nom + ' » introuvable dans app/src/main.js');
  return src.slice(i, j);
}
// reprend, dans les import de main.js, ceux dont le morceau a besoin
function imports(src, code) {
  let r = '';
  for (const m of src.matchAll(/^import (.+?) from '(\.\/(?:games\/[\w.-]+|i18n\.js))';/gm)) {
    const noms = m[1].startsWith('{') ? m[1].replace(/[{}]/g, '').split(',').map(n => n.trim().split(/\s+as\s+/).pop()) : [m[1].replace('* as ', '').trim()];
    if (noms.some(n => new RegExp('(^|[^\\w$.\'"])' + n + '($|[^\\w$\'"])').test(code))) r += `import ${m[1]} from ${JSON.stringify(SRC + m[2].slice(2))};\n`;
  }
  return r;
}
const EXPORTS = '$,st,SV,G,show,hide,hud,btn,rng,rr,nf,levelMap,snd,chord,buzz,shake,FX,msgEl,hJeu,paint,cur';
function outils() {
  const src = main(), i = src.indexOf('const $=s=>document.getElementById(s);'), j = src.indexOf(TRAIT + 'SNAKE'); if (i < 0 || j < i) stop('début des outils communs introuvable dans app/src/main.js');
  const c = retouche(src.slice(i, j), RETOUCHES.outils, 'les outils de main.js');
  return imports(src, c) + c + `
export const ouvre=id=>{cur=id};
export const regleSon=b=>{mute=!b;if(ac)try{b?ac.resume():ac.suspend()}catch(_){}};
export const coupe=()=>{mute=true;if(ac)try{ac.close()}catch(_){}ac=null};
export const contexteSon=()=>ac;
export {${EXPORTS}};`;
}
function jeu(id) {
  const src = main();
  if (FICHIERS[id]) return `import f from ${JSON.stringify(SRC + 'games/' + FICHIERS[id])};\nimport {G,$,st,snd,chord,buzz,shake,FX,show,hide,btn,hud,rng,levelMap} from 'demo:outils';\nf({G,$,st,snd,chord,buzz,shake,FX,show,hide,btn,hud,rng,levelMap});\nexport default G.${id};`;
  let c = montre(retouche(tranche(src, REPERES[id]), RETOUCHES[id], 'le jeu ' + id), id, 'le jeu ' + id);
  if (id === 'race') c = 'const gameMode=()=>{};\n' + tranche(src, 'TOUCHES TACTILES') + c.split("'./games/").join("'" + SRC + 'games/');
  return imports(src, c) + `import {${EXPORTS}} from 'demo:outils';\n` + c + `\nexport default G.${id};`;
}
function vues() {
  const h = readFileSync(APP + 'index.html', 'utf8'), o = {};
  for (const id of JEUX) { const m = new RegExp('^\\s*(<div class="view" id="v-' + id + '">.*</div>)\\s*$', 'm').exec(h); if (!m) stop('écran v-' + id + ' introuvable dans app/index.html'); o[id] = m[1]; }
  return 'export default ' + JSON.stringify(o);
}

export default function demos() {
  return {
    name: 'demos-twikap', enforce: 'pre',
    // un dossier de sortie relatif se compte depuis l'endroit où la commande est lancée
    config(c) { const o = c.build && c.build.outDir; if (o && !isAbsolute(o)) return { build: { outDir: resolve(process.cwd(), o) } }; },
    buildStart() { this.addWatchFile(SRC + 'main.js'); this.addWatchFile(APP + 'index.html'); },
    resolveId(s) { if (s.startsWith('demo:')) return '\0' + s; },
    load(id) {
      if (!id.startsWith('\0demo:')) return;
      const n = id.slice(6); if (n === 'outils') return outils(); if (n === 'vues') return vues(); if (JEUX.includes(n)) return jeu(n);
      stop('jeu inconnu ' + n);
    },
    transform(c, id) {
      id = id.split('?')[0]; if (!id.startsWith(SRC)) return;
      const f = id.slice(SRC.length); let r = c;
      if (f === 'i18n.js') r = retouche(r, [["import.meta.glob('./i18n/*.json')", '({})']], f); // le site est en français : pas de dictionnaires
      r = r.split('import.meta.env.BASE_URL').join('"../play/"'); // images de l'appli en ligne : dossier /play/
      r = r.replace(/(['"])g\/((?:noel\/)?[\w-]+\.webp)\1/g, '$1../play/g/$2$1');
      if (/['"`]g\/[\w/-]*\.?/.test(r)) stop('image du dossier g/ non redirigée dans ' + f);
      for (const [j, n] of Object.entries(FICHIERS)) if (f === 'games/' + n) r = montre(retouche(r, RETOUCHES[j], f), j, f);
      return r === c ? undefined : { code: r, map: null };
    },
  };
}
