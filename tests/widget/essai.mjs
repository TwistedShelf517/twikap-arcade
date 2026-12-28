// Pose le widget sur l'écran d'accueil d'un Android simulé (branche widget-essai, GitHub) et vérifie : dessin, boutons, changement de jour.
import { execSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { widgetJours } from '../../app/src/widget.js';
const P = 'com.twikap.arcade', opt = { encoding: 'utf8', maxBuffer: 1e8 }, sh = c => execSync(c, opt), adb = (...a) => execFileSync('adb', ['shell', ...a], opt), dors = s => new Promise(r => setTimeout(r, s * 1e3));
let ko = 0; const dit = (ok, q) => { console.log((ok ? 'ok    ' : 'RATÉ  ') + q); if (!ok) ko++; };
const vue = n => fs.writeFileSync('vues/' + n + '.png', execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 }));
const ecran = n => { for (let i = 0; i < 4; i++) try { adb('uiautomator', 'dump', '/sdcard/u.xml'); const x = adb('cat', '/sdcard/u.xml'); if (n) fs.writeFileSync('vues/' + n + '.xml', x); return x; } catch (e) { sh('sleep 2'); } return ''; };
const trouve = (xml, re) => { for (const m of xml.matchAll(/<node [^>]*>/g)) if (re.test(m[0])) return /bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(m[0]).slice(1).map(Number); return null; };
const touche = b => adb('input', 'tap', String((b[0] + b[2]) >> 1), String((b[1] + b[3]) >> 1)), accueil = async () => { adb('input', 'keyevent', 'HOME'); await dors(3); };
async function js(code) { // dans la page de l'appli
  const s = /webview_devtools_remote_\d+/.exec(adb('cat', '/proc/net/unix'))[0]; sh('adb forward tcp:9222 localabstract:' + s);
  const l = await (await fetch('http://127.0.0.1:9222/json')).json(), w = new WebSocket(l.find(x => x.type === 'page').webSocketDebuggerUrl);
  return new Promise((ok, non) => { w.onopen = () => w.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: code, awaitPromise: true, returnByValue: true } })); w.onmessage = e => { const m = JSON.parse(e.data); if (m.id === 1) { w.close(); ok(m.result.result.value ?? JSON.stringify(m.result)); } }; w.onerror = non; });
}
const T = x => x, paris = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(t), mots = { v: 'valider', ok: 'validée', dm: 'demain', ti: 'Classement de la semaine', J: 'J', P: 'Twist' };
const rang = (l, me, mv) => ({ ok: true, l: l.map(([p, v]) => ({ p, v })), me, mv, fin: '2099-01-01' });
// écrit ce que l'appli et le serveur auraient donné, puis réveille le widget comme à minuit
async function montre(w, c) {
  const X = s => JSON.stringify(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), f = '/data/data/' + P + '/shared_prefs/twikap.xml';
  try { adb('pkill', '-9', '-f', P); } catch (e) {} await dors(1);
  fs.writeFileSync('/tmp/p.xml', `<?xml version='1.0' encoding='utf-8' standalone='yes' ?>\n<map>\n<string name="w_d">${X({ t: mots, j: widgetJours(w, paris(Date.now()), T, v => v.toLocaleString('fr-FR')) })}</string>\n<string name="w_c">${X(c)}</string>\n</map>\n`);
  sh('adb push /tmp/p.xml /data/local/tmp/p.xml'); adb('run-as', P, 'cp', '/data/local/tmp/p.xml', f); adb('am', 'broadcast', '-n', P + '/.TwikapWidget', '-a', 'twk.widget.minuit'); await dors(4);
}
sh('adb root'); await dors(4); sh('adb wait-for-device'); adb('settings', 'put', 'global', 'window_animation_scale', '0'); try { adb('locale', 'set-app-locales', P, '--locales', 'fr-FR'); } catch (e) {}
sh('adb install -r -g android/app/build/outputs/apk/debug/app-debug.apk'); sh('adb logcat -c');
adb('am', 'start', '-W', '-n', P + '/.MainActivity'); await dors(30); vue('1-appli');
const r = await js("Capacitor.nativePromise('TwikapNative','widgetPose',{}).then(r=>JSON.stringify(r),e=>'erreur '+e.message)"); dit(r === '{"ok":true}', 'l’appli demande à Android de poser le widget : ' + r); await dors(5); vue('2-demande');
const b = trouve(ecran('2-demande'), /text="(Add to home screen|Add automatically|Add to Home screen|ADD AUTOMATICALLY|ADD TO HOME SCREEN)"/i); dit(!!b, 'fenêtre d’Android « Ajouter »'); if (b) touche(b); await dors(5);
await accueil(); vue('3-pose'); let x = ecran('3-pose'); dit(new RegExp('package="' + P + '"').test(x) || /AppWidget|TWIKAP Arcade/.test(x), 'widget posé sur l’écran d’accueil');
await montre({ gd: false, gs: 5, gx: 14, gn: 105 }, rang([['Luna', 398], ['Twist', 390], ['Max', 355]], 2, 390)); vue('4-a-valider'); x = ecran('4-a-valider');
const A = trouve(x, /content-desc="valider, 4 jours"/), C = trouve(x, /content-desc="Classement de la semaine"/); dit(!!A && !!C, 'journée à valider : bouton A ' + A + ', classement ' + C);
await montre({ gd: true, gs: 5, gx: 15, gn: 135 }, rang([['Twist', 404], ['Luna', 398], ['Max', 355]], 1, 404)); vue('5-validee'); x = ecran(); dit(!!trouve(x, /content-desc="validée, 5 jours"/), 'journée validée');
if (A) { touche(A); await dors(8); const d = adb('dumpsys', 'activity', 'activities'); dit(/twk\.widget\.valider/.test(d), 'bouton A : ouvre l’appli pour valider'); vue('6-bouton-a'); await accueil(); touche(C); await dors(5); dit(/twk\.widget\.classement/.test(adb('dumpsys', 'activity', 'activities')), 'écran : ouvre le classement'); await accueil(); }
// minuit : on avance l'horloge ; le réveil du widget doit remettre la journée à valider tout seul
await montre({ gd: true, gs: 5, gx: 15, gn: 135 }, rang([['Twist', 404], ['Luna', 398], ['Max', 355]], 1, 404)); const al = adb('dumpsys', 'alarm'), i = al.indexOf('twk.widget.minuit'); dit(i > 0, 'réveil de minuit prévu : ' + al.slice(Math.max(0, i - 160), i + 420).replace(/\s+/g, ' '));
adb('settings', 'put', 'global', 'auto_time', '0'); const now = Date.now(), dem = paris(now + 864e5); let t = now; while (paris(t) !== dem) t += 60e3; while (paris(t) === dem) t -= 1e3; adb('date', '@' + Math.floor(t / 1e3 - 5)); console.log('horloge', adb('date').trim()); for (let k = 0; k < 13 && !trouve(ecran(), /content-desc="valider, 5 jours"/); k++) await dors(45); vue('7-minuit'); dit(!!trouve(ecran(), /content-desc="valider, 5 jours"/), 'après minuit : de nouveau à valider, série gardée ' + adb('date').trim());
const log = sh('adb logcat -d'); fs.writeFileSync('vues/journal.txt', log); const pb = log.split('\n').filter(l => /FATAL EXCEPTION|W TWIKAP|E AndroidRuntime.*twikap|Error inflating RemoteViews|RemoteViews.*Exception/i.test(l)); dit(!pb.length, 'aucune erreur dans le journal ' + pb.slice(0, 6).join(' / '));
console.log(ko ? ko + ' raté(s)' : 'tout passe'); process.exit(ko ? 1 : 0);
