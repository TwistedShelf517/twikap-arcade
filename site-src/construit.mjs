// node site-src/construit.mjs <dossier du site> : fabrique page.js et la cage 3D, puis les mini-démos dans <dossier>/demo
import { build } from 'vite';
import { createHash } from 'node:crypto';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ici = path.dirname(fileURLToPath(import.meta.url)), sortie = path.resolve(process.argv[2] || 'public');
fs.rmSync(sortie + '/page', { recursive: true, force: true });
await build({ configFile: ici + '/page/vite.config.js', build: { outDir: sortie, emptyOutDir: false } });
// numéro de version dans l'adresse : le navigateur ne garde pas un vieux page.js avec une page neuve
const h = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 8), f = sortie + '/index.html';
if (fs.existsSync(f)) fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/page\.js(\?v=\w+)?"/, 'page.js?v=' + h(sortie + '/page.js') + '"').replace(/play\/decor\.js(\?v=\w+)?"/, 'play/decor.js?v=' + h(ici + '/../app/public/decor.js') + '"'));
if (fs.existsSync(ici + '/demo/vite.config.js')) await build({ configFile: ici + '/demo/vite.config.js', build: { outDir: sortie + '/demo', emptyOutDir: true } });
else console.log('démos absentes');
