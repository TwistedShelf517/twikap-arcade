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
// Mises à jour de l'APK depuis l'appli : plugin maison + permission d'installer
const javaDir = 'android/app/src/main/java/com/twikap/arcade';
fs.copyFileSync('native/android/ApkUpdaterPlugin.java', javaDir + '/ApkUpdaterPlugin.java');
fs.copyFileSync('native/android/MainActivity.java', javaDir + '/MainActivity.java');
const mf = 'android/app/src/main/AndroidManifest.xml';
let m = fs.readFileSync(mf, 'utf8');
if (!m.includes('REQUEST_INSTALL_PACKAGES')) m = m.replace('<uses-permission android:name="android.permission.INTERNET" />', '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />');
// Appels audio/vidéo : micro et caméra
if (!m.includes('RECORD_AUDIO')) m = m.replace('<uses-permission android:name="android.permission.INTERNET" />', '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.RECORD_AUDIO" />\n    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />\n    <uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n    <uses-feature android:name="android.hardware.microphone" android:required="false" />');
fs.writeFileSync(mf, m);
console.log('Version Android', nv.name, '(code ' + nv.code + ')');
