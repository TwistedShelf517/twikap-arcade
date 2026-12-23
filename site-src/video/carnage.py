# Vidéo de Carnage : python3 carnage.py cherche <map> <arme> <graines> | essai <n° plan> <images,…> | film <dossier>
# Il faut le banc d'essai : npx vite -c scripts/ui-preview/banc.config.js --port 5472
# Le vrai jeu, piloté par son IA, avancé image par image ; seule la caméra est recomposée pour le format vertical.
import sys, os, base64, json
from playwright.sync_api import sync_playwright
PORT=os.environ.get('PORT','5472'); W,H=540,960; SUR=float(os.environ.get('SUR','1.5'))
ARGS=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
SAVE={"money":0,"cars":{},"weapons":{"mg":3,"rocket":3,"flame":3,"homing":3,"laser":3,"shotgun":3},"skill":.9,"best":{},"maps":{"ruines":1},"races":1,"wins":1,"music":False}
INIT='''window.requestAnimationFrame=()=>0;window.__c3dAuto=true;
window.__graine=n=>{let s=n>>>0;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};__graine(1);'''
JS='''()=>{const C=window.__c3d;
 // prépare une course : graine, voiture, arme ; les adversaires sont fragiles pour qu'il se passe quelque chose
 let chaud=-1;window.__course=async(map,arme,graine)=>{if(chaud!==map){await C.go(map);chaud=map} /* premier chargement : ordre des tirages variable, on repart de zéro ensuite */__graine(graine);await C.go(map);__graine(graine);const R=C.race(),m=R.me();m.weapons.length=2;m.wi=m.weapons.findIndex(w=>w.id===arme);if(m.wi<0)m.wi=0;
  for(const c of R.cars){if(c!==m){c.hp=c.stats.hp*.45;if(c.tag)c.tag.visible=false}}window.__R=R;window.__m=m;window.__wi=m.wi;window.__k=null;window.__img=0;return m.weapons.map(w=>w.id)};
 // horde : les zombies de la carte se rassemblent devant la voiture, et l'IA tire aussi sur eux
 window.__horde=N=>{const m=__m,T=C.world.T;let v=0;[...__R.cars].filter(c=>c!==m).sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z)).forEach(c=>{const d=(c.x-m.x)*Math.sin(m.h)+(c.z-m.z)*Math.cos(m.h);if(d<14){c.gone=true;c.g.visible=false;c.dead=1e9}}); /* rien ne cache la voiture */Object.defineProperty(m.input,'fire',{configurable:true,get:()=>v||(__R.zz.some(z=>{if(z.dead>0)return false;const dx=z.x-m.x,dz=z.z-m.z,a=dx*Math.sin(m.h)+dz*Math.cos(m.h),b=Math.abs(dx*Math.cos(m.h)-dz*Math.sin(m.h));return a>2&&a<(m.weapons[m.wi].id==='flame'?14:26)&&b<1.7})?1:0),set:x=>{v=x}});
  __R.zz.forEach((z,k)=>{z.dead=0;z.g.visible=true;z.i=(m.ti+N+Math.floor(k*2.6))%T.n;z.off=((k*7)%11-5)/5*(T.W/2-2.2);z.dir=k%2?1:-1})};
 window.__pas=()=>{for(let i=0;i<2;i++){__m.hp=__m.stats.hp;__m.wi=__wi;__m.skill=.7;__R.step(1/60)}__img++;const c=__m;
  // caméra arrière : suit la voiture en douceur, cadrée pour la verticale
  const K=__k||(__k={h:c.h,x:c.x,z:c.z,v:0});let d=c.h-K.h;while(d>Math.PI)d-=6.283185;while(d<-Math.PI)d+=6.283185;K.h+=d*.13;K.v+=(Math.abs(c.vF)-K.v)*.05};
 window.__cadre=(P={})=>{const c=__m,K=__k,cam=C.cam,s=Math.sin(K.h+(P.a||0)),z=Math.cos(K.h+(P.a||0)),D=(P.d||8.2)+K.v*.035,y=P.y||3.7;cam.fov=(P.f||66)+K.v*.18;cam.aspect=W/H;cam.updateProjectionMatrix();cam.position.set(c.x-s*D,y,c.z-z*D);cam.lookAt(c.x+s*7,P.v||1.5,c.z+z*7)};
 window.__rendu=q=>{const r=C.R3;if(!C.__ok||C.__comp!==C.composer){C.__ok=1;C.__comp=C.composer;r.setPixelRatio(SUR);r.setSize(W,H,false);if(C.composer){C.composer.setPixelRatio(SUR);C.composer.setSize(W,H)}}
  for(const p of C.composer.passes)if(p.uniforms&&p.uniforms.hit){p.uniforms.hit.value=0;p.uniforms.t.value=(__img*.13)%50;p.uniforms.sp.value=Math.max(0,Math.min(1,(Math.abs(__m.vF)/__m.stats.top-.75)*1.2+(__m.boosting?.35:0)))}
  C.composer.render();return q?r.domElement.toDataURL('image/jpeg',q):0}}'''.replace('W/H',f'{W}/{H}').replace('setSize(W,H','setSize(%d,%d'%(W,H)).replace('SUR',str(SUR))
