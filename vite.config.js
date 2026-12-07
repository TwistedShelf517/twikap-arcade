import { defineConfig } from 'vite';
export default defineConfig({
  root: 'app',
  base: './',
  publicDir: 'public',
  define: { __WEB_VERSION__: JSON.stringify(process.env.WEB_VERSION || 'dev'), __BUILD_T__: JSON.stringify(Date.now()) },
  build: { outDir: '../dist', emptyOutDir: true, chunkSizeWarningLimit: 2000 }
});
