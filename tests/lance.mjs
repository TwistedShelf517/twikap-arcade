// Tous les tests : « node tests/lance.mjs » (ou « node tests/lance.mjs roue » pour un seul). Règles de la base, puis serveur (le vrai code du Worker sur une fausse base en mémoire, sans réseau).
// GitHub les lance à chaque envoi (tests.yml) et avant chaque publication (build.yml) : si l'un rate, rien ne part en ligne.
import { rolldown } from 'rolldown';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const T = fileURLToPath(new URL('.', import.meta.url)), S = T + 'serveur/', seul = process.argv[2] || '';
const b = await rolldown({ input: T + '../worker/index.js', external: /^cloudflare:/, platform: 'neutral', logLevel: 'silent' }); await b.write({ file: S + 'worker.mjs', format: 'esm' }); await b.close();
let ko = 0;
for (const f of [T + 'regles.mjs', ...fs.readdirSync(S).filter(f => f.endsWith('.mjs') && f !== 'banc.mjs' && f !== 'worker.mjs').sort().map(f => S + f)]) {
  if (seul && !f.includes(seul)) continue; const nom = f.slice(T.length, -4), r = spawnSync(process.execPath, [f], { encoding: 'utf8', maxBuffer: 5e7 }), fin = (r.stdout || '').trim().split('\n').pop();
  console.log((r.status ? 'RATÉ  ' : 'ok    ') + nom + ' : ' + fin); if (r.status) { ko++; console.log((r.stdout || '').split('\n').filter((l, i, a) => /RATÉ/.test(l) || /RATÉ/.test(a[i - 1] || '') || /RATÉ/.test(a[i - 2] || '')).join('\n') + '\n' + (r.stderr || '').slice(0, 1500)); }
}
fs.rmSync(S + 'worker.mjs', { force: true }); console.log(ko ? ko + ' fichier(s) de tests en échec' : 'Tous les tests passent'); process.exit(ko ? 1 : 0);
