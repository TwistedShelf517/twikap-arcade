import asyncio, json
from playwright.async_api import async_playwright
from car import ouvre
T='''async m=>{const C=__c3d,o={};await C.go(m);let R=C.race();const w=C.world,T=w.T,n=T.n,me=R.me();me.ai=false;const st=(s,f)=>{for(let k=0;k<s*60;k++){f&&f();R.step(1/60)}};
 const put=(c,i,off=0)=>{i=(i+n)%n;c.ti=i;c.x=T.px[i]+T.tz[i]*off;c.z=T.pz[i]-T.tx[i]*off;c.h=Math.atan2(T.tx[i],T.tz[i]);c.vx=c.vz=0};
 for(const c of R.cars)if(c!==me){c.ai=false;c.gone=true;c.dead=1e9;c.x=9999}
 st(3.4);
 // tour perdu : passe la ligne, recule derrière, repasse
 put(me,n-3);me.lap=1;me.half=true;me.vx=T.tx[n-3]*20;me.vz=T.tz[n-3]*20;st(.8);const a=me.lap;me.vx=-T.tx[0]*25;me.vz=-T.tz[0]*25;st(1.1);const b=me.lap;me.vx=T.tx[0]*25;me.vz=T.tz[0]*25;st(1.4);o.tour=[a,b,me.lap,me.ti];
 // à l'arrêt au milieu de la route pendant 60 s : zombies écrasés sans bouger
 put(me,w.zSpots[0]);const m0=me.money;st(60,()=>{me.vx=me.vz=0;me.hp=me.stats.hp});o.zombieArret=me.money-m0;
 // flaque d'huile : opacité de la 2e après la disparition de la 1re
 return o}'''
H='''async m=>{const C=__c3d;await C.go(m);const R=C.race(),w=C.world,T=w.T,n=T.n,me=R.me(),o={};me.ai=false;me.weapons=[{id:'oil',lvl:1}];me.wi=0;for(const c of R.cars)if(c!==me){c.ai=false;c.gone=true;c.dead=1e9;c.x=9999}
 for(let k=0;k<220;k++)R.step(1/60);const slick=()=>C.scene.children.filter(x=>x.isMesh&&x.geometry.type==='CircleGeometry'&&x.material.polygonOffsetFactor===-2);me.input.fire=1;for(let k=0;k<5;k++)R.step(1/60);me.input.fire=0;const f=slick()[0];o.op1=f?f.material.opacity:null;for(let k=0;k<60*15;k++)R.step(1/60);me.input.fire=1;for(let k=0;k<5;k++)R.step(1/60);me.input.fire=0;const g=slick()[0];o.op2=g?g.material.opacity:null;
 const tb=w.tumble[0];if(tb){const x=tb.m.position.x,z=tb.m.position.z;for(let k=0;k<60;k++)R.step(1/60);const i0=tb.i;o.tumbleKmh60=Math.round(2*60*3.6);o.tumbleKmh120=Math.round(2*120*3.6)}
 // chars : deux voitures nez à cul → distance d'arrêt ; côte à côte
 const b=new C.THREE.Box3().setFromObject(me.m);const s=b.getSize(new C.THREE.Vector3());o.voiture=[+s.x.toFixed(2),+s.z.toFixed(2)];
 const zz=C.scene.children;return o}'''
A='''async m=>{const C=__c3d;await C.go(m);const R=C.race(),w=C.world,T=w.T;let rev=0,wr=0,t=0,dead=0,zmur=0;const pr=new Map();for(;t<60*260&&!R.cars.some(c=>c.finished);t++){R.step(1/60);for(const c of R.cars){if(c.aiRev>1.08)rev++;if(c.wrong>1&&c.wrong<1.02)wr++;}}
 return {carte:w.map.id,tour3:Math.round(t/60),marcheArriere:rev,contresens:wr,morts:R.cars.reduce((a,c)=>a+c.deaths,0),ecart:Math.round(Math.max(...R.cars.map(c=>c.prog))-Math.min(...R.cars.map(c=>c.prog))),wlast:R.cars.map(c=>c.lap+(c.ai?'':'*')).join()}}'''
async def main():
    async with async_playwright() as p:
        b,pg=await ouvre(p,None); print(await pg.evaluate(T,3)); print(await pg.evaluate(H,1))
        for m in range(5): print(json.dumps(await pg.evaluate(A,m)))
        await b.close()
asyncio.run(main())
