exec(open(os_.path.join(os_.environ['TEMP'], 'twk_atelier', 'lib', 'twk_c1.py'), encoding='utf-8').read())

VIL = {29: ('v29mont', 'v29yoga', 'v29bambou', 'v29the', 'v29panda')}
YAW = dict(v29mont=0, v29yoga=-8, v29bambou=-14, v29the=-20, v29panda=-10)
OPT = dict(v29mont=dict(pen=4, coupe='pierref'), v29yoga=dict(vivant=True), v29bambou=dict(pen=11, bois='bambou'), v29the=dict(pen=9, bois='bambou'), v29panda=dict(vivant=True))
def mats_v(): toon('v29_mousse', '#7fb356', var=.07, scale=6.); toon('v29_torii', '#e2452f', var=.04, gloss=.3); toon('v29_the', '#9fd04a', var=0, rvar=0, gloss=.4)
def sol(k):
    dalle(.90, .10, 'v29_mousse', 28)
    if k == 3: anneau(.86, .10, .024, 'or')
def cerisier(x, y, z, hh, r): arbre((x, y, z), hh, r, 'ceris', 'cerisf', 'boisf')
def galets(P):
    for x, y, r in P: ball(r, (x, y, .10+r*.35), 'pierre', sq=(1.2, 1, .55), out=.010, u=14, v=8)
def b_v29mont(k):
    sol(k); hh = 1.36 if k == 2 else 1.56; montagne(.76, hh, 'v29_roc' if False else 'poilg', 'neige', .56, 1.7, rug=.14, loc=(0, .10, .06)); montagne(.40, .62, 'poilgf', 'neige', .80, 3.1, rug=.16, loc=(-.52, .22, .06)); montagne(.36, .52, 'poilgf', 'neige', .85, 5.2, rug=.16, loc=(.56, .18, .06))
    nuage((-.44, -.34, .74), .40); nuage((.46, -.30, .92), .44); [sapin((x, y, .08), q, .15, 'feuilf') for x, y, q in ((-.70, -.26, .46), (-.52, -.50, .40), (.72, -.24, .44))]
    if k == 3:
        poly([(-.075, 0), (.075, 0), (.050, .46), (.035, .92), (-.035, .92), (-.050, .46)], .03, 'ciel', (.02, -.60, .12), (rad(90-24), 0, 0), out=.009); [ligne_([(.02+a, -.655+.02, .16), (.02+a*.6, -.30, .86)], .008, 'blanc') for a in (-.03, .03)]; lathe([(0, .03), (.26, .03), (.30, 0), (0, 0)], 'eau', (.02, -.64, .10), seg=26, out=.010); [ball(.05, (.02+a, -.66, .16), 'mousse', out=0, u=10, v=8) for a in (-.08, 0, .08)]
        for s in (-1, 1): tube([(-.48+s*.15, -.62, .08), (-.48+s*.13, -.62, .58)], .032, 'v29_torii', seg=10, out=.010)
        box((.40, .05, .05), (-.48, -.62, .44), 'v29_torii', bev=.008, out=.010); tube(courbe([(-.78, -.62, .64), (-.62, -.62, .59), (-.48, -.62, .58), (-.34, -.62, .59), (-.18, -.62, .64)], 4), .040, 'v29_torii', seg=8, out=.010); cerisier(.56, -.52, .08, .60, .17); nuage((-.10, -.16, 1.24), .34); etoile((0, .10, hh+.24), .11, 'or', .04, out=.009)
