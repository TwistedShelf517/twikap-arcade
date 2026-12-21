exec(open(os_.path.join(os_.environ['TEMP'], 'twk_atelier', 'lib', 'twk_c1.py'), encoding='utf-8').read())

VIL = {30: ('v30diplo', 'v30rex', 'v30volcan', 'v30oeuf', 'v30fougere')}
YAW = dict(v30diplo=-26, v30rex=-32, v30volcan=0, v30oeuf=-8, v30fougere=0)
OPT = dict(v30diplo=dict(vivant=True), v30rex=dict(vivant=True), v30volcan=dict(pen=3, coupe='rochef', feu=True), v30oeuf=dict(vivant=True), v30fougere=dict(pen=9, coupe='feuilf', cote=-1))
def mats_v(): toon('v30_rex', '#f07f45', var=.04, gloss=.3); toon('v30_bleu', '#4fb3c9', var=.04, gloss=.3); toon('v30_oeuf', '#fff1d6', var=.03, gloss=.3); toon('v30_ambre', '#ffab2e', var=0, rvar=0, gloss=.9)
def sol(k, F=((-.70, .24), (.72, .26))):
    dalle(.90, .10, 'feuil', 28)
    for x, y in F: fougere(x, y, .08, .5)
    if k == 3: anneau(.86, .10, .024, 'or')
def fougere(x, y, z, s=1., n=7, c=('feuilf', 'feuilc')):
    for i in range(n): feuille((x, y, z), 2*pi*i/n+x*5, .62*s, .10*s, c[i % 2], 1.15, .26)
def b_v30diplo(k):
    n0 = len(CUR['list']); sol(k, ((-.76, .20), (.70, .36)))
    if k == 3: palmier((-.62, .50, .08), 1.45, .95)
    decor(n0); c = 'v30_bleu'; q = quad(.10, L=.28, r=.31, hl=.20, c=c, cou=(.30, .82), ct=.125, tete=.185, mus=(.13, 1.22), cm=c, ore='non', queue='non', sab='i_ventre', jb=.110, x=-.12); g, zc = q['h'], q['zc']; ball(1., (-.09, -.01, zc-.06), 'i_ventre', sq=(.40, .275, .27), out=0, u=24, v=14)
    P = courbe([(-.40, 0, zc+.02), (-.66, 0, zc-.02), (-.92, 0, zc-.10), (-1.10, 0, zc+.06)], 5); tube(P, [.20*(1-.93*i/15) for i in range(16)], c, seg=14); taches(q, ((.1, -.7, .9), (-.5, -.8, .7), (.55, -.75, .55), (-.15, -.2, 1), (-.8, -.45, .7)), .080, 'saphir' if k == 3 else 'i_bleu'); N = q['N']
    for i in (4, 6, 8): ball(.040-.0015*i, N[i]+Vector((-.03, -.125*(1.45-.045*i)*.92, 0)), 'i_bleu' if k == 2 else 'saphir', sq=(1, .3, 1), out=0, u=10, v=8)
    sourire(g+Vector((.16, -.055, -.015)), .15, 'nuit', .28, -.62, -.30, .05); [cyl(.030, .002, .09, p+Vector((0, 0, r_)), 'i_jaune', rot=(0, a, 0), seg=8, bev=0, out=.008) for p, r_, a in ((g, .175, -.3), (N[8]+Vector((-.13, 0, 0)), 0, -1.2), (N[6]+Vector((-.15, 0, 0)), 0, -1.2), (N[4]+Vector((-.16, 0, .02)), 0, -1.1), (Vector((-.10, 0, zc+.30)), 0, 0), (Vector((-.28, 0, zc+.27)), 0, -.3))]
    if k == 3:
        p, t = N[4], (N[6]-N[2]).normalized(); u = t.orthogonal().normalized(); w = t.cross(u); [ball(.050, p+(u*cos(a)+w*sin(a))*.195, ('i_rose', 'i_jaune', 'blanc')[i % 3], out=.008, u=10, v=8) for i, a in enumerate([2*pi*i/12 for i in range(12)])]
        tt = CUR['tete']; n = len(CUR['list']); quad(0, L=.115, r=.13, hl=.08, c='i_vertc', cou=(.11, .26), ct=.052, tete=.088, mus=(.060, 1.2), cm='i_vertc', ore='non', queue='courte', crin='i_vertc', sab='i_ventre', jb=.045); tourne(CUR['list'][n:], (0, 0, 0), (0, 0, 12), (.42, -.56, .10)); CUR['tete'] = tt; fleurs(((-.56, -.54), (-.36, -.70)), z=.08)
