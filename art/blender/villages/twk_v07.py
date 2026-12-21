import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {7: ('v07volcan', 'v07brasier', 'v07dino', 'v07diamant', 'v07fort')}
YAW = dict(v07volcan=0, v07brasier=-10, v07dino=-28, v07diamant=0, v07fort=-24)
OPT = dict(v07volcan=dict(pen=4, coupe='rochef', bas=.05), v07brasier=dict(pen=15, coupe='rochef'), v07dino=dict(vivant=True), v07diamant=dict(pen=16, coupe='diam'), v07fort=dict(pen=7, feu=True, coupe='rochef'))
def sol(k, r=.92):
    lathe([(0, .12), (r*.82, .12), (r*.95, .08), (r, .02), (r*.97, 0), (0, 0)], 'roche', seg=13, angle=20)
    for a in ((-2.5, -2.2, -1.95) if k == 2 else (-2.75, -2.3, -1.95, -1.1, -.75, -.35)): P = [(r*q*cos(a+.10*(-1)**i), r*q*sin(a+.10*(-1)**i), .128 if q < .83 else .10) for i, q in enumerate((.50, .62, .74, .86))]; tube(P, [.010, .022, .026, .016], 'lave', seg=6, out=0)
def b_v07volcan(k):
    r, h_, cr = (.80, 1.06, .24) if k == 2 else (.86, 1.36, .27); sol(k, .98); L = (0, .10, .08); montagne(r, h_, 'roche', 'rochef', .82, 2., rug=.05, loc=L, cr=cr, rides=6); f_ = lambda t: cr+(r-cr)*(1-t)**1.45; z = L[2]
    cyl(cr*.92, cr*.92, .03, (0, L[1], z+h_*.99), 'lave', seg=22, bev=0, out=0); cyl(cr*.55, cr*.55, .02, (.02, L[1]-.02, z+h_*1.01), 'lavef', seg=18, bev=0, out=0)
    for a, t0 in (((-1.9, .10), (-1.1, .34)) if k == 2 else ((-2.05, .02), (-1.25, .02), (-.55, .30), (-2.8, .40))):
        P = [Vector((f_(t)*1.03*cos(a+.10*sin(t*7)), L[1]+f_(t)*1.03*sin(a+.10*sin(t*7)), z+h_*t+.01)) for t in [1-(1-t0)*i/9 for i in range(10)]]; P[0] = Vector((cr*.6*cos(a), L[1]+cr*.6*sin(a), z+h_*1.01)); tube(P, [.055+.005*i for i in range(9)]+[.075], 'lave', seg=10, out=.009); tube([p+Vector((0, -.045, .025)) for p in P[1:-1]], .024, 'lavef', seg=6, out=0)
    for x, y, zz, q in ((-.16, 0, .20, .07), (.12, .04, .34, .055), (.24, 0, .12, .05))[:2 if k == 2 else 3]: ball(q, (x, L[1]+y, z+h_+zz), 'lave', out=.008, u=12, v=8)
    if k == 3:
        flamme((0, L[1], z+h_-.02), .95, 'lave', 'lavef'); [flamme((s*.14, L[1], z+h_-.02), .60, 'lave', 'lavef', rot=(0, s*.35, 0)) for s in (-1, 1)]; [ball(.13, (x, -.52, .10), 'lave', sq=(1.5, 1, .30), out=.008) for x in (-.42, .20)]; [roc((x, y, .10), q, 'rochef') for x, y, q in ((-.80, -.26, .13), (.80, -.30, .14), (.52, -.62, .09), (-.16, -.80, .08))]; [cristal((x, y, .06), .06, hh, 'rubis', (0, b, 0)) for x, y, hh, b in ((.72, -.50, .28, .3), (.82, -.44, .20, .5), (-.70, -.50, .24, -.3))]
    else: [roc((x, y, .10), q, 'rochef') for x, y, q in ((-.76, -.36, .12), (.74, -.40, .11))]
