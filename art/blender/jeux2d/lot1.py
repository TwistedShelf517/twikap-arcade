import json
J=[]; A=lambda key,f,args=[],**k: J.append(dict(mod='jeux_1.py',fn='pj',libre=True,key=key,f=f,args=args,**k))
K=dict(yaw=66,ev=6,cadre=[0,.92,2.5],res=384,trait=1.6)
for n in ('r1','r2','rf','saut','chute','coup'): A('kap_'+n,'kap_pose',[n],**K)
for n in ('v1','v2'): A('kap_'+n,'kap_pose',[n],**{**K,'yaw':22})
for i in range(8): A('kap_c%d'%i,'kap_course',[i],**K)
G=dict(yaw=34,ev=10,cadre=[0,.62,2.1],res=320,trait=1.6)
for m in range(4):
    for i in range(4): A('glu%d%d'%(m,i),'gluant_marche',[m,i],**G)
    A('glu%dx'%m,'gluant',[m],kw={'plat':True},**{**G,'yaw':0})
for i in range(4): A('lumi%d'%i,'lumi_pose',[i],yaw=-24,ev=6,cadre=[0,.92,2.3],res=384,trait=1.6)
json.dump(J,open('/home/claude/work/jeux/bl/lot1.json','w')); print(len(J))