def b_v29yoga(k):
    sol(k); z = .10 if k == 2 else .30
    if k == 3: lathe([(0, 0), (.56, 0), (.60, .05), (.52, .10), (0, .10)], 'marbre', (0, 0, .10), seg=30); anneau(.57, .20, .020, 'or'); cyl(.36, .30, .12, (0, 0, .20), 'marbre', seg=26)
    for n, q, e, c, s in ((10, .50, .22, 'cerisf', .27), (9, .36, .62, 'ceris', .25)):
        for i in range(n): a = 2*pi*(i+.5*(n == 9))/n-pi/2; ball(s, (q*cos(a), q*sin(a), z+.10+(.05 if n == 9 else 0)), c, sq=(1.0, .56, .22), rot=(Euler((0, 0, a)).to_matrix()@Euler((0, -e, 0)).to_matrix()).to_euler(), out=.010, u=16, v=10)
    cyl(.34, .36, .10, (0, 0, z+.10), 'i_vertc', seg=26); z += .20+(0 if k == 2 else .10); h1 = 'i_violet' if k == 2 else 'or'; pe = 'i_peau'; b = 'turq'
    for s in (-1, 1): tube(courbe([(s*.12, .06, z+.12), (s*.40, -.06, z+.10), (s*.30, -.28, z+.08), (-s*.06, -.32, z+.09)], 5), .094, b, seg=12); ball(.085, (-s*.13, -.33, z+.09), pe, sq=(1.35, .9, .8), out=.010, u=14, v=8); tube([(s*.15, .02, z+.50), (s*.32, -.03, z+.36), (s*.37, -.16, z+.21)], .062, 'blanc' if k == 2 else 'i_orange', seg=12); ball(.072, (s*.37, -.18, z+.20), pe, out=.010, u=14, v=10)
    lathe([(0, 0), (.20, 0), (.21, .12), (.195, .32), (.13, .48), (0, .52)], 'blanc' if k == 2 else 'i_orange', (0, .03, z+.07), seg=26); H = Vector((0, .01, z+.57+.26*.88)); ball(.285, H+Vector((0, .055, .05)), 'poiln', sq=(1, .92, 1), u=24, v=16); tete_(H, .265, pe, dort=True); [ball(.10, H+Vector((a, -.17, c)), 'poiln', sq=(1.3, .5, .7), rot=(0, r_, 0), out=.008, u=12, v=8) for a, c, r_ in ((-.12, .195, -.4), (.10, .205, .35))]; ball(.12, H+Vector((0, .05, .345)), 'poiln', u=16, v=10); anneau(.075, H.z+.27, .022, 'i_rose' if k == 2 else 'or', loc=(H.x, H.y+.05), out=.006); galets(((-.70, -.34, .10), (.68, -.42, .09)))
    if k == 3:
        bague(H+Vector((0, .22, .04)), (0, 1, 0), .46, .026, 'or', n=36, out=.009, seg=8)
        for i, (x, zz) in enumerate(((-.66, 1.02), (.66, 1.12), (-.58, 1.44), (.56, 1.52))): ball(.075-.008*i, (x, .06, zz), 'pierre', sq=(1.2, 1, .75), out=.010, u=12, v=8)
        n0 = len(CUR['list']); cerisier(-.66, .44, .08, 1.0, .24); cerisier(.68, .42, .08, .88, .22); decor(n0); bougie(-.62, -.56, .10, .18); bougie(-.48, -.68, .10, .12); bougie(.60, -.58, .10, .20)
