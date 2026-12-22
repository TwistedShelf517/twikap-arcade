import json
J=[]; A=lambda key,f,args=[],**k: J.append(dict(mod='jeux_5.py',fn='pj',libre=True,key=key,f=f,args=args,**k))
F=[.45,.75,-.85]
A('p4_plateau','plateau',ev=0,cadre=[0,-.25,8.2],res=1024,trait=1.5,sol=F)
for k in (0,1): A('p4_j%d'%k,'jeton',[k],ev=0,cadre=[0,0,1.12],res=320,trait=1.4,sol=F)
A('fi_goulot','goulot',ev=14,cadre=[0,.08,.8],res=256,trait=1.0,sol=F); A('fi_bouchon','bouchon',ev=10,cadre=[0,.18,.7],res=256,trait=1.0,sol=F); A('fi_etagere','etagere',ev=6,cadre=[0,-.2,10.4],res=1024,trait=1.0,sol=F)
for m in (0,1): A('cube%d'%m,'cube',[m,False],ev=0,cadre=[0,.5,1.],res=320,trait=1.2,sol=[.55,.80,-.95]); A('cubp%d'%m,'cube',[m,True],ev=0,cadre=[0,.5,1.],res=320,trait=1.2,sol=[.55,.80,-.95])
json.dump(J,open('/home/claude/work/jeux/bl/lot5.json','w')); print(len(J))