def dents(P, s=.045, c='creme'):
    for p in P: cyl(s*.55, .002, s*1.5, p, c, rot=(pi, 0, 0), seg=6, bev=0, out=.006)
def b_v30rex(k):
    n0 = len(CUR['list']); sol(k, ((-.72, .34), (.74, .30)))
    if k == 3: palmier((-.60, .52, .08), 1.30, .85)
    decor(n0); c, v = 'v30_rex', 'i_ventre'; x = -.10
    for s in (-1, 1): ball(.235, (x-.03, s*.24, .50), c, sq=(1, .72, 1.08), u=20, v=12); tube([(x-.05, s*.27, .40), (x-.12, s*.28, .24), (x-.02, s*.28, .14)], [.12, .085, .080], c, seg=12); ball(.14, (x+.06, s*.28, .15), c, sq=(1.30, .85, .52), u=16, v=10); [cyl(.030, .003, .08, (x+.20, s*.28+d, .13), 'creme', rot=(0, pi/2, 0), seg=8, bev=0, out=.006) for d in (-.07, 0, .07)]
    P = courbe([(x-.18, 0, .60), (x-.46, 0, .48), (x-.72, 0, .42), (x-.98, 0, .60)], 5); tube(P, [.25*(1-.92*i/15) for i in range(16)], c, seg=16); ball(1., (x+.02, 0, .74), c, sq=(.34, .30, .40), rot=(0, .30, 0), u=28, v=18); ball(1., (x+.09, -.015, .70), v, sq=(.30, .265, .34), rot=(0, .30, 0), out=0, u=26, v=16)
    H = Vector((x+.30, 0, 1.26)); tube([(x+.10, 0, .96), H+Vector((-.08, 0, -.04))], [.22, .22], c, seg=16); ball(.25, H+Vector((-.03, 0, .04)), c, sq=(1.05, 1, .96), u=26, v=16); ball(.215, H+Vector((.23, 0, .0)), c, sq=(1.10, .95, .72), u=24, v=14); ball(.20, H+Vector((.18, 0, -.155)), c, sq=(1.15, .92, .46), u=22, v=12); ball(.185, H+Vector((.19, 0, -.105)), 'tissur', sq=(1.18, .95, .30), out=0, u=20, v=10)
    dents([H+Vector((.23+.225*cos(a), .200*sin(a), -.045)) for a in [-pi/2+pi*i/9 for i in range(10)]], .050)
    for s in (-1, 1):
        oeil(H+Vector((.10, s*.175, .16)), .080, (.55, s*.85, .1)); ball(.022, H+Vector((.43, s*.075, .075)), 'charb', out=0, u=8, v=6); box((.13, .03, .035), H+Vector((.115, s*.215, .255)), 'v30_rex', rot=(s*.3, .35, s*.45), bev=.01, out=.008)
        tube([(x+.24, s*.24, .86), (x+.36, s*.26, .78), (x+.44, s*.23, .84)], [.060, .050, .042], c, seg=10); [cyl(.018, .002, .05, (x+.45, s*.23+d, .85), 'creme', rot=(0, 1.1, 0), seg=6, bev=0, out=.005) for d in (-.025, .025)]
    CUR['tete'] = H+Vector((.02, 0, .10)); [cyl(.055*f, .003, .15*f, p, 'i_violet', rot=(0, a, 0), seg=4, bev=0, out=.009) for p, a, f in ((H+Vector((-.10, 0, .23)), -.5, 1), (H+Vector((-.24, 0, .06)), -1.1, 1.1), (Vector((x-.10, 0, 1.0)), -1.15, 1.2), (Vector((x-.27, 0, .82)), -1.0, 1.2), (P[4]+Vector((-.02, 0, .17)), -.6, 1.1), (P[7]+Vector((-.01, 0, .12)), -.4, .9), (P[10]+Vector((0, 0, .08)), -.4, .7))]
    if k == 3: couronne(H+Vector((-.02, 0, .25)), .15, .17, n=6); tube([(.16, -.70, .16), (.56, -.52, .16)], .050, 'creme', seg=10); [ball(.065, (.16+a, -.70+b, .16), 'creme', out=.010, u=12, v=8) for a, b in ((-.02, -.05), (-.05, .03), (.40, .14), (.44, .20))]; roc((-.58, -.46, .16), .13); champi((-.36, -.66, .08), .24); champi((.74, -.24, .08), .28, 'i_violet')