def b_v29bambou(k):
    sol(k); S = ((-.40, .16, 1.62), (-.12, .30, 1.86), (.20, .20, 1.70), (.46, .30, 1.44), (-.60, .34, 1.30)) if k == 2 else ((-.44, .16, 1.70), (-.16, .32, 1.96), (.16, .22, 1.84), (.44, .32, 1.62), (-.66, .34, 1.42), (.68, .20, 1.30), (.0, .46, 1.50))
    for i, (x, y, q) in enumerate(S):
        bamboo((x, y, .08), (x+.05*(-1)**i, y, q), .058 if i < 4 else .048, 'bambouv', 6)
        for j, (f, a) in enumerate(((.98, .4), (.98, 2.5), (.94, 4.6), (.80, -.6), (.76, 3.6), (.60, .2 if i % 2 else 3.0))): feuille((x+.05*(-1)**i*f, y, .08+(q-.08)*f), a+i, .30, .052, 'feuil' if (i+j) % 2 else 'feuilc', .55, .20)
    C = ('i_rose', 'i_jaune', 'i_cyan', 'i_orange', 'i_violet', 'papier')
    for i, (x, y, z) in enumerate(((-.50, .02, 1.16), (-.24, .10, 1.40), (.06, .08, 1.24), (.32, .06, 1.42), (-.36, .02, .84), (.18, .06, .90))[:4 if k == 2 else 6]): tube([(x, y, z+.13), (x, y+.05, z+.34)], .007, 'corde', seg=5, out=.004); box((.12, .018, .28), (x, y, z), C[i], rot=(0, .12*(-1)**i, .1), bev=.004, out=.009); box((.05, .006, .16), (x, y-.012, z), 'encre' if i == 5 else 'papier', rot=(0, .12*(-1)**i, .1), bev=0, out=0)
    galets(((-.62, -.30, .13), (-.40, -.48, .09), (.62, -.20, .11)))
    if k == 2: herbe(.30, -.50, .09, 1.3); herbe(-.10, -.62, .09, 1.1)
    else:
        lathe([(0, .02), (.40, .02), (.44, 0), (0, 0)], 'eau', (.16, -.46, .10), seg=30, out=.010); P = courbe([(-.40, -.34, .12), (-.12, -.40, .32), (.16, -.44, .38), (.44, -.48, .32), (.72, -.54, .12)], 5)
        for i in range(0, len(P)-1, 1): p = (P[i]+P[i+1])/2; a = math.atan2(P[i+1].z-P[i].z, P[i+1].x-P[i].x); box((.065, .30, .035), p, 'v29_torii', rot=(0, -a, -.18), bev=.006, out=.008)
        for y in (-.15, .15): tube([p+Vector((.03*y, y, .15)) for p in P], .020, 'v29_torii', seg=8, out=.008); [tube([P[i]+Vector((.03*y, y, 0)), P[i]+Vector((.03*y, y, .16))], .016, 'v29_torii', seg=6, out=.007) for i in (2, 6, 10, 14, 18)]
        x, y = -.64, -.52; cyl(.11, .08, .10, (x, y, .10), 'pierre', seg=6); cyl(.045, .045, .16, (x, y, .20), 'pierre', seg=10); cyl(.10, .10, .13, (x, y, .36), 'lampe', seg=6, bev=0); cyl(.19, .05, .11, (x, y, .49), 'pierre', seg=6); ball(.035, (x, y, .62), 'pierre', out=.008, u=8, v=6); [ball(.05, (.16+a, -.50+b, .13), 'i_orange', sq=(1.4, .7, .4), out=.007, u=10, v=6) for a, b in ((-.20, -.06), (.22, -.10))]; ball(.10, (.36, -.62, .13), 'feuil', sq=(1, .9, .16), out=.008, u=12, v=6)
def bol(x, y, z, s, c, d='v29_the'):
    lathe([(q*s, w*s) for q, w in ((0, 0), (.22, 0), (.21, .06), (.36, .12), (.49, .34), (.52, .56), (.47, .56), (.45, .44), (0, .44))], c, (x, y, z), seg=34); cyl(.465*s, .465*s, .012, (x, y, z+.475*s), d, seg=32, bev=0, out=0); [ball(q*s, (x+a*s, y+b*s, z+.487*s), 'blanc', sq=(1, 1, .2), out=0, u=10, v=6) for a, b, q in ((.12, -.10, .05), (-.16, .04, .035), (.02, .14, .03))]
def vapeur(x, y, z, s=1.):
    for a in (-.16, .0, .16): tube([(x+a*s+.045*s*sin(i*.9+a*9), y, z+.055*s*i) for i in range(9 if a == 0 else 7)], [.004+.020*s*sin(pi*min(1, (i+.6)/8.6)) for i in range(9 if a == 0 else 7)], 'blanc', seg=6, out=.006)