def b_v07brasier(k):
    sol(k); c = 'pierref' if k == 2 else 'or'; cyl(.50, .42, .16, (0, 0, .10), 'rochef', seg=8, bev=.02); cyl(.20, .16, .22, (0, 0, .26), c, seg=12, bev=.015); lathe([(0, 0), (.18, 0), (.44, .16), (.56, .34), (.60, .36), (.60, .42), (.50, .42), (.42, .32), (0, .30)], c, (0, 0, .44), seg=30); ball(.44, (0, 0, .80), 'charb', sq=(1, 1, .22), out=0)
    s = 1.55 if k == 2 else 2.0; flamme((0, .02, .76), s, 'lave', 'lavef'); [flamme((x, y, .76), s*q, 'lave' if i % 2 else 'i_orange', 'lavef', rot=(0, x*.7, 0)) for i, (x, y, q) in enumerate(((-.26, -.02, .62), (.26, -.04, .66), (-.12, -.16, .48), (.14, -.18, .44)))]
    for a in (-2.6, -1.57, -.54): m = Vector((cos(a), sin(a), 0)); gemme(Vector((0, 0, .54))+m*.52, .055, 'rubis' if k == 3 else 'lave', rot=(pi/2, 0, a+pi/2)) if k == 3 else ball(.05, Vector((0, 0, .66))+m*.50, 'pierre', out=.008)
    if k == 3:
        for s in (-1, 1): cyl(.13, .11, .52, (s*.70, -.12, .08), 'rochef', seg=8, bev=.015); lathe([(0, 0), (.08, 0), (.17, .10), (.17, .14), (0, .13)], 'or', (s*.70, -.12, .60), seg=18); flamme((s*.70, -.12, .70), .78, 'lave', 'lavef'); tube(courbe([(s*.60, -.10, .78), (s*.62, -.06, .74), (s*.66, -.12, .72)], 4), .012, 'or', seg=6, out=.005)
        [box((.05, .02, .12), (.50*cos(a), .50*sin(a), .19), 'lavef', rot=(0, 0, a+pi/2), bev=0, out=0) for a in (-2.4, -1.9, -1.24, -.74)]; [ball(.03, (x, -.1, z), 'lavef', out=.004, u=8, v=6) for x, z in ((-.36, 1.60), (.30, 1.76), (.42, 1.34), (-.20, 1.92))]
def trex(x, z, s=1., c='i_vert', v='i_ventre', p='i_orange', y=0):
    P = lambda a, b, d: Vector((x+a*s, y+b*s, z+d*s)); tube2(courbe([P(-.10, 0, .56), P(-.46, 0, .36), P(-.74, 0, .28), P(-.98, 0, .40)], 6), lambda t: s*(.25*(1-t)**.85+.02), [c], seg=16)
    for q in (-1, 1):
        ball(.18*s, P(-.04, q*.18, .38), c, sq=(1.05, .78, 1.25)); tube([P(-.02, q*.20, .30), P(-.10, q*.20, .16), P(-.02, q*.20, .06)], .070*s, c, seg=12); ball(.11*s, P(.05, q*.20, .05), c, sq=(1.45, .95, .52), out=.011); [cyl(.022*s, .002, .07*s, P(.18, q*.20+w*.055, .035), 'creme', rot=(0, pi/2, 0), seg=8, bev=0, out=.006) for w in (-1, 0, 1)]
    ball(.35*s, P(0, 0, .62), c, sq=(1.02, .86, 1.05), u=26, v=16); ball(.30*s, P(.10, 0, .59), v, sq=(.92, .88, 1.05), out=0, u=22, v=14); h_ = P(.30, 0, 1.12); tube(courbe([P(.04, 0, .78), P(.16, 0, .96), h_], 4), [.235*s, .23*s, .22*s, .21*s, .205*s, .20*s, .20*s, .20*s, .20*s], c, seg=16); ball(.235*s, h_, c, sq=(1.08, .92, .95), u=24, v=14)
    box((.36*s, .31*s, .17*s), h_+Vector((.24*s, 0, .0)), c, bev=.065*s); box((.30*s, .24*s, .06*s), h_+Vector((.21*s, 0, -.115*s)), 'fraise', bev=.01*s, out=0); box((.33*s, .28*s, .085*s), h_+Vector((.20*s, 0, -.185*s)), c, rot=(0, .20, 0), bev=.035*s)
    for q in (-1, 1):
        [cyl(.024*s, .002, .06*s, h_+Vector(((.12+.075*i)*s, q*.135*s, -.07*s)), 'blanc', rot=(pi, 0, 0), seg=8, bev=0, out=.004) for i in range(4)]; oeil(h_+Vector((.07*s, q*.175*s, .12*s)), .075*s, (.55, q*.85, .10)); ball(.020*s, h_+Vector((.40*s, q*.07*s, .055*s)), 'charb', out=0, u=8, v=6)
        tube([P(.24, q*.22, .76), P(.40, q*.24, .66), P(.48, q*.20, .74)], .048*s, c, seg=10, out=.010)
    for a, d, w, i_ in ((.18, 1.36, .16, .1), (.02, 1.20, .17, .6), (-.16, 1.00, .17, .8), (-.34, .74, .15, .7), (-.54, .52, .12, .4), (-.74, .40, .10, .1)): cyl(.075*s*w/.15, .003, w*s, P(a, 0, d-.04), p, rot=(0, -i_, 0), seg=10, bev=0, out=.009)
    tete(h_); return h_
def oeuf(x, y, z, r=.13, c='creme', t='i_vert'):
    ball(r, (x, y, z+r*1.1), c, sq=(1, 1, 1.28), out=.010, u=18, v=12); [ball(r*.24, (x+r*.86*sin(a), y-r*.80*cos(a), z+r*(1.1+b)), t, sq=(1, .4, 1), out=0, u=10, v=6) for a, b in ((-.5, .3), (.45, -.1), (.1, .75), (-.2, -.5))]