def b_v30volcan(k):
    dalle(.94, .08, 'terre', 28); hh = 1.10 if k == 2 else 1.26; montagne(.86, hh, 'roche', 'rochef', .80, 2., cr=.23, loc=(0, .04, .06), rug=.13); o = CUR['list'][-1]; bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(_M(o)); A = [BVHTree.FromBMesh(bm)]; bm.free(); cyl(.205, .205, .05, (0, .04, hh+.01), 'lave', seg=20, bev=0, out=0); cyl(.12, .12, .02, (0, .04, hh+.055), 'lavef', seg=18, bev=0, out=0)
    for x0, f, p in (((-.04, -.16, 0), (.13, .10, 2.0)) if k == 2 else ((-.10, -.18, 0), (.08, .04, 2.0), (.17, .34, 4.0))):
        P = []
        for i in range(17):
            z = hh+.03-(hh-.10)*i/16*(1. if p != 4.0 else .62); r = surf(x0+f*(i/16)*1.6+.035*sin(i*.8+p), z, A)
            if r: P.append(r[0]+Vector((0, -.012, .006)))
        if len(P) > 5: m = len(P); tube(P, [.062*(.75+.35*sin(i*1.1+p))+.028*i/m for i in range(m)], 'lave', seg=10, out=.009); tube([q+Vector((0, -.040, .022)) for q in P[1:-1]], [.022*(.8+.4*sin(i*1.3)) for i in range(m-2)], 'lavef', seg=8, out=0); ball(.11, P[-1]+Vector((0, -.05, -.02)), 'lave', sq=(1.5, 1, .35), out=.009, u=16, v=8)
    for x, y, r in ((-.66, -.42, .12), (.62, -.50, .13), (.80, -.10, .10)): roc((x, y, .11), r, 'roche')
    for a, b, zz, q in ((-.05, 0, .10, .10), (.07, .02, .20, .08), (-.02, .0, .30, .055)) if k == 2 else ((-.06, 0, .12, .13), (.09, .02, .22, .11), (-.03, 0, .38, .09), (.06, 0, .52, .06)): ball(q, (a, .04+b, hh+zz), 'lave' if q > .07 else 'lavef', sq=(1, 1, 1.15), out=.010, u=14, v=10)
    if k == 3:
        for s, hx in ((-1, .34), (1, .38)): Q = courbe([(s*.03, .04, hh+.06), (s*.14, .02, hh+.40), (s*hx, 0, hh+.46), (s*(hx+.14), -.02, hh+.22)], 5); tube(Q, [.055-.0028*i for i in range(16)], 'lave', seg=10, out=.009); ball(.045, Q[-1], 'lavef', out=.007, u=10, v=8)
        [roc((x, 0, z), r, 'rochef') for x, z, r in ((-.62, hh+.40, .070), (.66, hh+.52, .060), (-.30, hh+.62, .050))]; palmier((-.74, -.06, .06), .66, .60); fougere(.66, -.30, .06, .50); cristal((-.46, -.66, .07), .09, .34, 'v30_ambre', (0, -.2, 0)); cristal((-.36, -.72, .07), .06, .22, 'v30_ambre', (0, .3, 0)); cristal((.30, -.76, .07), .07, .26, 'rubis', (0, .15, 0))
