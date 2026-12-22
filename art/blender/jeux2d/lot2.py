import json
exec(open('lot1.py').read().split("json.dump")[0])
J=[j for j in J if j['key'].startswith(('kap','glu0','lumi'))]; 
A=lambda key,f,args=[],**k: J.append(dict(mod='jeux_2.py',fn='pj',libre=True,key=key,f=f,args=args,**k))
S=dict(ev=0,trait=1.9,res=336,cadre=[0,.65,1.4]); T=dict(ev=0,trait=1.9,res=240,cadre=[0,.5,1.0])
for m in range(4):
    for v in (0,1): A('sol%d%d'%(m,v),'sol',[m,False,v],**S)
    A('sol%ds'%m,'sol',[m,True,0],**S)
    for v in (0,1,2): A('ter%d%d'%(m,v),'terre',[m,v],**T)
    A('ter%ds'%m,'terre',[m,0,True],**{**S,'cadre':[0,.5,1.4]})
    A('b%d'%m,'bloc',['b%d'%m],**T); A('p%d'%m,'bloc',['p%d'%m],**T)
A('bq','bloc',['q'],**T); A('bu','bloc',['u'],**T); A('pics','pics',**{**T,'ev':4})
for i,a in enumerate((0,32,62,90)): A('or%d'%i,'piece_',[a],ev=0,trait=2.0,res=200,cadre=[0,.5,1.0])
for i in range(4): A('drv%d'%i,'tissu',[i/4,'j_vert'],ev=0,trait=1.4,res=256,cadre=[.72,0,1.7]); A('drr%d'%i,'tissu',[i/4,'j_rouge'],ev=0,trait=1.4,res=256,cadre=[.72,0,1.7])
A('mat','mat_',ev=4,trait=2.2,res=768,cadre=[0,3.0,6.2]); A('chateau','chateau_l',ev=7,yaw=-10,trait=2.4,res=512,cadre=[0,2.45,5.3])
A('coeur','coeur',ev=0,trait=2.2,res=200,cadre=[0,.5,1.15]); A('nua0','nuage_',[0],ev=0,res=320,cadre=[0,.5,2.4]); A('nua1','nuage_',[1],ev=0,res=320,cadre=[0,.5,2.4])
json.dump(J,open('/home/claude/work/jeux/bl/lot2.json','w')); print(len(J))
