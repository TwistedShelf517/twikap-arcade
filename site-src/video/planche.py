# planche.py <sortie.jpg> <colonnes> <largeur> <images…> : planche de contrôle
import sys; from PIL import Image
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=[Image.open(f).convert('RGB') for f in sys.argv[4:]]; h=round(L[0].height*w/L[0].width); r=-(-len(L)//c)
S=Image.new('RGB',(w*c,h*r)); [S.paste(i.resize((w,h)),((k%c)*w,(k//c)*h)) for k,i in enumerate(L)]; S.save(o,quality=85)
