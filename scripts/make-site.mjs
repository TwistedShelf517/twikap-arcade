// Assemble le site publié sur GitHub Pages : page d'accueil, APK, version web jouable, fichiers de mise à jour
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import crypto from 'crypto';

const web = process.env.WEB_VERSION || 'dev';
const nv = JSON.parse(fs.readFileSync('native-version.json', 'utf8'));
fs.rmSync('public', { recursive: true, force: true });
fs.mkdirSync('public', { recursive: true });
fs.cpSync('site', 'public', { recursive: true });
// machine à pince 3D et mini-démos de la page d'accueil : si elles ne se construisent plus, l'appli sort quand même (la page garde alors ses images et ses liens)
try { execSync('node site-src/construit.mjs public', { stdio: 'inherit' }); } catch (e) { console.log('::warning::Page d’accueil : cage 3D ou démos non construites'); }
fs.copyFileSync('app/src/stats.js', 'public/stats.js'); // même bandeau « statistiques anonymes » sur les pages du site
for (const f of ['rubik-latin.woff2', 'rubik-latin-ext.woff2', 'OFL.txt']) fs.copyFileSync('app/src/polices/' + f, 'public/' + f); // police de la page d'accueil, sans passer par Google
fs.copyFileSync('app/src/news.json', 'public/news.json'); // lu par la CI pour savoir s'il faut prévenir tout le monde

const apk = 'android/app/build/outputs/apk/release/app-release.apk';
const apkName = 'twikap-arcade.apk';
const hasApk = fs.existsSync(apk);
if (hasApk) fs.copyFileSync(apk, 'public/' + apkName);
const apkSha256 = hasApk ? crypto.createHash('sha256').update(fs.readFileSync('public/' + apkName)).digest('hex') : '';

