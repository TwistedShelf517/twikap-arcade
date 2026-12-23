from PIL import Image
import os
S='/home/claude/work/lots/pince/'; R='/home/claude/twikap-arcade/site/'; D=R+'m/'; os.makedirs(D,exist_ok=True)
Lg={'coupe':1200,'boss':1000,'heros':520,'neon':520,'surf':520,'coffre':380,'pince':330,'ferme':330}
for n in 'coupe boss coffre fusee serpent cube2048 monstre jeton jetonj fiole lezard tetris fleche blast jeep heros neon surf'.split():
    f=S+n+'.png'
    if not os.path.exists(f): print('manque',n); continue
    im=Image.open(f).convert('RGBA'); bb=im.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox(); im=im.crop(bb); w=min(Lg.get(n,340),im.width); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS); im.save(D+n+'.webp',quality=86,method=6); print(n,im.size,os.path.getsize(D+n+'.webp')//1024)
for n in ('pince','ferme'): im=Image.open(S+n+'.png').convert('RGBA'); im.resize((330,round(im.height*330/im.width)),Image.LANCZOS).save(D+n+'.webp',quality=86,method=6)
for n in ('fond','avant'):
    if os.path.exists(S+n+'.png'): im=Image.open(S+n+'.png'); im=im.convert('RGB' if n=='fond' else 'RGBA'); im.save(D+n+'.webp',quality=80,method=6); print(n,im.size,os.path.getsize(D+n+'.webp')//1024)
j=Image.open('/tmp/rev-appli/shots/i3_feuille.png').convert('RGB'); print(j.size); j=j.crop((22,836,746,1610)); j.resize((700,round(700*j.height/j.width)),Image.LANCZOS).save(R+'photos/jour.webp',quality=84,method=6)
