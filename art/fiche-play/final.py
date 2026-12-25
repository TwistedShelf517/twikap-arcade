import asyncio, sys, re, json, glob, os; sys.path.insert(0,'/home/claude/fiche'); from outil import *
REPO='/home/claude/twistedshelf517/twikap-arcade/'
def faux(lang):
    s=open(REPO+'scripts/ui-preview/online-mock.js',encoding='utf-8').read()
    noms=[('u1','Twist',2,'FR',41200),('u2','Luna',4,'BE',9800),('u3','Maxence',1,'FR',15600),('u4','Zoé',5,'FR',7300),('u5','Karim',3,'MA',22100),('u6','Inès',0,'CA',5400),('u7','Théo',6,'CH',12900),('u8','Jade',7,'SN',3100),('u9','Nico',2,'DE',18700)]
    amis=[n[0] for n in noms[1:]]
    prof='const PROF = {'+','.join(f"{u}:{{pseudo:'{p}',code:'ABC23{i}',av:{a},fr:{json.dumps(amis if u=='u1' else ['u1'])},out:{json.dumps(amis if u=='u1' else ['u1'])},sc:{{snake:{90+i*7},tong:{5100-i*300}}},xp:{xp},cgu:1}}" for i,(u,p,a,c,xp) in enumerate(noms))+'};'
    s=re.sub(r"const PROF = \{.*?\n",lambda m:prof+'\n',s,count=1)
    s=s.replace("cb('in', { u2: PROF.u2 }, true)","cb('in', Object.fromEntries(Object.entries(PROF).filter(([k])=>k!=='u1')), true)")
    lb=[('u5',1240),('u1',1185),('u3',1090),('u9',960),('u2',905),('u7',840),('u4',720),('u6',655),('u8',530)]; pays={n[0]:n[3] for n in noms}
    s=re.sub(r"n: 2, l: \[\['u1', 200, 'FR'\], \['u2', 90, 'BE'\]\]",lambda m:'n: 9, l: '+json.dumps([[u,v,pays[u]] for u,v in lb]),s,count=1)
    s=s.replace("sc: { snake: 120, g2048: 4096 }","sc: {}")
    T={'fr':['Regarde ça','Impossible, tu triches','Refais mieux alors','Ok, à moi'],'en':['Look at this','No way, you cheated','Then beat it','Ok, my turn']}[lang]
    ms=[('u2',T[0],'','',0,-1,46),('u2','','df','tong',4200,4850,45),('u1','','dr','tong',4200,4850,31),('u2',T[1],'','',0,-1,30),('u1',T[2],'','',0,-1,29),('u1','','df','snake',64,-1,28),('u2',T[3],'','',0,-1,12),('u2','','df','race0',1870,-1,2)]
    chat='const MSG=Date.now();export function watchChat(a, b, cb) { if (b==="u2") setTimeout(()=>cb('+json.dumps([dict(id=f'm{i}',**{'from':f},x=x,k=k,g=g,v=v,r=r,img='',au='',vd='',re={},dt=d) for i,(f,x,k,g,v,r,d) in enumerate(ms)])+'.map(m=>({...m,t:MSG-m.dt*6e4}))),60); return ()=>{}; }\nfunction _vieux(a, b, cb, err, nb = 60) {'
    return re.sub(r"export function watchChat\(a, b, cb, err, nb = 60\) \{",lambda m:chat,s,count=1)
async def prise(b,nom,lang,dpr,fait,store={},w=393,h=610,attente=3600):
    async def routes(g):
        await g.route('**/online-mock.js*',lambda r: r.fulfill(body=faux(lang),content_type='text/javascript'))
        async def pq(r):
            f=REPO+'site/tm/'+re.search(r'/tm/([bc]/[^?]+)',r.request.url).group(1); await (r.fulfill(path=f) if os.path.exists(f) else r.continue_())
        await g.route(re.compile(r'/tm/[bc]/'),pq)
    g=await page(b,w,h,dpr,lang,store,attente=attente,routes=routes); await g.wait_for_timeout(300)
    r=await fait(g)
    for _ in range(3): await g.evaluate("()=>{const e=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&/^(Refuser|Decline|Refuse|Reject|No thanks|Deny)$/.test(x.textContent.trim())).pop();e&&e.click()}"); await g.wait_for_timeout(500)
    await g.screenshot(path=B+nom+'.png',timeout=60000); await g.context.close(); return r
def onglet(k): 
    async def f(g): await g.evaluate("k=>document.querySelector('[data-tab=\"'+k+'\"],[data-act=\"tab\"][data-v=\"'+k+'\"]')?.click()",k); await g.wait_for_timeout(1500)
    return f
TAILLE={'accueil':(500,776),'rang':(420,652)}
async def main(lang='fr'):
    ong=lambda k:"()=>{const e=[...document.querySelectorAll('[data-act=\"tab\"]')].filter(x=>x.dataset.v==='%s').pop();if(!e)return 'absent %s';e.click();return 'ok'}"%(k,k)
    async def accueil(g): r=await g.evaluate(ong('play')); await g.wait_for_timeout(1700); return r
    async def rang(g): r=await g.evaluate(ong('rank')); await g.wait_for_timeout(1900); return r
    async def defi(g):
        r=await g.evaluate(ong(await g.evaluate("()=>[...document.querySelectorAll('[data-act=\"tab\"]')].pop().dataset.v"))); await g.wait_for_timeout(1300); await g.evaluate("()=>document.querySelector('[data-act=\"open\"][data-v=\"u2\"]').click()"); await g.wait_for_timeout(1700); return r
    async def village(g):
        r=await g.evaluate(ong('tm')); await g.wait_for_timeout(1600); await g.evaluate("()=>{const b=document.querySelector('.t2nav [data-tab=\"village\"]');b&&b.click()}"); await g.wait_for_timeout(2800); return r
    def jeu(j):
        async def f(g): await g.evaluate(ong('play')); await g.wait_for_timeout(700); await g.evaluate("j=>window.__open(j)",j); await g.wait_for_timeout(2800)
        return f
    T=[('accueil',accueil,500,940,1.7),('rang',rang,420,652,2.343),('defi',defi,393,610,2.504),('village',village,393,610,2.504)]+[(j,jeu(j),393,610,1.3) for j in ('plat','arrows','lizard','potions')]
    async with async_playwright() as p:
        b=await nav(p)
        for n,f,w,h,d in T:
            try: print(lang,n,await prise(b,f'f-{n}-{lang}',lang,d,f,{'mock_b':'[5,5,4,5,3]'},w,h))
            except Exception as e: print('ERR',lang,n,str(e)[:200])
        await b.close()
asyncio.run(main(*sys.argv[1:]))
