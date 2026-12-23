# car.py <map> <préfixe> <indices tracé,…> [gfx] : charge une course, avance, photographie, mesure
import asyncio, sys, json, os
from playwright.async_api import async_playwright
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
async def ouvre(p, m, w=844, h=390, dpr=1.5):
    b=await p.chromium.launch(args=ARGS); pg=await b.new_page(viewport={'width':w,'height':h}, device_scale_factor=dpr)
    pg.on('pageerror', lambda e: print('ERR', str(e)[:300])); pg.on('console', lambda x: x.type=='error' and 'ERR_' not in x.text and print('console', x.text[:300]))
    await pg.goto(f'http://localhost:{os.environ.get("PORT","5400")}/banc.html?jeu=carnage'); await pg.wait_for_function('!!(window.__c3d&&window.__c3d.go)', timeout=60000)
    await pg.evaluate('()=>{window.requestAnimationFrame=()=>0;window.__c3dAuto=true}')
    if m is not None: await pg.evaluate('m=>window.__c3d.go(m)', m)
    return b, pg
VUE='''([i,h,back,av])=>{const C=__c3d,T=C.world.T,k=((i%T.n)+T.n)%T.n,cam=C.cam;cam.fov=68;cam.updateProjectionMatrix();cam.position.set(T.px[k],h,T.pz[k]);const q=(k+(av||14))%T.n;cam.lookAt(T.px[q],h*.55+(back||0),T.pz[q]);const s=C.world.sun;s.target.position.set(T.px[q],0,T.pz[q]);s.position.copy(s.target.position).addScaledVector(C.world.sunDir,200);
 if(C.world.anime){C.tt=(C.tt||1000)+1;C.world.anime(.016,C.tt,T.px[k],T.pz[k],null)}if(C.composer)for(const p of C.composer.passes)if(p.uniforms&&p.uniforms.hit)p.uniforms.hit.value=0;
 const r=C.R3;r.info.autoReset=false;r.info.reset();const t0=performance.now();if(C.composer)C.composer.render();else r.render(C.scene,cam);const g=r.getContext(),px=new Uint8Array(4);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);return {appels:r.info.render.calls,tri:r.info.render.triangles,ms:Math.round(performance.now()-t0),geo:r.info.memory.geometries,tex:r.info.memory.textures}}'''
async def main():
    m=int(sys.argv[1]); pre=sys.argv[2]; idx=[int(x) for x in sys.argv[3].split(',')]
    async with async_playwright() as p:
        b,pg=await ouvre(p,m)
        await pg.evaluate('()=>{const R=__c3d.race();for(let k=0;k<60*5;k++)R.step(1/60);document.querySelectorAll(".c3ui").forEach(e=>e.style.visibility="hidden")}')
        for i in idx:
            r=[await pg.evaluate(VUE,[i,3.4,0,14]) for _ in range(2)][-1]; print(i,json.dumps(r)); await pg.screenshot(path=f'{pre}{i}.png')
        await b.close()
if __name__=='__main__': asyncio.run(main())
