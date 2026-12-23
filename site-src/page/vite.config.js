// Page d'accueil : page.js (petit, nom fixe) et la cage 3D dans un morceau à part, chargé après l'affichage
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
const ici = fileURLToPath(new URL('.', import.meta.url));
export default defineConfig({
  root: ici, base: './', publicDir: false, logLevel: 'warn',
  build: { outDir: ici + '../../public', emptyOutDir: false, target: 'es2020', chunkSizeWarningLimit: 900, modulePreload: false,
    rollupOptions: { input: ici + 'page.js', output: { format: 'es', entryFileNames: 'page.js', chunkFileNames: 'page/[name]-[hash].js' } } },
});
