// Banc d'essai d'un jeu 3D seul : npx vite -c scripts/ui-preview/banc.config.js puis /banc.html?jeu=tong (ou carnage)
import { defineConfig } from 'vite';
const page = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}button{font:inherit;color:inherit;border:0;background:none}</style></head><body><script type="module">
const q = new URLSearchParams(location.search), jeu = q.get('jeu') || 'tong';
const m = jeu === 'tong' ? await import('/src/games/tong/index.js') : await import('/src/games/carnage/index.js'); m.launch({ sound: false }); window.__banc = true;
</script></body></html>`;
export default defineConfig({ root: 'app', base: './', publicDir: 'public', define: { __WEB_VERSION__: '"banc"', __BUILD_T__: '0' },
  plugins: [{ name: 'banc', configureServer(s) { s.middlewares.use(async (rq, rs, nx) => { if (!rq.url.startsWith('/banc.html')) return nx(); rs.setHeader('content-type', 'text/html'); rs.end(await s.transformIndexHtml(rq.url, page)); }); } }] });
