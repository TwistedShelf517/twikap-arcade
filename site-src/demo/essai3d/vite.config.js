// Essai de la démo 3D seule : npx vite build -c site-src/demo/essai3d/vite.config.js, puis servir ESSAI_SORTIE (/essai/) à côté de app/public (/play/)
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { greffons3d } from '../greffons3d.js';
export default defineConfig({ root: fileURLToPath(new URL('.', import.meta.url)), base: './', publicDir: false, plugins: [greffons3d()],
  build: { outDir: process.env.ESSAI_SORTIE || '/tmp/essai3d/essai', emptyOutDir: true, chunkSizeWarningLimit: 2000 } });
