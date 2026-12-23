// Aperçu local de l'interface avec des données factices : npx vite -c scripts/ui-preview/vite.config.js
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { appli } from '../appli.mjs'; // APPLI=master : aperçu de TwikapMaster
const A = appli();
const mock = fileURLToPath(new URL('./online-mock.js', import.meta.url));
export default defineConfig({
  server: { proxy: { '/srv': { target: 'http://127.0.0.1:5300', rewrite: x => x.replace(/^\/srv/, '') || '/' } } },
  root: 'app', base: './', publicDir: 'public',
  define: { __WEB_VERSION__: '"preview"', __BUILD_T__: '0', ...A.define },
  plugins: [...A.plugins, { name: 'online-mock', enforce: 'pre', resolveId(src, imp) { if (src === './online.js' && imp && imp.endsWith('main.js')) return mock; if (src === './ads.js' && imp && imp.endsWith('main.js')) return mock.replace('online-mock', 'ads-mock'); } }],
});
