// Prépare le projet Android généré par Capacitor : version, signature, connexion Google
import fs from 'fs';

const nv = JSON.parse(fs.readFileSync('native-version.json', 'utf8'));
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
for (const f of fs.readdirSync('native/android')) if (f.endsWith('.java') && !(PLAY && f === 'ApkUpdaterPlugin.java')) fs.copyFileSync('native/android/' + f, javaDir + '/' + f);
if (PLAY) { const ma = javaDir + '/MainActivity.java'; fs.writeFileSync(ma, fs.readFileSync(ma, 'utf8').replace(/\s*registerPlugin\(ApkUpdaterPlugin\.class\);/, '')); console.log('Version Google Play : sans mise à jour d’APK intégrée'); }
// Son unique TWIKAP pour les notifications, images et polices du widget
fs.cpSync('native/android/res', 'android/app/src/main/res', { recursive: true });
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
// Widget de l'écran d'accueil
if (!m.includes('TwikapWidget')) m = m.replace('</application>', `    <receiver android:name=".TwikapWidget" android:exported="false" android:label="TWIKAP Arcade">
            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_twikap" />
        </receiver>
    </application>`);
// Pubs récompensées (AdMob) : identifiant de l'appli obligatoire, sinon l'appli se ferme au démarrage
const admob = JSON.parse(fs.readFileSync('app/src/admob.json', 'utf8'));
if (!m.includes('com.google.android.gms.ads.APPLICATION_ID')) m = m.replace('</application>', `    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${admob.appId}" />
    </application>`);
fs.writeFileSync(mf, m);
console.log('AdMob :', admob.test ? 'identifiants de test' : admob.appId);
console.log('Version Android', nv.name, '(code ' + nv.code + ')');
