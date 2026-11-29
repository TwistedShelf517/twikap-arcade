// Prépare le projet Android généré par Capacitor : version, signature, connexion Google
import fs from 'fs';

const nv = JSON.parse(fs.readFileSync('native-version.json', 'utf8'));
const gradle = 'android/app/build.gradle';
let g = fs.readFileSync(gradle, 'utf8');
g = g.replace(/versionCode \d+/, 'versionCode ' + nv.code)
     .replace(/versionName "[^"]*"/, 'versionName "' + nv.name + '"');
if (!g.includes('signingConfigs')) {
  g = g.replace(/buildTypes\s*\{/, `signingConfigs {
        release {
            storeFile file("../../keystore/release.p12")
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias "twikap"
            keyPassword System.getenv("KEYSTORE_PASSWORD")
            storeType "pkcs12"
        }
    }
    buildTypes {`);
  g = g.replace(/release\s*\{\s*minifyEnabled false/, 'release {\n            signingConfig signingConfigs.release\n            minifyEnabled false');
}
fs.writeFileSync(gradle, g);

if (fs.existsSync('google-services.json')) {
  fs.copyFileSync('google-services.json', 'android/app/google-services.json');
  const vf = 'android/variables.gradle';
  let v = fs.readFileSync(vf, 'utf8');
  if (!v.includes('rgcfaIncludeGoogle')) v = v.replace(/ext\s*\{/, 'ext {\n    rgcfaIncludeGoogle = true');
  fs.writeFileSync(vf, v);
  console.log('google-services.json trouvé : connexion Google native activée');
} else {
  console.log('Pas de google-services.json : connexion par e-mail seulement dans l’APK');
}
console.log('Version Android', nv.name, '(code ' + nv.code + ')');
