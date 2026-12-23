# temps processeur (JS) d'une image + appels, moyenne sur le tour, avant (5401) et après (5400)
import asyncio,sys,json,os
from playwright.async_api import async_playwright
import car
P='''async()=>{const C=__c3d,T=C.world.T,cam=C.cam;let a=0,tr=0,ms=0,mx=0,N=0;C.R3.info.autoReset=false;const g=C.R3.getContext(),px=new Uint8Array(4);for(let w=0;w<2;w++){a=tr=ms=mx=N=0;for(let i=0;i<T.n;i+=Math.floor(T.n/16)){cam.fov=68;cam.updateProjectionMatrix();cam.position.set(T.px[i],3.4,T.pz[i]);const q=(i+14)%T.n;cam.lookAt(T.px[q],1.9,T.pz[q]);const s=C.world.sun;s.target.position.set(T.px[q],0,T.pz[q]);s.position.copy(s.target.position).addScaledVector(C.world.sunDir,200);
 const t0=performance.now();if(C.world.anime)C.world.anime(.016,9000+i,T.px[i],T.pz[i],null);C.R3.info.reset();C.composer?C.composer.render():C.R3.render(C.scene,cam);ms+=performance.now()-t0;g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);a+=C.R3.info.render.calls;mx=Math.max(mx,C.R3.info.render.calls);tr+=C.R3.info.render.triangles;N++}}
 return {appels_moy:Math.round(a/N),appels_max:mx,triangles_moy:Math.round(tr/N),ms_js:+(ms/N).toFixed(1)}}'''
async def main():
    async with async_playwright() as p:
        for port in ('5401','5400'):
            os.environ['PORT']=port; b,pg=await car.ouvre(p,int(sys.argv[1])); await pg.evaluate('()=>{const R=__c3d.race();for(let k=0;k<300;k++)R.step(1/60)}')
            print('AVANT' if port=='5401' else 'APRES', json.dumps(await pg.evaluate(P)), 'chargé', await pg.evaluate("()=>Math.round(performance.getEntriesByType('resource').filter(e=>/c3d\\/.*glb/.test(e.name)).reduce((a,e)=>a+e.decodedBodySize,0)/1024)+' Ko'")); await b.close()
if __name__=='__main__': asyncio.run(main())
