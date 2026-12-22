# finir.py : images des cartes (lots c_1, c_3, c_4, c_5) -> site/tm/c/NN.bin (9 tailles puis 9 webp) et badges de saison -> app/public/shop/g_sNN.webp
import glob, os, struct, io, sys
from PIL import Image
R = '/home/claude/twikap-arcade/'; T = 240; L = {}
for l in ('c_1', 'c_3', 'c_4', 'c_5', 'c_r'):
    for p in glob.glob('/home/claude/work/lots/%s/*.webp' % l): L[os.path.basename(p)[:-5]] = p
def webp(p, t, q=82):
    im = Image.open(p).convert('RGBA').resize((t, t), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return b.getvalue()
os.makedirs(R + 'site/tm/c', exist_ok=True); tot = 0
for s in range(1, 20):
    K = ['%02d_%d' % (s, j) for j in range(9)]; M = [k for k in K if k not in L]
    if M: print('série', s, 'manque', M); continue
    B = [webp(L[k], T) for k in K]; d = struct.pack('<9I', *map(len, B)) + b''.join(B); open(R + 'site/tm/c/%02d.bin' % s, 'wb').write(d); tot += len(d)
for n in range(1, 13):
    k = 's%02d' % n
    if k in L: open(R + 'app/public/shop/g_%s.webp' % k, 'wb').write(webp(L[k], 256, 84))
print(tot // 1024, 'Ko')
