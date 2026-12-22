# v3 — Lézard et Snake, vus de dessus (tête vers la droite de l'image) ; 1 unité = 1 case
lib('jeux_0.py')
_m0 = mats_v
def mats_v():
    _m0(); G = dict(gloss=.40); GG = dict(gloss=.7)
    for n, c, k in (('liz', '#44c94c', G), ('lizc', '#b4f068', G), ('lizf', '#229443', G), ('crete', '#ffcf2e', G), ('lizp', '#ff9a3c', G), ('sna', '#34c653', GG), ('snac', '#a5ec5c', GG), ('snaf', '#1d8f45', G), ('mortg', '#a7b0b0', G), ('mortc', '#cfd6d2', G), ('mortf', '#747f80', {}), ('mou', '#4a3f68', GG), ('mouc', '#7f6fb0', G), ('oeilm', '#ff3b4a', GG), ('ailm', '#dff4ff', dict(gloss=.6)), ('ailmf', '#a9d4f5', {}),
                    ('tsol', '#9c6338', {}), ('tsolf', '#74452a', {}), ('tsolc', '#c48a5a', {}), ('caib', '#b6a894', {}), ('roca', '#aaa6b4', dict(vcol=True)), ('rocb', '#b8a792', dict(vcol=True)), ('mous', '#6cc24a', {}), ('mousc', '#96dc62', {}), ('pomr', '#f2303a', GG), ('pomv', '#8ddc3c', GG), ('pomo', '#ffc52e', GG), ('feu1', '#4fbf4a', {}), ('feu1c', '#8fe05e', {}), ('feu1f', '#2f9440', {}), ('plm', '#ffffff', {}), ('plr', '#ff8fc0', {}), ('plb', '#8fb4ff', {}), ('bois2', '#c88a4a', {}), ('bois2f', '#8f5a2a', {})): toon('j_'+n, c, **{**dict(var=.012, rvar=0), **k})
    toon('j_trou', '#1a0d18', var=0, rvar=0, glow=1.)
X_ = (0, pi/2, 0)  # axe d'une forme tournée : vers la droite de l'image
def boudin(r, sqz, c, L=3., prof=None):
    n = 48; pr = [(r*(prof(-L/2+L*i/n) if prof else 1), -L/2+L*i/n) for i in range(n+1)]; o = lathe(pr, c, (0, 0, 0), X_, seg=40, angle=80, out=.018); etire(o, lambda x, y, z: (x*sqz, y, z)); return o
def peau_lezard():
    # une case de dos : se raccorde à elle-même
    f = lambda x: 1+.018*cos(4*pi*x); boudin(.315, .78, 'j_liz', 3., f)
    for k in (-1, 0, 1):
        for i in range(2):
            x = k-.25+.5*i
            for q in (-1, 1): ball(.075, (x, q*.205, .165), 'j_lizf', sq=(1.35, .85, .35), rot=(-q*.75, 0, 0), out=0, u=16, v=8); ball(.040, (x+.25, q*.235, .135), 'j_lizc', sq=(1.2, .9, .4), rot=(-q*.85, 0, 0), out=0, u=12, v=8)
        for i in range(4): x = k-.375+.25*i; ball(.085, (x, 0, .235), 'j_crete', sq=(1.12, .62, .42), out=.010, u=14, v=8)
def tete_lezard(ferme=False):
    b = ball(1., (.05, 0, .02), 'j_liz', sq=(.46, .375, .27), u=40, v=24, out=.018); etire(b, lambda x, y, z: (x+.03*(x > 0)*x, y*(1-.17*max(0, x/.46)**1.6), z))
    m = ball(1., (.30, 0, .10), 'j_lizc', sq=(.20, .185, .165), u=26, v=14, out=0); [ball(.020, (.445, q*.062, .185), 'j_lizf', sq=(1.2, .9, .6), out=0, u=10, v=6) for q in (-1, 1)]
    for x, r in ((-.32, .075), (-.13, .080), (.04, .062)): ball(r, (x, 0, .245+.055*(1-abs(x+.05)*1.6)), 'j_crete', sq=(1.12, .66, .42), out=0, u=16, v=8)
    for q in (-1, 1):
        ball(.050, (-.22, q*.245, .16), 'j_lizf', sq=(1.3, .9, .4), rot=(-q*.75, 0, 0), out=0, u=14, v=8); ball(.040, (.27, q*.170, .175), 'j_joue', sq=(1.1, .8, .4), rot=(-q*.5, 0, 0), out=0, u=12, v=8)
        ball(.176, (.075, q*.232, .185), 'j_lizf', out=.018, u=26, v=16)
        if ferme: ball(.150, (.085, q*.236, .225), 'j_liz', out=0, u=24, v=14); tube([(.00, q*.236, .372), (.085, q*.250, .388), (.17, q*.236, .372)], .020, 'j_noir', seg=8, out=0)
        else: ball(.142, (.090, q*.236, .275), 'j_blanc', sq=(1, 1, .86), out=0, u=26, v=16)
