# Noël, Snake et Lézard (vus de dessus)
lib('jeux_4.py'); lib('noel_0.py')
def coiffe_h(P, r, rz=90, inc=-12, dos=1., pt=.34): n = len(CUR['list']); bonnet(Vector((0, 0, 0)), r, inc, dos, pt); tourne(CUR['list'][n:], (0, 0, 0), (0, 0, rz)); [setattr(o, 'location', o.location+Vector(P)) for o in CUR['list'][n:]]
def tete_serpent_n(mort=False): tete_serpent(mort); coiffe_h((-.20, 0, .34), .30, dos=.9)
def peau_serpent_n():
    # chaussette de Noël : rouge et blanc sur le dos vert
    boudin(.405, .80, 'j_sna', 3.)
    for k in (-1, 0, 1):
        for c, r, a, b in (('j_blanc', .4135, -.25, .25), ('j_rouge', .4175, -.17, .17)): o = lathe([(r-.006, a-.02), (r, a), (r, b), (r-.006, b+.02)], c, (k, 0, 0), X_, seg=40, angle=80, out=0); etire(o, lambda x, y, z: (x*.80, y, z))
        flocon((k+.5, 0, .335), .15, 'j_blanc', 'sol', .022, 0)
def boule_n(i):
    c, d = (('j_rouge', 'j_blanc'), ('j_vert', 'j_jaune'), ('j_bleu', 'j_blanc'))[i]; ball(.52, (0, 0, .52), c, u=40, v=24, out=.030); o = lathe([(.505, -.13), (.527, -.10), (.532, 0), (.527, .10), (.505, .13)], d, (0, 0, .50), seg=44, out=0)
    [ball(.050, (.535*cos(a), .535*sin(a), .50+.055*(1 if k % 2 else -1)), c, sq=(1, 1, 1), out=0, u=10, v=8) for k, a in enumerate([2*pi*i_/14 for i_ in range(14)])]; lathe([(.15, 0), (.16, .02), (.16, .12), (.12, .15), (0, .15)], 'j_jaune', (0, 0, 1.0), seg=20, out=.022); tube([(.075*cos(a), 0, 1.20+.075*sin(a)) for a in [2*pi*k/16 for k in range(16)]], .022, 'j_jaune', closed=True, seg=8, out=.014)
    ball(.115, (-.28, -.32, .76), 'j_blanc', sq=(.8, .35, 1.2), rot=(-.5, .55, .7), out=0, u=16, v=10)