def b_v07dino(k):
    sol(k)
    if k == 2: trex(.02, .11, 1.05, 'i_vert', 'i_ventre', 'i_orange'); oeuf(-.40, -.58, .10, .12); roc((.66, -.44, .12), .12, 'rochef')
    else:
        trex(.04, .12, 1.22, 'i_rouge', 'i_jaune', 'or'); [oeuf(x, y, .10, .11, c, t) for x, y, c, t in ((-.50, -.56, 'creme', 'i_rouge'), (-.30, -.66, 'i_cyan', 'i_bleu'), (-.66, -.40, 'creme', 'i_vert'))]; anneau(.27, .13, .05, 'boisc', loc=(-.48, -.52)); flamme((1.02, 0, 1.44), .42, 'lave', 'lavef', rot=(0, 1.35, 0)); [flamme((x, y, .10), .5, 'lave', 'lavef') for x, y in ((-.66, .50), (.60, .52))]
        tube([(.40, -.66, .15), (.72, -.52, .15)], .035, 'creme', seg=8); [ball(.05, (a, b, .15+d), 'creme', out=.009, u=10, v=8) for a, b, d in ((.38, -.70, .02), (.38, -.64, -.02), (.74, -.54, .02), (.74, -.48, -.02))]
def b_v07diamant(k):
    sol(k); cyl(.52, .44, .16, (0, 0, .11), 'rochef', seg=8, bev=.02)
    if k == 2: cyl(.34, .28, .14, (0, 0, .27), 'pierref', seg=8, bev=.015); gemme((0, 0, .36), .50, 'diam'); [cristal((x, y, .10), .07, hh, 'diam', (0, b, 0)) for x, y, hh, b in ((-.60, -.30, .30, -.3), (.62, -.26, .26, .3))]
    else:
        anneau(.47, .275, .024, 'or'); cyl(.36, .28, .14, (0, 0, .27), 'or', seg=8, bev=.015)
        for a in [pi/4+pi/2*i for i in range(4)]: tube(courbe([(.24*cos(a), .24*sin(a), .36), (.46*cos(a), .46*sin(a), .52), (.50*cos(a), .50*sin(a), .80), (.42*cos(a), .42*sin(a), .98)], 4), [.050, .050, .048, .046, .044, .042, .040, .036, .032, .028, .024, .018, .010], 'or', seg=10, out=.010)
        gemme((0, 0, .58), .60, 'diam'); [gemme((x, y, zz), q, c, rot=(0, b, 0)) for x, y, zz, q, c, b in ((-.64, -.34, .10, .17, 'rubis', -.2), (.64, -.36, .10, .17, 'emer', .2), (-.38, -.62, .08, .12, 'ameth', .2), (.38, -.64, .08, .12, 'saphir', -.2))]; [etoile((x, -.3, zz), q, 'n_blanc', .02, out=0) for x, zz, q in ((-.52, 1.40, .10), (.56, 1.24, .08), (.36, 1.62, .06), (-.30, 1.66, .05))]; tas_or((0, -.68, .08), .18, 10, False)
def b_v07fort(k):
    calme(); R0 = .96; lathe([(0, .08), (R0, .08), (R0, 0), (0, 0)], 'rochef', seg=13); lathe([(.60, .095), (R0*.90, .095), (R0*.86, .11), (.62, .11), (.60, .095)], 'lave', seg=40, out=0); [ball(.05, (.74*cos(a), .74*sin(a), .105), 'lavef', sq=(1.6, 1, .3), out=0) for a in (-2.6, -2.0, -.9, -.3, .5, 2.4)]
    cyl(.66, .58, .22, (0, 0, .08), 'roche', seg=10, bev=.02); box((.26, .52, .05), (0, -.72, .20), 'boisf', rot=(rad(12), 0, 0), bev=.008); z = pagode(0, .04, .30, .98 if k == 2 else 1.02, 2 if k == 2 else 3, 'roche', 'tissur' if k == 2 else 'nuit', .30, .74, 'rochef' if k == 2 else 'or', 'rochef', 'lavef'); arche((0, -.335, .30), .20, .24, 'rochef' if k == 2 else 'or', 'nuitf', rond=True)
    if k == 2: lathe([(0, 0), (.05, 0), (.03, .16), (0, .22)], 'or', (0, .04, z), seg=12)
    else:
        flamme((0, .04, z-.02), .62, 'lave', 'lavef')
        for s in (-1, 1): lathe([(0, 0), (.09, 0), (.12, .10), (.14, .12), (0, .11)], 'or', (s*.44, -.52, .28), seg=14); flamme((s*.44, -.52, .37), .50, 'lave', 'lavef'); flanc(s*.58, .10, .28, .70, 'lave', .22)
    [roc((x, y, .10), q, 'rochef') for x, y, q in ((-.88, -.20, .12), (.88, -.18, .11), (-.52, -.80, .09), (.56, -.76, .10))]