def b_v29the(k):
    sol(k)
    if k == 2: box((1.44, 1.02, .08), (0, 0, .15), 'boisf', bev=.02); [box((1.44, .05, .08), (0, s*.50, .21), 'bois', bev=.01) for s in (-1, 1)]; bol(-.12, .04, .19, 1.04, 'turq'); vapeur(-.12, .04, .72, 1.3); cyl(.075, .085, .16, (.54, -.22, .19), 'bambou', seg=16); raye([(0, 0), (.085, 0), (.12, .20), (0, .20)], ('boisc',), 12, (.54, -.22, .35), sub=2, gonfle=-.1); fleur((-.56, -.34, .23), 'ceris', .10, (.4, 0, 0))
    else:
        for i in range(8): box((1.60, .175, .09), (0, -.60+i*.175, .15), 'bois' if i % 2 else 'boisc', bev=.01, out=.010)
        for a in (-1, 1):
            for b in (-1, 1): tube([(a*.68, b*.48+.02, .18), (a*.68, b*.48+.02, 1.30)], .045, 'v29_torii', seg=10)
        for b in (-1, 1): box((1.50, .06, .08), (0, b*.48+.02, 1.26), 'v29_torii', bev=.01, out=.010)
        lathe([(0, 0), (1.12, .02), (1.16, .09), (.80, .18), (.52, .32), (.34, .50), (.12, .56), (0, .57)], 'nuit', (0, .02, 1.30), (0, 0, pi/4), seg=4, angle=25); tube([(-.30, .02, 1.88), (.30, .02, 1.88)], .040, 'or', seg=8); [ball(.055, (s*.32, .02, 1.90), 'or', out=.009, u=10, v=8) for s in (-1, 1)]; [ball(.045, (a*.79, .02+b*.79, 1.40), 'or', out=.008, u=10, v=8) for a in (-1, 1) for b in (-1, 1)]
        for s in (-1, 1): tube([(s*.56, -.50, 1.26), (s*.56, -.50, 1.12)], .010, 'charb', seg=5, out=.004); lathe([(0, 0), (.06, .01), (.11, .08), (.11, .16), (.06, .23), (0, .24)], 'i_rouge', (s*.56, -.50, .90), seg=16); anneau(.062, .91, .012, 'or', loc=(s*.56, -.50), out=.004)
        bol(-.20, -.02, .20, .86, 'turq'); anneau(.445, .67, .020, 'or', loc=(-.20, -.02), out=0); vapeur(-.20, -.02, .64, 1.0); x, y = .40, -.10; lathe([(0, 0), (.15, 0), (.23, .08), (.24, .18), (.15, .28), (0, .30)], 'charb', (x, y, .20), seg=26); ball(.035, (x, y, .53), 'or', out=.008, u=10, v=8); tube(courbe([(x+.20, y, .32), (x+.32, y, .38), (x+.38, y, .50)], 4), [.045, .042, .040, .037, .034, .031, .028, .026, .024], 'charb', seg=10); tube(courbe([(x-.18, y, .42), (x-.10, y, .66), (x+.10, y, .66), (x+.18, y, .42)], 4), .020, 'or', seg=8, out=.008)
        for a, b, c in ((-.42, -.72, 'i_rose'), (.42, -.72, 'i_violet')): ball(.17, (a, b, .15), c, sq=(1, .8, .38), out=.011, u=16, v=10)
        n0 = len(CUR['list']); cerisier(.76, .52, .08, .92, .20)
