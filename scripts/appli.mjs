// Deux applis, un seul code : TWIKAP Arcade (par défaut) et TwikapMaster (APPLI=master).
// « separe » dans native-version.json : 0 = TwikapMaster est encore dans l'Arcade, 1 = le split est fait (l'Arcade n'a plus ni son code ni ses images).
// Dans le code : __MASTER__ = on construit TwikapMaster ; __TM__ = le jeu TwikapMaster est dans cette appli.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const R = fileURLToPath(new URL('../', import.meta.url)), lis = f => JSON.parse(fs.readFileSync(R + f, 'utf8'));
export const MASTER = process.env.APPLI === 'master';
export const SEPARE = process.env.SEPARE ? process.env.SEPARE === '1' : !!lis('native-version.json').separe; // SEPARE=1 : essayer le split sans le faire
export const ID = { arcade: 'com.twikap.arcade', master: 'com.twikap.master' };

export function appli() {
  const dist = MASTER ? 'dist-master' : 'dist', nom = s => s.replaceAll('TWIKAP Arcade', 'TwikapMaster');
  let D = '';
  const range = { name: 'deux-applis', apply: 'build', configResolved(c) { D = path.resolve(c.root, c.build.outDir) + '/'; }, closeBundle() {
    const ote = l => l.forEach(x => fs.rmSync(D + x, { recursive: true, force: true }));
    if (!MASTER) { if (SEPARE) ote(['tm']); return; }
    ote(['c3d', 'g']); // jeux de l'arcade
    fs.cpSync(R + 'app/master', D, { recursive: true }); // ses icônes
    for (const f of ['sw.js', 'manifest.webmanifest']) fs.writeFileSync(D + f, nom(fs.readFileSync(D + f, 'utf8')).replace("C = 'twikap-v2'", "C = 'twikap-master'").replace('"short_name": "TWIKAP"', '"short_name": "TwikapMaster"').replace('#d93d2a', '#7a0e5c'));
  } };
  // le nom de l'appli change partout, dans les 20 langues
  const renomme = { name: 'twikapmaster', enforce: 'pre',
    transform(c, id) { if (/\/app\/src\/.*\.(js|json)$/.test(id) && c.includes('TWIKAP Arcade')) return { code: nom(c), map: null }; },
    transformIndexHtml: { order: 'pre', handler: h => nom(h).replace('<html lang="fr">', '<html lang="fr" class="master">').replace('content="TWIKAP"', 'content="TwikapMaster"').replace('content="#d93d2a"', 'content="#7a0e5c"').replace('<span>TWIKAP</span> <b>Arcade</b>', '<span>Twikap</span><b>Master</b>').replace(/(<p id="splash-msg">)[^<]*/, '$1') } };
  return { dist, define: { __MASTER__: String(MASTER), __TM__: String(MASTER || !SEPARE) }, plugins: MASTER ? [renomme, range] : [range] };
}

// GitHub : prépare le dossier pour fabriquer l'appli Android TwikapMaster (nom, identifiant, icônes, numéro de version). Usage : APPLI=master node scripts/appli.mjs
if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1]) && MASTER) {
  const c = lis('capacitor.config.json'); Object.assign(c, { appId: ID.master, appName: 'TwikapMaster', webDir: 'dist-master' });
  fs.writeFileSync(R + 'capacitor.config.json', JSON.stringify(c, null, 1));
  fs.copyFileSync(R + 'native-version-master.json', R + 'native-version.json');
  fs.cpSync(R + 'assets-master', R + 'assets', { recursive: true });
  console.log('Dossier prêt pour TwikapMaster (' + ID.master + ')');
}
