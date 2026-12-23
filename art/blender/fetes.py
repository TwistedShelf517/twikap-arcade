# Décors de fête et de saison (app/src/fetes.js), même style que icone_tm.py : LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a python3 fetes.py <dossier> [nom…]   (pip install bpy==5.2.6 pillow)
import sys, os, bpy
from math import pi, cos, sin
D = os.path.dirname(os.path.abspath(__file__)); ns = {}
for n in ('twk_lib.py', *('twk_b%d.py' % i for i in range(1, 9))): exec(compile(open(D+'/'+n, encoding='utf-8').read(), n, 'exec'), ns)
ns['setup'](); ns['poser'](); ns['mats6'](); globals().update({k: v for k, v in ns.items() if not k.startswith('__')})
for n, c, k in (('rouge', '#e5263a', {}), ('vert', '#22a052', {}), ('vertf', '#4d7c0f', {}), ('blanc', '#ffffff', {}), ('glace', '#a9e4ff', {}), ('orange', '#ff8a1f', {}), ('roux', '#e8590c', {}), ('noir', '#3a2160', {}),
                ('rose', '#ffa3cd', {}), ('fuchsia', '#ff3d94', {}), ('jaune', '#ffd43b', {}), ('brun', '#8a5a2b', {}), ('cyan', '#22d3ee', {}), ('creme', '#fff0d2', {}), ('gaufre', '#e0a458', {}), ('prune', '#4c1d95', {}), ('lum', '#ffe066', {'glow': 1.2}), ('neon', '#5ff0ff', {'glow': .9}), ('oeil', '#1b1026', {})):
    toon('f_'+n, c, gloss=.25 if n not in ('lum', 'neon', 'oeil', 'gaufre') else 0., **k)
rond = lambda r, z, n=28, y=1.: [(r*cos(2*pi*i/n), y*r*sin(2*pi*i/n), z) for i in range(n)]
F = (pi/2, 0, 0)  # à plat face à la caméra
def flocon():
    for i in range(3): box((1.95, .17, .17), (0, 0, 1), 'f_glace', rot=(0, pi/3*i, 0), bev=.06)
    for i in range(6):
        a = pi/3*i
        for r, l in ((.56, .46), (.80, .30)):
            for s in (-1, 1): b = a+s*pi/4; box((l, .15, .13), (r*cos(a)+l/2*cos(b), 0, 1+r*sin(a)+l/2*sin(b)), 'f_blanc', rot=(0, -b, 0), bev=.05)
    ball(.17, (0, -.05, 1), 'f_blanc')
def boule():
    ball(.82, (0, 0, .92), 'f_rouge', u=32, v=20); tube(rond(.82, .92), .07, 'or', closed=True)
    for i in range(7): a = pi+pi*(i+.5)/7; ball(.085, (.80*cos(a), .80*sin(a), 1.24), 'f_blanc', out=.01) if 0 < i < 6 else None
    cyl(.20, .20, .20, (0, 0, 1.76), 'or', bev=.03); tube([(.13*cos(x), 0, 1.98+.13*sin(x)) for x in [pi*2*i/14 for i in range(14)]], .035, 'or', closed=True)
def sapin():
    cyl(.17, .17, .36, (0, 0, .18), 'f_brun')
    for r, h, z in ((.92, .78, .66), (.72, .70, 1.10), (.50, .66, 1.52)): cyl(r, .04, h, (0, 0, z), 'f_vert', seg=9, bev=.06)
    etoile((0, -.10, 1.98), .24, 'f_jaune', .09)
    for x, z, m in ((-.52, .46, 'f_rouge'), (.10, .44, 'f_jaune'), (.58, .50, 'f_cyan'), (-.30, .92, 'f_jaune'), (.32, .94, 'f_rouge'), (-.12, 1.38, 'f_cyan'), (.16, 1.42, 'f_fuchsia')): ball(.105, (x, -max(.12, .90-z*.42)*(1-abs(x)*.42), z), m, out=.012)
def bonnet():
    cyl(.74, .52, .55, (0, 0, .82), 'f_rouge', bev=.03); cyl(.55, .33, .48, (.08, 0, 1.26), 'f_rouge', rot=(0, .30, 0), bev=.05); cyl(.35, .12, .50, (.32, 0, 1.60), 'f_rouge', rot=(0, .85, 0), bev=.05)
    tube(rond(.74, .56), .20, 'f_blanc', closed=True, seg=12); ball(.23, (.62, 0, 1.66), 'f_blanc')
