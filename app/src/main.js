import { t as _T_ } from './i18n.js';
import { initNative, openUrl } from './native.js';
import { Capacitor, registerPlugin } from '@capacitor/core';
const TN=Capacitor.getPlatform()==='android'?registerPlugin('TwikapNative'):null; // module natif maison : Android seulement
// version des stores (Amazon Appstore, Google Play) : ni APK ni dons ; tablettes Amazon Fire : pas de services Google
const STORE=Capacitor.isNativePlatform()&&!Capacitor.isPluginAvailable('ApkUpdater');
const FIRE=/\b(KF[A-Z]{2,6}|AFT[A-Z0-9]{1,6})\b/.test(navigator.userAgent);
// pas de connexion Google sur les tablettes Fire ni dans l'appli iPhone (Google bloque les fenêtres intégrées) : e-mail
// pas de connexion Google sur la version store (Amazon : tablettes Fire sans services Google), ni sur iPhone : connexion par e-mail
const IOSAPP=Capacitor.getPlatform()==='ios';let NOGOOGLE=FIRE||IOSAPP||STORE;
// version store installée par Google Play : la connexion Google marche (services Google présents, signature de Google déclarée dans Firebase)
if(STORE&&!FIRE&&!IOSAPP&&TN)TN.installer().then(r=>{if(r&&r.pkg==='com.android.vending'){NOGOOGLE=false;try{if(cur==='social'&&G.social)G.social.reset()}catch(_){}}}).catch(()=>{});
// Compte obligatoire pour jouer (demande de Luca, 24/12/2026). Exception : le site ouvert dans un navigateur, 5 minutes d'essai en tout, partagées avec ses démos (« twk_essai », en secondes)
const ESSAI=300,SITE=!Capacitor.isNativePlatform()&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches;
let essai=ESSAI;if(SITE){essai=0;try{essai=+localStorage.getItem('twk_essai')||0}catch(_){}}
import bblast from './games/bblast.js';
import * as ART from './games/art2d.js';
import { fondPage } from './games/fond.js';
import { NOEL, flocons, fondNuit, neigePrete, rebord } from './games/noel.js';
import lizard from './games/lizard.js';
import { IM as SNK, snake2d } from './games/snake2d.js';
import * as AST from './games/astro2d.js';
import * as FIO from './games/fioles2d.js';
import plat from './games/plat.js';
import p4 from './games/p4.js';
import { createCalls } from './call.js';
import NEWS from './news.json';
import SHOP from './shop.json';
import { tr as _TR_, trObj, LANGS, LANGS_OK, LANG, LOC, setLang, langName } from './i18n.js';
import { plusUi } from './plus-ui.js';
import { widgetJours } from './widget.js';
import { clockNow } from './tm-regles.js';
import { ideesMake } from './idees.js';
import { annivMake } from './anniv.js';
import { donsMake, drapeau } from './dons.js';
import { feteMake, NOMS as FETES, DECORS } from './fetes.js';
trObj(SHOP,['name']);
import './stats.js';
// ----- Images de la planche graphique TWIKAP (app/public/ui) : remplacent les emojis 💎 🎁 🏆… dans la roue, la boutique, TWIKAP+ et le profil -----
const UIK={'💎':'gem','🎁':'gift','🏆':'trophy','🛍️':'n-shop','🛍':'n-shop','🎡':'n-wheel','⚡':'bolt','👑':'crown2'},UIR=new RegExp('('+Object.keys(UIK).sort((a,b)=>b.length-a.length).join('|')+')️?','g');
const uiImg=(k,c)=>'<img class="uii'+(c?' '+c:'')+'" src="ui/'+k+'.webp" alt="" draggable="false">';
const UI_ZONES='.whl-ov,.bubov,.wme,.xpc,.news';
function uiIcons(root){if(!root||!root.querySelectorAll)return;const zs=root.matches&&root.matches(UI_ZONES)?[root]:root.closest&&root.closest(UI_ZONES)?[root]:root.querySelectorAll(UI_ZONES);
 for(const z of zs){const tw=document.createTreeWalker(z,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;if(!p||p.closest('svg,input,textarea,select,option,[contenteditable]'))return NodeFilter.FILTER_REJECT;UIR.lastIndex=0;return UIR.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}}),L=[];
  while(tw.nextNode())L.push(tw.currentNode);
  for(const n of L){const f=document.createElement('span');f.innerHTML=n.nodeValue.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]).replace(UIR,(m,e)=>uiImg(UIK[e]));n.replaceWith(...f.childNodes)}}}
{let q=new Set(),t=0;new MutationObserver(ms=>{for(const m of ms){const n=m.target.nodeType===3?m.target.parentElement:m.target;if(n)q.add(n)}if(!t)t=requestAnimationFrame(()=>{t=0;const a=[...q];q.clear();for(const n of a)if(n.isConnected)uiIcons(n)})}).observe(document.body,{childList:true,subtree:true,characterData:true})}
const rarK=p=>p>=20000?'r-crown':p>=4000?'s-leg':p>=1500?'s-epic':p>=600?'s-rare':'s-common';
const KOFI='https://ko-fi.com/twikap';
document.addEventListener('click',e=>{const a=e.target.closest('a[target=_blank]');if(a){e.preventDefault();openUrl(a.href)}});
const WEB_VERSION = typeof __WEB_VERSION__ !== 'undefined' ? __WEB_VERSION__ : 'dev';
// Conditions d'utilisation (à accepter avant de discuter) : monter CGU_V si le texte change beaucoup
const CGU_V = 3, CGU_URL = 'https://twistedshelf517.github.io/twikap-arcade/conditions.html';
// vieux navigateurs (tablettes Fire, anciens Android) sans l'unité dvh : on la remplace par vh
try{if(window.CSS&&CSS.supports&&!CSS.supports('height','1dvh'))document.querySelectorAll('style').forEach(e=>{e.textContent=e.textContent.replace(/(\d)dvh/g,'$1vh')})}catch(_){}
{
const $=s=>document.getElementById(s);
const st={get(k){try{return +localStorage.getItem('arc_'+k)||0}catch(e){return 0}},set(k,v){try{localStorage.setItem('arc_'+k,v)}catch(e){}}};
document.documentElement.classList.toggle('nobout',st.get('nobout')===1);document.documentElement.classList.toggle('bigtxt',st.get('bigtxt')===1);
const msgEl=$('msg'),M={},G={};let msgHome=msgEl.parentNode;
let cur=null;
function paint(){const m=cur&&M[cur],lw=document.querySelector('.view.land .pwrap'),tgt=m&&lw?lw:msgHome;if(msgEl.parentNode!==tgt)tgt.appendChild(msgEl);if(m){msgEl.innerHTML='<div>'+m[0]+(m[1]?'<small>'+m[1]+'</small>':'')+(m[2]||'')+'</div>';msgEl.classList.add('on')}else msgEl.classList.remove('on')}
window.__paint=()=>paint();window.__open=id=>openApp(id);
// hauteur d'un jeu qui remplit l'écran entre le titre et les boutons (largeur w, hauteur d'origine h0, maximum mx) : pas de vide en dessous sur les téléphones hauts
const hJeu=(w,h0,mx)=>Math.max(h0,Math.min(mx,Math.round(w*(innerHeight-236)/Math.min(innerWidth-20,500))));window.__hautJeu=hJeu;
const show=(id,t,s)=>{M[id]=[t,s,window.__finHtml?window.__finHtml(id):''];if(id===cur)paint()}; // 3e élément : boutons de fin de partie (idees.js)
const SV={get(k){try{return JSON.parse(localStorage.getItem('arc_sv_'+k)||'null')}catch(e){return null}},set(k,v){try{localStorage.setItem('arc_sv_'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('arc_sv_'+k)}catch(e){}}};
const hide=id=>{M[id]=null;if(id===cur)paint()};
// nombres lisibles partout : 52 680 · 1,2M · 3,4B …
function nf(v){v=+v||0;if(!isFinite(v))return'∞';const a=Math.abs(v);if(a<1e6)return LANG==='fr'?String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,' '):Math.round(v).toLocaleString(LOC,{numberingSystem:'latn'});const u=['K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];let i=Math.floor(Math.log10(a)/3)-1;if(i>=u.length)return v.toExponential(1).replace('.',',');const n=v/10**(3*(i+1));return(n<10?(Math.floor(n*10)/10):Math.floor(n)).toLocaleString(LOC,{numberingSystem:'latn'})+u[i]}
// Durée de jeu de chaque record, envoyée au serveur : il écarte des classements les scores impossibles.
// rt[jeu] = [secondes de la partie en cours, score de départ] ; arc_rr[jeu] = [score du record, secondes, départ] (secondes à -1 : record d'avant cette mesure)
const RTL=new Set(['lizard','arrows','potions','carnage']); // niveaux et victoires : comptés depuis le dernier score envoyé, pas depuis le début d'une partie
const jl=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(_){return{}}},js=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const rt=jl('arc_rt');function rtRec(k,v,d,b){const o=jl('arc_rr');o[k]=[v,Math.ceil(d),b];js('arc_rr',o)}
setInterval(()=>{if(!cur||document.hidden||!G[cur])return;const g=G[cur],k=g.key||cur;if(g.app&&g.dom&&!('score' in g))return;const r=rt[k]||(rt[k]=[0,RTL.has(k)?st.get(k):+g.score||0]);r[0]++;if(r[0]%10===0)js('arc_rt',rt)},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)js('arc_rt',rt)});
function hud(){if(!cur)return;const g=G[cur],key=g.key||cur;let b=st.get(key);if(g.score<(g._ls|0)){g._nr=0;if(!RTL.has(key))rt[key]=[0,g.score]}g._ls=g.score;if(g.score>b){if(b>0&&!g._nr){g._nr=1;newRec()}const r=rt[key]||(rt[key]=[0,RTL.has(key)?b:0]);rtRec(key,g.score,r[0]+1,r[1]);b=g.score;st.set(key,b);if(syncHook)syncHook(key,b)}$('sc').textContent=nf(g.score);$('be').textContent=nf(b);$('asc').textContent=g.hudText?g.hudText():_T_('Record ')+nf(b)}
const btn=(m,t)=>'<button data-mode="'+m+'">'+t+'</button>';
// petit bandeau « Nouveau record ! » (une fois par partie)
let nrT=0;function newRec(){if(performance.now()-nrT<4000)return;nrT=performance.now();chord([784,988,1175,1568],55,.1);buzz([20,30,20]);const e=document.createElement('div');e.className='nrec';e.textContent=_T_('🏆 Nouveau record !');document.body.appendChild(e);setTimeout(()=>e.remove(),2000)}
function levelMap(title,curL,maxL,cb){const old=document.querySelector('.lvmap');if(old)old.remove();
 const end=Math.ceil((maxL+1)/20)*20;let h='<div class="lvmap"><div class="lvh"><b>'+title+_T_('</b><button class="lvx" aria-label="Fermer">×</button></div><div class="lvs">');
 for(let w=0;w<end/20;w++){h+=_T_('<div class="lvw">Monde ')+(w+1)+_T_('<small>Niveaux ')+(w*20+1)+_T_(' à ')+(w*20+20)+'</small></div><div class="lvg">';
  for(let n=w*20+1;n<=w*20+20;n++){const lock=n>maxL;h+='<button class="lvn'+(n===curL?' cur':'')+(n<maxL?' done':'')+(lock?' lock':'')+'" data-lv="'+n+'"'+(lock?' disabled':'')+'>'+(lock?'🔒':n)+'</button>'}h+='</div>'}
 h+='</div></div>';$('astage').insertAdjacentHTML('beforeend',h);const el=document.querySelector('.lvmap');
 el.addEventListener('click',e=>{if(e.target.closest('.lvx')){el.remove();return}const b=e.target.closest('[data-lv]');if(b&&!b.disabled){el.remove();snd(520,.06,'triangle',.04);cb(+b.dataset.lv)}});
 const c=el.querySelector('.lvn.cur');if(c)c.scrollIntoView({block:'center'})}
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rr(x,a,b,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h);x.fill()}

/* ---------- effets : son, vibration, secousse, particules ---------- */
let syncHook=null;
let ac=null,mute=st.get('mute')===1;
const muBtn=$('mu');muBtn.textContent=mute?_T_('SON OFF'):_T_('SON ON');
muBtn.addEventListener('click',()=>{mute=!mute;st.set('mute',mute?1:0);muBtn.textContent=mute?_T_('SON OFF'):_T_('SON ON');if(!mute)snd(660,.08)});
function snd(f,d=.08,type='square',v=.05,slide=0){if(mute)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),gn=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const chord=(fs,gap=60,d=.12)=>fs.forEach((f,i)=>setTimeout(()=>snd(f,d,'square',.05),i*gap));
const buzz=n=>{if(st.get('novib')===1)return;try{if(navigator.vibrate)navigator.vibrate(n)}catch(e){}};
const scr=$('screen');
const shake=big=>{if(st.get('noshake')===1)return;const scr=cur&&G[cur].app?$('astage'):$('screen');scr.classList.remove('shake','shake2');void scr.offsetWidth;scr.classList.add(big?'shake2':'shake')};
function FX(){const ps=[],ts=[];return{
 burst(x,y,col,n=12,sp=2.5){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(.4+Math.random());ps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:1,col,s:2+Math.random()*3})}},
 text(x,y,s,col,size=16){ts.push({x,y,s,col,size,l:1})},
 draw(c,dt){const k=dt/16;
  for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.x+=p.vx*k;p.y+=p.vy*k;p.vy+=.12*k;p.l-=.025*k;if(p.l<=0){ps.splice(i,1);continue}c.globalAlpha=p.l;c.fillStyle=p.col;c.fillRect(p.x,p.y,p.s,p.s)}
  c.textAlign='center';c.textBaseline='middle';
  for(let i=ts.length-1;i>=0;i--){const t=ts[i];t.y-=.7*k;t.l-=.018*k;if(t.l<=0){ts.splice(i,1);continue}c.globalAlpha=Math.min(1,t.l*1.5);c.font='800 '+t.size+'px Rubik,sans-serif';c.fillStyle='#000';c.fillText(t.s,t.x+1,t.y+2);c.fillStyle=t.col;c.fillText(t.s,t.x,t.y)}
  c.globalAlpha=1}}}

/* ---------- SNAKE ---------- */
{
const c=$('snakeC'),x=c.getContext('2d'),fx=FX(),N=20,S=20;
const D={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
let s,d,q,f,over,run,paused,step,acc,pulse=0,ps=null;
const g=G.snake={score:0,ctrl:'pad',bar:[],labels:[_T_('jouer'),_T_('pause')],
 help:_T_('Glisse le doigt sur l’écran ou utilise la croix. Mange les pommes, évite les murs et ta propre queue : ça accélère à chaque pomme. B met en pause.'),
 reset(){s=[{x:9,y:10},{x:8,y:10},{x:7,y:10}];ps=null;d={x:1,y:0};q=[];g.score=0;over=false;run=false;paused=false;step=150;acc=0;f=place();show('snake',_T_('Snake'),_T_('Glisse ou appuie sur A pour jouer'));hud()},
 input(k){
  if(over||!run){if(k==='a'||k==='tap'||D[k]){if(over)g.reset();run=true;hide('snake');snd(520,.08,'square',.05,200);if(D[k])turn(k)}return}
  if(k==='b'){paused=!paused;paused?show('snake',_T_('Pause'),_T_('B pour reprendre')):hide('snake');return}
  if(paused){if(k==='a'||k==='tap'){paused=false;hide('snake')}return}
  if(D[k])turn(k)},
 leave(){if(run&&!over&&!paused){paused=true;show('snake',_T_('Pause'),_T_('B pour reprendre'))}},bg(){g.leave()},
 tick(dt){pulse+=dt;if(!run||over||paused)return;acc+=dt;while(acc>=step&&!over){acc-=step;move()}},
 draw(dt){
  const k=c.width/400;if(SNK.fin(k)){snake2d(x,{k,s,ps,d,f,t:over?1:run?Math.min(1,acc/step):0,fini:over,joue:run&&!over,pas:step,temps:pulse,score:g.score,N,S});fx.draw(x,dt);return} // dessin d'avant : seulement si les images manquent
  // terrain : damier doux + vignette
  ART.grass(x,0,0,400,400,{dark:true,cell:S});
  // pomme qui palpite
  const pr=7.5+Math.sin(pulse/150)*1.2,ax=f.x*S+10,ay=f.y*S+11;
  const gl=x.createRadialGradient(ax,ay,0,ax,ay,pr*2.6);gl.addColorStop(0,'rgba(255,90,90,.45)');gl.addColorStop(1,'rgba(255,90,90,0)');x.fillStyle=gl;x.beginPath();x.arc(ax,ay,pr*2.6,0,7);x.fill();
  const ag=x.createRadialGradient(ax-3,ay-3,1,ax,ay,pr);ag.addColorStop(0,'#ff9a9a');ag.addColorStop(.5,'#ff4d4d');ag.addColorStop(1,'#c81e1e');x.fillStyle=ag;x.beginPath();x.arc(ax,ay,pr,0,7);x.fill();
  x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(ax-3,ay-3.5,2.2,1.4,-.6,0,7);x.fill();
  x.strokeStyle='#6b3b1f';x.lineWidth=2;x.beginPath();x.moveTo(ax,ay-pr+1);x.lineTo(ax+1,ay-pr-3);x.stroke();
  x.fillStyle='#5bd36a';x.beginPath();x.ellipse(ax+4,ay-pr-2,3.5,1.8,-.5,0,7);x.fill();
  // serpent : corps continu, mouvement fluide entre les cases
  const t=run&&!over&&!paused?Math.min(1,acc/step):(over?1:0),P=[];
  for(let i=0;i<s.length;i++){const a=(ps&&ps[i])||s[i],b=s[i];P.push([(a.x+(b.x-a.x)*t)*S+10,(a.y+(b.y-a.y)*t)*S+10])}
  x.lineCap=x.lineJoin='round';
  const body=(w,colFn)=>{for(let i=P.length-1;i>0;i--){x.strokeStyle=colFn(i);x.lineWidth=w*(1-i/P.length*.35);x.beginPath();x.moveTo(P[i][0],P[i][1]);x.lineTo(P[i-1][0],P[i-1][1]);x.stroke()}};
  x.save();x.translate(2,3);body(16,()=>'rgba(0,0,0,.28)');x.restore();
  body(16,i=>over?'#5f6b62':'hsl('+(135-i*2.2)+',62%,'+(46-Math.min(14,i*.5))+'%)');
  if(!over){const sp=ART.scales(x,'#2f8f4a');x.globalAlpha=.55;body(13,()=>sp);x.globalAlpha=1}
  body(6,i=>over?'rgba(255,255,255,.08)':'rgba(220,255,200,'+(.3-i/P.length*.22)+')');
  body(2.2,i=>over?'rgba(0,0,0,0)':'rgba(250,240,170,'+(.28-i/P.length*.2)+')');
  for(let i=3;i<P.length;i+=3){x.fillStyle=over?'rgba(0,0,0,.15)':'rgba(10,60,25,.35)';x.beginPath();x.arc(P[i][0],P[i][1],2.2,0,7);x.fill()}
  // tête
  const [hx,hy]=P[0],ang=Math.atan2(d.y,d.x);x.save();x.translate(hx,hy);x.rotate(ang);
  if(!over&&Math.sin(pulse/260)>.6){x.strokeStyle='#ff3b5c';x.lineWidth=1.6;x.beginPath();x.moveTo(9,0);x.lineTo(15,0);x.lineTo(18,-2.5);x.moveTo(15,0);x.lineTo(18,2.5);x.stroke()}
  const hg=x.createRadialGradient(-2,-3,1,0,0,10.5);hg.addColorStop(0,over?'#a3aba5':'#c8f7a8');hg.addColorStop(1,over?'#5f6b62':'#3fb15b');x.fillStyle=hg;x.beginPath();x.ellipse(1,0,10.5,9,0,0,7);x.fill();
  for(const k of[-1,1]){x.fillStyle='#fff';x.beginPath();x.arc(3,k*4.2,3.3,0,7);x.fill();x.fillStyle='#10161c';x.beginPath();if(over){x.lineWidth=1.4;x.strokeStyle='#10161c';x.moveTo(1.5,k*4.2-1.5);x.lineTo(4.5,k*4.2+1.5);x.moveTo(4.5,k*4.2-1.5);x.lineTo(1.5,k*4.2+1.5);x.stroke()}else{x.arc(4.2,k*4.2,1.7,0,7);x.fill()}}
  x.restore();
  fx.draw(x,dt)}};
function turn(k){const n=D[k],l=q.length?q[q.length-1]:d;if((n.x===-l.x&&n.y===-l.y)||(n.x===l.x&&n.y===l.y))return;if(q.length<3)q.push(n)}
// g.hz : tirage de la partie du jour (idees.js) ; absent en partie normale
function place(){const r=g.hz?g.hz(g.score):Math.random;let p;do p={x:r()*N|0,y:r()*N|0};while(s.some(e=>e.x===p.x&&e.y===p.y));return p}
function move(){
 if(q.length)d=q.shift();
 const h={x:s[0].x+d.x,y:s[0].y+d.y},eat=h.x===f.x&&h.y===f.y,body=eat?s:s.slice(0,-1);
 if(h.x<0||h.y<0||h.x>=N||h.y>=N||body.some(e=>e.x===h.x&&e.y===h.y)){over=true;hud();window.__adRound&&window.__adRound();snd(220,.45,'sawtooth',.06,-170);shake(true);buzz(150);fx.burst(s[0].x*S+10,s[0].y*S+10,'#b6f7a8',24,3.5);show('snake',_T_('Perdu ! ')+g.score+_T_(' pts'),_T_('Touche l’écran pour rejouer'));return}
 ps=s.map(e=>({x:e.x,y:e.y}));if(eat)ps.push({...ps[ps.length-1]});
 s.unshift(h);
 if(eat){g.score+=10;step=Math.max(65,step-4);fx.burst(f.x*S+10,f.y*S+10,'#ff5d5d',16,3);fx.text(f.x*S+10,f.y*S-4,'+10','#ffe066');snd(620,.07,'square',.05,380);buzz(15);if(s.length<N*N)f=place();hud()}else s.pop()}
}

/* ---------- 2048 DROP ---------- */
{
const c=$('dropC'),x=c.getContext('2d'),fx=FX(),CO=5,RO=7,S=60,TOP=70;
const GOALS=[128,256,512,1024,2048,4096,8192];
const col={2:'#f3ead7',4:'#efdfb9',8:'#f4b26b',16:'#f59157',32:'#f6704f',64:'#f24b2b',128:'#f1d36b',256:'#f0cb55',512:'#efc23e',1024:'#eebb2a',2048:'#edb316'};
const colOf=v=>col[v]||ART.hslHex((Math.log2(v)*47)%360,70,52);
const ink=v=>v>4?'#fff':'#3a2a1a';
const fmt=v=>v<1e5?String(v):v<1e6?Math.floor(v/1e3)+'K':nf(v).replace(/,\d/,'');
let grid,curV,nextV,cx,busy,fall,ghosts,focus,nid,snap,combo,mode='inf',state='menu',minV,nextMile,purgeQ,goalLvl=st.get('g2048lvl'),goal,undos=3,nt=0; // nt : numéro du tirage (partie du jour)
const save2048=()=>{if(state!=='play'||busy)return;SV.set('g2048'+mode,{v:2,g:grid.map(r=>r.map(t=>t?t.v:0)),s:g.score,c:curV,n:nextV,minV,nextMile,u:undos,gl:goalLvl,nt})};
const updUndo=()=>{if(cur==='g2048')$('bl').textContent='annuler ('+undos+')'};
const T=(v,r)=>({v,id:++nid,dy:r,pop:0});
const btn=(m,t)=>'<button data-mode="'+m+'">'+t+'</button>';
const sv2048=md=>{const s=SV.get('g2048'+md);if(s&&md==='inf'&&s.v!==2){SV.del('g2048inf');return null}return s};
const key2048=md=>md==='inf'?'g2048i':'g2048goal';
const g=G.g2048={peutAnnuler:()=>undos>0&&!!snap,score:0,ctrl:'pad',bar:[['new',_T_('Nouvelle partie')]],key:'g2048i',labels:[_T_('lâcher'),_T_('annuler')],
 help:_T_('Vise une colonne en posant le doigt (ou avec la croix), relâche pour lâcher. La tuile fusionne avec les identiques à côté et en dessous, en combo. Mode Infini : à chaque palier (128, 256, 512…) les plus petites tuiles disparaissent. Mode Objectif : atteins la tuile demandée pour passer au niveau suivant. B annule le dernier coup.'),
 reset(){clear();state='menu';updSide();if(g.hz){show('g2048','📅 '+_T_('Partie du jour'),_T_('Infini : des paliers qui effacent les petites tuiles')+'<span class="mb">'+btn('inf',_T_('Jouer'))+'</span>');return}
  const si=sv2048('inf'),sg=sv2048('goal');
  show('g2048',_T_('Choisis ton mode'),_T_('Infini : des paliers qui effacent les petites tuiles<br>Objectif : atteins la tuile demandée')+(si||sg?_T_('<br><b style="color:#ffe066">Partie sauvegardée : tu peux continuer !</b>'):'')+'<span class="mb">'+(si?btn('cont-inf',_T_('▶ Continuer Infini (')+nf(si.s)+' pts)'):'')+(sg?btn('cont-goal',_T_('▶ Continuer Objectif')):'')+btn('inf',si?_T_('Nouvelle Infini'):_T_('Infini'))+btn('goal',_T_('Objectif ')+GOALS[Math.min(goalLvl,GOALS.length-1)])+'</span>')},
 start(m){
  if(m==='menu'){g.reset();return}
  if(m==='next'){goalLvl++;st.set('g2048lvl',goalLvl);m='goal'}
  if(m.startsWith('cont-')){const md=m.slice(5),sv=sv2048(md);if(sv){mode=md;g.key=g.hz?'jour':key2048(md);clear();nt=sv.nt|0;state='play';grid=sv.g.map((row,r)=>row.map(v=>v?T(v,r):null));g.score=sv.s;curV=sv.c;nextV=sv.n;minV=sv.minV;nextMile=sv.nextMile;undos=sv.u;if(md==='goal')goalLvl=sv.gl;goal=GOALS[Math.min(goalLvl,GOALS.length-1)];updNext();updSide();updUndo();hide('g2048');hud();snd(520,.08,'square',.05,200);return}m=md}
  mode=m;g.key=g.hz?'jour':key2048(m);SV.del('g2048'+m);clear();state='play';goal=GOALS[Math.min(goalLvl,GOALS.length-1)];
  curV=2;nextV=pickV();updNext();updSide();updUndo();hide('g2048');hud();snd(520,.08,'square',.05,200);save2048()},
 aim(e){if(busy||state!=='play')return;const r=c.getBoundingClientRect();const n=Math.min(CO-1,Math.max(0,(e.clientX-r.left)/r.width*CO|0));if(n!==cx){cx=n;snd(300,.03,'square',.02)}},
 input(k,e){
  if(k==='new'){g.reset();snd(440,.06);return}
  if(k==='b'){undo();return}
  if(state!=='play'||busy)return;
  if(k==='left'){if(cx>0){cx--;snd(300,.03,'square',.02)}}
  else if(k==='right'){if(cx<CO-1){cx++;snd(300,.03,'square',.02)}}
  else if(k==='tap'){if(e)g.aim(e);drop()}
  else if(k==='down'||k==='a'||k==='up')drop()},
 tick(dt){
  if(fall){fall.v2=(fall.v2||0)+dt*.0009;fall.y+=dt*(.02+fall.v2);if(fall.y>=fall.r)land()}
  let moving=false;
  for(let r=0;r<RO;r++)for(let cc=0;cc<CO;cc++){const t=grid[r][cc];if(!t)continue;if(t.dy<r){t.dy=Math.min(r,t.dy+dt*.025);moving=true}if(t.pop>0)t.pop=Math.max(0,t.pop-dt*.006)}
  for(let i=ghosts.length-1;i>=0;i--){ghosts[i].l-=dt*.008;if(ghosts[i].l<=0)ghosts.splice(i,1)}
  if(busy&&!fall&&!moving&&!ghosts.length)step()},
 draw(dt){
  if(NOEL)fondNuit(x,300,490);else ART.slate(x,0,0,300,490,{tint:'#151a22'});
  if(state==='play'){x.fillStyle='rgba(255,224,102,.09)';x.fillRect(cx*S,TOP,S,RO*S)}
  x.fillStyle='rgba(0,0,0,.32)';for(let r=0;r<RO;r++)for(let cc=0;cc<CO;cc++)rr(x,cc*S+4,TOP+r*S+4,S-8,S-8,9);
  for(const h of ghosts){const k=h.l;tile(h.tx*S+(h.x-h.tx)*S*k,TOP+(h.ty+(h.y-h.ty)*k)*S,h.v,.6+.4*k,k)}
  for(let r=0;r<RO;r++)for(let cc=0;cc<CO;cc++){const t=grid[r][cc];if(t)tile(cc*S,TOP+t.dy*S,t.v,1+t.pop*.22,1)}
  if(fall)tile(fall.x*S,TOP+fall.y*S,fall.v,1,1);
  else if(!busy&&state==='play'){
   let land=-1;for(let r=RO-1;r>=0;r--)if(!grid[r][cx]){land=r;break}
   if(land>=0){x.strokeStyle='rgba(255,224,102,.35)';x.setLineDash([6,6]);x.lineWidth=2;x.strokeRect(cx*S+6,TOP+land*S+6,S-12,S-12);x.setLineDash([])}
   tile(cx*S,6,curV,1,1);
   x.fillStyle='#ffe066';x.beginPath();x.moveTo(cx*S+S/2-6,TOP-2);x.lineTo(cx*S+S/2+6,TOP-2);x.lineTo(cx*S+S/2,TOP+5);x.fill()}
  fx.draw(x,dt)}};
function clear(){undos=3;nt=0;grid=Array.from({length:RO},()=>Array(CO).fill(null));nid=0;g.score=0;cx=2;busy=false;fall=null;ghosts=[];focus=[];snap=null;combo=0;minV=2;nextMile=128;purgeQ=[];curV=2;nextV=2;updNext()}
function updSide(){
 $('md').textContent=state==='menu'?'—':mode==='inf'?_T_('INFINI'):_T_('NIV ')+(goalLvl+1);
 $('gl-t').textContent=mode==='goal'?_T_('OBJECTIF'):_T_('PALIER');
 $('gl').textContent=state==='menu'?'—':fmt(mode==='goal'?goal:nextMile)}
function tile(x0,y0,v,s,a){const sz=(S-6)*s,o=(S-sz)/2;x.globalAlpha=a;ART.gem(x,x0+o,y0+o,sz,colOf(v),{r:.18,flat:v<8});
 const t=fmt(v);x.fillStyle=ink(v);x.textAlign='center';x.textBaseline='middle';x.font='800 '+Math.round((t.length<3?26:t.length<4?22:t.length<5?18:15)*s)+'px Rubik,sans-serif';x.fillText(t,x0+S/2,y0+S/2+1);x.globalAlpha=1}
function maxTile(){let m=2;for(const row of grid)for(const t of row)if(t&&t.v>m)m=t.v;return m}
function pickV(){const hi=Math.min(minV*64,Math.max(minV*8,maxTile()/8)),pool=[];for(let v=minV;v<=hi&&pool.length<7;v*=2)pool.push(v);const w=pool.map((_,i)=>1+i*.35);let r=(g.hz?g.hz(nt++)():Math.random())*w.reduce((a,b)=>a+b,0);for(let i=0;i<pool.length;i++){r-=w[i];if(r<=0)return pool[i]}return pool[pool.length-1]}
function updNext(){const e=$('nx2');e.textContent=fmt(nextV);e.style.background=colOf(nextV);e.style.color=ink(nextV)}
function pos(id){for(let r=0;r<RO;r++)for(let cc=0;cc<CO;cc++)if(grid[r][cc]&&grid[r][cc].id===id)return[r,cc];return null}
function drop(){
 const top=grid[0][cx];
 if(top&&top.v!==curV){shake();snd(110,.15,'sawtooth',.05);buzz(40);return}
 snap={g:grid.map(r=>r.map(t=>t?t.v:0)),s:g.score,c:curV,n:nextV,minV,nextMile,nt};
 busy=true;combo=0;
 let r=-1;for(let i=RO-1;i>=0;i--)if(!grid[i][cx]){r=i;break}
 const v=curV;curV=nextV;nextV=pickV();updNext();
 if(r<0){ghosts.push({v,x:cx,y:-1,tx:cx,ty:0,l:1});merged(top,0,cx,1);focus=[top.id]}
 else{fall={v,x:cx,y:-1.1,r};snd(500,.06,'triangle',.03,-200)}}
function land(){const t=T(fall.v,fall.r);grid[fall.r][fall.x]=t;fx.burst(fall.x*S+S/2,TOP+fall.r*S+S-6,'#cfd6e0',6,1.5);snd(150,.07,'square',.05);buzz(10);focus=[t.id];fall=null}
function merged(t,r,cc,n){
 t.v*=2**n;t.pop=1;combo++;const pts=mode==='inf'?Math.round(Math.log2(t.v))*5*combo*n:t.v*combo;g.score+=pts;
 const px=cc*S+S/2,py=TOP+r*S+S/2;
 fx.burst(px,py,colOf(t.v),10+n*6,3);fx.text(px,py-18,'+'+nf(pts),'#ffe066',combo>1?20:16);
 if(combo>1)fx.text(150,TOP+40,'COMBO x'+combo,'#ff8fab',26);
 snd(260+Math.log2(t.v)*55,.12,'triangle',.07);buzz(combo>1?30:15);if(t.v>=512||combo>2)shake(t.v>=2048);
 if(mode==='inf')while(t.v>=nextMile){purgeQ.push(nextMile);nextMile*=2}
 updSide();hud()}
function tryMerge(r,cc){
 const t=grid[r][cc];
 const nb=[[r+1,cc],[r,cc-1],[r,cc+1],[r-1,cc]].filter(([a,b])=>a>=0&&a<RO&&b>=0&&b<CO&&grid[a][b]&&grid[a][b].v===t.v);
 if(!nb.length)return false;
 nb.forEach(([a,b])=>{ghosts.push({v:t.v,x:b,y:a,tx:cc,ty:r,l:1});grid[a][b]=null});
 merged(t,r,cc,nb.length);
 focus=[t.id,...gravity()];return true}
function gravity(){const m=[];for(let cc=0;cc<CO;cc++){let w=RO-1;for(let r=RO-1;r>=0;r--){const t=grid[r][cc];if(t){if(r!==w){grid[w][cc]=t;grid[r][cc]=null;m.push(t.id)}w--}}}return m}
function purge(m){
 const thr=m/256,gone=[];for(let v=minV;v<=thr;v*=2)gone.push(v);
 for(let r=0;r<RO;r++)for(let cc=0;cc<CO;cc++){const t=grid[r][cc];if(t&&t.v<=thr){ghosts.push({v:t.v,x:cc,y:r,tx:cc,ty:r,l:1});fx.burst(cc*S+S/2,TOP+r*S+S/2,colOf(t.v),8,2.5);grid[r][cc]=null}}
 minV=Math.max(minV,thr*2);if(curV<minV)curV=minV;if(nextV<minV)nextV=pickV();updNext();
 fx.text(150,TOP+150,_T_('PALIER ')+fmt(m)+' !','#ffe066',30);
 if(gone.length)fx.text(150,TOP+190,_T_('Adieu les ')+gone.map(fmt).join(' et '),'#cfd6e0',16);
 chord([523,659,784,1047],70);shake();buzz(60);
 focus=gravity()}
function step(){
 for(const id of focus){const p=pos(id);if(p&&tryMerge(p[0],p[1]))return}
 for(let r=RO-1;r>=0;r--)for(let cc=0;cc<CO;cc++)if(grid[r][cc]&&tryMerge(r,cc))return;
 if(purgeQ.length){purge(purgeQ.shift());return}
 busy=false;focus=[];
 if(mode==='goal'&&maxTile()>=goal){state='win';hud();window.__adRound&&window.__adRound();chord([523,659,784,1047,1319],90,.16);shake();buzz(100);
  SV.del('g2048goal');show('g2048',_T_('Objectif ')+goal+_T_(' atteint !'),_T_('Score : ')+g.score+'<span class="mb">'+btn('next',_T_('Niveau suivant'))+btn('menu',_T_('Menu'))+'</span>');return}
 if(grid[0].every(t=>t&&t.v!==curV)){state='over';hud();window.__adRound&&window.__adRound();snd(200,.5,'sawtooth',.06,-150);shake(true);buzz(150);
  if(!undos)SV.del('g2048'+mode);show('g2048',_T_('Plus de place ! ')+g.score+_T_(' pts'),(undos&&snap?_T_('B pour annuler le dernier coup (')+undos+_T_(undos>1?' restants':' restant')+')':_T_('Plus d’annulation possible'))+'<span class="mb">'+btn(mode,_T_('Rejouer'))+btn('menu',_T_('Menu'))+'</span>')}
 else save2048()}
function undo(){if(!snap||busy||state==='menu'||state==='win')return;if(undos<=0){fx.text(150,TOP+150,_T_('Plus d’annulation !'),'#ff8fab',22);snd(110,.15,'sawtooth',.05);return}undos--;updUndo();grid=snap.g.map((row,r)=>row.map(v=>v?T(v,r):null));g.score=g._ls=snap.s;curV=snap.c;nextV=snap.n;minV=snap.minV;nextMile=snap.nextMile;nt=snap.nt;snap=null;state='play';hide('g2048');updNext();updSide();hud();snd(400,.1,'triangle',.05,-200);save2048()}
msgEl.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b&&cur==='g2048')g.start(b.dataset.mode)});
}

/* ---------- BLOCS ---------- */
{
const c=$('blocC'),x=c.getContext('2d'),nx=$('nextC').getContext('2d'),fx=FX(),W=10,H=20,S=20;
const P={I:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1],[0,0,0]],S:[[0,1,1],[1,1,0],[0,0,0]],Z:[[1,1,0],[0,1,1],[0,0,0]],J:[[1,0,0],[1,1,1],[0,0,0]],L:[[0,0,1],[1,1,1],[0,0,0]]};
const C={I:'#4dd6e8',O:'#ffd84d',T:'#b57cf2',S:'#6be08a',Z:'#ff6b6b',J:'#5b8cff',L:'#ffa24d'};
let bd,p,nxt,bag,run,over,acc,lines,lvl,flashes=[],np=0; // np : numéro de la pièce (partie du jour)
const g=G.blocs={score:0,ctrl:'pad',bar:[],labels:[_T_('tourner'),_T_('lâcher')],
 leave(){if(run&&!over){run=false;show('blocs',_T_('Pause'),_T_('Appuie sur A ou touche l’écran pour reprendre'))}},bg(){g.leave()},
 help:_T_('Croix : déplacer, ▼ descendre plus vite. A ou toucher l’écran : tourner. B ou glisser vers le bas : lâcher la pièce. Complète des lignes pour les effacer ; ça accélère doucement toutes les 10 lignes.'),
 reset(){bd=Array.from({length:H},()=>Array(W).fill(0));bag=[];np=0;nxt=pick();g.score=0;lines=0;lvl=1;run=false;over=false;acc=0;flashes=[];const sv=SV.get('blocs');if(sv&&sv.bd){bd=sv.bd;g.score=sv.s;lines=sv.l;lvl=sv.lv;if(g.hz){np=sv.np|0;nxt=pick()}}spawn();upd();show('blocs',sv?_T_('Partie sauvegardée'):_T_('Blocs'),sv?_T_('Score ')+g.score+_T_(' · appuie sur A pour continuer'):_T_('Appuie sur A ou touche l’écran'));hud()},
 input(k){
  if(over||!run){if(k==='a'||k==='tap'){if(over)g.reset();run=true;hide('blocs');snd(520,.08,'square',.05,200)}return}
  if(k==='left'){if(shift(-1,0))snd(220,.03,'square',.02)}
  else if(k==='right'){if(shift(1,0))snd(220,.03,'square',.02)}
  else if(k==='down'){if(shift(0,1)){g.score+=1;hud()}else lock();acc=0}
  else if(k==='up'||k==='a'||k==='tap')rot();
  else if(k==='b')hard()},
 tick(dt){for(let i=flashes.length-1;i>=0;i--){flashes[i].l-=dt*.004;if(flashes[i].l<=0)flashes.splice(i,1)}
  if(!run||over)return;acc+=dt;const sp=Math.max(150,1150-(lvl-1)*70);while(acc>=sp&&!over){acc-=sp;if(!shift(0,1))lock()}},
 draw(dt){
  if(NOEL)fondNuit(x,200,400);else ART.slate(x,0,0,200,400,{tint:'#121a2c'});x.fillStyle='rgba(150,180,240,.06)';
  for(let i=1;i<W;i++)x.fillRect(i*S,0,1,400);for(let j=1;j<H;j++)x.fillRect(0,j*S,200,1);
  bd.forEach((r,y)=>r.forEach((v,X)=>{if(v)cell(x,X*S,y*S,S,over?'#4b5563':C[v])}));
  if(!over){let gy=p.y;while(!hit(p.m,p.x,gy+1))gy++;
   x.strokeStyle=C[p.t];x.fillStyle=C[p.t];x.lineWidth=2;
   each(p.m,(r,cc)=>{if(gy+r>=0){x.globalAlpha=.13;x.fillRect((p.x+cc)*S+2,(gy+r)*S+2,S-4,S-4);x.globalAlpha=.5;x.strokeRect((p.x+cc)*S+2,(gy+r)*S+2,S-4,S-4)}});x.globalAlpha=1;
   each(p.m,(r,cc)=>{if(p.y+r>=0)cell(x,(p.x+cc)*S,(p.y+r)*S,S,C[p.t])})}
  for(const f of flashes){x.globalAlpha=f.l*.85;x.fillStyle='#fff';x.fillRect(0,f.y*S,200,S)}x.globalAlpha=1;
  fx.draw(x,dt);drawNext()}};
function each(m,fn){m.forEach((row,r)=>row.forEach((v,cc)=>{if(v)fn(r,cc)}))}
function cell(ctx,a,b,s,col){if(col[0]==='#'&&col.length===7){ART.gem(ctx,a,b,s,col,{r:.14});return}const i=a+1,j=b+1,w=s-2,e=Math.max(2,s*.2);ctx.fillStyle=col;ctx.fillRect(i,j,w,w);
 ctx.fillStyle='rgba(255,255,255,.42)';ctx.beginPath();ctx.moveTo(i,j);ctx.lineTo(i+w,j);ctx.lineTo(i+w-e,j+e);ctx.lineTo(i+e,j+e);ctx.lineTo(i+e,j+w-e);ctx.lineTo(i,j+w);ctx.fill();
 ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.moveTo(i+w,j);ctx.lineTo(i+w,j+w);ctx.lineTo(i,j+w);ctx.lineTo(i+e,j+w-e);ctx.lineTo(i+w-e,j+w-e);ctx.lineTo(i+w-e,j+e);ctx.fill();
 const g=ctx.createLinearGradient(0,j+e,0,j+w-e);g.addColorStop(0,'rgba(255,255,255,.25)');g.addColorStop(.55,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(i+e,j+e,w-2*e,w-2*e)}
function pick(){if(g.hz)return g.hz.sac(np++);if(!bag.length)bag='IOTSZJL'.split('').sort(()=>Math.random()-.5);return bag.pop()}
function hit(m,px,py){for(let r=0;r<m.length;r++)for(let cc=0;cc<m.length;cc++){if(!m[r][cc])continue;const X=px+cc,Y=py+r;if(X<0||X>=W||Y>=H)return true;if(Y>=0&&bd[Y][X])return true}return false}
function spawn(){const t=nxt;nxt=pick();const m=P[t].map(r=>r.slice());p={t,m,x:(W-m.length)/2|0,y:t==='I'?-1:0};if(hit(p.m,p.x,p.y))end();drawNext()}
function end(){over=true;SV.del('blocs');hud();window.__adRound&&window.__adRound();snd(200,.5,'sawtooth',.06,-150);shake(true);buzz(150);show('blocs',_T_('Perdu ! ')+g.score+_T_(' pts'),_T_('Touche l’écran pour rejouer'))}
function shift(dx,dy){if(!hit(p.m,p.x+dx,p.y+dy)){p.x+=dx;p.y+=dy;return true}return false}
function rot(){const m=p.m[0].map((_,i)=>p.m.map(r=>r[i]).reverse());for(const k of[0,-1,1,-2,2])if(!hit(m,p.x+k,p.y)){p.m=m;p.x+=k;snd(440,.04,'triangle',.04);return}}
function hard(){let n=0;while(shift(0,1))n++;g.score+=n*2;if(n>2){shake();buzz(20)}lock()}
function lock(){
 let top=false;each(p.m,(r,cc)=>{const Y=p.y+r;if(Y<0)top=true;else bd[Y][p.x+cc]=p.t});
 if(top){end();return}
 snd(120,.06,'square',.05);
 const full=[];bd.forEach((r,y)=>{if(r.every(Boolean))full.push(y)});
 if(full.length){
  full.forEach(y=>{flashes.push({y,l:1});for(let X=0;X<W;X++)fx.burst(X*S+10,y*S+10,C[bd[y][X]],3,2.5)});
  bd=bd.filter(r=>r.some(v=>!v));while(bd.length<H)bd.unshift(Array(W).fill(0));
  const n=full.length,pts=[0,100,300,500,800][n]*lvl;g.score+=pts;lines+=n;
  fx.text(100,full[0]*S,'+'+pts,'#ffe066',n>3?26:18);
  const nl=1+(lines/10|0);if(nl>lvl){lvl=nl;fx.text(100,200,_T_('NIVEAU ')+lvl,'#4dd6e8',24);chord([523,659,784,1047],80)}
  else chord(n>3?[523,659,784,1047,1319]:[523,659,784].slice(0,n+1));
  if(n>3)shake(true);buzz(n>3?80:25);upd()}
 hud();SV.set('blocs',Object.assign({bd,s:g.score,l:lines,lv:lvl},g.hz?{np:np-1}:{}));spawn()}
function upd(){$('lv').textContent=lvl;$('ln').textContent=lines}
function drawNext(){nx.fillStyle='#0b0e12';nx.fillRect(0,0,64,64);const m=P[nxt],s=14,o=(64-m.length*s)/2;each(m,(r,cc)=>cell(nx,o+cc*s,o+r*s,s,C[nxt]))}
}

/* ---------- FLÈCHES ---------- */
{
const c=$('arrC'),x=c.getContext('2d'),fx=FX(),CW=360,CH=560,TOPM=44,TONS=['#a5b4fc','#5eead4','#fda4af','#fcd34d','#86efac','#7dd3fc','#d8b4fe'];
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
let lvl=st.get('arrlvl')||1,W,H,S,ox,oy,arrows,occ,hearts,anim,state,plan,hitT=0,tapId=-1;
// Plus dur : on génère plusieurs grilles et on garde celle qui demande le plus d'étapes (peu de flèches libres au départ)
function gen(){const tries=lvl<3?1:Math.min(10,3+(lvl>>2));let best=null;
 for(let k=0;k<tries;k++){gen1(lvl*7919+13+k*7907);const d=depth();const sc=d.rounds*10-d.free*3+arrows.length*.2;if(!best||sc>best.sc)best={sc,arrows,occ}}
 arrows=best.arrows;occ=best.occ;const n=TONS.map(()=>0);plan=null;
 arrows.forEach((a,i)=>{const pris=new Set();a.cells.forEach(([p,q])=>DIRS.forEach(([u,v])=>{const o=(occ[q+v]||[])[p+u];if(o>=0&&o!==i&&arrows[o].t!==undefined)pris.add(arrows[o].t)}));
  let t=0,m=1e9;TONS.forEach((_,k)=>{const c=n[k]+(pris.has(k)?1e6:0);if(c<m){m=c;t=k}});a.t=t;n[t]++})}
function depth(){const gone=new Uint8Array(arrows.length);let left=arrows.length,rounds=0,free0=-1;
 const isFree=i=>{const a=arrows[i],dx=DIRS[a.dir][0],dy=DIRS[a.dir][1],h=a.cells[a.cells.length-1];let px=h[0]+dx,py=h[1]+dy;while(px>=0&&py>=0&&px<W&&py<H){const o=occ[py][px];if(o>=0&&o!==i&&!gone[o])return false;px+=dx;py+=dy}return true};
 while(left){const fr=[];for(let i=0;i<arrows.length;i++)if(!gone[i]&&isFree(i))fr.push(i);if(!fr.length)break;if(free0<0)free0=fr.length;fr.forEach(i=>gone[i]=1);left-=fr.length;rounds++}
 return{rounds,free:free0}}
function gen1(seed){
 const rnd=rng(seed);
 W=Math.min(12,7+Math.floor(lvl/2));H=Math.min(17,9+Math.floor(lvl/2));
 S=Math.floor(Math.min((CW-16)/W,(CH-TOPM-12)/H));ox=Math.round((CW-W*S)/2);oy=Math.round(TOPM+(CH-TOPM-H*S)/2);
 occ=Array.from({length:H},()=>Array(W).fill(-1));arrows=[];
 const maxL=Math.min(22,6+lvl);
 const free=(id,gone)=>{const a=arrows[id],dx=DIRS[a.dir][0],dy=DIRS[a.dir][1],h=a.cells[a.cells.length-1];let px=h[0]+dx,py=h[1]+dy;
  while(px>=0&&py>=0&&px<W&&py<H){const o=occ[py][px];if(o>=0&&o!==id&&!gone[o])return false;px+=dx;py+=dy}return true};
 const solv=()=>{const gone=new Uint8Array(arrows.length);let left=arrows.length,prog=true;
  while(prog&&left){prog=false;for(let i=0;i<arrows.length;i++)if(!gone[i]&&free(i,gone)){gone[i]=1;left--;prog=true}}return !left};
 const tryAt=(hx,hy,di,L)=>{
  if(occ[hy][hx]>=0)return false;
  const dx=DIRS[di][0],dy=DIRS[di][1],ray=new Set();let rx=hx+dx,ry=hy+dy;
  while(rx>=0&&ry>=0&&rx<W&&ry<H){ray.add(rx+','+ry);rx+=dx;ry+=dy}
  const cells=[[hx,hy]],used=new Set([hx+','+hy]);let ld=(di+2)%4;
  for(let i=1;i<L;i++){const [px,py]=cells[cells.length-1];
   const opts=[0,1,2,3].filter(d=>{const a=px+DIRS[d][0],b=py+DIRS[d][1];return a>=0&&b>=0&&a<W&&b<H&&occ[b][a]<0&&!used.has(a+','+b)&&!ray.has(a+','+b)});
   if(!opts.length)break;
   const d=opts.includes(ld)&&rnd()<.55?ld:opts[rnd()*opts.length|0];ld=d;
   const n=[px+DIRS[d][0],py+DIRS[d][1]];cells.push(n);used.add(n[0]+','+n[1])}
  if(cells.length<2)return false;
  cells.reverse();const id=arrows.length;arrows.push({cells,dir:di,gone:false});cells.forEach(([a,b])=>occ[b][a]=id);
  if(solv())return true;
  arrows.pop();cells.forEach(([a,b])=>occ[b][a]=-1);return false};
 for(let t=0;t<W*H*3;t++)tryAt(rnd()*W|0,rnd()*H|0,rnd()*4|0,3+Math.floor(rnd()*(maxL-2)));
 for(let pass=0;pass<2;pass++)for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++)if(occ[yy][xx]<0){const ds=[0,1,2,3].sort(()=>rnd()-.5);for(const d of ds)if(tryAt(xx,yy,d,2+Math.floor(rnd()*6)))break}
}
const g=G.arrows={score:0,key:'arrows',app:true,title:_T_('Flèches'),labels:['',''],ctrl:'bar',bar:[['map',_T_('🗺 Niveaux')],['new',_T_('Recommencer')]],cv:c,
 hudText:()=>_T_('Niveau ')+lvl,
 help:_T_('Touche une flèche : elle file tout droit dans le sens de sa pointe. Si une autre flèche est sur son chemin, elle rebondit et tu perds un cœur. Vide toute la grille pour passer au niveau suivant.'),
 reset(){gen();hearts=lvl<8?3:lvl<20?2:1;anim=null;state='play';g.score=lvl;hide('arrows');hud()},
 input(k){if(k==='new'){g.reset();snd(440,.06)}else if(k==='map')levelMap(_T_('Flèches · niveaux'),lvl,st.get('arrlvl')||1,n=>{lvl=n;g.reset()})},
 pd(p){if(state!=='play'||anim)return;const cx=Math.floor((p.x-ox)/S),cy=Math.floor((p.y-oy)/S);if(cx<0||cy<0||cx>=W||cy>=H)return;const id=occ[cy][cx];if(id>=0)launch(id)},
 onBtn(m){if(m==='next'){lvl++;if(lvl>(st.get('arrlvl')||1))st.set('arrlvl',lvl);g.reset();snd(520,.08)}else if(m==='retry')g.reset()},
 tick(dt){if(hitT>0)hitT-=dt;if(!anim)return;const sp=dt*.034;
  if(anim.block<0){anim.o+=sp*(1+anim.o*.06);if(anim.o>=anim.path.length-anim.L){const a=arrows[anim.id];a.gone=true;a.cells.forEach(([p,q])=>occ[q][p]=-1);
    const e=cpt(anim.exit);fx.burst(e[0],e[1],TONS[a.t],14,2.6);anim=null;
    if(arrows.every(a=>a.gone)){state='win';hud();window.__adRound&&window.__adRound();chord([523,659,784,1047],80,.15);buzz(80);show('arrows',_T_('Niveau ')+lvl+_T_(' réussi !'),(hearts===(lvl<8?3:lvl<20?2:1)?_T_('Sans faute !'):_T_('Il te restait ')+hearts+_T_(hearts>1?' cœurs':' cœur'))+'<span class="mb">'+btn('next',_T_('Niveau suivant'))+'</span>')}}}
  else if(anim.phase==='go'){anim.o+=sp;if(anim.o>=anim.block+.3){anim.o=anim.block+.3;anim.phase='back';bump()}}
  else{anim.o-=sp*.7;if(anim.o<=0)anim=null}},
 draw(dt){
  x.clearRect(0,0,CW,CH);
  {const mx=lvl<8?3:lvl<20?2:1;for(let i=0;i<mx;i++)heart(CW/2-(mx-1)*17+i*34,18,12,i<hearts)}
  const done=arrows.filter(a=>a.gone).length/arrows.length,pw=Math.max(8,(CW-32)*done);
  x.fillStyle='rgba(6,8,16,.6)';rr(x,16,35,CW-32,8,4);{const g=x.createLinearGradient(0,35,0,43);g.addColorStop(0,'#c7d2fe');g.addColorStop(1,'#6366f1');x.fillStyle=g;rr(x,16,35,pw,8,4);x.fillStyle='rgba(255,255,255,.5)';rr(x,19,36.4,pw-6,1.6,1)}
  const k=c.width/CW,cle=k+'|'+(anim?anim.id:-1)+'|'+done+neigePrete();if(!plan||plan.cle!==cle){plan=plan||document.createElement('canvas');plan.width=c.width;plan.height=c.height;plan.cle=cle;const y=plan.getContext('2d');y.scale(k,k);plateau(y)}
  x.drawImage(plan,0,0,CW,CH);
  if(anim){const a=arrows[anim.id];drawArrow(x,anim.path,anim.o,anim.L,hitT>0?'#ff6b6b':'#ffffff',a.dir)}
  fx.draw(x,dt)}};
function plateau(x){const X=ox-8,Y=oy-8,w=W*S+16,h=H*S+16,r=14;
 x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=14;x.shadowOffsetY=5;x.fillStyle='#1d120b';x.beginPath();x.roundRect(X,Y,w,h,r);x.fill();x.restore();
 x.save();x.beginPath();x.roundRect(X,Y,w,h,r);x.clip();ART.wood(x,X,Y,w,h,{dark:true,plank:Math.max(18,S*2)});
 const v=x.createRadialGradient(X+w/2,Y+h*.4,w*.2,X+w/2,Y+h/2,h*.72);v.addColorStop(0,'rgba(255,214,160,.10)');v.addColorStop(1,'rgba(0,0,0,.34)');x.fillStyle=v;x.fillRect(X,Y,w,h);
 x.lineWidth=5;x.strokeStyle='rgba(0,0,0,.35)';x.beginPath();x.roundRect(X+1,Y+1,w-2,h-2,r);x.stroke();x.restore();
 {const g=x.createLinearGradient(X,Y,X+w*.4,Y+h);g.addColorStop(0,'rgba(255,226,186,.6)');g.addColorStop(.5,'rgba(255,220,180,.16)');g.addColorStop(1,'rgba(0,0,0,.5)');x.strokeStyle=g;x.lineWidth=2;x.beginPath();x.roundRect(X+1,Y+1,w-2,h-2,r-1);x.stroke()}
 for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++)if(occ[yy][xx]<0){const hx=ox+xx*S+S/2,hy=oy+yy*S+S/2,hr=Math.max(1.5,S*.07);x.fillStyle='rgba(0,0,0,.55)';x.beginPath();x.arc(hx,hy,hr,0,7);x.fill();x.fillStyle='rgba(255,220,180,.18)';x.beginPath();x.arc(hx+hr*.3,hy+hr*.4,hr*.7,0,3.14);x.fill()}
 arrows.forEach((a,i)=>{if(!a.gone&&!(anim&&anim.id===i))drawArrow(x,a.cells,0,a.cells.length,TONS[a.t],a.dir)});rebord(x,X,Y,w)}
function launch(id){const a=arrows[id],dx=DIRS[a.dir][0],dy=DIRS[a.dir][1],h=a.cells[a.cells.length-1],L=a.cells.length;
 const path=a.cells.slice();let px=h[0]+dx,py=h[1]+dy,block=-1,n=0,exit=h;
 while(px>=-L-1&&py>=-L-1&&px<=W+L&&py<=H+L){const inb=px>=0&&py>=0&&px<W&&py<H;if(inb){exit=[px,py];if(block<0&&occ[py][px]>=0&&occ[py][px]!==id)block=n}path.push([px,py]);px+=dx;py+=dy;n++}
 anim={id,path,L,o:0,block,phase:'go',exit};snd(block<0?520:420,.07,'triangle',.04,block<0?400:0)}
function bump(){hearts--;hitT=350;shake();buzz(60);snd(140,.2,'sawtooth',.06,-60);
 if(hearts<=0){state='over';hud();shake(true);show('arrows',_T_('Plus de cœurs !'),_T_('Le niveau ')+lvl+_T_(' recommence<span class="mb">')+btn('retry',_T_('Réessayer'))+'</span>')}}
function cpt(cl){return[ox+cl[0]*S+S/2,oy+cl[1]*S+S/2]}
function ptAt(path,t){const i=Math.floor(t),f=t-i,a=cpt(path[Math.min(i,path.length-1)]),b=cpt(path[Math.min(i+1,path.length-1)]);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}
// flèche : tube verni (ombre, contour, corps, lumière) avec une pointe arrondie et une boule au départ ; x : où dessiner
function drawArrow(x,path,o,L,col,dir){const e=o+L-1,pts=[ptAt(path,o)];for(let i=Math.floor(o)+1;i<e;i++)pts.push(cpt(path[i]));pts.push(ptAt(path,e));
 const lw=Math.max(3.4,S*.17),hd=pts[pts.length-1],dx=DIRS[dir][0],dy=DIRS[dir][1],rd=lw*.55,tip=S*.44-rd,back=S*.04,wd=S*.29-rd*.4;
 const line=()=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]))},head=()=>{x.beginPath();x.moveTo(hd[0]+dx*tip,hd[1]+dy*tip);x.lineTo(hd[0]-dx*back-dy*wd,hd[1]-dy*back+dx*wd);x.lineTo(hd[0]-dx*back+dy*wd,hd[1]-dy*back-dx*wd);x.closePath()};
 const tube=(c,k,u,v,plus)=>{x.save();x.translate(u,v);x.strokeStyle=x.fillStyle=c;x.lineWidth=lw*k;line();x.stroke();x.beginPath();x.arc(pts[0][0],pts[0][1],lw*.72*k+plus,0,7);x.fill();x.restore()};
 const bout=(c,k,u,v,plus)=>{x.save();x.translate(u,v);x.strokeStyle=x.fillStyle=c;x.lineWidth=rd*2*k+plus;head();x.fill();x.stroke();x.restore()};
 x.lineCap='round';x.lineJoin='round';const nuit=ART.hex(col,-.62),corps=ART.hex(col,-.2);
 tube('rgba(0,0,0,.36)',1.12,S*.05,S*.1,lw*.1);bout('rgba(0,0,0,.36)',1.12,S*.05,S*.1,lw*.2);tube(nuit,1.34,0,0,lw*.17);bout(nuit,1.34,0,0,lw*.34);
 tube(corps,1,0,0,0);tube(col,.7,-lw*.1,-lw*.13,-lw*.05);
 if(NOEL){x.save();x.lineCap='butt';x.setLineDash([lw*.62,lw*1.05]);x.strokeStyle=col==='#ffffff'?'#ff5a6e':'rgba(255,255,255,.9)';x.lineWidth=lw*.97;line();x.stroke();x.restore()} // rayures de sucre d'orge
 x.save();x.translate(-lw*.2,-lw*.24);x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=lw*.15;line();x.stroke();x.restore();
 bout(corps,1,0,0,0);bout(col,.7,-lw*.1,-lw*.13,-lw*.1);
 x.save();x.translate(-lw*.2,-lw*.24);x.strokeStyle='rgba(255,255,255,.75)';
 const g=(a,b)=>{x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()},P=[[hd[0]+dx*tip,hd[1]+dy*tip],[hd[0]-dx*back-dy*wd,hd[1]-dy*back+dx*wd],[hd[0]-dx*back+dy*wd,hd[1]-dy*back-dx*wd]];x.lineWidth=lw*.18; // arêtes de la pointe tournées vers la lumière (en haut à gauche)
 for(const [a,b] of [[0,1],[1,2],[2,0]]){const mx=(P[a][0]+P[b][0])/2-(P[0][0]+P[1][0]+P[2][0])/3,my=(P[a][1]+P[b][1])/2-(P[0][1]+P[1][1]+P[2][1])/3;if(mx+my<-.5)g([P[a][0]*.9+P[b][0]*.1,P[a][1]*.9+P[b][1]*.1],[P[b][0]*.9+P[a][0]*.1,P[b][1]*.9+P[a][1]*.1])}x.restore()}
function heart(cx,cy,s,on){const p=()=>{x.beginPath();x.moveTo(cx,cy+s*.75);x.bezierCurveTo(cx-s*1.3,cy-s*.1,cx-s*.6,cy-s*1.05,cx,cy-s*.4);x.bezierCurveTo(cx+s*.6,cy-s*1.05,cx+s*1.3,cy-s*.1,cx,cy+s*.75)};
 if(!on){p();x.fillStyle='rgba(10,12,22,.55)';x.fill();x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=1;x.stroke();return}
 x.save();x.translate(0,1.6);p();x.fillStyle='rgba(0,0,0,.4)';x.fill();x.restore();const g=x.createRadialGradient(cx-s*.35,cy-s*.4,s*.1,cx,cy,s*1.15);g.addColorStop(0,'#ff9aa8');g.addColorStop(.45,'#f43f5e');g.addColorStop(1,'#9f1239');p();x.fillStyle=g;x.fill();
 x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(cx-s*.42,cy-s*.36,s*.17,s*.1,-.7,0,7);x.fill()}
}

/* ---------- FIOLES ---------- */
{
const c=$('potC'),x=c.getContext('2d'),fx=FX(),CW=360,CH=520,CAP=4;
const COLS=['#ef4444','#3b82f6','#22c55e','#facc15','#a855f7','#f97316','#ec4899','#14b8a6','#84cc16','#e7e5e4','#6366f1','#7c2d12'];
let lvl=st.get('potlvl')||1,b,hid,sel,hist,undos,extra,state,pour,pos,segH,bw,shk=[-1,0],tq=[];
function solvable(start){const seen=new Set();let nodes=0;
 const key=s=>s.map(t=>t.map(v=>String.fromCharCode(97+v)).join('')).sort().join('|');
 const done=s=>s.every(t=>!t.length||(t.length===CAP&&t.every(v=>v===t[0])));
 function dfs(s){if(done(s))return true;if(++nodes>30000)return false;const k=key(s);if(seen.has(k))return false;seen.add(k);
  for(let i=0;i<s.length;i++){const a=s[i];if(!a.length)continue;const top=a[a.length-1];let run=1;while(run<a.length&&a[a.length-1-run]===top)run++;
   if(run===CAP)continue;
   for(let j=0;j<s.length;j++){if(i===j)continue;const t=s[j];if(t.length===CAP||(t.length&&t[t.length-1]!==top)||(!t.length&&run===a.length))continue;
    const amt=Math.min(run,CAP-t.length),ns=s.map(q=>q.slice());for(let q=0;q<amt;q++)ns[j].push(ns[i].pop());if(dfs(ns))return true}}
  return false}
 return dfs(start)}
function genLevel(){const r=rng(lvl*104729+7),n=Math.min(12,3+Math.floor((lvl-1)/2));
 for(let at=0;at<40;at++){const seg=[];for(let i=0;i<n;i++)for(let k=0;k<CAP;k++)seg.push(i);
  for(let i=seg.length-1;i>0;i--){const j=r()*(i+1)|0;[seg[i],seg[j]]=[seg[j],seg[i]]}
  b=[];for(let i=0;i<n;i++)b.push(seg.slice(i*CAP,i*CAP+CAP));b.push([],[]);
  if(b.some(t=>t.length&&t.every(v=>v===t[0])))continue;if(solvable(b))break}
 const hideOn=lvl>=5;hid=b.map(t=>t.map((v,i)=>hideOn&&i<t.length-1));
 sel=-1;hist=[];undos=0;extra=false;pour=null;tq=[];state='play';layout()}
function layout(){const m=b.length,rows=m>7?2:1,per=Math.ceil(m/rows);
 bw=Math.min(42,(CW-16)/per-10);segH=Math.min(rows>1?40:56,bw*1.1);const h=CAP*segH+22;
 const tot=rows*h+(rows-1)*56,y0=(CH-tot)/2+10;pos=[];
 for(let i=0;i<m;i++){const r=Math.floor(i/per),inRow=Math.min(per,m-r*per),k=i-r*per,gap=(CW-inRow*bw)/(inRow+1);pos.push({x:gap+k*(gap+bw),y:y0+r*(h+56),w:bw,h})}}
const complete=i=>b[i].length===CAP&&b[i].every(v=>v===b[i][0])&&!hid[i].some(Boolean);
const g=G.potions={score:0,key:'potions',app:true,title:_T_('Fioles'),hudText:()=>_T_('Niveau ')+lvl,labels:['',''],ctrl:'bar',bar:[['map','🗺'],['undo',_T_('↶ Annuler')],['add',_T_('+ Fiole')],['new',_T_('↺ Rejouer')]],cv:c,
 help:_T_('Touche une fiole, puis une autre pour verser. On ne peut verser que sur la même couleur ou dans une fiole vide. Remplis chaque fiole d’une seule couleur. À partir du niveau 5, les couleurs du fond sont cachées (?). « + Fiole » ajoute une fiole vide une fois par niveau.'),
 reset(){genLevel();g.score=lvl;hide('potions');hud()},
 input(k){tq=[];if(k==='map'){if(!pour)levelMap('Fioles · niveaux',lvl,st.get('potlvl')||1,n=>{lvl=n;g.reset()});return}if(state!=='play'||pour)return;
  if(k==='new'){genLevel();hide('potions');snd(440,.06)}
  else if(k==='undo'){if(hist.length){const h=hist.pop();b=h.b;hid=h.h;if(b.length!==pos.length)layout();undos++;sel=-1;snd(400,.08,'triangle',.05,-150)}}
  else if(k==='add'){if(!extra){extra=true;b.push([]);hid.push([]);layout();snd(660,.1,'triangle',.05,300)}else{snd(140,.1,'sawtooth',.04);buzz(30)}}},
 pd(p){if(state!=='play')return;let i=-1;pos.forEach((q,k)=>{if(p.x>=q.x-6&&p.x<=q.x+q.w+6&&p.y>=q.y-24&&p.y<=q.y+q.h+8)i=k});
  // pendant qu'une fiole coule, on garde les touches en mémoire et on les joue dans l'ordre
  if(pour){if(i>=0&&tq.length<10){tq.push(i);snd(560,.03,'triangle',.03)}return}
  tap(i)},
 onBtn(m){if(m==='next'){lvl++;if(lvl>(st.get('potlvl')||1))st.set('potlvl',lvl);g.reset();snd(520,.08)}},
 tick(dt){if(shk[1]>0)shk[1]-=dt;if(!pour)return;pour.t=Math.min(1,pour.t+dt/pour.dur);
  if(Math.random()<.5){const q=pos[pour.to];fx.burst(q.x+q.w/2,q.y+14,COLS[pour.col],1,1)}
  if(pour.t>=1){const {from,to,amt}=pour;for(let q=0;q<amt;q++){b[to].push(b[from].pop());hid[from].pop();hid[to].push(false)}
   if(hid[from].length)hid[from][hid[from].length-1]=false;pour=null;
   if(complete(to)){const q=pos[to];fx.burst(q.x+q.w/2,q.y+q.h/2,COLS[b[to][0]],22,3);chord([659,784,1047],60,.1);buzz(25)}
   if(b.every((t,i)=>!t.length||complete(i))){tq=[];state='win';hud();window.__adRound&&window.__adRound();const stars=undos===0&&!extra?3:undos<=3?2:1;chord([523,659,784,1047,1319],80,.15);buzz(80);
    show('potions',_T_('Niveau ')+lvl+_T_(' réussi !'),'<span style="color:#ffe066;font-size:30px;letter-spacing:4px">'+'★'.repeat(stars)+'<span style="opacity:.3">'+'★'.repeat(3-stars)+'</span></span><span class="mb">'+btn('next',_T_('Niveau suivant'))+'</span>')}
   while(tq.length&&!pour&&state==='play')tap(tq.shift())}},
 draw(dt){
  x.clearRect(0,0,CW,CH);const im=FIO.pret(c.width/CW); // images de l'atlas ; le dessin d'avant sert seulement si elles manquent
  {const rows=[...new Set(pos.map(q=>Math.round(q.y+q.h)))];for(const ry of rows){if(im){FIO.etagere(x,ry,CW);continue}x.fillStyle='rgba(0,0,0,.35)';x.fillRect(10,ry+6,CW-20,6);ART.wood(x,6,ry-2,CW-12,10,{plank:10});x.fillStyle='rgba(255,230,190,.25)';x.fillRect(6,ry-2,CW-12,1)}}
  b.forEach((t,i)=>drawBottle(i));
  tq.forEach((i,k)=>{const q=pos[i];if(!q)return;x.fillStyle='rgba(255,224,102,.9)';x.beginPath();x.arc(q.x+q.w/2,q.y-30-k*2,4,0,7);x.fill()});
  if(pour&&im){const a=pos[pour.from],q=pos[pour.to];FIO.filet(x,a.x+a.w/2,a.y-20,q.x+q.w/2,q.y+6,COLS[pour.col])}
  else if(pour){const a=pos[pour.from],q=pos[pour.to];x.strokeStyle=COLS[pour.col];x.lineWidth=5;x.lineCap='round';x.beginPath();
   const sx=a.x+a.w/2,sy=a.y-20,ex=q.x+q.w/2,ey=q.y+10;x.moveTo(sx,sy);x.quadraticCurveTo((sx+ex)/2,Math.min(sy,ey)-40,ex,ey);x.stroke()}
  fx.draw(x,dt)}};
function tap(i){
  if(i<0){sel=-1;return}
  if(sel<0){if(b[i].length&&!complete(i)){sel=i;snd(520,.04,'triangle',.04)}return}
  if(i===sel){sel=-1;return}
  const A=b[sel],B=b[i],top=A[A.length-1];
  if(B.length===CAP||(B.length&&B[B.length-1]!==top)){shk=[i,300];snd(140,.1,'sawtooth',.04);buzz(30);sel=b[i].length&&!complete(i)?i:-1;return}
  let run=1;while(run<A.length&&A[A.length-1-run]===top)run++;
  hist.push({b:b.map(t=>t.slice()),h:hid.map(t=>t.slice())});
  const amt=Math.min(run,CAP-B.length);pour={from:sel,to:i,col:top,amt,t:0,dur:110+amt*45};sel=-1;snd(300,.16,'sine',.05,250)}
function drawBottle(i){const q=pos[i];let X=q.x,Y=q.y;const W=q.w,Hh=q.h;
 if(i===sel)Y-=18;if(pour&&i===pour.from)Y-=20;if(shk[0]===i&&shk[1]>0)X+=Math.sin(shk[1]/25)*4;
 if(FIO.IM.ok){const L=b[i].map((v,k)=>({c:COLS[v],h:1,cache:hid[i][k]}));if(pour&&i===pour.from){let rem=pour.amt*pour.t;for(let k=L.length-1;k>=0&&rem>0;k--){const d=Math.min(L[k].h,rem);L[k].h-=d;rem-=d}}
  if(pour&&i===pour.to)L.push({c:COLS[pour.col],h:pour.amt*pour.t});FIO.fiole(x,X,Y,W,Hh,segH,L,i,i===sel,complete(i),pour&&i===pour.to?COLS[pour.col]:'');return}
 const nw=W*.56,nx=X+(W-nw)/2;
 const body=()=>{x.beginPath();if(x.roundRect){x.roundRect(nx,Y,nw,16,4);x.roundRect(X,Y+12,W,Hh-12,[10,10,W/2.2,W/2.2])}else{x.rect(nx,Y,nw,16);x.rect(X,Y+12,W,Hh-12)}};
 x.save();body();x.fillStyle='rgba(120,130,200,.08)';x.fill();x.clip();
 let arr=b[i].map((v,k)=>({v,h:1,hid:hid[i][k]}));
 if(pour&&i===pour.from){let rem=pour.amt*pour.t;for(let k=arr.length-1;k>=0&&rem>0;k--){const d=Math.min(arr[k].h,rem);arr[k].h-=d;rem-=d}}
 if(pour&&i===pour.to)arr.push({v:pour.col,h:pour.amt*pour.t,hid:false});
 let yb=Y+Hh-3;
 let topY=null;for(const s of arr){if(s.h<=0)continue;const sh=s.h*segH;yb-=sh;const cc=s.hid?'#262b40':COLS[s.v],lg=x.createLinearGradient(X,0,X+W,0);lg.addColorStop(0,ART.hex(cc,-.4));lg.addColorStop(.3,ART.hex(cc,.18));lg.addColorStop(.62,cc);lg.addColorStop(1,ART.hex(cc,-.5));x.fillStyle=lg;x.fillRect(X,yb,W,sh+.5);topY=yb;
  if(!s.hid&&s.h>.3){x.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<2;k++){const bx=X+W*(.3+((i*7+k*13+(yb|0))%5)/10),by=yb+sh*(.3+k*.35);x.beginPath();x.arc(bx,by,1+k*.6,0,7);x.fill()}}
  else if(s.h>.6){x.fillStyle='#7d86b5';x.font='800 '+Math.round(segH*.5)+'px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('?',X+W/2,yb+sh/2)}}
 if(topY!==null){x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.ellipse(X+W/2,topY+1,W*.48,2.4,0,0,7);x.fill()}
 {const gs=x.createLinearGradient(X,0,X+W,0);gs.addColorStop(0,'rgba(10,10,30,.35)');gs.addColorStop(.2,'rgba(255,255,255,0)');gs.addColorStop(.8,'rgba(255,255,255,0)');gs.addColorStop(1,'rgba(10,10,30,.4)');x.fillStyle=gs;x.fillRect(X,Y,W,Hh)}
 x.fillStyle='rgba(255,255,255,.22)';x.fillRect(X+W*.16,Y+20,W*.1,Hh-40);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(X+W*.74,Y+28,W*.05,Hh-60);
 x.restore();body();x.strokeStyle=i===sel?'#ffe066':'rgba(205,215,255,.8)';x.lineWidth=2;x.stroke();x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=1;x.stroke();
 if(complete(i)){const cg=x.createLinearGradient(nx,0,nx+nw,0);cg.addColorStop(0,'#7c4a24');cg.addColorStop(.4,'#d9a26b');cg.addColorStop(1,'#8a5530');x.fillStyle=cg;rr(x,nx-2,Y-8,nw+4,14,3);x.fillStyle='rgba(60,30,10,.35)';for(let k=0;k<5;k++){x.beginPath();x.arc(nx+((k*37+i*11)%(nw|1)),Y-4+((k*13)%8),.9,0,7);x.fill()}x.fillStyle='rgba(255,230,190,.5)';rr(x,nx,Y-8,nw,3,2)}}
}

/* ---------- TOUCHES TACTILES + PLEIN ÉCRAN PAYSAGE (jeux en appli) ---------- */
function touchStage(viewId,c,btns,onIn,sizeFn){const host=$(viewId),wrap=document.createElement('div');wrap.className='pwrap';host.insertBefore(wrap,c);wrap.appendChild(c);
 wrap.insertAdjacentHTML('beforeend','<div class="tc">'+btns.map(([t,l,cls])=>'<button class="tcb '+cls+'" data-t="'+t+'">'+l+'</button>').join('')+_T_('<button class="tcx" data-t="rot" aria-label="Plein écran">⤢</button></div>'));
 const S={land:false,W:0,H:0,onfit:null};
 S.fit=()=>{const r=wrap.getBoundingClientRect(),rotd=host.classList.contains('rot'),sz=sizeFn(S.land,rotd?r.height:r.width,rotd?r.width:r.height);S.W=sz[0];S.H=sz[1];c._lw=S.W;c._lh=S.H;wrap.style.setProperty('--pa',S.W+'/'+S.H);
  const rr=c.getBoundingClientRect(),k=Math.min(4,Math.max(1,(window.devicePixelRatio||1)*(rr.width||S.W)/S.W));c.width=Math.round(S.W*k);c.height=Math.round(S.H*k);c.getContext('2d').setTransform(k,0,0,k,0,0);if(S.onfit)S.onfit()};
 S.set=on=>{S.land=on;gameMode(on,true);host.classList.toggle('land',on);host.classList.toggle('rot',on&&innerHeight>innerWidth);wrap.querySelector('.tcx').textContent=on?'✕':'⤢';paint();requestAnimationFrame(S.fit)};
 try{new ResizeObserver(()=>{if(S.land)host.classList.toggle('rot',innerHeight>innerWidth);S.fit()}).observe(wrap)}catch(e){addEventListener('resize',S.fit)}
 wrap.querySelectorAll('.tcb,.tcx').forEach(b=>{const t=b.dataset.t;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(t==='rot'){S.set(!S.land);return}try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');onIn(t+'+')});
  const up=e=>{e.stopPropagation();if(t==='rot'||!b.classList.contains('on'))return;b.classList.remove('on');onIn(t+'-')};
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);b.addEventListener('contextmenu',e=>e.preventDefault())});
 return S}

/* ---------- BOLIDE ---------- */
{
const c=$('carC'),x=c.getContext('2d'),fx=FX(),R=13,DIST=58,BH=26,BL=Math.hypot(29,26);
const STAGES=[
 {n:'Campagne',d:_T_('Gravité normale'),gr:.3,grip:1,sky:['#5fb4ea','#cdeeff'],hill:['#9cc7b0','#6fae7a'],dirt:'#8a5a33',line:'#6d4426',top:'#58b947',amp:1,fr:1},
 {n:'Lune',d:_T_('Gravité très faible'),gr:.075,grip:.85,sky:['#03050c','#18203a'],hill:['#262c44','#363d5c'],dirt:'#8e93a6',line:'#767b8f',top:'#d5d8e2',amp:1.25,fr:.85,space:true},
 {n:'Désert',d:_T_('Dunes géantes'),gr:.3,grip:.8,sky:['#f4a259','#ffe8c2'],hill:['#e9c46a','#d4a373'],dirt:'#c98a4b',line:'#a96d35',top:'#f2cc8f',amp:1.6,fr:.7},
 {n:'Arctique',d:_T_('Ça glisse !'),gr:.3,grip:.38,sky:['#8ecae6','#f1faee'],hill:['#cfe8ef','#a9c9d6'],dirt:'#7aa5b8',line:'#5f8ea3',top:'#ffffff',amp:1.1,fr:1.1}];
if(NOEL)[{sky:['#6db3ee','#e8f4ff'],hill:['#dbe8f5','#b9d1e6'],dirt:'#7b5234',line:'#cfe0f0',top:'#f4f9ff'},{sky:['#03050c','#1c2857'],hill:['#6f7fae','#93a5d0'],dirt:'#98a4c2',line:'#dfe8f8',top:'#f2f7ff'},{sky:['#ff8fb4','#ffe9dc'],hill:['#d99a63','#b9743e'],dirt:'#a9642f',line:'#ffe9d2',top:'#fffaf2'},{sky:['#0b1f52','#58b6c9'],hill:['#9cc3e4','#c9def0'],dirt:'#7aa5c8',line:'#cfe4f5',top:'#ffffff'}].forEach((o,i)=>Object.assign(STAGES[i],o)); // Noël : neige, lune givrée, pain d'épices, aurore
let CW=400,CH=440,stg=0,SG=STAGES[0],w1,w2,bd,camX,camY,gas,brake,pg,pb,touches={},fuel,coins,dist,state='menu',crashT,items,nextCoin,nextFuel,fuelGap,acc,still,ang,lastAng,airRot,spin,dustT,bestM,why;
const skyStars=Array.from({length:60},()=>[Math.random()*CW,Math.random()*CH*.6,Math.random()]);
function ground(X){const e=Math.min(1,Math.max(0,(X-150)/500)),a=Math.min(1,X/9000)*SG.amp,f=SG.fr;
 return 240-e*((28+80*a)*Math.sin(X*.0034*f)*Math.sin(X*.0011*f+1)+(10+34*a)*Math.sin(X*.0093*f+2)+12*a*Math.sin(X*.021*f))}
function slope(X){return(ground(X+1)-ground(X-1))/2}
const P=(x0,y0)=>({x:x0,y:y0,px:x0,py:y0,g:false});
const g=G.race={score:0,key:'race0',app:true,title:_T_('Bolide'),labels:['',''],ctrl:'bar',bar:[['rot',_T_('⤢ Plein écran')]],cv:c,
 hudText:()=>state==='menu'?_T_('Choisis ta zone'):_T_(SG.n)+' · record '+st.get('race'+stg)+' m',
 help:_T_('GAZ pour accélérer, FREIN pour freiner ou reculer (ou touche la droite / la gauche de l’écran). Comme dans les vrais jeux de colline : GAZ fait basculer le bolide en arrière, FREIN en avant, au sol comme en l’air. Fais des saltos pour gagner des pièces, mais retombe sur tes roues ! Sur la Lune, la gravité est très faible.'),
 reset(){state='menu';pg=pb=false;touches={};gas=brake=false;
  show('race',_T_('Bolide'),_T_('Choisis ta zone')+'<span class="mb">'+STAGES.map((s,i)=>btn('st'+i,_T_(s.n)+'<br><small style="margin:0;font-size:12px">'+s.d+' · '+st.get('race'+i)+' m</small>')).join('')+'</span>');hud()},
 start(){if(!B3load){B3load=true;import('./games/bolide3d.js').then(m=>{try{B3=m.create(c)}catch(e){console.error('bolide3d',e);B3=null}}).catch(e=>console.error('bolide3d',e))}SG=STAGES[stg];g.key='race'+stg;const y=ground(100)-R;w1=P(100-DIST/2,y);w2=P(100+DIST/2,y);bd=P(100,y-BH);
  camX=0;camY=Math.min(0,y-CH*.58);pg=pb=false;touches={};gas=brake=false;fuel=1;coins=0;dist=0;state='ready';crashT=0;items=[];nextCoin=420;nextFuel=1400;fuelGap=1500;acc=0;still=0;ang=0;lastAng=0;airRot=0;spin=0;dustT=0;bestM=st.get('race'+stg);
  g.score=0;show('race',_T_(SG.n),_T_('Appuie sur GAZ pour démarrer'));hud()},
 input(k){if(k==='rot'){TS.set(!TS.land);return}if(k==='gas+'||k==='right')pg=true;else if(k==='gas-'||k==='right-')pg=false;else if(k==='brake+'||k==='left')pb=true;else if(k==='brake-'||k==='left-')pb=false;upd()},
 pd(p,e){if(state!=='ready'&&state!=='play')return;touches[e.pointerId]=p.x>CW/2?'gas':'brake';upd()},
 pu(p,e){delete touches[e.pointerId];upd()},
 leave(){if(TS.land)TS.set(false);pg=pb=false;touches={};upd()},bg(){pg=pb=false;touches={};upd()},
 onBtn(m){if(m.startsWith('st')){stg=+m.slice(2);g.start();snd(520,.08)}else if(m==='retry')g.start();else if(m==='menu')g.reset()},
 tick(dt){if(state!=='play'&&state!=='crash')return;acc+=dt;while(acc>=16.67){acc-=16.67;phys()}},
 draw(dt){if(!w1){x.fillStyle=SG.sky[0];x.fillRect(0,0,CW,CH);return}if(B3&&st.get('bolide2d')!==1){x.clearRect(0,0,CW,CH);try{B3.render({SG,ground,camX,camY,CW,CH,w1,w2,ang,spin,items})}catch(e){console.error('bolide3d',e);B3=null}}else drawScene();fx.draw(x,dt);drawHud()}};
let B3=null,B3load=false;
const TS=touchStage('v-race',c,[['brake',_T_('FREIN'),'tl tw'],['gas',_T_('GAZ'),'tj tw']],k=>g.input(k),(land,w,h)=>land?[Math.max(480,Math.min(820,Math.round(360*w/Math.max(1,h)))),360]:[400,hJeu(400,440,640)]);TS.onfit=()=>{CW=TS.W;CH=TS.H};
function upd(){const v=Object.values(touches);gas=pg||v.includes('gas');brake=pb||v.includes('brake');if(gas&&state==='ready'){state='play';hide('race');snd(200,.3,'sawtooth',.05,200)}}
function con(a,b,L){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,k=(d-L)/d/2;a.x+=dx*k;a.y+=dy*k;b.x-=dx*k;b.y-=dy*k}
function phys(){
 const ps=[w1,w2,bd],run=state==='play',G_=gas&&run&&fuel>0,B_=brake&&run,onG=w1.g||w2.g;
 for(const p of ps){const vx=(p.x-p.px)*.998,vy=(p.y-p.py)*.998;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+SG.gr}
 const cx=(w1.x+w2.x+bd.x)/3,cy=(w1.y+w2.y+bd.y)/3;
 let w=0;for(const p of ps){const rx=p.x-cx,ry=p.y-cy,vx=p.x-p.px,vy=p.y-p.py;w+=(rx*vy-ry*vx)/(rx*rx+ry*ry||1)}w/=3;
 let rot=0;if(G_&&w>-.085)rot-=onG?.0016:.0034;if(B_&&w<.085)rot+=onG?.0013:.0034;
 if(rot)for(const p of ps){const rx=p.x-cx,ry=p.y-cy;p.px-=-ry*rot;p.py-=rx*rot}
 for(let i=0;i<6;i++){con(w1,w2,DIST);con(w1,bd,BL);con(w2,bd,BL)}
 for(const wh of [w1,w2]){wh.g=false;let bx=wh.x,b2=1e9;for(let sx=wh.x-R-4;sx<=wh.x+R+4;sx+=1.5){const dx=sx-wh.x,dy=ground(sx)-wh.y,d2=dx*dx+dy*dy;if(d2<b2){b2=d2;bx=sx}}
  const gy=ground(bx),below=wh.y>ground(wh.x);let dd=Math.sqrt(b2)||.001,nx=(wh.x-bx)/dd,ny=(wh.y-gy)/dd;if(below){nx=-nx;ny=-ny;dd=-dd}if(ny>0){const s=slope(wh.x),nl=Math.hypot(1,s);nx=s/nl;ny=-1/nl}
  const d=dd;if(d<R){wh.x+=nx*(R-d);wh.y+=ny*(R-d);wh.g=true;
   const vx=wh.x-wh.px,vy=wh.y-wh.py,tx=-ny,ty=nx;let vt=vx*tx+vy*ty,vn=vx*nx+vy*ny;
   if(vn<0)vn*=-.25;
   if(G_&&vt<10.5)vt+=.15*SG.grip;
   if(B_)vt=vt>.2?vt*(1-.09*SG.grip):Math.max(vt-.06*SG.grip,-3.5);
   vt*=.997;wh.px=wh.x-(tx*vt+nx*vn);wh.py=wh.y-(ty*vt+ny*vn)}}
 {const h=ground(bd.x),d=h-bd.y;if(d<8){if(run)crash(_T_('Aïe, la tête !'));bd.y=h-8;bd.py=bd.y-(bd.y-bd.py)*.3}
  const ux=(w2.x-w1.x)/DIST,uy=(w2.y-w1.y)/DIST;for(const sgn of [-1,1]){const kx=bd.x+ux*20*sgn,ky=bd.y+uy*20*sgn;if(ground(kx)-ky<3&&run&&!(w1.g&&w2.g))crash(_T_('Sur le toit !'))}}
 const ncx=(w1.x+w2.x)/2,ncy=(w1.y+w2.y)/2;ang=Math.atan2(w2.y-w1.y,w2.x-w1.x);spin+=(ncx-(w1.px+w2.px)/2)/R;
 let da=ang-lastAng;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;lastAng=ang;
 const nowG=w1.g||w2.g;
 if(!nowG)airRot+=da;else{if(run&&Math.abs(airRot)>5.4){const n=Math.round(Math.abs(airRot)/6.283)||1,bon=25*n;coins+=bon;fx.text(CW/2,90,_T_('SALTO')+(n>1?' x'+n:'')+' ! +'+bon,'#ffe066',22);chord([659,880,1175],60,.1);buzz(40)}airRot=0}
 const sp=Math.hypot(w1.x-w1.px,w1.y-w1.py);
 if(run){
  fuel=Math.max(0,fuel-1/60/26);
  dist=Math.max(dist,Math.floor((ncx-100)/10));if(dist!==g.score){g.score=dist;hud()}
  if(fuel<=0){if(sp<.15)still++;else still=0;if(still>100)crash(_T_('Panne d’essence !'))}
  if(G_&&nowG&&++dustT%4===0)fx.burst(w1.x-camX,w1.y+R-camY,SG.top,2,1.2);
  gen(ncx+CW);
  for(const it of items){if(it.got)continue;const iy=ground(it.x)-(it.t==='f'?24:26);if(Math.hypot(it.x-ncx,iy-(ncy-10))<32){it.got=true;
   if(it.t==='c'){coins+=5;fx.text(it.x-camX,iy-camY-10,'+5','#ffe066',14);snd(988,.06,'square',.03,400)}
   else{fuel=1;fx.text(it.x-camX,iy-camY-14,_T_('ESSENCE !'),'#7cf29a',18);chord([523,784,1047],50,.1);buzz(20)}}}
  items=items.filter(it=>it.x>camX-60&&!it.got)}
 else if(state==='crash'){crashT+=16.67;if(crashT>1300)end()}
 camX+=(ncx-140+Math.min(70,sp*6)-camX)*.12;camY+=(ncy-CH*.58-camY)*.1}
function gen(upTo){while(nextCoin<upTo){if(Math.abs(nextCoin-nextFuel)>200)for(let k=0;k<5;k++)items.push({t:'c',x:nextCoin+k*24});nextCoin+=360+Math.random()*320}
 while(nextFuel<upTo){items.push({t:'f',x:nextFuel});fuelGap*=1.13;nextFuel+=fuelGap}}
function crash(w){state='crash';crashT=0;why=w;snd(180,.5,'sawtooth',.07,-140);shake(true);buzz(150);fx.burst(bd.x-camX,bd.y-camY,'#e63946',22,3)}
function end(){state='over';st.set('racecoins',st.get('racecoins')+coins);hud();window.__fin&&window.__fin();
 show('race',why,dist+' m · '+coins+_T_(' pièces<br>Record ')+_T_(SG.n)+' : '+Math.max(bestM,dist)+' m<span class="mb">'+btn('retry',_T_('Rejouer'))+btn('menu',_T_('Zones'))+'</span>')}
function drawScene(){
 const sky=x.createLinearGradient(0,0,0,CH);sky.addColorStop(0,SG.sky[0]);sky.addColorStop(1,SG.sky[1]);x.fillStyle=sky;x.fillRect(0,0,CW,CH);
 if(SG.space){x.fillStyle='#fff';for(const [sx,sy,z] of skyStars){x.globalAlpha=.4+z*.6;x.fillRect(((sx-camX*.02*z)%CW+CW)%CW,sy,1.5,1.5)}x.globalAlpha=1;
  x.fillStyle='#4f8ef7';x.beginPath();x.arc(320,60,20,0,7);x.fill();x.fillStyle='#57cc99';x.beginPath();x.arc(314,55,8,0,7);x.arc(326,68,6,0,7);x.fill()}
 else{x.fillStyle='rgba(255,246,201,.95)';x.beginPath();x.arc(330,52,22,0,7);x.fill();
  x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<4;i++){const cx=((i*170-camX*.08)%680+680)%680-80,cy=40+i%2*30;x.beginPath();x.ellipse(cx,cy,34,12,0,0,7);x.ellipse(cx+22,cy-8,22,12,0,0,7);x.fill()}}
 [[.15,SG.hill[0],40,190,.006],[.4,SG.hill[1],30,225,.011]].forEach(([par,col,amp,base,fr])=>{x.fillStyle=col;x.beginPath();x.moveTo(0,CH);
  for(let sx=0;sx<=CW;sx+=8){const wx=sx+camX*par;x.lineTo(sx,base-camY*par*.3+Math.sin(wx*fr)*amp+Math.sin(wx*fr*2.3)*amp*.4)}x.lineTo(CW,CH);x.fill()});
 x.beginPath();x.moveTo(-10,CH+10);for(let sx=-10;sx<=CW+10;sx+=6)x.lineTo(sx,ground(sx+camX)-camY);x.lineTo(CW+10,CH+10);x.fillStyle=SG.dirt;x.fill();
 x.strokeStyle=SG.line;x.lineWidth=2;x.beginPath();for(let sx=-10;sx<=CW+10;sx+=6){const y=ground(sx+camX)-camY+26;sx===-10?x.moveTo(sx,y):x.lineTo(sx,y)}x.stroke();
 if(SG.space){x.fillStyle='rgba(0,0,0,.15)';for(let k=Math.floor(camX/90);k<(camX+CW)/90+1;k++){const wx=k*90+((k*37)%50),sx=wx-camX;x.beginPath();x.ellipse(sx,ground(wx)-camY+40+(k%3)*12,10+(k%4)*4,4+(k%3),0,0,7);x.fill()}}
 x.strokeStyle=SG.top;x.lineWidth=8;x.lineJoin='round';x.beginPath();for(let sx=-10;sx<=CW+10;sx+=6){const y=ground(sx+camX)-camY+2;sx===-10?x.moveTo(sx,y):x.lineTo(sx,y)}x.stroke();
 const m0=Math.ceil((camX-100)/1000)*1000;for(let mx=m0;mx<camX+CW+100;mx+=1000){if(mx<=0)continue;const wx=mx+100,sx=wx-camX,gy=ground(wx)-camY;x.fillStyle='#5b3a1e';x.fillRect(sx-2,gy-34,4,34);x.fillStyle='#fff';rr(x,sx-20,gy-48,40,16,4);x.fillStyle='#333';x.font='700 11px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(mx/10+' m',sx,gy-40)}
 if(bestM>0){const wx=100+bestM*10,sx=wx-camX;if(sx>-20&&sx<CW+20){const gy=ground(wx)-camY;x.fillStyle='#222';x.fillRect(sx-1,gy-50,3,50);x.fillStyle='#ffd43b';x.beginPath();x.moveTo(sx+2,gy-50);x.lineTo(sx+24,gy-43);x.lineTo(sx+2,gy-36);x.fill()}}
 for(const it of items){const sx=it.x-camX;if(sx<-20||sx>CW+20)continue;const sy=ground(it.x)-camY-(it.t==='f'?24:26);
  if(it.t==='c'){const s=Math.abs(Math.cos(performance.now()/300+it.x));x.fillStyle='#e0a800';x.beginPath();x.ellipse(sx,sy,8*s+1,8,0,0,7);x.fill();x.fillStyle='#ffd43b';x.beginPath();x.ellipse(sx,sy,6*s+.5,6,0,0,7);x.fill()}
  else{x.fillStyle='#d62828';rr(x,sx-9,sy-11,18,22,3);x.fillStyle='#fff';x.font='800 10px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('F',sx,sy+1);x.fillStyle='#9d0208';x.fillRect(sx-4,sy-15,8,4)}}
 const cx=(w1.x+w2.x)/2-camX,cy=(w1.y+w2.y)/2-camY;
 x.save();x.translate(cx,cy);x.rotate(ang);
 x.strokeStyle='#444';x.lineWidth=3;x.beginPath();x.moveTo(-DIST/2,0);x.lineTo(-DIST/2+8,-12);x.moveTo(DIST/2,0);x.lineTo(DIST/2-8,-12);x.stroke();
 x.fillStyle='#ffb703';rr(x,-8,-BH+4,12,12,3);
 x.fillStyle='#f1c27d';x.beginPath();x.arc(0,-BH,7,0,7);x.fill();x.fillStyle='#023e8a';x.beginPath();x.arc(0,-BH-1,7.5,Math.PI,0);x.fill();x.fillRect(0,-BH-3,10,3);
 x.fillStyle='#e63946';rr(x,-38,-20,76,14,6);x.fillStyle='#c1121f';x.fillRect(-38,-10,76,4);x.fillStyle='#fff';x.fillRect(-30,-17,22,3);
 x.strokeStyle='#222';x.lineWidth=3;x.beginPath();x.moveTo(-16,-20);x.lineTo(-14,-BH-12);x.lineTo(16,-BH);x.lineTo(18,-20);x.stroke();
 x.restore();
 for(const wh of [w1,w2]){const sx=wh.x-camX,sy=wh.y-camY;x.fillStyle='#1d1d1d';x.beginPath();x.arc(sx,sy,R,0,7);x.fill();x.fillStyle='#adb5bd';x.beginPath();x.arc(sx,sy,R*.5,0,7);x.fill();
  x.strokeStyle='#495057';x.lineWidth=2;x.beginPath();for(let k=0;k<3;k++){const a=spin+k*2.094;x.moveTo(sx,sy);x.lineTo(sx+Math.cos(a)*R*.5,sy+Math.sin(a)*R*.5)}x.stroke()}}
function drawHud(){x.fillStyle='rgba(0,0,0,.35)';rr(x,8,8,132,44,8);
 x.fillStyle='#d62828';rr(x,16,15,12,14,2);x.fillStyle='#333';rr(x,34,17,96,10,4);x.fillStyle=fuel>.3?'#57cc99':fuel>.15?'#ffb703':'#e63946';rr(x,34,17,Math.max(3,96*fuel),10,4);
 x.fillStyle='#ffd43b';x.beginPath();x.arc(22,40,6,0,7);x.fill();x.fillStyle='#fff';x.font='700 13px Rubik,sans-serif';x.textAlign='left';x.textBaseline='middle';x.fillText(coins,34,41);
 x.textAlign='center';x.font='800 20px Rubik,sans-serif';x.fillStyle='#000';x.fillText(dist+' m',CW/2+1,24);x.fillStyle='#fff';x.fillText(dist+' m',CW/2,22);
 if(fuel<.15&&state==='play'&&Math.floor(performance.now()/300)%2){x.fillStyle='#e63946';x.font='800 14px Rubik,sans-serif';x.fillText(_T_('ESSENCE !'),CW/2,44)}}
}

/* ---------- ASTRO ---------- */
{
const c=$('spC'),x=c.getContext('2d'),fx=FX(),CW=300,CH=450;
const SHIPS={eclair:{n:_T_('Éclair'),d:_T_('Petit, rapide, fragile'),s:.75,hit:5,lives:3,fire:115,dmg:1,col:'#4cc9f0',col2:'#caf0f8'},
 faucon:{n:_T_('Faucon'),d:_T_('Équilibré'),s:1,hit:7,lives:4,fire:150,dmg:1.2,col:'#4361ee',col2:'#e0e7ff'},
 titan:{n:_T_('Titan'),d:_T_('Énorme, lent, costaud'),s:1.45,hit:11,lives:6,fire:200,dmg:2,col:'#f77f00',col2:'#ffe8d6'}};
const WN={blaster:_T_('BLASTER'),spread:_T_('ÉVENTAIL'),laser:_T_('LASER'),missile:_T_('MISSILES')};
const stars=Array.from({length:90},()=>({x:Math.random()*CW,y:Math.random()*CH,z:Math.random()}));
let SH=SHIPS.faucon,ship,bul,ebul,mis,ens,pows,wave,waveT,spawnQ,lives,weapon,wl,shield,bombs,inv,fireT,missT,boss,flash,state='menu',paused,drag,keys={},nextT,planetY=60,beam=null,humT=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const g=G.space={score:0,key:'space',title:_T_('Astro'),labels:['',''],ctrl:'bar',bar:[['bomb',_T_('Bombe')]],cv:c,
 help:_T_('Choisis ton vaisseau, puis fais glisser ton doigt pour piloter : il tire tout seul. Bonus d’armes : S = tir en éventail, L = laser, M = missiles à tête chercheuse (reprendre la même arme la renforce, niveau 3 max). B = bouclier, X = bombe, + = vie. Les ennemis ont des tailles différentes, et un boss arrive toutes les 5 vagues.'),
 reset(){state='menu';paused=false;ens=[];ebul=[];bul=[];mis=[];pows=[];boss=null;g.score=0;
  show('space',_T_('Choisis ton vaisseau'),'<span class="mb">'+Object.keys(SHIPS).map(k=>btn(k,AST.vignette(k)+SHIPS[k].n+'<br><small style="margin:0;font-size:12px">'+SHIPS[k].d+'</small>')).join('')+'</span>');hud()},
 start(){ship={x:150,y:390};bul=[];ebul=[];mis=[];ens=[];pows=[];wave=0;waveT=0;spawnQ=[];lives=SH.lives;weapon='blaster';wl=1;shield=0;bombs=2;inv=0;fireT=0;missT=0;boss=null;flash=0;nextT=0;drag=null;paused=false;beam=null;
  state='play';g.score=0;hide('space');hud();nextWave();snd(300,.4,'sawtooth',.05,500)},
 pd(p){if(state!=='play')return;if(paused){paused=false;hide('space')}drag={px:p.x,py:p.y,sx:ship.x,sy:ship.y}},
 pm(p){if(!drag||state!=='play'||paused)return;ship.x=clamp(drag.sx+(p.x-drag.px)*1.3,14,CW-14);ship.y=clamp(drag.sy+(p.y-drag.py)*1.3,60,CH-18)},
 pu(){drag=null},
 input(k){if(k==='bomb'||k==='b'){bomb();return}
  if(k.endsWith('-'))keys[k.slice(0,-1)]=false;else keys[k]=true},
 leave(){keys={};drag=null;if(state==='play'&&!paused){paused=true;show('space',_T_('Pause'),_T_('Touche l’écran pour reprendre'))}},bg(){g.leave()},
 onBtn(m){if(SHIPS[m]){SH=SHIPS[m];g.start()}else if(m==='retry')g.start();else if(m==='menu')g.reset()},
 tick(dt){const k=dt/16;planetY+=.05*k;if(planetY>CH+120)planetY=-120;
  for(const s of stars){s.y+=(.4+s.z*2.4)*k;if(s.y>CH){s.y=0;s.x=Math.random()*CW}}
  if(flash>0)flash-=dt*.003;
  if(state!=='play'||paused){beam=null;return}
  const mv=.3*dt;if(keys.left)ship.x-=mv;if(keys.right)ship.x+=mv;if(keys.up)ship.y-=mv;if(keys.down)ship.y+=mv;ship.x=clamp(ship.x,14,CW-14);ship.y=clamp(ship.y,60,CH-18);
  if(inv>0)inv-=dt;if(shield>0)shield-=dt;
  fireT-=dt;
  if(weapon==='laser')laser(dt);else{beam=null;if(fireT<=0){fireT=SH.fire*(weapon==='spread'?1.2:1);shoot()}}
  if(weapon==='missile'){missT-=dt;if(missT<=0){missT=480;for(let i=0;i<wl+1;i++){const sd=i%2?1:-1;mis.push({x:ship.x+sd*10,y:ship.y,vx:sd*2,vy:-2.5,life:2600})}snd(500,.08,'triangle',.02,-200)}}
  waveT+=dt;while(spawnQ.length&&spawnQ[0].t<=waveT)spawn(spawnQ.shift());
  for(const b of bul){b.x+=b.vx*k;b.y+=b.vy*k}
  for(const b of ebul){b.x+=b.vx*k;b.y+=b.vy*k}
  for(const m of mis)homing(m,dt,k);
  for(const e of ens)behave(e,dt,k);
  if(boss)bossAI(dt,k);
  for(const b of bul){if(b.dead)continue;for(const e of ens)if(!e.dead&&Math.hypot(b.x-e.x,b.y-e.y)<e.r+3){b.dead=1;damage(e,b.d);break}
   if(!b.dead&&boss&&Math.abs(b.x-boss.x)<42&&Math.abs(b.y-boss.y)<26){b.dead=1;hitBoss(b.d)}}
  for(const m of mis){if(m.dead)continue;for(const e of ens)if(!e.dead&&Math.hypot(m.x-e.x,m.y-e.y)<e.r+4){m.dead=1;damage(e,2.2*SH.dmg);fx.burst(m.x,m.y,'#ff9e00',6,2);break}
   if(!m.dead&&boss&&Math.abs(m.x-boss.x)<42&&Math.abs(m.y-boss.y)<26){m.dead=1;hitBoss(2.2*SH.dmg);fx.burst(m.x,m.y,'#ff9e00',6,2)}}
  for(const b of ebul)if(Math.hypot(b.x-ship.x,b.y-ship.y)<b.r+SH.hit){b.dead=1;hurt()}
  for(const e of ens)if(!e.dead&&Math.hypot(e.x-ship.x,e.y-ship.y)<e.r+SH.hit+2){damage(e,6);hurt()}
  if(boss&&Math.abs(ship.x-boss.x)<40+SH.hit&&Math.abs(ship.y-boss.y)<24+SH.hit)hurt();
  for(const p of pows){p.y+=1.3*k;if(Math.hypot(p.x-ship.x,p.y-ship.y)<20+SH.hit){p.dead=1;getPow(p.t)}}
  bul=bul.filter(b=>!b.dead&&b.y>-12&&b.x>-12&&b.x<CW+12);ebul=ebul.filter(b=>!b.dead&&b.y<CH+12&&b.y>-20&&b.x>-12&&b.x<CW+12);mis=mis.filter(m=>!m.dead&&m.life>0&&m.y>-20&&m.y<CH+20);
  ens=ens.filter(e=>!e.dead&&e.y<CH+50&&e.x>-70&&e.x<CW+70);pows=pows.filter(p=>!p.dead&&p.y<CH+20);
  if(state==='play'&&!spawnQ.length&&!ens.length&&!boss){nextT+=dt;if(nextT>1300){nextT=0;nextWave()}}},
 draw(dt){const im=AST.pret(c.width/CW); // images de l'atlas ; le dessin d'avant sert seulement si elles manquent
  ART.space(x,0,0,CW,CH);
  if(im)AST.planetes(x,planetY);else planet(230,planetY,42);
  for(const s of stars){x.globalAlpha=.3+s.z*.7;x.fillStyle='#fff';x.fillRect(s.x,s.y,s.z>.8?2:1,s.z>.8?2:1)}x.globalAlpha=1;
  if(state==='menu')return;
  for(const p of pows){if(im){AST.bonus(x,p);continue}const col={S:'#f72585',L:'#ff4d6d',M:'#ff9e00',B:'#4cc9f0',X:'#ffd60a','+':'#57cc99'}[p.t];x.shadowColor=col;x.shadowBlur=12;x.fillStyle=col;rr(x,p.x-11,p.y-11,22,22,6);x.shadowBlur=0;x.fillStyle='#fff';x.font='800 13px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(p.t,p.x,p.y+1)}
  for(const e of ens)drawEnemy(e);
  if(boss)drawBoss();
  if(im&&beam!==null)AST.laser(x,ship.x,beam,ship.y-14*SH.s,3+wl*3);else if(beam){const w=3+wl*3,gr=x.createLinearGradient(ship.x-w,0,ship.x+w,0);gr.addColorStop(0,'rgba(255,77,109,0)');gr.addColorStop(.5,'#ffe5ec');gr.addColorStop(1,'rgba(255,77,109,0)');
   x.fillStyle='rgba(255,77,109,.45)';x.fillRect(ship.x-w*1.6,beam,w*3.2,ship.y-14-beam);x.fillStyle=gr;x.fillRect(ship.x-w,beam,w*2,ship.y-14-beam);
   if(Math.random()<.5)fx.burst(ship.x,beam,'#ff8fab',1,1.5)}
  x.fillStyle='#ff5d8f';for(const b of ebul){if(im){AST.tirEnnemi(x,b);continue}x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.fill()}
  if(im)for(const b of bul)AST.tir(x,b);else{x.shadowColor='#7df9ff';x.shadowBlur=8;x.fillStyle='#bdf8ff';for(const b of bul)x.fillRect(b.x-1.5,b.y-6,3,10);x.shadowBlur=0}
  for(const m of mis){if(im){AST.missile(x,m);continue}x.save();x.translate(m.x,m.y);x.rotate(Math.atan2(m.vy,m.vx)+Math.PI/2);x.fillStyle='#ffb703';x.beginPath();x.moveTo(0,-6);x.lineTo(3,4);x.lineTo(-3,4);x.fill();x.fillStyle='#ff5400';x.fillRect(-1.5,4,3,3+Math.random()*4);x.restore()}
  if(state!=='over'&&!(inv>0&&Math.floor(inv/90)%2))drawShip(ship.x,ship.y,SH.s,SH);
  if(shield>0&&im)AST.bulle(x,ship.x,ship.y,19+SH.hit*1.8,shield<1500&&Math.floor(shield/120)%2);else if(shield>0){x.strokeStyle='rgba(76,201,240,'+(shield<1500&&Math.floor(shield/120)%2?.2:.7)+')';x.lineWidth=2.5;x.beginPath();x.arc(ship.x,ship.y,16+SH.hit*1.4,0,7);x.stroke()}
  if(im)AST.explosions(x);fx.draw(x,dt);
  for(let i=0;i<lives;i++)drawShip(14+i*16,18,.42,SH);
  x.fillStyle='#ffd60a';x.font='800 12px Rubik,sans-serif';x.textAlign='right';x.textBaseline='middle';x.fillText(_T_('BOMBES ')+bombs,CW-10,18);
  x.fillStyle='#8892b0';x.textAlign='center';x.fillText(wave?_T_('VAGUE ')+wave:'',CW/2,18);
  x.textAlign='left';x.fillStyle='#cfd6e0';x.font='800 11px Rubik,sans-serif';x.fillText(WN[weapon],10,CH-14);for(let i=0;i<3;i++){x.fillStyle=i<wl?'#ff4d6d':'#2c3240';rr(x,80+i*12,CH-19,9,9,2)}
  if(flash>0){x.fillStyle='rgba(255,255,255,'+Math.min(.8,flash)+')';x.fillRect(0,0,CW,CH)}}};
function SHD(c,r){const g=x.createRadialGradient(-r*.35,-r*.45,r*.05,0,0,r*1.25);g.addColorStop(0,ART.hex(c,.45));g.addColorStop(.45,c);g.addColorStop(1,ART.hex(c,-.55));return g}
function planet(px,py,r){
 x.save();x.translate(px,py);x.rotate(-.35);
 x.strokeStyle='rgba(255,220,180,.28)';x.lineWidth=6;x.beginPath();x.ellipse(0,0,r*1.65,r*.32,0,Math.PI,Math.PI*2);x.stroke();
 x.restore();
 const at=x.createRadialGradient(px,py,r*.9,px,py,r*1.35);at.addColorStop(0,'rgba(255,190,140,.35)');at.addColorStop(1,'rgba(255,190,140,0)');x.fillStyle=at;x.beginPath();x.arc(px,py,r*1.35,0,7);x.fill();
 x.save();x.beginPath();x.arc(px,py,r,0,7);x.clip();
 const g=x.createRadialGradient(px-r*.35,py-r*.4,r*.1,px,py,r);g.addColorStop(0,'#ffe2b0');g.addColorStop(.5,'#f4a259');g.addColorStop(1,'#9d4edd');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);
 x.translate(px,py);x.rotate(-.35);for(let i=-5;i<=5;i++){x.fillStyle=i%2?'rgba(120,40,120,.18)':'rgba(255,240,210,.14)';x.fillRect(-r*1.2,i*r*.18,r*2.4,r*(.07+Math.abs(Math.sin(i*1.7))*.08))}
 x.rotate(.35);x.translate(-px,-py);
 const sh=x.createRadialGradient(px-r*.5,py-r*.5,r*.6,px-r*.2,py-r*.2,r*1.6);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(10,0,30,.75)');x.fillStyle=sh;x.fillRect(px-r,py-r,r*2,r*2);x.restore();
 x.save();x.translate(px,py);x.rotate(-.35);
 const rg=x.createLinearGradient(-r*1.65,0,r*1.65,0);rg.addColorStop(0,'rgba(255,220,180,.15)');rg.addColorStop(.5,'rgba(255,230,200,.75)');rg.addColorStop(1,'rgba(255,220,180,.15)');
 x.strokeStyle=rg;x.lineWidth=6;x.beginPath();x.ellipse(0,0,r*1.65,r*.32,0,0,Math.PI);x.stroke();x.strokeStyle='rgba(255,210,170,.35)';x.lineWidth=2;x.beginPath();x.ellipse(0,0,r*1.9,r*.38,0,0,Math.PI);x.stroke();
 x.restore()}
function drawShip(sx,sy,s,T){if(AST.IM.ok){AST.navire(x,sx,sy,s,Object.keys(SHIPS).find(k=>SHIPS[k]===T),s<.5);return}x.save();x.translate(sx,sy);x.scale(s,s);
 const fl=6+Math.random()*6;{const eg=x.createRadialGradient(0,12,0,0,12,10+fl);eg.addColorStop(0,'rgba(255,240,200,.9)');eg.addColorStop(.35,'rgba(255,158,0,.55)');eg.addColorStop(1,'rgba(255,80,0,0)');x.fillStyle=eg;x.beginPath();x.arc(0,12,10+fl,0,7);x.fill()}x.fillStyle='#ffd166';x.beginPath();x.moveTo(-4,10);x.lineTo(0,10+fl);x.lineTo(4,10);x.fill();
 if(T===SHIPS.titan){x.fillStyle='#ff9e00';x.beginPath();x.moveTo(-13,10);x.lineTo(-10,10+fl*.7);x.lineTo(-7,10);x.moveTo(7,10);x.lineTo(10,10+fl*.7);x.lineTo(13,10);x.fill()}
 x.fillStyle=SHD(T.col,16);x.beginPath();x.moveTo(0,-16);x.lineTo(14,10);x.lineTo(5,7);x.lineTo(-5,7);x.lineTo(-14,10);x.closePath();x.fill();
 if(T===SHIPS.titan){x.fillRect(-18,0,6,12);x.fillRect(12,0,6,12)}
 if(T===SHIPS.eclair){x.beginPath();x.moveTo(-14,10);x.lineTo(-20,14);x.lineTo(-8,4);x.moveTo(14,10);x.lineTo(20,14);x.lineTo(8,4);x.fill()}
 x.fillStyle=SHD(T.col2,10);x.beginPath();x.moveTo(0,-16);x.lineTo(6,4);x.lineTo(-6,4);x.closePath();x.fill();
 {const cg=x.createLinearGradient(-3,-9,3,3);cg.addColorStop(0,'#e0fbff');cg.addColorStop(.4,'#4cc9f0');cg.addColorStop(1,'#0b3b5c');x.fillStyle=cg;x.beginPath();x.ellipse(0,-3,3,6,0,0,7);x.fill();x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(-1,-6,.9,2,0,0,7);x.fill()}
 x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=.6;x.beginPath();x.moveTo(0,-12);x.lineTo(0,7);x.moveTo(-9,6);x.lineTo(-4,-4);x.moveTo(9,6);x.lineTo(4,-4);x.stroke();x.restore()}
function drawEnemy(e){if(AST.IM.ok){AST.ennemi(x,e);return}x.save();x.translate(e.x,e.y);const hit=e.hit>0;e.hit-=16;const W_='#fff';
 if(e.type==='drone'){x.fillStyle=hit?W_:SHD('#f72585',e.r);x.beginPath();x.ellipse(0,2,e.r,e.r*.45,0,0,7);x.fill();x.fillStyle=hit?W_:SHD('#ffc8dd',e.r);x.beginPath();x.arc(0,-1,e.r*.5,Math.PI,0);x.fill()}
 else if(e.type==='fighter'){x.fillStyle=hit?W_:SHD('#e63946',e.r);x.beginPath();x.moveTo(0,e.r);x.lineTo(e.r,-e.r*.6);x.lineTo(0,-e.r*.2);x.lineTo(-e.r,-e.r*.6);x.closePath();x.fill()}
 else if(e.type==='diver'){x.rotate(Math.atan2(e.vy||1,e.vx||0)-Math.PI/2);x.fillStyle=hit?W_:SHD('#ffb703',e.r);x.beginPath();x.moveTo(0,e.r+2);x.lineTo(e.r,-e.r);x.lineTo(0,-e.r*.4);x.lineTo(-e.r,-e.r);x.closePath();x.fill()}
 else if(e.type==='shooter'){x.fillStyle=hit?W_:SHD('#7209b7',e.r);x.beginPath();for(let i=0;i<6;i++){const a=i*1.047+.52;x.lineTo(Math.cos(a)*e.r,Math.sin(a)*e.r)}x.fill();x.fillStyle=hit?W_:SHD('#ff5d8f',e.r);x.beginPath();x.arc(0,0,e.r*.38,0,7);x.fill()}
 else if(e.type==='cruiser'){x.fillStyle=hit?W_:SHD('#495057',e.r);x.beginPath();x.moveTo(-e.r,-e.r*.5);x.lineTo(e.r,-e.r*.5);x.lineTo(e.r*.7,e.r*.6);x.lineTo(0,e.r);x.lineTo(-e.r*.7,e.r*.6);x.closePath();x.fill();
  x.fillStyle=hit?W_:SHD('#adb5bd',e.r);x.fillRect(-e.r*.8,-e.r*.5,e.r*.3,e.r*.9);x.fillRect(e.r*.5,-e.r*.5,e.r*.3,e.r*.9);x.fillStyle=hit?W_:SHD('#ff4d6d',e.r);x.beginPath();x.arc(0,0,e.r*.28,0,7);x.fill();
  x.restore();x.fillStyle='#2c3240';x.fillRect(e.x-20,e.y-e.r-8,40,4);x.fillStyle='#ff4d6d';x.fillRect(e.x-20,e.y-e.r-8,40*Math.max(0,e.hp/e.mhp),4);return}
 else{x.rotate(e.rot);x.fillStyle=hit?W_:SHD('#8d99ae',e.r);x.beginPath();e.shape.forEach((v,i)=>{const a=i/e.shape.length*6.283;x.lineTo(Math.cos(a)*e.r*v,Math.sin(a)*e.r*v)});x.fill();x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.arc(e.r*.25,-e.r*.2,e.r*.25,0,7);x.fill()}
 x.restore()}
function drawBoss(){const b=boss;if(AST.IM.ok)AST.boss(x,b,Math.round((b.max-70)/80)-1);else{const hit=b.hit>0;b.hit-=16;x.save();x.translate(b.x,b.y);
 x.fillStyle=hit?'#fff':SHD('#3a0ca3',48);x.beginPath();x.moveTo(-48,-6);x.lineTo(-30,-26);x.lineTo(30,-26);x.lineTo(48,-6);x.lineTo(30,24);x.lineTo(-30,24);x.closePath();x.fill();
 x.fillStyle=hit?'#fff':SHD('#f72585',30);x.fillRect(-42,8,10,20);x.fillRect(32,8,10,20);x.fillStyle=hit?'#fff':'#4cc9f0';x.beginPath();x.arc(0,0,12,0,7);x.fill();x.fillStyle='#070a14';x.beginPath();x.arc(0,0,5,0,7);x.fill();x.restore()}
 x.fillStyle='#232a36';rr(x,40,34,CW-80,7,3);x.fillStyle='#f72585';rr(x,40,34,Math.max(4,(CW-80)*b.hp/b.max),7,3)}
function shoot(){let P;
 if(weapon==='spread'){P=[];const n=1+2*wl;for(let i=0;i<n;i++)P.push([0,(i-(n-1)/2)*.14])}
 else if(weapon==='missile')P=[[0,0]];
 else P=[[[0,0]],[[-6,0],[6,0]],[[-9,-.06],[0,0],[9,.06]]][wl-1];
 for(const [o,a] of P)bul.push({x:ship.x+o,y:ship.y-14*SH.s,vx:Math.sin(a)*9,vy:-Math.cos(a)*9,d:SH.dmg});snd(1200,.03,'square',.006)}
function laser(dt){const w=3+wl*3;let tg=ens.filter(e=>!e.dead&&Math.abs(e.x-ship.x)<e.r+w&&e.y<ship.y).sort((a,b)=>b.y-a.y);
 let bossIn=boss&&Math.abs(boss.x-ship.x)<44+w&&boss.y<ship.y;
 const dmg=dt*.0075*(wl+1)*SH.dmg;beam=0;
 if(wl<3&&tg.length){tg=[tg[0]];if(bossIn&&boss.y>tg[0].y)tg=[];}
 if(wl<3&&!tg.length&&bossIn){beam=boss.y+20;hitBoss(dmg,true)}
 else{if(wl<3&&tg.length)beam=tg[0].y;for(const e of tg)damage(e,dmg,true);if(wl>=3&&bossIn)hitBoss(dmg,true)}
 humT-=dt;if(humT<=0){humT=120;snd(160+wl*40,.12,'sawtooth',.01)}}
function homing(m,dt,k){m.life-=dt;let t=null,best=1e9;for(const e of ens){if(e.dead)continue;const d=Math.hypot(e.x-m.x,e.y-m.y);if(d<best){best=d;t=e}}if(boss&&Math.hypot(boss.x-m.x,boss.y-m.y)<best)t=boss;
 const sp=Math.min(6.5,Math.hypot(m.vx,m.vy)+.15*k);let a=Math.atan2(m.vy,m.vx);
 if(t){const ta=Math.atan2(t.y-m.y,t.x-m.x);let da=ta-a;while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;a+=clamp(da,-.13*k,.13*k)}
 m.vx=Math.cos(a)*sp;m.vy=Math.sin(a)*sp;m.x+=m.vx*k;m.y+=m.vy*k}
function nextWave(){wave++;waveT=0;spawnQ=[];
 if(wave%5===0){fx.text(CW/2,170,_T_('BOSS !'),'#ff5d8f',32);chord([196,233,277,330],120,.2);spawnQ.push({t:1500,type:'boss'})}
 else{fx.text(CW/2,170,_T_('VAGUE ')+wave,'#7dd3fc',26);snd(440,.2,'triangle',.05,300);const n=6+wave*2;
  for(let i=0;i<n;i++){const r=Math.random();let type=r<.34?'drone':r<.54?'rock':r<.7?'fighter':r<.86?'diver':'shooter';if(wave<2&&(type==='diver'||type==='shooter'))type='drone';if(wave<3&&type==='shooter')type='fighter';
   spawnQ.push({t:500+i*Math.max(260,720-wave*35),type,x:24+Math.random()*(CW-48)})}
  if(wave>=3)for(let k=0;k<Math.min(3,Math.floor((wave-1)/3));k++)spawnQ.push({t:2500+k*4000,type:'cruiser',x:60+Math.random()*(CW-120)});
  if(wave>=2){const f0=40+Math.random()*(CW-200);for(let k=0;k<5;k++)spawnQ.push({t:n*300+k*160,type:'fighter',x:f0+k*28})}
  spawnQ.sort((a,b)=>a.t-b.t)}}
function spawn(s){if(s.type==='boss'){const hp=70+wave*16;boss={x:CW/2,y:-60,hp,max:hp,t:0,ft:1200,ft2:2600,hit:0};return}
 const tier=1+Math.floor(wave/6),rockR=s.r||10+Math.random()*16,
  base={drone:[1,11,100],fighter:[1,8,80],diver:[2,12,150],shooter:[4,13,250],cruiser:[22,24,900],rock:[Math.ceil(rockR/5),rockR,Math.round(rockR*8)]}[s.type];
 const hp=base[0]*tier;
 ens.push({type:s.type,x:s.x,y:s.y||-26,ox:s.x,t:0,hp,mhp:hp,r:base[1],pts:base[2],vx:s.vx||0,vy:s.vy||0,ft:900+Math.random()*1200,ty:s.type==='cruiser'?80:70+Math.random()*120,rot:0,vr:(Math.random()-.5)*.06,hit:0,
  shape:Array.from({length:9},()=>.75+Math.random()*.35),phase:0})}
function behave(e,dt,k){e.t+=dt;
 if(e.type==='drone'){e.y+=1.5*k;e.x=e.ox+Math.sin(e.t*.003+e.ox)*36}
 else if(e.type==='fighter'){e.y+=2.6*k;e.x=e.ox+Math.sin(e.t*.006)*24}
 else if(e.type==='diver'){if(!e.phase){e.y+=2*k;if(e.y>90+e.ox%60){e.phase=1;const a=Math.atan2(ship.y-e.y,ship.x-e.x);e.vx=Math.cos(a)*4.4;e.vy=Math.sin(a)*4.4;snd(700,.12,'triangle',.03,-400)}}else{e.x+=e.vx*k;e.y+=e.vy*k}}
 else if(e.type==='shooter'){if(e.y<e.ty)e.y+=1.6*k;else{e.x+=Math.sin(e.t*.0015)*.8*k;e.ft-=dt;if(e.ft<=0){e.ft=Math.max(700,1600-wave*60);aim(e.x,e.y,3,wave>6?3:1)}}}
 else if(e.type==='cruiser'){if(e.y<e.ty)e.y+=.8*k;else{e.x+=Math.sin(e.t*.0008)*.6*k;e.ft-=dt;if(e.ft<=0){e.ft=1700;for(let i=0;i<5;i++){const a=Math.PI/2+(i-2)*.25;ebul.push({x:e.x,y:e.y+18,vx:Math.cos(a)*2.4,vy:Math.sin(a)*2.4,r:4})}snd(200,.1,'square',.03)}}}
 else{e.x+=e.vx*k;e.y+=(e.vy||1.3)*k;e.rot+=e.vr*k}}
function aim(sx,sy,sp,n){const a=Math.atan2(ship.y-sy,ship.x-sx);for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.22;ebul.push({x:sx,y:sy,vx:Math.cos(b)*sp,vy:Math.sin(b)*sp,r:3.5})}}
function bossAI(dt,k){const b=boss;b.t+=dt;if(b.y<80)b.y+=1.2*k;else b.x=CW/2+Math.sin(b.t*.0011)*(CW/2-56);
 const rage=b.hp<b.max/2;b.ft-=dt;b.ft2-=dt;
 if(b.y>=80&&b.ft<=0){b.ft=rage?700:1100;const n=rage?9:7;for(let i=0;i<n;i++){const a=Math.PI/2+(i-(n-1)/2)*.2;ebul.push({x:b.x,y:b.y+20,vx:Math.cos(a)*2.6,vy:Math.sin(a)*2.6,r:4})}snd(220,.1,'square',.03)}
 if(b.y>=80&&b.ft2<=0){b.ft2=rage?1500:2600;aim(b.x-35,b.y+20,3.6,2);aim(b.x+35,b.y+20,3.6,2)}}
function drop(e){const r=Math.random();pows.push({x:e.x,y:e.y,t:r<.2?'S':r<.38?'L':r<.56?'M':r<.72?'B':r<.88?'X':'+'})}
function damage(e,d,quiet){e.hp-=d;e.hit=quiet?30:70;if(e.hp>0){if(!quiet)snd(500,.03,'square',.015);return}
 e.dead=1;AST.boum(e.x,e.y,e.r);g.score+=e.pts;hud();const col={drone:'#f72585',fighter:'#e63946',diver:'#ffb703',shooter:'#b5179e',cruiser:'#adb5bd',rock:'#adb5bd'}[e.type];
 fx.burst(e.x,e.y,col,e.type==='cruiser'?40:14,e.type==='cruiser'?4:2.8);fx.text(e.x,e.y-8,'+'+e.pts,'#ffe066',e.type==='cruiser'?18:12);snd(e.type==='cruiser'?90:160,e.type==='cruiser'?.4:.15,'sawtooth',.05,-80);
 if(e.type==='cruiser'){shake();buzz(60);drop(e);pows[pows.length-1].t=['S','L','M'][Math.random()*3|0]}
 if(e.type==='rock'&&e.r>14)for(const s of[-1,1])spawn({type:'rock',r:e.r*.58,x:e.x+s*6,y:e.y,vx:s*1.4,vy:1.6});
 if(e.type!=='cruiser'&&Math.random()<.1)drop(e)}
function hitBoss(d,quiet){const b=boss;if(!b)return;b.hp-=d;b.hit=quiet?30:60;if(b.hp>0)return;AST.boum(b.x,b.y,30,7);
 const pts=2500*wave/5;g.score+=pts;hud();for(let i=0;i<5;i++)fx.burst(b.x+(Math.random()-.5)*60,b.y+(Math.random()-.5)*30,['#f72585','#4cc9f0','#ffb703'][i%3],20,4);
 fx.text(b.x,b.y,'+'+pts,'#ffe066',24);flash=.7;shake(true);buzz(200);chord([523,659,784,1047,1319],90,.18);
 pows.push({x:b.x-24,y:b.y,t:['S','L','M'][Math.random()*3|0]},{x:b.x+24,y:b.y,t:'+'});boss=null;ebul=[]}
function hurt(){if(inv>0||shield>0||state!=='play')return;lives--;inv=2000;wl=Math.max(1,wl-1);AST.boum(ship.x,ship.y,lives>0?10:26,lives>0?1:3);fx.burst(ship.x,ship.y,SH.col,20,3);shake(true);buzz(120);snd(120,.4,'sawtooth',.06,-80);
 if(lives<=0){state='over';beam=null;window.__adRound&&window.__adRound();fx.burst(ship.x,ship.y,'#ff9e00',30,4);hud();show('space',_T_('Game over'),_T_('Vague ')+wave+' · '+g.score+_T_(' pts<span class="mb">')+btn('retry',_T_('Rejouer'))+btn('menu',_T_('Vaisseaux'))+'</span>')}}
function getPow(t){const W2={S:'spread',L:'laser',M:'missile'}[t];
 if(W2){if(weapon===W2)wl=Math.min(3,wl+1);else weapon=W2;fx.text(ship.x,ship.y-26,WN[W2]+' '+wl,'#ff8fab',14)}
 else if(t==='B'){shield=7000;fx.text(ship.x,ship.y-26,_T_('BOUCLIER'),'#4cc9f0',14)}
 else if(t==='X'){bombs++;fx.text(ship.x,ship.y-26,_T_('+1 BOMBE'),'#ffd60a',14)}
 else{lives=Math.min(SH.lives+2,lives+1);fx.text(ship.x,ship.y-26,'+1 VIE','#57cc99',14)}chord([784,1047],60,.08);buzz(15)}
function bomb(){if(state!=='play'||paused||bombs<=0){snd(140,.1,'sawtooth',.03);return}bombs--;ebul=[];flash=1;shake(true);buzz(100);snd(70,.7,'sawtooth',.08,-30);
 for(const e of ens.slice())damage(e,8);if(boss)hitBoss(18)}
}

/* ---------- SOCIAL (Firebase : connexion, profil, amis, discussions, classements) ---------- */
{
const root=$('v-social');
const GAMES=[['tong',_T_('Tongkitong'),'pts'],['carnage',_T_('Carnage'),'victoires'],['bblast',_T_('Block Blast'),'pts'],['lizard',_T_('Lézard'),'niv.'],['plat',_T_('Aventure'),'pts'],['snake',_T_('Snake'),'pts'],['g2048i',LANG==='fr'?'2048 infini':'2048 '+_T_('Infini'),'pts'],['g2048goal',LANG==='fr'?'2048 objectif':'2048 '+_T_('Objectif'),'pts'],['blocs',_T_('Blocs'),'pts'],['space',_T_('Astro'),'pts'],['arrows',_T_('Flèches'),'niv.'],['potions',_T_('Fioles'),'niv.'],['race0',_T_('Bolide Campagne'),'m'],['race1',_T_('Bolide Lune'),'m'],['race2',_T_('Bolide Désert'),'m'],['race3',_T_('Bolide Arctique'),'m']].map(([k,l,u])=>[k,l,_T_(u)]);
// Onglet « Jeux » des classements : un jeu, puis ses variantes (jeu, nom, [classement, nom de la variante])
const RKJ=[['tong',_T_('Tongkitong'),[['tong']]],['carnage',_T_('Carnage'),[['carnage']]],['race',_T_('Bolide'),[['race0',_T_('Campagne')],['race1',_T_('Lune')],['race2',_T_('Désert')],['race3',_T_('Arctique')]]],['g2048','2048',[['g2048i',_T_('Infini')],['g2048goal',_T_('Objectif')]]],['snake',_T_('Snake'),[['snake']]],['blocs',_T_('Blocs'),[['blocs']]],['bblast',_T_('Block Blast'),[['bblast']]],['space',_T_('Astro'),[['space']]],['plat',_T_('Aventure'),[['plat']]],['lizard',_T_('Lézard'),[['lizard']]],['arrows',_T_('Flèches'),[['arrows']]],['potions',_T_('Fioles'),[['potions']]]];
const CAPS={tong:20000000,carnage:100000,bblast:5000000,lizard:10000,plat:1000000,snake:4000,blocs:2000000,space:5000000,g2048i:1e7,g2048goal:1e7,arrows:10000,potions:10000,race0:200000,race1:200000,race2:200000,race3:200000};
const STEP={arrows:3,potions:3,lizard:3};
if(!localStorage.getItem('arc_rr'))js('arc_rr',Object.fromEntries(GAMES.map(([k])=>[k,[st.get(k),-1,0]])));
// durée de jeu des records envoyés : [secondes, départ], rien pour un record d'avant la mesure, [0, 0] si le record ne correspond pas à la partie jouée
function rtOf(ks){const o=jl('arc_rr'),d={};for(const k of ks){const r=o[k];if(r&&r[0]!==st.get(k))d[k]=[0,0];else if(r&&r[1]>=0)d[k]=[r[1],r[2]]}return d}
const AVC=['#e63946','#f77f00','#ffd60a','#57cc99','#4cc9f0','#4361ee','#9d4edd','#f72585'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let photos={},phSubs={},cardId=null,on=null,me=null,myP=null,profs={},tab='rank',rankG='all',rankT='sem',rankJ='tong',rankF='all',chatWith=null,status='load',q='',err='',mode='in',pickAv=0,unsubUsers=null,lastWrite=0,wq=Promise.resolve(),syncing=false,syncT=null,myDec=[],privOk=false,unsubPriv=null,decMig=false,accLu=false;
// liste privée des joueurs refusés / bloqués (avant : dans le profil public → déplacée une fois)
function setDec(l){myDec=[...new Set(l)].slice(-500);render();return on.savePriv(me,myDec).catch(e=>{err=errMsg(e);render()})}
function decMigrate(){if(decMig||!privOk||!myP||!(myP.dec||[]).length)return;decMig=true;const l=[...new Set([...myDec,...myP.dec])].slice(-500);on.savePriv(me,l).then(()=>{myDec=l;const p=Object.assign({},myP);delete p.dec;myP=p;profs[me]=p;return save({})}).catch(()=>{}).finally(()=>{decMig=false})}
const hidMsgs=new Set((()=>{try{return JSON.parse(localStorage.getItem('arc_hidmsg')||'[]')}catch(_){return[]}})());
let fAdd=false,fMenu=null,fConf=null;const chats={},subs={},rsubs={},reads={},lastD={},lastR={};let seen={};let calls=null;
let natQ=null;const seenAct=new Set();
function natAction(o){if(!o||!o.action)return;const k=o.action+'|'+(o.callId||o.from)+'|'+(o.t||'');if(seenAct.has(k))return;seenAct.add(k);if(!me||!calls){natQ=o;return}if(o.action==='chat')openFromNotif({type:'msg',from:o.from});else if(o.action==='answer'||o.action==='incoming'){openApp('social');calls.answerById(o.callId,o.action==='answer')}else if(o.action==='classement'){openApp('social');tab='rank';rankG='all';rankT='sem';chatWith=null;cardId=null;render()}else if(o.action==='valider')valideJour()}
// bouton A du widget : la récompense du jour s'ouvre puis se valide toute seule ; si elle est déjà prise sur ce téléphone, on demande au serveur
function valideJour(n){n=n|0;const b=document.querySelector('.dly:not(.out) button');if(b){setTimeout(()=>b.click(),900);return}
 if(dly().d!==today()){if(!n)dailyOnce();if(n<40)setTimeout(()=>valideJour(n+1),400);return}
 walletGet(true).then(w=>{if(w&&w.gd===false)giftClaim();else if(w)toast(_T_('Journée validée. Reviens demain !'))})}
// attend que le compte soit chargé (appli lancée depuis une notif) avant d'ouvrir une partie
function whenOnline(fn,n){n=n|0;if(window.__socOnline&&window.__socOnline())fn();else if(n<80)setTimeout(()=>whenOnline(fn,n+1),250);else fn()}
function openRace(code){whenOnline(()=>{if(window.__c3dBack){try{window.__c3d&&window.__c3d.close&&window.__c3d.close()}catch(_){}}setTimeout(()=>openC3d(String(code)),300)})}
function openP4(id){whenOnline(()=>{openApp('p4');setTimeout(()=>{window.__p4Open&&window.__p4Open(id||'')},60)})}
function openFromNotif(d){if(!d)return;if(d.sender&&!d.from)d=Object.assign({},d,{from:d.sender});if(d.type==='msg'&&d.from){openApp('social');tab='chat';chatWith=d.from;cardId=null;render()}else if(d.type==='friend'){openApp('social');tab='friends';chatWith=null;render()}else if(d.type==='call'){openApp('social')}else if(d.type==='update'){setTimeout(()=>newsOnce(true),400)}else if(d.type==='vote'){setTimeout(()=>{if(window.__voteOpen)window.__voteOpen()},500)}else if(d.type==='eclats'){setTimeout(()=>{if(window.__wheelOpen)window.__wheelOpen()},500)}else if(d.type==='beat'&&d.key){const id=/^g2048/.test(d.key)?'g2048':/^race/.test(d.key)?'race':d.key;setTimeout(()=>openApp(id),300)}else if(d.type==='gmsg'&&d.gid){openApp('social');tab='chat';chatWith='g:'+d.gid;cardId=null;render()}else if(d.type==='duel'){setTimeout(()=>openP4(d.id||''),300)}else if(d.type==='race'&&d.code){openRace(d.code)}else if(d.type==='anniv'){openApp('social');tab='me';chatWith=null;cardId=null;render();ANNIV.cadeau()}else if(d.type==='rappel'){rappelPris(d.k);setTimeout(()=>{if(window.__tmOpen)window.__tmOpen()},500)}}
let pendingOpen=null;try{const qp=new URLSearchParams(location.search);if(qp.get('open'))pendingOpen={type:qp.get('open'),from:qp.get('from')||'',code:qp.get('code')||''}}catch(_){}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.twkOpen)openFromNotif(e.data.twkOpen)});try{seen=JSON.parse(localStorage.getItem('arc_seen')||'{}')}catch(e){}
// Profils : « ins » = les joueurs qui m'ont ajouté (amis et demandes), suivis en direct ; un inconnu est demandé au serveur la première fois
// qu'on l'affiche, puis gardé un jour sur le téléphone. « vus » : joueur → heure de lecture
let ins={},insS={},insX={},insOk=false,insP=null,insT=null,nqT=null;const vus=new Map(),nq=new Set(),cosL=new Set();
let pubs={};try{pubs=JSON.parse(localStorage.getItem('twk_pr')||'{}')}catch(_){}
function pubsUse(){for(const id in pubs){const x=pubs[id];if(Date.now()-x.t>864e5||id===me)continue;vus.set(id,x.t);if(!profs[id])profs[id]=x.p;if(x.c&&!cos[id])cos[id]=x.c}}
function need(id,frais){if(!on||!me||!id||id===me||Date.now()-(vus.get(id)||0)<(frais?60e3:864e5)||!/^[A-Za-z0-9]{2,128}$/.test(id))return;vus.set(id,Date.now());nq.add(id);if(!nqT)nqT=setTimeout(needGo,30)}
async function needGo(){nqT=null;const l=[...nq],moi=me;nq.clear();
 for(let i=0;i<l.length;i+=30){const lot=l.slice(i,i+30),r=await on.api('prof',{u:lot});if(me!==moi)return;if(!r||!r.ok){lot.forEach(id=>vus.delete(id));continue}
  let ami=false;for(const id in r.l){const {p,c,am}=r.l[id];if(!ins[id])profs[id]=p;if(!cosL.has(id))cos[id]=c||{};pubs[id]={t:Date.now(),p,c};if(am&&!ins[id]){insX[id]=ins[id]=p;ami=true}}
  try{const k=Object.keys(pubs).sort((a,b)=>pubs[b].t-pubs[a].t);k.slice(150).forEach(id=>delete pubs[id]);localStorage.setItem('twk_pr',JSON.stringify(pubs))}catch(_){}
  if(ami){subFriends();subPhotos()}render();badge()}}
function gotProf(k,o,fc){
 if(k==='in'){for(const id in insS)if(!o[id]){delete insX[id];delete profs[id];vus.delete(id)}insS=o;ins=Object.assign({},insX,o);Object.assign(profs,o);
  if(!insOk){insOk=true;if(insP){const p=insP;insP=null;clearTimeout(insT);return gotProf('me',...p)}}if(!myP)return}
 else{if(!o&&fc){if(!navigator.onLine){status='off';render()}return}
  if(o&&!insOk){if(!insP)insT=setTimeout(()=>{insOk=true;const p=insP;insP=null;if(p)gotProf('me',...p)},1500);insP=[o,fc];return}
  myP=o?Object.assign({},o):null;if(myP)profs[me]=o;else delete profs[me];const wasOk=status==='ok';status=myP?'ok':'setup';if(myP&&!wasOk){dlyMerge();modCheck();wgt()}}
 decMigrate();subFriends();subPhotos();render();badge();if(myP)syncHook();if(myP&&G.social.onb){G.social.onb=false;try{localStorage.setItem('arc_onb','done')}catch(_){}if(cur==='social'){tab='rank';render();notify(_T_('C’est parti, ')+myP.pseudo+' !',_T_('Ton compte est prêt. Touche « Jouer » en bas pour lancer un jeu.'))}}}
const P=id=>profs[id]||(need(id),{});
const name=id=>P(id).pseudo||_T_('Joueur');
// ---------- Modération : conditions d'utilisation, signaler un joueur, mode muet / suspension ----------
let modSt={m:0,b:false,r:'',cgu:0,ready:false},cguChk=false;
const FLAGR=[['ins',_T_('Insultes ou harcèlement')],['sex',_T_('Contenu sexuel ou choquant')],['hate',_T_('Haine ou menaces')],['scam',_T_('Arnaque ou spam')],['name',_T_('Pseudo, bio ou photo inappropriés')],['minor',_T_('Met un mineur en danger')],['other',_T_('Autre')]];
function cguOk(){let v=0;try{v=+localStorage.getItem('twk_cgu')||0}catch(_){}return Math.max(v,modSt.cgu|0)>=CGU_V}
function cguAccept(){try{localStorage.setItem('twk_cgu',String(CGU_V))}catch(_){}modSt.cgu=CGU_V;if(on&&me)on.api('cgu',{v:CGU_V})}
function cguAsk(){if(document.querySelector('.cguv'))return;if(document.querySelector('.news,#upd,.bugv')){setTimeout(()=>{if(cur==='social'&&status==='ok'&&!cguOk())cguAsk()},1500);return}const d=document.createElement('div');d.className='bugv cguv';
 d.innerHTML=_T_('<div class="bugc"><h3>📜 Conditions d’utilisation</h3><p>Pour discuter et jouer en ligne, accepte les règles de TWIKAP Arcade :</p><ul class="cgul"><li>Pas d’insultes, de harcèlement, de haine ni de menaces.</li><li>Pas de contenu sexuel ou choquant, et rien qui mette un mineur en danger.</li><li>Pas d’arnaque, de spam ni de triche.</li></ul><p class="mut">Tu peux signaler ou bloquer un joueur depuis sa carte ou un message. En cas d’abus : mode muet, suspension ou suppression du compte.</p><div class="pickc"><button class="sbig" data-c="read">Lire les conditions</button><button class="sbig cguok" data-c="yes">J’accepte</button><button class="lnk" data-c="later">Plus tard</button></div></div>');
 document.body.appendChild(d);d.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=b.dataset.c;if(c==='read')openUrl(CGU_URL);else if(c==='yes'){cguAccept();d.remove();notify(_T_('Merci !'),_T_('Bon jeu sur TWIKAP Arcade 🎮'))}else if(c==='later'){d.remove();goHome()}})}
async function modCheck(){if(!on||!me)return;const r=await on.api('modme');if(r&&r.ok){modSt={m:+r.m||0,b:!!r.b,r:r.r||'',cgu:r.cgu|0,sr:!!r.sr,ready:true};if((r.cgu|0)>=CGU_V){try{localStorage.setItem('twk_cgu',String(CGU_V))}catch(_){}}}else modSt.ready=true;if(cur==='social')render()}
const fmtDT=t=>{const d=new Date(t);return d.toLocaleDateString(LOC,{day:'numeric',month:'long'})+_T_(' à ')+d.toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})};
function modBan(){return modSt.b?_T_('🚫 Compte suspendu pour non-respect des conditions d’utilisation'):modSt.m>Date.now()?_T_('🔇 Mode muet jusqu’au ')+fmtDT(modSt.m):modSt.sr?_T_('🏆 Records retirés pour triche : tes nouveaux scores ne sont plus publiés'):''}
function modBlock(){if(modSt.b){notify(_T_('Compte suspendu'),_T_('Ton compte a été suspendu pour non-respect des conditions d’utilisation.'));return true}
 if(modSt.m>Date.now()){notify(_T_('Mode muet'),_T_('Suite à des signalements, tu pourras de nouveau écrire le ')+fmtDT(modSt.m)+'.');return true}
 if(!cguOk()){cguAsk();return true}return false}
// nouveaux comptes : e-mail à confirmer avant d'écrire ou d'appeler
let meMail='',mailT=0;const mailTodo=()=>!!(on&&myP&&on.mailToDo(myP.created));
function mailBlock(){if(!mailTodo())return false;notify(_T_('📧 Confirme ton e-mail'),_T_('Ouvre le lien reçu par e-mail, puis reviens ici. Regarde aussi dans les spams.'));return true}
const mailBar=()=>mailTodo()?'<div class="offb mailb"><span>'+_T_('📧 Confirme ton e-mail pour écrire et appeler : ouvre le lien envoyé à ')+'<b>'+esc(meMail)+'</b></span><button data-act="mailok">'+_T_('C’est fait')+'</button><button data-act="mailre">'+_T_('Renvoyer')+'</button></div>':'';
async function mailVerif(dire){if(!mailTodo()||Date.now()-mailT<3000)return;mailT=Date.now();let ok=false;try{ok=await on.mailCheck()}catch(_){}if(ok){notify(_T_('✅ E-mail confirmé'),_T_('Tu peux écrire et appeler tes amis.'));root.dataset.cw='';render()}else if(dire)notify(_T_('Pas encore confirmé'),_T_('Ouvre le lien reçu par e-mail, puis reviens ici. Regarde aussi dans les spams.'))}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)mailVerif(false)});
function flagAsk(to,mid,gid){chooser(_T_('<h3>🚩 Signaler ')+esc(name(to))+_T_('</h3><p class="mut">Pourquoi ? Ce joueur ne saura pas que c’est toi.</p><div class="pickc">')+FLAGR.map(([k,l])=>'<button class="sbig" data-c="'+k+'">'+l+'</button>').join('')+'</div>',async(c,d)=>{d.remove();
 const r=await on.api('flag',{to,why:c,mid:mid||'',gid:gid||''});if(r&&r.ok){buzz(12);notify(_T_('Merci, c’est envoyé'),_T_('On va regarder. Tu peux aussi bloquer ce joueur depuis sa carte.'))}else notify(_T_('Signalement non envoyé'),(r&&r.error)||_T_('Réessaie plus tard.'))})}
const sc=(id,k)=>((P(id).sc||{})[k])|0;
let cos={},unsubCos=null,wal=null,walAt=0;const SHOPI=Object.fromEntries(SHOP.items.map(i=>[i.id,i]));
// skin de console (onglet Console de la boutique) : classe cs-<id> sur <html>, gardée en local pour l'afficher dès l'ouverture
let csCur=null;const consSet=id=>{const h=document.documentElement,ok=id&&SHOPI[id]&&SHOPI[id].slot==='c';if(csCur===(ok?id:''))return;csCur=ok?id:'';[...h.classList].forEach(c=>{if(c.indexOf('cs-')===0)h.classList.remove(c)});if(ok)h.classList.add('cs-'+id);try{ok?localStorage.setItem('twk_cs',id):localStorage.removeItem('twk_cs')}catch(_){}};
try{consSet(localStorage.getItem('twk_cs')||'')}catch(_){}
// thème de l'appli acheté (slot u) : change la couleur de Social et des fenêtres ; seulement en mode sombre
// (appelées à chaque réponse du serveur : elles ne touchent à la page que si quelque chose change)
let uiCur=null;const uiSet=id=>{const h=document.documentElement,ok=id&&SHOPI[id]&&SHOPI[id].slot==='u',on=(!!ok||h.classList.contains('fnuit'))&&!h.classList.contains('th-light');if(h.classList.contains('uion')!==on)h.classList.toggle('uion',on);if(uiCur===(ok?id:''))return;uiCur=ok?id:'';[...h.classList].forEach(c=>{if(c.indexOf('ui-')===0)h.classList.remove(c)});if(ok)h.classList.add('ui-'+id);try{ok?localStorage.setItem('twk_ui',id):localStorage.removeItem('twk_ui')}catch(_){}};window.__uiRe=()=>uiSet(uiCur||'');
try{uiSet(localStorage.getItem('twk_ui')||'')}catch(_){}
const fxOf=id=>{const f=cos[id]&&cos[id].f;return f&&SHOPI[f]?' fx '+f:''};const banOf=id=>{const b=cos[id]&&cos[id].b;return b&&SHOPI[b]?b:''};
const avFx=(id,sz,f)=>{const ph=photos[id],okp=ph&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(ph),fx=f&&SHOPI[f]&&SHOPI[f].slot==='f'?' fx '+f:'',st='width:'+sz+'px;height:'+sz+'px',c=AVC[(P(id).av|0)%AVC.length],L=esc(name(id).slice(0,1).toUpperCase());
 if(!fx)return okp?'<img class="sav" alt="" style="'+st+'" src="'+ph+'">':'<span class="sav" style="'+st+';background-color:'+c+';font-size:'+Math.round(sz*.45)+'px">'+L+'</span>';
 return '<span class="sav'+fx+'" style="'+st+';--s:'+sz+'px">'+(okp?'<img alt="" src="'+ph+'">':'<b style="background-color:'+c+';font-size:'+Math.round(sz*.45)+'px">'+L+'</b>')+'</span>'};
const av=(id,sz=40)=>avFx(id,sz,(cos[id]&&cos[id].f)||'');
const ncOf=id=>{const n=cos[id]&&cos[id].n;return n&&SHOPI[n]?n:''};
const cosI=(id,k)=>{const v=cos[id]&&cos[id][k],it=v&&SHOPI[v];return it&&it.slot===k?it:null};
// badges : image dessinée (shop/<id>.webp) ; les autres objets gardent leur emblème SVG ou leur emoji
const icH=it=>it.slot==='g'?'<img class="bdgimg" src="shop/'+it.id+'.webp" alt="" draggable="false">':it.ic?'<i class="sig '+it.ic+'"></i>':it.x;
const bdgH=id=>{const it=cosI(id,'g');return it?' <i class="bdg1">'+icH(it)+'</i>':''};
// saison, ligues, clubs, parrainage (plus-ui.js) ; dem = redessine l'écran qui montre ces données
const PLU=plusUi({api:(t,b)=>on.api(t,b),uid:()=>me,on:()=>!!(on&&me&&status==='ok'),esc,nfr:v=>nfr(v),uiImg,av:(id,s)=>av(id,s),nmc:(id,p)=>profs[id]?nmc(id):esc(p||'?'),toast:t=>toast(t),chord,buzz,adm:()=>isAdm(),walletGet:f=>walletGet(f),need:id=>need(id),
 dem:k=>{if(k==='sz'){if(bubOv)bubRender();bubBadge()}else if(cur==='social'&&!chatWith&&(k==='lg'&&tab==='rank'&&rankG==='ligue'||k==='cl'&&tab==='rank'&&rankG==='clubs'||k==='pa'&&tab==='friends'&&fAdd))render()}});
window.__ptsFin=()=>PLU.partie();
const nmc=id=>{const n=ncOf(id);return (n?'<span class="nc '+n+'">'+esc(name(id))+'</span>':esc(name(id)))+bdgH(id)};
/* effets d'envoi de message et sons perso */
const SFX={s_hearts:{e:['💖','💕','💗','💘'],m:'rise',n:16},s_confetti:{e:['🎉','🎊','✨'],m:'burst',n:26},s_stars:{e:['⭐','🌟','✨'],m:'burst',n:20},s_fire:{e:['🔥'],m:'rise',n:18},
 s_money:{e:['💎'],m:'rain',n:24},s_bolt:{e:['⚡'],m:'burst',n:12,fl:'#a5f3fc'},s_firework:{e:['🎆','🎇','✨','💥'],m:'burst',n:32,fl:'#fde04788'},s_rocket:{e:['✨','💫','⭐'],m:'rocket',n:14},s_founder:{e:['⚜️','✨','⚜️','💛'],m:'royal',n:30,fl:'#fde04755'},s_cofounder:{e:['@','✨','@','💛'],m:'royal',n:30,fl:'#fde04755',ic:'cofo'}};
function playSendFx(id){const c=SFX[id];if(!c||document.hidden)return;const L=document.createElement('div');L.className='sfx';document.body.appendChild(L);const W=innerWidth,H=innerHeight,R=Math.random;
 if(c.fl){const f=document.createElement('b');f.className='sfl';f.style.background=c.fl;L.appendChild(f)}
 if(c.m==='rocket'){const r=document.createElement('i');r.className='srk';r.textContent='🚀';L.appendChild(r)}
 if(c.m==='royal'){const g=document.createElement('b');g.className='srg';L.appendChild(g);const r=document.createElement('i');r.className='srl';if(c.ic)r.innerHTML='<i class="sig '+c.ic+'"></i>';else r.textContent='⚜️';L.appendChild(r)}
 for(let k=0;k<c.n;k++){const e=document.createElement('i'),em=c.e[k%c.e.length];if(em==='@'&&c.ic)e.innerHTML='<i class="sig '+c.ic+'"></i>';else e.textContent=em;let x0,y0,dx,dy,dl=R()*.35;
  if(c.m==='rise'){x0=W*(.15+R()*.7);y0=H*.82;dx=(R()-.5)*90;dy=-H*(.35+R()*.3)}
  else if(c.m==='rain'){x0=R()*W;y0=-40;dx=(R()-.5)*60;dy=H*(.6+R()*.4);dl=R()*.6}
  else if(c.m==='royal'){x0=R()*W;y0=-40;dx=(R()-.5)*80;dy=H*(.7+R()*.4);dl=.2+R()*.8}
  else if(c.m==='rocket'){x0=W*.12+k*W*.05;y0=H*.85-k*H*.045;dx=(R()-.5)*50;dy=40+R()*40;dl=.04*k}
  else{const a=R()*Math.PI*2,v=90+R()*Math.min(W,H)*.32;x0=W/2;y0=H*.55;dx=Math.cos(a)*v;dy=Math.sin(a)*v-40}
  e.style.cssText='left:'+x0+'px;top:'+y0+'px;--dx:'+dx.toFixed(0)+'px;--dy:'+dy.toFixed(0)+'px;--r:'+((R()-.5)*120).toFixed(0)+'deg;font-size:'+(18+R()*16).toFixed(0)+'px;animation-delay:'+dl.toFixed(2)+'s';e.className='sp '+c.m;L.appendChild(e)}
 setTimeout(()=>L.remove(),c.m==='royal'?3300:2600)}
const OSND={o_coin:()=>{snd(988,.07,'square',.05);setTimeout(()=>snd(1319,.18,'square',.05),70)},o_bubble:()=>snd(300,.12,'sine',.08,700),o_laser:()=>snd(1500,.22,'sawtooth',.04,-1300),
 o_arcade:()=>chord([523,659,784,1047],55,.07),o_bell:()=>{snd(1568,.4,'sine',.06);setTimeout(()=>snd(2093,.5,'sine',.04),90)},o_power:()=>[262,330,392,523,659,784,1047].forEach((f,i)=>setTimeout(()=>snd(f,.06,'square',.04),i*40)),
 o_fanfare:()=>{chord([523,523,523],110,.09);setTimeout(()=>snd(698,.32,'square',.05),360);setTimeout(()=>snd(880,.4,'square',.05),560)},o_founder:()=>{chord([392,523,659,784],90,.08);setTimeout(()=>chord([1047,1319],60,.06),420);setTimeout(()=>snd(1568,.55,'triangle',.045),560);setTimeout(()=>snd(2093,.7,'sine',.035),700)}};
OSND.o_cofounder=OSND.o_founder;
const playO=id=>{const f=OSND[id];if(f){f();return true}return false};
function sentFx(){const o=cosI(me,'o');if(!(o&&playO(o.id)))snd(880,.05,'triangle',.03);const x=cosI(me,'s');if(x)playSendFx(x.id)}
const fxLast={};window.__sndFrom=f=>{const o=cosI(f,'o');return !!(o&&playO(o.id))};
const rar=p=>p>=20000?[_T_('Mythique'),'#fde047']:p>=4000?[_T_('Légendaire'),'#f97316']:p>=1500?[_T_('Épique'),'#a855f7']:p>=600?[_T_('Rare'),'#22d3ee']:[_T_('Commun'),'#94a3b8'];
const ttlChip=t=>t&&SHOPI[t]?'<span class="ttl '+t+'" style="--rc:'+rar(SHOPI[t].price)[1]+'">'+esc(SHOPI[t].name)+(SHOPI[t].ic?' <i class="sig '+SHOPI[t].ic+'"></i>':'')+'</span>':'';
const ttlOf=id=>ttlChip(cos[id]&&cos[id].t);
const friends=()=>myP?(myP.out||[]).filter(f=>ins[f]):[];
const incoming=()=>myP?Object.keys(ins).filter(id=>id!==me&&!(myP.out||[]).includes(id)&&!myDec.includes(id)):[];
const outgoing=()=>myP?(myP.out||[]).filter(f=>!ins[f]):[];
const isG=f=>String(f).startsWith('g:');
let groups={},gUnsub=null;const gsubs={};
const unread=f=>(chats[f]||[]).filter(m=>(isG(f)?m.from!==me&&!m.del:m.from===f)&&m.t>(seen[f]||0)).length;
const n9=n=>n>9?'9+':n; // pastilles : « 9+ » au-delà de 9 (seuls les 12 derniers messages d'une conversation fermée sont chargés)
const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const ERR={'auth/invalid-credential':_T_('E-mail ou mot de passe incorrect.'),'auth/wrong-password':_T_('Mot de passe incorrect.'),'auth/user-not-found':_T_('Aucun compte avec cet e-mail.'),'auth/email-already-in-use':_T_('Un compte existe déjà avec cet e-mail : connecte-toi.'),'auth/weak-password':_T_('Mot de passe trop court (6 caractères minimum).'),'auth/invalid-email':_T_('Adresse e-mail invalide.'),'auth/operation-not-allowed':_T_('Ce mode de connexion n’est pas encore activé dans Firebase.'),'auth/unauthorized-domain':_T_('Ce site n’est pas encore autorisé dans Firebase (domaines autorisés).'),'auth/popup-closed-by-user':_T_('Connexion annulée.'),'auth/network-request-failed':_T_('Pas de connexion internet.'),'auth/too-many-requests':_T_('Trop d’essais : attends quelques minutes.'),'UNIMPLEMENTED':_T_('La connexion Google n’est pas encore activée dans l’appli : utilise l’e-mail pour l’instant.'),'permission-denied':_T_('Action refusée par le serveur (règles de sécurité).'),'auth/user-disabled':_T_('Ce compte a été suspendu pour non-respect des conditions d’utilisation.')};
const errMsg=e=>ERR[e&&e.code]||(e&&e.message&&/not implemented/i.test(e.message)?ERR.UNIMPLEMENTED:_T_('Erreur : ')+esc((e&&(e.code||e.message))||e));
function save(patch){if(!on||!me)return Promise.resolve();
 myP=Object.assign({},myP||{},patch);profs[me]=myP;render();badge();
 wq=wq.then(async()=>{const w=lastWrite+2600-Date.now();if(w>0)await new Promise(r=>setTimeout(r,w));lastWrite=Date.now();await on.saveProfile(me,myP)})
  .catch(e=>{err=errMsg(e);render()});return wq}
// Défis : quand je dépasse le record d'un ami, il reçoit une notif « viens te venger »
function beatCheck(before){try{if(!on||!me)return;const fr=friends(),now=Date.now();let sent=JSON.parse(localStorage.getItem('arc_beat')||'{}');const per={};
 for(const [k,nm] of GAMES){const old=before[k]||0,nw=Math.min(st.get(k),CAPS[k]);if(nw<=old)continue;
  for(const f of fr){const fs=sc(f,k);if(fs>0&&fs>=old&&fs<nw){const kk=f+'|'+k;if(sent[kk]&&now-sent[kk]<6*3600e3)continue;sent[kk]=now;(per[f]=per[f]||[]).push([k,nm,nw])}}}
 const fs=Object.keys(per);if(!fs.length)return;for(const kk in sent)if(now-sent[kk]>864e5)delete sent[kk];localStorage.setItem('arc_beat',JSON.stringify(sent));
 for(const f of fs.slice(0,6)){const [k,nm,v]=per[f][0];on.push('beat',f,{key:k,game:nm,score:nfr(v),more:per[f].length-1})}
 const f0=fs[0],[,nm0]=per[f0][0];setTimeout(()=>notify(_T_('🏆 Record battu !'),_T_('Tu as dépassé ')+name(f0)+(fs.length>1?_T_(' et ')+(fs.length-1)+_T_(fs.length>2?' autres':' autre'):'')+_T_(' à ')+nm0+_T_('. Ils sont prévenus 😈')),600)}catch(_){}}
async function pushBests(){if(syncing||!myP)return;syncing=true;beatCheck(Object.assign({},myP.sc||{}));const nk=new Set();
 try{for(let i=0;i<300;i++){const s=Object.assign({},myP.sc||{});let ch=false;
  for(const [k] of GAMES){const tgt=Math.min(st.get(k),CAPS[k]),c=s[k]||0;if(tgt>c){s[k]=STEP[k]?Math.min(tgt,c+STEP[k]):tgt;ch=true;nk.add(k)}}
  if(!ch)break;await save({sc:s})}if(nk.size){on.api('lbme',{k:[...nk],d:rtOf(nk)});for(const k of nk)if(RTL.has(k))rt[k]=[0,st.get(k)]}}finally{syncing=false;lvlUp()}}
syncHook=()=>{clearTimeout(syncT);syncT=setTimeout(pushBests,1500)};
// Classements « tout le monde » : les 50 premiers sont préparés par le serveur ; les derniers reçus restent visibles hors ligne
const lbs={},lbW=new Set();try{Object.assign(lbs,JSON.parse(localStorage.getItem('twk_lb')||'{}'));for(const g in lbs)lbs[g].at=0}catch(_){}
// joueur reçu du serveur (classement, recherche) : pseudo, couleur et effets, en attendant son vrai profil
const pSee=x=>{if(x.u!==me&&!profs[x.u])profs[x.u]={pseudo:x.p,av:x.a};if(x.c&&!cos[x.u])cos[x.u]=x.c;return x.u};
function lbGet(g){const c=lbs[g];if(!on||!me||cur!=='social'||lbW.has(g)||(c&&Date.now()-c.at<60e3))return;lbW.add(g);
 on.api('lb',g==='all'?{g}:{g,v:sc(me,g)}).then(r=>{lbW.delete(g);if(r&&r.ok){lbs[g]={at:r.more?0:Date.now(),l:r.l,n:r.n||(c&&c.n)||0,me:r.me||0,mv:r.mv||0,fin:r.fin||'',u:me};try{localStorage.setItem('twk_lb',JSON.stringify(lbs))}catch(_){}}else lbs[g]=Object.assign({l:[],ko:1},c,{at:Date.now()-50e3});if(tab==='rank')render()})}
function lbRows(g){if(g==='sem'){const s=lbs.sem;if(!s||s.fin<=clockNow(Date.now()).day)return[];const r=s.l.map(x=>({id:pSee(x),v:x.v,cc:x.c&&x.c.cc||''}));if(s.me>r.length&&s.u===me)r.push({id:me,v:s.mv,p:s.me,cc:wal&&wal.cc||''});return r}
 const cc=(wal&&wal.cc)||'',pays=rankF==='cc',l=((lbs[g]||{}).l||[]).map(x=>({id:pSee(x),v:x.v,cc:x.u===me?cc:x.c&&x.c.cc||''}));if(g==='all')return l.filter(x=>!pays||cc&&x.cc===cc).slice(0,50);
 const v=sc(me,g);let r=l.filter(x=>x.id!==me);if(v>0&&(l.length<100||v>=r[r.length-1].v))r.push({id:me,v,cc});r.sort((a,b)=>b.v-a.v);if(pays)return r.filter(x=>cc&&x.cc===cc).slice(0,50);
 const i=r.findIndex(x=>x.id===me),moi=i>=50?{...r[i],p:i+1}:null,p=lbs[g]||{};r.length=Math.min(50,r.length);if(moi)r.push(moi);else if(i<0&&v>0&&p.me>50&&p.u===me)r.push({id:me,v,cc,p:p.me});return r}
const fois=w=>w&&w.gx?'×'+(w.gx/10).toLocaleString(LOC):'';
function semTxt(){const s=lbs.sem,n=wal?wal.gd?wal.gs:wal.gs-1:0;return '<p class="mut tiny center">'+(n>0?'🔥 <b>'+_T_('Série de ')+n+_T_(n>1?' jours':' jour')+' · '+fois(wal)+'</b><br>':'')+_T_('Valider ta journée rapporte 10 points, multipliés par ta série (×2 au plus). Les parties, les records et la roue comptent aussi.')+(s&&s.fin?'<br>'+_T_('Finit dans la nuit du {0}',new Date(Date.parse(s.fin+'T12:00:00')-864e5).toLocaleDateString(LOC,{weekday:'long',day:'numeric'})):'')+'</p>'}
function rankPts(ids){const pts={};for(const id of ids)pts[id]=0;for(const [k] of GAMES){const l=ids.filter(id=>sc(id,k)>0).sort((a,b)=>sc(b,k)-sc(a,k));l.forEach((id,i)=>{pts[id]+=Math.max(10,100-10*i)})}return pts}
function badge(){const n=incoming().length+friends().reduce((a,f)=>a+unread(f),0)+Object.keys(groups).reduce((a,g)=>a+unread('g:'+g),0);const b=$('sbadge');if(b){b.textContent=n9(n);b.style.display=n?'grid':'none'}}
// ----- Groupes de discussion -----
const gName=f=>(groups[String(f).slice(2)]||{}).n||_T_('Groupe');
const gAv=(f,sz=40)=>{const g=groups[String(f).slice(2)]||{m:[]};const ids=(g.m||[]).filter(u=>u!==me).slice(0,2);return '<span class="gav" style="width:'+sz+'px;height:'+sz+'px">'+(ids.length?ids.map(u=>av(u,Math.round(sz*.66))).join(''):'👥')+'</span>'};
function subGrp(k){const vieux=gsubs[k];gsubs[k]=on.watchChat(me,k,list=>{const prev=unread(k);chats[k]=list;if(chatWith!==k&&unread(k)>prev&&st.get('msgsnd')!==2)msgSound((list[list.length-1]||{}).from);if(chatWith===k)updMsgs();else render();badge()},()=>{},pleins.has(k)?60:CHN);if(vieux)vieux()}
function subGroups(){if(gUnsub||!on||!me||!on.watchGroups)return;gUnsub=on.watchGroups(me,l=>{if(!l)return;const ids=new Set(l.map(g=>g.id));groups={};for(const g of l)groups[g.id]=g;
 for(const g of l)if(!gsubs['g:'+g.id])subGrp('g:'+g.id);
 for(const k in gsubs)if(!ids.has(k.slice(2))){try{gsubs[k]()}catch(_){}delete gsubs[k];delete chats[k];pleins.delete(k);if(chatWith===k)chatWith=null}
 render();badge()})}
// prévient le destinataire (ami) ou tous les membres (groupe)
function notifyConv(to,text){if(isG(to)){const g=groups[to.slice(2)];if(!g)return;for(const u of g.m)if(u!==me)on.push('gmsg',u,{gid:g.id,text})}else on.push('msg',to,{text})}
function newGroupUI(){const fr=friends();if(fr.length<2){notify(_T_('Groupe'),_T_('Il te faut au moins 2 amis pour créer un groupe.'));return}
 const d=chooser(_T_('<h3>👥 Nouveau groupe</h3><label class="lab">Nom du groupe<input id="g-name" maxlength="24" placeholder="Ex : Les bolides" autocomplete="off"></label><p class="mut tiny">Choisis 2 amis ou plus (11 max) :</p><div class="gpick">')+fr.slice(0,40).map(f=>'<label><input type="checkbox" value="'+f+'">'+av(f,30)+'<span>'+nmc(f)+'</span></label>').join('')+_T_('</div><button class="sbig" data-c="mk">Créer le groupe</button>'),async(c,dd)=>{if(c!=='mk')return;
  const sel=[...dd.querySelectorAll('.gpick input:checked')].map(i=>i.value).slice(0,11),nm=(dd.querySelector('#g-name').value||'').trim()||sel.map(name).slice(0,3).join(', ');
  if(sel.length<2){notify(_T_('Groupe'),_T_('Coche au moins 2 amis.'));return}
  try{const ref=await on.newGroup(me,nm.slice(0,24),[me,...sel]);groups[ref.id]={id:ref.id,n:nm.slice(0,24),m:[me,...sel],o:me};dd.remove();tab='chat';chatWith='g:'+ref.id;render();for(const u of sel)on.push('gmsg',u,{gid:ref.id,text:_T_('t’a ajouté au groupe « ')+nm.slice(0,24)+' »'})}catch(x){notify(_T_('Groupe impossible'),errMsg(x))}})}
// code du parrain : enregistré par le serveur, et une demande d'ami part en même temps
const parC=()=>{try{const c=(localStorage.getItem('twk_ami')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);return c?'#'+c:''}catch(_){return ''}};
async function parrain(code){const r=await PLU.parrainCode(code);if(!r)toast(_T_('Le code ami fait 6 caractères'));else if(!r.ok)toast(r.error||_T_('Erreur, réessaie.'));else{toast(_T_('🎁 Parrain enregistré : {0}',r.p));if(r.u&&myP&&!(myP.out||[]).includes(r.u)){await save({out:[...new Set([...(myP.out||[]),r.u])].slice(-200)});on.push('friend',r.u);setTimeout(subFriends,300)}}}
function groupMenu(k){const g=groups[k.slice(2)];if(!g)return;const chef=(g.m.includes(g.o)?g.o:g.m[0])===me,fr=friends().filter(f=>!g.m.includes(f));
 chooser('<h3>👥 '+esc(g.n)+'</h3><p class="mut tiny">'+g.m.length+_T_(' membres</p><div class="gmem">')+g.m.map(u=>'<div>'+av(u,30)+'<span>'+esc(u===me?_T_('Toi'):name(u))+(u===g.o?_T_(' · créateur'):'')+'</span>'+(chef&&u!==me?'<button class="gkick" data-c="k:'+u+'">'+_T_('Retirer')+'</button>':'')+'</div>').join('')+'</div>'+
  _T_('<label class="lab">Renommer<input id="g-ren" maxlength="24" value="')+esc(g.n)+_T_('"></label><button class="sbig" data-c="ren">Enregistrer le nom</button>')+
  (fr.length&&g.m.length<12?_T_('<p class="mut tiny">Ajouter :</p><div class="gpick">')+fr.slice(0,30).map(f=>'<label><input type="checkbox" value="'+f+'">'+av(f,30)+'<span>'+nmc(f)+'</span></label>').join('')+_T_('</div><button class="sbig" data-c="add">Ajouter au groupe</button>'):'')+
  '<div id="g-club"></div>'+_T_('<button class="sbig danger" data-c="leave">🚪 Quitter le groupe</button>'),async(c,dd,b)=>{
  try{if(c.startsWith('k:')){if(!b.dataset.ok){b.dataset.ok='1';b.textContent=_T_('Sûr ?');return}b.disabled=true;const r=await on.api('grp',{op:'kick',g:g.id,u:c.slice(2)});if(r&&r.ok){b.closest('div').remove()}else{b.disabled=false;notify(_T_('Groupe'),_TR_((r&&r.error)||'Erreur, réessaie'))}}
   else if(c==='ren'){const n=(dd.querySelector('#g-ren').value||'').trim();if(n){await on.setGroup(g.id,{n:n.slice(0,24)});dd.remove()}}
   else if(c==='add'){const sel=[...dd.querySelectorAll('.gpick input:checked')].map(i=>i.value);if(!sel.length)return;await on.addGroup(g.id,sel);for(const u of sel)on.push('gmsg',u,{gid:g.id,text:_T_('t’a ajouté au groupe')});dd.remove()}
   else if(c==='leave'){await on.setGroup(g.id,{m:g.m.filter(u=>u!==me)});dd.remove();chatWith=null;render()}}catch(x){notify(_T_('Groupe'),errMsg(x))}})}
// ----- Niveau de joueur, succès et récompense du jour -----
const XREF={tong:200000,carnage:40,bblast:50000,lizard:80,plat:40000,snake:1200,g2048i:60000,g2048goal:50000,blocs:80000,space:150000,arrows:80,potions:80,race0:4000,race1:4000,race2:4000,race3:4000};
const stats={},statsReq={};
const nfr=v=>Math.round(v).toLocaleString(LOC);
const lvlOf=x=>Math.floor(Math.sqrt(Math.max(0,x)/40))+1,lvlXp=l=>40*(l-1)*(l-1);
function xpOf(id){const s=P(id).sc||{},t=stats[id]||{};let x=0;for(const k in XREF){const v=Math.max(0,+s[k]||0);if(v>0)x+=100+Math.round(900*Math.min(1,Math.log10(1+v)/Math.log10(1+XREF[k])))}return x+(t.b|0)+(t.p4|0)*40}
const BADGES=[['🐍',_T_('Charmeur'),_T_('300 pts à Snake'),id=>sc(id,'snake')>=300],['🧱',_T_('Maçon'),_T_('10 000 pts à Blocs'),id=>sc(id,'blocs')>=1e4],['🚀',_T_('As de l’espace'),_T_('20 000 pts à Astro'),id=>sc(id,'space')>=2e4],['🔢',_T_('Fusionneur'),_T_('10 000 pts à 2048'),id=>sc(id,'g2048i')>=1e4],['💥',_T_('Démolisseur'),_T_('5 000 pts à Block Blast'),id=>sc(id,'bblast')>=5e3],['🏹',_T_('Archer'),_T_('Niveau 20 à Flèches'),id=>sc(id,'arrows')>=20],['🧪',_T_('Alchimiste'),_T_('Niveau 20 à Fioles'),id=>sc(id,'potions')>=20],['🦎',_T_('Gecko'),_T_('Niveau 20 à Lézard'),id=>sc(id,'lizard')>=20],['🍄',_T_('Aventurier'),_T_('5 000 pts à Aventure'),id=>sc(id,'plat')>=5e3],['🏔️',_T_('Grimpeur'),_T_('1 000 m à Bolide'),id=>['race0','race1','race2','race3'].some(k=>sc(id,k)>=1000)],['🩴',_T_('Tueur de tong'),_T_('20 000 pts à Tongkitong'),id=>sc(id,'tong')>=2e4],['🔥',_T_('Premier sang'),_T_('1 victoire à Carnage'),id=>sc(id,'carnage')>=1],['👑',_T_('Roi du bitume'),_T_('10 victoires à Carnage'),id=>sc(id,'carnage')>=10],['🔴',_T_('Stratège'),_T_('5 victoires à Puissance 4'),id=>((stats[id]||{}).p4|0)>=5],['📅',_T_('Fidèle'),_T_('7 jours d’affilée'),id=>((stats[id]||{}).sm|0)>=7],['🤝',_T_('Bande de potes'),'3 amis',id=>(P(id).out||[]).length>=3],['⭐',_T_('Vétéran'),'Niveau 10',id=>lvlOf(xpOf(id))>=10]];
const lvlChip=id=>'<span class="lvl">⭐'+lvlOf(xpOf(id))+'</span>';
function ensureStats(ids){const l=[].concat(ids).filter(id=>!stats[id]&&!statsReq[id]);if(!on||!l.length)return;l.forEach(id=>{statsReq[id]=1});on.getMany('stats',l).then(o=>{l.forEach(id=>{stats[id]=o[id]||{}});render()}).catch(()=>l.forEach(id=>{delete statsReq[id]}))}
function xpCard(id){const x=xpOf(id),l=lvlOf(x),a=lvlXp(l),b=lvlXp(l+1),pc=Math.round((x-a)/(b-a)*100),got=BADGES.filter(bd=>bd[3](id));
 return _T_('<div class="xpc"><div class="xph"><b>⭐ Niveau ')+l+'</b><span>'+nfr(x)+' XP</span></div><div class="xpb"><i style="width:'+pc+_T_('%"></i></div><small>Encore ')+nfr(b-x)+_T_(' XP pour le niveau ')+(l+1)+'</small>'+
  _T_('<h4>Succès · ')+got.length+'/'+BADGES.length+'</h4><div class="bdgg">'+BADGES.map(bd=>{const ok=bd[3](id);return '<div class="'+(ok?'on':'')+'" title="'+esc(bd[2])+'"><i>'+bd[0]+'</i><b>'+esc(bd[1])+'</b><small>'+esc(bd[2])+'</small></div>'}).join('')+'</div></div>'}
// récompense du jour (marche aussi sans compte ; synchronisée avec le profil quand on est connecté)
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const yday=()=>{const d=new Date(Date.now()-864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function dly(){try{return Object.assign({d:'',s:0,sm:0,b:0},JSON.parse(localStorage.getItem('arc_daily')||'{}'))}catch(_){return{d:'',s:0,sm:0,b:0}}}
function dlySave(o){try{localStorage.setItem('arc_daily',JSON.stringify(o))}catch(_){}if(on&&me){const p4=+localStorage.getItem('arc_p4w')||0;stats[me]=Object.assign({},stats[me]||{},{b:o.b,s:o.s,d:o.d,sm:o.sm,p4});on.saveStats(me,{b:o.b,s:o.s,d:o.d,sm:o.sm,p4}).catch(()=>{})}}
function dlyMerge(){if(!on||!me)return;on.getStats(me).then(v=>{const o=dly();if(v){o.b=Math.max(o.b,v.b|0);o.sm=Math.max(o.sm,v.sm|0);if((v.d||'')>o.d){o.d=v.d;o.s=v.s|0}try{const p4=Math.max(+localStorage.getItem('arc_p4w')||0,v.p4|0);localStorage.setItem('arc_p4w',p4)}catch(_){}}stats[me]=Object.assign({},v||{},{b:o.b,s:o.s,d:o.d,sm:o.sm,p4:+localStorage.getItem('arc_p4w')||0});try{localStorage.setItem('arc_daily',JSON.stringify(o))}catch(_){}if(!v||(v.b|0)!==o.b||(v.d||'')!==o.d)dlySave(o);render();dailyOnce()})}
const DREW=k=>({xp:40+10*Math.min(k,10)*(k%7===0?2:1),c3:(150+50*Math.min(k,7))*(k%7===0?2:1),tk:(100+40*Math.min(k,7))*(k%7===0?2:1)});
function addMoney(key,n,def){try{const s0=JSON.parse(localStorage.getItem(key)||'null')||{money:def|0};s0.money=(s0.money|0)+n;localStorage.setItem(key,JSON.stringify(s0))}catch(_){}}
let dlyW=0;
function dailyOnce(){const sp=$('splash');if(sp&&!sp.classList.contains('hide')){setTimeout(dailyOnce,300);return}const o=dly();let nw='';try{nw=localStorage.getItem('arc_news')||''}catch(_){}if(o.d===today()||document.querySelector('.news,.dly')||nw!==NEWS.id)return;if(on&&me&&!wal&&!dlyW){dlyW=1;walletGet(true).then(()=>dailyOnce());return}const k=o.d===yday()?o.s+1:1,r=DREW(k);
 const d=document.createElement('div');d.className='news dly';d.innerHTML=_T_('<div class="newsc"><h3>🎁 Récompense du jour</h3><p class="mut2">Série : <b>')+k+_T_(k>1?' jours':' jour')+'</b>'+(k%7===0?_T_(' · <b>bonus x2 !</b>'):_T_(' · reviens demain pour plus'))+'</p><div class="dlyd">'+[1,2,3,4,5,6,7].map(i=>{const n=k-((k-1)%7)+i-1;return '<i class="'+(n<k?'ok':n===k?'now':'')+'">'+(i===7?'🎁':'J'+n)+'</i>'}).join('')+'</div><div class="dlyr"><span>⭐ +'+r.xp+' XP</span><span>🏎️ +'+r.c3+' $ Carnage</span><span>🩴 +'+r.tk+' $ Tongkitong</span>'+(on&&me?(wal&&wal.gd===false&&navigator.onLine?'<span class="dgem">💎 +'+wal.gn+_T_(' Éclats')+(wal.gx>10?' <b class="xser">'+fois(wal)+'</b>':'')+'</span>':''):_T_('<span class="dgem off">💎 Crée ton compte pour gagner aussi des Éclats</span>'))+_T_('</div><button>Récupérer</button></div>');
 d.querySelector('button').onclick=()=>{const o2=dly();if(o2.d===today()){d.remove();return}o2.s=k;o2.sm=Math.max(o2.sm,k);o2.d=today();o2.b+=r.xp;dlySave(o2);addMoney('arc_c3d',r.c3,600);addMoney('arc_tong',r.tk,0);if(on&&me)giftClaim(true);chord([523,659,784,1047],70,.12);buzz(40);d.classList.add('out');setTimeout(()=>d.remove(),250);render();lvlUp()};
 document.body.appendChild(d)}
function lvlUp(){if(!myP)return;const l=lvlOf(xpOf(me)),o=+localStorage.getItem('arc_lvl')||0;if(o&&l>o)setTimeout(()=>{notify(_T_('⭐ Niveau ')+l+' !',_T_('Bravo, tu passes au niveau ')+l+_T_('. Regarde tes succès dans ton profil.'));chord([659,784,1047,1319],70,.12)},400);try{localStorage.setItem('arc_lvl',l)}catch(_){}}
window.__daily=()=>dailyOnce();window.__p4Win=()=>{try{const n=(+localStorage.getItem('arc_p4w')||0)+1;localStorage.setItem('arc_p4w',n);if(on&&me){stats[me]=Object.assign({},stats[me]||{},{p4:n});on.saveStats(me,{p4:n}).catch(()=>{})}lvlUp()}catch(_){}};
// ----- Présence des amis : en ligne, en jeu, vu pour la dernière fois -----
let pres={},presWs=null,presT=0,presPing=0,presAct='',presKey='';
function agoTxt(t){const d=Date.now()-t;if(d<60e3)return _T_('à l’instant');if(d<3600e3)return _T_('il y a {0} min',Math.floor(d/60e3));const D=new Date(t),N=new Date(),hh=D.toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'});if(D.toDateString()===N.toDateString())return _T_('aujourd’hui à ')+hh;if(D.toDateString()===new Date(N-864e5).toDateString())return _T_('hier à ')+hh;return _T_('le {0}',D.toLocaleDateString(LOC,{day:'numeric',month:'short'}))}
const presTxt=id=>{const p=pres[id];if(!p)return '';if(p.on)return p.act?_T_('🎮 Joue à ')+p.act:_T_('En ligne');return p.seen?_T_('Vu {0}',agoTxt(p.seen)):''};
const pdot=id=>'<i class="pdot'+(pres[id]&&pres[id].on?' on':'')+'" data-pdot="'+id+'"></i>';
const ptx=(id,def)=>{const t=presTxt(id);return '<em class="ptx'+(pres[id]&&pres[id].on?' on':'')+'" data-ptx="'+id+'" data-def="'+esc(def||'')+'">'+esc(t||def||'')+'</em>'};
function paintPres(){root.querySelectorAll('[data-pdot]').forEach(e=>{e.classList.toggle('on',!!(pres[e.dataset.pdot]&&pres[e.dataset.pdot].on))});root.querySelectorAll('[data-ptx]').forEach(e=>{const id=e.dataset.ptx;e.textContent=presTxt(id)||e.dataset.def||'';e.classList.toggle('on',!!(pres[id]&&pres[id].on))})}
async function presConnect(){clearTimeout(presT);if(presWs||!on||!me||status!=='ok'||document.hidden||!navigator.onLine)return;let base='',tok='';try{base=await on.pushBase();tok=await on.idToken()}catch(_){}if(!base||!tok||presWs||!me)return;
 let ws;try{ws=new WebSocket(base.replace(/^http/,'ws').replace(/\/$/,'')+'/presence'+(st.get('hideon')===1?'?h=1':''),['twk',tok])}catch(_){return}presWs=ws;presKey='';
 ws.onopen=()=>{presSub();if(presAct)ws.send(JSON.stringify({t:'act',g:presAct}));clearInterval(presPing);presPing=setInterval(()=>{try{ws.send('ping')}catch(_){}},40000)};
 ws.onmessage=e=>{if(e.data==='pong')return;let d;try{d=JSON.parse(e.data)}catch(_){return}if(d.t==='all'){pres=d.s||{};paintPres()}else if(d.t==='p'){const o=pres[d.u]||{};pres[d.u]={on:d.on,act:d.act||'',seen:d.seen||o.seen};paintPres()}};
 ws.onclose=()=>{if(presWs!==ws)return;presWs=null;clearInterval(presPing);if(!document.hidden&&me)presT=setTimeout(presConnect,8000)}}
function presSub(){const ids=friends().slice(0,200),k=ids.join(',');if(presWs&&presWs.readyState===1&&k!==presKey){presKey=k;presWs.send(JSON.stringify({t:'sub',ids}))}}
function presClose(){clearTimeout(presT);clearInterval(presPing);const w=presWs;presWs=null;presKey='';try{w&&w.close()}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)presClose();else presConnect()});
window.addEventListener('online',()=>presConnect());
window.__presAct=g=>{presAct=g||'';if(presWs&&presWs.readyState===1)presWs.send(JSON.stringify({t:'act',g:presAct}))};
window.__presReconnect=()=>{presClose();presConnect()};
setInterval(()=>{if(!document.hidden)paintPres()},60000);
// effets équipés : suivis en direct pour moi et mes amis (les autres joueurs : voir need et les classements)
let cosK='';function subCos(){const ids=[me,...friends()].slice(0,210),k=ids.slice().sort().join();if(k===cosK)return;cosK=k;if(unsubCos)unsubCos();cosL.clear();ids.forEach(id=>cosL.add(id));
 unsubCos=on.watchCos(ids,o=>{for(const id in o){if(o[id])cos[id]=o[id];else delete cos[id]}if(o[me]){consSet(o[me].c||'');uiSet(o[me].u||'')}if(status==='ok')render()})}
// discussions : 12 derniers messages pour l'aperçu et les non-lus ; 60 (et les « Vu ») seulement quand on ouvre la conversation
const CHN=12,pleins=new Set();
function convOpen(f){if(!f||pleins.has(f)||!(isG(f)?gsubs[f]:subs[f]))return;pleins.add(f);if(isG(f))subGrp(f);else{subChat(f);if(!rsubs[f])rsubs[f]=on.watchReads(me,f,o=>{reads[f]=o;if(chatWith===f)updMsgs()})}}
function subFriends(){if(!on||!myP)return;subGroups();subCos();const fs=friends().slice(0,30);if(presWs)presSub();else presConnect();
 for(const f of fs)if(!subs[f])subChat(f);
 for(const f in subs)if(!fs.includes(f)){subs[f]();delete subs[f];delete chats[f];pleins.delete(f);if(rsubs[f]){rsubs[f]();delete rsubs[f]}}}
function subChat(f){const vieux=subs[f];subs[f]=on.watchChat(me,f,list=>{const prev=unread(f);chats[f]=list;{let nt=0;for(const m of list)if(m.from===f&&m.t>nt)nt=m.t;if(nt>(lastD[f]||0)){lastD[f]=nt;on.markChat(me,f,'d')}}if(chatWith!==f&&unread(f)>prev&&st.get('msgsnd')!==2)msgSound(f);render();badge()},()=>{const u=subs[f];delete subs[f];try{u&&u()}catch(_){}setTimeout(subFriends,4000)},pleins.has(f)?60:CHN);if(vieux)vieux()}
// Ma photo est toujours suivie (même si le profil n'a pas encore « ph », par ex. appli fermée juste après l'envoi sur iPhone)
// et gardée sur le téléphone pour s'afficher tout de suite au lancement
const phKey=()=>'twk_ph_'+me,phLoad=()=>{try{return localStorage.getItem(phKey())||''}catch(_){return ''}},phKeep=d=>{try{d?localStorage.setItem(phKey(),d):localStorage.removeItem(phKey())}catch(_){}};
function subPhotos(){if(!on||!me)return;if(!photos[me]){const c=phLoad();if(c)photos[me]=c}
 const want=[me,...friends().filter(id=>P(id).ph)].slice(0,40);
 for(const id of want)if(!phSubs[id])phSubs[id]=on.watchPhoto(id,d=>{if(id===me){if(d){phKeep(d);if(myP&&!myP.ph)save({ph:true})}else if(!(myP&&myP.ph))phKeep('')}photos[id]=d||(id===me?phLoad():'');render()});
 for(const id in phSubs)if(!want.includes(id)){phSubs[id]();delete phSubs[id];delete photos[id]}}
function clearSubs(){if(unsubCos){unsubCos();unsubCos=null}cos={};cosK='';cosL.clear();vus.clear();nq.clear();pleins.clear();ins={};insS={};insX={};insOk=false;insP=null;clearTimeout(insT);if(gUnsub){gUnsub();gUnsub=null}groups={};for(const k in gsubs){gsubs[k]();delete gsubs[k]}for(const f in rsubs){rsubs[f]();delete rsubs[f]}wal=null;wheelBadge();for(const id in phSubs){phSubs[id]();delete phSubs[id]}photos={};cardId=null;if(unsubUsers){unsubUsers();unsubUsers=null}if(unsubPriv){unsubPriv();unsubPriv=null}myDec=[];privOk=false;for(const f in subs){subs[f]();delete subs[f]}for(const f in chats)delete chats[f];profs={};myP=null}
addEventListener('offline',()=>{if(cur==='social')render()});addEventListener('online',()=>{if(status==='off'&&!me)status='auth';if(cur==='social')render()});
(async()=>{const tm=setTimeout(()=>{if(status==='load'){status='off';render()}},navigator.onLine?12000:2500);
 try{on=await import('./online.js')}catch(e){clearTimeout(tm);status='off';render();return}
calls=createCalls({notify,snd,buzz,tone:{start:()=>startTone(),stop:()=>stopTone()},nameOf:id=>name(id),avOf:(id,sz)=>av(id,sz),nat:TN?{cancel:id=>TN.cancelCall({callId:id}).catch(()=>{}),unlock:()=>TN.clearLock().catch(()=>{})}:null});
 if(TN){TN.addListener('action',natAction).catch(()=>{});TN.getPendingAction().then(natAction).catch(()=>{})}
 on.onUser(u=>{accLu=true;clearTimeout(tm);clearSubs();me=u?u.uid:null;meMail=u?u.email:'';
  calls.setUser(u?on:null,u?u.uid:null,id=>friends().includes(id));
  if(TN){if(u)on.push('replykey',u.uid).then(r=>{if(r&&r.key)TN.setReplyKey({key:r.key,url:on.getPushUrl(),lang:LANG}).catch(()=>{})});else{TN.setReplyKey({key:'',url:''}).catch(()=>{});wgt()}}
  if(u&&natQ){const o=natQ;natQ=null;setTimeout(()=>{seenAct.clear();natAction(o)},400)}
  if(u){on.enablePush(u.uid,openFromNotif,n=>{const d=n.data||{},snd_=d.sender||d.from;if(d.type==='call'||d.type==='callend'||d.type==='rappel')return;if(d.type==='vote')setTimeout(()=>{if(window.__voteCount)window.__voteCount()},800);if(d.type==='msg'&&cur==='social'&&chatWith===snd_)return;notify(n.title||d.name||_T_('TWIKAP Arcade'),n.body||d.text||'')}).then(askFullScreen);on.enableWebPush(u.uid,false);if(pendingOpen){const d=pendingOpen;pendingOpen=null;setTimeout(()=>openFromNotif(d),1500)}}
  if(!u){status=navigator.onLine?'auth':'off';render();badge();return}
  status='load';render();setTimeout(()=>{if(status==='load'&&!navigator.onLine){status='off';render()}},3000);
  pubsUse();walletGet(true);rappelPris();ANNIV.entre();
  if(!unsubPriv)unsubPriv=on.watchPriv(me,d=>{if(d===null)return;myDec=d;privOk=true;decMigrate();if(status==='ok')render()});
  unsubUsers=on.watchMine(me,gotProf,
   e=>{err=errMsg(e);status='off';render()})})})();
const ICO={tm:'<path d="M4 3h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3v2h-2v-2H9v2H7v-2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm1 3v8h14V6H5zm2 2h2v4H7zm4 0h2v4h-2zm4 0h2v4h-2z"/>',wheel:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="2.2"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" stroke="currentColor" stroke-width="1.4" fill="none"/>',rank:'<path d="M5 20V10h4v10zM10 20V4h4v16zM15 20v-7h4v7z"/>',friends:'<circle cx="9" cy="8" r="4"/><path d="M1 20c0-4 4-6 8-6s8 2 8 6z"/><path d="M17 4a4 4 0 010 8M19 14c2 .6 4 2.4 4 6h-3"/>',chat:'<path d="M3 5h18v11H8l-5 4z"/>',me:'<circle cx="12" cy="8" r="4.5"/><path d="M3 21c0-5 4-7 9-7s9 2 9 7z"/>',play:'<path d="M7 6h10a5 5 0 015 5v2a5 5 0 01-9 3h-2a5 5 0 01-9-3v-2a5 5 0 015-5z"/><rect x="6" y="10.2" width="5" height="1.6" rx=".8" fill="#0b1d1c"/><rect x="7.7" y="8.5" width="1.6" height="5" rx=".8" fill="#0b1d1c"/><circle cx="16" cy="9.8" r="1.2" fill="#0b1d1c"/><circle cx="18" cy="12.4" r="1.2" fill="#0b1d1c"/>'};
function tabs(){const n1=incoming().length,n2=friends().reduce((a,f)=>a+unread(f),0);
 return '<nav class="stabs'+(me?' six':'')+'">'+[['rank',_T_('Classements'),0],['friends',_T_('Amis'),n1],['wheel',_T_('Roue'),0],...(me?[['tm','Master',0]]:[]),['play',_T_('Jouer'),0],['chat',_T_('Discussions'),n2]].map(([k,l,n])=>'<button data-act="tab" data-v="'+k+'" class="'+(k==='play'?'play':tab===k?'on':'')+'"><svg viewBox="0 0 24 24" fill="currentColor">'+ICO[k]+'</svg>'+l+(n?'<b>'+n9(n)+'</b>':'')+'</button>').join('')+'</nav>'}
const errBox=()=>err?'<p class="warn">'+err+'</p>':'';
function pane(){
 if(status==='load')return _T_('<div class="sbox center">Connexion…</div>');
 if(status==='off'&&accLu&&!me&&essai>=ESSAI)return _T_('<div class="sbox center"><h3>Hors ligne</h3><p class="mut">Il faut Internet la première fois, pour créer ton compte. Ensuite, les jeux marchent aussi sans réseau.</p></div>');
 if(status==='off')return _T_('<div class="sbox center"><h3>Hors ligne</h3><p class="mut">Pas de connexion pour l’instant. Tout le reste de l’appli marche : jeux, sauvegardes, paramètres. Les messages et les appels reviennent tout seuls dès que le réseau revient.</p>')+errBox()+_T_('<button class="sbig" data-act="tab" data-v="play">▶ Jouer</button></div>');
 if(status==='auth')return '<div class="sbox"><h3>'+(G.social&&G.social.onb?_T_('Bienvenue !'):(mode==='up'?_T_('Créer un compte'):_T_('Connexion')))+'</h3><p class="mut">'+(SITE&&essai>=ESSAI?_T_('Tes 5 minutes d’essai sont finies. Crée ton compte gratuit pour continuer : tes records sont gardés.'):G.social&&G.social.onb?_T_('Crée ton compte en 10 secondes pour jouer avec tes amis, discuter et grimper dans les classements.'):_T_('Connecte-toi pour avoir tes amis, la discussion et les classements en ligne.'))+'</p>'+
  (NOGOOGLE?'':_T_('<button class="sbig gbtn" data-act="google"><svg viewBox="0 0 24 24" width="20" height="20"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.2a5.3 5.3 0 01-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.5z"/><path fill="#34A853" d="M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.4 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v3A11.5 11.5 0 0012 23.5z"/><path fill="#FBBC05" d="M5.6 14.2a6.9 6.9 0 010-4.4v-3H1.8a11.5 11.5 0 000 10.4z"/><path fill="#EA4335" d="M12 5.1c1.7 0 3.2.6 4.4 1.7l3.3-3.3A11.5 11.5 0 001.8 6.8l3.8 3C6.5 7.1 9 5.1 12 5.1z"/></svg>Continuer avec Google</button>')+
  _T_('<div class="or"><span>ou</span></div>'))+
  _T_('<form data-act="email"><label class="lab">E-mail<input id="s-em" type="email" autocomplete="email" required></label><label class="lab">Mot de passe<input id="s-pw" type="password" minlength="6" autocomplete="')+(mode==='up'?'new-password':'current-password')+'" required></label>'+errBox()+
  '<button class="sbig">'+(mode==='up'?_T_('Créer mon compte'):_T_('Se connecter'))+'</button></form>'+
  '<p class="center"><button class="lnk" data-act="mode">'+(mode==='up'?_T_('J’ai déjà un compte'):_T_('Pas de compte ? En créer un'))+'</button>'+(mode==='in'?_T_(' · <button class="lnk" data-act="reset">Mot de passe oublié</button>'):'')+'</p>'+(essai<ESSAI?_T_('<button class="sbig onb-skip guestb" data-act="skip">🎮 Essayer sans compte</button><p class="mut tiny center">5 minutes en tout. Après, il faut un compte gratuit.</p>'):'')+'<p class="center tiny authl"><button class="lnk" data-act="lang">🌐 '+langName()+' · Language</button> · <a href="https://twistedshelf517.github.io/twikap-arcade/suppression-compte.html'+(LANG==='fr'?'':'#en')+'" target="_blank" rel="noopener">'+_T_('Supprimer mon compte et mes données')+'</a> · <a href="https://twistedshelf517.github.io/twikap-arcade/'+(LANG==='fr'?'confidentialite':'privacy')+'.html" target="_blank" rel="noopener">'+_T_('Confidentialité')+'</a></p></div>';
 if(status==='setup')return _T_('<div class="sbox"><h3>Crée ton profil</h3><p class="mut">Choisis un pseudo et une couleur. Tes amis te trouveront avec ton pseudo ou ton code ami.</p><label class="lab">Pseudo<input id="s-ps" maxlength="16" placeholder="Ton pseudo" autocomplete="off"></label><div class="avs">')+AVC.map((c,i)=>'<button data-act="pickav" data-v="'+i+'" class="'+(i===pickAv?'on':'')+'" style="background:'+c+'" aria-label="Couleur '+(i+1)+'"></button>').join('')+'</div><label class="lab">'+_T_('Code ami de la personne qui t’a invité (facultatif)')+'<input id="s-par" maxlength="7" placeholder="'+_T_('Ex : #RJ7YNC')+'" autocomplete="off" value="'+esc(parC())+'"></label><label class="cgu"><input type="checkbox" id="s-cgu"'+(cguChk?' checked':'')+_T_('><span>J’accepte les <a href="#" data-act="cgu">conditions d’utilisation</a> (pas d’insultes, de harcèlement ni de contenu choquant)</span></label>')+errBox()+_T_('<button class="sbig" data-act="create">Créer mon profil</button><p class="center"><button class="lnk" data-act="logout">Changer de compte</button></p></div>');
 if(tab==='wheel')return '<div class="wscr" id="w-host"></div>';
 if(tab==='rank'){const jeu=RKJ.find(j=>j[2].some(v=>v[0]===rankG)),
  chipR='<div class="chips rkt">'+[['all',_T_('🏆 Général')],['ligue',_T_('🥇 Ligue')],['clubs',_T_('🛡️ Club')],[rankJ,_T_('🎮 Jeux')],['dons','💛 '+_T_('Dons')]].map(([k,l])=>'<button data-act="rg" data-v="'+k+'" class="'+(k===rankG?'on':'')+'">'+l+'</button>').join('')+'</div>'+
   (jeu?'<div class="chips rkj">'+RKJ.map(j=>'<button data-act="rg" data-v="'+j[2][0][0]+'" class="'+(j===jeu?'on':'')+'"><img src="ui/ic-'+j[0]+'.webp" alt="" decoding="sync">'+j[1]+'</button>').join('')+'</div>'+
    (jeu[2].length>1?'<div class="chips">'+jeu[2].map(([k,l])=>'<button data-act="rg" data-v="'+k+'" class="'+(k===rankG?'on':'')+'">'+l+'</button>').join('')+'</div>':''):'');
  if(rankG==='ligue'||rankG==='clubs')return chipR+(rankG==='ligue'?PLU.ligueHtml():PLU.clubsHtml());
  const seg='<div class="seg">'+[['all','🌍 '+_T_('Monde')],['cc',(drapeau(wal&&wal.cc)||'🏳️')+' '+_T_('Mon pays')],...(rankG==='dons'?[]:[['fr',_T_('Mes amis')]])].map(([k,l])=>'<button data-act="rf" data-v="'+k+'" class="'+((rankG==='dons'&&rankF==='fr'?'all':rankF)===k?'on':'')+'">'+l+'</button>').join('')+'</div>',
   rangs=(l,val)=>'<ol class="rlist">'+l.map(({id,v,p,cc},i)=>'<li data-act="card" data-v="'+id+'" class="'+(id===me?'me':'')+'"><span class="rk r'+i+'">'+(p||i+1)+'</span>'+av(id,34)+'<span class="nm">'+nmc(id)+(cc?' '+drapeau(cc):'')+(id===me?_T_(' (toi)'):'')+(ttlOf(id)?'<br>'+ttlOf(id):'')+'</span><span class="pt">'+val(v)+'</span></li>').join('')+'</ol>';
  if(rankG==='dons'){DON.besoin();const pays=rankF==='cc',l=DON.liste(pays);for(const x of l)pSee({u:x.id,p:x.p,a:x.a,c:x.c});return chipR+seg+(l.length?rangs(l.map(({id,v,cc})=>({id,v,cc})),v=>nfr(v)+' '+_T_('pts')):'<p class="mut center">'+DON.vide(pays)+'</p>')+DON.pied()}
  const gen=rankG==='all',sem=gen&&rankT==='sem',K=sem?'sem':rankG,g=GAMES.find(x=>x[0]===rankG),tous=sem||rankF!=='fr';if(tous)lbGet(K);
  let l;if(tous)l=lbRows(K);else{const base=[me,...friends()],pts=gen?rankPts(base):null;l=base.map(id=>({id,v:gen?pts[id]:sc(id,rankG)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,100)}
  const vide=tous&&!lbs[K]?'Chargement…':tous&&lbs[K].ko?'Classement indisponible pour l’instant.':sem?'Personne pour l’instant : la première place est libre !':'Personne n’a encore de score ici. Joue une partie pour être le premier !',cache=!sem&&rankF==='cc'&&wal&&!wal.cc&&!(tous&&!lbs[K]);
  const val=v=>gen?v+_T_(' pts'):nf(v)+' '+g[2];
  return chipR+
  (gen?'<div class="seg">'+[['sem','📅 '+_T_('Cette semaine')],['tout','🏆 '+_T_('Depuis le début')]].map(([k,l])=>'<button data-act="rt" data-v="'+k+'" class="'+(rankT===k?'on':'')+'">'+l+'</button>').join('')+'</div>':'')+
  (sem?semTxt():seg)+
  (gen&&!sem?_T_('<p class="mut tiny center">Dans chaque classement, le 1er gagne 100 pts, le 2e 90 pts… (10 pts minimum). On additionne tout.</p>'):'')+
  (l.length?rangs(l,val):'<p class="mut center">'+(cache?DON.caché():_T_(vide))+'</p>')}
 if(tab==='friends'){const qq=q.trim().toLowerCase(),inc=incoming(),og=outgoing(),fr=friends();
  const res=qq?fRes:[];
  const st_=id=>fr.includes(id)?_T_('<span class="tag">Ami</span>'):og.includes(id)?_T_('<span class="tag">Envoyée</span>'):inc.includes(id)?'<button class="sb ok" data-act="acc" data-v="'+id+_T_('">Accepter</button>'):'<button class="sb ok" data-act="add" data-v="'+id+_T_('">Ajouter</button>');
  const pv=f=>{const l=chats[f]||[],m=l[l.length-1];if(!m)return _T_('Appuie pour discuter');const who=m.from===me?_T_('Toi : '):'';return who+(m.del?_T_('🚫 Message supprimé'):m.au?_T_('🎤 Message vocal'):m.vd?_T_('🎬 Vidéo'):m.k==='call'?(m.cv?'🎥':'📞')+_T_(' Appel'):m.k==='p4'?_T_('🔴 Défi Puissance 4'):m.k==='c3'?_T_('🏁 Invitation Carnage'):m.k==='df'||m.k==='dr'?IDEES.apercu(m):m.img&&!m.x?_T_('📷 Photo'):esc(m.x.slice(0,38)))};
  let h=_T_('<div class="fhead"><h3>Mes amis <span>')+fr.length+'</span></h3><button class="fplus'+(fAdd?' on':'')+'" data-act="faddt">'+(fAdd?_T_('✕ Fermer'):_T_('+ Ajouter'))+'</button></div>';
  if(fAdd)h+=_T_('<div class="fadd"><button class="sbig" data-act="invite">📨 Inviter par message</button>')+
   _T_('<label class="lab">Ajouter avec un code ami<input id="s-q" placeholder="Ex : #RJ7YNC ou pseudo" value="')+esc(q)+'" autocomplete="off"></label>'+
   (qq?(res.length?res.map(id=>'<div class="row">'+av(id)+'<span class="nm">'+nmc(id)+'</span>'+st_(id)+'</div>').join(''):'<p class="mut">'+_T_(fEtat)+'</p>'):'')+
   _T_('<p class="mut tiny">Ton code ami : <b class="code">#')+esc(myP&&myP.code||'')+'</b></p>'+PLU.parrainHtml()+
   (og.length?_T_('<h4>Demandes envoyées</h4>')+og.map(id=>'<div class="row">'+av(id,32)+'<span class="nm">'+nmc(id)+_T_('<small>en attente</small></span><button class="sb no" data-act="cancel" data-v="')+id+_T_('">Annuler</button></div>')).join(''):'')+'</div>';
  if(inc.length)h+='<div class="freq"><b>'+(inc.length>1?inc.length+_T_(' demandes d’ami'):_T_('1 demande d’ami'))+'</b>'+inc.map(id=>'<div class="row">'+av(id,36)+'<span class="nm">'+nmc(id)+'</span><button class="sb ok" data-act="acc" data-v="'+id+'">✓</button><button class="sb no" data-act="dec" data-v="'+id+'">✕</button></div>').join('')+'</div>';
  ensureStats(fr);inc.forEach(need);const fro=fr.slice().sort((a,b)=>((pres[b]&&pres[b].on)|0)-((pres[a]&&pres[a].on)|0));
  h+=fr.length?fro.map(id=>'<div class="row frow" data-act="open" data-v="'+id+'"><span class="avw">'+av(id)+pdot(id)+'</span><span class="nm"><span class="nml">'+nmc(id)+lvlChip(id)+ptx(id)+'</span><small>'+pv(id)+'</small></span>'+(unread(id)?'<b class="dot">'+n9(unread(id))+'</b>':'')+'<button class="fdots" data-act="fmenu" data-v="'+id+_T_('" aria-label="Options">⋯</button></div>')).join(''):(fAdd?'':_T_('<div class="fempty"><p class="mut">Pas encore d’amis.</p><button class="sbig" data-act="faddt">+ Ajouter un ami</button></div>'));
  if(fMenu&&fr.includes(fMenu)){const id=fMenu;h+='<div class="fsheet" data-act="fmclose"><div class="fsh" data-act="noop">'+av(id,56)+'<h3>'+nmc(id)+'</h3>'+
   '<button class="fsb" data-act="open" data-v="'+id+_T_('">💬 Envoyer un message</button><button class="fsb" data-act="card" data-v="')+id+_T_('">👤 Voir le profil</button>')+
   (fConf===id?'<button class="fsb red" data-act="rem" data-v="'+id+'">Confirmer : retirer '+nmc(id)+'</button>':'<button class="fsb red" data-act="fremask" data-v="'+id+_T_('">🗑 Retirer de mes amis</button>'))+
   _T_('<button class="fsb dim" data-act="fmclose">Annuler</button></div></div>')}
  return h}
 if(tab==='chat'){if(chatWith){const f=chatWith;
   const head=isG(f)?_T_('<div class="chead2"><button class="sb" data-act="closechat" aria-label="Retour">‹</button><span class="chwho" data-act="gmenu" data-v="')+f+'">'+gAv(f,38)+'<span><b>'+esc(gName(f))+'</b><small>'+esc(((groups[f.slice(2)]||{}).m||[]).map(u=>u===me?_T_('Toi'):name(u)).join(', '))+'</small></span></span><button class="cic" data-act="gmenu" data-v="'+f+_T_('" aria-label="Options du groupe">⋯</button></div>'):'';
   if(head)return head+'<div class="msgs" id="s-msgs">'+msgsHtml(f)+'</div>'+sendForm();
   return _T_('<div class="chead2"><button class="sb" data-act="closechat" aria-label="Retour">‹</button><span class="chwho" data-act="card" data-v="')+f+'"><span class="avw">'+av(f,38)+pdot(f)+'</span><span><b>'+nmc(f)+'</b><small>'+ptx(f,_T_('Discussion privée'))+_T_('</small></span></span><button class="cic" data-act="call" data-v="a" aria-label="Appel audio"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11 11 0 003.5.56 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11 11 0 00.56 3.5 1 1 0 01-.25 1z"/></svg></button><button class="cic" data-act="call" data-v="v" aria-label="Appel vidéo"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><rect x="2" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5l6-3.5v10l-6-3.5z"/></svg></button></div><div class="msgs" id="s-msgs">')+msgsHtml(f)+'</div>'+
   sendForm()}
  const fr=[...friends(),...Object.keys(groups).map(g=>'g:'+g)].map(f=>{const l=chats[f]||[];return{f,last:l[l.length-1]}}).sort((a,b)=>((b.last&&b.last.t)||0)-((a.last&&a.last.t)||0));
  return _T_('<div class="fhead"><h4>Discussions</h4><button class="fplus" data-act="newgrp">👥 Groupe</button></div>')+(fr.length?fr.map(({f,last})=>'<button class="row conv" data-act="open" data-v="'+f+'"><span class="avw">'+(isG(f)?gAv(f):av(f)+pdot(f))+'</span><span class="nm">'+esc(isG(f)?gName(f):name(f))+'<small>'+(last&&isG(f)&&!last.k?esc(last.from===me?_T_('Toi'):name(last.from))+' : ':'')+(last?(last.del?_T_('🚫 Message supprimé'):last.au?_T_('🎤 Message vocal'):last.k==='call'?(last.cv?'🎥':'📞')+_T_(' Appel'):last.k==='df'||last.k==='dr'?IDEES.apercu(last):last.img&&!last.x?_T_('📷 Photo'):esc(last.x.slice(0,40))):_T_('Aucun message'))+'</small></span>'+(unread(f)?'<b class="dot">'+n9(unread(f))+'</b>':(last?'<small class="mut">'+hm(last.t)+'</small>':''))+'</button>').join(''):_T_('<p class="mut">Ajoute des amis pour discuter avec eux.</p>'))}
 if(tab==='me'){const p=myP;if(Date.now()-walAt>60000)walletGet();return '<div class="pcard'+(banOf(me)?' bn':'')+'">'+(banOf(me)?'<i class="pbn '+banOf(me)+'"></i>':'')+av(me,72)+'<div><h3 data-act="cpy" data-v="ps" class="cpyt">'+nmc(me)+' '+lvlChip(me)+'</h3>'+ttlOf(me)+_T_('<p class="mut" data-act="cpy" data-v="code">Code ami : <b class="code">#')+esc(p.code)+_T_('</b></p><div class="cpyr"><button data-act="cpy" data-v="ps" aria-label="Copier mon pseudo">📋 Pseudo</button><button data-act="cpy" data-v="code" aria-label="Copier mon code ami">📋 Code</button></div></div></div>')+'<div class="wme"><span>💎 <b>'+(wal?nfr(wal.e):'…')+_T_('</b> Éclats</span><button data-act="wheel">🎡 Roue</button><button data-act="shop">🛍️ Boutique</button></div>')+ANNIV.carte()+xpCard(me)+
  _T_('<div class="phrow"><label>Changer la photo<input id="s-photo" type="file" accept="image/*" hidden></label>')+(p.ph?_T_('<button data-act="delph">Retirer la photo</button>'):'')+_T_('</div><p class="mut tiny">Ta photo n’est visible que par tes amis.</p>')+_T_('<label class="lab">Pseudo<input id="s-ps2" maxlength="16" value="')+esc(p.pseudo)+_T_('" autocomplete="off"></label><label class="lab">Bio (visible par tous)<textarea id="s-bio" class="bio-in" maxlength="150" placeholder="Parle un peu de toi, tes jeux préférés…">')+esc(p.bio||'')+'</textarea></label>'+'<div class="avs">'+AVC.map((c,i)=>'<button data-act="setav" data-v="'+i+'" class="'+(i===(p.av|0)?'on':'')+'" style="background:'+c+'" aria-label="Couleur '+(i+1)+'"></button>').join('')+_T_('</div><button class="sbig" data-act="rename">Enregistrer</button>')+errBox()+'<button class="sbig" data-act="card" data-v="'+me+_T_('" style="background:#1f4d4a;color:#fff">Voir ma carte de profil</button>')+
  _T_('<h4>Mes records en ligne</h4><div class="stats">')+GAMES.map(([k,l,u])=>'<div'+recA(k)+'><span>'+l+'</span><b>'+nf(sc(me,k))+' '+u+'</b></div>').join('')+'</div>'+
  (STORE?'':_T_('<div class="don"><b>Soutiens TWIKAP Arcade</b><span>Tes dons servent à sortir l’appli sur le Play Store et l’App Store : plus d’avertissements à l’installation, des mises à jour automatiques et une vraie version iPhone. Merci !</span><a href="https://ko-fi.com/twikap" target="_blank" rel="noopener">Faire un don sur Ko-fi</a><small>Si tu as moins de 18 ans, demande d’abord à tes parents.</small></div>'))+_T_('<button class="sbig" data-act="bug" style="background:#3b2f1d;color:#fde68a">🐞 Signaler un bug</button><p class="mut tiny">')+friends().length+_T_(' ami(s)')+(lbs.all&&lbs.all.n?' · '+nfr(lbs.all.n)+_T_(' joueur(s) inscrit(s)'):'')+' · version '+WEB_VERSION+_T_('</p><button class="sbig out" data-act="logout">Se déconnecter</button><button class="sbig delacc" data-act="delacc">')+(confirmDel?_T_('⚠️ Appuie encore pour tout supprimer'):_T_('Supprimer mon compte'))+_T_('</button><p class="mut tiny"><a href="https://twistedshelf517.github.io/twikap-arcade/confidentialite.html" target="_blank" rel="noopener">Politique de confidentialité</a> · <a href="https://twistedshelf517.github.io/twikap-arcade/suppression-compte.html" target="_blank" rel="noopener">Suppression des données</a></p>')}
 return ''}
const recA=k=>sc(me,k)>0?' class="shr" role="button" data-act="recp" data-v="'+k+'"':''; // un de mes records : toucher pour le partager
const IMGRE=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
function dayLbl(t){const d=new Date(t),n=new Date(),k=x=>x.toDateString();if(k(d)===k(n))return _T_('Aujourd’hui');const y=new Date(n);y.setDate(n.getDate()-1);if(k(d)===k(y))return _T_('Hier');return d.toLocaleDateString(LOC,{weekday:'long',day:'numeric',month:'long'})}
function sendForm(){return _T_('<form class="send" data-act="send"><button type="button" class="cam" data-act="cammenu" aria-label="Envoyer une photo"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M9 4h6l1.5 2H20a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h3.5z"/><circle cx="12" cy="13" r="4" fill="#0b2120"/><circle cx="12" cy="13" r="2.4"/></svg></button><input id="s-msg" maxlength="300" placeholder="Message…" autocomplete="off" enterkeyhint="send"><button type="button" class="cam mic" data-act="mic" aria-label="Message vocal"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 14a3 3 0 003-3V5a3 3 0 10-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.92V21h2v-3.08A7 7 0 0019 11z"/></svg></button><button class="sendb" aria-label="Envoyer"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M3 20.5V14l9-2-9-2V3.5L22 12z"/></svg></button></form>')}
function msgsHtml(f){const all=(chats[f]||[]).filter(m=>!hidMsgs.has(m.id));if(!all.length)return _T_('<p class="mut center hi">Dis bonjour à ')+esc(isG(f)?gName(f):name(f))+' 👋</p>';let o='',ld='';
 all.forEach((m,i)=>{const d=dayLbl(m.t);if(d!==ld){o+='<div class="day"><span>'+d+'</span></div>';ld=d}const nx=all[i+1],grp=nx&&nx.from===m.from&&nx.t-m.t<120000&&dayLbl(nx.t)===d;
  if(m.k==='call'){const mine=m.from===me,ic=m.cv?'🎥':'📞',mn=Math.floor(m.cd/60),sc=m.cd%60,dur=m.cd?(mn?mn+_T_(' min')+(sc?' '+sc+' s':''):sc+' s'):'';
   const lbl=m.cs==='done'?(mine?_T_('Appel sortant'):_T_('Appel reçu'))+(dur?' · '+dur:''):m.cs==='declined'?(mine?_T_('Appel refusé'):_T_('Tu as refusé l’appel')):mine?(m.cs==='missed'?_T_('Appel sans réponse'):_T_('Appel annulé')):_T_('Appel manqué'),miss=!mine&&m.cs!=='done'&&m.cs!=='declined';
   o+='<div class="clog'+(miss?' miss':'')+'"><span>'+ic+' '+lbl+' · '+hm(m.t)+'</span><button data-act="call" data-v="'+(m.cv?'v':'a')+_T_('">Rappeler</button></div>');return}
  if(m.k==='c3'&&m.g){const mine=m.from===me,old=Date.now()-m.t>30*60e3;o+='<div class="clog p4i c3i"><span>🏁 '+(mine?_T_('Tu as invité ')+esc(name(f))+_T_(' sur Carnage'):esc(name(m.from))+_T_(' t’invite sur Carnage'))+' · '+hm(m.t)+(old?_T_(' · salon fermé'):'')+'</span>'+(old||mine?'':'<button data-act="c3join" data-v="'+esc(m.g)+_T_('">Rejoindre</button>'))+'</div>';return}
  if(m.k==='df'||m.k==='dr'){o+=IDEES.message(m,f);return}
  if(m.k==='p4'&&m.g){const mine=m.from===me;o+='<div class="clog p4i"><span>🔴 '+(mine?_T_('Tu as défié ')+esc(name(f))+_T_(' à Puissance 4'):esc(name(m.from))+_T_(' te défie à Puissance 4'))+' · '+hm(m.t)+'</span><button data-act="p4join" data-v="'+esc(m.g)+'">'+(mine?_T_('Voir la partie'):_T_('Rejoindre'))+'</button></div>';return}
  if(hidMsgs.has(m.id))return;
  if(m.del){o+='<div class="bub del'+(m.from===me?' mine':'')+(grp?' grp':'')+'" data-mi="'+i+'"><span class="tx">🚫 '+(m.from===me?_T_('Tu as supprimé ce message'):_T_('Message supprimé'))+'</span>'+(grp?'':'<small>'+hm(m.t)+'</small>')+'</div>';return}
  const voice=m.au?'<button class="vmsg" data-act="vplay" data-v="'+i+'"><i>▶</i><span class="vbars">'+'<b></b>'.repeat(18)+'</span><em>'+fmtDur(m.ad)+'</em></button>':'';
  const rx=Object.values(m.re||{}).filter(e=>typeof e==='string'&&e.length<=8),rxh=rx.length?_T_('<span class="reac" role="button" aria-label="Voir qui a réagi">')+[...new Set(rx)].slice(0,4).map(esc).join('')+(rx.length>1?'<small>'+rx.length+'</small>':'')+'</span>':'';
  const vid=m.vd?'<div class="bvid"><video controls playsinline preload="none" poster="'+vEsc(vPoster(m.vd))+'"><source src="'+vEsc(v720(m.vd))+'" type="video/mp4"><source src="'+vEsc(m.vd)+'"></video>'+(m.vdur?'<em>'+fmtDur(m.vdur)+'</em>':'')+'</div>':'';
  const img=m.img&&IMGRE.test(m.img)?'<img class="bimg" data-act="viewimg" data-v="'+i+'" alt="Photo" src="'+m.img+'">':'';
  const rd=reads[f]||{},tk=m.from!==me?'':m.p?'<i class="tick">🕓</i>':rd.r>=m.t?'<i class="tick seen">✓✓</i>':rd.d>=m.t?'<i class="tick">✓✓</i>':'<i class="tick">✓</i>';
  if(isG(f)&&m.from!==me&&(!all[i-1]||all[i-1].from!==m.from||all[i-1].k==='call'))o+='<div class="gwho" style="color:'+AVC[(P(m.from).av|0)%AVC.length]+'">'+nmc(m.from)+'</div>';
  const bsI=cosI(m.from,'m');o+='<div class="bub'+(bsI?' bs '+bsI.id:'')+(m.from===me?' mine':'')+(img||vid?' hasimg':'')+(grp?' grp':'')+(rxh?' hasre':'')+'" data-mi="'+i+'">'+img+vid+voice+(m.x?'<span class="tx">'+esc(m.x)+'</span>':'')+(grp?'':'<small>'+hm(m.t)+tk+'</small>')+rxh+'</div>'});
 const lm=all[all.length-1],rd=reads[f]||{};if(lm&&lm.from===me&&lm.k!=='call'&&!lm.p)o+='<div class="seenl">'+(rd.r>=lm.t?_T_('Vu à {0}',hm(rd.r)):rd.d>=lm.t?_T_('Reçu'):_T_('Envoyé'))+'</div>';return o}
function markSeen(){if(!chatWith)return;seen[chatWith]=Date.now();if(document.visibilityState==='visible'&&on&&on.markChat){let nt=0;for(const m of chats[chatWith]||[])if(m.from===chatWith&&m.t>nt)nt=m.t;if(nt>(lastR[chatWith]||0)){lastR[chatWith]=nt;on.markChat(me,chatWith,'r')}}try{localStorage.setItem('arc_seen',JSON.stringify(seen))}catch(e){}badge()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&cur==='social'&&chatWith)markSeen()});
function updMsgs(){const m=$('s-msgs');if(!m)return;const html=msgsHtml(chatWith);
 {const l=(chats[chatWith]||[]).slice(-1)[0],k=chatWith;if(l&&fxLast[k]!==undefined&&fxLast[k]!==l.id&&l.from!==me&&Date.now()-l.t<20000&&!l.del){const x=cosI(l.from,'s');if(x)playSendFx(x.id);const o=cosI(l.from,'o');if(o&&!mute&&st.get('msgsnd')!==2)playO(o.id)}if(l)fxLast[k]=l.id;else fxLast[k]=null}if(m._h!==html){const stick=m._stick!==false;m.innerHTML=html;m._h=html;const l=(chats[chatWith]||[]).slice(-1)[0];if(stick||(l&&l.from===me)){m.scrollTop=m.scrollHeight;m._stick=true}}markSeen()}
window.__showImg=showImg;function showImg(src,haut){const d=document.createElement('div');d.className='imgv';if(haut)d.style.zIndex=10000;d.innerHTML=_T_('<img alt="Photo" src="')+src+_T_('"><button aria-label="Fermer">×</button>');d.addEventListener('click',()=>d.remove());document.body.appendChild(d)}
window.__myName=()=>myP&&myP.pseudo;window.__myCode=()=>myP&&myP.code||'';window.__myUid=()=>me;window.__socName=id=>name(id);window.__socOnline=()=>me&&on&&myP?on:null;window.__socFriends=()=>friends().map(id=>({id,name:name(id)}));
function render(){const inChat=status==='ok'&&tab==='chat'&&chatWith&&!cardId;if(inChat)convOpen(chatWith);
 // écran Roue déjà affiché : on ne met à jour que la barre du bas (badges), la roue reste en place (pas de saut pendant qu'elle tourne)
 if(status==='ok'&&tab==='wheel'&&!cardId&&wOv&&root.contains(wOv)&&root.dataset.wk===wKey()){const nb=root.querySelector('.stabs'),h=tabs();if(nb&&nb.outerHTML!==h)nb.outerHTML=h;if(cur==='social')hud();return}
 if(inChat&&root.dataset.cw===chatWith&&$('s-msgs')){updMsgs();if(cur==='social')hud();return}
 root.dataset.cw=inChat?chatWith:'';$('appv').classList.toggle('chatfull',!!inChat);const a=document.activeElement,keep=a&&root.contains(a)&&a.id?{id:a.id,v:a.value,s:a.selectionStart}:null;
 const keepVals={};root.querySelectorAll('input[id]').forEach(i=>{keepVals[i.id]=i.value});
 const sp=root.querySelector('.spane'),top=sp?sp.scrollTop:0;
 const mb=status==='ok'?modBan():'';if(status==='ok'&&cur==='social'&&modSt.ready&&!cguOk())setTimeout(cguAsk,250);
 root.innerHTML='<div class="soc'+(inChat?' chat':'')+'">'+(status==='ok'&&!navigator.onLine?_T_('<div class="offb">Hors ligne · messages et appels en pause</div>'):'')+(mb?'<div class="offb modb">'+mb+'</div>':'')+(status==='ok'&&!cardId?mailBar():'')+'<div class="spane'+(tab==='wheel'?' sw':'')+'">'+pane()+'</div>'+(status==='ok'&&!inChat?tabs():'')+'</div>'+(status==='ok'&&cardId&&profs[cardId]?cardHtml(cardId):'');
 root.querySelector('.spane').scrollTop=top;
 for(const id in keepVals){const e=$(id);if(e&&id!=='s-q'&&id!=='s-ps2')e.value=keepVals[id]}
 if(keep){const e=$(keep.id);if(e){e.value=keep.v;e.focus();try{e.setSelectionRange(keep.s,keep.s)}catch(_){}}}
 const m=$('s-msgs');if(m&&chatWith){m.style.background=chatBg();m._h=msgsHtml(chatWith);m.scrollTop=m.scrollHeight;m._stick=true;markSeen()}
 try{wMount();navAfterRender(inChat)}catch(_){}
 if(cur==='social')hud()}
// pseudos réservés à TWIKAP (même règle que dans firestore.rules)
const psRes=p=>/^[^a-z0-9]*(tw[i1l]st|twi[ck]ap([^a-z0-9]*(arcade|corp|admin|support|staff|team|officiel|official))?)[^a-z0-9]*$/.test(p.toLowerCase());
const code=()=>Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');
// recherche d'un joueur (code ami ou début de pseudo) : faite par le serveur, une demi-seconde après la dernière lettre
let fRes=[],fEtat='',fT=null;
function findGo(){clearTimeout(fT);const s=q.trim();fRes=[];if(s.replace('#','').length<2){fEtat='Écris au moins 2 caractères.';return}fEtat='Recherche…';
 fT=setTimeout(()=>{if(on&&me)on.api('find',{q:s}).then(r=>{if(q.trim()!==s)return;fRes=r&&r.ok?r.l.map(pSee):[];fEtat=r&&r.ok?'Aucun joueur trouvé.':'Pas de connexion internet.';render()})},500)}
root.addEventListener('input',e=>{if(e.target.id==='s-q'){q=e.target.value;findGo();render()}});
root.addEventListener('change',e=>{if(e.target.id==='s-cgu')cguChk=e.target.checked});
root.addEventListener('submit',async e=>{e.preventDefault();const f=e.target.dataset.act;
 if(f==='email'){const em=$('s-em').value.trim(),pw=$('s-pw').value;err='';try{mode==='up'?await on.emailUp(em,pw):await on.emailIn(em,pw)}catch(x){err=errMsg(x);render()}}
 else if(f==='send'){const i=$('s-msg');const t=(i&&i.value||'').trim();if(!t||!chatWith)return;if(modBlock()||mailBlock())return;i.value='';i.focus();sentFx();const to=chatWith;try{await on.sendMsg(me,to,t.slice(0,300));notifyConv(to,t.slice(0,120))}catch(x){notify(_T_('Message non envoyé'),errMsg(x))}}});
root.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||b.tagName==='FORM')return;const a=b.dataset.act,v=b.dataset.v;
 if(a==='tab'){if(window.__bubClose&&bubOv)window.__bubClose();if(wBusy&&tab==='wheel'&&v!=='wheel')return;if(v==='wheel'){wheelOpen();return}if(v==='tm'){if(window.__tmOpen)window.__tmOpen();return}if(v==='play'){goHome();return}tab=v;chatWith=null;err='';render()}
 else if(a==='rg'){rankG=v;if(RKJ.some(j=>j[2].some(x=>x[0]===v)))rankJ=v;render()}else if(a==='lgvu'){PLU.ligueVu()}else if(a==='clubx'){PLU.clubX(e.target.closest('[data-act]'))}else if(a==='rf'){rankF=v;render()}else if(a==='rt'){rankT=v;render()}
 else if(a==='google'){err='';try{await on.google()}catch(x){const m=String(x&&(x.message||x.code)||x);err=Capacitor.isNativePlatform()&&!ERR[x&&x.code]?(/cancel/i.test(m)?_T_('Connexion annulée.'):_T_('La connexion Google n’a pas marché sur cet appareil. Utilise ton e-mail juste en dessous, ça prend 10 secondes.')):errMsg(x);render()}}
 else if(a==='mode'){mode=mode==='in'?'up':'in';err='';render()}
 else if(a==='reset'){const em=($('s-em').value||'').trim();if(!em){err=_T_('Écris ton e-mail au-dessus, puis appuie sur « Mot de passe oublié ».');render();return}try{await on.resetPwd(em);err=_T_('E-mail de réinitialisation envoyé à ')+esc(em)+'.'}catch(x){err=errMsg(x)}render()}
 else if(a==='lang'){langPick()}
 else if(a==='skip'){G.social.onb=false;try{localStorage.setItem('arc_onb','skip')}catch(_){}goHome();notify(_T_('Pas de souci'),_T_('Tu pourras créer ton compte plus tard dans l’appli Social.'))}
 else if(a==='delacc'){if(!confirmDel){confirmDel=true;render();setTimeout(()=>{confirmDel=false;render()},6000);return}confirmDel=false;try{presClose();await on.deleteAccount(me);consSet('');uiSet('');notify(_T_('Compte supprimé'),_T_('Ton profil, ta photo et tes stats ont été effacés.'))}catch(x){if(x&&x.code==='auth/requires-recent-login'){notify('Reconnecte-toi',_T_('Par sécurité, déconnecte-toi puis reconnecte-toi, et recommence la suppression.'))}else notify(_T_('Suppression impossible'),errMsg(x))}}
 else if(a==='logout'){err='';tab='rank';chatWith=null;presClose();pres={};consSet('');uiSet('');await on.logout()}
 else if(a==='pickav'){pickAv=+v;render()}
 else if(a==='create'){const ps=($('s-ps').value||'').trim();if(ps.length<2){err=_T_('Ton pseudo doit faire au moins 2 caractères.');render();return}if(psRes(ps)){err=_T_('Ce pseudo est réservé, choisis-en un autre.');render();return}if(!cguChk){err=_T_('Coche « J’accepte les conditions d’utilisation » pour continuer.');render();return}err='';cguAccept();const par=($('s-par')&&$('s-par').value||'').trim();
  await save({pseudo:ps.slice(0,16),av:pickAv,code:code(),out:[],sc:{},created:await on.serverNow()});chord([523,659,784],60,.1);syncHook();if(par)parrain(par)}
 else if(a==='add'||a==='acc'){const pr=save({out:[...new Set([...(myP.out||[]),v])].slice(-200)});if(myDec.includes(v))setDec(myDec.filter(x=>x!==v));if(a==='add')pr.then(()=>on.push('friend',v));a==='acc'?chord([659,880],60,.08):snd(660,.06,'triangle',.04);setTimeout(subFriends,300)}
 else if(a==='dec'){setDec([...myDec,v])}
 else if(a==='cancel'){save({out:(myP.out||[]).filter(x=>x!==v)})}
 else if(a==='rem'){fMenu=null;fConf=null;save({out:(myP.out||[]).filter(x=>x!==v)});setDec([...myDec,v]);setTimeout(subFriends,300)}
 else if(a==='open'){fMenu=null;cardId=null;tab='chat';chatWith=v;render();const i=$('s-msg');if(i)i.focus()}
 else if(a==='closechat'){chatWith=null;render();badge()}
 else if(a==='bug'){openBugReport()}
 else if(a==='mailok'){mailT=0;mailVerif(true)}
 else if(a==='mailre'){b.disabled=true;try{await on.mailSend();notify(_T_('📧 E-mail envoyé'),_T_('Ouvre le lien reçu par e-mail, puis reviens ici. Regarde aussi dans les spams.'))}catch(x){notify(_T_('E-mail non envoyé'),errMsg(x))}setTimeout(()=>{b.disabled=false},20000)}
 else if(/^(call|cammenu|mic|newgrp)$/.test(a)&&mailBlock())return;
 else if(a==='call'){if(calls&&chatWith)calls.start(chatWith,v==='v')}
 else if(a==='cammenu'){camMenu()}
 else if(a==='newgrp'){newGroupUI()}
 else if(a==='gmenu'){groupMenu(v);PLU.groupeClub(v.slice(2),document.getElementById('g-club'))}
 else if(a==='mic'){voiceStart()}
 else if(a==='vplay'){voicePlay(b)}
 else if(a==='viewimg'){const mm=(chats[chatWith]||[])[+v];if(mm&&IMGRE.test(mm.img))showImg(mm.img)}
 else if(a==='annivd'){ANNIV.choisir()}
 else if(a==='setav'){save({av:+v})}
 else if(a==='rename'){const ps=($('s-ps2').value||'').trim(),bio=(($('s-bio')||{}).value||'').trim().slice(0,150);if((ps!==myP.pseudo||bio!==(myP.bio||''))&&modBlock())return;if(ps.length<2){err=_T_('Ton pseudo doit faire au moins 2 caractères.');render();return}if(ps!==myP.pseudo&&psRes(ps)&&!isAdm()){err=_T_('Ce pseudo est réservé, choisis-en un autre.');render();return}err='';const chg=ps!==myP.pseudo;await save({pseudo:ps.slice(0,16),bio});if(chg)on.api('lbme',{k:Object.keys(myP.sc||{})});notify(_T_('Profil enregistré'),_T_('Ta carte de profil est à jour.'))}
 else if(a==='cpy'){const ps=v==='ps',txt=ps?(myP&&myP.pseudo||''):(myP&&myP.code||'');if(txt)copyTxt(txt,ps?_T_('Ton pseudo « ')+txt+' »':_T_('Ton code ami #')+txt)}
 else if(a==='cpya'&&(isAdm()||String(v).split('|')[1]===me)){const [k,id]=String(v).split('|'),pp=P(id),ps=k==='ps',txt=ps?(pp.pseudo||''):(pp.code||'');if(txt)copyTxt(txt,ps?'Pseudo « '+txt+' »':_T_('Code ami #')+txt)}
 else if(a==='invite'){const code=myP&&myP.code||'',url='https://twistedshelf517.github.io/twikap-arcade/?ami='+code;
  const text=_T_('Viens jouer avec moi sur TWIKAP Arcade ! Snake, 2048, Bolide, Astro… et on peut se défier dans les classements. Mon code ami : #')+code+_T_('. Télécharge l’appli ici :');
  try{const {Share}=await import('@capacitor/share');await Share.share({title:_T_('TWIKAP Arcade'),text,url,dialogTitle:_T_('Inviter un ami')})}
  catch(x){if(x&&/cancel|abort/i.test(String(x.message||x.name)))return;try{await navigator.clipboard.writeText(text+' '+url);notify(_T_('Invitation copiée'),_T_('Colle-la dans un message à ton ami.'))}catch(_){notify(_T_('Ton lien d’invitation'),url)}}}
 else if(a==='card'){fMenu=null;cardId=v;if(!ins[v])need(v,true);render()}
 else if(a==='faddt'){fAdd=!fAdd;q='';render();if(fAdd){const i=$('s-q');if(i)i.focus()}}
 else if(a==='fmenu'){fMenu=v;fConf=null;render()}
 else if(a==='fmclose'){fMenu=null;fConf=null;render()}
 else if(a==='fremask'){fConf=v;render()}
 else if(a==='closecard'){cardId=null;render()}
 else if(a==='wheel'){wheelOpen()}
 else if(a==='shop'){shopOpen()}
 else if(a==='noop'){}
 else if(a==='recp'){IDEES.record(v)}
 else if(a==='dfjoue'){IDEES.jouer(v,chatWith)}
 else if(a==='flag'){flagAsk(v)}
 else if(a==='p4join'){openP4(v)}
 else if(a==='c3join'){openRace(v)}
 else if(a==='cgu'){e.preventDefault();openUrl(CGU_URL)}
 else if(a==='block'){if(!confirmBlock){confirmBlock=v;render();return}confirmBlock=null;save({out:(myP.out||[]).filter(x=>x!==v)});setDec([...myDec,v]);cardId=null;notify(_T_('Joueur bloqué'),_T_('Il ne peut plus t’envoyer de demande.'));setTimeout(subFriends,300)}
 else if(a==='delph'){try{await on.delPhoto(me);phKeep('');await save({ph:false});delete photos[me]}catch(x){err=errMsg(x);render()}}});
let confirmBlock=null,confirmDel=false;
async function sendPhoto(file,quiet){if(!file||!chatWith)return false;if(modBlock())return false;const to=chatWith;
 try{const d=await shrinkChat(file);sentFx();await on.sendMsg(me,to,'',d);if(!quiet)notifyConv(to,_T_('📷 Photo'));return true}catch(x){notify(_T_('Photo non envoyée'),x&&x.message&&/Image/.test(x.message)?x.message+'.':errMsg(x));return false}}
// plusieurs photos d'un coup (10 max), envoyées l'une après l'autre, une seule notif pour l'ami
async function sendPhotos(files){const l=[...(files||[])].filter(f=>/^image\//.test(f.type||'image/')).slice(0,10);if(!l.length)return;if(l.length===1){sendPhoto(l[0]);return}
 const to=chatWith;let n=0;notify(_T_('📷 Envoi de ')+l.length+_T_(' photos…'),_T_('Garde la discussion ouverte quelques secondes.'));
 for(const f of l){if(chatWith!==to)break;if(await sendPhoto(f,true))n++}
 if(n)notifyConv(to,'📷 '+n+_T_(n>1?' photos':' photo'));if((files||[]).length>10)notify(_T_('10 photos maximum'),_T_('Les suivantes n’ont pas été envoyées.'))}
// ----- Messages vocaux -----
const fmtDur=s=>{s=s|0;return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
let vrec=null;
async function voiceStart(){if(vrec||!chatWith)return;const to=chatWith;
 if(!navigator.mediaDevices||!window.MediaRecorder){notify(_T_('Micro indisponible'),_T_('Ton téléphone ne permet pas d’enregistrer ici.'));return}
 let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(x){notify(_T_('Micro refusé'),_T_('Autorise le micro pour TWIKAP Arcade dans les réglages du téléphone.'));return}
 const mt=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
 let mr;try{mr=new MediaRecorder(stream,mt?{mimeType:mt,audioBitsPerSecond:24000}:{audioBitsPerSecond:24000})}catch(_){mr=new MediaRecorder(stream)}
 const parts=[],t0=Date.now(),bar=document.createElement('div');bar.className='vrec';bar.innerHTML=_T_('<button class="vx" aria-label="Annuler">✕</button><i class="vdot"></i><span>0:00</span><small>Enregistrement… (45 s max)</small><button class="vs" aria-label="Envoyer">➤</button>');
 document.body.appendChild(bar);let cancel=false;const tm=setInterval(()=>{const d=(Date.now()-t0)/1000;bar.querySelector('span').textContent=fmtDur(d);if(d>=45)stop()},250);
 const stop=()=>{try{if(mr.state!=='inactive')mr.stop()}catch(_){}};
 vrec={stop};bar.querySelector('.vx').onclick=()=>{cancel=true;stop()};bar.querySelector('.vs').onclick=stop;
 mr.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
 mr.onstop=async()=>{clearInterval(tm);stream.getTracks().forEach(t=>t.stop());bar.remove();vrec=null;const ad=Math.round((Date.now()-t0)/1000);if(cancel)return;if(ad<1){notify(_T_('Trop court'),_T_('Garde l’enregistrement au moins une seconde.'));return}
  const blob=new Blob(parts,{type:(mr.mimeType||mt||'audio/webm').split(';')[0]});if(blob.size>215000){notify(_T_('Trop long'),_T_('Le message vocal est trop lourd, fais plus court.'));return}
  const au=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result));fr.readAsDataURL(blob)});
  if(modBlock())return;try{sentFx();await on.sendVoice(me,to,au,Math.max(1,Math.min(120,ad)));notifyConv(to,_T_('🎤 Message vocal'))}catch(x){notify(_T_('Vocal non envoyé'),errMsg(x))}};
 try{mr.start(250);buzz(20)}catch(x){clearInterval(tm);bar.remove();vrec=null;stream.getTracks().forEach(t=>t.stop());notify(_T_('Micro indisponible'),String(x&&x.message||x))}}
let vAudio=null,vBtn=null;
function voicePlay(b){const m=(chats[chatWith]||[])[+b.dataset.v];if(!m||!m.au)return;
 if(vAudio&&vBtn===b){if(vAudio.paused){vAudio.play().catch(()=>{})}else vAudio.pause();return}
 if(vAudio){vAudio.pause();if(vBtn){vBtn.classList.remove('on');vBtn.querySelector('i').textContent='▶'}}
 const a=new Audio(m.au);vAudio=a;vBtn=b;b.classList.add('on');const ic=b.querySelector('i'),em=b.querySelector('em');
 a.onplay=()=>{ic.textContent='❚❚'};a.onpause=()=>{ic.textContent='▶'};a.onended=()=>{ic.textContent='▶';b.classList.remove('on');b.style.setProperty('--vp','0%');em.textContent=fmtDur(m.ad);vAudio=null;vBtn=null};
 a.ontimeupdate=()=>{const d=a.duration&&isFinite(a.duration)?a.duration:m.ad||1;b.style.setProperty('--vp',Math.min(100,a.currentTime/d*100)+'%');em.textContent=fmtDur(a.currentTime)};
 a.play().catch(()=>notify(_T_('Lecture impossible'),_T_('Ce format audio n’est pas lu par ton téléphone.')))}
// Menu photo : appareil photo directement ou galerie
function camMenu(){chooser(_T_('<h3>📷 Photo ou vidéo</h3><div class="pickc"><label class="sbig">📸 Prendre une photo<input type="file" accept="image/*" capture="environment" hidden></label><label class="sbig">🖼️ Choisir des photos<input type="file" accept="image/*" multiple hidden></label><label class="sbig">🎬 Filmer une vidéo<input type="file" accept="video/*" capture="environment" hidden></label><label class="sbig">🎞️ Choisir une vidéo<input type="file" accept="video/*" hidden></label><p class="mut tiny center">Jusqu’à 10 photos d’un coup · vidéos de 2 min max</p></div>'),()=>{},(e,d)=>{const fs=e.target.files;d.remove();const v=[...(fs||[])].find(f=>/^video\//.test(f.type||''));if(v)sendVideo(v);else sendPhotos(fs)})}
// Vidéos : le serveur signe l'envoi, la vidéo part directement chez Cloudinary (réduite en 720p), le message garde son adresse
async function sendVideo(file){if(!file||!chatWith)return;if(modBlock())return;const to=chatWith;
 if(file.size>95e6){notify(_T_('Vidéo trop lourde'),_T_('100 Mo maximum. Filme une vidéo plus courte.'));return}
 const dur=await vidDur(file);if(dur>125){notify(_T_('Vidéo trop longue'),_T_('2 minutes maximum.'));return}
 const s=await on.api('vsign',{v:2});if(!s||!s.ok){notify(_T_('Vidéo non envoyée'),(s&&s.error)||_T_('Réessaie dans un instant.'));return}
 const bar=document.createElement('div');bar.className='vup';bar.innerHTML=_T_('<b>🎬 Envoi de la vidéo…</b><i><u style="width:0%"></u></i><small>0 %</small>');document.body.appendChild(bar);
 try{const r=await cldSend(s.cloud,'video',Object.assign({},s.p,{api_key:s.key,signature:s.sig}),file,p=>{bar.querySelector('u').style.width=p+'%';bar.querySelector('small').textContent=p<100?p+' %':_T_('Préparation…')});
  await on.sendVideo(me,to,r.secure_url,r.duration||dur);sentFx();notifyConv(to,_T_('🎬 Vidéo'))}
 catch(x){notify(_T_('Vidéo non envoyée'),x&&x.message?x.message:_T_('Réessaie.'))}
 finally{bar.remove()}}
// Appui long sur un message : supprimer pour tout le monde / masquer pour moi / copier
function hideMsg(id){hidMsgs.add(id);try{localStorage.setItem('arc_hidmsg',JSON.stringify([...hidMsgs].slice(-500)))}catch(_){}}
const RXL=['👍','❤️','😂','😮','😢','🔥'];
async function reactTo(m,e){const f=chatWith,myR=(m.re||{})[me]||'';try{await on.reactMsg(me,f,m.id,myR===e?'':e);buzz(10)}catch(x){notify(_T_('Réaction impossible'),errMsg(x))}}
// appui long : barre d'emojis juste au-dessus du message + bouton ⋯ pour le reste (copier, supprimer, signaler)
function rxPop(m,el){if(!m||m.p)return;if(m.del||!el){msgMenu(m);return}buzz(15);const myR=(m.re||{})[me]||'';
 const ov=document.createElement('div');ov.className='rxov';const bar=document.createElement('div');bar.className='rxpop';
 bar.innerHTML=RXL.map((e,i)=>'<button data-e="'+e+'" style="animation-delay:'+(i*28)+'ms"'+(myR===e?' class="on"':'')+'>'+e+'</button>').join('')+_T_('<button class="rxmore" data-more="1" aria-label="Plus d’options">⋯</button>');
 const r=el.getBoundingClientRect(),cl=el.cloneNode(true);cl.classList.add('rxclone');cl.querySelectorAll('video,audio').forEach(v=>v.remove());cl.style.cssText+=';position:fixed;margin:0;top:'+r.top+'px;left:'+r.left+'px;width:'+r.width+'px;max-width:none';
 ov.append(cl,bar);document.body.appendChild(ov);el.classList.add('rxsel');
 const bw=Math.min(bar.offsetWidth||330,innerWidth-16);let top=r.top-bar.offsetHeight-10;if(top<60)top=r.bottom+10;
 const left=el.classList.contains('mine')?r.right-bw:r.left;bar.style.top=Math.round(top)+'px';bar.style.left=Math.round(Math.max(8,Math.min(innerWidth-bw-8,left)))+'px';
 const close=()=>{ov.remove();el.classList.remove('rxsel')};
 ov.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){close();return}e.stopPropagation();close();if(b.dataset.more)msgMenu(m,true);else reactTo(m,b.dataset.e)})}
// appui sur la réaction : qui a réagi avec quoi (et retirer la sienne)
function rxWho(m){const re=m&&m.re||{},l=Object.entries(re).filter(([,e])=>typeof e==='string'&&e.length<=8);if(!l.length)return;
 chooser(_T_('<h3>Réactions</h3><div class="rxwho">')+l.map(([u,e])=>'<div class="rxw">'+av(u,34)+'<b>'+esc(u===me?_T_('Toi'):name(u))+'</b><span>'+e+'</span>'+(u===me?_T_('<button class="wlink" data-c="rm">Retirer</button>'):'')+'</div>').join('')+'</div>',async(c,d)=>{if(c==='rm'){d.remove();try{await on.reactMsg(me,chatWith,m.id,'')}catch(x){notify(_T_('Réaction impossible'),errMsg(x))}}})}
function msgMenu(m,noRx){if(!m||m.p)return;buzz(15);const mine=m.from===me,f=chatWith;
 const myR=(m.re||{})[me]||'';
 chooser(_T_('<h3>Message</h3>')+(m.del||noRx?'':'<div class="rxrow">'+RXL.map(e=>'<button data-c="rx:'+e+'"'+(myR===e?' class="on"':'')+'>'+e+'</button>').join('')+'</div>')+'<div class="pickc">'+(m.x?_T_('<button class="sbig" data-c="copy">📋 Copier le texte</button>'):'')+(mine&&!m.del?_T_('<button class="sbig danger" data-c="delall">🗑️ Supprimer pour tout le monde</button>'):'')+_T_('<button class="sbig" data-c="hide">🙈 Supprimer pour moi</button>')+(!mine&&!m.del&&!m.k?_T_('<button class="sbig" data-c="flag">🚩 Signaler ce message</button>'):'')+'</div>',async(c,d)=>{d.remove();
  if(c==='flag'){const g=String(f).startsWith('g:');flagAsk(m.from,m.id,g?String(f).slice(2):'');return}
  if(c.startsWith('rx:')){await reactTo(m,c.slice(3));return}
  if(c==='copy'){try{await navigator.clipboard.writeText(m.x);notify(_T_('Copié'),_T_('Le texte est dans le presse-papiers.'),1800)}catch(_){}}
  else if(c==='hide'){hideMsg(m.id);render()}
  else if(c==='delall'){try{await on.delMsg(me,f,m.id);snd(300,.08,'triangle',.04,-120)}catch(x){notify(_T_('Suppression impossible'),errMsg(x))}}})}
{let lpT=0,lpX=0,lpY=0,lpDone=false,tapT=0,tapId='';const at=e=>{const el=e.target.closest('.bub[data-mi]');return el&&chatWith?(chats[chatWith]||[])[+el.dataset.mi]:null};
 root.addEventListener('pointerdown',e=>{const m=at(e);lpDone=false;clearTimeout(lpT);if(!m)return;lpX=e.clientX;lpY=e.clientY;const el=e.target.closest('.bub');lpT=setTimeout(()=>{lpDone=true;rxPop(m,el)},480)});
 root.addEventListener('click',e=>{if(lpDone)return;const rc=e.target.closest('.bub .reac');if(rc){const m=at(e);if(m){e.stopPropagation();rxWho(m)}return}
  // double-tap sur un message (pas sur une photo, une vidéo ou un bouton) : ❤️, comme sur Messenger
  if(e.target.closest('img,video,audio,button,a,.vc'))return;const m=at(e);if(!m||m.del||m.p||!m.id)return;const t=Date.now();
  if(tapId===m.id&&t-tapT<320){tapId='';const el=e.target.closest('.bub');if((m.re||{})[me]!=='❤️'){reactTo(m,'❤️');if(el){const h=document.createElement('i');h.className='rxheart';h.textContent='❤️';el.appendChild(h);setTimeout(()=>h.remove(),900)}}}
  else{tapId=m.id;tapT=t}});
 root.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-lpX,e.clientY-lpY)>10)clearTimeout(lpT)});
 root.addEventListener('pointerup',()=>clearTimeout(lpT));root.addEventListener('pointercancel',()=>clearTimeout(lpT));
 root.addEventListener('contextmenu',e=>{const m=at(e);if(!m)return;e.preventDefault();clearTimeout(lpT);if(!lpDone){lpDone=true;msgMenu(m)}});
 root.addEventListener('click',e=>{if(lpDone&&e.target.closest('.bub')){e.stopPropagation();e.preventDefault();lpDone=false}},true)}
function shrinkChat(file){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);
 img.onload=()=>{URL.revokeObjectURL(u);let s=Math.min(1,900/Math.max(img.width,img.height)),q=.72,d='';
  for(let t=0;t<6;t++){const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);d=c.toDataURL('image/jpeg',q);if(d.length<280000)break;s*=.8;q=Math.max(.5,q-.06)}
  d.length<280000?res(d):rej({message:_T_('Image trop lourde')})};
 img.onerror=()=>{URL.revokeObjectURL(u);rej({message:_T_('Image illisible')})};img.src=u})}
root.addEventListener('scroll',e=>{const m=e.target;if(m.id==='s-msgs')m._stick=m.scrollHeight-m.scrollTop-m.clientHeight<120},true);
root.addEventListener('load',e=>{const t=e.target;if(t.classList&&t.classList.contains('bimg')){const m=$('s-msgs');if(m&&m._stick!==false)m.scrollTop=m.scrollHeight}},true);
root.addEventListener('pointerdown',e=>{if(e.target.closest('.sendb'))e.preventDefault()});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{const m=$('s-msgs');if(m&&m._stick!==false)m.scrollTop=m.scrollHeight});
root.addEventListener('change',async e=>{if(e.target.id!=='s-photo'||!e.target.files||!e.target.files[0])return;
 try{const d=await shrink(e.target.files[0]);await on.savePhoto(me,d);photos[me]=d;phKeep(d);await save({ph:true});notify(_T_('Photo enregistrée'),_T_('Tes amis verront ta nouvelle photo.'))}catch(x){err=errMsg(x);render()}});
function shrink(file){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);
 img.onload=()=>{const s=192,c=document.createElement('canvas');c.width=c.height=s;const k=Math.max(s/img.width,s/img.height),w=img.width*k,h=img.height*k;
  c.getContext('2d').drawImage(img,(s-w)/2,(s-h)/2,w,h);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.8))};
 img.onerror=()=>{URL.revokeObjectURL(u);rej({message:_T_('Image illisible')})};img.src=u})}
// copie dans le presse-papiers (boutons 📋), avec une solution de secours pour les vieux navigateurs
async function copyTxt(txt,label){const done=()=>{notify(_T_('Copié 📋'),label+_T_(' est copié : colle-le où tu veux.'));buzz(15)};
 try{await navigator.clipboard.writeText(txt);done()}catch(_){try{const t=document.createElement('textarea');t.value=txt;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();done()}catch(__){notify(_T_('Copie impossible'),txt)}}}
// admin (clé admin sur ce téléphone) : copier le pseudo ou le code de n'importe quel joueur depuis sa carte
const isAdm=()=>{try{return !!localStorage.getItem('twk_admin')}catch(_){return false}};
function cardHtml(id){const p=P(id),fr=friends(),inc=incoming(),og=outgoing(),isMe=id===me;ensureStats(id);const bdg=BADGES.filter(bd=>bd[3](id));
 const recs=GAMES.filter(([k])=>sc(id,k)>0).map(([k,l,u])=>'<div'+(isMe?recA(k):'')+'><span>'+l+'</span><b>'+nf(sc(id,k))+' '+u+'</b></div>').join('');
 let acts='';
 if(isMe)acts=_T_('<span class="tag">C’est ta carte : c’est ce que voient les autres joueurs.</span>');
 else if(fr.includes(id))acts='<button class="sb ok" data-act="open" data-v="'+id+_T_('">Message</button><button class="sb no" data-act="rem" data-v="')+id+_T_('">Retirer</button>');
 else if(inc.includes(id))acts='<button class="sb ok" data-act="acc" data-v="'+id+_T_('">Accepter</button><button class="sb no" data-act="dec" data-v="')+id+_T_('">Refuser</button>');
 else if(og.includes(id))acts=_T_('<span class="tag">Demande envoyée</span>');
 else acts=_T_('<span class="tag">Pour l’ajouter, demande-lui son code ami (onglet Amis).</span>');
 if(!isMe)acts+='<button class="sb no" data-act="block" data-v="'+id+'">'+(confirmBlock===id?_T_('Confirmer le blocage'):_T_('Bloquer'))+'</button><button class="sb no" data-act="flag" data-v="'+id+_T_('">Signaler</button>');
 return '<div class="pc-ov" data-act="closecard"><div class="pc'+(banOf(id)?' hasban':'')+_T_('" data-act="noop"><button class="x" data-act="closecard" aria-label="Fermer">×</button>')+(banOf(id)?'<div class="pban '+banOf(id)+'"></div>':'')+av(id,96)+(isAdm()||isMe?'<h3 class="cpyt" data-act="cpya" data-v="ps|'+id+'">':'<h3>')+nmc(id)+' '+lvlChip(id)+'</h3>'+(ttlOf(id)?'<p class="pttl">'+ttlOf(id)+'</p>':'')+(isAdm()||isMe?'<p class="mut cpyt" data-act="cpya" data-v="code|'+id+'">#'+esc(p.code||'')+'</p><div class="cpyr cpyc"><button data-act="cpya" data-v="ps|'+id+_T_('">📋 Pseudo</button><button data-act="cpya" data-v="code|')+id+_T_('">📋 Code</button></div>'):'<p class="mut">#'+esc(p.code||'')+'</p>')+(bdg.length?'<div class="bdgs">'+bdg.map(bd=>'<i title="'+esc(bd[1]+' : '+bd[2])+'">'+bd[0]+'</i>').join('')+'</div>':'')+'<p class="bio">'+(p.bio?esc(p.bio):_T_('<span class="mut">Pas encore de bio.</span>'))+'</p>'+(recs?_T_('<h4>Records</h4><div class="stats">')+recs+'</div>':_T_('<p class="mut">Pas encore de record.</p>'))+'<div class="acts">'+acts+'</div></div></div>'}
/* ---------- ROUE DE LA FORTUNE + BOUTIQUE DE COSMÉTIQUES ---------- */
const WH=SHOP.wheel,WCOL=['#ff2e88','#06b6d4','#eab308','#9333ea','#16a34a'];
// boutons du haut (TWIKAP+, Profil, Vote) et cadeau de la roue : une courte animation toutes les 9 secondes, rien entre-temps
setInterval(()=>{if(document.hidden)return;const l=[...document.querySelectorAll('.awh,.wgift.on')].filter(e=>e.offsetParent);l.forEach(e=>e.classList.add('go'));setTimeout(()=>l.forEach(e=>e.classList.remove('go')),3300)},9000);
let wLed=null;let wReady=null,adsMod=null,wAds=false,wOv=null,wRot=0,wBusy=false,wTimer=null,walPend=false,shOv=null,shTab='b',shConf='',shBusy=false;
const ads=async()=>adsMod||(adsMod=await import('./ads.js'));
window.__adsMod=()=>adsMod; // lu par Paramètres › Admin (diagnostic du bandeau)
// TWIKAP+ s'affiche entre le haut de l'écran et la barre du bas de Social. La place libre (--navy) est mesurée sur la vraie barre
// et remesurée dès que l'écran bouge (rotation, clavier, nouvel affichage) : rien ne passe par-dessus la barre ni sous l'encoche.
// La Roue, elle, est un vrai écran de Social (onglet « Roue » de la barre du bas), comme Classements ou Amis.
let wRetryN=0,navT=null;
function navY(){const a=$('appv'),nb=a&&!a.hidden&&cur==='social'&&status==='ok'?a.querySelector('.stabs'):null;if(!nb)return -1;
 let y=nb.getBoundingClientRect().top;const pb=nb.querySelector('.play svg');if(pb)y=Math.min(y,pb.getBoundingClientRect().top-5);return Math.round(y-6)}
// place réelle pour le panneau de la Roue (hors marges) : la roue rétrécit sur les petits écrans pour que le bouton « Tourner » reste visible sans défiler
function wFit(){if(!wOv)return;const h=wOv.closest('.spane')||wOv,cs=getComputedStyle(h),a=Math.round(h.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom));if(a>0&&wOv.__a!==a){wOv.__a=a;wOv.style.setProperty('--wavail',a+'px')}wSize()}
// taille de la roue = place restante une fois tout le reste posé : tout l'écran Roue tient sans défiler, même sur petit téléphone
function wSize(){const b=wOv&&wOv.querySelector('.whb'),W_=b&&b.querySelector('.wwrap'),a=wOv&&wOv.__a;if(!W_||!a||!b.offsetParent)return;const cs=getComputedStyle(b);let u=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)+12;
 for(const c of b.children){if(c===W_||c.hidden||c.classList.contains('wwin')||getComputedStyle(c).position==='absolute')continue;const m=getComputedStyle(c);u+=c.offsetHeight+parseFloat(m.marginTop)+parseFloat(m.marginBottom)}
 const wm=getComputedStyle(W_),z=Math.round(Math.max(120,Math.min(b.clientWidth*.86,340,a-u-parseFloat(wm.marginTop)-parseFloat(wm.marginBottom))));if(W_.__z!==z){W_.__z=z;W_.style.setProperty('--wsz',z+'px')}}
function navSync(){const bc=document.body.classList;wFit();if(!bubOv){bc.remove('wheelon','navov');return false}
 const y=navY(),ok=y>120,r=document.documentElement.style;if(ok)r.setProperty('--navy',y+'px');else r.removeProperty('--navy');
 if(bubOv)bubOv.classList.toggle('intab',ok);bc.remove('wheelon');bc.toggle('navov',ok&&!!bubOv);return ok}
function navWatch(){const any=!!bubOv;if(any&&!navT)navT=setInterval(navSync,400);else if(!any&&navT){clearInterval(navT);navT=null;document.documentElement.style.removeProperty('--navy')}}
addEventListener('resize',navSync);addEventListener('orientationchange',navSync);if(window.visualViewport)visualViewport.addEventListener('resize',navSync);
function wheelClose(){if(!wOv||wBusy)return false;clearInterval(wTimer);clearInterval(wLed);clearTimeout(wRetry);wOv.remove();wOv=null;return true}
window.__wheelClose=wheelClose;
function navAfterRender(inChat){if(bubOv)navSync()}
// écran Roue : la roue (créée une seule fois) est posée dans la page de Social ; elle s'arrête dès qu'on change d'écran
const wKey=()=>(navigator.onLine?1:0)+'|'+modBan();
function wMount(){const host=root.querySelector('#w-host');
 if(host&&status==='ok'&&!cardId){const fresh=!wOv;if(fresh)wBuild();host.appendChild(wOv);if(fresh)wInit();else if(!wBusy){wLabels();wUpd()}root.dataset.wk=wKey();wFit();requestAnimationFrame(wFit);return}
 root.dataset.wk='';if(wOv&&!root.contains(wOv))wheelClose()}
addEventListener('resize',wFit);if(window.visualViewport)visualViewport.addEventListener('resize',wFit);
// Écran d'ouverture : Social s'ouvre sur la Roue. Avec l'option payante « Écran d'ouverture » (Paramètres), le joueur choisit un autre écran.
const START_OK=['wheel','rank','friends','chat','play'];
function startTab(){let v='';if(wal)v=wal.st||'';else try{const c=JSON.parse(localStorage.getItem('arc_st')||'null');if(c&&(!me||c.u===me))v=c.v}catch(_){}return START_OK.includes(v)?v:'wheel'}
window.__startTab=startTab;
// arrivée dans Social (accueil, Paramètres, lancement) : écran d'ouverture, sauf si on vient pour une discussion ou une carte
function socEnter(){if(chatWith||cardId)return;let t=startTab();if(t==='play')t='wheel';if(tab!==t){tab=t;err='';render()}}
window.__wheelAuto=socEnter;
function wheelBadge(){const b=$('wbadge');if(!b)return;let n=wal?wal.left+(wal.superReady?1:0)+(wal.gd===false?1:0):0;
 // plus de tours mais recharge dispo (appli Android, avec pubs) : petite pile sur le bouton 🎡
 if(!n&&wal&&!wal.rc&&window.Capacitor&&window.Capacitor.getPlatform&&window.Capacitor.getPlatform()==='android')n='🔋';b.textContent=n;b.style.display=n?'grid':'none'}
let walP=null;
// Éclats offerts par l'admin (concours) : petite annonce une seule fois, puis le serveur l'efface
let gmBusy=false;function gmNotice(){if(gmBusy||!wal||!(wal.gm>0)||!on)return;const sp=$('splash');if(sp&&!sp.classList.contains('hide')){setTimeout(gmNotice,1500);return}gmBusy=true;const n=wal.gm,why=wal.gr||_T_('Cadeau TWIKAP');notify('🎁 +'+n+_T_(' Éclats !'),why+_T_(' : ils sont déjà sur ton compte 💎'));chord([523,659,784,1047],70,.12);buzz(40);on.api('gmack',{n}).then(x=>{if(x&&x.ok&&wal)wal.gm=Math.max(0,(wal.gm||0)-n)}).catch(()=>{}).finally(()=>{gmBusy=false})}
/* Roue hors ligne : dernier solde et tours « sans pub » préparés par le serveur, gardés sur le téléphone. Sans réseau, la roue se joue en gains ÷3 ;
   au retour du réseau, le serveur recalcule et ajoute les Éclats (demande « spinoff »). wof = {u:joueur, w:solde, of:[[période,fin,résultats]…], p:{période: joué jusqu'au tour n}} */
let wof=null,wofB=null;
const wofSave=()=>{try{localStorage.setItem('twk_wof_'+wof.u,JSON.stringify(wof))}catch(_){}};
function wofLoad(){if(wof&&wof.u===me)return wof;wof=null;try{const o=JSON.parse(localStorage.getItem('twk_wof_'+me)||'null');if(o&&o.u===me&&o.w&&o.of&&o.p)wof=o}catch(_){}return wof}
const wofN=()=>me&&wofLoad()?Object.keys(wof.p).length:0; // périodes jouées sans réseau, pas encore envoyées
window.__walKeep=r=>{if(!me)return;const o=wofLoad();wof={u:me,w:r.w,of:r.of||(o&&o.of)||[],p:(o&&o.p)||{}};wofSave()}; // appelé par online.js à chaque solde reçu
// pas de réponse du serveur : on repart du dernier solde connu ; les tours reviennent à midi et à minuit comme d'habitude
function wofUse(){if(!me||!wofLoad())return false;if(!wal)wal=Object.assign({},wof.w);
 const n=Date.now(),x=wof.of.find(o=>o[1]>n);if(x&&n>wal.next){const p=wof.of.find(o=>Math.abs(o[1]-wal.next)<6e4);wal=Object.assign({},wal,{left:wal.per,rc:false,ra:0,next:x[1]},p&&p[0].slice(0,10)===x[0].slice(0,10)?{}:{ads:0,superReady:false,superUsed:false})}return true}
// joue le prochain tour préparé ; même forme de réponse que le serveur
function wofSpin(){if(!wofUse()||!(wal.left>0))return null;const n=Date.now(),x=wof.of.find(o=>o[1]>n),u=(wal.rc?wal.per:0)+wal.per-wal.left,i=x?+x[2][u]:NaN,win=WH.free[i];if(!win)return null;
 wof.w=Object.assign({},wal,{e:wal.e+win,tot:wal.tot+win,left:wal.left-1,ns:(wal.ns||0)+1});wof.p[x[0]]=u+1;wofSave();return{ok:true,idx:i,win,mode:'free',off:true,w:Object.assign({},wof.w)}}
function wofSync(){if(wofB)return wofB;if(!wofN()||!navigator.onLine)return Promise.resolve();const o=Object.entries(wof.p),u=me;
 return wofB=on.api('spinoff',{o}).then(r=>{if(!r||!r.ok||!wof||wof.u!==u)return;for(const[h,k]of o)if(wof.p[h]===k)delete wof.p[h];wofSave();if(r.n)toast('🎡 +'+nfr(r.win)+_T_(' Éclats ajoutés'));wRare(r)}).catch(()=>{}).finally(()=>{wofB=null})}
// Rappel toutes les 5 h (worker/rappel.js) : toucher la notif rapporte 5 Éclats, une seule fois par notif, donnés par le serveur.
// La clé reste sur le téléphone tant qu'il n'a pas répondu : pas de réseau, ou appli qui redémarre pour une mise à jour.
async function rappelPris(k){const C='twk_rappel';try{if(k)localStorage.setItem(C,k);else k=localStorage.getItem(C)}catch(_){}if(!k||!on||!me)return;const r=await on.api('rappel',{k});if(!r||!r.ok&&r.error!=='Rappel inconnu')return;try{localStorage.removeItem(C)}catch(_){}
 if(r.w){wal=r.w;wheelBadge();wUpd()}if(r.win){toast('💎 +'+nfr(r.win)+_T_(' Éclats !'));chord([660,880],60,.07);buzz(30)}}
// au retour du réseau : tours de roue et partie TwikapMaster joués sans réseau
const tmSync=async()=>{try{await TMX.sync()}catch(_){}};
addEventListener('online',()=>{if(wofN()||TMX.attente())setTimeout(()=>walletGet(true),1200);setTimeout(rappelPris,1500)});
function walletGet(quiet){if(!on||!me)return Promise.resolve(wal);if(walP)return walP;walAt=Date.now();const late=setTimeout(()=>{if(!wal&&wofUse()){wheelBadge();wUpd()}},5000);walP=(async()=>{try{await wofSync();await tmSync();const r=await on.api('wheel');if(!(r&&r.w)&&wofUse()){wheelBadge();wUpd()}if(r&&r.w){wal=r.w;ssSync();wgt();if('c' in r.w)consSet(r.w.c||'');if('u' in r.w)uiSet(r.w.u||'');gmNotice();wheelBadge();wUpd();shDraw();if(!quiet&&status==='ok'&&cur==='social'&&tab==='me')render()}}catch(_){}finally{clearTimeout(late);walP=null}return wal})();return walP}
// au retour dans l'appli : nouveaux tours (midi / minuit) et nouveau cadeau du jour
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&wal&&Date.now()>wal.next)walletGet(true)});
const fmtLeft=ms=>{const m=Math.max(1,Math.ceil(ms/60000)),h=Math.floor(m/60);return h?h+' h '+String(m%60).padStart(2,'0'):m+_T_(' min')};
const wVals=mode=>mode==='super'?WH.super:mode==='free'?WH.free:mode==='ad'?WH.ad:wAds&&navigator.onLine?WH.ad:WH.free;
function wSegs(nt){let o='';for(let i=0;i<5;i++){const a0=(i*72-126)*Math.PI/180,a1=(i*72-54)*Math.PI/180,r=100,P_=a=>(r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2);
 o+='<path class="wsg" d="M0 0L'+P_(a0)+'A100 100 0 0 1 '+P_(a1)+'Z" fill="'+WCOL[i]+'" style="fill:var(--w'+i+','+WCOL[i]+')" stroke="#0b0b14" stroke-width="2"/>'+(nt?'':'<g class="wlab" style="--a:'+i*72+'deg"><text class="wt" x="0" y="2" text-anchor="middle" dominant-baseline="middle">'+WH.ad[i]+'</text><image class="wd" href="ui/gem.webp" x="-10" y="12" width="20" height="20"/></g>')}
 for(let i=0;i<20;i++){const a=(i*18-90)*Math.PI/180;o+='<circle cx="'+(96*Math.cos(a)).toFixed(1)+'" cy="'+(96*Math.sin(a)).toFixed(1)+'" r="2.4" class="wled'+(i%2?' b':'')+'"/>'}return o}
const wTh=()=>{const v=(cos[me]&&cos[me].r)||(wal&&wal.r)||'';return v&&SHOPI[v]&&SHOPI[v].slot==='r'?v:''};
const wSvg=(nt,pv)=>'<svg viewBox="-104 -104 208 208"><circle class="wrim" r="103" fill="#0b0b14"/><g id="w-g" style="transform:rotate('+(nt||pv?0:wRot)+'deg);--wr:'+(nt||pv?0:wRot)+'deg">'+wSegs(nt)+'</g><circle class="wcen" r="21" fill="#0b0b14" stroke="#fff" stroke-width="3"/></svg>';
function wThApply(){const W_=wOv&&wOv.querySelector('.wwrap');if(W_)W_.className='wwrap'+(wTh()?' '+wTh():'')}
function wLabels(mode){if(!wOv)return;const v=wVals(mode);wOv.querySelectorAll('.wt').forEach((t,i)=>{t.textContent=v[i]});wOv.querySelector('.whl').classList.toggle('super',mode==='super')}
const pubTxt=e=>localStorage.getItem('twk_admin')?'<p>'+_T_('Pub : ')+esc(e)+'</p>':e.includes(_T_('aucune pub'))?'':'<p>'+_T_('La pub ne se lance pas. Vérifie ta connexion, ou coupe ton bloqueur de pub ou ton DNS privé.')+'</p>';
function wUpd(){if(!wOv)return;const w=wal,off=!navigator.onLine,A=wAds&&!off,E=$('w-e'),L=$('w-left'),S=$('w-sup'),GO=$('w-go'),SP=$('w-super'),O=$('w-odds'),PV=$('w-priv');if(E)E.textContent=w?nfr(w.e):'…';
 const GF=$('w-gift');if(GF){GF.hidden=!w||w.gd===undefined;if(w&&w.gd!==undefined)GF.innerHTML=w.gd?_T_('<span>✅ Cadeau du jour récupéré<small>Série de ')+w.gs+_T_(w.gs>1?' jours':' jour')+' · '+_T_('demain')+' : +'+w.gn+' 💎'+(w.gx>10?' <b class="xser">'+fois(w)+'</b>':'')+'</small></span>':_T_('<span>🎁 Cadeau du jour<small>Série de ')+w.gs+_T_(w.gs>1?' jours':' jour')+(w.gs%7===0?_T_(' · gros cadeau !'):'')+(w.gx>10?' <b class="xser">'+fois(w)+'</b>':'')+(w.ga?'<br>'+_T_('dont +{0} 💎 de bonus avant la sortie',nfr(w.ga)):'')+'</small></span><button id="w-gb"'+(giftBusy?' disabled':'')+'>+'+w.gn+' 💎</button>';GF.classList.toggle('on',!!(w&&w.gd===false))}
 if(w&&Date.now()>w.next&&Date.now()-walAt>15000)walletGet(true);
 if(!w){L.textContent=off?_T_('Connecte-toi une fois à internet : ensuite la roue marche aussi hors ligne.'):_T_('Chargement…');GO.disabled=true;GO.textContent=_T_('🎡 Tourner');return}
 L.innerHTML=_T_('<small>🎟️ Tours</small><b>')+w.left+'/'+w.per+'</b><small>'+(w.left<w.per?'+'+w.per+_T_(' dans ')+fmtLeft(w.next-Date.now()):_T_('Réserve pleine'))+'</small>';
 S.innerHTML=_T_('<small>⚡ Super Twist</small><div class="wbar"><i style="width:')+Math.min(100,w.ads/w.need*100)+'%"></i></div><small>'+(w.superUsed?_T_('utilisé, reviens demain'):w.superReady?_T_('prêt !'):Math.min(w.ads,w.need)+'/'+w.need+_T_(' pubs'))+'</small>';S.classList.toggle('on',!!w.superReady);
 SP.hidden=!w.superReady||wBusy||off;const paid=isPaid()&&!off,need=A&&wReady!==true&&!paid;GO.disabled=wBusy||!w.left||need;GO.classList.toggle('paid',paid&&!!w.left&&!wBusy);const FR=$('w-free');if(FR)FR.hidden=!(A&&w.left&&!wBusy&&!paid);
 const RC=$('w-rch');if(RC){const can=A&&!w.left&&!w.rc&&!paid;RC.hidden=!can;RC.disabled=wBusy||wReady!==true;RC.innerHTML=wBusy?_T_('Recharge en cours…'):wReady===true?_T_('🔋 Recharger ')+w.per+' tours · pub '+((w.ra||0)+1)+'/'+(w.rn||3):_T_('Chargement de la pub…')}
 GO.textContent=!w.left?_T_('Plus de tours · reviens dans ')+fmtLeft(w.next-Date.now()):paid?(wBusy?_T_('La roue tourne…'):_T_('🎡 Lancer la roue !')):A?(wReady===true?_T_('🎬 Regarder une pub et tourner'):wReady===false?_T_('Aucune pub dispo · nouvel essai…'):_T_('Chargement de la pub…')):_T_('🎡 Tourner (sans pub : gains ÷3)');
 O.innerHTML=_T_('<span class="wol">Chances</span>')+wVals().map((v,i)=>'<span class="woc" style="--c:var(--w'+i+','+WCOL[i]+')"><b>'+v+' 💎</b><small>'+WH.odds[i]+' %</small></span>').join('')+'<p class="wlife">'+_T_('🚫 1 mois sans pub hors de la roue : 1 chance sur {0} par tour',nfr(1000))+'<br>'+_T_('🚫 Stop pub à vie : 1 chance sur {0} par tour',nfr(139838160))+'</p>'+(wAds?(!off&&wReady===false&&adsMod&&adsMod.adError()?pubTxt(adsMod.adError()):''):_T_('<p>Avec l’appli Android à jour, une pub regardée = gains ×3.</p>'));
 const MD=$('w-mode');if(MD){const k=!w.left?'':paid?'paid':A?'ad':'free';MD.className='wmode '+k;MD.innerHTML=k==='paid'?_T_('✅ Pub regardée : gains ×3'):k==='ad'?_T_('🎬 Mode pub : gains ×3'):k==='free'?_T_('Mode sans pub : gains ÷3'):'';MD.hidden=!k}
 PV.hidden=!(adsMod&&adsMod.privacyNeeded());wSize()}
function wheelOpen(){if(!me||!myP){notify(_T_('Roue TWIKAP'),_T_('Connecte-toi d’abord : tes Éclats sont gardés sur ton compte.'));openApp('social');return}
 if(shOv&&window.__shopClose)window.__shopClose();if(bubOv&&window.__bubClose)window.__bubClose();if(cur!=='social')openApp('social');
 if(tab==='wheel'&&!chatWith&&!cardId&&wOv&&root.contains(wOv))return;tab='wheel';chatWith=null;cardId=null;err='';render()}
function wBuild(){if(wOv)return;trkScreen('wheel');
 wOv=document.createElement('div');wOv.className='whl-ov wscreen';
 wOv.innerHTML=_T_('<div class="whl wh2"><div class="whb"><div class="wtop"><h3>🎡 Roue TWIKAP</h3><div class="wbal">💎 <b id="w-e">…</b> Éclats</div></div><div class="wgift" id="w-gift" hidden></div><div class="wwrap')+(wTh()?' '+wTh():'')+'"><i class="wptr"></i>'+wSvg()+_T_('<b class="wlogo">T</b></div><div class="wstats"><p class="wleft" id="w-left"></p><div class="wsup" id="w-sup"></div></div><p class="wmode" id="w-mode"></p><button class="wbig" id="w-go"></button><button class="wbig rch" id="w-rch" hidden></button><button class="wbig sup" id="w-super" hidden>⚡ SUPER TWIST · sans pub, gains ×2</button><div class="wodds" id="w-odds"></div><div class="wrow"><button class="wlink wfree" id="w-free" hidden>Sans pub (gains ÷3)</button><button class="wlink" id="w-shop">🛍️ Boutique</button><button class="wlink" id="w-priv" hidden>Confidentialité des pubs</button></div></div></div>');
 wRetryN=0}
// une fois la roue posée dans la page : boutons, Éclats, pubs
function wInit(){
 $('w-go').onclick=()=>wSpin(false);$('w-super').onclick=()=>wSpin(true);$('w-free').onclick=()=>wSpin(false,true);$('w-rch').onclick=wRecharge;$('w-shop').onclick=()=>shopOpen();$('w-priv').onclick=()=>ads().then(m=>m.showPrivacy());$('w-gift').onclick=e=>{if(e.target.closest('#w-gb'))giftClaim()};
 wUpd();walletGet(true);wTimer=setInterval(wUpd,30000);wLed=setInterval(()=>{if(wOv&&!document.hidden)wOv.classList.toggle('wlt')},500);
 wReady=null;ads().then(m=>{wAds=m.adsSupported();wLabels();wUpd();wLoad()}).catch(()=>{});
 snd(660,.06,'triangle',.04,200)}
let wRetry=null;
// Pub regardée : le tour est gardé jusqu'à ce que le joueur lance la roue lui-même (1 h max)
let wPaid=null;try{wPaid=JSON.parse(localStorage.getItem('twk_wpaid')||'null');if(wPaid&&Date.now()-wPaid.t>36e5)wPaid=null}catch(e){}
const setPaid=v=>{wPaid=v;try{v?localStorage.setItem('twk_wpaid',JSON.stringify(v)):localStorage.removeItem('twk_wpaid')}catch(e){}};
const isPaid=()=>!!(wPaid&&wPaid.u===me&&Date.now()-wPaid.t<36e5);
function wLoad(){clearTimeout(wRetry);if(!wAds||!wOv||!adsMod)return;if(document.hidden){wRetry=setTimeout(wLoad,15000);return}wReady=null;wUpd();adsMod.preloadAd(me).then(ok=>{if(!wOv)return;wReady=!!ok;wUpd();if(ok)wRetryN=0;else wRetry=setTimeout(wLoad,Math.min(6000*Math.pow(2,wRetryN++),90000))})}
// Recharge des tours : 3 pubs → les tours reviennent (1 fois par période de 12 h), ensuite chaque tour demande sa pub comme d'habitude
async function wRecharge(){if(wBusy||!wal||!wAds||wReady!==true)return;wBusy=true;wUpd();let prov='';
 try{const r=await (await ads()).showRewarded(me);
  if(r==='cancel'){toast(_T_('Pub fermée avant la fin : elle ne compte pas.'));return}
  if(r!=='ok'){toast(_T_('La pub n’a pas pu se lancer, réessaie.'));return}
  prov=adsMod&&adsMod.adProvider?adsMod.adProvider():'';
  let res=null;for(let k=0;k<7;k++){res=await on.api('recharge',{last:k===6,p:prov});if(!(res&&res.wait))break;await new Promise(r=>setTimeout(r,1500))}
  if(!res||!res.ok){if(res&&res.w)wal=res.w;toast((res&&res.error)||_T_('Erreur, réessaie.'));return}
  wal=res.w;walAt=Date.now();
  if(res.done){toast('🔋 '+wal.per+_T_(' tours rechargés ! (une pub par tour, comme d’habitude)'));chord([523,659,784,1047],70,.09);buzz([30,40,30])}
  else{toast(_T_('🔋 Pub ')+res.ra+'/'+(wal.rn||3)+' — encore '+((wal.rn||3)-res.ra)+_T_(' pour recharger'));chord([660,880],60,.06)}
 }catch(x){toast(_T_('Erreur, réessaie.'))}
 finally{wBusy=false;wheelBadge();wUpd();wLoad()}}
const wRare=res=>{if(res.life)setTimeout(()=>{toast(_T_('🏆 INCROYABLE ! Stop pub à vie : plus jamais de pub hors de la roue !'));chord([523,659,784,1047,1319,1568,2093],90,.14);buzz([80,40,80,40,80,40,200]);if(wOv)confetti(wOv.querySelector('.whl'),200)},900);else if(res.noads)setTimeout(()=>{toast(_T_('🚫 JACKPOT RARE ! 1 mois sans bandeaux de pub !'));chord([523,659,784,1047,1319,1568],80,.12);buzz([60,40,60,40,120])},900)};
async function wSpin(sup,free){if(wBusy||!wal)return;const off=!navigator.onLine,A=wAds&&!off,paid=!sup&&!free&&!off&&isPaid();if(!sup&&A&&!free&&!paid&&wReady!==true)return;wBusy=true;wUpd();let mode=sup?'super':'free',note='',prov='';
 try{
  if(paid){mode='ad';prov=wPaid.p||''}
  else if(!sup&&A&&!free){const r=await (await ads()).showRewarded(me);
   if(r==='cancel'){toast(_T_('Pub fermée avant la fin : pas de tour cette fois.'));return}
   if(r!=='ok'){toast(_T_('La pub n’a pas pu se lancer, réessaie.'));return}
   // pas de lancement automatique : le joueur lance la roue quand il est revenu dessus
   setPaid({p:adsMod&&adsMod.adProvider?adsMod.adProvider():'',t:Date.now(),u:me});chord([660,880,1047],60,.08);buzz(30);return}
  else if(!sup)note=_T_('Tour sans pub : gains ÷3.')
  let res=null;for(let k=0;k<7;k++){res=await on.api('spin',{mode,last:k===6,p:prov});if(!(res&&res.wait))break;if(k===1&&$('w-go'))$('w-go').textContent=_T_('Vérification de la pub…');await new Promise(r=>setTimeout(r,1500))}
  if(res&&res.net&&mode==='free'&&(res=wofSpin()||res).off)note=_T_('Hors ligne · gains ÷3 · ajoutés à ton compte au retour du réseau.');
  if(!res||!res.ok){if(res&&res.w)wal=res.w;toast((res&&res.wait)?_T_('La pub n’est pas encore confirmée, réessaie dans un instant.'):(res&&res.error)||_T_('Erreur, réessaie.'));return}
  if(paid)setPaid(null);
  if(!wOv)return;if(res.unverified)note=_T_('Pub pas confirmée à temps : gains ÷3.');mode=res.mode||mode;wLabels(mode);if($('w-go'))$('w-go').textContent=_T_('La roue tourne…');$('w-super').hidden=true;const g=$('w-g'),target=-res.idx*72+(Math.random()*44-22);
  wRot=wRot+1800+(((target-wRot)%360)+360)%360;g.style.transition='transform 4.6s cubic-bezier(.12,.72,.08,1),--wr 4.6s cubic-bezier(.12,.72,.08,1)';g.style.transform='rotate('+wRot+'deg)';g.style.setProperty('--wr',wRot+'deg');
  [0,90,180,270,360,460,570,690,820,960,1110,1280,1470,1690,1940,2230,2570,2960,3420,3950].forEach(t=>setTimeout(()=>snd(900,.02,'square',.025),t));
  await new Promise(r=>setTimeout(r,4700));
  wal=res.w;walAt=Date.now();wheelBadge();wRare(res);chord(mode==='super'?[523,659,784,1047,1319]:[523,659,784,1047],70,.12);buzz([40,40,80]);
  if(wOv){const d=document.createElement('div');d.className='wwin';d.innerHTML=(mode==='super'?_T_('<em>⚡ SUPER TWIST ⚡</em>'):'')+'<b>+'+res.win+_T_('</b><span>Éclats 💎</span>')+(note?'<small>'+note+'</small>':'')+_T_('<small>Touche pour continuer</small>');d.onclick=()=>d.remove();wOv.querySelector('.whl').appendChild(d);setTimeout(()=>d.remove(),3500);if(res.win>=200||mode==='super')confetti(wOv.querySelector('.whl'),mode==='super'||res.win>=500?150:90)}
  if(cur==='social'&&tab==='me')render()
 }finally{wBusy=false;wLabels();wUpd();wLoad()}}
// confettis (gros gains, cadeau du jour)
function confetti(host,n){if(!host||document.hidden)return;const c=document.createElement('canvas'),r=host.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1);c.className='cfx';c.width=r.width*k;c.height=r.height*k;host.appendChild(c);const x=c.getContext('2d'),C=['#facc15','#ff2e88','#22d3ee','#a855f7','#4ade80','#fb923c','#fff'];
 const P=Array.from({length:n||90},()=>({x:c.width/2+(Math.random()-.5)*c.width*.2,y:c.height*.42,vx:(Math.random()-.5)*16*k,vy:(-Math.random()*15-5)*k,w:(4+Math.random()*5)*k,h:(7+Math.random()*7)*k,a:Math.random()*6,va:(Math.random()-.5)*.4,c:C[Math.random()*C.length|0]}));
 let t0=performance.now();const f=t=>{const e=t-t0;x.clearRect(0,0,c.width,c.height);for(const p of P){p.vy+=.45*k;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;x.save();x.globalAlpha=Math.max(0,1-e/2200);x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.a*2)));x.restore()}if(e<2200&&c.isConnected)requestAnimationFrame(f);else c.remove()};requestAnimationFrame(f)}
// Widget Android (appli 3.4 et plus) : il garde la journée et les mots traduits, puis demande lui-même le classement au serveur. Déconnecté : vidé.
let wgD=null;
function wgt(){if(!TN||me&&!(myP&&wal&&wal.gx))return;const d=me?JSON.stringify({t:{v:_T_('valider'),ok:_T_('validée'),dm:_T_('demain'),ti:_T_('Classement de la semaine'),J:LANG==='fr'?'J':'',P:myP.pseudo||''},j:widgetJours(wal,clockNow(Date.now()).day,_T_,v=>v.toLocaleString(LOC))}):'';
 if(d===wgD)return;wgD=d;TN.widget({d}).then(()=>{window.__wgt=1}).catch(()=>{})}
let giftBusy=false;
async function giftClaim(quiet){if(giftBusy||!on||!me)return;giftBusy=true;wUpd();try{const r=await on.api('gift');if(r&&r.w){wal=r.w;walAt=Date.now();wheelBadge();wgt();if(lbs.sem)lbs.sem.at=0}
 if(r&&r.ok&&r.win){if(!quiet){chord([523,659,784,1047,1319],70,.12);buzz([30,30,60])}toast('🎁 +'+r.win+_T_(' Éclats ajoutés')+(quiet?'':_T_(' · série de ')+r.streak+_T_(r.streak>1?' jours':' jour')));if(wOv)confetti(wOv.querySelector('.whl'),r.streak%7===0?150:80)}
 else if(r&&r.error&&!quiet)toast(r.error)}finally{giftBusy=false;wUpd();shDraw();if(status==='ok'&&cur==='social'&&tab==='me')render()}}
/* boutique */
const SH0=()=>({b:null,f:null,n:null,t:null,m:null,s:null,o:null,g:null,c:null,r:null,u:null});let shPv=SH0();
const SHT=[['b','🖼️',_T_('Bannières')],['f','✨',_T_('Effets photo')],['n','🎨',_T_('Pseudo')],['t','🏷️',_T_('Titres')],['m','💬',_T_('Bulles')],['s','🚀',_T_('Envoi')],['o','🔊',_T_('Sons')],['g','😎',_T_('Badges')],['c','🎮',_T_('Console')],['r','🎡',_T_('Roue')],['u','🖌️',_T_('Thème appli')]];
const shPrice=(it,w)=>w&&w.deal===it.id&&w.dp?w.dp:it.price;
const shSync=w=>{cos[me]=Object.assign({},cos[me],{b:w.b,f:w.f,n:w.n,t:w.t,m:w.m,s:w.s,o:w.o,g:w.g,c:w.c,r:w.r,u:w.u});consSet(w.c||'');uiSet(w.u||'');wThApply()};
function shopOpen(){if(!me||!myP){notify(_T_('Boutique'),_T_('Connecte-toi d’abord.'));openApp('social');return}if(shOv)return;trkScreen('shop');shPv=SH0();shConf='';
 shOv=document.createElement('div');shOv.className='whl-ov shp';shOv.innerHTML=_T_('<div class="whl"><button class="wx" aria-label="Fermer">×</button><h3>🛍️ Boutique</h3><div class="wbal">💎 <b id="sh-e">…</b> Éclats</div><div class="scol" id="sh-col"></div><div id="sh-pc"></div><div id="sh-deal"></div><div class="stabs2 s4">')+SHT.map(([k,ic,l])=>'<button data-t="'+k+'"><i>'+ic+'</i>'+l+'<u data-tc="'+k+'"></u></button>').join('')+'</div><div class="sgrid" id="sh-g"></div><div class="sbar" id="sh-bar"></div></div>';
 document.body.appendChild(shOv);const close=()=>{if(!shOv)return;shOv.remove();shOv=null;shConf=''};window.__shopClose=close;
 shOv.addEventListener('click',async e=>{if(e.target===shOv||e.target.classList.contains('wx')){close();return}const t=e.target.closest('[data-t]');if(t){shTab=t.dataset.t;shConf='';shDraw();return}
  const sl=e.target.closest('[data-sel]');if(sl){const it=SHOPI[sl.dataset.sel];if(!it)return;shTab=it.slot;shPv[shTab]=it.id;shConf='';if(it.slot==='o')playO(it.id);else snd(700,.04,'triangle',.03);if(it.slot==='s')playSendFx(it.id);shDraw();if(sl.classList.contains('sdeal'))$('sh-bar').scrollIntoView({block:'nearest',behavior:'smooth'});return}
  if(e.target.closest('[data-roue]')){close();wheelOpen();return}if(e.target.closest('[data-szn]')){close();bubOpen();return}
  const b=e.target.closest('[data-buy],[data-eq]');if(!b||shBusy)return;
  if(b.dataset.buy){const id=b.dataset.buy;if(shConf!==id){shConf=id;shDraw();return}shBusy=true;b.textContent='…';const r=await on.api('shop',{op:'buy',item:id});shBusy=false;shConf='';
   if(r&&r.ok){wal=r.w;shSync(r.w);shPv=SH0();chord([659,784,988,1319],60,.1);buzz(40);toast((SHOPI[id]||{}).name+_T_(' débloqué et équipé !'))}else toast((r&&r.error)||_T_('Erreur, réessaie.'))}
  else{const sl2=b.dataset.sl,id=b.dataset.eq;shBusy=true;const r=await on.api('shop',{op:'equip',slot:sl2,item:id});shBusy=false;if(r&&r.ok){wal=r.w;shSync(r.w);shPv[sl2]=null;snd(700,.05,'triangle',.04)}else toast((r&&r.error)||_T_('Erreur, réessaie.'))}
  shDraw();wUpd();if(status==='ok'&&cur==='social')render()});
 shDraw();if(!wal||Date.now()-walAt>20000)walletGet(true)}
const SHMS={m:'Salut ! 👋',s:'GG 🔥'};
const cskH=(id,big)=>'<div class="csk'+(big?' big':'')+(id?' '+id:'')+'"><i class="cs-s"></i><i class="cs-d"></i><i class="cs-b"></i><i class="cs-a"></i></div>';
function shTile(i,sm){if(i.slot==='u')return '<div class="spv uiw"><div class="uip ui-'+i.id+'"><i></i><i></i><i></i></div></div>';if(i.slot==='r')return '<div class="spv wtp"><svg class="wmini '+i.id+'" viewBox="-104 -104 208 208"><circle class="wrim" r="103" fill="#0b0b14"/>'+wSegs(1)+'<circle class="wcen" r="21" fill="#0b0b14" stroke="#fff" stroke-width="3"/></svg></div>';if(i.slot==='c')return '<div class="spv csp">'+cskH(i.id)+'</div>';if(i.slot==='m')return '<div class="spv mbp"><span class="bub bs mine '+i.id+_T_('">Salut ! 👋</span></div>');if(i.slot==='s'||i.slot==='o'||i.slot==='g')return '<div class="spv emp'+(i.slot==='o'?' snd':'')+'">'+icH(i)+'</div>';return i.slot==='b'?'<div class="spv ban '+i.id+'"></div>':i.slot==='f'?'<div class="spv fxp">'+avFx(me,sm,i.id)+'</div>':i.slot==='n'?'<div class="spv ncp"><span class="nc '+i.id+'">'+esc(name(me))+'</span></div>':'<div class="spv ttp">'+ttlChip(i.id)+'</div>'}
// objets Fondateur : 10 000 tours de roue, ou droit gagné lors d'un événement (le serveur vérifie aussi)
const exN=w=>(w&&w.exn)||SHOP.exSpins||10000,exLock=(i,w)=>!!(i&&i.ex)&&!(w&&(w.fx||(w.ns||0)>=exN(w)));
// objet de saison : visible s'il est gagné, ou pendant son mois
const szVu=(i,own)=>!i.sz||own.includes(i.id)||i.sz===new Date().getMonth()+1;
function shDraw(){if(!shOv)return;const w=wal,e=$('sh-e');if(e)e.textContent=w?nfr(w.e):'…';{const nO=w?SHOP.items.filter(i=>w.own.includes(i.id)&&!i.adm&&!i.sz).length:0,nT=SHOP.items.filter(i=>!i.adm&&!i.sz).length,cl=$('sh-col');if(cl)cl.innerHTML=w?_T_('<span>Collection ')+nO+'/'+nT+'</span><i><b style="width:'+Math.round(nO/nT*100)+'%"></b></i>':''}shOv.querySelectorAll('[data-t]').forEach(b=>{const o=b.dataset.t===shTab;b.classList.toggle('on',o);if(o&&!b._sv){b.parentNode.querySelectorAll('[data-t]').forEach(x=>x._sv=0);b._sv=1;try{b.scrollIntoView({block:'nearest',inline:'center'})}catch(_){}}});shOv.querySelectorAll('[data-tc]').forEach(u=>{const l=SHOP.items.filter(i=>i.slot===u.dataset.tc&&szVu(i,w?w.own:[])),o=w?l.filter(i=>w.own.includes(i.id)).length:0;u.textContent=w?o+'/'+l.length:''});
 const own=w?w.own:[],cur_=k=>shPv[k]===null?(w&&w[k])||'':shPv[k],pb=cur_('b'),pf=cur_('f'),pn=cur_('n'),pt=cur_('t'),pm=cur_('m'),pe=cur_('g');
 $('sh-pc').innerHTML=shTab==='r'?'<div class="spc csv"><div class="wwrap wpv'+(cur_('r')?' '+cur_('r'):'')+'"><i class="wptr"></i>'+wSvg(0,1).replace('id="w-g" ','')+_T_('<b class="wlogo">T</b></div><small>Aperçu de ta roue</small></div>'):shTab==='u'?'<div class="spc csv"><div class="uip big'+(cur_('u')?' ui-'+cur_('u'):' ui-none')+_T_('"><i></i><i></i><i></i></div><small>Aperçu · change les couleurs de Social et des fenêtres (en mode sombre)</small></div>'):shTab==='c'?'<div class="spc csv">'+cskH(cur_('c'),1)+_T_('<small>Aperçu de ta console · elle change les couleurs de l’accueil et des manettes</small></div>'):'<div class="spc"><div class="spb '+(pb||'none')+'"></div><div class="spa">'+avFx(me,68,pf)+'</div><b>'+(pn?'<span class="nc '+pn+'">'+esc(name(me))+'</span>':esc(name(me)))+(pe&&SHOPI[pe]?' '+icH(SHOPI[pe]):'')+'</b>'+(pt?'<div>'+ttlChip(pt)+'</div>':'')+(shTab==='m'||shTab==='s'||shTab==='o'?'<div class="spm"><span class="bub '+(pm?'bs '+pm+' ':'')+_T_('mine">Salut ! 👋</span></div>'):'')+'<small>'+(shTab==='s'?_T_('Touche un effet pour le voir'):shTab==='o'?_T_('Touche un son pour l’écouter · tes potes l’entendent quand tu leur écris'):shTab==='g'?_T_('Ton badge s’affiche après ton pseudo, même dans les notifs de tes potes'):_T_('Aperçu de ton profil'))+'</small></div>';
 const dl=w&&w.deal&&SHOPI[w.deal];
 $('sh-deal').innerHTML=dl&&!own.includes(dl.id)?'<button class="sdeal" data-sel="'+dl.id+_T_('"><span class="sdl">⭐ OFFRE DU JOUR<small>-')+(SHOP.deal||40)+' % · encore '+fmtLeft((()=>{const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);return m-n})())+'</small></span>'+shTile(dl,34)+'<span class="sdp"><s>'+nfr(dl.price)+'</s><b>💎 '+nfr(w.dp)+'</b></span></button>':'';
 const eq=w?w[shTab]:'',sel=shPv[shTab]===null?'':shPv[shTab];
 const items=SHOP.items.filter(i=>i.slot===shTab&&(!i.adm||own.includes(i.id))&&szVu(i,own)).sort((x,y)=>x.price-y.price);
 $('sh-g').className='sgrid'+(shTab==='b'||shTab==='t'?' c2':'');$('sh-g').innerHTML=items.map(i=>{const has=own.includes(i.id),q=eq===i.id,pr=shPrice(i,w);
  return '<button class="sit'+(i.slot==='t'?' tt':'')+(sel===i.id?' sel':'')+(q?' eq':'')+'" data-sel="'+i.id+'" style="--rc:'+rar(i.price)[1]+'">'+(pr<i.price&&!has?'<em class="sdb">-'+(SHOP.deal||40)+' %</em>':'')+'<span class="srar">'+uiImg(rarK(i.price))+rar(i.price)[0]+'</span>'+shTile(i,40)+'<b>'+esc(i.name)+'</b><small>'+(q?_T_('✓ Équipé'):has?_T_('Possédé'):i.adm?_T_('👑 Offert'):i.sz?_T_('🎖️ Saison'):(exLock(i,w)?'🔒 ':'')+'💎 '+(pr>=1e6?(pr/1e6).toLocaleString(LOC)+' M':nfr(pr)))+'</small></button>'}).join('');
 const it=sel&&SHOPI[sel],bar=$('sh-bar');
 if(!it){const no=items.filter(i=>!own.includes(i.id)).length;bar.classList.remove('on');bar.innerHTML=_T_('<p class="wodds">Touche un objet pour l’essayer sur ton profil. ')+(no?no+_T_(no>1?' objets':' objet')+_T_(' à débloquer ici.'):_T_('Tu as tout débloqué ici 🔥'))+'</p>';return}
 const has=own.includes(it.id),q=eq===it.id,r=rar(it.price),pr=shPrice(it,w),can=w&&w.e>=pr;
 const lk=!has&&exLock(it,w),act=!has&&it.sz?'<button class="wbig" data-szn="1">'+_T_('🎖️ Voir la saison')+'</button><p class="wodds">'+_T_('Cet objet se gagne en jouant, dans le parcours du mois.')+'</p>':!has&&it.adm?_T_('<button class="wbig alt" disabled>👑 Réservé aux Co-fondateurs</button><p class="wodds">Cette collection ne s’achète pas : elle est offerte par TWIKAP à ses Co-fondateurs.</p>'):lk?'<button class="wbig alt" disabled>🔒 '+nfr(w?w.ns||0:0)+' / '+nfr(exN(w))+_T_(' tours de roue</button><p class="wodds">Objet Fondateur : achetable après ')+nfr(exN(w))+_T_(' tours de roue, ou si tu gagnes le droit lors d’un événement TWIKAP.</p>'):q?'<button class="wbig alt" data-eq="" data-sl="'+it.slot+_T_('">Retirer</button>'):has?'<button class="wbig" data-eq="'+it.id+'" data-sl="'+it.slot+_T_('">Équiper</button>'):can?'<button class="wbig '+(shConf===it.id?'cf':'')+'" data-buy="'+it.id+'">'+(shConf===it.id?_T_('Confirmer l’achat ?'):'Acheter · 💎 '+nfr(pr))+'</button>':_T_('<button class="wbig alt" data-roue="1">🎡 Il te manque ')+nfr(pr-(w?w.e:0))+_T_(' 💎 · va à la roue</button>');
 bar.classList.add('on');bar.innerHTML='<div class="sinfo"><b>'+esc(it.name)+'</b><span style="color:'+r[1]+'">'+r[0]+'</span></div>'+act}
// ----- Achat d'Éclats avec Google Play (appli installée depuis le Play Store) : le serveur vérifie chaque achat chez Google -----
const IAPL=SHOP.iap||[];let iapSt=null,iapProds=[],iapMod=null,iapRec=false,iapBusy=false;
const iapOk=()=>Capacitor.getPlatform()==='android'&&STORE&&Capacitor.isPluginAvailable('NativePurchases');
async function iapLoad(){if(iapSt==='ok'||iapSt==='load')return;if(!(Capacitor.getPlatform()==='android'&&STORE)){iapSt='web';return}if(!iapOk()){iapSt='old';return}
 iapSt='load';try{iapMod=iapMod||await import('@capgo/native-purchases');const P=iapMod.NativePurchases;const sup=await P.isBillingSupported();if(!sup||!sup.isBillingSupported){iapSt='off';return}
  const r=await P.getProducts({productIdentifiers:IAPL.map(x=>x.id),productType:iapMod.PURCHASE_TYPE.INAPP});iapProds=(r&&r.products)||[];iapSt=iapProds.length?'ok':'none'}catch(_){iapSt='off'}finally{iapRecover();bubRender()}}
async function iapSend(id,token,quiet){const r=await on.api('iap',{product:id,token});
 if(r&&r.ok){if(r.w){wal=r.w;ssSync();wheelBadge()}if(r.don)DON.merci();if(r.unlock&&!r.already)toast(_T_('🚪 Changement d’écran d’ouverture acheté !'));if(!r.consumed)try{await iapMod.NativePurchases.consumePurchase({purchaseToken:token})}catch(_){}
  if(r.got&&!r.unlock){const fin=()=>{chord([523,659,784,1047,1319],70,.1);buzz([40,40,40,40,80])};
   // cadeau de préinscription : il arrive au premier lancement, donc le message attend que la récompense du jour soit fermée
   if(id===SHOP.pre.id)ANNIV.plusTard(()=>{notify(_T_('🎁 Merci pour ta préinscription !'),'💎 +'+nfr(r.got)+_T_(' Éclats offerts. Bienvenue dans TWIKAP Arcade !'),12e3);fin()});else{toast('💎 +'+nfr(r.got)+_T_(' Éclats ! Merci pour ton soutien ❤️'));fin()}}return true}
 if(!quiet)toast((r&&r.error)||_T_('Achat pas encore vérifié, réessaie dans un instant.'));return false}
// achats payés mais pas encore crédités (appli fermée pendant l'achat, pas de réseau…) et cadeau de préinscription donné par Google Play à l'installation : on les renvoie au serveur, même si aucun pack n'est en vente
async function iapRecover(){if(iapRec||!iapMod||!me)return;iapRec=true;try{const r=await iapMod.NativePurchases.getPurchases({productType:iapMod.PURCHASE_TYPE.INAPP});
 for(const p of (r&&r.purchases)||[])if(p.purchaseToken&&(IAPL.some(x=>x.id===p.productIdentifier)||p.productIdentifier===SHOP.pre.id||p.productIdentifier===SS_ID||DON.ids.includes(p.productIdentifier))&&String(p.purchaseState)==='1')await iapSend(p.productIdentifier,p.purchaseToken,true)}catch(_){}}
// dons : prix demandés à part, pour que la boutique d'Éclats marche même si ces produits n'existent pas encore dans la Play Console
async function donProduits(ids){if(!STORE)return[];if(!iapOk())return[];iapMod=iapMod||await import('@capgo/native-purchases');const r=await iapMod.NativePurchases.getProducts({productIdentifiers:ids,productType:iapMod.PURCHASE_TYPE.INAPP}),l=(r&&r.products)||[];return ids.map(i=>l.find(p=>p.identifier===i)).filter(p=>p&&p.priceString)}
async function iapBuy(id){if(iapBusy||!iapMod||!me)return;iapBusy=true;bubRender();
 try{const a=await on.api('iapacct');const tr=await iapMod.NativePurchases.purchaseProduct({productIdentifier:id,productType:iapMod.PURCHASE_TYPE.INAPP,isConsumable:true,autoAcknowledgePurchases:false,appAccountToken:a&&a.acct||undefined});
  if(!tr||!tr.purchaseToken){toast(_T_('Achat non terminé.'));return}
  if(String(tr.purchaseState)==='2'){toast(_T_('Paiement en attente : tes Éclats arriveront dès que Google l’aura validé.'));return}
  let ok=false;for(let k=0;k<3&&!ok;k++){ok=await iapSend(id,tr.purchaseToken,k<2);if(!ok)await new Promise(z=>setTimeout(z,2000))}}
 catch(x){const m=String(x&&x.message||x||'');toast(/cancel|annul/i.test(m)?_T_('Achat annulé.'):_T_('Achat impossible : ')+m.slice(0,80))}
 finally{iapBusy=false;bubRender()}}
// ----- Écran d'ouverture : chaque changement coûte un achat Google Play de 0,50 € (produit consommé), vérifié par le serveur comme les Éclats -----
// le choix est gardé sur le serveur (wal.st) ; wal.sc = changements achetés ou offerts pas encore utilisés
const SS_ID=((SHOP.unlock||[])[0]||{}).id||'ecran_ouverture';let ssBusy=false,ssPrice='';
// petit rappel local du choix (pour ouvrir le bon écran avant la réponse du serveur) ; c'est le serveur qui décide
function ssSync(){try{if(wal&&me){if(wal.st)localStorage.setItem('arc_st',JSON.stringify({u:me,v:wal.st}));else localStorage.removeItem('arc_st')}}catch(_){}}
const SNAME={wheel:_T_('🎡 Roue'),rank:_T_('🏆 Classements'),friends:_T_('👥 Amis'),chat:_T_('💬 Discussions'),play:_T_('🎮 Jeux')};
const ssCan=()=>Capacitor.getPlatform()==='android'&&STORE;
const ssN=()=>wal&&wal.sc>0?wal.sc:0;
async function ssLoadPrice(d){if(ssPrice||!ssCan()||!iapOk())return;try{iapMod=iapMod||await import('@capgo/native-purchases');const r=await iapMod.NativePurchases.getProducts({productIdentifiers:[SS_ID],productType:iapMod.PURCHASE_TYPE.INAPP});const pr=r&&r.products&&r.products[0];if(pr&&pr.priceString){ssPrice=pr.priceString;d&&d.querySelectorAll('.ssp').forEach(x=>{x.textContent=ssPrice})}}catch(_){}}
async function ssSet(v){const r=await on.api('startset',{v});if(r&&r.w){wal=r.w;ssSync()}if(r&&r.ok){if(!r.same)toast(_T_('L’appli s’ouvrira sur : ')+SNAME[v]);if(window.__setRender)window.__setRender();return true}toast((r&&r.error)||_T_('Erreur, réessaie.'));return false}
// achat d'un changement puis application directe du choix v
async function ssBuy(v,d){if(ssBusy)return;if(!ssCan()){notify(_T_('Écran d’ouverture'),_T_('L’achat se fait dans l’appli Android installée depuis le Play Store.'));return}if(!iapOk()){notify(_T_('Mise à jour requise'),_T_('Mets à jour l’appli depuis le Play Store pour cet achat.'));return}
 ssBusy=true;if(d)d.querySelectorAll('button').forEach(b=>{b.disabled=true});
 try{iapMod=iapMod||await import('@capgo/native-purchases');const a=await on.api('iapacct');
  const tr=await iapMod.NativePurchases.purchaseProduct({productIdentifier:SS_ID,productType:iapMod.PURCHASE_TYPE.INAPP,isConsumable:true,autoAcknowledgePurchases:false,appAccountToken:a&&a.acct||undefined});
  if(!tr||!tr.purchaseToken){toast(_T_('Achat non terminé.'));return}
  if(String(tr.purchaseState)==='2'){toast(_T_('Paiement en attente : ton changement arrivera dès que Google l’aura validé.'));return}
  let ok=false;for(let k=0;k<3&&!ok;k++){ok=await iapSend(SS_ID,tr.purchaseToken,k<2);if(!ok)await new Promise(z=>setTimeout(z,2000))}
  if(ok&&ssN()){if(d)d.remove();await ssSet(v)}}
 catch(x){const m=String(x&&x.message||x||'');toast(/cancel|annul/i.test(m)?_T_('Achat annulé.'):_T_('Achat impossible : ')+m.slice(0,80))}
 finally{ssBusy=false;if(d)d.querySelectorAll('button').forEach(b=>{b.disabled=false})}}
function startPick(){if(!me||!myP){notify(_T_('Écran d’ouverture'),_T_('Connecte-toi d’abord dans Social.'));return}
 const cur0=startTab(),n=ssN(),pr='<b class="ssp">'+(ssPrice||'0,50 €')+'</b>';
 const d=chooser(_T_('<h3>🚪 Écran d’ouverture</h3><p class="mut">Quand tu ouvres l’appli, elle s’ouvre sur :</p>')+'<div class="langl">'+START_OK.map(k=>'<button class="sbig'+(k===cur0?' on':'')+'" data-c="'+k+'">'+(k===cur0?'✓ ':'')+SNAME[k]+'</button>').join('')+'</div>'+
  '<p class="mut tiny center">'+(n?_T_('Changement disponible : ')+n+'.':_T_('Chaque changement coûte ')+pr+(ssCan()?_T_(', payé avec Google Play.'):_T_(', dans l’appli Android du Play Store.')))+_T_(' Les boutons du bas ne changent pas.')+'</p>',
  async(c,dd)=>{if(!START_OK.includes(c)||ssBusy)return;if(c===startTab()){dd.remove();return}
   if(ssN()){dd.remove();await ssSet(c);return}
   ssBuy(c,dd)});ssLoadPrice(d);if(!wal)walletGet(true)}
window.__startPick=startPick;window.__startName=()=>SNAME[startTab()]+(ssN()?'':' · '+(ssPrice||'0,50 €'));
function iapHtml(){const L=iapSt;if(L==='web')return '';let h=_T_('<h4>💳 Acheter des Éclats</h4>');
 if(L==='old')return h+_T_('<p class="mut tiny">Mets à jour l’appli depuis le Play Store pour pouvoir acheter des Éclats.</p>');
 if(L==='none'||L==='off')return h+_T_('<p class="mut tiny">Bientôt disponible.</p>');
 if(L!=='ok')return h+_T_('<p class="mut tiny">Chargement…</p>');
 const p0=IAPL.map(x=>iapProds.find(p=>p.identifier===x.id)).find(Boolean),r0=p0&&+p0.price>0?IAPL.find(x=>x.id===p0.identifier).e/+p0.price:0;
 return h+'<div class="biap">'+IAPL.map(x=>{const pr=iapProds.find(p=>p.identifier===x.id),bn=pr&&r0&&+pr.price>0?Math.round((x.e/+pr.price/r0-1)*100):0;return pr?'<button class="wlink" data-b="iap" data-p="'+x.id+'"'+(iapBusy?' disabled':'')+'>'+(bn>=5?'<em>+'+bn+' %</em>':'')+uiImg(x.e>=8000?'ch-royal':x.e>=3500?'ch-purple':x.e>=1200?'gempile':'gems2','biapi')+'<b>💎 '+nfr(x.e)+'</b><small>'+esc(pr.priceString||'')+'</small></button>':''}).join('')+_T_('</div><p class="mut tiny">Paiement sécurisé par Google Play. Les Éclats servent seulement dans TWIKAP.</p>')}
// ----- Sans pub : bandeau en haut des menus et de TwikapMaster (aucune pub dans les jeux de l'arcade) ; retiré par l'abonnement Google Play ou le lot « Stop pub » de la roue (wal.af = date de fin) -----
const noAds=()=>!!(wal&&wal.af>Date.now());
// Pub plein écran (Unity, Android) : 1 tous les 4 niveaux réussis ou parties finies, dans les jeux de l'arcade sauf 3D et TwikapMaster.
// Montrée 1 s après l'écran de fin, seulement s'il est encore affiché ; sinon (ou pas de pub prête) elle attend la fin suivante.
const AD_EVERY=4;let adBusy=false;
window.__adRound=()=>{PLU.partie();if(noAds()||adBusy)return;const n=st.get('adn')+1;st.set('adn',n);const id=cur;
 ads().then(m=>{if(!m.interSupported())return;if(n<AD_EVERY-1)return;if(n<AD_EVERY){m.preloadInter();return}
  adBusy=true;setTimeout(async()=>{try{if(cur!==id||!msgEl.classList.contains('on')||noAds())return;if(await m.showInter())st.set('adn',0)}catch(_){}finally{adBusy=false}},1000)}).catch(()=>{})};
function bnWant(){let why='';const splash=document.getElementById('splash');if(splash&&!splash.classList.contains('hide')&&splash.getClientRects().length>0)why='écran de chargement actif';else if(noAds())why='option sans publicité';else if(window.__tkBack)why='jeu Tongkitong actif';else if(window.__c3dBack)why='jeu Carnage actif';else {const ov=[...document.querySelectorAll('.whl-ov,.bubov,.news,.bugv,#upd,.cv-top')].find(el=>{const cs=getComputedStyle(el);return cs.display!=='none'&&cs.visibility!=='hidden'&&el.getClientRects().length>0;});if(ov)why='surcouche visible : '+ov.className+' / '+ov.id;}
 if(why){window.__bnReason=why;return false;}if(TMX.isOpen()){window.__bnReason='';return true;}
 if(cur==='social'){const ok=!(tab==='chat'||tab==='rank');window.__bnReason=ok?'':'onglet social exclu : '+tab;return ok;}
 const ok=!cur||cur==='settings';window.__bnReason=ok?'':'écran exclu : '+cur;return ok;}
let bnSeen='';setInterval(()=>{if(document.hidden||!STORE)return;ads().then(a=>{if(a.bannerSupported())a.bannerSet(bnWant(),window.__bnReason||'');const i=a.bannerInfo();if(i&&i!==bnSeen){bnSeen=i;if(isAdm())toast(_T_('Bandeau pub : ')+i+' [natif '+(window.__nb||'?')+']')}}).catch(e=>{if(isAdm()&&bnSeen!=='x'){bnSeen='x';toast('Bandeau pub : '+String(e&&e.message||e).slice(0,80))}})},1500);
let subSt=null,subProds=[],subBusy=false;
async function subLoad(){if(subSt==='ok'||subSt==='load')return;if(!(Capacitor.getPlatform()==='android'&&STORE)){subSt='web';return}if(!iapOk()){subSt='old';return}
 subSt='load';try{iapMod=iapMod||await import('@capgo/native-purchases');const P=iapMod.NativePurchases;const sup=await P.isBillingSupported();if(!sup||!sup.isBillingSupported){subSt='off';return}
  const r=await P.getProducts({productIdentifiers:['sans_pub'],productType:iapMod.PURCHASE_TYPE.SUBS});subProds=(r&&r.products)||[];subSt=subProds.length?'ok':'none';subRecover()}catch(_){subSt='off'}finally{bubRender()}}
async function subSend(token,quiet){const r=await on.api('iapsub',{product:'sans_pub',token});if(r&&r.ok){if(r.w){wal=r.w;wheelBadge()}if(r.active&&!quiet){toast(_T_('✅ Plus de bandeaux ! Merci pour ton soutien ❤️'));chord([523,659,784,1047],70,.1)}return true}
 if(!quiet)toast((r&&r.error)||_T_('Abonnement pas encore vérifié, réessaie dans un instant.'));return false}
// à chaque lancement : le serveur revérifie l'abonnement chez Google (renouvellement, résiliation)
async function subRecover(){if(!iapMod||!me)return;try{const r=await iapMod.NativePurchases.getPurchases({productType:iapMod.PURCHASE_TYPE.SUBS});
 for(const p of (r&&r.purchases)||[])if(p.purchaseToken&&p.productIdentifier==='sans_pub')await subSend(p.purchaseToken,true)}catch(_){}}
async function subBuy(plan){if(subBusy||!iapMod||!me)return;subBusy=true;bubRender();
 try{const a=await on.api('iapacct');const tr=await iapMod.NativePurchases.purchaseProduct({productIdentifier:'sans_pub',planIdentifier:plan,productType:iapMod.PURCHASE_TYPE.SUBS,autoAcknowledgePurchases:true,appAccountToken:a&&a.acct||undefined});
  if(!tr||!tr.purchaseToken){toast(_T_('Achat non terminé.'));return}
  let ok=false;for(let k=0;k<3&&!ok;k++){ok=await subSend(tr.purchaseToken,k<2);if(!ok)await new Promise(z=>setTimeout(z,2000))}}
 catch(x){const m=String(x&&x.message||x||'');toast(/cancel|annul/i.test(m)?_T_('Achat annulé.'):_T_('Achat impossible : ')+m.slice(0,80))}
 finally{subBusy=false;bubRender()}}
function subHtml(){if(subSt==='web'||subSt==='old'||subSt==='off'||subSt==='none')return '';let h=_T_('<h4>🚫 Sans pub</h4>');
 if(noAds()&&wal.af>2e14)return h+_T_('<p class="mut tiny">✅ Pubs retirées à vie 🏆 (lot « Stop pub à vie » de la roue). Les pubs de la roue restent : elles te donnent des Éclats.</p>');
 if(noAds())return h+_T_('<p class="mut tiny">✅ Bandeaux retirés jusqu’au ')+new Date(wal.af).toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric'})+_T_('. Les pubs de la roue restent : elles te donnent des Éclats.</p>');
 if(subSt!=='ok')return h+_T_('<p class="mut tiny">Chargement…</p>');
 return h+'<div class="biap">'+[['hebdo',_T_('1 semaine')],['mensuel',_T_('1 mois')],['semestriel',_T_('6 mois')],['annuel',_T_('1 an')]].map(([pl,lb])=>{const pr=subProds.find(p=>p.identifier===pl);return pr?'<button class="wlink" data-b="sub" data-p="'+pl+'"'+(subBusy?' disabled':'')+'><b>'+lb+'</b><small>'+esc(pr.priceString||'')+'</small></button>':''}).join('')+_T_('</div><p class="mut tiny">Retire les bandeaux. Renouvelé automatiquement, annulable à tout moment dans Google Play.</p>')}
// ----- Bulle TWIKAP+ (façon Messenger) : défis de la semaine, concours, échange des monnaies des jeux, boutique -----
// le bouton rond « T » (à côté de la roue) ouvre ce panneau
let wkD=null,wkAt=0,wkP=null,bubOv=null,bubEl=null,bubHide=true;const XG=SHOP.xchg||{cap:0,g:{}};
function xHave(g){try{const s=JSON.parse(localStorage.getItem(XG.g[g].key)||'null');return s&&+s.money>0?Math.floor(+s.money):0}catch(_){return 0}}
function xTake(g,n){try{const k=XG.g[g].key,s=JSON.parse(localStorage.getItem(k)||'null');if(!s)return;s.money=Math.max(0,Math.floor(+s.money||0)-n);localStorage.setItem(k,JSON.stringify(s))}catch(_){}}
function weekGet(force){if(!on||!me)return Promise.resolve(wkD);if(wkP)return wkP;if(!force&&wkD&&Date.now()-wkAt<60e3)return Promise.resolve(wkD);
 wkP=(async()=>{try{const r=await on.api('week');if(r&&r.ok&&r.week){wkD=r.week;wkD.e=r.e;wkAt=Date.now();bubBadge()}}catch(_){}finally{wkP=null}return wkD})();return wkP}
function bubBadge(){if(!bubEl)return;const n=(wkD?wkD.list.filter(c=>c.ok&&!c.got).length:0)+PLU.aPrendre(),i=bubEl.querySelector('i');i.textContent=n||'';i.style.display=n?'grid':'none';bubEl.classList.toggle('glow',!!n)}
const dFr=d=>{try{return new Date(d+'T12:00:00Z').toLocaleDateString(LOC,{weekday:'long',day:'numeric',month:'long'})}catch(_){return d}};
function bubRender(){if(!bubOv)return;const w=wkD,P=bubOv.querySelector('.bubb');const e=wal?wal.e:w&&w.e;
 const ch=!w?_T_('<p class="mut center">Chargement…</p>'):w.list.map((c,i)=>'<div class="wch'+(c.got?' got':c.ok?' ok':'')+'"><div class="wcht"><b>'+esc(_TR_(c.label))+'</b><span class="wcr">+'+nfr(c.r)+' 💎</span></div><div class="wcbar"><u style="width:'+Math.round(c.v/c.n*100)+'%"></u></div><div class="wcft"><small>'+nfr(c.v)+' / '+nfr(c.n)+'</small>'+(c.got?_T_('<em>✅ Récupéré</em>'):c.ok?'<button class="wbig sm" data-b="claim" data-i="'+i+_T_('">Récupérer +')+nfr(c.r)+' 💎</button>':'')+'</div></div>').join('')+_T_('<p class="mut tiny center">Nouveaux défis ')+dFr(w.next)+_T_(' à minuit</p>');
 const ct=w&&w.contest?_T_('<h4>📣 Concours</h4><div class="bctst"><b>')+esc(w.contest.ti)+'</b>'+(w.contest.tx?'<p>'+esc(w.contest.tx)+'</p>':'')+_T_('<small>Jusqu’au ')+new Date(w.contest.un).toLocaleDateString(LOC,{day:'numeric',month:'long'})+'</small></div>':'';
 const xl=w?w.x.left:0,xs=Object.entries(XG.g).map(([g,X])=>{const h=xHave(g),can=w&&h>=X.r&&xl>=X.e,pk=w?Math.min(Math.floor(h/X.r),Math.floor(xl/X.e)):0;
  return '<div class="bxg"><span><b>'+esc(X.n)+_T_('</b><small>Tu as ')+nfr(h)+' '+X.u+' · '+nfr(X.r)+' '+X.u+' = '+X.e+' 💎</small></span><button class="wlink" data-b="xchg" data-g="'+g+'"'+(can?'':' disabled')+'>'+(can?'→ '+nfr(pk*X.e)+' 💎':w&&xl<X.e?_T_('Limite du jour'):_T_('Il faut ')+nfr(X.r)+' '+X.u)+'</button></div>'}).join('');
 P.innerHTML='<div class="bubh">'+uiImg('tplus','bubhi')+'<b>TWIKAP+</b><span>💎 '+(e!=null?nfr(e):'…')+'</span></div>'+
  PLU.saisonHtml()+_T_('<h4>🏆 Défis de la semaine</h4>')+ch+ct+
  _T_('<h4>💱 Échanger contre des Éclats</h4>')+xs+'<div class="bxcap"><div class="wcbar"><u style="width:'+(w&&XG.cap?Math.round((XG.cap-xl)/XG.cap*100):0)+'%"></u></div><p class="mut tiny">'+_T_('Échangés aujourd’hui : ')+(w?nfr(XG.cap-xl):'…')+' / '+nfr(XG.cap)+' 💎</p></div>'+
  iapHtml()+subHtml()+_T_('<div class="bubr"><h4>➕ Plus de TWIKAP</h4><button class="wlink" data-b="shop">🛍️ Boutique</button><button class="wlink" data-b="wheel">🎡 Roue</button>')+'</div>'}
function bubOpen(){if(bubOv||!me)return;buzz(12);snd(700,.05,'triangle',.04,200);bubOv=document.createElement('div');bubOv.className='bubov';bubOv.innerHTML=_T_('<div class="bubp"><button class="x" aria-label="Fermer">×</button><div class="bubb"></div></div>');document.body.appendChild(bubOv);navSync();navWatch();
 const close=()=>{if(!bubOv)return;bubOv.remove();bubOv=null;navSync();navWatch()};window.__bubClose=close;
 bubOv.addEventListener('click',async e=>{if(e.target===bubOv||e.target.closest('.x')){close();return}const b=e.target.closest('[data-b]');if(!b||b.disabled)return;const a=b.dataset.b;
  if(a==='shop'){close();shopOpen();return}if(a==='wheel'){close();wheelOpen();return}if(a==='iap'){iapBuy(b.dataset.p);return}if(a==='sub'){subBuy(b.dataset.p);return}if(a==='szprend'){PLU.saisonPrend(b);return}
  b.disabled=true;try{
   if(a==='claim'){const r=await on.api('wclaim',{i:+b.dataset.i});if(!r||!r.ok){toast((r&&r.error)||_T_('Erreur, réessaie.'));return}wkD=Object.assign(r.week,{e:r.w&&r.w.e});if(r.w)wal=r.w;toast('🏆 +'+nfr(r.win)+_T_(' Éclats !'));chord([523,659,784,1047],70,.09);buzz([30,40,30])}
   if(a==='xchg'){const g=b.dataset.g,r=await on.api('xchg',{g,n:xHave(g)});if(!r||!r.ok){toast((r&&r.error)||_T_('Erreur, réessaie.'));return}xTake(g,r.used);wkD=Object.assign(r.week,{e:r.w&&r.w.e});if(r.w)wal=r.w;toast('💱 '+nfr(r.used)+' '+XG.g[g].u+' → +'+nfr(r.win)+_T_(' Éclats'));chord([660,880],60,.07)}
  }catch(x){toast(_T_('Erreur, réessaie.'))}finally{b.disabled=false;bubBadge();wheelBadge();bubRender()}});
 bubRender();iapLoad();subLoad();weekGet(true).then(bubRender)}
{bubEl=document.createElement('button');bubEl.className='tbub';bubEl.setAttribute('aria-label',_T_('TWIKAP+ : défis, concours, échanges'));bubEl.innerHTML='<b>T</b><i></i>';bubEl.hidden=true;document.body.appendChild(bubEl);
 window.__bubOpen=()=>bubOpen();window.__walE=()=>wal&&wal.e!=null?nfr(wal.e):'…';window.__profOpen=()=>{tab='me';chatWith=null;err='';render()};window.__bubN=()=>{const i=bubEl.querySelector('i');return i.style.display!=='none'?i.textContent:''};
 window.__bubVis=hide=>{if(me&&!iapRec&&iapSt===null&&iapOk()){iapLoad();subLoad()}const h=hide||!me;if(h!==bubHide){bubHide=h;bubEl.hidden=h;if(!h)weekGet()}if(h&&bubOv&&window.__bubClose)window.__bubClose()};
 setInterval(()=>{if(!bubHide)weekGet()},5*60e3)}
// ----- TwikapMaster : machine à sous + village, pour tous les joueurs connectés, tout est calculé par le serveur -----
const COFOI=SHOP.items.filter(i=>i.adm).map(i=>i.id);window.__equipe=()=>isAdm()||!!(wal&&wal.own&&COFOI.some(id=>wal.own.includes(id))); // Fondateur et Co-fondateurs (mesures d'écran dans Paramètres)
const tmApi=(op,x)=>on.api('tm',Object.assign({op},x||{}));
// TwikapMaster v2 (machine, 200 villages, cartes, coffres, événements) : écrans dans tm.js, règles et argent côté serveur.
// tm.js est gros : il n'est chargé qu'à la première ouverture, ou s'il reste des actions jouées sans réseau à envoyer (tmReste).
let tmx=null,tmP=null;const tmCtx={dons:()=>DON,drapeau,onClose:()=>walletGet(),api:tmApi,uid:()=>me,plus:n=>{if(!wal)return null;wal=Object.assign({},wal,{e:wal.e+n,tot:wal.tot+n});if(wofLoad()){wof.w=Object.assign({},wof.w,{e:wof.w.e+n,tot:wof.w.tot+n});wofSave()}return wal.e},wal:()=>wal,walletGet,toast,esc,nfr,snd,chord,buzz,friends:()=>window.__socFriends?window.__socFriends():[],buyEclats:()=>{try{bubOpen()}catch(_){toast(_T_('Achète des Éclats dans la bulle TWIKAP+.'))}}};
const tmLoad=()=>tmP=tmP||import('./tm.js').then(m=>tmx=m.tmMake(tmCtx)).catch(e=>{tmP=null;throw e}),tmReste=()=>{try{const o=JSON.parse(localStorage.getItem('twk_tm_'+me)||'null');return !!(o&&o.l&&o.l.length)}catch(_){return false}};
const TMX={isOpen:()=>!!tmx&&tmx.isOpen(),back:()=>!!tmx&&tmx.back(),attente:()=>tmx?tmx.attente():tmReste(),sync:async()=>{if(tmx||tmReste())await(await tmLoad()).sync()}};
if(!(window.Capacitor&&Capacitor.isNativePlatform()))setTimeout(()=>tmLoad().catch(()=>{}),12e3); // web : gardé d'avance, pour y jouer aussi sans réseau
window.__tmBack=()=>TMX.back();
function tmOpen(){if(TMX.isOpen())return;if(!me){notify('TwikapMaster',_T_('Connecte-toi dans Social d’abord.'));openApp('social');return}tmLoad().then(m=>{if(!m.isOpen())m.open()},()=>toast(_T_('Erreur, réessaie.')))}
window.__tmOpen=tmOpen;
window.__wheelOpen=wheelOpen;window.__shopOpen=shopOpen;window.__ovBack=()=>{const im=document.querySelector('.imgv');if(im){im.remove();return true}if(shOv){window.__shopClose&&window.__shopClose();return true}if(bubOv&&window.__bubClose){window.__bubClose();return true}return false};
// ----- Image de record à partager, défis « bats mon score », partie du jour : voir idees.js -----
const IDEES=ideesMake({G,M,GAMES,st,rt,msgEl,esc,nfr,chooser,notify,toast,TN,openApp,paint,chord,buzz,cur:()=>cur,moi:()=>myP,sc:k=>me&&myP?sc(me,k):0,uid:()=>me,api:(t,b)=>on?on.api(t,b):Promise.resolve({net:true}),durees:ks=>rtOf(ks),
 amis:()=>friends(),av:(id,s)=>av(id,s),nmc:id=>nmc(id),nom:id=>name(id),bloque:()=>modBlock()||mailBlock(),msgs:f=>chats[f]||[],discussion:f=>{openApp('social');tab='chat';chatWith=f;cardId=null;render()},hm,titre:t=>{$('ctitle').textContent=t},voir:x=>pSee(x)});
// ----- Anniversaire du joueur (anniv.js) et décors selon la date (fetes.js) -----
const ANNIV=annivMake({esc,nfr,chooser,notify,toast,chord,buzz,uid:()=>me,nom:()=>myP&&myP.pseudo||'',api:(t,b)=>on?on.api(t,b):Promise.resolve({net:true}),img:k=>FETE.img(k),enJeu:()=>!!window.__c3dBack||!!window.__tkBack||TMX.isOpen()||!!(cur&&!G[cur].app),portefeuille:w=>{wal=w;walAt=Date.now();wheelBadge();wUpd()},change:()=>{if(cur==='social'&&tab==='me'&&status==='ok')render()}});
// « Mon pays » : montrer ou cacher son drapeau dans les classements
window.__pays={on:()=>!!wal&&!wal.ch,bascule:async()=>{if(!me||!wal){notify(_T_('Mon pays'),_T_('Connecte-toi d’abord dans Social.'));return}const r=await on.api('pays',{v:wal.ch?1:0}).catch(()=>null);if(r&&r.w){wal=r.w;for(const g in lbs)lbs[g].at=0;DON.maj()}else toast(_T_('Erreur, réessaie.'))}};
const DON=donsMake({esc,nfr,toast,shop:SHOP,store:STORE,defi:true,uid:()=>me,nom:()=>myP&&myP.pseudo||'',wal:()=>wal,api:(t,b)=>on?on.api(t,b):Promise.resolve({net:true}),produits:donProduits,achete:iapBuy,kofi:()=>openUrl(KOFI),change:()=>{if(cur==='social'&&tab==='rank'&&rankG==='dons'&&status==='ok')render();document.dispatchEvent(new Event('twk-dons'))}});
const FETE=feteMake({libre:()=>(!cur||cur==='social'||cur==='settings')&&!TMX.isOpen()&&!window.__c3dBack&&!window.__tkBack&&!document.querySelector('.news,.bugv,.adm,.callv,.cv-top,.whl-ov')&&!(document.activeElement&&document.activeElement.value)});window.__fete=FETE;
G.social={online(){return on&&me?Object.assign({},on,{uid:()=>me}):null},goTab(t){tab=t;chatWith=null;cardId=null;render()},state:()=>status,sansCompte:()=>accLu&&(!me||status==='setup'),onb:false,score:0,key:'social',app:true,dom:true,title:_T_('Social'),labels:['',''],ctrl:'none',bar:[],help:'',hudText:()=>myP?myP.pseudo:'',reset(neuf){if(neuf)mode='up';render()},input(){},tick(){},draw(){},leave(){$('appv').classList.remove('chatfull')}};
}

/* ---------- accueil + commandes ---------- */

/* ---------- PERSONNALISATION : fonds et sons ---------- */
function themeName(){const t=localStorage.getItem('arc_theme')||'system';return t==='light'?_T_('Clair'):t==='dark'?_T_('Sombre'):_T_('Comme le téléphone')}
function applyTheme(){let t='system';try{t=localStorage.getItem('arc_theme')||'system'}catch(_){}const light=t==='light'||(t==='system'&&matchMedia('(prefers-color-scheme: light)').matches);document.documentElement.classList.toggle('th-light',light&&!document.documentElement.classList.contains('fnuit'));if(window.__uiRe)window.__uiRe()}
applyTheme();try{matchMedia('(prefers-color-scheme: light)').addEventListener('change',()=>{applyTheme();if(cur==='social'&&G.social)G.social.reset()})}catch(_){}
const idb=(()=>{let p=null;const db=()=>p||(p=new Promise((res,rej)=>{const r=indexedDB.open('twikap',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 return{get:k=>db().then(d=>new Promise(res=>{const q=d.transaction('files').objectStore('files').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})).catch(()=>null),
  set:(k,v)=>db().then(d=>new Promise(res=>{const t=d.transaction('files','readwrite'),o=t.objectStore('files');v==null?o.delete(k):o.put(v,k);t.oncomplete=()=>res(true);t.onerror=()=>res(false)})).catch(()=>false)}})();
const BGS=[['none',_T_('Par défaut'),'#0b1d1c'],['nuit',_T_('Nuit'),'linear-gradient(160deg,#0f172a,#1e1b4b)'],['ocean',_T_('Océan'),'linear-gradient(160deg,#083344,#0c4a6e)'],['foret',_T_('Forêt'),'linear-gradient(160deg,#052e16,#14532d)'],['neon',_T_('Néon'),'linear-gradient(160deg,#2e1065,#701a75)'],['sunset',_T_('Soleil couchant'),'linear-gradient(160deg,#431407,#7c2d12 60%,#4c0519)'],['manette',_T_('Manettes'),'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2760%27 height=%2760%27%3E%3Cpath d=%27M18 22h24a8 8 0 018 8v2a8 8 0 01-14 5h-12a8 8 0 01-14-5v-2a8 8 0 018-8z%27 fill=%27none%27 stroke=%27%23ffffff14%27 stroke-width=%272%27/%3E%3C/svg%3E") #0b1d1c']];
function chatBg(){if(document.documentElement.classList.contains('fnuit')&&(localStorage.getItem('arc_chatbg')||'none')==='none')return '#0000';if(document.documentElement.classList.contains('th-light')&&(localStorage.getItem('arc_chatbg')||'none')==='none')return '#e6f0ee';let k='none';try{k=localStorage.getItem('arc_chatbg')||'none'}catch(_){}if(k==='photo'){try{const im=localStorage.getItem('arc_chatbgimg');if(im)return 'linear-gradient(#0008,#0008),url('+im+') center/cover'}catch(_){}}const b=BGS.find(x=>x[0]===k);return b?b[2]:BGS[0][2]}
const SNDU={};async function toneUrl(k){if(k in SNDU)return SNDU[k];const v=await idb.get(k);SNDU[k]=v&&v.blob?URL.createObjectURL(v.blob):null;return SNDU[k]}
let toneA=null;async function startTone(){stopTone();if(mute)return false;const u=await toneUrl('ring');if(!u)return false;toneA=new Audio(u);toneA.loop=true;try{await toneA.play();return true}catch(_){toneA=null;return false}}
function stopTone(){if(toneA){try{toneA.pause()}catch(_){}toneA=null}}
let chime=null;async function msgSound(from){if(mute)return;const u=await toneUrl('msg');if(!u&&from&&window.__sndFrom&&window.__sndFrom(from))return;try{const a=u?new Audio(u):(chime=chime||new Audio('twikap.wav'));a.currentTime=0;a.play().catch(()=>{});if(u)setTimeout(()=>{try{a.pause()}catch(_){}},6000)}catch(_){}}
function langPick(){chooser('<h3>🌐 Langue · Language</h3><div class="langl">'+LANGS_OK().map(([c,n])=>'<button class="sbig'+(c===LANG?' on':'')+'" data-c="'+c+'">'+(c===LANG?'✓ ':'')+n+'</button>').join('')+'</div>',(c,d)=>{d.remove();if(c!==LANG)setLang(c)});}
function chooser(html,onClick,onChange){document.querySelectorAll('.bugv.chz').forEach(x=>x.remove());const d=document.createElement('div');d.className='bugv chz';d.innerHTML=_T_('<div class="bugc"><button class="x" data-c="x" aria-label="Fermer">×</button>')+html+'</div>';document.body.appendChild(d);
 d.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(e.target===d||(b&&b.dataset.c==='x')){d.remove();return}if(b)onClick(b.dataset.c,d,b)});if(onChange)d.addEventListener('change',e=>onChange(e,d));return d}
function openBgChooser(done){let k='none';try{k=localStorage.getItem('arc_chatbg')||'none'}catch(_){}
 chooser(_T_('<h3>🖼 Fond des discussions</h3><div class="bgg">')+BGS.map(([id,n,css])=>'<button data-c="bg:'+id+'" class="bgs'+(k===id?' on':'')+'" style="background:'+css.replace(/"/g,'&quot;')+'"><span>'+n+'</span></button>').join('')+'<label class="bgs ph'+(k==='photo'?' on':'')+_T_('"><span>📷 Ma photo</span><input id="bg-i" type="file" accept="image/*" hidden></label></div>'),
  (c,d)=>{if(c.startsWith('bg:')){try{localStorage.setItem('arc_chatbg',c.slice(3))}catch(_){}d.remove();notify(_T_('Fond changé'),_T_('Il s’affiche dans tes discussions.'));done&&done()}},
  async(e,d)=>{if(e.target.id!=='bg-i'||!e.target.files[0])return;try{const im=await shrinkImg(e.target.files[0],1080,700000);localStorage.setItem('arc_chatbgimg',im);localStorage.setItem('arc_chatbg','photo');d.remove();notify(_T_('Fond changé'),_T_('Ta photo est maintenant le fond de tes discussions.'));done&&done()}catch(_){notify(_T_('Image trop lourde'),_T_('Choisis une autre photo.'))}})}
function openToneChooser(k,done){const lab=k==='ring'?_T_('Sonnerie d’appel'):_T_('Son des messages'),ch=k==='ring'?'ring2':'msgs2';let nm='';try{nm=localStorage.getItem('arc_'+k+'name')||''}catch(_){}
 chooser('<h3>'+(k==='ring'?'🔔 ':'💬 ')+lab+_T_('</h3><p class="mut">Actuel : <b>')+(nm?esc_(nm):_T_('son TWIKAP par défaut'))+_T_('</b></p><div class="tones"><label class="sbig tb">🎵 Choisir un fichier audio…<input id="tone-i" type="file" accept="audio/*" hidden></label><button class="sbig tb2" data-c="play">▶ Écouter</button><button class="sbig tb2" data-c="def">Remettre le son par défaut</button>')+(TN?_T_('<hr><p class="mut tiny">Quand l’appli est <b>fermée</b>, c’est Android qui fait sonner : choisis le son dans les réglages du téléphone (n’importe quel son ou fichier).</p><button class="sbig tb2" data-c="sys">⚙ Son quand l’appli est fermée</button>'):'')+_T_('</div><p class="mut tiny">Dans l’appli : marche avec n’importe quel fichier audio du téléphone (mp3, m4a…).</p>'),
  async(c,d)=>{if(c==='def'){await idb.set(k,null);delete SNDU[k];try{localStorage.removeItem('arc_'+k+'name')}catch(_){}d.remove();notify(lab,_T_('Son par défaut remis.'));done&&done()}
   else if(c==='play'){if(k==='ring'){const ok=await startTone();if(!ok){snd(880,.25,'sine',.06);setTimeout(()=>snd(660,.3,'sine',.06),300)}setTimeout(stopTone,4000)}else msgSound()}
   else if(c==='sys'&&TN){TN.openChannel({id:ch}).catch(()=>notify(_T_('Mise à jour requise'),_T_('Installe l’appli 1.8 pour cette option.')))}},
  async(e,d)=>{const f=e.target.files&&e.target.files[0];if(e.target.id!=='tone-i'||!f)return;if(f.size>15e6){notify(_T_('Fichier trop gros'),_T_('Choisis un son de moins de 15 Mo.'));return}
   await idb.set(k,{blob:f,name:f.name});delete SNDU[k];try{localStorage.setItem('arc_'+k+'name',f.name)}catch(_){}d.remove();notify(lab,'« '+f.name+_T_(' » est ton nouveau son.'));done&&done()})}
const esc_=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- SIGNALER UN BUG ---------- */
async function openBugReport(){if(document.querySelector('.bugv'))return;const d=document.createElement('div');d.className='bugv';let img='';
 d.innerHTML=_T_('<div class="bugc"><button class="x" data-b="x" aria-label="Fermer">×</button><h3>🐞 Signaler un bug</h3><p class="mut">Explique ce qui ne marche pas : ce que tu faisais, ce qui s’est passé. Une capture d’écran aide beaucoup !</p><textarea id="bug-t" maxlength="3000" placeholder="Ex : dans Bolide, la voiture traverse le sol au niveau 3…"></textarea><div class="bugr"><label class="bugph">📷 Ajouter une capture<input id="bug-i" type="file" accept="image/*" hidden></label><span id="bug-n" class="mut tiny"></span></div><button class="sbig" data-b="send">Envoyer</button><p class="mut tiny">La version de l’appli et le modèle du téléphone sont ajoutés automatiquement.</p></div>');
 document.body.appendChild(d);setTimeout(()=>{const t=$('bug-t');if(t)t.focus()},100);
 d.addEventListener('change',async e=>{if(e.target.id!=='bug-i'||!e.target.files[0])return;$('bug-n').textContent=_T_('Préparation…');try{img=await shrinkImg(e.target.files[0],1280,850000);$('bug-n').textContent=_T_('Capture ajoutée ✓')}catch(_){img='';$('bug-n').textContent=_T_('Image illisible')}});
 d.addEventListener('click',async e=>{const b=e.target.closest('[data-b]');if(e.target===d||(b&&b.dataset.b==='x')){d.remove();return}if(!b||b.dataset.b!=='send')return;
  const text=($('bug-t').value||'').trim();if(text.length<3){notify(_T_('Signaler un bug'),_T_('Écris quelques mots pour expliquer le problème.'));return}
  b.disabled=true;b.textContent=_T_('Envoi…');
  const info={version:WEB_VERSION,ecran:screen.width+'x'+screen.height,navigateur:navigator.userAgent,page:cur||'jeux',heure:new Date().toLocaleString(LOC)};
  try{if(window.Capacitor&&Capacitor.isNativePlatform()){const {App}=await import('@capacitor/app');const i=await App.getInfo();info.appli=i.version+' ('+i.build+')'}}catch(_){}
  const on=await import('./online.js');const r=await on.reportBug(text,info,img);
  if(r&&r.ok){d.remove();notify(_T_('Merci !'),_T_('Ton signalement a bien été envoyé. On s’en occupe.'))}else{b.disabled=false;b.textContent=_T_('Envoyer');notify(_T_('Envoi impossible'),(r&&r.error)||_T_('Réessaie plus tard.'))}});}
const vEsc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// aperçu = image tirée de la vidéo ; lecture = version 720p si elle est prête, sinon l'original
const vPoster=u=>String(u).replace(/\.[a-z0-9]+$/i,'.jpg');
const v720=u=>String(u).replace('/video/upload/','/video/upload/c_limit,w_720,h_720/q_auto:good,vc_h264/').replace(/\.[a-z0-9]+$/i,'.mp4');
function vidDur(file){return new Promise(r=>{try{const v=document.createElement('video');v.preload='metadata';v.onloadedmetadata=()=>{const d=v.duration;URL.revokeObjectURL(v.src);r(isFinite(d)?d:0)};v.onerror=()=>r(0);v.src=URL.createObjectURL(file)}catch(_){r(0)}})}
// envoi direct vers Cloudinary avec l'autorisation signée par le serveur ; pc(0…100) suit la progression
function cldSend(cloud,kind,champs,file,pc){return new Promise((ok,ko)=>{const fd=new FormData(),x=new XMLHttpRequest();fd.append('file',file);for(const k in champs)fd.append(k,champs[k]);x.open('POST','https://api.cloudinary.com/v1_1/'+cloud+'/'+kind+'/upload');
 x.upload.onprogress=e=>{if(e.lengthComputable&&pc)pc(Math.round(e.loaded/e.total*100))};
 x.onload=()=>{let j=null;try{j=JSON.parse(x.responseText)}catch(_){}if(x.status<300&&j&&j.secure_url)ok(j);else ko(new Error((j&&j.error&&j.error.message)||_T_('envoi refusé')))};x.onerror=()=>ko(new Error(_T_('pas de connexion')));x.send(fd)})}
function shrinkImg(file,max,lim){return new Promise((res,rej)=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{URL.revokeObjectURL(u);let s=Math.min(1,max/Math.max(im.width,im.height)),q=.75,o='';for(let t=0;t<6;t++){const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);o=c.toDataURL('image/jpeg',q);if(o.length<lim)break;s*=.8;q=Math.max(.5,q-.07)}o.length<lim?res(o):rej()};im.onerror=()=>{URL.revokeObjectURL(u);rej()};im.src=u})}

/* ---------- PARAMÈTRES ---------- */
{
const root=$('v-settings');let confirmWipe=0;
// Admin (Luca) : 7 appuis sur la ligne « version » pour entrer la clé, puis « Offrir des Éclats » (concours)
let verTaps=0,verT=0;const admKey=()=>{try{return localStorage.getItem('twk_admin')||''}catch(_){return ''}};const escA=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function admApi(type,extra){const o=G.social.online&&G.social.online();if(!o)return Promise.resolve({error:_T_('Connecte-toi dans Social d’abord.')});return o.api(type,Object.assign({admin:admKey()},extra||{}))}
function admBox(html){if(document.querySelector('.adm'))return null;const d=document.createElement('div');d.className='news adm';d.innerHTML='<div class="newsc">'+html+'</div>';document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.remove()});return d}
function admLogin(){const d=admBox(_T_('<h3>🔐 Accès admin</h3><p>Colle ta clé admin (une seule fois sur ce téléphone).</p><label>Clé admin<input id="adm-k" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><p id="adm-m"></p><div class="admb"><button class="out" data-x>Fermer</button><button id="adm-ok">Valider</button></div>'));if(!d)return;
 const m=$('adm-m'),ok=$('adm-ok');ok.onclick=async()=>{const k=$('adm-k').value.trim();if(!k)return;ok.disabled=true;m.textContent=_T_('Vérification…');const o=G.social.online&&G.social.online();const r=o?await o.api('admcheck',{admin:k}):{error:_T_('Connecte-toi dans Social d’abord.')};ok.disabled=false;
  if(r&&r.ok){try{localStorage.setItem('twk_admin',k)}catch(_){}d.remove();render();notify(_T_('Admin activé'),_T_('« Offrir des Éclats » est dans Paramètres › Admin.'))}else m.textContent='❌ '+((r&&r.error)||_T_('Erreur'))};setTimeout(()=>{const k=$('adm-k');if(k)k.focus()},100)}
const SLOTN={b:_T_('Bannière'),f:_T_('Effet photo'),m:_T_('Bulle'),s:_T_('Envoi'),o:_T_('Son'),g:_T_('Badge'),n:_T_('Pseudo'),t:_T_('Titre'),c:_T_('Console'),r:_T_('Roue'),u:_T_('Thème appli')},ITM=Object.fromEntries(SHOP.items.map(x=>[x.id,x])),nf=n=>n==null?'–':Number(n).toLocaleString(LOC);
function admItem(){const d=admBox(_T_('<h3>🗑️ Retirer un objet</h3><p>Tape le code ami du joueur pour voir ses objets.</p><label>Code ami<input id="adm-c" maxlength="8" placeholder="ABC234" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><p id="adm-m"></p><div id="adm-l" class="aitl"></div><div class="admb"><button class="out" data-x>Fermer</button><button id="adm-go">Voir ses objets</button></div>'));if(!d)return;
 const m=$('adm-m'),go=$('adm-go'),L=$('adm-l');let code='';
 go.onclick=async()=>{code=$('adm-c').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==6){m.textContent=_T_('⚠️ Le code ami fait 6 caractères.');return}
  go.disabled=true;m.textContent=_T_('Recherche du joueur…');L.innerHTML='';const r=await admApi('admitem',{code,dry:1});go.disabled=false;
  if(!r||!r.ok){m.textContent='❌ '+((r&&r.error)||_T_('Erreur'));return}
  const ids=[...new Set([...(r.own||[]),...Object.values(r.eq||{})])].filter(id=>ITM[id]).sort((x,y)=>(ITM[x].slot+ITM[x].name).localeCompare(ITM[y].slot+ITM[y].name));
  m.innerHTML='<b>'+escA(r.pseudo)+'</b> (#'+code+') : '+ids.length+_T_(ids.length>1?' objets':' objet');
  L.innerHTML=ids.map(id=>{const it=ITM[id],on=(r.eq||{})[it.slot]===id;return '<div class="ait"><span><small>'+(SLOTN[it.slot]||it.slot)+'</small>'+escA(it.name)+(on?_T_(' <em>équipé</em>'):'')+'</span><button data-id="'+id+_T_('">Retirer</button></div>')}).join('')||_T_('<p>Aucun objet acheté.</p>')};
 L.addEventListener('click',async e=>{const b=e.target.closest('button[data-id]');if(!b||b.disabled)return;
  if(!b.dataset.ok){b.dataset.ok='1';b.textContent=_T_('Sûr ?');b.classList.add('warn');return}
  b.disabled=true;b.textContent='…';const r=await admApi('admitem',{code,item:b.dataset.id});
  if(r&&r.ok){b.closest('.ait').remove();m.innerHTML='✅ <b>'+escA(r.name)+_T_('</b> retiré à <b>')+escA(r.pseudo)+'</b>.'}else{b.disabled=false;b.textContent=_T_('Retirer');delete b.dataset.ok;b.classList.remove('warn');m.textContent='❌ '+((r&&r.error)||_T_('Erreur'))}});
 setTimeout(()=>{const c=$('adm-c');if(c)c.focus()},100)}
function admStats(){const d=admBox(_T_('<h3>📊 Joueurs TWIKAP</h3><div id="adm-s" class="ast"><p>Chargement…</p></div><p class="mut2" style="font-size:12.5px">Seuls les joueurs avec un compte sont comptés ici. Les visiteurs sans compte sont dans Google Analytics.</p><div class="admb"><button class="out" data-x>Fermer</button><button id="adm-go">Actualiser</button></div>'));if(!d)return;
 const S=$('adm-s'),go=$('adm-go');
 // par jour : comptes créés, part revenue le lendemain et le 7e jour, pubs confirmées par Unity, achats
 const pc=(x,n,ok)=>ok&&n?Math.round(x/n*100)+' %':'–',jours=l=>l.length?'<table class="asj"><tr><th>'+_T_('Jour')+'</th><th>'+_T_('Nouveaux')+'</th><th>'+_T_('Revenus J+1')+'</th><th>'+_T_('Revenus J+7')+'</th><th>'+_T_('Pubs vues')+'</th><th>'+_T_('Ventes')+'</th></tr>'+l.map((x,i)=>'<tr><td>'+x.d.slice(8)+'/'+x.d.slice(5,7)+'</td><td>'+nf(x.n)+'</td><td>'+pc(x.r1,x.n,i>0&&l[i-1].a)+'</td><td>'+pc(x.r7,x.n,i>6&&l[i-7].a)+'</td><td>'+nf(x.p)+'</td><td>'+nf(x.v)+'</td></tr>').join('')+'</table>':'';
 const load=async()=>{go.disabled=true;S.innerHTML=_T_('<p>Chargement…</p>');const r=await admApi('admstats');go.disabled=false;
  if(!r||!r.ok){S.innerHTML='<p>❌ '+escA((r&&r.error)||_T_('Erreur'))+'</p>';return}
  const p=r.pres||{},acts=Object.entries(p.acts||{}).sort((x,y)=>y[1]-x[1]).map(([g,n])=>escA(g)+' '+n).join(', ');
  const row=(i,l,v,sub)=>'<div class="asr"><i>'+i+'</i><span>'+l+(sub?'<small>'+sub+'</small>':'')+'</span><b>'+v+'</b></div>';
  S.innerHTML=row('👥',_T_('Comptes créés'),nf(r.users))+row('🆕',_T_('Nouveaux aujourd’hui'),nf(r.newDay),nf(r.newWeek)+' sur 7 jours')+row('🟢',_T_('En ligne maintenant'),nf(p.online),acts?_T_('En jeu : ')+acts:'')+row('📅',_T_('Venus aujourd’hui'),nf(p.today),nf(p.week)+' sur 7 jours')+row('🔔',_T_('Appareils avec notifs'),nf(r.tokens),r.days&&r.days[0]?_T_('Rappels du jour : {0} envoyés, {1} touchés',nf(r.days[0].rs),nf(r.days[0].rc)):'')+jours(r.days||[])};
 go.onclick=load;load()}
// Plantages de l'appli chez les joueurs (erreurs techniques envoyées par boot-watch.js)
function admCrash(){const d=admBox(_T_('<h3>💥 Plantages</h3><p class="mut2" style="font-size:12.5px">Erreurs techniques des 30 derniers jours, sans nom ni e-mail.</p><div id="adm-l" class="afl"><p>Chargement…</p></div><p id="adm-m"></p><div class="admb"><button class="out" data-x>Fermer</button><button id="adm-go">Tout effacer</button></div>'));if(!d)return;
 const L=$('adm-l'),m=$('adm-m'),go=$('adm-go');
 const load=async()=>{const r=await admApi('admcrash');if(!r||!r.ok){L.innerHTML='<p>❌ '+escA((r&&r.error)||_T_('Erreur'))+'</p>';return}go.disabled=!r.items.length;
  L.innerHTML=r.items.length?r.items.map(f=>'<div class="afi" data-id="'+escA(f.id)+'"><b>'+escA(f.m)+'</b><span class="afw">× '+nf(f.n)+' · '+escA(f.e)+' · v'+escA(f.v)+' · '+escA(f.p)+'</span><small>'+escA(f.o)+(f.at?' · '+fdt(f.at):'')+'</small><small style="white-space:pre-wrap;overflow-wrap:anywhere;opacity:.7">'+escA(f.s)+'</small><div class="afb"><button data-a="del" class="out">'+_T_('Classer')+'</button></div></div>').join(''):_T_('<p>Aucun plantage 👍</p>')};
 L.addEventListener('click',async e=>{const b=e.target.closest('button[data-a]');if(!b)return;b.disabled=true;const it=b.closest('.afi'),r=await admApi('admcrash',{id:it.dataset.id});if(r&&r.ok)it.remove();else{b.disabled=false;m.textContent='❌ '+((r&&r.error)||_T_('Erreur'))}});
 go.onclick=async()=>{if(!go.dataset.ok){go.dataset.ok='1';go.textContent=_T_('Sûr ?');return}go.disabled=true;await admApi('admcrash',{id:'*'});go.textContent=_T_('Tout effacer');delete go.dataset.ok;load()};load()}
// Modération : signalements à traiter et sanctions (muet 24 h / 7 j, bannir, lever)
const fdt=t=>new Date(t).toLocaleString(LOC,{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
function admFlags(){const d=admBox(_T_('<h3>🚩 Signalements</h3><div id="adm-l" class="afl"><p>Chargement…</p></div><p id="adm-m"></p><div class="admb"><button class="out" data-x>Fermer</button><button id="adm-go">Actualiser</button></div>'));if(!d)return;
 const L=$('adm-l'),m=$('adm-m'),go=$('adm-go'),none=_T_('<p>Aucun signalement en attente 👍</p>');
 const card=f=>'<div class="afi" data-id="'+escA(f.id)+'" data-code="'+escA(f.toCode)+'"><b>'+escA(f.toPseudo)+' <small>#'+escA(f.toCode)+'</small></b><span class="afw">'+escA(f.why)+' · '+(f.ctx==='profil'?'profil':f.ctx==='record'?'record':f.ctx==='groupe'?_T_('message de groupe'):'message')+'</span>'+(f.x?'<q>'+escA(f.x)+'</q>':'')+(f.ctx==='profil'&&f.bio?_T_('<q>Bio : ')+escA(f.bio)+'</q>':'')+(f.img||f.au?'<button class="afm" data-a="media">'+(f.img?_T_('📷 Voir la photo'):_T_('🎤 Écouter le vocal'))+'</button><div class="afmd"></div>':'')+_T_('<small>Signalé par ')+escA(f.byPseudo)+(f.at?' · '+fdt(f.at):'')+'</small><div class="afb">'+(f.ctx==='record'?_T_('<button data-a="ok" class="out">Accepter le record</button><button data-a="rec" class="warn">Effacer ses records</button>'):_T_('<button data-a="ok" class="out">Classer</button><button data-a="m1">Muet 24 h</button><button data-a="m7">Muet 7 j</button><button data-a="ban" class="warn">Bannir</button>'))+'</div></div>';
 const load=async()=>{go.disabled=true;L.innerHTML=_T_('<p>Chargement…</p>');const r=await admApi('admflags');go.disabled=false;if(!r||!r.ok){L.innerHTML='<p>❌ '+escA((r&&r.error)||_T_('Erreur'))+'</p>';return}L.innerHTML=r.items.length?r.items.map(card).join(''):none};
 L.addEventListener('click',async e=>{const b=e.target.closest('button[data-a]');if(!b||b.disabled)return;const it=b.closest('.afi'),id=it.dataset.id,a=b.dataset.a;
  if(a==='media'){b.disabled=true;const r=await admApi('admmedia',{id});if(r&&r.ok){it.querySelector('.afmd').innerHTML=(r.img?'<img src="'+escA(r.img)+'" alt="">':'')+(r.au?'<audio controls src="'+escA(r.au)+'"></audio>':'');b.remove()}else{b.disabled=false;m.textContent='❌ '+((r&&r.error)||_T_('Erreur'))}return}
  if((a==='ban'||a==='rec')&&!b.dataset.ok){b.dataset.ok='1';b.textContent=_T_('Sûr ?');return}
  const bs=it.querySelectorAll('.afb button');bs.forEach(x=>x.disabled=true);const r=await (a==='rec'?admApi('admrec',{code:it.dataset.code}):admApi('admmod',{flag:id,do:a}));
  if(r&&r.ok){it.remove();m.innerHTML=a==='rec'?_T_('✅ Records effacés pour ')+'<b>'+escA(r.pseudo)+'</b>.':a==='ok'?_T_('✅ Signalement classé.'):'✅ <b>'+escA(r.pseudo)+'</b> '+(a==='ban'?'banni'+(r.auth==='ok'?_T_(' (compte désactivé)'):''):_T_('en mode muet ')+(a==='m1'?'24 h':'7 jours'))+'.';if(!L.querySelector('.afi'))L.innerHTML=none}
  else{bs.forEach(x=>x.disabled=false);m.textContent='❌ '+((r&&r.error)||_T_('Erreur'))}});
 go.onclick=load;load()}
function admBans(){const d=admBox(_T_('<h3>🚫 Sanctions</h3><p>Tape le code ami du joueur.</p><label>Code ami<input id="adm-c" maxlength="8" placeholder="ABC234" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><p id="adm-m"></p><div id="adm-a" class="afb"></div><h4 class="afh">En cours</h4><div id="adm-l" class="aitl"><p>Chargement…</p></div><div class="admb"><button class="out" data-x>Fermer</button><button id="adm-go">Vérifier</button></div>'));if(!d)return;
 const m=$('adm-m'),go=$('adm-go'),A=$('adm-a'),L=$('adm-l');let code='';
 const st=r=>r.b?'🚫 banni':r.m>Date.now()?_T_('🔇 muet jusqu’au ')+fdt(r.m):_T_('✅ aucune sanction');
 const list=async()=>{const r=await admApi('admbans');if(!r||!r.ok){L.innerHTML='<p>❌ '+escA((r&&r.error)||_T_('Erreur'))+'</p>';return}L.innerHTML=r.items.length?r.items.map(x=>'<div class="ait"><span><small>'+escA(st(x))+'</small>'+escA(x.pseudo)+(x.code?' #'+escA(x.code):'')+'</span>'+(x.code?'<button data-code="'+escA(x.code)+_T_('">Lever</button>'):'')+'</div>').join(''):_T_('<p>Personne n’est sanctionné.</p>')};
 const act=async(c,a)=>{const r=await admApi('admmod',{code:c,do:a});if(r&&r.ok){m.innerHTML='✅ <b>'+escA(r.pseudo)+'</b> : '+(a==='lift'?_T_('sanction levée'):a==='ban'?'banni'+(r.auth==='ok'?_T_(' (compte désactivé)'):''):_T_('muet ')+(a==='m1'?'24 h':'7 jours'))+'.';A.innerHTML='';list()}else{m.textContent='❌ '+((r&&r.error)||_T_('Erreur'));A.querySelectorAll('button').forEach(x=>x.disabled=false)}};
 go.onclick=async()=>{code=$('adm-c').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==6){m.textContent=_T_('⚠️ Le code ami fait 6 caractères.');return}go.disabled=true;m.textContent=_T_('Recherche du joueur…');A.innerHTML='';const r=await admApi('admmod',{code,do:'look'});go.disabled=false;
  if(!r||!r.ok){m.textContent='❌ '+((r&&r.error)||_T_('Erreur'));return}m.innerHTML='<b>'+escA(r.pseudo)+'</b> (#'+code+') : '+escA(st(r));A.innerHTML=_T_('<button data-a="m1">Muet 24 h</button><button data-a="m7">Muet 7 j</button><button data-a="ban" class="warn">Bannir</button>')+(r.b||r.m>Date.now()?_T_('<button data-a="lift" class="out">Lever</button>'):'')};
 A.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b||b.disabled)return;if(b.dataset.a==='ban'&&!b.dataset.ok){b.dataset.ok='1';b.textContent=_T_('Sûr ?');return}A.querySelectorAll('button').forEach(x=>x.disabled=true);act(code,b.dataset.a)});
 L.addEventListener('click',e=>{const b=e.target.closest('button[data-code]');if(!b||b.disabled)return;if(!b.dataset.ok){b.dataset.ok='1';b.textContent=_T_('Sûr ?');return}b.disabled=true;act(b.dataset.code,'lift')});
 list();setTimeout(()=>{const c=$('adm-c');if(c)c.focus()},100)}
function admReset(rec){const d=admBox((rec?_T_('<h3>🏆 Effacer les records d’un tricheur</h3><p>Ses records et ses victoires Puissance 4 repartent à zéro, et il ne peut plus en publier (ni au défi du jour). « Lever la sanction » dans les signalements annule ce blocage.</p>'):_T_('<h3>🧹 Réinitialiser un joueur</h3><p>Ses Éclats, ses achats et ses objets équipés repartent à zéro. Il garde son compte, ses amis et ses scores.</p>'))+_T_('<label>Code ami<input id="adm-c" maxlength="8" placeholder="ABC234" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><p id="adm-m"></p><div class="admb"><button class="out" data-x>Fermer</button><button id="adm-go">Vérifier</button></div>'));if(!d)return;
 let step=0;const m=$('adm-m'),go=$('adm-go'),reset=()=>{step=0;go.textContent=_T_('Vérifier')};$('adm-c').addEventListener('input',reset);
 go.onclick=async()=>{const code=$('adm-c').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==6){m.textContent=_T_('⚠️ Le code ami fait 6 caractères.');return}
  go.disabled=true;m.textContent=step?_T_('Réinitialisation…'):_T_('Recherche du joueur…');const r=await admApi(rec?'admrec':'admreset',{code,dry:step?0:1});go.disabled=false;
  if(!r||!r.ok){m.textContent='❌ '+((r&&r.error)||_T_('Erreur'));reset();return}
  if(!step){step=1;m.innerHTML=(rec?_T_('Effacer les records de '):_T_('Tout remettre à zéro pour '))+'<b>'+escA(r.pseudo)+'</b> (#'+code+_T_(') ? Impossible d’annuler.');go.textContent=rec?_T_('Effacer les records'):_T_('Réinitialiser');return}
  m.innerHTML='✅ <b>'+escA(r.pseudo)+'</b> '+(rec?_T_('n’a plus de records.'):_T_('repart de zéro.'));$('adm-c').value='';reset()};
 setTimeout(()=>{const c=$('adm-c');if(c)c.focus()},100)}
// Panel fondateur › Options payantes : offrir ou retirer une option payante à un joueur (vérifié par le serveur avec la clé admin)
function admUnlModal(){const L=SHOP.gifts||[];const d=admBox(_T_('<h3>💳 Options payantes</h3><p>Offre une option payante à un joueur (sans qu’il paie) en choisissant la quantité, ou retire-la-lui.</p>')+'<label>'+_T_('Option')+'<select id="adm-f">'+L.map(x=>'<option value="'+x.f+'">'+escA(_T_(x.n))+'</option>').join('')+'</select></label><label><span id="adm-ql">'+_T_('Quantité')+'</span><div class="admq"><button type="button" data-q="-1">−</button><input id="adm-n" type="number" inputmode="numeric" min="1" max="3650" value="1"><button type="button" data-q="1">+</button></div></label><div class="admqs" id="adm-qs"></div>'+_T_('<label>Code ami<input id="adm-c" maxlength="30" placeholder="ABC234" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><div class="admqs"><button type="button" data-me>👤 Pour moi</button></div><p id="adm-m"></p><div class="admb"><button class="out" data-x>Fermer</button><button class="warn" id="adm-off" hidden>Retirer</button><button id="adm-go">Vérifier</button></div>'));if(!d)return;
 let step=0,life=false;const m=$('adm-m'),go=$('adm-go'),offB=$('adm-off'),nI=$('adm-n'),opt=()=>L.find(x=>x.f===$('adm-f').value)||L[0],qty=()=>Math.max(1,Math.min(3650,parseInt(nI.value,10)||1));
 const SN={wheel:_T_('Roue'),rank:_T_('Classements'),friends:_T_('Amis'),chat:_T_('Discussions'),play:_T_('Jeux')},dt=ms=>new Date(ms).toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric'});
 const lbl=()=>{const o=opt();if(o.f!=='af')life=false;go.textContent=step?'🎁 '+_T_('Offrir')+' '+(life?_T_('à vie'):o.k==='d'?qty()+' j':'×'+qty()):_T_('Vérifier')};
 const quick=()=>{const o=opt();$('adm-ql').textContent=_T_('Quantité')+' ('+_T_(o.u)+')';$('adm-qs').innerHTML=(o.k==='d'?[[7,_T_('1 semaine')],[30,_T_('1 mois')],[182,_T_('6 mois')],[365,_T_('1 an')]].concat(o.f==='af'?[['life',_T_('♾️ À vie')]]:[]):[[1,'1'],[3,'3'],[5,'5'],[10,'10']]).map(([v,t])=>'<button type="button" data-qv="'+v+'">'+t+'</button>').join('')};
 const reset=()=>{step=0;offB.hidden=true;lbl()};quick();
 d.addEventListener('click',e=>{if(e.target.closest('[data-me]')){$('adm-c').value=window.__myCode?window.__myCode():'';reset();m.textContent='';return}const b=e.target.closest('[data-q],[data-qv]');if(!b)return;if(b.dataset.qv==='life'){life=true;lbl();return}life=false;nI.value=b.dataset.qv?b.dataset.qv:Math.max(1,qty()+(+b.dataset.q));lbl()});nI.addEventListener('input',()=>{life=false;lbl()});
 $('adm-c').addEventListener('input',reset);$('adm-f').addEventListener('change',()=>{nI.value=1;life=false;quick();reset();m.textContent=''});
 const send=async off=>{const q=$('adm-c').value.trim(),o=opt();if(q.length<2){m.textContent=_T_('⚠️ Écris son code ami.');return}
  go.disabled=offB.disabled=true;m.textContent=step?_T_('Envoi…'):_T_('Recherche du joueur…');const r=await admApi('admunl',{q,f:o.f,n:qty(),life:life&&!off?1:0,off:off?1:0,dry:step?0:1});const code=r&&r.code||'';go.disabled=offB.disabled=false;
  if(!r||!r.ok){m.textContent='❌ '+((r&&r.error)||_T_('Erreur'));reset();return}
  const now=o.k==='d'?(r.end>2e14?_T_('actif à vie'):r.end>Date.now()?_T_('actif jusqu’au ')+dt(r.end):_T_('pas actif')):(o.f==='sc'?_T_('écran : ')+escA(SN[r.st]||SN.wheel)+' · ':'')+_T_('dispo : ')+(r.n|0);
  if(!step){step=1;m.innerHTML='<b>'+escA(r.pseudo)+'</b> (#'+code+') · '+escA(_T_(o.n))+' : '+now;offB.hidden=!r.has;lbl();return}
  m.innerHTML=(r.on?'🎁 '+_T_('Offert à <b>'):_T_('Retiré à <b>'))+escA(r.pseudo)+'</b> · '+now;$('adm-c').value='';reset();chord([523,659,784,1047],70,.12)};
 go.onclick=()=>send(false);offB.onclick=()=>send(true);
 setTimeout(()=>{const c=$('adm-c');if(c)c.focus()},100)}
function admCofoModal(){const d=admBox(_T_('<h3>👑 Co-fondateur</h3><p>Le joueur reçoit les 8 objets Co-fondateur d’un coup. Ils n’apparaissent dans la boutique que pour lui.</p><label>Pseudo ou code ami<input id="adm-c" maxlength="30" placeholder="Pseudo exact ou ABC234" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><p id="adm-m"></p><div class="admb"><button class="out" data-x>Fermer</button><button id="adm-go">Vérifier</button></div>'));if(!d)return;
 let step=0,off=false;const m=$('adm-m'),go=$('adm-go'),reset=()=>{step=0;go.textContent=_T_('Vérifier')};$('adm-c').addEventListener('input',reset);
 go.onclick=async()=>{const q=$('adm-c').value.trim();if(q.length<2){m.textContent=_T_('⚠️ Écris son pseudo ou son code ami.');return}
  go.disabled=true;m.textContent=step?_T_('Envoi…'):_T_('Recherche du joueur…');const r=await admApi('admcofo',{q,off:off?1:0,dry:step?0:1});const code=r&&r.code||'';go.disabled=false;
  if(!r||!r.ok){m.textContent='❌ '+((r&&r.error)||_T_('Erreur'));reset();return}
  if(!step){step=1;off=!!r.has;m.innerHTML=off?'<b>'+escA(r.pseudo)+'</b> (#'+code+_T_(') est déjà Co-fondateur. Lui <b>retirer</b> la collection ?'):_T_('Faire de <b>')+escA(r.pseudo)+'</b> (#'+code+_T_(') un Co-fondateur ?');go.textContent=off?_T_('Retirer'):_T_('Donner');return}
  m.innerHTML=r.on?'✅ <b>'+escA(r.pseudo)+_T_('</b> est Co-fondateur')+(r.push&&r.push.sent?_T_(' · notif envoyée'):'')+' !':_T_('Collection retirée à <b>')+escA(r.pseudo)+'</b>.';$('adm-c').value='';reset();chord([523,659,784,1047],70,.12)};
 setTimeout(()=>{const c=$('adm-c');if(c)c.focus()},100)}
// Vote des futures mises à jour : chaque publication = une question à 2 choix (A/B) ou une réaction 👍, choisie par l'admin
const VST={open:'',planned:_T_('🛠 Prévu'),done:_T_('✅ Fait')},vpct=(x,k)=>{const t=x.na+x.nb;return t?Math.round((k==='a'?x.na:x.nb)*100/t):0};
// photo ou vidéo d'un choix (adresse contrôlée par le serveur)
const vMed=u=>!u?'':/\/video\/upload\//.test(u)?'<video class="vmd" controls playsinline preload="none" poster="'+vEsc(vPoster(u))+'"><source src="'+vEsc(v720(u))+'" type="video/mp4"><source src="'+vEsc(u)+'"></video>':'<img class="vmd" alt="" src="'+vEsc(u)+'">';
const voteRows=(list,adm)=>list.length?list.map(x=>{const tags=(x.isNew&&!adm?'<span class="vnew">'+_T_('NOUVEAU')+'</span>':'')+(VST[x.st]?' '+escA(VST[x.st]):'')+(adm&&x.st==='closed'?' '+_T_('Fermé'):'');
 let body='';
 if(adm)body='<div class="vrow"><small>'+(x.mode==='q'?escA(x.a)+' : '+x.na+' · '+escA(x.b)+' : '+x.nb:'👍 '+x.n)+'</small><select data-st="'+x.id+'">'+['open','planned','done','closed'].map(s=>'<option value="'+s+'"'+(s===x.st?' selected':'')+'>'+({open:_T_('Ouvert'),planned:_T_('Prévu'),done:_T_('Fait'),closed:_T_('Fermé')})[s]+'</option>').join('')+'</select><button class="warn" data-del="'+x.id+'">🗑</button></div>';
 else if(x.mode==='q'){const med=x.ma||x.mb;body=['a','b'].map(k=>(med?'<div>'+vMed(x['m'+k]):'')+'<button class="vch'+(x.me===k?' on':'')+'"'+(x.st==='open'?' data-v="'+x.id+'" data-c="'+k+'"':' disabled')+'><span>'+k.toUpperCase()+' · '+escA(x[k])+'</span><b>'+vpct(x,k)+' %</b><i style="width:'+vpct(x,k)+'%"></i></button>'+(med?'</div>':'')).join('');if(med)body='<div class="vq2'+(x.ma&&x.mb?'':' one')+'">'+body+'</div>'}
 else body='<button class="vch vrx'+(x.me?' on':'')+'"'+(x.st==='open'?' data-v="'+x.id+'" data-c="r"':' disabled')+'><span>👍 '+_T_('J’aime')+'</span><b>'+x.n+'</b></button>';
 return '<div class="vcard"><small>'+(x.mode==='q'?_T_('❓ QUESTION'):_T_('✨ IDÉE'))+' '+tags+'</small><div class="vq">'+escA(x.title)+'</div>'+(x.desc?'<small class="vd">'+escA(x.desc)+'</small>':'')+body+'</div>'}).join(''):'<p>'+_T_('Aucun vote pour l’instant.')+'</p>';
const voteOnline=()=>G.social.online&&G.social.online();
function voteBadge(n){for(const b of document.querySelectorAll('.awh.vt')){let i=b.querySelector('i');if(!i){i=document.createElement('i');b.appendChild(i)}i.textContent=n>9?'9+':n;i.style.display=n>0?'grid':'none'}}
async function voteCount(){const o=voteOnline();if(!o)return;const r=await o.api('vote',{op:'count'});if(r&&r.ok)voteBadge(r.unseen)}
setTimeout(voteCount,4000);setInterval(voteCount,300000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)voteCount()});window.__voteCount=voteCount;
function voteModal(){const d=admBox(_T_('<h3>🗳️ Vote des mises à jour</h3><p>Donne ton avis sur ce qui arrive dans TWIKAP. Tu peux changer ta réponse.</p>')+'<div class="aitl" id="adm-l">…</div><p id="adm-m"></p><div class="admb"><button class="out" data-x>'+_T_('Fermer')+'</button></div>');if(!d)return;
 const m=$('adm-m'),L=$('adm-l'),o=voteOnline();const show=r=>{if(!L.isConnected)return;if(!r||!r.ok){m.textContent='❌ '+((r&&r.error)||_T_('Erreur'));if(!L.querySelector('.vcard'))L.textContent='';return}L.innerHTML=voteRows(r.list,false)};
 if(!o){L.textContent=_T_('Connecte-toi dans Social d’abord.');return}
 o.api('vote',{op:'list'}).then(r=>{show(r);if(r&&r.ok)o.api('vote',{op:'seen'}).then(()=>voteBadge(0))});
 L.addEventListener('click',async e=>{if(e.target.matches('img.vmd')){window.__showImg(vEsc(e.target.src),1);return}const b=e.target.closest('[data-v]');if(!b)return;b.disabled=true;m.textContent='';const on=b.classList.contains('on'),r=await o.api('vote',{op:on?'unvote':'vote',id:b.dataset.v,c:b.dataset.c});if(!r||!r.ok){m.textContent='❌ '+((r&&r.error)||_T_('Erreur'));b.disabled=false;return}show(r)})}
window.__voteOpen=()=>voteModal();
// envoie la photo (réduite) ou la vidéo d'un choix, et renvoie son adresse ; un fichier déjà envoyé n'est pas renvoyé
async function voteUp(f,pc){if(f.twkU)return f.twkU;const v=/^video\//.test(f.type||''),non=t=>{throw new Error(t)};
 if(v){if(f.size>95e6)non(_T_('Vidéo trop lourde')+' : '+_T_('100 Mo maximum. Filme une vidéo plus courte.'));if(await vidDur(f)>125)non(_T_('Vidéo trop longue')+' : '+_T_('2 minutes maximum.'))}
 const d=v?f:await shrinkImg(f,1080,420000).catch(()=>non(_T_('Image illisible'))),s=await admApi('admvote',{op:'sign',k:v?'v':'i'});if(!s||!s.ok)non((s&&s.error)||_T_('Erreur'));
 return f.twkU=(await cldSend(s.cloud,s.kind,Object.assign({},s.p,{api_key:s.key,signature:s.sig}),d,pc)).secure_url}
function admVoteModal(){const d=admBox(_T_('<h3>🗳️ Nouvelle publication</h3><label>Titre<input id="adm-t" maxlength="80" placeholder="Quel jeu veux-tu en premier ?"></label><label>Détail (facultatif)<input id="adm-d" maxlength="200"></label><label>Mode du vote<select id="adm-k"><option value="q">❓ Question (2 choix)</option><option value="r">👍 1 réaction</option></select></label><div id="adm-ab"><label>Choix A<input id="adm-a" maxlength="40" placeholder="Jeu de cartes"></label><div id="adm-ma"></div><label>Choix B<input id="adm-b" maxlength="40" placeholder="Jeu de course"></label><div id="adm-mb"></div></div><label>Notifier les joueurs<select id="adm-n"><option value="1">🔔 Oui</option><option value="0">Non</option></select></label><p id="adm-m"></p><div class="admb"><button class="out" data-x>Fermer</button><button id="adm-go">Publier</button></div><h4 style="margin:14px 0 2px">Publications</h4><div class="aitl" id="adm-l">…</div>'));if(!d)return;
 const m=$('adm-m'),L=$('adm-l'),show=r=>{if(!L.isConnected)return;if(!r||!r.ok){m.textContent='❌ '+((r&&r.error)||_T_('Erreur'));return}L.innerHTML=voteRows(r.list,true)};
 const sync=()=>{$('adm-ab').style.display=$('adm-k').value==='q'?'':'none'};$('adm-k').onchange=sync;sync();
 // une photo ou une vidéo par choix, facultative : elle reste sur le téléphone jusqu'à « Publier »
 const med={a:null,b:null},mShow=k=>{const f=med[k],box=$('adm-m'+k);
  if(!f){box.innerHTML='<label class="vmb">'+_T_('📷 Photo ou vidéo')+'<input type="file" accept="image/*,video/*" hidden></label>';box.querySelector('input').onchange=e=>{if(e.target.files[0]){med[k]=e.target.files[0];mShow(k)}};return}
  const v=/^video\//.test(f.type||''),u=URL.createObjectURL(f);box.innerHTML='<div class="vmp">'+(v?'<video muted playsinline preload="metadata" src="'+u+'#t=0.1"></video>':'<img alt="" src="'+u+'">')+'<button aria-label="'+_T_('Retirer')+'">×</button></div>';box.querySelector('button').onclick=()=>{URL.revokeObjectURL(u);med[k]=null;mShow(k)}};mShow('a');mShow('b');
 admApi('admvote',{op:'list'}).then(show);
 $('adm-go').onclick=async()=>{const t=$('adm-t').value.trim(),mode=$('adm-k').value,a=$('adm-a').value.trim(),b=$('adm-b').value.trim(),notif=$('adm-n').value==='1';if(t.length<3){m.textContent=_T_('⚠️ Écris un titre.');return}if(mode==='q'&&(!a||!b)){m.textContent=_T_('⚠️ Écris les deux choix A et B.');return}
  const go=$('adm-go'),q={op:'add',title:t,desc:$('adm-d').value.trim(),mode,a,b,notif};go.disabled=true;m.textContent=_T_('Envoi…');
  try{if(mode==='q')for(const k of ['a','b'])if(med[k])q['m'+k]=await voteUp(med[k],p=>{m.textContent=_T_('Envoi…')+' '+k.toUpperCase()+' · '+p+' %'})}catch(x){m.textContent='❌ '+x.message;go.disabled=false;return}
  const r=await admApi('admvote',q);
  if(r&&r.ok){let sent=0;if(notif){let page='';for(let i=0;i<60;i++){const p=await admApi('admvote',{op:'notify',id:r.id,page});if(!p||!p.ok)break;sent+=p.sent||0;page=p.next;if(!page)break}}
   ['adm-t','adm-d','adm-a','adm-b'].forEach(i=>$(i).value='');med.a=med.b=null;mShow('a');mShow('b');m.textContent='✅ '+(notif?_T_('Publié · notif envoyée à ')+sent+_T_(' appareils'):_T_('Publié'));chord([523,659,784,1047],70,.12)}else m.textContent='❌ '+((r&&r.error)||_T_('Erreur'));go.disabled=false;show(r)};
 L.addEventListener('change',async e=>{const s=e.target.closest('[data-st]');if(s)show(await admApi('admvote',{op:'status',id:s.dataset.st,st:s.value}))});
 L.addEventListener('click',async e=>{const b=e.target.closest('[data-del]');if(!b)return;if(!b.dataset.sure){b.dataset.sure=1;b.textContent=_T_('Sûr ?');return}b.disabled=true;show(await admApi('admvote',{op:'del',id:b.dataset.del}))})}
function admFxModal(){const d=admBox(_T_('<h3>⚜️ Droit Fondateur</h3><p>Le gagnant de l’événement pourra acheter les objets Fondateur sans avoir fait tous les tours de roue demandés.</p><label>Code ami<input id="adm-c" maxlength="8" placeholder="ABC234" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><label>Événement (pour ton historique)<input id="adm-r" maxlength="60" value="Événement TWIKAP"></label><p id="adm-m"></p><div class="admb"><button class="out" data-x>Fermer</button><button id="adm-go">Vérifier</button></div>'));if(!d)return;
 let step=0,off=false;const m=$('adm-m'),go=$('adm-go'),reset=()=>{step=0;go.textContent=_T_('Vérifier')};['adm-c','adm-r'].forEach(id=>$(id).addEventListener('input',reset));
 go.onclick=async()=>{const code=$('adm-c').value.toUpperCase().replace(/[^A-Z0-9]/g,''),why=$('adm-r').value.trim();
  if(code.length!==6){m.textContent=_T_('⚠️ Le code ami fait 6 caractères.');return}
  go.disabled=true;m.textContent=step?_T_('Envoi…'):_T_('Recherche du joueur…');const r=await admApi('admfx',{code,r:why,off:off?1:0,dry:step?0:1});go.disabled=false;
  if(!r||!r.ok){m.textContent='❌ '+((r&&r.error)||_T_('Erreur'));reset();return}
  if(!step){step=1;off=!!r.had;m.innerHTML=(off?'<b>'+escA(r.pseudo)+'</b> (#'+code+_T_(') a déjà le droit Fondateur. Le lui <b>retirer</b> ?'):_T_('Donner le droit Fondateur à <b>')+escA(r.pseudo)+'</b> (#'+code+') ? <small>('+(r.ns||0)+_T_(' tours de roue)</small>'));go.textContent=off?_T_('Retirer'):_T_('Donner');return}
  m.innerHTML=r.on?'✅ <b>'+escA(r.pseudo)+_T_('</b> a le droit Fondateur')+(r.push&&r.push.sent?_T_(' · notif envoyée'):'')+' !':_T_('Droit retiré à <b>')+escA(r.pseudo)+'</b>.';$('adm-c').value='';reset();chord([523,659,784,1047],70,.12)};
 setTimeout(()=>{const c=$('adm-c');if(c)c.focus()},100)}
function admContest(){const d=admBox(_T_('<h3>📣 Concours</h3><p>Affiché dans la bulle TWIKAP+ de tous les joueurs. Laisse le titre vide pour retirer le concours.</p><label>Titre<input id="adm-ti" maxlength="60" placeholder="Concours de Noël"></label><label>Règles / lot<textarea id="adm-tx" maxlength="400" rows="4" placeholder="Le meilleur score sur Carnage gagne 5 000 Éclats"></textarea></label><label>Durée (jours)<input id="adm-d" type="number" inputmode="numeric" value="7" min="1" max="31"></label><p id="adm-m"></p><div class="admb"><button class="out" data-x>Fermer</button><button id="adm-go">Publier</button></div>'));if(!d)return;
 const m=$('adm-m'),go=$('adm-go');go.onclick=async()=>{go.disabled=true;m.textContent=_T_('Envoi…');const r=await admApi('admcontest',{ti:$('adm-ti').value,tx:$('adm-tx').value,days:+$('adm-d').value||7});go.disabled=false;
  if(r&&r.ok){m.textContent=r.off?_T_('✅ Concours retiré.'):_T_('✅ Concours publié dans la bulle de tout le monde.')}else m.textContent='❌ '+((r&&r.error)||_T_('Erreur'))}}
function admModal(){const d=admBox(_T_('<h3>🎁 Offrir des Éclats</h3><p>Le gagnant te donne son code ami (Social › Profil).</p><label>Code ami<input id="adm-c" maxlength="8" placeholder="ABC234" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><label>Éclats<input id="adm-n" type="number" inputmode="numeric" value="500" min="1"></label><label>Raison (écrite dans sa notif)<input id="adm-r" maxlength="60" value="Concours TikTok"></label><p id="adm-m"></p><div class="admb"><button class="out" data-x>Fermer</button><button id="adm-go">Vérifier</button></div>'));if(!d)return;
 let step=0;const m=$('adm-m'),go=$('adm-go'),reset=()=>{step=0;go.textContent=_T_('Vérifier')};['adm-c','adm-n','adm-r'].forEach(id=>$(id).addEventListener('input',reset));
 go.onclick=async()=>{const code=$('adm-c').value.toUpperCase().replace(/[^A-Z0-9]/g,''),n=Math.floor(+$('adm-n').value||0),why=$('adm-r').value.trim()||_T_('Cadeau TWIKAP');
  if(code.length!==6){m.textContent=_T_('⚠️ Le code ami fait 6 caractères.');return}if(!(n>=1&&n<=1e9)){m.textContent=_T_('⚠️ Entre 1 et 1 milliard d’Éclats.');return}
  go.disabled=true;m.textContent=step?_T_('Envoi…'):_T_('Recherche du joueur…');const r=await admApi('admgift',{code,n,r:why,dry:step?0:1});go.disabled=false;
  if(!r||!r.ok){m.textContent='❌ '+((r&&r.error)||_T_('Erreur'));reset();return}
  if(!step){step=1;m.innerHTML=_T_('Envoyer <b>')+n.toLocaleString(LOC)+_T_(' 💎</b> à <b>')+escA(r.pseudo)+'</b> (#'+code+') ?';go.textContent=_T_('Envoyer');return}
  m.innerHTML='✅ <b>'+n.toLocaleString(LOC)+_T_(' 💎</b> envoyés à <b>')+escA(r.pseudo)+'</b>'+(r.push&&r.push.sent?_T_(' · notif envoyée'):'')+' !';$('adm-c').value='';reset();chord([523,659,784,1047],70,.12)};
 setTimeout(()=>{const c=$('adm-c');if(c)c.focus()},100)}
const uTest=()=>{try{return localStorage.getItem('twk_unity_test')==='1'}catch(_){return false}};const amod=()=>(window.__adsMod&&window.__adsMod())||null,bnTxt=()=>{const a=amod();return (a&&a.bannerInfo&&a.bannerInfo())||_T_('pas encore demandé')};
const row=(k,l,d,on)=>'<button class="srow" data-set="'+k+'"><span><b>'+l+'</b><small>'+d+'</small></span><i class="tg'+(on?' on':'')+'"></i></button>';
const link=(k,l,d)=>'<button class="srow" data-set="'+k+'"><span><b>'+l+'</b><small>'+d+'</small></span><em>›</em></button>';
function render(){root.innerHTML='<div class="setp">'+
 _T_('<h4>Son et sensations</h4>')+row('mute',_T_('Son'),_T_('Bruitages des jeux et de l’accueil'),!mute)+row('msgsnd',_T_('Son des messages'),_T_('Petit bip quand un ami t’écrit'),st.get('msgsnd')!==2)+row('novib',_T_('Vibrations'),_T_('Le téléphone vibre aux moments forts'),st.get('novib')!==1)+row('noshake',_T_('Tremblements d’écran'),_T_('L’écran tremble lors des chocs et explosions'),st.get('noshake')!==1)+
 _T_('<h4>Personnalisation</h4>')+link('lang','🌐 Langue · Language',langName())+link('theme',_T_('🌗 Thème'),themeName())+link('start',_T_('🚪 Écran d’ouverture'),window.__startName?window.__startName():'')+row('nobout',_T_('Contours des boutons'),_T_('Un liseré autour de chaque bouton pour mieux les voir'),st.get('nobout')!==1)+row('bigtxt',_T_('Texte plus grand'),_T_('Agrandit les textes de Social, des discussions et des Paramètres'),st.get('bigtxt')===1)+row('nopays','🌍 '+_T_('Mon pays'),_T_('Ton drapeau à côté de ton pseudo dans les classements'),window.__pays&&window.__pays.on())+(DECORS?row('nodeco',_T_('🎄 Décors de fête'),_T_('Neige, citrouilles, ballons, fleurs… selon la date'),st.get('nodeco')!==1):'')+link('chatbg',_T_('🖼 Fond des discussions'),(BGS.find(x=>x[0]===(localStorage.getItem('arc_chatbg')||'none'))||['',_T_('Ma photo')])[1])+(window.__wgt?link('widget','📱 '+_T_('Widget'),_T_('Ta série, ton cadeau du jour et le classement sur l’écran d’accueil')):'')+link('ringtone',_T_('🔔 Sonnerie d’appel'),localStorage.getItem('arc_ringname')||_T_('Son par défaut'))+link('msgtone',_T_('💬 Son des messages'),localStorage.getItem('arc_msgname')||_T_('Son TWIKAP par défaut'))+
 _T_('<h4>Compte et amis</h4>')+link('account',_T_('Mon compte'),_T_('Profil, photo, bio, déconnexion'))+row('hideon',_T_('Statut en ligne'),_T_('Tes amis voient quand tu es en ligne et à quoi tu joues'),st.get('hideon')!==1)+link('vote',_T_('🗳️ Vote des mises à jour'),_T_('Dis ce que tu veux voir arriver : contenu, jeux, fonctions'))+link('invite',_T_('Inviter un ami'),_T_('Partage le lien de l’appli'))+(TN?link('fullscreen',_T_('Appels en plein écran'),_T_('Autorise la sonnerie sur l’écran verrouillé, comme un vrai appel')):'')+link('testpush',(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())?_T_('Tester les notifications'):_T_('Activer et tester les notifications'),_T_('T’envoie une notif pour vérifier que tout marche'))+
 _T_('<h4>Appli</h4>')+link('update',_T_('Rechercher une mise à jour'),_T_('Version installée : ')+WEB_VERSION)+link('tips',_T_('Réafficher les astuces'),_T_('Les petites explications au lancement des jeux'))+link('bug',_T_('🐞 Signaler un bug'),_T_('Quelque chose ne marche pas ? Dis-le-nous'))+(STORE?'':link('site',_T_('Site de TWIKAP Arcade'),_T_('Télécharger, installer, questions fréquentes')))+row('stats',_T_('Statistiques anonymes'),_T_('Compte les visites et les jeux lancés (Google Analytics)'),!!(window.TWKStats&&window.TWKStats.choice()==='oui'))+link('cgu',_T_('Conditions d’utilisation'),_T_('Règles de conduite, signalements et sanctions'))+link('privacy',_T_('Confidentialité'),_T_('Données utilisées et suppression du compte'))+(STORE?'':link('kofi',_T_('Soutenir le projet'),_T_('Faire un don sur Ko-fi')))+
 (admKey()?_T_('<h4>Admin</h4>')+link('admflags',_T_('🚩 Signalements'),_T_('Messages et joueurs signalés : classer, rendre muet, bannir'))+link('admbans',_T_('🚫 Sanctions'),_T_('Rendre muet ou bannir avec un code ami, lever une sanction'))+link('admgift',_T_('🎁 Offrir des Éclats'),_T_('Concours : envoie des Éclats à un joueur avec son code ami'))+link('admcontest',_T_('📣 Annoncer un concours'),_T_('Affiché à tout le monde dans la bulle TWIKAP+'))+link('admfete','🎨 Essayer un décor','Voir les 9 décors sur ce téléphone')+link('admfx',_T_('⚜️ Droit Fondateur'),_T_('Événement : autorise un joueur à acheter les objets Fondateur'))+link('admcofo','👑 Co-fondateur',_T_('Donne (ou retire) toute la collection Co-fondateur à un joueur'))+link('admvote',_T_('🗳️ Idées à voter'),_T_('Ajoute et gère les propositions du vote des joueurs'))+link('admunl',_T_('💳 Options payantes'),_T_('Offrir ou retirer une option payante (écran d’ouverture, sans pub…) avec un code ami, en choisissant la quantité'))+link('admstats',_T_('📊 Statistiques des joueurs'),_T_('Comptes créés, nouveaux, en ligne, venus aujourd’hui'))+link('admcrash',_T_('💥 Plantages'),_T_('Erreurs de l’appli chez les joueurs'))+link('admitem',_T_('🗑️ Retirer un objet'),_T_('Enlève un seul objet de la boutique à un joueur'))+link('admreset',_T_('🧹 Réinitialiser un joueur'),_T_('Remet à zéro ses Éclats et ses achats de la boutique'))+link('admrec',_T_('🏆 Effacer les records d’un tricheur'),_T_('Records et victoires à zéro, il ne peut plus en publier'))+link('admbn',_T_('📢 Bandeau pub'),bnTxt()+_T_(' · natif ')+(window.__nb||'?'))+row('unitytest',_T_('🧪 Pubs Unity en mode test'),_T_('Pubs de démonstration sur ce téléphone (elles ne rapportent rien), pour vérifier le bandeau. Ferme et rouvre l’appli après.'),uTest())+link('admoff',_T_('Retirer l’accès admin'),_T_('Sur ce téléphone seulement')):'')+_T_('<h4>Zone sensible</h4><button class="srow danger" data-set="wipe"><span><b>')+(confirmWipe?_T_('Appuie encore pour confirmer'):_T_('Effacer mes records sur ce téléphone'))+_T_('</b><small>Les scores en ligne restent dans les classements</small></span></button>')+
 _T_('<p class="mut tiny center" data-set="ver">TWIKAP Arcade · version ')+WEB_VERSION+(window.__nb?' · Android '+window.__nb:'')+'</p></div>'}
root.addEventListener('click',async e=>{const b=e.target.closest('[data-set]');if(!b)return;const k=b.dataset.set;snd(500,.03,'triangle',.03);
 if(k!=='wipe')confirmWipe=0;
 if(k==='mute'){mute=!mute;st.set('mute',mute?1:0);muBtn.textContent=mute?_T_('SON OFF'):_T_('SON ON');if(!mute)snd(660,.08)}
 else if(k==='msgsnd')st.set('msgsnd',st.get('msgsnd')===2?0:2);
  else if(k==='nopays'){b.disabled=true;await window.__pays.bascule()}
  else if(k==='nodeco'){st.set('nodeco',st.get('nodeco')===1?0:1);location.reload()}
  else if(k==='admfete'){chooser('<h3>🎨 Essayer un décor</h3><p class="mut">Juste sur ce téléphone, jusqu’à la prochaine ouverture.</p><div class="langl">'+[['','📅 Celui du jour'],...FETES.map(k=>[k,k])].map(([k,n])=>'<button class="sbig'+(FETE.nom()===k?' on':'')+'" data-c="f:'+k+'">'+n+'</button>').join('')+'</div>',(k,d)=>{d.remove();FETE.essaie(k.slice(2))})}
  else if(k==='nobout'){st.set('nobout',st.get('nobout')===1?0:1);document.documentElement.classList.toggle('nobout',st.get('nobout')===1)}
 else if(k==='novib'){st.set('novib',st.get('novib')===1?0:1);buzz(40)}
 else if(k==='bigtxt'){st.set('bigtxt',st.get('bigtxt')===1?0:1);document.documentElement.classList.toggle('bigtxt',st.get('bigtxt')===1)}
 else if(k==='noshake'){st.set('noshake',st.get('noshake')===1?0:1)}
 else if(k==='hideon'){st.set('hideon',st.get('hideon')===1?0:1);window.__presReconnect&&window.__presReconnect()}
 else if(k==='account'){openApp('social');G.social.goTab&&G.social.goTab('me');return}
 else if(k==='invite'){openApp('social');G.social.goTab&&G.social.goTab('friends');return}
 else if(k==='update'){if(window.__twkCheck){notify(_T_('Mise à jour'),_T_('Recherche en cours…'));window.__twkCheck()}else location.reload();return}
 else if(k==='fullscreen'){if(!TN)return;try{const r=await TN.canFullScreen();if(r&&r.value)notify(_T_('Déjà activé'),_T_('Les appels s’affichent en plein écran, même téléphone verrouillé.'));else{notify(_T_('Une seule fois'),_T_('Active l’interrupteur pour TWIKAP Arcade, puis reviens.'));TN.openFullScreenSettings()}}catch(_){notify(_T_('Mise à jour requise'),_T_('Installe l’appli 1.7 pour cette option.'))}return}
 else if(k==='widget'){const r=await TN.widgetPose().catch(()=>null);if(!r||!r.ok)notify(_T_('Widget'),_T_('Appuie longtemps sur ton écran d’accueil, puis Widgets › TWIKAP Arcade.'));return}
 else if(k==='testpush'){if(!G.social.online){notify(_T_('Connexion requise'),_T_('Connecte-toi dans Social d’abord.'));return}const o=G.social.online(),stt=o.pushStatus();if(stt.startsWith('web')){const iosNoInstall=/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone;if(iosNoInstall){notify(_T_('Installe l’appli d’abord'),_T_('Sur iPhone, les notifications ne marchent que si TWIKAP est ajouté à l’écran d’accueil (Partager › Sur l’écran d’accueil), puis ouvert depuis son icône.'));return}const w=await o.enableWebPush(o.uid(),true);if(w.error){notify(_T_('Notifications non activées'),w.error==='denied'?_T_('Tu as refusé les notifications. Réautorise-les dans les réglages du téléphone (Notifications › TWIKAP).'):w.error==='ios-install'?_T_('Ton navigateur ne gère pas les notifications. Sur iPhone : iOS 16.4 minimum et appli ajoutée à l’écran d’accueil.'):_T_('Raison : ')+w.error);return}}if(stt==='nogms'||(FIRE&&!stt.startsWith('web'))){notify(_T_('Notifications indisponibles'),_T_('Cet appareil n’a pas les services Google : les notifications ne peuvent pas arriver quand l’appli est fermée. Messages et appels marchent quand l’appli est ouverte.'));return}if(stt==='regerr'&&IOSAPP){notify(_T_('Bientôt sur iPhone'),_T_('Les notifications de l’appli iPhone arrivent dans une prochaine version. En attendant, garde l’appli ouverte pour recevoir messages et appels.'));return}if(stt==='regerr'){notify(_T_('Notifications pas prêtes'),_T_('Le téléphone n’a pas réussi à s’inscrire aux notifications. Ferme et rouvre l’appli, puis réessaie.'));return}if(stt==='absent'){notify(_T_('Mise à jour requise'),_T_('Installe l’appli 1.6 pour avoir les notifications.'));return}if(stt!=='granted'&&!stt.startsWith('web')){notify(_T_('Notifications bloquées'),_T_('Autorise les notifications pour TWIKAP Arcade dans les paramètres du téléphone (état : ')+stt+').');return}const r=await o.push('test',o.uid(),{delay:1});if(r&&r.ok)notify(_T_('Test lancé'),_T_('Ferme l’appli maintenant (ou va sur l’écran d’accueil) : la notif arrive dans 10 secondes.'));if(r&&r.notoken)notify(_T_('Pas encore prêt'),_T_('Ton téléphone n’a pas encore enregistré son jeton. Ferme et rouvre l’appli, puis réessaie.'));else if(r&&r.error)notify(_T_('Échec du test'),_T_('Raison : ')+r.error);return}
 else if(k==='bug'){openBugReport();return}
 else if(k==='start'){if(window.__startPick)window.__startPick();return}
 else if(k==='theme'){const o=['system','light','dark'],t=localStorage.getItem('arc_theme')||'system';localStorage.setItem('arc_theme',o[(o.indexOf(t)+1)%3]);applyTheme();notify(_T_('Thème'),themeName()+(!/^(light|dark)$/.test(localStorage.getItem('arc_theme')||'')?_T_(' (clair ou sombre selon ton téléphone)'):'')+_T_('. Les jeux gardent leur style.'))}
 else if(k==='lang'){langPick();return}
 else if(k==='chatbg'){openBgChooser(render);return}else if(k==='ringtone'){openToneChooser('ring',render);return}else if(k==='msgtone'){openToneChooser('msg',render);return}
 else if(k==='tips'){try{Object.keys(localStorage).filter(x=>x.startsWith('arc_help_')).forEach(x=>localStorage.removeItem(x))}catch(_){}notify(_T_('C’est fait'),_T_('Les astuces s’afficheront à nouveau.'));return}
 else if(k==='site'){openUrl('https://twistedshelf517.github.io/twikap-arcade/');return}
 else if(k==='ver'){const t=Date.now();verTaps=t-verT<1500?verTaps+1:1;verT=t;if(verTaps>=7){verTaps=0;admLogin()}return}
 else if(k==='admgift'){admModal();return}
 else if(k==='admcontest'){admContest();return}
 else if(k==='admfx'){admFxModal();return}
 else if(k==='admcofo'){admCofoModal();return}
 else if(k==='admunl'){admUnlModal();return}
 else if(k==='admvote'){admVoteModal();return}
 else if(k==='vote'){voteModal();return}
 else if(k==='admreset'){admReset();return}
 else if(k==='admrec'){admReset(1);return}
 else if(k==='admitem'){admItem();return}
 else if(k==='admstats'){admStats();return}
 else if(k==='admcrash'){admCrash();return}
 else if(k==='admbn'){const am=amod(),L=am&&am.bannerLog?am.bannerLog():[];admBox(_T_('<h3>📢 Bandeau pub</h3>')+'<p><b>'+escA(bnTxt())+'</b><br><small>'+_T_('natif ')+escA(window.__nb||'?')+'</small></p>'+(L.length?'<p class="mut tiny">'+L.map(escA).join('<br>')+'</p>':'')+_T_('<p class="mut tiny">Le bandeau s’affiche sur l’accueil, les menus et TwikapMaster. « échec » avec « No fill » : Unity n’a pas de pub à montrer pour l’instant, l’appli réessaie toute seule.</p>')+'<button class="out" data-x>'+_T_('Fermer')+'</button>');return}
 else if(k==='unitytest'){const on=!uTest();try{if(on)localStorage.setItem('twk_unity_test','1');else localStorage.removeItem('twk_unity_test')}catch(_){}notify(_T_('🧪 Mode test Unity'),on?_T_('Activé. Ferme complètement l’appli puis rouvre-la : le bandeau montrera une pub de démonstration Unity.'):_T_('Désactivé. Ferme complètement l’appli puis rouvre-la pour revenir aux vraies pubs.'))}
 else if(k==='admflags'){admFlags();return}
 else if(k==='admbans'){admBans();return}
 else if(k==='cgu'){openUrl(CGU_URL);return}
 else if(k==='admoff'){try{localStorage.removeItem('twk_admin')}catch(_){}notify(_T_('Admin'),_T_('Accès admin retiré de ce téléphone.'))}
 else if(k==='stats'){if(window.TWKStats)window.TWKStats.set(window.TWKStats.choice()==='oui'?'non':'oui')}
 else if(k==='privacy'){openUrl('https://twistedshelf517.github.io/twikap-arcade/confidentialite.html');return}
 else if(k==='kofi'){openUrl(KOFI);return}
 else if(k==='wipe'){if(!confirmWipe){confirmWipe=1;render();return}confirmWipe=0;try{Object.keys(localStorage).filter(x=>x.startsWith('arc_')&&!/^arc_(onb|seen|help_|pending|set_try|mute|novib|noshake|msgsnd)/.test(x)).forEach(x=>localStorage.removeItem(x))}catch(_){}notify(_T_('Records effacés'),_T_('Tes records sur ce téléphone repartent de zéro.'))}
 render()});
window.addEventListener('twkstats',()=>{try{render()}catch(_){}});
window.__setRender=()=>{if(cur==='settings')render()};
G.settings={score:0,key:'settings',app:true,dom:true,title:_T_('Paramètres'),labels:['',''],ctrl:'none',bar:[],help:'',hudText:()=>'',reset(){render()},input(){},tick(){},draw(){},leave(){confirmWipe=0}};
}
const ICONS={
 snake:[_T_('Snake'),'#1b4332','<path d="M14 40 q0-10 10-10 h10 q8 0 8-8 t-8-8 h-6" fill="none" stroke="#74c69d" stroke-width="7" stroke-linecap="round"/><circle cx="44" cy="44" r="4" fill="#ff6b6b"/>'],
 g2048:['2048','#f59157','<text x="29" y="36" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="17" fill="#fff">2048</text>'],
 blocs:[_T_('Blocs'),'#5a189a','<g fill="#4dd6e8"><rect x="10" y="34" width="10" height="10" rx="2"/><rect x="21" y="34" width="10" height="10" rx="2"/><rect x="21" y="23" width="10" height="10" rx="2"/></g><g fill="#ffd84d"><rect x="32" y="34" width="10" height="10" rx="2"/><rect x="32" y="23" width="10" height="10" rx="2"/><rect x="32" y="12" width="10" height="10" rx="2"/><rect x="43" y="34" width="10" height="10" rx="2"/></g>'],
 space:[_T_('Astro'),'#10153a','<circle cx="12" cy="12" r="1.2" fill="#fff"/><circle cx="46" cy="18" r="1" fill="#fff"/><circle cx="40" cy="46" r="1.2" fill="#fff"/><path d="M29 10 L41 42 L29 37 L17 42Z" fill="#4cc9f0"/><path d="M26 42 L29 51 L32 42Z" fill="#ff9e00"/>'],
 arrows:[_T_('Flèches'),'#1c1f2b','<path d="M14 44 V22 H32" fill="none" stroke="#aab4f8" stroke-width="4" stroke-linecap="round"/><path d="M40 22 L31 16 V28Z" fill="#aab4f8"/><path d="M26 34 H44 V46" fill="none" stroke="#aab4f8" stroke-width="4" stroke-linecap="round"/><path d="M44 52 L38 44 H50Z" fill="#aab4f8"/>'],
 potions:[_T_('Fioles'),'#5b21b6','<rect x="17" y="10" width="10" height="6" rx="2" fill="#c4b5fd"/><rect x="14" y="15" width="16" height="34" rx="7" fill="none" stroke="#e9d5ff" stroke-width="2.5"/><rect x="16" y="34" width="12" height="13" rx="5" fill="#ec4899"/><rect x="16" y="25" width="12" height="9" fill="#facc15"/><rect x="34" y="10" width="10" height="6" rx="2" fill="#c4b5fd"/><rect x="31" y="15" width="16" height="34" rx="7" fill="none" stroke="#e9d5ff" stroke-width="2.5"/><rect x="33" y="30" width="12" height="17" rx="5" fill="#22c55e"/>'],
 social:[_T_('Social'),'#0f766e','<circle cx="22" cy="22" r="8" fill="#fff"/><path d="M8 46c0-9 6-13 14-13s14 4 14 13z" fill="#fff"/><circle cx="40" cy="20" r="6" fill="#99f6e4"/><path d="M33 31c8 0 15 3 15 12H38" fill="#99f6e4"/>'],
 settings:[_T_('Paramètres'),'#334155','<circle cx="29" cy="29" r="13" fill="none" stroke="#e2e8f0" stroke-width="7" stroke-dasharray="6 4.2"/><circle cx="29" cy="29" r="9" fill="none" stroke="#e2e8f0" stroke-width="4"/>'],
 bblast:[_T_('Block Blast'),'#312e81','<g><rect x="9" y="9" width="12" height="12" rx="3" fill="#f43f5e"/><rect x="23" y="9" width="12" height="12" rx="3" fill="#f43f5e"/><rect x="23" y="23" width="12" height="12" rx="3" fill="#facc15"/><rect x="37" y="23" width="12" height="12" rx="3" fill="#facc15"/><rect x="9" y="37" width="12" height="12" rx="3" fill="#22c55e"/><rect x="23" y="37" width="12" height="12" rx="3" fill="#06b6d4"/><rect x="37" y="37" width="12" height="12" rx="3" fill="#06b6d4"/></g>'],
 p4:[_T_('Puissance 4'),'#1d3fb8','<rect x="8" y="12" width="48" height="40" rx="7" fill="#2f6bff"/><circle cx="20" cy="24" r="5" fill="#0b1020"/><circle cx="32" cy="24" r="5" fill="#ffe066"/><circle cx="44" cy="24" r="5" fill="#0b1020"/><circle cx="20" cy="38" r="5" fill="#ff5a5f"/><circle cx="32" cy="38" r="5" fill="#ff5a5f"/><circle cx="44" cy="38" r="5" fill="#ffe066"/>'],
 lizard:[_T_('Lézard'),'#4d7c0f','<path d="M12 44 Q14 30 26 30 T40 18" fill="none" stroke="#22c55e" stroke-width="9" stroke-linecap="round"/><path d="M12 44 L7 50" stroke="#15803d" stroke-width="4" stroke-linecap="round"/><ellipse cx="42" cy="16" rx="8" ry="6" fill="#16a34a" transform="rotate(-35 42 16)"/><circle cx="44" cy="12" r="2.4" fill="#fff"/><circle cx="44.6" cy="11.6" r="1.2" fill="#111"/><circle cx="47" cy="40" r="3" fill="#1c1917"/>'],
 plat:[_T_('Aventure'),'#38bdf8','<rect y="42" width="58" height="16" fill="#854d0e"/><rect y="40" width="58" height="5" fill="#65a30d"/><rect x="36" y="24" width="10" height="10" fill="#b45309"/><circle cx="20" cy="22" r="6" fill="#fed7aa"/><path d="M14 21a6 6 0 0112 0z" fill="#14b8a6"/><rect x="15" y="28" width="11" height="9" rx="2" fill="#2563eb"/><rect x="15" y="36" width="4" height="4" fill="#1e3a8a"/><rect x="22" y="36" width="4" height="4" fill="#1e3a8a"/><circle cx="44" cy="12" r="4" fill="#facc15"/>'],
 wheel:[_T_('Roue'),'#2e1065','<circle cx="29" cy="30" r="21" fill="#0b0b14"/><path d="M29 30L29 9A21 21 0 0 1 49 23.5Z" fill="#ff2e88"/><path d="M29 30L49 23.5A21 21 0 0 1 41.3 47Z" fill="#06b6d4"/><path d="M29 30L41.3 47A21 21 0 0 1 16.7 47Z" fill="#eab308"/><path d="M29 30L16.7 47A21 21 0 0 1 9 23.5Z" fill="#9333ea"/><path d="M29 30L9 23.5A21 21 0 0 1 29 9Z" fill="#16a34a"/><circle cx="29" cy="30" r="5" fill="#fff"/><path d="M23 3h12l-6 9z" fill="#fff"/>'],
 kofi:[_T_('Dons'),'#ff5e5b','<path d="M14 22h26v14a10 10 0 0 1-10 10h-6a10 10 0 0 1-10-10z" fill="#fff"/><path d="M40 25h3a6 6 0 0 1 0 12h-3" fill="none" stroke="#fff" stroke-width="3.5"/><path d="M27 41c-6-4-8-7-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 3-2 6-8 10z" fill="#ff5e5b"/>'],
 tong:[_T_('Tongkitong'),'#0ea5e9','<rect y="40" width="58" height="18" fill="#f1d39a"/><path d="M29 8c9 0 12 9 10 18s4 14 2 20-20 6-24 0 3-12 2-20S20 8 29 8z" fill="#ff3d7f"/><path d="M29 16 L20 30 M29 16 L38 30" stroke="#00d1ff" stroke-width="3.5" stroke-linecap="round"/><circle cx="24" cy="34" r="3.4" fill="#fff"/><circle cx="34" cy="34" r="3.4" fill="#fff"/><circle cx="24.5" cy="34.5" r="1.6" fill="#111"/><circle cx="34.5" cy="34.5" r="1.6" fill="#111"/><path d="M23 41q6 4 12 0" stroke="#5a0020" stroke-width="2" fill="none"/>'],
 tm:['TwikapMaster'],
 carnage:[_T_('Carnage'),'#1c0a0a','<defs><linearGradient id="cg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="#dc2626"/></linearGradient></defs><path d="M10 40 Q14 18 22 28 Q24 12 32 24 Q38 10 44 30 Q50 22 48 40Z" fill="url(#cg1)" opacity=".9"/><path d="M8 44 L14 36 H40 L50 42 V48 H8Z" fill="#111"/><path d="M18 37 L22 31 H34 L38 37Z" fill="#333"/><circle cx="17" cy="48" r="5" fill="#000" stroke="#666" stroke-width="2"/><circle cx="42" cy="48" r="5" fill="#000" stroke="#666" stroke-width="2"/>'],
 race:[_T_('Bolide'),'#5fb4ea','<path d="M0 46 Q20 30 40 40 T58 36 V58 H0Z" fill="#58b947"/><rect x="14" y="22" width="30" height="9" rx="3" fill="#e63946"/><circle cx="18" cy="34" r="5.5" fill="#1d1d1d"/><circle cx="40" cy="32" r="5.5" fill="#1d1d1d"/><circle cx="28" cy="18" r="4" fill="#023e8a"/>']};
const ORDER=[[_T_('Bonus'),['wheel','jour']],['3D',['carnage','tong']],[_T_('Arcade'),['snake','g2048','blocs','space']],[_T_('Jeux'),['tm','bblast','arrows','potions','lizard','race','plat','p4']]];
const FLAT=ORDER.flatMap(o=>o[1]);let hsel=0;
const ROWS=ORDER.flatMap(o=>{const r=[];for(let i=0;i<o[1].length;i+=4)r.push(o[1].slice(i,i+4));return r});
const rc=id=>{for(let r=0;r<ROWS.length;r++){const c=ROWS[r].indexOf(id);if(c>=0)return[r,c]}return[0,0]};
$('launcher').innerHTML='<div class="status"><span id="clk"></span><span>TWIKAP</span></div>'+ORDER.map(([t,ids,sep])=>'<div class="sect'+(sep?' sep':'')+'">'+t+'</div><div class="grid">'+ids.map(id=>{if(id==='jour')return '<button class="ico jrt" data-open="jour"></button>';const [n]=ICONS[id];return '<button class="ico" data-open="'+id+'"><img src="ui/ic-'+id+'.webp" alt="" decoding="sync">'+(id==='social'?'<b id="sbadge" class="bdg"></b>':id==='wheel'?'<b id="wbadge" class="bdg"></b>':'')+n+'</button>'}).join('')+'</div>').join('');
window.__jourTuile&&window.__jourTuile(); // tuile « Partie du jour » (idees.js)
function clock(){const d=new Date();$('clk').textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}clock();setInterval(clock,20000);
function markSel(){document.querySelectorAll('.ico').forEach(b=>{const on=b.dataset.open===FLAT[hsel];b.classList.toggle('sel',on);if(on)try{b.scrollIntoView({block:'nearest'})}catch(_){}})}

// comme sur une console (Luca, 25/12/2026) : on choisit seulement avec les flèches, A ouvre. Toucher une icône ne fait rien, c'est voulu
function homeInput(k){if(k==='b'){openApp('social');return}if(k==='right')hsel=(hsel+1)%FLAT.length;else if(k==='left')hsel=(hsel+FLAT.length-1)%FLAT.length;else if(k==='down'||k==='up'){const[r,c]=rc(FLAT[hsel]),nr=Math.max(0,Math.min(ROWS.length-1,r+(k==='down'?1:-1)));hsel=FLAT.indexOf(ROWS[nr][Math.min(c,ROWS[nr].length-1)])}else if(k==='a'){openApp(FLAT[hsel]);return}else return;snd(300,.03,'square',.02);markSel()}
const send=(k,e)=>{if(!cur){homeInput(k);return}G[cur].input(k,e)};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&cur){goHome();return}
 if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable)return;
 if(e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;
 const k={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',' ':'b',Enter:'a',x:'a',z:'a',p:'b'}[e.key];
 if(k){e.preventDefault();if(!e.repeat||!(cur&&G[cur].pd))send(k)}});
document.addEventListener('keyup',e=>{const k={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(k&&cur)send(k+'-')});
const cvPt=(g,e)=>{const r=g.cv.getBoundingClientRect(),W=g.cv._lw||g.cv.width,H=g.cv._lh||g.cv.height;return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};
let t0=null;
for(const area of [scr,$('astage')]){
area.addEventListener('pointerdown',e=>{if(!cur)return;const gg=G[cur];if(gg.pd){if(!e.target.closest('button')){try{area.setPointerCapture(e.pointerId)}catch(_){}gg.pd(cvPt(gg,e),e)}return}t0={x:e.clientX,y:e.clientY};if(cur==='g2048')G.g2048.aim(e)});
area.addEventListener('pointermove',e=>{if(!cur)return;const gg=G[cur];if(gg.pd){if(gg.pm)gg.pm(cvPt(gg,e),e);return}if(t0&&cur==='g2048')G.g2048.aim(e)});
area.addEventListener('pointercancel',e=>{t0=null;if(cur&&G[cur].pu)G[cur].pu(cvPt(G[cur],e),e)});
area.addEventListener('pointerup',e=>{if(!cur)return;const gg=G[cur];if(gg.pd){if(gg.pu)gg.pu(cvPt(gg,e),e);return}
 if(!t0)return;const dx=e.clientX-t0.x,dy=e.clientY-t0.y,ax=Math.abs(dx),ay=Math.abs(dy);t0=null;
 if(cur==='g2048'){send('tap',e);return}
 if(Math.max(ax,ay)<24){send('tap',e);return}
 let k=ax>ay?(dx>0?'right':'left'):(dy>0?'down':'up');
 if(cur==='blocs'){if(k==='down')k='b';else if(k==='up')k='a';else{for(let i=Math.max(1,Math.round(ax/28));i>1;i--)send(k)}}
 send(k)})}
document.querySelectorAll('.pad [data-k]').forEach(btn=>{
 const k=btn.dataset.k;let t1,t2;const stop=()=>{clearTimeout(t1);clearInterval(t2)};
 btn.addEventListener('pointerdown',e=>{e.preventDefault();stop();btn._a=!cur&&k==='a';if(btn._a)return;send(k); // accueil : A agit au relâchement, sinon le même appui touche la fenêtre qui s'ouvre
  if(cur==='blocs'&&(k==='left'||k==='right'||k==='down'))t1=setTimeout(()=>{t2=setInterval(()=>send(k),55)},170)});
 for(const v of['pointerup','pointerleave','pointercancel'])btn.addEventListener(v,stop);
 btn.addEventListener('click',e=>{if(e.detail===0||btn._a){btn._a=false;send(k)}})});
for(const bar of [$('xb'),$('xb2')]){
 bar.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-k]');if(!b||!cur)return;e.preventDefault();const k=b.dataset.k;
  if('hold' in b.dataset){send(k+'+');try{b.setPointerCapture(e.pointerId)}catch(_){}const up=()=>{send(k+'-');b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',up)};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)}else send(k)});
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&cur&&e.detail===0&&!('hold' in b.dataset))send(b.dataset.k)})}
msgEl.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b&&cur&&cur!=='g2048'&&G[cur].onBtn)G[cur].onBtn(b.dataset.mode)});
$('back1').addEventListener('click',()=>{if(!cur)openApp('social');else goHome()});$('back2').addEventListener('click',()=>{if(cur==='settings')openApp('social');else goHome()});
if(STORE)$('a-don').style.display='none';$('a-don').addEventListener('click',()=>{snd(520,.06,'triangle',.04,200);openUrl(KOFI)});$('a-set').addEventListener('click',()=>openApp('settings'));
function webFS(on,land){try{if(on){const d=document.documentElement;if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).then(()=>{if(land&&screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{})}).catch(()=>{})}else{try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(e){}if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}}catch(e){}}
window.__gameMode=(on,land)=>gameMode(on,land);
function gameMode(on,land){if(TN){TN.gameMode({on,landscape:!!land}).catch(()=>webFS(on,land))}else webFS(on,land)}
let c3T=0;
function openC3d(join){if(window.__c3dBack&&!join)return;c3T=c3T||Date.now();snd(520,.06,'triangle',.04,200);gameMode(true,true);window.__presAct&&window.__presAct(_T_('Carnage'));const so=window.__socOnline&&window.__socOnline();import('./games/carnage/index.js').then(m=>{if(window.__c3dBack&&join){/* déjà ouvert */}m.launch({name:(window.__myName&&window.__myName())||_T_('Moi'),sound:!mute,join,fin:(el,v)=>window.__fin3d&&window.__fin3d(el,'carnage',v),onExit:()=>{gameMode(false);window.__presAct&&window.__presAct('')},onScore:w=>{const r=rt.carnage||(rt.carnage=[0,st.get('carnage')]);r[0]+=(Date.now()-c3T)/1000;c3T=Date.now();js('arc_rt',rt);if(w>(st.get('carnage')||0)){rtRec('carnage',w,r[0],r[1]);st.set('carnage',w);if(syncHook)syncHook('carnage',w)}},net:so?{token:()=>so.idToken(),url:()=>so.pushBase()}:null,friends:()=>window.__socFriends?window.__socFriends():[],invite:(id,code)=>{if(!so)return;so.push('race',id,{code});if(so.sendInvite&&window.__myUid)so.sendInvite(window.__myUid(),id,'c3',code,_T_('🏁 Je t’invite sur Carnage ! Salon ')+code).catch(()=>{})},daily:so?{me:()=>window.__myUid&&window.__myUid(),get:day=>so.getDaily(day),put:(day,t)=>so.putDaily(day,window.__myUid(),(window.__myName&&window.__myName())||_T_('Moi'),t)}:null})}).catch(e=>{gameMode(false);notify(_T_('Carnage'),_T_('Chargement impossible : ')+(e&&e.message||e))})}
function openTong(){if(window.__tkBack)return;const t0=Date.now();snd(520,.06,'triangle',.04,200);gameMode(true,false);window.__presAct&&window.__presAct(_T_('Tongkitong'));import('./games/tong/index.js').then(m=>m.launch({sound:!mute,fin:(el,v)=>window.__fin3d&&window.__fin3d(el,'tong',v),onExit:()=>{gameMode(false);window.__quitte&&window.__quitte('tong');window.__presAct&&window.__presAct('')},onScore:v=>{if(v>(st.get('tong')||0)){rtRec('tong',v,(Date.now()-t0)/1000,0);st.set('tong',v);if(syncHook)syncHook('tong',v)}}})).catch(e=>{gameMode(false);notify(_T_('Tongkitong'),_T_('Chargement impossible : ')+(e&&e.message||e))})}
const SCN={jour:_T_('Partie du jour'),wheel:_T_('Roue'),tm:'TwikapMaster',shop:_T_('Boutique'),carnage:_T_('Carnage'),tong:_T_('Tongkitong'),social:_T_('Social'),settings:_T_('Paramètres')};
window.__twkV=WEB_VERSION;
addEventListener('resize',()=>{if(cur&&G[cur]&&G[cur].app)fondPage(cur,$('appv'))});
function trkScreen(id){window.__twkEcran=id;try{window.TWKStats.screen(SCN[id]||(G[id]&&G[id].title)||id,id)}catch(_){}}
// « sansCompte » : vrai seulement si on en est sûr ; une connexion lente, coupée ou en panne ne bloque jamais un joueur qui a un compte
setInterval(()=>{if(document.hidden||!(window.__c3dBack||window.__tkBack||(cur&&cur!=='social'&&cur!=='settings'))||!G.social.sansCompte())return;
 if(essai<ESSAI){essai++;try{localStorage.setItem('twk_essai',essai)}catch(_){}}
 if(essai>=ESSAI){for(const g of[window.__c3d,window.__tk])if(g)try{g.close()}catch(_){}openApp('social');G.social.reset()}},1000);
function openApp(id){if(id!=='social'&&id!=='settings'&&essai>=ESSAI&&G.social.sansCompte()){notify(_T_('Créer un compte'),_T_('Crée ton compte gratuit pour jouer, ça prend 10 secondes.'));id='social'}
 if(id==='social'&&cur!=='social'&&window.__wheelAuto)window.__wheelAuto();if(id!=='wheel'&&id!=='kofi')trkScreen(id);if(id==='wheel'){if(window.__wheelOpen)window.__wheelOpen();return}if(id==='jour'){if(window.__jourOuvre)window.__jourOuvre();return}if(id==='tm'){if(window.__tmOpen)window.__tmOpen();return}if(window.__ouvre)window.__ouvre(id);if(id==='carnage'){openC3d();return}if(id==='tong'){openTong();return}if(G[id]&&id!=='social'&&id!=='settings'&&window.__presAct)window.__presAct(G[id].title||'');if(id==='kofi'){if(STORE)return;snd(520,.06,'triangle',.04,200);openUrl(KOFI);return}if(cur&&G[cur].leave)G[cur].leave();if(cur&&window.__quitte)window.__quitte(cur);cur=id;const g=G[id];snd(520,.06,'triangle',.04,200);if(id==='settings')g.reset(); // état à jour (version native, bandeau pub…)
 document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+id));
 const bars=g.bar.map(([k,l,h])=>'<button data-k="'+k+'"'+(h?' data-hold class="ped"':/^\W{1,3}$/u.test(l)?' class="ico"':'')+'>'+l+'</button>').join('');
 $('astage').style.touchAction=g.dom?'auto':'none';$('astage').style.userSelect=g.dom?'text':'none';
 document.body.classList.toggle('vapp',!!g.app); // la console, entièrement cachée derrière, n'est plus dessinée
 if(g.app){$('appv').hidden=false;$('appv').dataset.app=id;$('atitle').textContent=g.title;msgHome=$('astage');msgHome.appendChild(msgEl);$('xb2').innerHTML=bars;$('xb').innerHTML='';document.body.style.overflow='hidden';fondPage(id,$('appv'))}
 else{$('appv').hidden=true;$('app').classList.remove('homeM');msgHome=scr;scr.appendChild(msgEl);$('xb').innerHTML=bars;$('xb2').innerHTML='';$('ctitle').textContent=g.title;document.body.style.overflow=''}
 $('app').classList.toggle('nopad',g.ctrl!=='pad');$('al').textContent=g.labels[0];$('bl').textContent=g.labels[1];
 paint();hud();helpOnce(id,g.title,g.help)}
function goHome(){if(window.__presAct)window.__presAct('');if(cur)trkScreen('accueil');if(cur&&G[cur].leave)G[cur].leave();if(cur&&window.__quitte)window.__quitte(cur);cur=null;fondPage('',$('appv'));$('appv').hidden=true;document.body.classList.remove('vapp');document.body.style.overflow='';
 document.querySelectorAll('.view').forEach(v=>v.classList.remove('on'));msgHome=scr;scr.appendChild(msgEl);paint();
 $('app').classList.add('homeM');$('app').classList.remove('nopad');$('ctitle').textContent=_T_('Jeux');$('back1').textContent=_T_('◀ Social');$('xb').innerHTML='';$('al').textContent=_T_('jouer');$('bl').textContent=_T_('social');
 markSel();snd(330,.06,'triangle',.04);if(started)helpOnce('home',_T_('Choisis un jeu'),HOME_HELP)}
let started=false;setTimeout(()=>{started=true},5000);
// Bouton 🎡 en haut de l'écran (à gauche du pseudo dans les applis, à droite de TWIKAP à l'accueil) : Roue et Boutique depuis partout sauf en partie
{const mk=cls=>{const b=document.createElement('button');b.className='awh pf '+cls;b.setAttribute('aria-label',_T_('Profil'));b.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><circle cx=\"12\" cy=\"8\" r=\"4.5\"/><path d=\"M3 21c0-5 4-7 9-7s9 2 9 7z\"/></svg>';return b};
 const mkV=cls=>{const b=document.createElement('button');b.className='awh vt '+cls;b.setAttribute('aria-label',_T_('Vote des mises à jour'));b.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M2 10h4v11H2zM8 21h9.4a2 2 0 002-1.6l1.4-7A2 2 0 0018.8 10H14l.8-4.2A2 2 0 0012.9 3.5L8 10z"/></svg><span>'+_T_('Vote')+'</span><i style="display:none"></i>';return b};
 const mkT=cls=>{const b=document.createElement('button');b.className='awh tp pill '+cls;b.setAttribute('aria-label',_T_('TWIKAP+ : défis, concours, échanges'));b.innerHTML=uiImg('gift','awhi')+'<b>TWIKAP+</b><i></i>';return b};
 const tA=mkT('inapp'),tH=mkT('inhome'),vA=mkV('inapp'),vH=mkV('inhome');
 const bA=mk('inapp'),bH=mk('inhome'),gH=document.createElement('button'),menu=document.createElement('div');gH.className='awh gear';gH.setAttribute('aria-label',_T_('Paramètres'));gH.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>';gH.addEventListener('click',e=>{e.stopPropagation();snd(500,.04,'triangle',.03);openApp('settings')});menu.className='awm';menu.hidden=true;
 menu.innerHTML=_T_('<button data-f="w">🎡 Roue <b></b></button><button data-f="s">🛍️ Boutique</button>');document.body.appendChild(menu);
 const asc=$('asc');if(asc){asc.parentNode.insertBefore(tA,asc);asc.after(bA);bA.after(vA)}
 const putHome=()=>{const st=document.querySelector('#launcher .status');if(st&&!st.contains(bH)){const t=st.lastElementChild;const w=document.createElement('span');w.className='sttw';t.replaceWith(w);w.append(t,vH,bH,tH,gH)}};putHome();
 const close=()=>{menu.hidden=true};
 const openMenu=b=>{if(!menu.hidden){close();return}const r=b.getBoundingClientRect();menu.style.top=Math.round(r.bottom+8)+'px';menu.style.right=Math.max(8,Math.round(innerWidth-r.right-8))+'px';menu.hidden=false;snd(660,.04,'triangle',.03)};
 [bA,bH].forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();close();if(cur!=='social')openApp('social');setTimeout(()=>{if(window.__profOpen)window.__profOpen()},cur==='social'?0:250)}));
 [vA,vH].forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();close();if(window.__voteOpen)window.__voteOpen()}));
 [tA,tH].forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();close();if(window.__bubClose)window.__bubClose();if(cur!=='social'){openApp('social');setTimeout(()=>{if(window.__bubOpen)window.__bubOpen()},350)}else if(window.__bubOpen)window.__bubOpen()}));
 menu.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;close();if(b.dataset.f==='w'){if(window.__wheelOpen)window.__wheelOpen()}else if(window.__shopOpen)window.__shopOpen()});
 document.addEventListener('click',e=>{if(!menu.contains(e.target))close()},true);addEventListener('scroll',close,true);
 const upd=()=>{putHome();const g=cur&&G[cur],inGame=(g&&!g.app)||window.__c3dBack||window.__tkBack,lg=G.social&&G.social.online&&G.social.online();
  const a=!lg||!!inGame,h=!lg||!!cur;for(const [b,v] of [[bA,a],[tA,a],[vA,a],[bH,h],[tH,h],[vH,h],[gH,!!cur]])if(b.hidden!==v)b.hidden=v; // on n'écrit que ce qui change : sinon tout l'écran est redessiné toutes les 0,7 s
  {const n=String(window.__bubN?window.__bubN():'');for(const b of [tA,tH]){const i=b.querySelector('i');if(i.textContent!==n)i.textContent=n;const d=n?'grid':'none';if(i.style.display!==d)i.style.display=d}}if(window.__bubVis)window.__bubVis(!lg||!!inGame);if(inGame||!lg)close();
  const wb=$('wbadge'),n=wb&&wb.style.display!=='none'&&wb.textContent!=='0'?wb.textContent:'';if(menu.querySelector('b').textContent!==n)menu.querySelector('b').textContent=n};
 setInterval(upd,700);setTimeout(upd,1500)}

/* ---------- notifications, aide, écran net (HiDPI), chargement, premier lancement ---------- */
const HOME_HELP=_T_('Choisis une appli avec la croix, puis appuie sur A pour l’ouvrir. Les jeux « Arcade » se jouent dans la console, les autres s’ouvrent comme une appli.');
let notifEl=null,notifT=null;
// Android 14+ : l'appel plein écran (écran verrouillé) demande un réglage ; on le propose une seule fois
async function askFullScreen(){if(!TN||localStorage.getItem('twk_fsask'))return;try{const r=await TN.canFullScreen();if(r&&r.value){localStorage.setItem('twk_fsask','1');return}localStorage.setItem('twk_fsask','1');notify(_T_('Appels plein écran'),_T_('Pour que l’appel sonne écran verrouillé : Réglages › Notifications › Appels plein écran.'),9000)}catch(_){}}
function notify(title,text,ms){if(notifEl){notifEl.remove();clearTimeout(notifT)}
 const n=document.createElement('div');n.className='notif';n.setAttribute('role','status');
 n.innerHTML='<img src="icon.png" alt=""><div><b></b><span></span></div>';n.querySelector('b').textContent=_TR_(title);n.querySelector('span').textContent=_TR_(text);
 const close=()=>{if(!n.isConnected)return;n.classList.add('out');setTimeout(()=>n.remove(),300)};
 // glisser à gauche, à droite ou vers le haut pour la faire disparaître
 let sx=0,sy=0,dx=0,dy=0,drag=false,moved=false;
 n.addEventListener('pointerdown',e=>{drag=true;moved=false;sx=e.clientX;sy=e.clientY;dx=dy=0;n.style.transition='none';try{n.setPointerCapture(e.pointerId)}catch(_){}});
 n.addEventListener('pointermove',e=>{if(!drag)return;dx=e.clientX-sx;dy=Math.min(0,e.clientY-sy);if(Math.abs(dx)>6||dy<-6)moved=true;n.style.transform='translate('+dx+'px,'+dy+'px)';n.style.opacity=String(Math.max(.2,1-Math.max(Math.abs(dx)/260,-dy/120)))});
 const up=()=>{if(!drag)return;drag=false;n.style.transition='transform .22s ease-out,opacity .22s';
  if(Math.abs(dx)>70||dy<-35){const tx=Math.abs(dx)>70?Math.sign(dx)*innerWidth:dx,ty=Math.abs(dx)>70?dy:-160;n.style.transform='translate('+tx+'px,'+ty+'px)';n.style.opacity='0';setTimeout(()=>n.remove(),230)}
  else{n.style.transform='';n.style.opacity='';if(!moved)close()}};
 n.addEventListener('pointerup',up);n.addEventListener('pointercancel',up);
 document.body.appendChild(n);notifEl=n;notifT=setTimeout(close,ms||Math.min(9000,3500+text.length*35))}
function helpOnce(id,title,text){if(!text)return;let c=0;try{c=+localStorage.getItem('arc_help_'+id)||0}catch(e){}if(c>=1)return;try{localStorage.setItem('arc_help_'+id,1)}catch(e){}setTimeout(()=>notify(title,text,1000),300)}
$('q1').addEventListener('click',()=>{const g=cur&&G[cur];notify(g?g.title:_T_('Accueil'),g?g.help:HOME_HELP)});
$('q2').addEventListener('click',()=>{const g=cur&&G[cur];if(g&&g.help)notify(g.title,g.help);else if(g)notify(g.title,_T_('Classements, amis et discussions : tout se passe ici.'))});
function hiDPI(c){const W=+c.getAttribute('width'),H=+c.getAttribute('height');c._lw=W;c._lh=H;
 const fit=()=>{const r=c.getBoundingClientRect();if(!r.width)return;const k=Math.min(4,Math.max(1,Math.ceil((window.devicePixelRatio||1)*r.width/W*4)/4));if(c._k===k)return;c._k=k;c.width=Math.round(W*k);c.height=Math.round(H*k);c.getContext('2d').setTransform(k,0,0,k,0,0)};
 fit();try{new ResizeObserver(fit).observe(c)}catch(e){window.addEventListener('resize',fit)}}
{const ctx={G,$,st,snd,chord,buzz,shake,FX,show,hide,btn,hud,rng,levelMap};bblast(ctx);lizard(ctx);plat(ctx);p4(ctx)}
document.querySelectorAll('canvas:not([data-own])').forEach(hiDPI);
for(const id in G){cur=id;G[id].reset()}cur=null;
G.snake.title=_T_('Snake');G.g2048.title='2048';G.blocs.title=_T_('Blocs');
goHome();
// écran de lancement : il s'ouvre dès que tout est prêt (0,9 s au moins). On attend la réponse du contrôle de mise à jour (Android) et du compte, 3 s au plus ;
// pendant une mise à jour, il reste affiché.
let updBusy=false,updVu=!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
function endSplash(){const t=performance.now();if((updBusy&&t<20000)||(t<3000&&(t<(document.documentElement.classList.contains('fe')?2000:900)||!updVu||(t<2200&&G.social.state()==='load')))){setTimeout(endSplash,100);return}const s=$('splash');if(!s)return;s.classList.add('hide');setTimeout(()=>s.remove(),700);startOnboarding()}setTimeout(endSplash,100);
let bip=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e});
function iosGuide(){const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const standalone=window.navigator.standalone||matchMedia('(display-mode: standalone)').matches;
 if(standalone||(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()))return false;
 if(!ios){if(!/Android/.test(ua))return false;try{if(sessionStorage.getItem('arc_and'))return false;sessionStorage.setItem('arc_and','1')}catch(e){}
  const d=document.createElement('div');d.id='ios';d.className='top';d.innerHTML=_T_('<button class="x" aria-label="Fermer">×</button><h3>Installe l’appli Android</h3>Pour jouer en plein écran avec les mises à jour automatiques :<p style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0"><a href="../" style="background:#ffd60a;color:#111;font-weight:800;border-radius:14px;padding:10px 14px;text-decoration:none">Télécharger l’appli</a><button id="ios-pwa" style="border:0;border-radius:14px;padding:10px 14px;font:700 14px Rubik,sans-serif;background:#eee;cursor:pointer">Ajouter la version web</button></p>');
  d.querySelector('.x').onclick=()=>d.remove();d.querySelector('#ios-pwa').onclick=async()=>{if(bip){bip.prompt();bip=null;d.remove()}else notify(_T_('Version web'),_T_('Dans Chrome : menu ⋮ puis « Ajouter à l’écran d’accueil ».'))};document.body.appendChild(d);return true}
 const other=/CriOS|FxiOS|EdgiOS/.test(ua);
 try{if(sessionStorage.getItem('arc_ios'))return false;sessionStorage.setItem('arc_ios','1')}catch(e){}
 const share='<svg width="18" height="22" viewBox="0 0 18 22" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14V2M4.5 6.5 9 2l4.5 4.5M5 9H3v11h12V9h-2"/></svg>';
 const d=document.createElement('div');d.id='ios';d.innerHTML=_T_('<button class="x" aria-label="Fermer">×</button><h3>Installe TWIKAP Arcade</h3>Pour l’avoir comme une vraie appli sur ton iPhone :<ol><li>Appuie sur ')+share+_T_(' <b>Partager</b>, ')+(other?_T_('en haut à droite dans la barre d’adresse (ou menu ··· puis Partager)'):_T_('en bas de Safari'))+_T_('</li><li>Choisis <b>« Sur l’écran d’accueil »</b></li><li>Appuie sur <b>Ajouter</b></li></ol>');
 if(other)d.className='top';d.querySelector('.x').onclick=()=>d.remove();document.body.appendChild(d);return true}
function newsOnce(force){let s0='';try{s0=localStorage.getItem('arc_news')||''}catch(e){}if(s0===NEWS.id&&!force)return;if(document.querySelector('.news'))return;try{localStorage.setItem('arc_news',NEWS.id)}catch(e){}
 const d=document.createElement('div');d.className='news';d.innerHTML='<div class="newsc"><h3>'+_T_(NEWS.title)+'</h3>'+NEWS.items.map(([i,t])=>'<p><i>'+i+'</i><span>'+_T_(t)+'</span></p>').join('')+_T_('<button>C’est parti !</button></div>');
 const close=()=>{d.classList.add('out');setTimeout(()=>{d.remove();window.__daily&&window.__daily()},260)};d.querySelector('button').onclick=close;d.onclick=e=>{if(e.target===d)close()};document.body.appendChild(d)}
function startOnboarding(){iosGuide();let st0='';try{st0=localStorage.getItem('arc_onb')||''}catch(e){}
 // écran d'ouverture « Jeux » (option payante) : on reste sur l'accueil des jeux
 if(!cur||cur==='social'){if(!(st0&&!cur&&window.__startTab&&window.__startTab()==='play'))openApp('social')}
 if(st0&&st0!=='skip'){setTimeout(newsOnce,600);setTimeout(()=>window.__daily&&window.__daily(),1400);return}
 try{localStorage.setItem('arc_news',NEWS.id)}catch(e){}
 let tries=0;const wait=()=>{const s=G.social.state();if(s==='load'&&tries++<40){setTimeout(wait,200);return}
  if(s==='auth'||s==='setup'){G.social.onb=true;G.social.reset(true)}
  else if(s==='ok'){try{localStorage.setItem('arc_onb','done')}catch(e){}}};wait()}

/* ---------- appli Android : retour, mises à jour ---------- */
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=_TR_(t);document.body.appendChild(d);setTimeout(()=>d.remove(),5000)}
function updateBanner(force,nm,go){let b=$('upd');if(!b){b=document.createElement('div');b.id='upd';document.body.appendChild(b)}
 b.className=force?'upd force':'upd';
 b.innerHTML='<div><b>'+(force?_T_('Mise à jour obligatoire'):_T_('Nouvelle version de l’appli'))+_T_('</b><span>Version ')+String(nm||'').replace(/[<>&"]/g,'')+_T_(' disponible')+(force?_T_(' : installe-la pour continuer à jouer.'):'.')+_T_('</span></div><button id="upd-go">Mettre à jour</button>')+(force?'':_T_('<button id="upd-x" aria-label="Fermer">×</button>'));
 $('upd-go').onclick=go;const x=$('upd-x');if(x)x.onclick=()=>b.remove()}
// Fond de page = couleur de l'écran ouvert (Social, Réglages…) : si iOS laisse une bande sous l'appli, elle est de la même couleur que l'écran, plus l'orange de la console
(function(){const a=$('appv'),R=document.documentElement,B=document.body;if(!a)return;let q=0,rt=0;
 const col=el=>{const cs=getComputedStyle(el),im=cs.backgroundImage;return im&&im!=='none'?((im.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/gi)||[]).pop()||''):cs.backgroundColor};
 const sync=()=>{q=0;let c='';if(!a.hidden){c=col(a);
  // iPhone, page raccourcie par iOS : la bande sous l'appli prend la couleur de la barre du bas de Social (la barre a l'air d'aller jusqu'en bas)
  if((R.classList.contains('vpshort')||R.classList.contains('iosa'))&&a.dataset.app==='social'){const s=a.querySelector('.soc:not(.chat) .stabs');if(s&&s.offsetParent){rt=0;const b=col(s);if(b&&!/^(transparent|rgba\(0, 0, 0, 0\))$/.test(b))c=b}else if(rt<8){rt++;setTimeout(later,600)}}}
  R.style.backgroundColor=c;B.style.backgroundColor=c};
 const later=()=>{if(!q)q=requestAnimationFrame(sync)};window.__bgSync=later;
 new MutationObserver(later).observe(a,{attributes:true,attributeFilter:['hidden','data-app','class']});new MutationObserver(later).observe(R,{attributes:true,attributeFilter:['class']});later()})();
// iPhone, appli ajoutée à l'écran d'accueil : après le premier clavier, iOS peut garder la page ~60 px trop courte jusqu'au prochain lancement
// (barre du bas remontée, bande vide dessous). Quand la page est plus courte que l'écran : la marge du bas (zone de la barre d'accueil, hors page)
// est retirée, puis on oblige iOS à remesurer la page (écran caché puis réaffiché d'un coup, défilement gardé). Ne fait rien ailleurs.
(function(){if(!navigator.standalone||!/iPhone|iPod/.test(navigator.userAgent))return;const R=document.documentElement;let tries=0,w0=innerWidth,tm=0,kb=0,fx=0,fl='',mx=innerHeight;
 // iOS (appli plein écran) peut caler « top:0;bottom:0 » ~60 px au-dessus du bas de l'écran (bug WebKit connu) : l'appli prend la hauteur réelle de l'écran (portrait)
 R.classList.add('iosa');const fh=()=>{if(innerWidth<innerHeight)R.style.setProperty('--fullh',Math.max(screen.width,screen.height)+'px');else R.style.removeProperty('--fullh')};fh();
 const short=()=>{const f=innerWidth<innerHeight?Math.max(screen.width,screen.height):0;return f>0&&innerHeight<f-20};
 const mark=()=>{if(innerWidth!==w0){w0=innerWidth;tries=0}if(innerWidth<innerHeight&&innerHeight>mx)mx=innerHeight;const s=short();R.classList.toggle('vpshort',s);
  // page trop courte : l'appli est quand même étirée sur toute la hauteur de l'écran (plus de bande vide sous la barre du bas)
  fh();R.classList.toggle('vpfull',s);if(!s)tries=0;return s};
 const fix=()=>{if(!mark()||tries>=2)return;const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;tries++;fx++;const h0=innerHeight;
  // pendant la remesure, l'écran doit faire pile la hauteur de la page (sinon iOS ne la refait pas) : l'étirement est retiré le temps du basculement
  R.classList.remove('vpfull','iosa');
  const els=[$('app'),$('appv')].filter(e=>e&&!e.hidden),keep=[],wy=scrollY;
  for(const e of els){keep.push([e,e.scrollTop]);e.querySelectorAll('.spane *,#s-msgs').forEach(n=>{if(n.scrollTop)keep.push([n,n.scrollTop])})}
  for(const e of els)e.style.display='none';void R.offsetHeight;for(const e of els)e.style.display='';
  // et on demande à iOS de recalculer la taille de la page (remise en haut + réglage d'affichage relu)
  try{scrollTo(0,0);const mv=document.querySelector('meta[name=viewport]');if(mv){const c0=mv.content;mv.content=c0+',height=device-height';setTimeout(()=>{mv.content=c0},60)}}catch(_){}
  for(const [n,t] of keep)n.scrollTop=t;if(wy)scrollTo(0,wy);
  // vérifié 350 ms plus tard ; toujours courte (clavier pas fini de se fermer) : 2e essai
  setTimeout(()=>{R.classList.add('iosa');fl=h0+'>'+innerHeight;if(mark()&&tries<2)later(300)},350)};
 const later=d=>{clearTimeout(tm);tm=setTimeout(fix,d)};
 // mesures pour le diagnostic (Paramètres, Fondateur et Co-fondateurs) : hauteur de la page / de l'écran, zones de sécurité, clavier ouvert, essais de remesure
 document.addEventListener('focusin',e=>{const t=e.target;if(t&&/^(INPUT|TEXTAREA)$/.test(t.tagName))kb++},true);
 window.__vpInfo=()=>{const p=document.createElement('i');p.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)';document.body.appendChild(p);
  const cs=getComputedStyle(p),z=v=>Math.round(parseFloat(v)||0),st=z(cs.paddingTop),sb=z(cs.paddingBottom);p.remove();const v=window.visualViewport;
  const hp=css=>{const e=document.createElement('i');e.style.cssText='visibility:hidden;width:0;left:0;'+css;document.body.appendChild(e);const h=Math.round(e.getBoundingClientRect().height);e.remove();return h},fi=hp('position:fixed;top:0;bottom:0'),vh=hp('position:absolute;top:0;height:100vh');
  const ap=$('appv'),ab=ap&&!ap.hidden?Math.round(ap.getBoundingClientRect().bottom):'-';
  return 'page '+innerHeight+'/'+screen.height+' max '+mx+' · fixed '+fi+' · vh '+vh+' · app '+ab+' · vv '+(v?Math.round(v.height)+'+'+Math.round(v.offsetTop):'-')+' · safe '+st+'/'+sb+' · kb '+kb+' · fix '+fx+(fl?' ('+fl+')':'')+' · '+(R.classList.contains('vpshort')?'short':'ok')+(R.classList.contains('vpfull')?'+full':'')};
 const vpShow=()=>{const a=$('appv'),v=document.querySelector('#v-settings [data-set=ver]');if(!a||a.hidden||a.dataset.app!=='settings'||!v||!(window.__equipe&&window.__equipe()))return;let e=v.nextElementSibling;if(!e||!e.classList.contains('vpi')){e=document.createElement('p');e.className='mut tiny center vpi';v.after(e)}e.textContent='📐 '+window.__vpInfo()};
 if($('appv'))new MutationObserver(()=>setTimeout(vpShow,60)).observe($('appv'),{attributes:true,attributeFilter:['data-app','hidden']});
 addEventListener('resize',mark);document.addEventListener('focusout',e=>{const t=e.target;if(t&&/^(INPUT|TEXTAREA)$/.test(t.tagName))later(160)},true);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)later(500)});later(1500)})();
if(!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())&&'serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
initNative({webVersion:WEB_VERSION,checked(){updVu=true},toast,updateBanner,notify:(t,x)=>{const z=()=>$('splash')?setTimeout(z,300):notify(t,x);z()},canReload:()=>!cur&&performance.now()<20000,updating(on){updBusy=!!on;const m=$('splash-msg');if(m&&on){m.textContent=_T_('Mise à jour en cours… l’appli va redémarrer toute seule.')}},progress(p){const b=$('upd-go');if(b){b.textContent=p>=100?_T_('Installation…'):_T_('Téléchargement ')+p+' %';b.classList.add('prog')}},back(){if(window.__tmBack&&window.__tmBack())return true;if(window.__c3dBack)return window.__c3dBack();if(window.__tkBack)return window.__tkBack();if(window.__ovBack&&window.__ovBack())return true;if(cur==='social')return false;if(cur==='settings'||!cur){openApp('social');return true}goHome();return true}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cur&&G[cur]&&G[cur].bg)try{G[cur].bg()}catch(_){}});
// bandeau « statistiques anonymes » : une seule fois, hors des jeux, quand aucune fenêtre n'est ouverte
setTimeout(function statAsk(){if(!window.TWKStats||window.TWKStats.choice()!==null)return;const sp=document.getElementById('splash');if((cur&&cur!=='social'&&cur!=='settings')||(cur==='social'&&G.social.state()!=='ok')||(sp&&!sp.classList.contains('hide'))||document.querySelector('.news,#upd')){setTimeout(statAsk,2000);return}window.TWKStats.banner()},3500);
let last=performance.now();
function loop(t){requestAnimationFrame(loop);const dt=Math.min(100,t-last);last=t;if(cur){const g=G[cur];g.tick(dt);g.draw(dt)}}
requestAnimationFrame(loop);
}