def oeuf(loc, s=1., c='v30_oeuf', t='i_vert', rot=(0, 0, 0)):
    m = Euler(rot).to_matrix(); L = Vector(loc); PR = [(0, 0), (.20, .035), (.33, .15), (.395, .33), (.385, .50), (.31, .70), (.18, .86), (.08, .925), (0, .94)]; lathe([(a*s, b*s) for a, b in PR], c, loc, rot, seg=32, angle=80)
    for a, z, r in ((-1.5, .42, .085), (-2.1, .66, .065), (-.95, .68, .070), (-1.75, .20, .060), (-.80, .30, .075), (-2.45, .40, .070), (-.35, .52, .06), (-1.45, .80, .05), (.6, .4, .08), (2.2, .5, .08)):
        q = next(p0[0]+(p1[0]-p0[0])*(z-p0[1])/(p1[1]-p0[1]) for p0, p1 in zip(PR, PR[1:]) if p0[1] <= z <= p1[1]); v = Vector((q*cos(a), q*sin(a), z)); n = Vector((cos(a), sin(a), (z-.40)*1.1)).normalized(); ball(r*s, L+m@(v*s)-m@n*r*s*.12, t, sq=(1, 1, .22), rot=(m@n.to_track_quat('Z', 'Y').to_matrix()).to_euler(), out=0, u=14, v=8)
def nid(x, y, z, r, n=38):
    lathe([(0, .02), (r*.62, .04), (r*.80, .15), (r*.95, .20), (r*1.06, .13), (r*1.08, .03), (r*.95, 0), (0, 0)], 'pailleu', (x, y, z), seg=30); it = []
    for i in range(n): a = 2*pi*i/n+R.uniform(-.1, .1); q = r*R.uniform(.82, 1.06); p = Vector((x+q*cos(a), y+q*sin(a), z+.05+.13*R.random())); t = Vector((-sin(a), cos(a), R.uniform(-.25, .35))).normalized()*R.uniform(.10, .17); it.append((p-t, p+t, Vector((cos(a), sin(a), .6)).normalized(), Vector((0, 0, 1)), .045, .04, .05, tints()))
    chaume_(it)
def dent_scie(x, y, z, r, c, n=14, s=1): [poly([(-r*.24, 0), (r*.24, 0), (0, s*r*.34)][::s], .03, c, (x+r*cos(a), y+r*sin(a), z), (pi/2, 0, a+pi/2), out=.008) for a in [2*pi*i/n for i in range(n)]]
def b_v30oeuf(k):
    sol(k)
    if k == 2: nid(0, 0, .10, .60); oeuf((0, 0, .16), 1.22, rot=(0, .06, 0)); CUR['tete'] = Vector((0, -.05, 1.02)); roc((-.70, -.40, .13), .10); roc((.68, -.46, .12), .09)
    else:
        nid(-.08, .06, .10, .66); x, y = -.10, .10; lathe([(0, 0), (.25, .04), (.41, .19), (.48, .40), (.47, .58), (0, .52)], 'v30_oeuf', (x, y, .16), seg=32, angle=70); dent_scie(x, y-.02, .72, .455, 'v30_oeuf'); H = Vector((x, .06, 1.04)); ball(.30, H-Vector((0, 0, .32)), 'i_vertc', sq=(1, .95, 1), u=22, v=14); ball(.32, H, 'i_vertc', sq=(1.02, .95, .92), u=28, v=18); ball(.17, H+Vector((0, -.24, -.09)), 'i_vertc', sq=(1.25, .8, .75), out=.011, u=20, v=12); oeil2(H, .32, .44, -.74, .30, .28); joues(H, .32, 'i_rose', .68, -.70, -.16, .13); [ball(.018, H+Vector((q*.06, -.375, -.05)), 'feuilf', out=0, u=8, v=6) for q in (-1, 1)]; ligne_([H+Vector((.13*cos(a), -.36+.03*abs(cos(a)), -.13-.035*sin(a))) for a in [pi*i/8 for i in range(9)]], .011, 'feuilf')
        for q in (-1, 1): tube([H+Vector((q*.22, -.10, -.26)), H+Vector((q*.36, -.30, -.24))], [.07, .06], 'i_vertc', seg=10); ball(.070, H+Vector((q*.37, -.32, -.23)), 'i_vertc', out=.010, u=12, v=8)
        CUR['tete'] = H+Vector((0, -.02, .08)); lathe([(.27, 0), (.24, .10), (.16, .20), (.07, .255), (0, .265)], 'v30_oeuf', H+Vector((-.02, .02, .19)), (0, -.14, 0), seg=26, angle=70); dent_scie(H.x-.02, H.y+.02, H.z+.20, .27, 'v30_oeuf', 11, -1); [ball(.05, H+Vector((a, -.20*b, zz)), 'i_vert', sq=(1, 1, .3), rot=(.6, 0, 0), out=0, u=10, v=6) for a, b, zz in ((.07, .55, .39), (-.10, .75, .34))]; [ball(.08, (x+a, y+b, zz), 'i_vert', sq=(1, .3, 1), out=0, u=12, v=8) for a, b, zz in ((-.24, -.40, .56), (.20, -.41, .44), (-.02, -.43, .34))]
        oeuf((.56, -.44, .10), .46, 'cremer', 'i_rose', (0, .16, 0)); oeuf((-.70, -.40, .10), .40, 'glacec', 'i_bleu', (0, -.2, 0)); fleurs(((.10, -.76), (.28, -.72)), z=.08); champi((.76, .06, .08), .28)
