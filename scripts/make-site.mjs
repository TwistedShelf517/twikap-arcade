// Assemble le site publié sur GitHub Pages : page d'accueil, APK, version web jouable, fichiers de mise à jour
import fs from 'fs';
import { execSync } from 'child_process';

const web = process.env.WEB_VERSION || 'dev';
const nv = JSON.parse(fs.readFileSync('native-version.json', 'utf8'));
fs.rmSync('public', { recursive: true, force: true });
fs.mkdirSync('public', { recursive: true });
fs.cpSync('site', 'public', { recursive: true });
fs.cpSync('dist', 'public/play', { recursive: true });
fs.copyFileSync('app/src/stats.js', 'public/stats.js'); // même bandeau « statistiques anonymes » sur les pages du site
fs.copyFileSync('app/src/news.json', 'public/news.json'); // lu par la CI pour savoir s'il faut prévenir tout le monde

const apk = 'android/app/build/outputs/apk/release/app-release.apk';
const hasApk = fs.existsSync(apk);
if (hasApk) fs.copyFileSync(apk, 'public/twikap-arcade.apk');

const zip = 'app-' + web + '.zip';
execSync('cd dist && zip -qr ../public/' + zip + ' .');

let sha1 = '', sha256 = '';
if (fs.existsSync('fingerprints.txt')) {
  const t = fs.readFileSync('fingerprints.txt', 'utf8');
  sha1 = (t.match(/SHA1:\s*([0-9A-F:]+)/) || [])[1] || '';
  sha256 = (t.match(/SHA256:\s*([0-9A-F:]+)/) || [])[1] || '';
}
const version = {
  web, zip, apk: 'twikap-arcade.apk', hasApk,
  native: nv.code, nativeName: nv.name, minNative: nv.min,
  date: new Date().toISOString()
};
fs.writeFileSync('public/version.json', JSON.stringify(version, null, 2));
fs.writeFileSync('public/build-info.json', JSON.stringify({ ...version, sha1, sha256, googleSignIn: fs.existsSync('google-services.json') }, null, 2));
fs.writeFileSync('public/.nojekyll', '');
console.log(JSON.stringify(version));
