# courses.py : 3 courses entières par map avec 7 IA → durée, destructions, marches arrière, places coincées
import asyncio, json, os
from playwright.async_api import async_playwright
from car import ouvre
A='''async m=>{const C=__c3d,o={t:[],morts:0,recul:0,wrong:0,ecart:[],tours:[]};for(let q=0;q<3;q++){await C.go(m);const R=C.race();let t=0;for(;t<60*280&&R.cars.filter(c=>c.finished).length<1;t++){R.step(1/60);for(const c of R.cars){if(c.aiRev>1.07)o.recul++;if(c.wrong>2&&c.wrong<2.02)o.wrong++}}o.t.push(Math.round(t/60));o.morts+=R.cars.reduce((a,c)=>a+c.deaths,0);const P=R.cars.map(c=>c.prog);o.ecart.push(Math.round(Math.max(...P)-Math.min(...P)));o.tours.push(R.cars.map(c=>c.lap).sort().join(''))}return Object.assign({carte:C.world.map.id},o)}'''
async def main():
    async with async_playwright() as p:
        b,pg=await ouvre(p,None)
        for m in range(5): print(json.dumps(await pg.evaluate(A,m)))
        await b.close()
if __name__=='__main__': asyncio.run(main())
