// Inscrit dans sw.js la liste des fichiers de cette version (empreinte des images et sons, noms du code), pour que le cache web / iPhone
// ne garde ni les images remplacées ni les vieilles versions du code. Usage : node scripts/sw-files.mjs <dossier de l'appli construite>
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const dir = process.argv[2] || 'public/play', F = {}, A = [];
const tour = d => { for (const n of fs.readdirSync(d).sort()) { const p = path.join(d, n), r = path.relative(dir, p).split(path.sep).join('/'); if (fs.statSync(p).isDirectory()) tour(p); else if (/^assets\//.test(r)) A.push(r); else if (!/\.(html|bin)$|^sw\.js$/.test(r)) F[r] = crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 8); } };
tour(dir);
const sw = path.join(dir, 'sw.js'), src = fs.readFileSync(sw, 'utf8'), out = src.replace('const F = {}, A = [];', 'const F = ' + JSON.stringify(F) + ', A = ' + JSON.stringify(A) + ';');
if (out === src || !A.length) throw new Error('sw.js : liste des fichiers non inscrite');
fs.writeFileSync(sw, out);
console.log('Cache web : ' + Object.keys(F).length + ' images et sons, ' + A.length + ' fichiers de code');
