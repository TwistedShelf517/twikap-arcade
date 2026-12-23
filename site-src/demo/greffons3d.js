// Greffon Vite de la démo 3D : pose, à la construction seulement, les crochets qui manquent dans les vrais jeux (app/ n'est jamais modifié).
// Usage : import { greffons3d } from './greffons3d.js'  →  plugins: [greffons3d()]
// Un motif introuvable arrête la construction avec un message clair : le jeu a changé, il faut relire le crochet.
const POSES = {
  'games/tong/index.js': [
    // rien n'est lu ni écrit dans la sauvegarde du joueur
    [/function load\(\) \{ let s = null;.*?return Object/, 'function load() { const s = null; return Object'],
    [/function store\(s\) \{.*?\n/, 'function store() {}\n'],
    // dessin dans l'hôte, fond opaque
    ['document.body.appendChild(root);', "root.classList.add('demo'); (ctx.hote || document.body).appendChild(root);"],
    // son : contexte audio créé au premier « son » demandé, fermé quand on le coupe (aucun téléchargement de musique avant)
    ['let ac = null; try { if (sound) ac =', 'let ac = null; try { if (sound && !ctx.hote) ac ='],
    ['const music = makeMusic(ac, null, .32);', 'let music = makeMusic(ac, null, .32), gele = true, sale = true;'],
    ["else if (mode !== 'paused') { try { ac && ac.resume()", "else if (mode !== 'paused' && !gele) { try { ac && ac.resume()"],
    ["if (mode !== 'paused' && !document.hidden) try", "if (mode !== 'paused' && !gele && !document.hidden) try"],
    // réglages d'un niveau très simple
    [': genLevel(lvl);\n', ': ctx.niveau(genLevel, lvl, yAt);\n'],
    ['lives = 3 + (save.up.life || 0);', 'lives = 5;'],
    ['if (Math.abs(H.x - l.x) > .5) continue;', 'if (Math.abs(H.x - l.x) > .85) continue;'],
    ['swat: 0, ph: 0, fallY: 0, lad: null, inv: 1.2,', "swat: 0, ph: 0, fallY: 0, lad: null, inv: mode === 'dead' ? 2 : 1.2,"],
    // perdu : on repart de l'étage atteint, en moins d'une seconde ; niveau fini : le suivant s'enchaîne
    ["mode = 'dead'; deadT = 2.2;", "mode = 'dead'; deadT = .85; { const g = L.girders.filter(q => !q.kind && yAt(q, Math.max(q.x0, Math.min(q.x1, H.x))) <= H.y + 1.2).sort((a, b) => b.yL - a.yL)[0] || L.girders[0], x = Math.max(g.x0 + 1, Math.min(g.x1 - 1, H.x)); L.start = { x, y: yAt(g, x) }; }"],
    ["mode = 'win'; winT = 3.2;", "mode = 'win'; winT = 1.7;"],
    ['  function gameOver() {\n', '  function gameOver() {\n    ctx.perdu && ctx.perdu(); return play(1);\n'],
    ['  function pause() {\n', '  function pause() {\n    return;\n'],
    // image fixe tant que la démo n'est pas lancée, ou en pause
    ['if (!scene || !L) return;\n', 'if (!scene || !L) return; if (gele) { if (sale) { sale = false; renderer.render(scene, camera); } return; }\n'],
    ['camera.aspect = SW / SH; camera.updateProjectionMatrix(); }\n', 'camera.aspect = SW / SH; camera.updateProjectionMatrix(); sale = true; }\n'],
    ['    renderer.render(scene, camera);\n  }\n\n  // ---------- HUD', '    renderer.render(scene, camera); ctx.image && ctx.image(score);\n  }\n\n  // ---------- HUD'],
    ['window.__tk = { get H()', `window.__tk = { input, saute() { jumpEdge = true; }, tape() { kickEdge = true; }, get lives() { return lives; }, set lives(v) { lives = v; }, get lvl() { return lvl; }, get score() { return score; }, get basket() { return basket; }, get kickCd() { return kickCd; }, get fige() { return gele; }, get ac() { return ac; }, renderer, meurs: die, taille() { resize(); updCam(0, true); },
    gele(v) { gele = v; sale = true; last = performance.now(); if (v) for (const k in input) input[k] = 0; try { ac && (v ? ac.suspend() : ac.resume()); } catch (e) {} },
    son(v) { if (v && !ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); if (gele) ac.suspend(); } catch (e) { return; } music = makeMusic(ac, null, .32); music.play(L.type === 'rivets' ? 'tongboss' : lvl % 2 ? 'tong0' : 'tong1'); } else if (!v && ac) { const a = ac; ac = null; music.stop(); music = makeMusic(null); try { a.close(); } catch (e) {} } },
    get H()`],
    // départ direct au niveau 1, sans menu ; première image dessinée tout de suite, même si la page n'est pas encore à l'écran
    ['Promise.race([charge(), new Promise(ok => setTimeout(ok, 6000))])', 'Promise.race([charge(), new Promise(ok => setTimeout(ok, 9000))])'],
    ['try { menu(); } catch (e) { console.error(\'tong\', e); sans(); scene = null; menu(); }', "const pose = () => { play(1); animHero(.5); updBoss(0); updCam(0, true); hudUpd(); renderer.render(scene, camera); }; try { pose(); } catch (e) { console.error('tong', e); sans(); scene = null; try { pose(); } catch (e2) { ctx.rate && ctx.rate(e2); return; } } sale = false; ctx.pret && ctx.pret();"],
  ],
};
export function pose(fichier, code) {
  for (const [de, vers] of POSES[fichier] || []) {
    const ok = typeof de === 'string' ? code.includes(de) : de.test(code);
    if (!ok) throw new Error(`greffons3d : crochet introuvable dans app/src/${fichier}, le jeu a changé. Motif cherché : ${String(de).slice(0, 90)}`);
    code = code.replace(de, () => vers);
  }
  return code;
}
export function greffons3d({ play = '../play/' } = {}) {
  return { name: 'greffons-3d', enforce: 'pre', transform(code, id) {
    const f = id.replace(/\\/g, '/');
    // la page du site est en français : les 19 dictionnaires (3 Mo) ne sont pas embarqués
    if (/\/app\/src\/i18n\.js(?:\?|$)/.test(f)) return { code: code.replace("import.meta.glob('./i18n/*.json')", '({})'), map: null };
    const m = /\/app\/src\/(games\/(?:tong\/\w+|glb3d)\.js)(?:\?|$)/.exec(f); if (!m) return;
    // les modèles restent dans l'appli construite, à côté de la démo
    return { code: pose(m[1], code).replaceAll('import.meta.env.BASE_URL', JSON.stringify(play)).replaceAll('import.meta.env &&', 'true &&'), map: null };
  } };
}