def patte():
    # patte avant côté bas de l'image (y < 0) ; articulation à l'origine
    tube(courbe([(0, .06, 0), (.03, -.13, .03), (.12, -.24, .02), (.19, -.33, -.03)], 5), [.090-.0022*i for i in range(16)], 'j_liz', seg=14, out=.018)
    c = Vector((.205, -.345, -.03)); ball(.075, c, 'j_liz', sq=(1.1, 1, .7), out=.016, u=16, v=10)
    for a in (-100, -58, -16, 24): d = Vector((cos(rad(a)), sin(rad(a)), 0)); tube([c, c+d*.115], [.032, .026], 'j_liz', seg=10, out=.014); ball(.036, c+d*.125, 'j_crete', out=.012, u=12, v=8)
def mouche(i):
    # mouche de face, un peu de dessus ; 3 positions d'ailes
    a = (30, 2, -26)[i]
    for q in (-1, 1):
        n = len(CUR['list']); ball(1., (q*.34, .10, .06), 'j_ailm', sq=(.36, .19, .035), u=26, v=12, out=.022); tube([(q*.06, .06, .10), (q*.30, .11, .105), (q*.58, .12, .09)], [.012, .014, .004], 'j_ailmf', seg=6, out=0); tourne(CUR['list'][n:], (0, .05, .05), (0, -q*(20, 4, 24)[i], q*a))
    ball(1., (0, .13, 0), 'j_mou', sq=(.235, .32, .22), u=26, v=16, out=.022)
    for y in (.17, .30): anneau(.232*math.sqrt(max(.02, 1-((y-.13)/.34)**2)), 0, .016, 'j_mouc', n=26, out=0); o = CUR['list'][-1]; o.rotation_euler = (pi/2, 0, 0); o.location = (0, y, 0)
    ball(.20, (0, -.14, .02), 'j_mou', sq=(1.05, .9, .9), u=24, v=14, out=.022)
    for q in (-1, 1): ball(.135, (q*.125, -.235, .085), 'j_oeilm', sq=(1, .9, 1.05), u=20, v=14, out=.018); ball(.038, (q*.125-.045, -.300, .165), 'j_blanc', out=0, u=10, v=8); tube([(q*.05, -.24, .19), (q*.10, -.31, .29)], .014, 'j_mou', seg=6, out=.008)
    for q in (-1, 1): [tube([(q*.14, y, -.12), (q*.27, y-.05, -.16), (q*.31, y-.10, -.25)], .020, 'j_mou', seg=6, out=.008) for y in (.02, .18)]
def rocher_h(v):
    # gros caillou des prés, avec mousse
    rr_ = random.Random(23+v*5); c = 'j_roca' if v % 2 == 0 else 'j_rocb'; sq = ((1.06, .92, .80), (.96, 1.0, .86), (1.08, .90, .74), (1., .95, .92))[v]; g = lambda d: .26*noise_(d*1.3+Vector((v*2.3+.7, 1.9*v, .4)))+.07*noise_(d*3.3+Vector((v, 2.*v, 1.3))); C = [(Vector((rr_.uniform(-.5, .6), rr_.uniform(-.9, -.2), rr_.uniform(.0, .8))).normalized(), rr_.uniform(.12, .20)) for _ in range(3)]
    n = len(CUR['list']); rocheux(.44, 4, C, g, .07, .012, sq, .72, c, .022)
    for i in range(4 if v != 1 else 2):
        a = rr_.uniform(0, 6.28); t = rr_.uniform(.05, .55); d = Vector((cos(a)*t, sin(a)*t*.8+.25, .9)).normalized(); r = .44*(1+g(d)); p = Vector((d.x*r*sq[0], d.y*r*sq[1], d.z*r*sq[2])); ball(rr_.uniform(.09, .15), p, 'j_mous' if i % 2 else 'j_mousc', sq=(1.25, 1., .36), rot=d.to_track_quat('Z', 'Y').to_euler(), out=.012, u=18, v=8)
    if v == 2: p = Vector((.20, -.10, .30)); [ball(.040, p+Vector((.055*cos(k*1.257), .055*sin(k*1.257), .03)), 'j_plm', sq=(1, 1, .5), out=.008, u=10, v=6) for k in range(5)]; ball(.032, p+Vector((0, 0, .055)), 'j_jaune', out=0, u=10, v=6)
