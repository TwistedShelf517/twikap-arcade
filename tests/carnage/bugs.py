# bugs.py : rejoue chaque bug de Carnage (PORT=5401 : ancienne version, 5400 : branche)
import asyncio, json, os
from playwright.async_api import async_playwright
from car import ouvre
BASE='''window.B=async(m,arme)=>{const C=__c3d;C.save.wpn=[arme||'mg'];C.save.weapons={mg:1,oil:1,laser:1,flame:1,[arme||'mg']:1};await C.go(m);const R=C.race(),w=C.world,T=w.T,n=T.n,me=R.me();me.ai=false;for(const c of R.cars)c.ai=false;
 const st=(s,f,hz)=>{hz=hz||60;for(let k=0;k<s*hz;k++){f&&f(k);R.step(1/hz)}},put=(c,i,off=0,d=0)=>{i=((i%n)+n)%n;c.ti=i;c.x=T.px[i]+T.tz[i]*off+T.tx[i]*d;c.z=T.pz[i]-T.tx[i]*off+T.tz[i]*d;c.h=Math.atan2(T.tx[i],T.tz[i]);c.vx=c.vz=c.vF=c.vL=0;c.dead=0;c.inv=0},seul=k=>R.cars.filter(c=>c!==me).forEach((c,i)=>{if(i>=(k||0)){c.gone=true;c.dead=1e9;c.x=99999}});
 const zf=on=>R.zz.forEach((z,k)=>{z.dead=on?0:1e9});return {C,R,w,T,n,me,st,put,seul,zf}};0'''
T={
'1 tour perdu (repoussé derrière la ligne) [avant, après recul, repassé]':'''async()=>{const {R,T,n,me,st,put,seul,zf}=await B(0);seul();zf(0);st(3.4);put(me,n-3);me.lap=1;me.half=true;me.vx=T.tx[n-3]*20;me.vz=T.tz[n-3]*20;st(.8);const a=me.lap;me.vx=-T.tx[0]*25;me.vz=-T.tz[0]*25;st(1.1);const b=me.lap;me.vx=T.tx[0]*25;me.vz=T.tz[0]*25;st(1.4);return [a,b,me.lap]}''',
'1b détruit en passant la ligne : tour compté':'''async()=>{const {R,T,n,me,st,put,seul,zf}=await B(0);seul();zf(0);st(3.4);put(me,n-6);me.lap=1;me.half=true;me.vx=T.tx[n-6]*36;me.vz=T.tz[n-6]*36;me.hp=.05;me.burn=1;st(3);return [me.lap,me.ti,me.deaths]}''',
'2 huile : opacité 1re puis 2e flaque':'''async()=>{const {C,R,me,st,seul,zf}=await B(1,'oil');seul();zf(0);st(3.4);const s=()=>C.scene.children.filter(x=>x.isMesh&&x.geometry.type==='CircleGeometry'&&x.material.polygonOffsetFactor===-2);me.input.fire=1;st(.1);me.input.fire=0;const a=s()[0].material.opacity;st(15);me.input.fire=1;st(.1);me.input.fire=0;return [a,s()[0].material.opacity]}''',
'4 chocs [nez à cul posé à 4,6 → écart ; côte à côte posé à 3,1 → écart]':'''async()=>{const {R,T,me,st,put,seul,zf}=await B(0);seul(1);zf(0);st(3.4);const o=R.cars.find(c=>c!==me);o.stats=me.stats;const d=()=>+Math.hypot(o.x-me.x,o.z-me.z).toFixed(2);put(me,5);put(o,5,0,4.6);st(.5);const a=d();put(me,5,-1.5);put(o,5,1.6);st(.5);return [a,d()]}''',
'5 zombies [balle tue, argent à l’arrêt en 60 s, écrasé en roulant, hauteur sur le muret]':'''async()=>{const {R,T,n,w,me,st,put,seul,zf}=await B(3);seul();zf(0);st(3.4);const z=R.zz[0];const pose=(i,o)=>{z.dead=0;z.i=i;z.off=o;z.dir=1;z.sp=0.0001};put(me,20);pose(30,0);me.input.fire=1;st(1);me.input.fire=0;const tue=z.dead>0;z.sp=1;zf(1);const m0=me.money;put(me,w.zSpots[0]);st(60,()=>{me.vx=me.vz=0;me.hp=me.stats.hp});const arg=me.money-m0;zf(0);put(me,40);pose(46,0);st(.05);me.vx=T.tx[40]*20;me.vz=T.tz[40]*20;st(1);const ecr=z.dead>0;zf(0);pose(60,T.W/2+.9);st(.02);return [tue,arg,ecr,+z.g.position.y.toFixed(2)]}''',
'6 laser à travers un mur : dégâts':'''async()=>{const {R,T,n,me,st,put,seul,zf}=await B(4,'laser');seul(1);zf(0);st(3.4);const o=R.cars.find(c=>c!==me);o.stats=me.stats;let best=null;for(let i=0;i<n&&!best;i++)for(let j=i+30;j<n-30;j++){const d=Math.hypot(T.px[i]-T.px[j],T.pz[i]-T.pz[j]);if(d<70&&d>25){let hors=0;for(let k=1;k<12;k++)if(T.dist(T.px[i]+(T.px[j]-T.px[i])*k/12,T.pz[i]+(T.pz[j]-T.pz[i])*k/12)>T.W/2+2)hors++;if(hors>3){best=[i,j];break}}}if(!best)return 'aucun cas';const [i,j]=best;put(me,i);put(o,j);const h=Math.atan2(o.x-me.x,o.z-me.z);const hp=o.hp;me.input.fire=1;st(1.2,()=>{me.h=h;me.vx=me.vz=0});me.input.fire=0;const mur=+(hp-o.hp).toFixed(1);put(me,i);put(o,i+12);const h2=o.hp;me.input.fire=1;st(1.2);return {mur,'en face':+(h2-o.hp).toFixed(1)}}''',
'7 virevoltant km/h [60 Hz, 120 Hz]':'''async()=>{const {w,st,seul,zf}=await B(1);if(!w.tumble.length)return 'dans maps3d.js, en mètres par seconde';seul();zf(0);const v=hz=>{const L=w.tumble,p=L.map(t=>[t.m.position.x,t.m.position.z]);let d=0;const q=L[0].m.position;let x=q.x,z=q.z;st(1,()=>{d+=Math.hypot(q.x-x,q.z-z);x=q.x;z=q.z},hz);return Math.round(d*3.6)};st(.1);return [v(60),v(120)]}''',
'8 brûle encore après réapparition (feu restant)':'''async()=>{const {me,st,seul,zf}=await B(0);seul();zf(0);st(3.4);me.hp=.05;me.burn=9;st(2.8);return +me.burn.toFixed(1)}''',
'9 particules par seconde [60 Hz, 120 Hz]':'''async()=>{const {C,me,st,seul,zf}=await B(2);seul();zf(0);let c=0;for(const k of ['add','smoke','spark']){const p=C.fx[k],f=p.add.bind(p);p.add=(...a)=>{c++;f(...a)}}me.hp=me.stats.hp*.1;st(1);c=0;st(6,null,60);const a=c;c=0;st(6,null,120);return [Math.round(a/6),Math.round(c/6)]}''',
}
async def main():
    async with async_playwright() as p:
        b,pg=await ouvre(p,None); await pg.evaluate(BASE)
        for k,f in T.items():
            try: print(k,'→',json.dumps(await pg.evaluate(f),ensure_ascii=False))
            except Exception as e: print(k,'→ ERREUR',str(e)[:160])
        await b.close()
if __name__=='__main__': asyncio.run(main())
