import asyncio, sys, io; sys.path.insert(0,'/home/claude/fiche'); from outil import *
NOMS=['1-carnage','2-tongkitong','3-bats-mon-score','4-14-jeux','5-twikapmaster','6-et-encore','7-classement']
async def main(lang='fr'):
    async with async_playwright() as p:
        b=await nav(p); c=await b.new_context(viewport={'width':1080,'height':1920}); g=await c.new_page()
        g.on('pageerror',lambda e: print('PE',str(e)[:300])); g.on('console',lambda m: m.type=='error' and '404' not in m.text and print('C',m.text[:300]))
        await g.goto('http://127.0.0.1:5410/cartes.html?l='+lang); await g.wait_for_function('window.__pret',timeout=90000); L=g.locator('.c'); I=[]
        for i in range(await L.count()):
            im=Image.open(io.BytesIO(await L.nth(i).screenshot())).convert('RGB'); f=f'/home/claude/fiche/pret/capture-{lang}-{NOMS[i]}.png'; im.save(f); I.append(im); assert im.size==(1080,1920),im.size
        await b.close(); w,h=400,711; S=Image.new('RGB',((w+10)*4,(h+10)*2),(70,70,70))
        for i,im in enumerate(I): S.paste(im.resize((w,h),Image.LANCZOS),((i%4)*(w+10),(i//4)*(h+10)))
        S.save(f'/tmp/cartes-{lang}.png')
asyncio.run(main(*sys.argv[1:]))
