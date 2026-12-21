exec(open(os_.path.join(os_.environ['TEMP'], 'twk_atelier', 'lib', 'twk_c1.py'), encoding='utf-8').read())

VIL = {23: ('v23tubes', 'v23robot', 'v23alambic', 'v23micro', 'v23adn')}
YAW = dict(v23tubes=-18, v23robot=-16, v23alambic=-8, v23micro=-18, v23adn=0)
_o = dict(bois='metal', coupe='metalf')
OPT = dict(v23tubes=dict(_o, pen=9), v23robot=dict(vivant=True, bas=.21), v23alambic=dict(_o, pen=10, feu=True, coupe='verre2'), v23micro=dict(_o, pen=11), v23adn=dict(_o, pen=13, cote=-1))
def sol(k, c='metal', seg=8): dalle(.88, .10, c, seg); anneau(.80 if seg < 12 else .84, .102, .020, 'or' if k == 3 else 'i_cyan')
def eprouv(x, y, z, r, H, L, bouch='boisc', pe=0):
    n = len(CUR['list']); c0, h0 = L[0]; lathe([(0, 0), (r*.40, r*.08), (r*.74, r*.33), (r*.95, r*.72), (r, r), (r, r+h0), (0, r+h0)], c0, (x, y, z), seg=22); q = z+r+h0
    for c, hh in L[1:]: cyl(r, r, hh, (x, y, q), c, bev=0, seg=22, out=.010); q += hh
    cyl(r, r, z+H-q, (x, y, q), 'verre2', bev=0, seg=22); cyl(r*1.24, r*1.24, r*.36, (x, y, z+H-.02), 'verre2', bev=.015, seg=22)
    if bouch: cyl(r*.86, r*.70, r*.70, (x, y, z+H+r*.28), bouch, bev=.015, seg=18)
    poly([(-.12*r, 0), (.12*r, 0), (.12*r, H*.46), (-.12*r, H*.46)], .008, 'i_blanc', (x-r*.52, y-r*.87, z+H*.50), (pi/2, 0, rad(-30)), out=0)
    for a, b, d in ((.25, .34, .16), (.05, .52, .11), (.40, .62, .13)): ball(r*d, (x+a*r, y-r*.96, z+H*b), 'i_blanc', sq=(1, .4, 1), out=0, u=8, v=6)
    if pe: tourne(CUR['list'][n:], (x, y, z), (0, pe, 0))
def b_v23tubes(k):
    sol(k); w = 1.18 if k == 2 else 1.50; H = 1.10 if k == 2 else 1.28; m = 'acier' if k == 2 else 'or'
    box((w, .52, .10), (0, 0, .15), 'nuit', bev=.02)
    for s in (-1, 1): box((.08, .44, .80), (s*(w/2-.06), 0, .55), m, bev=.015)
    if k == 2: T_ = ((-.26, 'i_rose', 'i_violet', .34), (.26, 'i_cyan', 'i_bleu', .22))
    else: T_ = ((-.46, 'i_rose', 'i_orange', .40), (0, 'i_vert', 'i_vertc', .52), (.46, 'i_cyan', 'i_violet', .30))
    for x, a, b, q in T_: eprouv(x, 0, .20, .17, H, ((a, q), (b, .24)), bouch=None if (k == 3 and x == 0) else 'boisc')
    box((w, .10, .10), (0, -.21, .62), m, bev=.015); box((w, .10, .10), (0, .21, .62), m, bev=.015)
    if k == 3:
        for a, b, d, r in ((0, 0, 1.52, .15), (-.12, -.05, 1.46, .11), (.13, -.04, 1.47, .11), (-.20, -.10, 1.33, .08), (.05, -.14, 1.40, .09)): ball(r, (a, b, d), 'i_vertc', out=.011, u=16, v=10)
        bulles(((-.14, 0, 1.78, .07), (.16, 0, 1.90, .09), (.02, 0, 2.06, .05))); lathe([(0, 0), (.17, 0), (.18, .04), (.06, .26), (.06, .34), (.09, .35), (0, .35)], 'verre2', (.62, -.52, .10), seg=20); lathe([(0, 0), (.175, 0), (.186, .04), (.13, .14), (0, .14)], 'i_orange', (.62, -.52, .10), seg=20, out=0); box((.30, .22, .07), (-.58, -.52, .135), 'i_violet', rot=(0, 0, .3), bev=.01); box((.28, .20, .05), (-.57, -.52, .19), 'papier', rot=(0, 0, .22), bev=.005)