def deco_n(k):
    if k == 'touffe': # petit sapin enneigé
        for z, r, h in ((.0, .40, .36), (.22, .30, .34), (.42, .21, .34)): lathe([(0, 0), (r*.8, -.01), (r, .02), (r*.5, h*.55), (0, h)], 'j_feu1', (0, 0, z), seg=20, angle=40, out=.022); lathe([(r*.34, h*.50), (r*.52, h*.55), (r*.24, h*.84), (0, h*1.05)], 'j_blanc', (0, 0, z), seg=20, out=.010)
    elif k in ('fb', 'fl'): flocon((0, .06, .12), .33, 'j_blanc' if k == 'fb' else 'j_cielc' if 'TWK_j_cielc' in bpy.data.materials else 'j_blanc', 'sol', .050, .020)
    elif k == 'fr': # paquet
        box((.52, .46, .36), (0, .04, .18), 'j_rouge', bev=.04, out=.022); box((.13, .48, .375), (0, .04, .18), 'j_jaune', bev=.01, out=.008); box((.54, .12, .375), (0, .04, .18), 'j_jaune', bev=.01, out=.008); [ball(.12, (q*.12, .04, .42), 'j_jaune', sq=(1.2, .8, .6), out=.018, u=14, v=8) for q in (-1, 1)]
    elif k == 'trefle': # houx
        for q in (-1, 1): ball(1., (q*.24, .06, .08), 'j_feu1', sq=(.27, .15, .05), rot=(0, q*.2, q*.25), out=.022, u=20, v=8); tube([(q*.05, .05, .13), (q*.42, .12, .12)], .014, 'j_feu1c', seg=6, out=0)
        [ball(.095, p, 'j_rouge', out=.018, u=14, v=10) for p in ((-.06, .0, .17), (.08, .01, .17), (.0, .13, .19))]
    elif k == 'champi': # sucre d'orge
        P = courbe([(.10, 0, 0), (.10, 0, .30), (.10, 0, .52), (-.02, 0, .70), (-.18, 0, .60), (-.18, 0, .46)], 5); [tube(P[i:i+3], .072, 'j_rouge' if (i//2) % 2 else 'j_blanc', seg=12, out=.022) for i in range(0, len(P)-1, 2)]
    else: tas([((-.10, 0, .10), .22, (1.2, 1, .8)), ((.20, .02, .07), .15, (1.2, 1, .8)), ((.02, .02, .27), .14, (1, 1, .9))], out=.022)
def tete_lezard_n(ferme=False): tete_lezard(ferme); coiffe_h((-.17, 0, .20), .215, dos=.8)
def mouche_n(i): mouche(i); bonnet(Vector((0, -.12, .17)), .135, -10, dos=.8, pt=.36)
def rocher_n(v):
    rocher_h(v); m = [o for o in CUR['list'] if any(x and ('mous' in x.name) for x in o.data.materials)]
    for o in m:
        for i, x in enumerate(o.data.materials):
            if x and 'mous' in x.name: o.data.materials[i] = bpy.data.materials['TWK_j_blanc']
    sq = ((1.06, .92, .80), (.96, 1.0, .86), (1.08, .90, .74), (1., .95, .92))[v]; rr_ = random.Random(5+v)
    for i in range(9): a = 2*pi*i/9; t = .30+.10*rr_.random(); d = Vector((cos(a)*t, sin(a)*t*.8+.30, .9)).normalized(); r = .455; ball(rr_.uniform(.13, .18), (d.x*r*sq[0], d.y*r*sq[1], d.z*r*sq[2]), 'j_blanc', sq=(1.3, 1.1, .40), rot=d.to_track_quat('Z', 'Y').to_euler(), out=0, u=18, v=8)
    d = Vector((0, .30, .9)).normalized(); ball(.24, (d.x*.46*sq[0], d.y*.46*sq[1], d.z*.46*sq[2]), 'j_blanc', sq=(1.3, 1.05, .32), rot=d.to_track_quat('Z', 'Y').to_euler(), out=0, u=20, v=10)
def terrier_n(ouvert=True):
    terrier(ouvert); rr_ = random.Random(9)
    for o in CUR['list']:
        for i, x in enumerate(o.data.materials):
            if x and 'j_feu1' in x.name: o.data.materials[i] = bpy.data.materials['TWK_j_blanc']
    for i in range(16): a = 2*pi*i/16+rr_.uniform(-.1, .1); r = rr_.uniform(.40, .45); ball(rr_.uniform(.055, .085), (r*cos(a), r*sin(a), .125), 'j_blanc', sq=(1.4, 1.2, .6), out=0, u=14, v=8)
    if not ouvert: # couronne de Noël sur la trappe
        for i in range(14): a = 2*pi*i/14; ball(.052, (.155*cos(a), .155*sin(a), .26), 'j_feu1' if i % 2 else 'j_feu1c', sq=(1.2, 1, .7), out=.010, u=12, v=8)
        [ball(.026, (.155*cos(a), .155*sin(a), .31), 'j_rouge', out=.006, u=10, v=6) for a in [2*pi*k/5+.3 for k in range(5)]]; [ball(.055, (q*.055, -.165, .31), 'j_rouge', sq=(1.2, .8, .6), out=.010, u=12, v=8) for q in (-1, 1)]