let sha1 = '', sha256 = '';
if (fs.existsSync('fingerprints.txt')) {
  const t = fs.readFileSync('fingerprints.txt', 'utf8');
  sha1 = (t.match(/SHA1:\s*([0-9A-F:]+)/) || [])[1] || '';
  sha256 = (t.match(/SHA256:\s*([0-9A-F:]+)/) || [])[1] || '';
}
// Une appli = son dossier (jeu dans le navigateur, mises à jour, version.json) : TWIKAP Arcade à la racine du site, TwikapMaster dans master/
function publie(dist, out, nv, hasApk) {
fs.cpSync(dist, out + 'play', { recursive: true });
execSync('node scripts/sw-files.mjs ' + out + 'play', { stdio: 'inherit' }); // cache web et iPhone
const zip = 'app-' + web + '.zip';
execSync('zip -qr ' + path.resolve(out + zip) + ' .', { cwd: dist });
// Intégrité des mises à jour : empreinte SHA-256 du paquet (vérifiée par l'appli au téléchargement),
// date de construction (pas de retour à une ancienne version) et signature avec la clé privée (secret GitHub UPDATE_SIGN_KEY)
const cs = crypto.createHash('sha256').update(fs.readFileSync(out + zip)).digest('hex');
const bt = Date.now();
let sig = '', asig = '', msig = '';
// Mise à jour rapide : liste des fichiers de l'appli avec leur empreinte. L'appli ne télécharge que ceux qui ont changé ; cette liste est signée elle aussi.
const liste = [], tour = (d, r) => { for (const n of fs.readdirSync(d).sort()) { const p = d + '/' + n; if (fs.statSync(p).isDirectory()) tour(p, r + n + '/'); else { const b = fs.readFileSync(p); liste.push([r + n, crypto.createHash('sha256').update(b).digest('hex'), b.length]); } } };
tour(out + 'play', '');
const mf = 'app-' + web + '.json', mt = JSON.stringify(liste), ms = crypto.createHash('sha256').update(mt).digest('hex');
fs.writeFileSync(out + mf, mt);
if (process.env.UPDATE_SIGN_KEY) {
  const key = crypto.createPrivateKey(process.env.UPDATE_SIGN_KEY);
  // Signature OTA historique : ne pas la modifier, les anciennes APK doivent continuer à la vérifier.
  sig = crypto.sign('sha256', Buffer.from([web, zip, cs, bt].join('|')), { key, dsaEncoding: 'ieee-p1363' }).toString('base64');
  msig = crypto.sign('sha256', Buffer.from(['liste', web, mf, ms, bt].join('|')), { key, dsaEncoding: 'ieee-p1363' }).toString('base64');
  // Signature distincte pour l'APK : elle lie son nom et son empreinte au manifeste.
  if (hasApk) asig = crypto.sign('sha256', Buffer.from([web, zip, cs, bt, apkName, apkSha256].join('|')), { key, dsaEncoding: 'ieee-p1363' }).toString('base64');
} else console.log('::warning::Secret UPDATE_SIGN_KEY absent : mise à jour publiée sans signature');
// garde-fou : la signature doit correspondre à la clé publique de l'appli, et l'appli qui exige une signature n'est jamais publiée sans
{
  const nsrc = fs.readFileSync('app/src/native.js', 'utf8');
  const pubB64 = (nsrc.match(/SIGN_PUB = '([^']+)'/) || [])[1], required = /SIGN_REQUIRED = true/.test(nsrc);
  if (required && !sig) throw new Error('Signature obligatoire mais secret UPDATE_SIGN_KEY absent : publication annulée');
  if (required && hasApk && !asig) throw new Error('Signature APK obligatoire absente : publication annulée');
  if (sig && pubB64) {
    const pub = crypto.createPublicKey({ key: Buffer.from(pubB64, 'base64'), format: 'der', type: 'spki' });
    if (!crypto.verify('sha256', Buffer.from([web, zip, cs, bt].join('|')), { key: pub, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64')))
      throw new Error('UPDATE_SIGN_KEY ne correspond pas à la clé publique de l’appli : publication annulée');
    if (hasApk && !crypto.verify('sha256', Buffer.from([web, zip, cs, bt, apkName, apkSha256].join('|')), { key: pub, dsaEncoding: 'ieee-p1363' }, Buffer.from(asig, 'base64')))
      throw new Error('Signature de l’APK invalide : publication annulée');
    console.log('Signatures de mise à jour vérifiées');
  }
}
const version = {
  web, zip, cs, bt, sig, asig, mf, ms, msig, delta: nv.delta || 0, apk: apkName, as: apkSha256, hasApk,
  native: nv.code, nativeName: nv.name, minNative: nv.min, playNew: nv.playNew || 0, playMin: nv.playMin || 0,
  date: new Date().toISOString()
};
fs.writeFileSync(out + 'version.json', JSON.stringify(version, null, 2));
console.log(JSON.stringify(version));
return version;
}
// Arcade séparée de TwikapMaster : les pages prennent leur deuxième texte (âge, noms des applis). Dans le HTML : <!--ens-->aujourd'hui<!--sep:après la séparation-->
if (nv.separe) for (const f of fs.readdirSync('public').filter(x => x.endsWith('.html'))) fs.writeFileSync('public/' + f, fs.readFileSync('public/' + f, 'utf8').replace(/<!--ens-->[^]*?<!--sep:([^]*?)-->/g, '$1'));
const version = publie('dist', 'public/', nv, hasApk);
if (fs.existsSync('dist-master')) {
  publie('dist-master', 'public/master/', JSON.parse(fs.readFileSync('native-version-master.json', 'utf8')), false);
  fs.copyFileSync('app/master/icon.png', 'public/master/icon.png'); // sa page pour devenir testeur : la même que l'Arcade, à son nom
  fs.writeFileSync('public/master/testeur.html', fs.readFileSync('site/testeur.html', 'utf8').replaceAll('TWIKAP Arcade', 'TwikapMaster').replaceAll('com.twikap.arcade', 'com.twikap.master'));
  fs.writeFileSync('public/master/index.html', '<!DOCTYPE html><meta charset="utf-8"><title>TwikapMaster</title><meta http-equiv="refresh" content="0;url=../#twikapmaster">');
}
fs.writeFileSync('public/build-info.json', JSON.stringify({ ...version, sha1, sha256, googleSignIn: fs.existsSync('google-services.json') }, null, 2));
fs.writeFileSync('public/.nojekyll', '');
