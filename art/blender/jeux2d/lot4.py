import json
def charge(f):
    g={}; src=open(f).read().rsplit('json.dump(J',1)[0]; exec(src,g); return g['J']
P=[]; F=[.22,.80,-.92]
for j in charge('lot2.py'):
    k=j['key']
    if j['mod']=='jeux_1.py': j['sol']=F
    if k in('or0','or1','or2','or3'): j['args']=[-j['args'][0]]
    if k in('bq','coeur','nua0','nua1') or k.startswith(('or','sol','p2','kap','lumi')): P.append(j)
G=dict(yaw=34,ev=10,cadre=[0,.62,2.1],res=320,trait=1.6,sol=F)
for m in range(4):
    for i in range(4): P.append(dict(mod='jeux_1.py',fn='pj',libre=True,key='glu%d%d'%(m,i),f='gluant_marche',args=[m,i],**G))
    P.append(dict(mod='jeux_1.py',fn='pj',libre=True,key='glu%dx'%m,f='gluant',args=[m],kw={'plat':True},**{**G,'yaw':0}))
P+=[j for j in charge('lot3.py') if j['key'].startswith(('bon','roc','pla1','pla2','fo','fc'))]
J=[]; A=lambda key,f,args=[],**k: J.append(dict(mod='jeux_4.py',fn='pj',libre=True,key=key,f=f,args=args,**k))
Z=dict(ev=90,sol=[0,0,-1],jour=2.6,trait=1.9)
A('liz_peau','peau_lezard',cadre=[0,0,1.0],res=320,**Z); A('liz_tete','tete_lezard',cadre=[0,0,1.3],res=400,**Z); A('liz_tete2','tete_lezard',[True],cadre=[0,0,1.3],res=400,**Z); A('liz_patte','patte',cadre=[0,-.1,1.3],res=400,**Z)
for i in range(3): A('mou%d'%i,'mouche',[i],ev=58,cadre=[0,0,1.6],res=320,trait=1.6,sol=[.4,.5,-1])
for i in range(4): A('hroc%d'%i,'rocher_h',[i],ev=62,cadre=[0,0,1.35],res=320,trait=1.6,sol=[.5,-.3,-1])
A('ter_o','terrier',[True],ev=52,cadre=[0,0,1.35],res=320,trait=1.6,sol=[.5,-.3,-1]); A('ter_f','terrier',[False],ev=52,cadre=[0,0,1.35],res=320,trait=1.6,sol=[.5,-.3,-1])
A('sna_peau','peau_serpent',cadre=[0,0,1.0],res=240,**{**Z,'trait':2.4}); A('sna_tete','tete_serpent',cadre=[0,0,1.6],res=320,**{**Z,'trait':2.4}); A('sna_mort','tete_serpent',[True],cadre=[0,0,1.6],res=320,**{**Z,'trait':2.4})
for i in range(3): A('pom%d'%i,'pomme',[i],ev=28,cadre=[0,.55,1.7],res=256,trait=1.8,sol=[.5,.6,-1])
for k in ('touffe','fb','fr','fl','trefle','champi','caillou'): A('d_'+k,'deco',[k],ev=60 if k not in('champi','touffe') else 40,cadre=[0,.18,1.4],res=240,trait=1.5,sol=[.5,-.1,-1])
K=[j['key'] for j in P+J]; assert len(set(K))==len(K); json.dump(P,open('/home/claude/work/jeux/bl/lot4.json','w')); json.dump(J,open('/home/claude/work/jeux/bl/lot4b.json','w')); print(len(P),len(J))
