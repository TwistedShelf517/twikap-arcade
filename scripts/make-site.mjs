// Assemble le site publié sur GitHub Pages : page d'accueil, APK, version web jouable, fichiers de mise à jour
import fs from 'fs';
import { execSync } from 'child_process';
import crypto from 'crypto';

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
// Intégrité des mises à jour : empreinte SHA-256 du paquet (vérifiée par l'appli au téléchargement),
// date de construction (pas de retour à une ancienne version) et signature avec la clé privée (secret GitHub UPDATE_SIGN_KEY)
const cs = crypto.createHash('sha256').update(fs.readFileSync('public/' + zip)).digest('hex');
const bt = Date.now();
let sig = '';
if (process.env.UPDATE_SIGN_KEY) {
  const key = crypto.createPrivateKey(process.env.UPDATE_SIGN_KEY);
  sig = crypto.sign('sha256', Buffer.from([web, zip, cs, bt].join('|')), { key, dsaEncoding: 'ieee-p1363' }).toString('base64');
} else console.log('::warning::Secret UPDATE_SIGN_KEY absent : mise à jour publiée sans signature');
const version = {
  web, zip, cs, bt, sig, apk: 'twikap-arcade.apk', hasApk,
  native: nv.code, nativeName: nv.name, minNative: nv.min,
  date: new Date().toISOString()
};
fs.writeFileSync('public/version.json', JSON.stringify(version, null, 2));
fs.writeFileSync('public/build-info.json', JSON.stringify({ ...version, sha1, sha256, googleSignIn: fs.existsSync('google-services.json') }, null, 2));
fs.writeFileSync('public/.nojekyll', '');
console.log(JSON.stringify(version));
