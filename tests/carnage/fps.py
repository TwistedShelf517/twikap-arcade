# fps.py : temps d'une image complète (dessin compris, processeur seul) avant (5401) et après (5400), 12 endroits du tour, 5 maps
import asyncio,sys,json,os
from playwright.async_api import async_playwright
import car
P='''async m=>{const C=__c3d;await C.go(m);const R=C.race();for(let k=0;k<240;k++)R.step(1/60);const T=C.world.T,cam=C.cam;const g=C.R3.getContext(),px=new Uint8Array(4),L=[];for(let w=0;w<2;w++)for(let q=0;q<12;q++){const i=Math.floor(q*T.n/12);cam.fov=68;cam.updateProjectionMatrix();cam.position.set(T.px[i],3.4,T.pz[i]);const j=(i+14)%T.n;cam.lookAt(T.px[j],1.9,T.pz[j]);const s=C.world.sun;s.target.position.set(T.px[j],0,T.pz[j]);s.position.copy(s.target.position).addScaledVector(C.world.sunDir,200);
 const t0=performance.now();if(C.world.anime)C.world.anime(.016,9000+i,T.px[i],T.pz[i],null);C.composer?C.composer.render():C.R3.render(C.scene,cam);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);if(w)L.push(performance.now()-t0)}L.sort((a,b)=>a-b);return {map:C.world.map.id,ms:Math.round(L.reduce((a,b)=>a+b)/L.length),pire:Math.round(L.at(-1))}}'''
async def main():
    async with async_playwright() as p:
        for port in ('5401','5400'):
            os.environ['PORT']=port; b,pg=await car.ouvre(p,None)
            for m in range(5): print('AVANT' if port=='5401' else 'APRES', json.dumps(await pg.evaluate(P,m)),flush=True)
            await b.close()
asyncio.run(main())
