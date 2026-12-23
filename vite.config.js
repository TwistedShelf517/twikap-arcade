import { defineConfig } from 'vite';
import { appli } from './scripts/appli.mjs';
const A = appli();
export default defineConfig({
  root: 'app',
  base: './',
  publicDir: 'public',
  define: { __WEB_VERSION__: JSON.stringify(process.env.WEB_VERSION || 'dev'), __BUILD_T__: JSON.stringify(Date.now()), ...A.define },
  plugins: A.plugins,
  build: { outDir: '../' + A.dist, emptyOutDir: true, chunkSizeWarningLimit: 2000 }
});