def cadeau(a='f_rouge', b='or'):
    box((1.36, 1.36, 1.05), (0, 0, .54), a, bev=.05); box((1.52, 1.52, .30), (0, 0, 1.18), a, bev=.05)
    for s in ((.28, 1.56, 1.37), (1.56, .28, 1.37)): box(s, (0, 0, .665), b, bev=.02)
    for s in (-1, 1): ball(.33, (s*.33, 0, 1.56), b, sq=(1.15, .55, .72), rot=(0, -s*.5, 0))
    ball(.15, (0, 0, 1.45), b)
def sucre():
    p = [(.34, 0, .12+i*.13) for i in range(9)]+[(-.06+.40*cos(x), 0, 1.22+.44*sin(x)) for x in [pi*i/9 for i in range(1, 11)]]
    for i in range(0, len(p)-1, 2): tube(p[i:i+3], .18, 'f_rouge' if i % 4 else 'f_blanc', seg=16)
    for q in (p[0], p[-1]): ball(.18, q, 'f_blanc' if q is p[0] else 'f_rouge')
def citrouille():
    for i in range(10): a = 2*pi*i/10; ball(.56, (.44*cos(a), .40*sin(a), .78), 'f_orange', sq=(.72, .72, 1.12), rot=(0, 0, a))
    cyl(.15, .09, .40, (.03, 0, 1.52), 'f_vertf', rot=(0, .25, 0), seg=8, bev=.03)
    for s in (-1, 1): poly([(-.17, -.13), (.17, -.13), (s*-.04, .20)], .34, 'f_lum', (s*.33, -.80, .98), F, bev=.02)
    poly([(-.56, .10), (-.36, .02), (-.27, .12), (-.10, 0), (.10, .0), (.27, .12), (.36, .02), (.56, .10), (.34, -.20), (.16, -.26), (.08, -.14), (-.08, -.14), (-.16, -.26), (-.34, -.20)], .34, 'f_lum', (0, -.80, .60), F, bev=.015)
def chauve():
    for s in (-1, 1):
        poly([(0, .22), (s*.34, .30), (s*.62, .62), (s*1.18, .40), (s*1.02, .10), (s*.86, -.16), (s*.72, -.02), (s*.56, -.28), (s*.38, -.10), (s*.22, -.36), (0, -.20)][::s], .10, 'f_prune', (0, .04, 1.05), F, bev=.02)
        cyl(.13, .01, .30, (s*.17, 0, 1.44), 'f_noir', rot=(0, s*.25, 0), seg=10); ball(.085, (s*.13, -.30, 1.14), 'f_lum', out=.0); cyl(.045, .0, .13, (s*.07, -.31, .92), 'f_blanc', rot=(pi, 0, 0), seg=8, out=.006)
    ball(.36, (0, 0, 1.06), 'f_noir', sq=(1, .92, 1.08))
def fantome():
    lathe([(.60, .34), (.71, .50), (.72, .86), (.69, 1.16), (.60, 1.46), (.44, 1.68), (.22, 1.81), (.0, 1.84)], 'f_blanc', seg=36)
    for i in range(8): a = 2*pi*i/8; ball(.24, (.50*cos(a), .50*sin(a), .47), 'f_blanc', sq=(1, 1, 1.1))
    for s in (-1, 1): ball(.115, (s*.22, -.62, 1.28), 'f_oeil', sq=(.8, .5, 1.3), out=.0); ball(.10, (s*.40, -.55, 1.06), 'f_rose', sq=(1.1, .4, .7), out=.0); ball(.20, (s*.74, -.12, .98), 'f_blanc', sq=(1.2, .8, .7), rot=(0, s*.5, 0))
    ball(.12, (0, -.68, 1.00), 'f_oeil', sq=(1, .4, 1.25), out=.0)
def fleur(m='f_rose', c='f_jaune'):
    for i in range(5): a = pi/2+2*pi*i/5; ball(.46, (.52*cos(a), 0, 1+.52*sin(a)), m, sq=(1.05, .34, .84), rot=(0, -a, 0))
    ball(.25, (0, -.13, 1), c, sq=(1, .7, 1))
    for i in range(5): a = pi/2+2*pi*(i+.5)/5; ball(.055, (.34*cos(a), -.22, 1+.34*sin(a)), 'f_fuchsia', out=.0)
def papillon():
    for s in (-1, 1):
        ball(.50, (s*.52, 0, 1.30), 'f_cyan', sq=(1.05, .16, .92), rot=(0, s*.5, 0)); ball(.36, (s*.40, 0, .72), 'f_fuchsia', sq=(1, .16, .95), rot=(0, -s*.4, 0))
        ball(.22, (s*.60, -.09, 1.34), 'f_blanc', sq=(1, .2, 1), out=.0); ball(.14, (s*.44, -.08, .72), 'f_jaune', sq=(1, .2, 1), out=.0); tube([(s*.05, -.03, 1.52), (s*.16, -.03, 1.76), (s*.30, -.03, 1.84)], .03, 'f_noir')
    ball(.13, (0, -.06, 1.05), 'f_noir', sq=(.85, .85, 3.6)); ball(.15, (0, -.06, 1.50), 'f_noir')