def terrier(ouvert=True):
    rr_ = random.Random(4); lathe([(.50, -.02), (.475, .07), (.41, .145), (.345, .150), (.312, .10), (.300, 0), (.300, -.30)], 'j_tsol', seg=44, out=.020); cyl(.302, .302, .02, (0, 0, -.16), 'j_trou', seg=36, bev=0, out=0); lathe([(.302, .05), (.290, 0), (.285, -.16)], 'j_tsolf', seg=40, out=0)
    for i in range(13): a = 2*pi*i/13+rr_.uniform(-.1, .1); r = rr_.uniform(.41, .47); ball(rr_.uniform(.045, .085), (r*cos(a), r*sin(a), .09), 'j_tsolc' if i % 3 == 0 else 'j_tsol', sq=(1.2, 1., .7), out=.012, u=14, v=8)
    for a, s in ((200, 1.), (338, .9), (28, .8), (150, .75)):
        x, y = .49*cos(rad(a)), .49*sin(rad(a)); [cyl(.034*s, .002, .20*s, (x+k*.045*s, y, 0), ('j_feu1', 'j_feu1c', 'j_feu1f')[(k+1) % 3], rot=(-.1, k*.42, 0), seg=8, bev=0, out=.012) for k in (-1, 0, 1)]
    if not ouvert:
        n = len(CUR['list'])
        for i in range(5): y = -.235+.1175*i; L = 2*math.sqrt(.345**2-y*y*.98); box((L, .108, .05), (0, y, .175), 'j_bois2', bev=.014, out=.014)
        for x in (-.15, .15): box((.075, .56, .035), (x, 0, .215), 'j_bois2f', bev=.010, out=.012); [ball(.018, (x, y, .238), 'j_acier', out=.006, u=8, v=6) for y in (-.21, 0, .21)]
        tube([(.034*cos(a)+0, -.02+.05*sin(a), .245) for a in [2*pi*i/16 for i in range(16)]], .016, 'j_acierf', closed=True, seg=8, out=.010)
def peau_serpent():
    boudin(.405, .80, 'j_sna', 3.)
    for k in (-1, 0, 1):
        o = lathe([(.408, -.235), (.4135, -.20), (.4135, .20), (.408, .235)], 'j_snac', (k, 0, 0), X_, seg=40, angle=80, out=0); etire(o, lambda x, y, z: (x*.80, y, z)); ball(.12, (k+.5, 0, .30), 'j_snaf', sq=(1.05, .80, .22), out=0, u=18, v=8); [ball(.055, (k+.5, q*.245, .235), 'j_snaf', sq=(1.2, .9, .3), rot=(-q*.75, 0, 0), out=0, u=12, v=8) for q in (-1, 1)]
def tete_serpent(mort=False):
    c, cc, cf = ('j_mortg', 'j_mortc', 'j_mortf') if mort else ('j_sna', 'j_snac', 'j_snaf'); b = ball(1., (.04, 0, .04), c, sq=(.62, .53, .40), u=40, v=24, out=.022); etire(b, lambda x, y, z: (x, y*(1-.20*max(0, x/.62)**1.5), z)); ball(1., (.36, 0, .16), cc, sq=(.27, .30, .25), u=26, v=14, out=0)
    [ball(.030, (.565, q*.10, .29), cf, sq=(1.1, 1., .5), out=0, u=10, v=6) for q in (-1, 1)]; ball(.13, (-.28, 0, .40), cf, sq=(1.2, .75, .25), out=0, u=16, v=8)
    for q in (-1, 1):
        ball(.225, (.10, q*.285, .33), 'j_blanc', out=.020, u=26, v=16)
        if mort: [tube([(.10-.10, q*.285-.10*s_, .565), (.10+.10, q*.285+.10*s_, .565)], .034, 'j_noir', seg=8, out=0) for s_ in (-1, 1)]
        else: ball(.125, (.175, q*.275, .475), 'j_noir', sq=(1.05, 1., .62), out=0, u=18, v=10); ball(.045, (.140, q*.275+.045, .560), 'j_blanc', out=0, u=10, v=6)
