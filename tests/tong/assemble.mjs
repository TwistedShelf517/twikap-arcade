// node build.mjs <racine du dépôt> <sortie.mjs>
import { build } from 'esbuild'; import fs from 'node:fs';
const [,, root, out] = process.argv;
await build({ entryPoints: [root + '/app/src/games/tong/index.js'], bundle: true, format: 'esm', outfile: out, logLevel: 'error', define: { 'import.meta.env.BASE_URL': '"./"' }, loader: { '.json': 'json' },
  plugins: [{ name: 'p', setup(b) {
    b.onLoad({ filter: /games\/tong\/index\.js$/ }, a => { let s = fs.readFileSync(a.path, 'utf8'); const rep = (x, y) => { if (!s.includes(x)) throw new Error('motif absent: ' + x); s = s.replace(x, y); };
      rep('window.__tk = { get H()', 'window.__tk = { input, get crabs() { return crabs; }, get springs() { return springs; }, get rivets() { return rivets; }, get holes() { return holes; }, get lives() { return lives; }, set lives(v) { lives = v; }, get bonus() { return bonus; }, get lvl() { return lvl; }, get score() { return score; }, get t() { return t; }, jump() { jumpEdge = true; }, start(n) { play(n); }, get items() { return items; }, liftY, get H()');
      if (s.includes('kickEdge')) rep('window.__tk = { input,', 'window.__tk = { kick() { kickEdge = true; }, get kickCd() { return basket ? kickCd : 9; }, get basket() { return basket; }, input,');
      rep('H.inv <= 0) { die(); return; }', 'H.inv <= 0) { window.__cause = arr ? (arr === crabs ? "crabe" : "ressort") : "tonneau-" + o.mode; die(); return; }');
      rep('new THREE.WebGLRenderer(', 'window.__fauxRendu('); rep('const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;', 'const pm = { dispose() {} };');
      return { contents: s, loader: 'js', resolveDir: a.path.replace(/\/[^/]*$/, '') }; });
    b.onLoad({ filter: /src\/i18n\.js$/ }, () => ({ contents: 'export const t = x => x;', loader: 'js' }));
    b.onLoad({ filter: /games\/glb3d\.js$/ }, a => ({ contents: fs.readFileSync(a.path, 'utf8') + '', loader: 'js', resolveDir: a.path.replace(/\/[^/]*$/, '') }));
  } }] });