def soleil():
    for i in range(12): a = 2*pi*i/12; r = .98 if i % 2 else .90; cyl(.17, .01, .42 if i % 2 else .32, (r*cos(a), 0, 1+r*sin(a)), 'f_orange', rot=(0, pi/2-a, 0), seg=10)
    ball(.72, (0, 0, 1), 'f_jaune', sq=(1, .6, 1), u=30, v=20)
    for s in (-1, 1): box((.40, .12, .27), (s*.26, -.44, 1.10), 'f_oeil', bev=.07); ball(.09, (s*.46, -.40, .82), 'f_rose', sq=(1, .4, .8), out=.0)
    box((.22, .10, .06), (0, -.46, 1.17), 'f_oeil', out=.0); tube([(.26*cos(x), -.47, .86+.20*sin(x)) for x in [pi+pi*i/8 for i in range(9)]], .035, 'f_oeil', out=.0)
def glace():
    lathe([(.0, .02), (.07, .04), (.48, 1.12), (.0, 1.12)], 'f_gaufre', seg=28)
    for s in (-1, 1):
        for h in (.34, .60, .86): q = .07+.41*(h-.04)/1.08; tube([(q*sin(b), -q*cos(b)-.005, h+s*b*.22) for b in [-1.1+2.2*i/8 for i in range(9)]], .02, 'f_brun', out=.0)
    ball(.52, (0, 0, 1.24), 'f_rose'); ball(.42, (.04, 0, 1.68), 'f_cyan'); ball(.13, (.10, -.05, 2.10), 'f_rouge')
    for i in range(7): a = pi*1.05+i*.32; ball(.13, (.47*cos(a), .47*sin(a), 1.06), 'f_rose')
    for x, z, m in ((-.2, 1.42, 'f_jaune'), (.22, 1.32, 'f_blanc'), (-.05, 1.20, 'f_fuchsia'), (.2, 1.80, 'f_jaune'), (-.14, 1.76, 'f_fuchsia')): box((.12, .05, .05), (x, -.47, z), m, rot=(0, x*4, 0), bev=.02, out=.0)
def feuille(m='f_roux'):
    d = [(0, 1.05), (.16, .72), (.34, .82), (.30, .50), (.62, .62), (.58, .44), (.96, .30), (.66, .12), (.74, -.02), (.40, -.10), (.44, -.30), (.08, -.24)]
    poly((d+[(-x, y) for x, y in d[::-1] if x])[::-1], .12, m, (0, 0, .92), F, bev=.03)
    tube([(0, -.02, .74), (.02, -.02, .40), (.10, -.02, .12)], .05, 'f_brun')
    for x, z in ((0, 1.62), (.58, 1.30), (-.58, 1.30)): tube([(0, -.09, .80), (x*.8, -.09, .80+(z-.80)*.8)], .022, 'f_jaune', out=.0)
def champignon():
    lathe([(.0, .02), (.36, .03), (.40, .16), (.31, .45), (.30, .92), (.0, .92)], 'f_creme', seg=28); lathe([(.0, .86), (.66, .80), (.90, .84), (.93, .94), (.84, 1.22), (.62, 1.46), (.32, 1.60), (.0, 1.64)], 'f_rouge', seg=36)
    for x, y, z, r in ((0, -.80, 1.12, .16), (-.54, -.60, 1.16, .13), (.56, -.58, 1.10, .15), (.20, -.46, 1.46, .12), (-.24, -.40, 1.50, .10)): ball(r, (x, y, z), 'f_blanc', sq=(1, .6, .9), out=.008)
    for s in (-1, 1): ball(.06, (s*.13, -.31, .50), 'f_oeil', sq=(.8, .5, 1.3), out=.0)
def bonhomme():
    ball(.66, (0, 0, .60), 'f_blanc', u=28, v=18); ball(.45, (0, 0, 1.42), 'f_blanc', u=26, v=16); tube(rond(.40, 1.08), .13, 'f_rouge', closed=True, seg=12); box((.22, .12, .46), (.24, -.44, .86), 'f_rouge', rot=(.15, .15, 0), bev=.05)
    cyl(.44, .44, .07, (0, 0, 1.76), 'f_noir'); cyl(.30, .28, .40, (0, 0, 1.98), 'f_noir', bev=.03); cyl(.31, .31, .09, (0, 0, 1.85), 'f_cyan')
    cyl(.085, .005, .42, (.04, -.60, 1.42), 'f_orange', rot=(pi/2, 0, .1), seg=12)
    for s in (-1, 1): ball(.06, (s*.16, -.42, 1.54), 'f_oeil', out=.0); tube([(s*.58, 0, .74), (s*.92, 0, 1.06), (s*1.06, 0, 1.30)], .045, 'f_brun')
    for z in (.42, .70): ball(.06, (0, -.67+abs(z-.6)*.12, z), 'f_oeil', out=.0)
