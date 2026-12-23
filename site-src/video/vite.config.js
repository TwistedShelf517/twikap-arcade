// Pages de tournage des vidéos (Bolide, Tongkitong) : npx vite -c site-src/video/vite.config.js --port 5474
import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { greffons3d } from '../demo/greffons3d.js';
const R = fileURLToPath(new URL('../../', import.meta.url)), app = R + 'app/';
function bolide() { // le vrai jeu (physique, pièces, carburant) pris tel quel dans main.js, avec de petits bouchons à la place du reste de l'appli
  const s = readFileSync(app + 'src/main.js', 'utf8'), a = s.indexOf('/* ---------- BOLIDE ---------- */'), b = s.indexOf('/* ---------- ASTRO ---------- */'), f = s.indexOf('function FX(){'), g = s.indexOf('/* ---------- SNAKE ---------- */');
  if (a < 0 || b < a || f < 0 || g < f) throw new Error('vidéo Bolide : repères introuvables dans app/src/main.js');
  const bloc = s.slice(a, b).trimEnd(); if (!bloc.endsWith('}')) throw new Error('vidéo Bolide : fin du jeu introuvable');
  return `const _T_=x=>x,$=()=>document.getElementById('c'),G={},st={get:()=>0,set(){}},btn=()=>'',rien=()=>{},show=rien,hide=rien,hud=rien,snd=rien,chord=rien,buzz=rien,shake=rien,hJeu=()=>711,touchStage=()=>({});
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r);x.fill()}
${s.slice(f, g)}
${bloc.slice(0, -1).replaceAll('./games/', '/src/games/')}
CW=400;CH=711;window.__b={pas(){phys()},depart(n){stg=n;g.start();pg=true;upd()},cmd(a,b){pg=a;pb=b;upd()},ground,slope,get s(){return{state,ang,w1,w2,camX,camY,dist,coins,fuel,vx:w1.x-w1.px,vy:w1.y-w1.py,sol:w1.g||w2.g}},plein(){fuel=1},pret:()=>!!B3,
 rendu(dt){x.setTransform(2.7,0,0,2.7,0,0);x.clearRect(0,0,CW,CH);B3.render({SG,ground,camX,camY,CW,CH,w1,w2,ang,spin,items});fx.draw(x,dt)}};
}`;
}
export default defineConfig({ root: app, base: './', publicDir: 'public', cacheDir: '/tmp/vite-video', server: { fs: { allow: [R, '/'] } }, plugins: [greffons3d({ play: './' }), { name: 'tournage',
  resolveId: i => i === 'virtual:bolide' ? '/src/virtuel-bolide.js' : undefined, load: i => i.endsWith('/src/virtuel-bolide.js') ? bolide() : undefined,
  configureServer(s) { s.middlewares.use(async (q, r, n) => { const u = q.url.split('?')[0], m = /^\/tournage\/(race|tong)\.html$/.exec(u); if (!m) return n(); r.setHeader('content-type', 'text/html'); r.end(await s.transformIndexHtml(q.url, readFileSync(new URL(m[1] + '.html', import.meta.url), 'utf8'))); }); } }] });
