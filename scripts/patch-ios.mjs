// Prépare le projet iPhone (dossier ios/, créé avec « npx cap add ios ») :
// réglages de l'appli (Info.plist), version, icône, écran de lancement, notifications.
// Peut être relancé sans risque : il réécrit toujours la même chose.
import fs from 'node:fs';

const IOS = 'ios/App/App';
if (!fs.existsSync(IOS)) { console.log('Pas de projet iOS (lance « npx cap add ios » d’abord).'); process.exit(0); }
const admob = JSON.parse(fs.readFileSync('app/src/admob.json', 'utf8'));
const nat = JSON.parse(fs.readFileSync('native-version.json', 'utf8'));

// 1. Info.plist (textes en français affichés quand l'appli demande une autorisation)
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const str = (k, v) => `\t<key>${k}</key>\n\t<string>${esc(v)}</string>\n`;
const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
${str('CAPACITOR_DEBUG', '$(CAPACITOR_DEBUG)')}${str('CFBundleDevelopmentRegion', 'fr')}${str('CFBundleDisplayName', 'TWIKAP Arcade')}${str('CFBundleExecutable', '$(EXECUTABLE_NAME)')}${str('CFBundleIdentifier', '$(PRODUCT_BUNDLE_IDENTIFIER)')}${str('CFBundleInfoDictionaryVersion', '6.0')}${str('CFBundleName', '$(PRODUCT_NAME)')}${str('CFBundlePackageType', 'APPL')}${str('CFBundleShortVersionString', '$(MARKETING_VERSION)')}${str('CFBundleVersion', '$(CURRENT_PROJECT_VERSION)')}\t<key>LSRequiresIPhoneOS</key>
\t<true/>
\t<key>ITSAppUsesNonExemptEncryption</key>
\t<false/>
${str('NSCameraUsageDescription', 'TWIKAP Arcade utilise l’appareil photo pour envoyer des photos dans les discussions et pour les appels vidéo.')}${str('NSMicrophoneUsageDescription', 'TWIKAP Arcade utilise le micro pour les messages vocaux et les appels.')}${str('NSPhotoLibraryUsageDescription', 'TWIKAP Arcade a besoin de tes photos pour en envoyer dans les discussions et changer ta photo de profil.')}${str('NSPhotoLibraryAddUsageDescription', 'Pour enregistrer dans ta galerie les photos reçues.')}${str('NSUserTrackingUsageDescription', 'Ça permet d’afficher des pubs plus adaptées. Tu peux refuser : la roue marche quand même.')}${str('GADApplicationIdentifier', admob.iosAppId || 'ca-app-pub-3940256099942544~1458002511')}\t<key>SKAdNetworkItems</key>
\t<array>
\t\t<dict>
\t\t\t<key>SKAdNetworkIdentifier</key>
\t\t\t<string>cstr6suwn9.skadnetwork</string>
\t\t</dict>
\t</array>
\t<key>UIApplicationSceneManifest</key>
\t<dict>
\t\t<key>UIApplicationSupportsMultipleScenes</key>
\t\t<false/>
\t\t<key>UISceneConfigurations</key>
\t\t<dict>
\t\t\t<key>UIWindowSceneSessionRoleApplication</key>
\t\t\t<array>
\t\t\t\t<dict>
\t\t\t\t\t<key>UISceneConfigurationName</key>
\t\t\t\t\t<string>Default Configuration</string>
\t\t\t\t\t<key>UISceneDelegateClassName</key>
\t\t\t\t\t<string>$(PRODUCT_MODULE_NAME).SceneDelegate</string>
\t\t\t\t\t<key>UISceneStoryboardFile</key>
\t\t\t\t\t<string>Main</string>
\t\t\t\t</dict>
\t\t\t</array>
\t\t</dict>
\t</dict>
${str('UILaunchStoryboardName', 'LaunchScreen')}${str('UIMainStoryboardFile', 'Main')}\t<key>UIRequiredDeviceCapabilities</key>
\t<array>
\t\t<string>arm64</string>
\t</array>
\t<key>UISupportedInterfaceOrientations</key>
\t<array>
\t\t<string>UIInterfaceOrientationPortrait</string>
\t\t<string>UIInterfaceOrientationLandscapeLeft</string>
\t\t<string>UIInterfaceOrientationLandscapeRight</string>
\t</array>
\t<key>UISupportedInterfaceOrientations~ipad</key>
\t<array>
\t\t<string>UIInterfaceOrientationPortrait</string>
\t\t<string>UIInterfaceOrientationPortraitUpsideDown</string>
\t\t<string>UIInterfaceOrientationLandscapeLeft</string>
\t\t<string>UIInterfaceOrientationLandscapeRight</string>
\t</array>
\t<key>UIViewControllerBasedStatusBarAppearance</key>
\t<true/>
</dict>
</plist>
`;
fs.writeFileSync(IOS + '/Info.plist', plist);

// 2. Numéro de version = celui de l'appli Android
const pbx = 'ios/App/App.xcodeproj/project.pbxproj';
let p = fs.readFileSync(pbx, 'utf8');
p = p.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${nat.name};`).replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${nat.code};`);
fs.writeFileSync(pbx, p);

// 3. Icône (1024 px, sans transparence) et écran de lancement
fs.copyFileSync('assets/icon-only.png', IOS + '/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png');
for (const f of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png'])
  fs.copyFileSync('assets/splash.png', IOS + '/Assets.xcassets/Splash.imageset/' + f);

// 4. Notifications : transmettre le jeton Apple (ou l'erreur) au module Capacitor
const ad = IOS + '/AppDelegate.swift';
let a = fs.readFileSync(ad, 'utf8');
if (!a.includes('capacitorDidRegisterForRemoteNotifications')) {
  a = a.replace(/\n}\s*$/, `

    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }
}
`);
  fs.writeFileSync(ad, a);
}
console.log('iOS prêt : version', nat.name, '(' + nat.code + '), AdMob', admob.iosTest ? 'test' : admob.iosAppId);
