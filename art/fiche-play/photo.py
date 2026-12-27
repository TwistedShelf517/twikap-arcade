import asyncio, sys, json; sys.path.insert(0,'/home/claude/fiche'); from outil import *
async def main(url,out,w,h,dpr=1,clip=None):
    async with async_playwright() as p:
        b=await nav(p); c=await b.new_context(viewport={'width':int(w),'height':int(h)},device_scale_factor=float(dpr)); g=await c.new_page()
        g.on('pageerror',lambda e: print('PE',str(e)[:400])); g.on('console',lambda m: m.type=='error' and print('C',m.text[:300]))
        await g.goto(url,wait_until='load'); 
        try: await g.wait_for_function('window.__pret',timeout=90000)
        except Exception as e: print('pas prêt',str(e)[:80])
        i=await g.evaluate('window.__info||null'); i and print(json.dumps(i,ensure_ascii=False,indent=0)); await g.screenshot(path=out,timeout=90000); await b.close()
asyncio.run(main(*sys.argv[1:]))
