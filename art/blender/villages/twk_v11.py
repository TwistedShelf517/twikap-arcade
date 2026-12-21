import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {11: ('v11chapiteau', 'v11manege', 'v11sucette', 'v11russe', 'v11ballons')}
YAW = dict(v11chapiteau=0, v11manege=0, v11sucette=-12, v11russe=-16, v11ballons=0)
OPT = dict(v11chapiteau=dict(pen=9, coupe='boisc'), v11manege=dict(pen=9, coupe='boisc'), v11sucette=dict(pen=17, coupe='i_rose'), v11russe=dict(pen=6, coupe='metalf', bois='metalf', bas=.05), v11ballons=dict(pen=12, coupe='boisc'))
def sol(k): rond(k, r=.98); lathe([(0, .125), (.70, .125), (.74, .09), (0, .09)], 'gresc', seg=36)
def b_v11chapiteau(k):
    sol(k)
    if k == 2: chapiteau(.70, 1.36, 'i_rouge', 'blanc', (0, .06, .11)); [lampadaire(x, -.66, .36, 'charb', .06) for x in (-.40, .40)]
    else:
        for x in (-.60, .60): chapiteau(.32, .82, 'i_bleu', 'i_jaune', (x, .14, .09), drap='i_rouge', porte='i_rouge')
        chapiteau(.62, 1.62, 'i_rouge', 'blanc', (0, -.04, .11)); etoile((0, -.80, .86), .16, 'i_jaune', .05); [ball(.05, (.70*cos(a), -.04+.70*sin(a), .80), 'lampe', out=.007, u=10, v=8) for a in [-2.9+.32*i for i in range(9)]]; [lampadaire(x, -.72, .40, 'or', .06) for x in (-.34, .34)]; [ballon_((x, y, 1.02+q), .10, c, (x*.98, y, .12)) for x, y, q, c in ((-.84, -.36, .0, 'i_rose'), (-.70, -.46, .16, 'i_cyan'), (.84, -.36, .0, 'i_vert'), (.70, -.46, .16, 'i_orange'))]
def b_v11manege(k):
    sol(k); R0 = .74; cyl(R0, R0*.97, .12, (0, 0, .11), 'i_rose' if k == 2 else 'i_violet', seg=36, bev=.02); anneau(R0*.99, .22, .024, 'or', n=40); [ball(.030, (R0*.99*cos(a), R0*.99*sin(a), .165), 'lampe', out=.005, u=8, v=6) for a in [2*pi*i/20 for i in range(20)]]; H_ = .82 if k == 2 else .84; raye([(.20, 0), (.20, H_)], ('blanc', 'i_rouge'), 4, (0, 0, .23), sub=5, tors=2.2); n = 5 if k == 2 else 6; C = ('i_bleu', 'i_vert', 'i_orange', 'i_rouge', 'i_cyan', 'i_violet')
    for i in range(n): a = 2*pi*i/n-1.95; x, y = .53*cos(a), .53*sin(a); tube([(x, y, .23), (x, y, .23+H_)], .018, 'or', seg=8, out=.007); poney((x, y, .60+.07*sin(i*2.4)), .26, 'blanc' if i % 2 == 0 else 'poilr', ('i_rose', 'i_jaune', 'i_cyan')[i % 3], C[i], a+pi/2)
    z = .23+H_
    def toit_(r, z, h, c1, c2): raye([(r*.98, -.10), (r, 0), (r*.60, h*.40), (r*.22, h*.78), (.03, h)], (c1, c2), 10, (0, 0, z), angle=40); [ball(r*.13, (r*1.0*cos(a), r*1.0*sin(a), z-.10), 'or', sq=(1, 1, .8), out=.008, u=10, v=6) for a in [2*pi*(i+.5)/20 for i in range(20)]]
    if k == 2: toit_(.84, z, .52, 'i_rouge', 'blanc'); ball(.06, (0, 0, z+.54), 'or', out=.010); flanc(0, 0, z+.54, .26, 'i_jaune', .20)
    else: toit_(.86, z, .40, 'i_rose', 'blanc'); raye([(.36, 0), (.36, .26)], ('i_violet', 'i_jaune'), 8, (0, 0, z+.22), sub=3); [ball(.036, (.365*cos(a), .365*sin(a), z+.36), 'lampe', out=.005, u=8, v=6) for a in [2*pi*i/12 for i in range(12)]]; toit_(.46, z+.48, .40, 'i_rose', 'blanc'); ball(.07, (0, 0, z+.90), 'or', out=.010); flanc(0, 0, z+.92, .20, 'i_jaune', .20); [flanc(s*.86, -.10, .06, .50, c, .18) for s, c in ((-1, 'i_cyan'), (1, 'i_vert'))]