def ballon():
    ball(.72, (0, 0, 1.28), 'f_fuchsia', sq=(1, 1, 1.18), u=30, v=20); cyl(.12, .02, .16, (0, 0, .40), 'f_fuchsia', seg=12); ball(.14, (-.28, -.52, 1.62), 'f_blanc', sq=(.8, .4, 1.5), rot=(0, .5, 0), out=.0)
    tube([(0, 0, .34), (.07, 0, .22), (-.05, 0, .10), (.04, 0, -.02)], .025, 'f_blanc')
def bougies(z, L, r=.0):
    for x, y, m in L: cyl(.065, .065, .34, (x, y, z+.17), m, seg=14); ball(.10, (x, y, z+.47), 'f_lum', sq=(.72, .72, 1.35), out=.012)
def gateau(a='f_rose', b='f_creme', c='f_fuchsia', d='f_rouge'):
    cyl(1.04, 1.04, .09, (0, 0, .05), 'f_blanc'); cyl(.90, .90, .56, (0, 0, .36), a, seg=36, bev=.04); cyl(.62, .62, .48, (0, 0, .86), b, seg=32, bev=.04)
    for R0, z, m, n in ((.90, .62, c, 16), (.62, 1.08, c, 12)):
        tube(rond(R0-.02, z), .085, m, closed=True, seg=10)
        for i in range(n): q = 2*pi*i/n; ball(.085, ((R0+.02)*cos(q), (R0+.02)*sin(q), z-.09-.07*(i % 3)), m, sq=(1, 1, 1.5), out=.0)
    for i in range(8): q = pi+pi*(i+.5)/8; ball(.095, (.76*cos(q), .76*sin(q), .74), d, out=.01)
def gateau1(): gateau(); bougies(1.10, ((-.30, -.10, 'f_cyan'), (0, -.22, 'f_jaune'), (.30, -.10, 'f_cyan')))
def gateau2():  # l'appli : nuit, rose et cyan du logo, un T lumineux
    gateau('f_prune', 'f_noir', 'f_cyan', 'f_fuchsia'); box((.66, .17, .17), (0, -.02, 1.76), 'f_neon', bev=.05); box((.18, .17, .62), (0, -.02, 1.42), 'f_fuchsia', bev=.05)
    bougies(1.10, ((-.44, -.06, 'f_fuchsia'), (.44, -.06, 'f_fuchsia')))
M = dict(flocon=(flocon, 0, 1.0, 2.3), boule=(boule, -15, 1.03, 2.3), sapin=(sapin, 0, 1.1, 2.45), bonnet=(bonnet, 0, 1.12, 2.0), cadeau=(cadeau, -28, .90, 2.35), cadeau2=(lambda: cadeau('f_prune', 'f_cyan'), 24, .90, 2.35), sucre=(sucre, -8, .90, 2.0), citrouille=(citrouille, 0, .86, 2.3), chauve=(chauve, 0, 1.12, 2.65), fantome=(fantome, -10, 1.02, 2.1),
         fleur=(fleur, 0, 1.0, 2.25), papillon=(papillon, 0, 1.1, 2.4), soleil=(soleil, 0, 1.0, 2.6), glace=(glace, 0, 1.12, 2.45), feuille=(feuille, 0, 1.08, 2.25), feuille2=(lambda: feuille('f_jaune'), 0, 1.08, 2.25), champignon=(champignon, -8, .92, 2.05), bonhomme=(bonhomme, -8, 1.12, 2.5), ballon=(ballon, 0, 1.06, 2.45), gateau1=(gateau1, 0, .86, 2.45), gateau2=(gateau2, 0, .98, 2.55))
O = sys.argv[1]; os.makedirs(O, exist_ok=True)
from PIL import Image
for n in (sys.argv[2:] or M):
    f, yaw, vc, size = M[n]; begin('f_'+n, (0, 0, 0), yaw=yaw); f(); T = '/tmp/fete_%s.webp' % n; shot('f_'+n, T, res=384, q=96, ev=14., vc=vc, size=size)
    Image.open(T).convert('RGBA').resize((192, 192), Image.LANCZOS).save(O+'/'+n+'.webp', quality=86, method=6); print(n, os.path.getsize(O+'/'+n+'.webp'), flush=True)
    c = bpy.data.collections['f_'+n]; [bpy.data.objects.remove(o, do_unlink=True) for o in list(c.objects)]
os._exit(0)
