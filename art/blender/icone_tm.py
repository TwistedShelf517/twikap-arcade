# Icône de TwikapMaster (accueil), même style que twk_b6.py : LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a python3 icone_tm.py <sortie.webp>   (pip install bpy==5.2.6 pillow)
import sys, os, bpy
from math import pi, cos, sin
D = os.path.dirname(os.path.abspath(__file__)); ns = {}
for n in ('twk_lib.py', *('twk_b%d.py' % i for i in range(1, 9))): exec(compile(open(D+'/'+n, encoding='utf-8').read(), n, 'exec'), ns)
ns['setup'](); ns['poser'](); ns['mats6'](); globals().update({k: v for k, v in ns.items() if not k.startswith('__')})
def ic_tm():
    begin('icone_tm', (0, 0, 0), yaw=-20)
    box((1.86, 1.02, .24), (0, 0, .12), 'or', bev=.07); box((1.62, .86, 1.30), (0, .02, .86), 'i_violet', bev=.13)                      # socle, corps
    box((1.44, .06, .74), (0, -.42, 1.00), 'or', bev=.05); box((1.30, .04, .60), (0, -.455, 1.00), 'i_nuit', bev=.03, out=0)          # cadre des rouleaux
    for x in (-.425, 0, .425):
        box((.385, .05, .56), (x, -.475, 1.00), 'i_blanc', bev=.05, out=.008)
        cyl(.150, .150, .05, (x, -.515, 1.00), 'i_jaune', rot=(pi/2, 0, 0), bev=.015, out=.009); etoile((x, -.555, 1.00), .092, 'i_orange', .018, out=.0)
    box((1.02, .10, .17), (0, -.44, .42), 'i_nuit', bev=.05); [cyl(.105, .105, .05, (x, -.56, z), 'i_jaune', rot=(r, 0, a), bev=.012, out=.009) for x, z, r, a in ((-.30, .32, .5, .2), (-.06, .30, .2, 0), (.20, .33, .6, -.3))]  # sortie des pièces
    poly([(.80*cos(pi*i/18), .50*sin(pi*i/18)) for i in range(19)], .44, 'i_cyan', (0, .02, 1.50), (pi/2, 0, 0), bev=.05)   # fronton
    etoile((0, -.44, 1.73), .19, 'i_jaune', .06)
    for i in range(5): a = pi*(.14+.18*i); ball(.052, (.68*cos(a), -.42, 1.52+.38*sin(a)), 'i_lum', out=.006, u=12, v=8) if i != 2 else None
    cyl(.115, .115, .16, (.87, -.02, .78), 'or', rot=(0, pi/2, 0), bev=.03); tube([(.95, -.02, .78), (1.02, -.02, 1.02), (1.06, -.02, 1.42)], .052, 'i_gris', seg=12); ball(.165, (1.07, -.02, 1.54), 'i_rouge', u=20, v=14)   # manette
G = len(sys.argv) > 2   # 2e argument = dossier : icônes de l'appli TwikapMaster (Android, Play Store, web) en 1024
ic_tm(); T = '/tmp/icone_tm.webp'; shot('icone_tm', T, res=1024 if G else 640, q=96, ev=14., vc=1.03, size=2.62)
# fond : dégradé, liseré clair arrondi, étoiles et ombre portée, comme les autres icônes
from PIL import Image, ImageDraw, ImageFilter
import random
N = 1024 if G else 512; Z = N//512; g = Image.new('RGB', (1, N)); A, B = (255, 92, 158), (122, 14, 92)
for y in range(N): t = y/(N-1); g.putpixel((0, y), tuple(round(a+(b-a)*t) for a, b in zip(A, B)))
f = g.resize((N, N)).convert('RGBA'); R = random.Random(4); d = ImageDraw.Draw(f, 'RGBA')
for _ in range(14): x, y, r = R.randrange(20, 492)*Z, R.randrange(10, 452)*Z, R.choice((2, 2, 3, 4))*Z; d.ellipse((x-r, y-r, x+r, y+r), fill=(255, 255, 255, 150))
nu = f.copy(); l = Image.new('RGBA', (N, N)); ImageDraw.Draw(l).rounded_rectangle((8*Z, 8*Z, N-8*Z, N+60*Z), 118*Z, outline=(255, 255, 255, 120), width=9*Z); m = Image.new('L', (1, N))
for y in range(N): m.putpixel((0, y), max(0, round(255*(1-y/(N*.8)))))
l = l.filter(ImageFilter.GaussianBlur(3*Z)); l.putalpha(Image.composite(l.getchannel('A'), Image.new('L', (N, N)), m.resize((N, N)))); f = Image.alpha_composite(f, l)
o = Image.open(T).convert('RGBA').resize((N, N), Image.LANCZOS); s = Image.new('RGBA', (N, N), (60, 0, 45, 0)); s.putalpha(o.getchannel('A').point(lambda v: v*.55)); s = s.filter(ImageFilter.GaussianBlur(9*Z)); k = Image.new('RGBA', (N, N)); k.paste(s, (8*Z, 14*Z))
if G:
    O = sys.argv[2]+'/'; os.makedirs(O, exist_ok=True); av = Image.new('RGBA', (N, N)); p = round(N*.78); av.paste(Image.alpha_composite(k, o).resize((p, p), Image.LANCZOS), ((N-p)//2, (N-p)//2 - 10))
    nu.convert('RGB').save(O+'icon-background.png'); av.save(O+'icon-foreground.png')                          # Android : fond et machine à part, la machine tient dans la zone toujours visible
    plein = Image.alpha_composite(Image.alpha_composite(nu, k), o).convert('RGB'); plein.save(O+'icon-only.png')
    [plein.resize((n, n), Image.LANCZOS).save(O+nom) for n, nom in ((192, 'icon.png'), (512, 'icon-512.png'))]
    print('ok', O); os._exit(0)
Image.alpha_composite(Image.alpha_composite(f, k), o).convert('RGB').resize((256, 256), Image.LANCZOS).save(sys.argv[1], quality=88, method=6); print('ok', os.path.getsize(sys.argv[1])); os._exit(0)