def b_v23robot(k):
    sol(k); cyl(.56, .52, .10, (0, 0, .10), 'nuit', seg=24); anneau(.50, .205, .020, 'n_cyan'); g = robot(.20, .98 if k == 2 else 1.06, 'metal' if k == 2 else 'i_blanc', 'i_orange' if k == 2 else 'or', 'n_cyan', bras=((-.52, -.12, .34), (.52, -.12, .34)) if k == 2 else ((-.56, -.10, .98), (.52, -.14, .40)))
    tube(courbe([(.30, .30, .60), (.62, .42, .50), (.70, .30, .22), (.74, .10, .14)], 5), .030, 'charb', seg=8, out=.009); box((.24, .20, .34), (.72, .06, .27), 'i_rouge', bev=.03); box((.14, .02, .10), (.72, -.05, .34), 'n_vert', bev=0, out=.006)
    if k == 3:
        for s in (-1, 1): cyl(.10, .10, .44, (s*.15, .34, .50), 'i_rouge', seg=16); lathe([(.10, 0), (.05, .10), (0, .14)], 'or', (s*.15, .34, .94), seg=16); flamme((s*.15, .34, .50), .36, rot=(pi, 0, 0))
        engrenage((-.70, -.30, .30), .20, 9, .07); engrenage((-.50, -.46, .22), .13, 8, .06, 'cuivre'); etoile((0, -.27, .60), .07, 'or', .02, out=.006); lampadaire(-.74, .30, .80, l='n_cyan'); lampadaire(.60, .52, .80, l='n_cyan'); poly([(-.17, 0), (.17, 0), (.17, .22), (-.17, .22)], .015, 'n_cyan', (-.74, -.16, 1.36), (pi/2, 0, .2), out=.008); [box((.20-.05*i, .01, .018), (-.75, -.185, 1.41+.05*i), 'i_nuit', rot=(0, 0, .2), bev=0, out=0) for i in range(3)]
def b_v23alambic(k):
    sol(k, 'pierre', 10); x = -.38; anneau(.25, .56, .030, 'acier', loc=(x, 0), out=.010)
    for i in range(3): a = 2*pi*i/3-pi/2+.5; tube([(x+.25*cos(a), .25*sin(a), .56), (x+.34*cos(a), .34*sin(a), .10)], .026, 'acier', seg=8, out=.010)
    cyl(.10, .08, .10, (x, 0, .10), 'charb', seg=16); flamme((x, 0, .20), .56); c = 'verre2' if k == 2 else 'cuivre'
    lathe([(0, 0), (.20, .05), (.33, .20), (.37, .38), (.33, .55), (.20, .70), (.10, .78), (.085, 1.02), (.12, 1.04), (.12, 1.08), (0, 1.08)], c, (x, 0, .56), seg=30)
    if k == 2: lathe([(0, 0), (.205, .05), (.338, .20), (.378, .38), (0, .38)], 'i_violet', (x, 0, .555), seg=30, out=.010); bulles(((x-.10, -.36, .72, .05), (x+.10, -.34, .84, .035)), 'i_lilas')
    else: anneau(.375, .94, .026, 'or', loc=(x, 0)); anneau(.12, 1.34, .022, 'or', loc=(x, 0)); [ball(.028, (x+.36*cos(a), .36*sin(a), 1.02), 'or', out=.006, u=8, v=6) for a in [2*pi*i/10 for i in range(10)]]; cyl(.10, .10, .03, (x+.02, -.345, .92), 'blanc', rot=(pi/2, 0, 0), seg=18, bev=0, out=.010); tube([(x+.02, -.38, .92), (x+.06, -.38, .97)], .010, 'i_rouge', seg=5, out=0)
    P = [(x, 0, 1.62), (x+.06, 0, 1.80), (x+.28, 0, 1.80), (x+.56, 0, 1.50), (x+.80, 0, 1.12), (x+.88, 0, .84)]; tube(courbe(P, 6), .050, 'cuivre' if k == 2 else 'or', seg=12); X = x+.88
    if k == 3:
        tube([(X+.17*cos(a), .17*sin(a)*.9, 1.24-.030*i) for i, a in enumerate([i*.62 for i in range(20)])], .032, 'cuivre', seg=8, out=.010)
    lathe([(0, 0), (.27, 0), (.30, .04), (.12, .42), (.10, .60), (.14, .62), (.14, .66), (0, .66)], 'verre2', (X, 0, .10), seg=26); lathe([(0, 0), (.275, 0), (.306, .04), (.20, .26), (0, .26)], 'i_vert', (X, 0, .098), seg=26, out=.010); bulles(((X-.08, -.26, .22, .04), (X+.07, -.25, .28, .03)), 'i_vertc')
    if k == 3:
        for a, c_ in ((-.06, 'i_rose'), (.12, 'i_jaune')): lathe([(0, 0), (.075, 0), (.075, .14), (.03, .19), (.03, .25), (0, .25)], c_, (a, -.66, .10), seg=16); cyl(.035, .03, .05, (a, -.66, .35), 'boisc', seg=10, bev=0, out=.008)
        box((.34, .26, .07), (-.62, -.60, .135), 'i_bleu', rot=(0, 0, .25), bev=.01); box((.32, .24, .05), (-.61, -.60, .19), 'papier', rot=(0, 0, .18), bev=.005); bulles(((X, 0, 1.0, .06), (X+.10, 0, 1.16, .045)))
def microbe(x, y, z, r, c):
    ball(r, (x, y, z), c, out=.011, u=18, v=12); [ball(r*.20, (x+r*1.08*cos(a)*cos(e), y+r*1.08*sin(a)*cos(e), z+r*1.08*sin(e)), c, out=.009, u=8, v=6) for a, e in [(2*pi*i/8, .15 if i % 2 else .75) for i in range(8)]]; oeil2((x, y, z), r, .36, -.84, .16, .30)