def page(p,car):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS); pg=b.new_page(viewport={'width':960,'height':540}); pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    pg.add_init_script(INIT+"localStorage.setItem('arc_c3d',%s);localStorage.setItem('twk_lang','fr');"%json.dumps(json.dumps(car)))
    pg.goto(f'http://localhost:{PORT}/banc.html?jeu=carnage'); pg.wait_for_function('!!(window.__c3d&&window.__c3d.go)',timeout=90000,polling=200); pg.evaluate(JS); return b,pg
def save(car,arme): return {**SAVE,"car":car,"cars":{car:{"engine":1,"turbo":3,"brakes":5,"armor":3}},"wpn":['mg' if arme!='mg' else 'rocket',arme]}
# plans retenus : map, voiture, arme, graine, première image, nombre d'images, cadrage
PLANS=[]
f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'carnage-plans.json')
if os.path.exists(f): PLANS=json.load(open(f))
def cherche(m,car,arme,graines,duree=45,L=105,deb=260,zom=1):
    with sync_playwright() as p:
        b,pg=page(p,save(car,arme))
        for g in graines:
            pg.evaluate('a=>__course(...a)',[m,arme,g])
            r=pg.evaluate('''N=>{const ev=[],m=__m;let mort=new Set(),z=0,pl=m.place,o=[];for(let i=0;i<N;i++){__pas();let pts=0,s=Math.sin(__k.h),q=Math.cos(__k.h);const devant=(x,zz,d)=>{const a=(x-m.x)*s+(zz-m.z)*q,b=Math.abs((x-m.x)*q-(zz-m.z)*s);return a>1&&a<d&&b<a*.36+1};
              for(const c of __R.cars)if(c!==m){if(c.dead>0&&!mort.has(c)){mort.add(c);if(devant(c.x,c.z,45))pts+=c.lastHit===m?60:35}if(c.dead<=0)mort.delete(c);if(c.dead<=0&&devant(c.x,c.z,30))pts+=1}
              let n=0,vus=0;for(const k of __R.zz){if(k.dead>0)n++;else if(devant(k.x,k.z,30))vus++}if(n>z)pts+=14*(n-z)*ZOM;z=n;pts+=Math.min(5,vus)*.35*ZOM;if(m.place<pl)pts+=12;pl=m.place;if(m.input.fire)pts+=.6;if(m.boosting)pts+=.5;if(Math.abs(m.vF)<12)pts-=2;if(m.dead>0||m.inv>0)pts-=9;if(i<DEB)pts-=9;o.push(pts)}return o}'''.replace('DEB',str(deb)).replace('ZOM',str(zom)),duree*30)
            S=[(sum(r[i:i+L])+sum(r[i+10:i+L-20]),i) for i in range(0,len(r)-L)]; S.sort(reverse=True); out=[]
            for s,i in S:
                if all(abs(i-j)>60 for _,j in out): out.append((round(s),i))
                if len(out)==2: break
            print(m,car,arme,g,out,flush=True)
        b.close()
def rejoue(pg,P):
    pg.evaluate('a=>__course(...a)',[P['map'],P['arme'],P['graine']]); pg.evaluate('n=>{const h=%d;for(let i=0;i<n;i++){if(h&&i===n-4)__horde(h);__pas()}for(let i=0;i<2;i++){__cadre();__rendu(0)}}'%P.get('horde',0),P['de'])
if __name__=='__main__':
    c=sys.argv[1]
    if c=='cherche': cherche(int(sys.argv[2]),sys.argv[3],sys.argv[4],[int(x) for x in sys.argv[5].split(',')],zom=float(os.environ.get('ZOM','1')))
    else:
        d=sys.argv[-1]; os.makedirs(d,exist_ok=True); k0=0
        with sync_playwright() as p:
            for n,P in enumerate(PLANS):
                if c=='essai' and sys.argv[2]!='*' and str(n) not in sys.argv[2].split(','): continue
                b,pg=page(p,save(P['voiture'],P['arme'])); rejoue(pg,P); pas=int(sys.argv[3]) if c=='essai' else 1
                for i in range(P['n']):
                    pg.evaluate('()=>__pas()')
                    if i%pas: continue
                    j=pg.evaluate('P=>{__cadre(P);return __rendu(.95)}',P.get('cadre',{})); open(f'{d}/{n}_{i:03d}.jpg' if c=='essai' else f'{d}/{k0+i:04d}.jpg','wb').write(base64.b64decode(j.split(',')[1]))
                k0+=P['n']; b.close(); print('plan',n,flush=True)
