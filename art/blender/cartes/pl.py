# pl.py <lot[,lot…]> <colonnes> <taille> [filtre] [fond] : planche des images d'un ou plusieurs lots (la plus recente gagne) ; en bas de chaque image, la meme a 60 px
import sys, os, glob
from PIL import Image, ImageDraw
L = {}
for l in sys.argv[1].split(','):
    for p in sorted(glob.glob('/home/claude/work/lots/%s/*.webp' % l)): L[os.path.basename(p)[:-5]] = p
f = sys.argv[4].split(',') if len(sys.argv) > 4 and sys.argv[4] else None; K = [k for k in sorted(L) if not f or any(k.startswith(x) for x in f)]; c, w = int(sys.argv[2]), int(sys.argv[3]); hx = sys.argv[5] if len(sys.argv) > 5 else '8fb7e0'
r = -(-len(K)//c); S = Image.new('RGBA', (c*w, r*w), tuple(int(hx[i:i+2], 16) for i in (0, 2, 4))+(255,)); d = ImageDraw.Draw(S)
for i, k in enumerate(K):
    im = Image.open(L[k]).convert('RGBA'); x, y = (i % c)*w, (i//c)*w; S.alpha_composite(im.resize((w-6, w-6), Image.LANCZOS), (x+3, y+3)); d.text((x+3, y+1), k, fill=(20, 20, 20, 255)); s = im.resize((60, 60), Image.LANCZOS); S.alpha_composite(s, (x+w-62, y+w-62)) if w >= 260 else None
o = '/tmp/pl.jpg'; S.convert('RGB').save(o, quality=88); print(len(K), S.size, o)
