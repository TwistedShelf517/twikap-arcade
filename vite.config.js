import { defineConfig } from 'vite';
import { appli } from './scripts/appli.mjs';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const decor = createHash('sha256').update(readFileSync('app/public/decor.js')).digest('hex').slice(0, 8); // dans l'adresse de decor.js : jamais un vieux fichier gardé avec une page neuve
const A = appli();
export default defineConfig({
  root: 'app',
  base: './',
  publicDir: 'public',
  define: { __WEB_VERSION__: JSON.stringify(process.env.WEB_VERSION || 'dev'), __BUILD_T__: JSON.stringify(Date.now()), ...A.define },
  plugins: [...A.plugins, { name: 'decor', transformIndexHtml: h => h.replace('src="decor.js"', 'src="decor.js?v=' + decor + '"') }],
  build: { outDir: '../' + A.dist, emptyOutDir: true, chunkSizeWarningLimit: 2000 }
});
