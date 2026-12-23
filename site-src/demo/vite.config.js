// Mini-démos jouables du site, avec les vrais jeux de l'appli.
// Construction : npx vite build -c site-src/demo/vite.config.js --outDir <dossier> --emptyOutDir   → à poser dans /demo/
// Page : demo/index.html?jeu=<id> (messages : voir main.js). Images lues dans ../play/.
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import demos from './greffon.js';
import { greffons3d } from './greffons3d.js';
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)), base: './', publicDir: false,
  define: { __WEB_VERSION__: '"demo"', __BUILD_T__: '0' },
  build: { target: 'es2020', chunkSizeWarningLimit: 1200, assetsInlineLimit: 0 },
  plugins: [demos(), greffons3d()],
});