def b_v11sucette(k):
    sol(k)
    if k == 2: cyl(.30, .26, .14, (0, 0, .11), 'blanc', seg=20, bev=.03); sucette((0, 0, 1.16), .52, ('i_rose', 'blanc'), .95); canne(-.52, -.26, .10, .50, .040, 1); [ball(.085, (x, y, .16), c, out=.009) for x, y, c in ((.46, -.40, 'i_cyan'), (.62, -.28, 'i_jaune'))]
    else:
        cyl(.40, .36, .16, (0, 0, .11), 'cremer', seg=24, bev=.03); [ball(.045, (.36*cos(a), .36*sin(a), .28), c, out=.006, u=10, v=8) for a, c in [(-pi+pi*(i+.5)/9, ('i_rose', 'i_cyan', 'i_jaune')[i % 3]) for i in range(9)]]; sucette((0, .04, 1.36), .64, ('i_rose', 'blanc', 'i_jaune', 'i_cyan'), 1.15, 1.5)
        for q in (-1, 1): ball(.17, (q*.17, -.07, .66), 'i_rouge', sq=(1.15, .5, .72), rot=(0, -q*.35, 0), out=.011); poly([(0, 0), (q*.10, -.30), (q*.22, -.26), (q*.08, 0)][::q], .03, 'i_rouge', (0, -.08, .62), (pi/2, 0, 0), out=.009)
        ball(.075, (0, -.13, .66), 'i_rouge', out=.009); sucette((-.60, -.16, .74), .24, ('i_cyan', 'blanc'), .62, 1.8, e=.09); sucette((.62, -.14, .66), .24, ('i_violet', 'i_jaune'), .55, 1.8, e=.09); canne(-.44, -.50, .08, .46, .036, -1); canne(.46, -.50, .08, .46, .036, 1); [lathe([(0, 0), (.07, .01), (.10, .06), (.08, .13), (0, .17)], c, (x, y, .08), seg=14, out=.009) for x, y, c in ((-.16, -.70, 'i_vert'), (.02, -.76, 'i_rouge'), (.20, -.70, 'i_orange'))]
