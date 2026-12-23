# Contrat de la démo Tongkitong (serveur sur 5471, voir vite.config.js) : image fixe avant go, tactile, score, perdu relance, pause, son, stop
import sys; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from outils import *
ESP="""window.__sto=0;for(const k of ['getItem','setItem','removeItem'])Storage.prototype[k]=()=>{window.__sto++;return null};window.__acs=[];const A=window.AudioContext;window.AudioContext=class extends A{constructor(){super();__acs.push(this)}};
window.__ec={};for(const t of [window,document]){const a=t.addEventListener.bind(t),r=t.removeEventListener.bind(t);t.addEventListener=(n,f,o)=>{__ec[n]=(__ec[n]||0)+1;a(n,f,o)};t.removeEventListener=(n,f,o)=>{__ec[n]=(__ec[n]||0)-1;r(n,f,o)}}"""
def ok(n,v): print('OK ' if v else 'RATÉ',n); assert v,n
with sync_playwright() as p:
    pass
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':360,'height':580},is_mobile=True,has_touch=True).new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.add_init_script(HOR+';'+ESP); pg.goto('http://localhost:5471/essai/index.html'); E=pg.evaluate
    pg.wait_for_function("__msg.some(m=>m[0]=='pret')",polling=200,timeout=60000)
    x=E("[__tk.H.x,__tk.fige]"); E("__tic(120)"); ok('image fixe avant go',x[1] and E("__tk.H.x")==x[0])
    ok('rien de sonore avant go',E("__acs.length")==0)
    E("window.__gl=document.querySelector('canvas').getContext('webgl2');window.__cv=document.querySelector('canvas');__demo.go()")
    c=pg.context.new_cdp_session(pg); bt=lambda s:E("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width]}",s)
    def touche(s,n,fin=True):
        q=bt(s); c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':q[0],'y':q[1]}]}); E(f"__tic({n})"); c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    ok('aide affichée',E("!!document.querySelector('.tkaide')"))
    x=E("__tk.H.x"); touche('.tkdpad .r',90); ok('doigt : avance, ramasse basket et pièce',E("__tk.H.x")>x+5 and E("__tk.basket")); 
    ok('score envoyé',E("__msg.some(m=>m[0]=='score'&&m[1]>0)"))
    pg.wait_for_timeout(500); ok('aide partie',E("!document.querySelector('.tkaide')"))
    touche('.tkjump',5); ok('doigt : saute',E("__tk.H.mode")=='jump'); ok('bouton basket visible',bt('.tkkick')[2]>=56); E("__tic(60)")
    E("__demo.pause(true)"); x=E("[__tk.H.x,__tk.L.boss.x]"); t=E("__tk.barrels.map(b=>b.x)"); E("__tic(200)"); ok('pause fige',E("__tk.barrels.map(b=>b.x)")==t); E("__demo.pause(false);__tic(300)"); ok('reprise',E("__tk.barrels.map(b=>b.x)")!=t)
    v=E("__tk.lives"); E("__tk.meurs();__tic(54)"); ok('perdu : repart en moins de 0,9 s',E("__tk.mode")=='play' and E("__tk.lives")==v-1)
    E("__tk.lives=1;__tk.meurs();__tic(54)"); ok('plus de vie : partie neuve toute seule',E("__tk.mode")=='play' and E("__tk.lives")==5 and E("__tk.lvl")==1 and E("document.querySelector('.tkui').innerHTML")=='')
    E("__demo.son(true)"); pg.wait_for_timeout(300); ok('son : un contexte audio',E("__acs.length")==1); E("__demo.son(false)"); pg.wait_for_timeout(200); ok('son coupé : contexte fermé',E("__acs[0].state")=='closed')
    E("__demo.son(true)"); E("__demo.stop()"); pg.wait_for_timeout(300); n=E("window.__n"); E("__tic(30)")
    ok('stop : plus de boucle',E("window.__n")==n and E("__q.length")==0); ok('stop : WebGL rendu',E("__gl.isContextLost()")); ok('stop : sons fermés',E("__acs.every(a=>a.state=='closed')")); ok('stop : DOM vide',E("document.getElementById('hote').children.length")==0)
    print(E("__ec")); ok('stop : écouteurs retirés',E("['resize','keydown','keyup','visibilitychange'].every(k=>(__ec[k]||0)<=0)")); ok('vraie sauvegarde jamais touchée',E("window.__sto")==0)
    b.close()
