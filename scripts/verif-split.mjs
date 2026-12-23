// L'Arcade construite sans TwikapMaster ne doit plus rien contenir du jeu : ni images, ni écrans, ni argent simulé (âge conseillé, Corée du Sud).
// Usage : node scripts/verif-split.mjs <dossier de l'appli construite>
import fs from 'fs';
import path from 'path';
const D = process.argv[2], ko = [];
if (fs.existsSync(path.join(D, 'tm'))) ko.push('dossier tm/');
for (const f of fs.readdirSync(path.join(D, 'assets')).filter(f => /\.(js|css)$/.test(f))) { const s = fs.readFileSync(path.join(D, 'assets', f), 'utf8'); if (/t2pane|t2strip|tmHorsLigne/.test(s) && !/i18n/.test(f)) ko.push(f); }
if (ko.length) { console.log('Il reste du TwikapMaster dans l’Arcade : ' + ko.join(', ')); process.exit(1); }
console.log('Arcade seule : plus rien de TwikapMaster');