def crosse(x, y, z, hh, r, a, c='feuilc'):
    d = Vector((cos(a), sin(a), 0)); P = [Vector((x, y, z))+Vector((0, 0, hh*i/8))-d*.06*sin(pi*i/8) for i in range(9)]; C = P[-1]+d*r; P += [C+d*(-r*(1-.80*i/22)*cos(3.6*pi*i/22))+Vector((0, 0, r*(1-.80*i/22)*sin(3.6*pi*i/22))) for i in range(1, 23)]; m = len(P); tube(P, [.055*(1-.55*i/m) for i in range(m)], c, seg=10)
def b_v30fougere(k):
    sol(k, ()); s = 1. if k == 2 else 1.08; [feuille((0, .10, .10), 2*pi*i/9+.35, .98*s, .16*s, ('feuilf', 'feuil')[i % 2], 1.20, .235) for i in range(9)]; [feuille((0, .10, .14), 2*pi*i/6+.1, .92*s, .13*s, ('feuilc', 'feuil')[i % 2], 1.42, .17) for i in range(6)]; crosse(-.06, .02, .12, .92 if k == 2 else .80, .17, 2.9); crosse(.14, .06, .12, .70 if k == 2 else .62, .14, .1)
    if k == 2: champi((-.56, -.46, .08), .34); champi((-.36, -.62, .08), .22); roc((.56, -.46, .14), .13); fleur((.36, -.66, .16), 'i_rose', .09, (.7, 0, 0))
    else:
        tube([(0, .06, .12), (.02, .04, .70), (0, 0, 1.12)], [.075, .065, .06], 'feuilf', seg=12); C = Vector((0, -.04, 1.22))
        for i in range(8): a = 2*pi*i/8; ball(.25, C+Vector((.24*cos(a), -.02, .24*sin(a))), 'i_rose' if i % 2 else 'i_corail', sq=(1.0, .24, .62), rot=(0, -a, 0), out=.011, u=18, v=10)
        ball(.16, C+Vector((0, -.05, 0)), 'i_jaune', sq=(1, .6, 1), u=18, v=12); x, y, z = .56, -.22, 1.52; tube([(x-.16, y, z-.02), (x+.08, y, z), (x+.26, y, z-.04)], [.030, .038, .016], 'i_cyan', seg=10); ball(.055, (x-.19, y, z-.02), 'i_bleu', out=.009, u=12, v=8); [ball(.15, (x+.02+.06*t, y+q*.02, z+.10), 'glacec', sq=(.34, .10, 1.0), rot=(0, t*.75, 0), out=.007, u=14, v=8) for q, t in ((-1, -1), (1, 1))]; cristal((-.58, -.46, .08), .13, .50, 'v30_ambre', (0, -.18, 0)); cristal((-.42, -.60, .08), .09, .32, 'v30_ambre', (0, .22, 0)); champi((.52, -.52, .08), .36); champi((.32, -.70, .08), .22, 'i_violet'); champi((.74, -.26, .08), .24, 'i_orange')
