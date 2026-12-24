# Noël, Puissance 4, Fioles, cubes : neige, guirlande, flocons, rubans
lib('jeux_5.py'); lib('noel_0.py')
def couleur(o, a, b):
    for i, x in enumerate(o.data.materials):
        if x and x.name == 'TWK_'+a: o.data.materials[i] = bpy.data.materials['TWK_'+b]
def rameau(p0, p1, creux, n, s, cs, y=-.1, m='j_feu1'):
    f = lambda t: Vector((p0[0]+(p1[0]-p0[0])*t, y, p0[1]+(p1[1]-p0[1])*t-creux*4*t*(1-t))); rr_ = random.Random(3)
    for i in range(n): t = (i+.5)/n; a = rr_.uniform(-1.1, 1.1); d = Vector((cos(a), 0, sin(a)))*s*(1 if i % 2 else -1); tube([f(t), f(t)+d], [s*.42, s*.12], 'j_vertN' if i % 3 else 'j_vertNf', seg=8, out=.012)
    k = max(2, n//7); [ball(s*.42, f((i+.5)/k)+Vector((0, -s*.8, -s*.2)), cs[i % len(cs)], out=.012, u=14, v=10) for i in range(k)]
_mv = mats_v
def mats_v(): _mv(); [toon(n, c, var=.015, rvar=0, gloss=g) for n, c, g in (('j_vertN', '#1f9a4e', .3), ('j_vertNf', '#14763a', .3), ('j_neN', '#ffffff', .3), ('j_roN', '#e02a43', .8), ('j_orN', '#ffc531', .8), ('j_p4vN', '#17894a', .5), ('j_p4vfN', '#0d5e31', .4), ('j_p4vcN', '#2bb866', .6))]
def plateau_n():
    plateau(); [couleur(o, a, b) for o in CUR['list'] for a, b in (('j_p4b', 'j_p4vN'), ('j_p4c', 'j_p4vcN'), ('j_p4f', 'j_p4vfN'))]; rr_ = random.Random(2)
    for i in range(24): x = -3.45+6.9*i/23; ball(rr_.uniform(.15, .22), (x, -.06, 3.30+rr_.uniform(-.01, .03)), 'j_neN', sq=(1.5, .9, .62), out=.02, u=18, v=10)
    for i in range(7): x = -3.2+6.4*i/6; ball(.085, (x, -.17, 3.13-.05*(i % 2)), 'j_neN', sq=(.75, .7, 1.5), out=0, u=12, v=8)
    for q in (-1, 1): [ball(r, (q*(3.55+dx), -.12, -3.58), 'j_neN', sq=(1.3, .8, .55), out=.018, u=16, v=8) for dx, r in ((-.16, .15), (.14, .18))]
    C = ('j_roN', 'j_orN', 'j_neN')
    for i in range(15): x = -3.3+6.6*i/14; ball(.062, (x, -.16, -3.175+(.03 if i % 2 else -.03)), C[i % 3], out=.012, u=12, v=8)
def jeton_n(k): # jeton-boule de Noël : un flocon à la place de l'étoile
    a, f, c = (('j_p4r', 'j_p4rf', 'j_p4rc'), ('j_p4j', 'j_p4jf', 'j_p4jc'))[k]; rot = (pi/2, 0, 0)
    lathe([(0, 0), (.485, 0), (.500, .03), (.500, .10), (.470, .15), (.400, .155), (.372, .115), (0, .115)], a, (0, .10, 0), rot, seg=56, angle=40, out=.014); lathe([(.374, .118), (.366, .121), (.350, .118)], f, (0, .10, 0), rot, seg=48, out=0); flocon((0, -.03, 0), .27, 'j_neN', 'face', .034, .010)
def etagere_n():
    etagere(); rr_ = random.Random(4); [ball(rr_.uniform(.12, .19), (-4.9+9.8*i/33, -.10, .02), 'j_neN', sq=(1.7, 1, .50), out=.02, u=16, v=8) for i in range(34)]; [ball(.075, (-4.6+9.2*i/9, -.42, -.10), 'j_neN', sq=(.8, .6, 1.6), out=0, u=12, v=8) for i in range(10)]
    for a, b in ((-4.8, -1.6), (-1.6, 1.6), (1.6, 4.8)): rameau((a, -.28), (b, -.28), .30, 30, .15, ('j_roN', 'j_orN', 'j_neN'), -.50)
def cube_n(plat=False): # reflets + neige sur le dessus ; ruban de cadeau sur les blocs pleins
    cube(1, plat); rr_ = random.Random(7)
    for x, r in ((-.36, .105), (-.20, .13), (.0, .12), (.19, .135), (.36, .10)): ball(r, (x, -.10, .915), 'j_neN', sq=(1.35, .5, .72), out=0, u=18, v=10)
    [ball(r, (x, -.13, z), 'j_neN', sq=(.8, .5, 1.5), out=0, u=12, v=8) for x, z, r in ((-.27, .83, .045), (.10, .815, .05), (.31, .84, .04))]
