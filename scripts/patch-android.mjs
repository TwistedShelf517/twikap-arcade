// Prépare le projet Android généré par Capacitor : version, signature, connexion Google
import fs from 'fs';

const nv = JSON.parse(fs.readFileSync('native-version.json', 'utf8'));
// deux applis avec le même code : com.twikap.arcade, ou com.twikap.master (dossier préparé par scripts/appli.mjs)
const id = JSON.parse(fs.readFileSync('capacitor.config.json', 'utf8')).appId, MASTER = id === 'com.twikap.master';
// PLAY=1 : version Google Play (pas d'auto-installation d'APK, le Play Store gère les mises à jour)
const PLAY = process.env.PLAY === '1';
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
if (!g.includes('firebase-messaging')) g = g.replace(/dependencies\s*\{/, 'dependencies {\n    implementation "com.google.firebase:firebase-messaging:25.0.1"\n    implementation "androidx.core:core:1.15.0"');
// Pubs Unity Ads (roue de la fortune), en plus d'AdMob
if (!g.includes('unity-ads')) g = g.replace(/dependencies\s*\{/, 'dependencies {\n    implementation "com.unity3d.ads:unity-ads:4.22.0"');
// Demander au Play Store s'il a une version plus récente (majPlay)
if (!g.includes('app-update')) g = g.replace(/dependencies\s*\{/, 'dependencies {\n    implementation "com.google.android.play:app-update:2.1.0"');
fs.writeFileSync(gradle, g);

let gs = MASTER ? 'google-services-master.json' : 'google-services.json';
if (MASTER && !fs.existsSync(gs)) {
  if (PLAY) throw new Error('google-services-master.json absent : lance d’abord Actions › « Empreintes Firebase » avec l’appli « master »');
  // simple essai de construction : celui de l'Arcade, au nom de TwikapMaster (connexion Google et notifs ne marcheraient pas)
  gs = 'android/gs-essai.json'; fs.writeFileSync(gs, fs.readFileSync('google-services.json', 'utf8').replaceAll('com.twikap.arcade', id)); console.log('google-services-master.json absent : construction d’essai seulement');
}
if (fs.existsSync(gs)) {
  fs.copyFileSync(gs, 'android/app/google-services.json');
  const vf = 'android/variables.gradle';
  let v = fs.readFileSync(vf, 'utf8');
  if (!v.includes('rgcfaIncludeGoogle')) v = v.replace(/ext\s*\{/, 'ext {\n    rgcfaIncludeGoogle = true');
  fs.writeFileSync(vf, v);
  console.log('google-services.json trouvé : connexion Google native activée');
} else {
  console.log('Pas de google-services.json : connexion par e-mail seulement dans l’APK');
}
// Mises à jour de l'APK depuis l'appli : plugin maison + permission d'installer
const javaDir = 'android/app/src/main/java/' + id.replaceAll('.', '/');
for (const f of fs.readdirSync('native/android')) if (f.endsWith('.java') && !(PLAY && f === 'ApkUpdaterPlugin.java')) fs.writeFileSync(javaDir + '/' + f, fs.readFileSync('native/android/' + f, 'utf8').replace('package com.twikap.arcade;', 'package ' + id + ';'));
if (PLAY) { const ma = javaDir + '/MainActivity.java'; fs.writeFileSync(ma, fs.readFileSync(ma, 'utf8').replace(/\s*registerPlugin\(ApkUpdaterPlugin\.class\);/, '')); console.log('Version Google Play : sans mise à jour d’APK intégrée'); }
// Son unique TWIKAP pour les notifications
fs.mkdirSync('android/app/src/main/res/raw', { recursive: true });
fs.copyFileSync('native/android/res/raw/twikap.wav', 'android/app/src/main/res/raw/twikap.wav');
const mf = 'android/app/src/main/AndroidManifest.xml';
let m = fs.readFileSync(mf, 'utf8');
if (!PLAY && !m.includes('REQUEST_INSTALL_PACKAGES')) m = m.replace('<uses-permission android:name="android.permission.INTERNET" />', '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />');
// Appels audio/vidéo : micro et caméra
if (!m.includes('RECORD_AUDIO')) m = m.replace('<uses-permission android:name="android.permission.INTERNET" />', '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.RECORD_AUDIO" />\n    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />\n    <uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n    <uses-feature android:name="android.hardware.microphone" android:required="false" />');
// Notifications natives : appel plein écran, Répondre, service FCM maison (remplace celui du plugin)
if (!m.includes('USE_FULL_SCREEN_INTENT')) m = m.replace('<uses-permission android:name="android.permission.INTERNET" />', '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT" />\n    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />');
if (!m.includes('xmlns:tools')) m = m.replace('<manifest xmlns:android="http://schemas.android.com/apk/res/android"', '<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools"');
if (!m.includes('TwikapMessagingService')) m = m.replace('</application>', `    <service android:name="com.capacitorjs.plugins.pushnotifications.MessagingService" tools:node="remove" />
        <service android:name=".TwikapMessagingService" android:exported="false">
            <intent-filter><action android:name="com.google.firebase.MESSAGING_EVENT" /></intent-filter>
        </service>
        <receiver android:name=".NotifActionReceiver" android:exported="false" />
    </application>`);
// Android ne dit pas si une appli est installée sans cette déclaration (bouton qui ouvre l'autre appli TWIKAP)
if (!m.includes('com.twikap.' + (MASTER ? 'arcade' : 'master'))) m = m.replace('</manifest>', '    <queries><package android:name="com.twikap.' + (MASTER ? 'arcade' : 'master') + '" /></queries>\n</manifest>');
// Pubs récompensées (AdMob) : identifiant de l'appli obligatoire, sinon l'appli se ferme au démarrage
const admob = JSON.parse(fs.readFileSync('app/src/admob.json', 'utf8'));
if (!m.includes('com.google.android.gms.ads.APPLICATION_ID')) m = m.replace('</application>', `    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${admob.appId}" />
    </application>`);
fs.writeFileSync(mf, m);
console.log('AdMob :', admob.test ? 'identifiants de test' : admob.appId);
console.log('Version Android', nv.name, '(code ' + nv.code + ')');
