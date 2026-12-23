import asyncio,json; from playwright.async_api import async_playwright; import car
A='''async m=>{const C=__c3d;await C.go(m);const R=C.race();let t=0;for(;t<60*260&&!R.cars.some(c=>c.finished);t++)R.step(1/60);C.composer?C.composer.render():C.R3.render(C.scene,C.cam);return {carte:C.world.map.id,neuve:!!C.world.anime,duree:Math.round(t/60),morts:R.cars.reduce((a,c)=>a+c.deaths,0),nan:R.cars.some(c=>!isFinite(c.x+c.z)),geo:C.R3.info.memory.geometries,tex:C.R3.info.memory.textures}}'''
async def main():
    async with async_playwright() as p:
        b,pg=await car.ouvre(p,None)
        for m in (0,1,2,3,4,0,0,0): print(json.dumps(await pg.evaluate(A,m)))
        await pg.evaluate("()=>{__c3d.save.gfx='fluide'}"); print('fluide',json.dumps(await pg.evaluate(A,0))); await b.close()
        b=await p.chromium.launch(args=car.ARGS); pg=await b.new_page(viewport={'width':844,'height':390}); pg.on('pageerror', lambda e: print('ERR',str(e)[:200])); await pg.route('**/c3d/c-*.glb', lambda r: r.abort())
        await pg.goto('http://localhost:5400/banc.html?jeu=carnage'); await pg.wait_for_function('!!(window.__c3d&&window.__c3d.go)'); await pg.evaluate('()=>{window.requestAnimationFrame=()=>0;window.__c3dAuto=true}'); print('sans fichiers',json.dumps(await pg.evaluate(A,0))); await b.close()
asyncio.run(main())