def pomme(i):
    c = ('j_pomr', 'j_pomv', 'j_pomo')[i]; lathe([(0, .16), (.07, .10), (.22, .02), (.40, .06), (.52, .24), (.555, .46), (.50, .70), (.37, .86), (.22, .90), (.10, .83), (0, .74)], c, seg=40, angle=80, out=.030)
    tube(courbe([(0, 0, .74), (.02, 0, .93), (.09, 0, 1.10)], 4), .042, 'j_bois2f', seg=8, out=.020); L = ball(1., (.29, -.02, 1.02), 'j_feu1', sq=(.24, .125, .035), rot=(.35, -.30, .25), u=20, v=10, out=.022); ball(1., (.29, -.045, 1.045), 'j_feu1c', sq=(.16, .055, .030), rot=(.35, -.30, .25), u=16, v=8, out=0)
    ball(.115, (-.30, -.30, .72), 'j_blanc', sq=(.8, .35, 1.25), rot=(-.5, .55, .7), out=0, u=16, v=10); ball(.045, (-.40, -.33, .48), 'j_blanc', sq=(1, .5, 1.2), out=0, u=10, v=8)
def deco(k):
    rr_ = random.Random(3)
    if k == 'touffe': [cyl(.075, .004, h, (x, y, 0), ('j_feu1', 'j_feu1c', 'j_feu1f')[i % 3], rot=(-.25, a, 0), seg=10, bev=0, out=.022) for i, (x, y, h, a) in enumerate(((-.17, .04, .50, -.60), (.17, .04, .52, .55), (0, .07, .72, 0), (-.09, -.03, .56, -.26), (.10, -.04, .58, .30)))]
    elif k in ('fb', 'fr', 'fl'):
        c = {'fb': 'j_plm', 'fr': 'j_plr', 'fl': 'j_plb'}[k]; [cyl(.050, .004, .34, (.14*q, .05, 0), 'j_feu1', rot=(-.2, q*.8, 0), seg=8, bev=0, out=.020) for q in (-1, 1)]
        for i in range(6): a = 2*pi*i/6; ball(.155, (.215*cos(a), .215*sin(a), .28), c, sq=(1.25, .85, .32), rot=(0, 0, a), out=.022, u=18, v=10)
        ball(.125, (0, 0, .32), 'j_jaune', sq=(1, 1, .7), out=.016, u=16, v=10)
    elif k == 'trefle':
        for i in range(3): a = 2*pi*i/3+pi/2; m = Vector((.20*cos(a), .20*sin(a), .10)); [ball(.14, m+Vector((-.075*s_*sin(a)+.045*cos(a), .075*s_*cos(a)+.045*sin(a), 0)), 'j_feu1', sq=(1, 1, .35), out=.020, u=16, v=8) for s_ in (-1, 1)]; ball(.055, m, 'j_feu1c', sq=(1.6, .6, .5), rot=(0, 0, a), out=0, u=10, v=6)
    elif k == 'champi':
        lathe([(0, 0), (.15, 0), (.13, .14), (.12, .32), (0, .34)], 'j_os', seg=20, out=.024); lathe([(0, .26), (.34, .24), (.40, .32), (.33, .48), (.18, .58), (0, .61)], 'j_rouge', seg=30, out=.024); [ball(.075, (x, y, z), 'j_blanc', sq=(1, 1, .5), out=0, u=14, v=8) for x, y, z in ((-.16, -.14, .52), (.10, -.22, .48), (.20, .02, .53), (-.05, .14, .59), (-.28, .05, .44))]
    elif k == 'caillou': rocheux(.30, 4, [], lambda d: .22*noise_(d*1.4+Vector((2., 1., 3.))), 0, 0, (1.2, .95, .7), 1, 'j_roca', .024); [ball(r, (x, y, 0), 'j_caib', sq=(1.2, 1, .7), out=.022, u=18, v=12) for x, y, r in ((.42, -.10, .13), (-.36, -.18, .10))]