def b_v23micro(k):
    sol(k); g = 'metal' if k == 2 else 'or'; box((.92, .66, .13), (.02, .02, .165), 'nuit', bev=.05); tube(courbe([(.32, .10, .22), (.50, .10, .58), (.42, .10, 1.04), (.10, .10, 1.30)], 6), .095, 'i_blanc', seg=16); cyl(.11, .11, .36, (.46, .28, .62), g, rot=(pi/2, 0, 0), seg=20, bev=.02); box((.56, .44, .06), (.02, .02, .60), 'charb', bev=.015); box((.34, .13, .025), (-.06, -.04, .645), 'n_cyan', rot=(0, 0, .08), bev=0, out=.008); cyl(.09, .13, .12, (-.06, 0, .23), 'i_gris', seg=16); ball(.085, (-.06, 0, .38), 'lampe', out=.009, u=14, v=8)
    n = len(CUR['list']); cyl(.055, .080, .18, (0, 0, 0), g, seg=16); cyl(.13, .13, .10, (0, 0, .16), 'nuit', seg=20); cyl(.105, .105, .62, (0, 0, .25), 'i_blanc', seg=20); cyl(.12, .12, .05, (0, 0, .46), g, seg=20, bev=.008); cyl(.12, .12, .05, (0, 0, .74), g, seg=20, bev=.008); cyl(.085, .13, .16, (0, 0, .87), 'nuit', seg=20); L = CUR['list'][n:]; tourne(L, (0, 0, 0), (0, 20, 0), (-.08, 0, .72)); tube([(.10, .10, 1.28), (.12, .02, 1.22)], .07, 'i_blanc', seg=12)
    cyl(.16, .16, .04, (-.62, -.44, .10), 'verre2', seg=22, bev=.01); microbe(-.62, -.44, .20, .075, 'i_vert')
    if k == 3: microbe(.66, -.52, .26, .15, 'i_rose'); microbe(-.66, .30, .27, .16, 'i_violet'); microbe(-.26, -.70, .18, .08, 'i_orange'); poly([(-.26, 0), (.26, 0), (.26, .36), (-.26, .36)], .05, 'nuit', (.62, .46, .86), (pi/2, 0, -.25), bev=.02); poly([(-.21, .04), (.21, .04), (.21, .32), (-.21, .32)], .01, 'n_cyan', (.61, .405, .86), (pi/2, 0, -.25), out=0); tube([(.66, .48, .10), (.66, .48, .90)], .03, 'acier', seg=8); ball(.07, (.60, .385, 1.05), 'i_rose', sq=(1, .2, 1), out=.005, u=12, v=8)
def b_v23adn(k):
    sol(k, 'metal', 24); cyl(.44, .36, .12, (0, 0, .10), 'nuit', seg=24); anneau(.38, .225, .024, 'n_cyan'); H = 1.36 if k == 2 else 1.72; r = .37 if k == 2 else .42; tr = 1.10 if k == 2 else 1.45; n = 9 if k == 2 else 12; z0 = .32
    for s, c in ((0, 'i_rose'), (pi, 'i_cyan')): P = [(r*cos(2*pi*tr*i/60+s), r*sin(2*pi*tr*i/60+s), z0+H*i/60) for i in range(61)]; tube(P, .050, c if k == 2 else ('or' if s else c), seg=12)
    C = ('i_jaune', 'i_vert', 'i_violet', 'i_orange')
    for i in range(n):
        f = (i+.5)/n; a = 2*pi*tr*f; p = Vector((r*cos(a), r*sin(a), z0+H*f)); q = Vector((-p.x, -p.y, p.z)); m = (p+q)/2; tube([p, m], .034, C[i % 4], seg=8, out=.009); tube([m, q], .034, C[(i+2) % 4], seg=8, out=.009); ball(.078, p, 'i_rose', out=.010, u=12, v=8); ball(.078, q, 'i_cyan' if k == 2 else 'or', out=.010, u=12, v=8)
    if k == 3:
        for t, z, c in ((.40, .86, 'n_jaune'), (-.45, 1.34, 'n_vert')):
            m = Euler((t, .15, 0)).to_matrix(); tube([Vector((0, 0, z))+m@Vector((.62*cos(a), .62*sin(a), 0)) for a in [2*pi*i/44 for i in range(44)]], .016, c, closed=True, seg=6, out=.006)
            for a in (-1.2, 1.4, 3.4): ball(.062, Vector((0, 0, z))+m@Vector((.62*cos(a), .62*sin(a), 0)), 'i_blanc' if a > 1 else 'i_rouge', out=.009, u=12, v=8)
        for s in (-1, 1): cyl(.13, .11, .30, (s*.64, -.38, .10), 'i_blanc', seg=18, bev=.03); cyl(.135, .135, .05, (s*.64, -.38, .26), 'i_vert' if s > 0 else 'i_violet', seg=18, bev=.01, out=.008)
