import asyncio; from playwright.async_api import async_playwright; import car
async def main():
    async with async_playwright() as p:
        b,pg=await car.ouvre(p,None); print([await pg.evaluate('async m=>{const C=__c3d;await C.go(m);for(let k=0;k<100;k++)C.race().step(1/60);C.composer.render();return [m,C.R3.info.memory.textures,C.R3.info.memory.geometries]}',m) for m in (0,1,2,3,4,0,1,2,3,4,0)]); await b.close()
asyncio.run(main())
