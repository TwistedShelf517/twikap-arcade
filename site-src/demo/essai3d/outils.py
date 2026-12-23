import sys; sys.path.insert(0,'/home/claude/work')
from shot import *
# horloge à la main : __tic(n) avance de n images de 1/60 s
HOR="""window.__q=[];window.__n=0;window.requestAnimationFrame=f=>{window.__q.push(f);return ++window.__n};window.cancelAnimationFrame=()=>{window.__q=[]};window.__T=1000;performance.now=()=>window.__T;window.__tic=(n=1)=>{for(let i=0;i<n;i++){const L=window.__q;window.__q=[];window.__T+=1000/60;for(const f of L)f(window.__T)}}"""
def ouvre(p,w,h,url='http://localhost:5471/essai/index.html',dpr=None,horloge=True):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr or 1,is_mobile=w<h,has_touch=True,locale='fr-FR'); pg=c.new_page()
    pg.on('pageerror',lambda e:print('ERR',str(e)[:400])); pg.on('console',lambda m:m.type=='error' and print('console',m.text[:300])); pg.reqs=[]; pg.on('request',lambda r:pg.reqs.append(r.url))
    if horloge: pg.add_init_script(HOR)
    pg.goto(url); pg.wait_for_function("window.__msg&&window.__msg.some(m=>m[0]=='pret'||m[0]=='erreur')",timeout=90000,polling=200)
    return b,pg