def b_v11russe(k):
    sol(k)
    if k == 2: C = [(-.78, -.12, .34), (-.50, -.46, .30), (.0, -.52, .52), (.50, -.44, .30), (.80, -.06, .52), (.56, .38, 1.02), (.06, .46, 1.26), (-.46, .38, .92)]
    else:
        L = [(.02+.36*sin(a), -.50+.16*a/(2*pi), .64-.40*cos(a)) for a in [2*pi*i/10 for i in range(11)]]; C = [(-.84, -.06, .52), (-.66, -.40, .26)]+L+[(.62, -.30, .24), (.88, .02, .56), (.62, .42, 1.30), (.10, .50, 1.76), (-.44, .42, 1.24)]
    n = len(C); Q = [Vector(p) for p in C]; P = []
    for i in range(n):
        a, b, c, d = Q[(i-1) % n], Q[i], Q[(i+1) % n], Q[(i+2) % n]
        for j in range(6): t = j/6; P.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    F = rails(P, .060, 'i_rouge' if k == 2 else 'i_jaune', 'metalf', True, True, 2, .12, .022, 'blanc'); m = len(P)
    for j, (o, c) in enumerate(((0, 'i_jaune' if k == 2 else 'i_rouge'), (-3, 'i_bleu'), (-6, 'i_vert'))+(((-9, 'i_violet'),) if k == 3 else ())): wagon(F[((2*6+3 if k == 2 else 7*6+0)+o) % m], 1.15, c, True, ('i_peau', 'poil', 'i_peau', 'poilb')[j])
    box((.40, .26, .22), (-.42, -.0, .22), 'i_bleu', bev=.02); raye([(.30, 0), (.03, .20)], ('i_rouge', 'blanc'), 6, (-.42, -.0, .33), sub=3)
    if k == 3: [flanc(x, y, z, .28, c, .18) for x, y, z, c in ((.10, .50, 1.80, 'i_rouge'),)]; [ballon_((x, y, .82+q), .10, c, (x, y, .12)) for x, y, q, c in ((.80, -.46, 0, 'i_rose'), (.90, -.36, .16, 'i_cyan'))]; [lampadaire(x, -.80, .34, 'or', .05) for x in (-.36, .36)]; etoile((.02, -.46, .64), .15, 'n_jaune', .04, out=.007)
def b_v11ballons(k):
    sol(k)
    if k == 2: cadeau(0, 0, .11, .42, 'i_violet', 'i_jaune', .3); [ballon_((x, y, z), .22, c, (0, 0, .50)) for x, y, z, c in ((-.42, .04, 1.28, 'i_rouge'), (.42, .02, 1.32, 'i_bleu'), (-.16, .10, 1.62, 'i_jaune'), (.20, .12, 1.70, 'i_vert'), (.02, -.10, 1.24, 'i_rose'))]
    else:
        z = .80; raye([(.10, 0), (.24, .13), (.50, .44), (.60, .74), (.54, 1.02), (.32, 1.22), (.08, 1.30), (0, 1.31)], ('i_rouge', 'i_orange', 'i_jaune', 'i_vert', 'i_cyan', 'i_violet'), 12, (0, .04, z), sub=3, gonfle=.035, angle=70); anneau(.125, z+.02, .024, 'or', loc=(0, .04)); box((.36, .36, .24), (0, .04, .40), 'boisc', bev=.03); [box((.38, .38, .03), (0, .04, .33+.08*i), 'bois', bev=.004, out=0) for i in range(3)]; anneau_ = [(-.18, -.14), (.18, -.14), (.18, .22), (-.18, .22)]; tube([(x, y, .53) for x, y in anneau_], .030, 'brun', closed=True, seg=8, out=.009); [tube([(x*.95, .04+(y-.04)*.95, .54), (x*.62, .04+(y-.04)*.62, z+.05)], .010, 'corde', seg=5, out=.005) for x, y in anneau_]
        singe_ = perso; H, t = perso(.34, .46, 'i_bleu', 'encre', 'i_peau', x=.0, y=.02, bras=((-.40, -.20, .62), (.44, -.10, .92))); ball(t*1.04, H+Vector((0, .02, t*.20)), 'boisf', sq=(1, .95, .88), out=.009); [tube([(s*.17, -.10, .40), (s*.62, -.46, .12)], .010, 'corde', seg=5, out=.004) for s in (-1, 1)]; [ball(.07, (x, y, .16), 'gresf', sq=(1, 1, .8), out=.009) for x, y in ((-.62, -.46), (.62, -.46), (-.50, -.52))]
        for x, y, q, c in ((-.78, .0, 1.00, 'i_rose'), (-.66, -.14, .78, 'i_jaune'), (.78, .0, 1.04, 'i_cyan'), (.68, -.14, .80, 'i_vert')): ballon_((x, y, q), .15, c, (x*.96, y, .10))
        [etoile((x, .0, zz), q, 'i_jaune', .03, out=.007) for x, zz, q in ((-.76, 1.70, .09), (.78, 1.62, .08))]
