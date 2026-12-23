# Vidéo de Bolide : python3 race.py cherche <zone> <graines> | essai|film <dossier> [pas] ; serveur : npx vite -c site-src/video/vite.config.js --port 5474
import sys,os,base64; from playwright.sync_api import sync_playwright
ARGS=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
INIT='''window.requestAnimationFrame=()=>0;window.__T=0;performance.now=()=>window.__T;window.__graine=n=>{let s=n>>>0;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};__graine(1);
// pilote : plein gaz au sol, puis il redresse la voiture en l'air pour retomber sur ses roues
window.__va=()=>{for(let i=0;i<2;i++){__T+=1000/60;const s=__b.s,cx=(s.w1.x+s.w2.x)/2,cible=Math.atan(__b.slope(cx+s.vx*22)),d=s.ang-cible;let a=true,f=false;if(!s.sol){a=d>.06;f=d<-.12}else if(d<-.75)a=false;__b.cmd(a,f);__b.pas()}}'''
PLANS=[[0,3,420,132],[2,2,300,132],[1,4,420,132]] # zone, graine, première image, nombre d'images
import json; f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'race-plans.json')
if os.path.exists(f): PLANS=json.load(open(f))
def ouvre(p):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS); pg=b.new_page(viewport={'width':540,'height':960}); pg.on('pageerror',lambda e:print('ERR',str(e)[:400])); pg.on('console',lambda m:m.type=='error' and print('console',m.text[:300])); pg.add_init_script(INIT); pg.goto('http://localhost:5474/tournage/race.html'); pg.wait_for_function('window.__b',timeout=60000,polling=200); return b,pg
with sync_playwright() as p:
    b,pg=ouvre(p); m=sys.argv[1]
    if m=='cherche':
        for g in map(int,sys.argv[3].split(',')):
            r=pg.evaluate('''([z,g])=>{__graine(g);__b.depart(z);const L=132,o=[];for(let i=0;i<1100;i++){__va();const s=__b.s,cx=(s.w1.x+s.w2.x)/2,h=__b.ground(cx)-(s.w1.y+s.w2.y)/2-13;o.push([s.state==='play',s.sol?0:1,Math.max(0,h),s.coins,s.vx])}
              const S=[];for(let i=60;i+L<o.length;i+=6){const w=o.slice(i,i+L);if(!o[Math.min(o.length-1,i+L+20)][0])break;S.push([Math.round(w.reduce((a,q)=>a+q[1]*.5+q[2]*.04+q[4]*.12,0)+(w[L-1][3]-w[0][3])*.6-w.filter(q=>q[4]<3).length),i,Math.round(Math.max(...w.map(q=>q[2])))])}return S.sort((a,b)=>b[0]-a[0]).slice(0,3)}''',[int(sys.argv[2]),g]); print(sys.argv[2],g,r)
    else:
        d=sys.argv[2]; pas=int(sys.argv[3]) if len(sys.argv)>3 else 1; os.makedirs(d,exist_ok=True); k=0
        for z,g,de,n in PLANS:
            pg.evaluate('async z=>{__graine(z);__b.depart(z);__va()}',z); pg.wait_for_function('__b.pret()',polling=200,timeout=60000); pg.wait_for_timeout(1500)
            pg.evaluate('''([z,g,n])=>{__graine(g);__b.depart(z);for(let i=0;i<n;i++)__va();__b.rendu(33)}''',[z,g,de]); pg.wait_for_timeout(1500)
            for i in range(n):
                pg.evaluate('()=>__va()')
                if i%pas==0:
                    j=pg.evaluate('''()=>{__b.rendu(33.3);const o=document.getElementById('o'),x=o.getContext('2d');x.drawImage(document.querySelector('.b3d'),0,0,540,960);x.drawImage(document.getElementById('c'),0,0,540,960);return o.toDataURL('image/jpeg',.96)}'''); open(f'{d}/{k:04d}.jpg','wb').write(base64.b64decode(j.split(',')[1]))
                k+=1
            print('plan',z,flush=True)
    b.close()