def panda(x, y, z, s, bb=True):
    P = lambda a, b, d: Vector((x+a*s, y+b*s, z+d*s)); ball(.40*s, P(0, .04, .40), 'poilbl', sq=(1.02, .92, 1.06), u=28, v=18)
    for q in (-1, 1): tube([P(q*.20, -.10, .20), P(q*.30, -.36, .16)], [.15*s, .14*s], 'poiln', seg=14); ball(.15*s, P(q*.31, -.44, .19), 'poiln', sq=(1, .7, 1.12), u=16, v=12); ball(.085*s, P(q*.31, -.535, .20), 'rosep', sq=(1, .35, 1.05), out=0, u=12, v=8); [ball(.032*s, P(q*.31+a*.07, -.53, .30), 'rosep', sq=(1, .4, 1), out=0, u=8, v=6) for a in (-1, 0, 1)]
    A = ((-.34, -.30, .52), (.30, -.34, .58)) if bb else ((-.40, -.18, .40), (.40, -.18, .40))
    for q, t in zip((-1, 1), A): tube([P(q*.26, 0, .66), P((q*.44+t[0])/2, t[1]*.5, .56), P(*t)], [.105*s, .10*s, .095*s], 'poiln', seg=14); ball(.105*s, P(*t), 'poiln', u=14, v=10)
    H = P(0, -.02, 1.02); t = .34*s; ball(t, H, 'poilbl', sq=(1.08, .95, .94), u=28, v=18)
    for q in (-1, 1): ball(t*.34, H+Vector((q*t*.74, .04*s, t*.72)), 'poiln', sq=(1, .6, 1), out=.011, u=16, v=10); ball(t*.27, H+Vector((q*t*.42, -t*.80, t*.06)), 'poiln', sq=(.85, .45, 1.15), rot=(0, q*.5, 0), out=0, u=16, v=10); ball(t*.12, H+Vector((q*t*.38, -t*.93, t*.08)), 'i_blanc', out=0, u=10, v=8); ball(t*.075, H+Vector((q*t*.38, -t*1.03, t*.08)), 'i_noir', out=0, u=8, v=6)
    ball(t*.24, H+Vector((0, -t*.84, -t*.24)), 'blanc', sq=(1.25, .6, .85), out=0, u=14, v=10); ball(t*.10, H+Vector((0, -t*.99, -t*.14)), 'i_noir', sq=(1.3, .7, .85), out=0, u=10, v=8); sourire(H, t, 'poiln', .13, -.97, -.30, .035); joues(H, t, 'i_rose', .70, -.70, -.24, .12)
    if CUR.get('tete') is None: CUR['tete'] = H
    return H, t
def b_v29panda(k):
    sol(k)
    if k == 2: H, t = panda(0, .06, .10, 1.0); p, q = Vector((-.62, -.34, .46)), Vector((.60, -.44, .92)); d = q-p
    else: lathe([(0, 0), (.50, 0), (.55, .06), (.48, .12), (0, .12)], 'i_rouge', (-.10, .10, .10), seg=30); anneau(.53, .16, .018, 'or', loc=(-.10, .10)); H, t = panda(-.10, .10, .20, 1.06); p, q = Vector((-.76, -.30, .58)), Vector((.52, -.40, 1.06)); d = q-p
    bamboo(p, q, .042, 'bambouv', 5); [feuille(p+d*f, a, .26, .05, 'feuil', .6, .18) for f, a in ((.98, .5), (.98, -1.2), (.80, 1.9), (.10, 3.6))]
    for i, (x, y, z) in enumerate(((-.68, .36, 1.05), (.70, .34, 1.20), (.56, .50, .92)) if k == 2 else ((-.74, .34, 1.62), (-.56, .50, 1.40), (.78, .30, 1.70), (.60, .50, 1.86), (.84, .10, 1.28))):
        n0 = len(CUR['list']); bamboo((x, y, .08), (x, y, z), .050, 'bambouv', 5); [feuille((x, y, .08+(z-.08)*f), a+i, .28, .05, 'feuil' if j % 2 else 'feuilc', .55, .2) for j, (f, a) in enumerate(((.98, .4), (.98, 2.6), (.92, 4.6), (.70, 1.2), (.62, 3.9)))]; decor(n0)
    if k == 3:
        lathe([(0, .17), (.05, .165), (.22, .06), (.34, 0), (.35, -.02), (0, .04)], 'paille2' if False else 'pailleu', H+Vector((0, .02, t*.80)), seg=26); panda(.56, -.46, .10, .46, False); fleurs(((-.66, -.52), (-.50, -.70)), z=.08); ball(.10, (.16, -.72, .18), 'i_rouge', u=16, v=10); ligne_([(.16+.10*cos(a), -.72+.10*sin(a), .18) for a in [2*pi*i/20 for i in range(20)]], .012, 'or', True)
