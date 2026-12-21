exec(open(os_.path.join(os_.environ['TEMP'], 'twk_atelier', 'lib', 'twk_c1.py'), encoding='utf-8').read())

VIL = {25: ('v25gateau', 'v25pizza', 'v25burger', 'v25cupcake', 'v25donut')}
YAW = dict(v25gateau=-14, v25pizza=-12, v25burger=-10, v25cupcake=0, v25donut=-18)
OPT = dict(v25gateau=dict(pen=9, coupe='gateau', debris=('gateau', 'cremer', 'glacage')), v25pizza=dict(pen=12, coupe='gateau', feu=True, debris=('gateau', 'i_jaune', 'fraise')), v25burger=dict(pen=11, coupe='gateau', debris=('v25_pain', 'i_vertc', 'choc')), v25cupcake=dict(pen=12, coupe='gateau', cote=-1, debris=('glacage', 'gateau', 'i_cyan')), v25donut=dict(pen=13, coupe='gateau', debris=('gateau', 'glacage', 'choc')))
def mats_v(): toon('v25_pain', '#eba650', var=.05, rvar=.03, gloss=.35); toon('v25_pate', '#f0b765', var=.05, rvar=.03, gloss=.2)
def sol(k):
    dalle(.90, .10, 'cremer', 28); anneau(.86, .10, .030, 'glacage' if k == 2 else 'or')
def sucette(x, y, h, r=.14, c=('i_rose', 'blanc'), z=.08):
    tube([(x, y, z), (x, y, z+h)], .022, 'blanc', seg=8, out=.009); raye([(0, -.035), (r, -.035), (r*1.04, 0), (r, .035), (0, .035)], c, 4, (x, y, z+h+r*.7), (pi/2, 0, 0), sub=4, tors=.9)
def fraise_(loc, s=1., rot=(0, 0, 0)):
    m = Euler(rot).to_matrix(); L = Vector(loc); lathe([(0, 0), (.13*s, .01*s), (.165*s, .08*s), (.12*s, .22*s), (.04*s, .31*s), (0, .33*s)], 'fraise', loc, rot, seg=20)
    for i in range(12): a = 2*pi*i/6+(i//6)*.5; z = (.09, .18)[i//6]; q = (.163, .138)[i//6]; ball(.014*s, L+m@Vector((q*s*cos(a), q*s*sin(a), z*s)), 'i_jaune', out=0, u=6, v=5)
def creme(x, y, z, s=1., c='blanc'): raye([(0, 0), (.15*s, 0), (.17*s, .05*s), (.13*s, .13*s), (.06*s, .22*s), (0, .27*s)], (c,), 7, (x, y, z), sub=3, gonfle=.16, tors=.8, angle=70)
def b_v25gateau(k):
    sol(k); lathe([(0, 0), (.62, 0), (.80, .05), (.80, .08), (.58, .04), (0, .04)], 'blanc', (0, 0, .10), seg=36); E = (('v25_pate', .22), ('cremer', .07), ('v25_pate', .22), ('fraise', .05), ('v25_pate', .18), ('glacage', .10)) if k == 2 else (('v25_pate', .22), ('cremer', .07), ('v25_pate', .22), ('fraise', .06), ('v25_pate', .22), ('cremer', .07), ('v25_pate', .18), ('glacage', .11))
    B = [(.70*cos(a), .10+.56*sin(a)) for a in [rad(8+164*i/12) for i in range(13)]]; P = [(0, -.66)]+B; z = .14
    for c, e in E: g = 1.02 if c in ('cremer', 'fraise') else 1.04 if c == 'glacage' else 1.; poly([(x*g, y*g) for x, y in P], e, c, (0, 0, z), bev=.012 if c != 'fraise' else .006, out=.011); z += e
    for (x0, y0), (x1, y1) in ((P[0], P[1]), (P[-1], P[0])):
        for i in range(6): f = (i+.5)/6; x, y = x0+(x1-x0)*f, y0+(y1-y0)*f; l = (.10, .19, .13, .22, .09, .16)[i]; tube([(x*1.035, y*1.035, z-.04), (x*1.035, y*1.035, z-.06-l)], [.050, .046], 'glacage', seg=10, out=.009); ball(.050, (x*1.035, y*1.035, z-.07-l), 'glacage', out=.009, u=12, v=8)
    N = 4 if k == 2 else 5
    for i in range(N): a = rad(22+136*i/(N-1)); creme(.56*cos(a), .08+.44*sin(a), z-.01, 1.05); 
    fraise_((0, -.02, z), 1.05 if k == 2 else 1.2); creme(0, -.36, z-.01, .7)
    if k == 3:
        for i in range(N): a = rad(22+136*i/(N-1)); ball(.055, (.56*cos(a), .08+.44*sin(a), z+.29), 'fraise', out=.009, u=12, v=8)
        for x in (-.27, .27): bougie(x, .02, z, .24, .036, 'i_cyan' if x < 0 else 'i_jaune')
        fraise_((-.62, -.52, .16), .8, (1.2, 0, .6)); fraise_((.66, -.50, .16), .7, (1.3, 0, -.7)); sucette(-.78, .20, .62); sucette(.80, .16, .56, c=('i_violet', 'i_jaune')); [ball(.028, (.70*cos(a), .70*sin(a), .19), 'or', out=.006, u=8, v=6) for a in [2*pi*i/22 for i in range(22)]]
def part(x, y, z, s=1., inc=-16):
    n = len(CUR['list']); A = [(.66*cos(a)*s, (1.06+.24*sin(a))*s) for a in [rad(14+152*i/12) for i in range(13)]]; P = [(0, 0)]+A; poly(P, .10*s, 'v25_pate', (0, 0, 0), (pi/2, 0, 0), bev=.015*s); poly([(a*.90, b*.955+.03*s) for a, b in P], .035*s, 'fraise', (0, -.095*s, 0), (pi/2, 0, 0), out=.006); poly([(a*.84, b*.93+.05*s) for a, b in P], .045*s, 'i_jaune', (0, -.115*s, 0), (pi/2, 0, 0), bev=.012*s, out=.008)
    tube([(a*1.02, -.06*s, b*1.0+.01) for a, b in A], .105*s, 'v25_pain', seg=14)
    for a, b, q in ((-.24, .95, .125), (.26, .90, .120), (.02, .62, .115), (.05, 1.12, .10), (-.03, .32, .075)): cyl(q*s, q*s, .035*s, (a*s, -.155*s, b*s), 'fraise', rot=(pi/2, 0, 0), seg=20, bev=.006, out=.009); [ball(.014*s, ((a+q*.45*cos(t))*s, -.192*s, (b+q*.45*sin(t))*s), 'rosep', out=0, u=6, v=4) for t in (.4, 2.2, 4.4)]
    for a, b, t in ((-.05, .86, .5), (.17, .56, 2.4), (-.17, .55, 1.2)): ball(.075*s, (a*s, -.17*s, b*s), 'feuil', sq=(1.2, .25, .55), rot=(0, t, 0), out=.007, u=12, v=8)
    for a, b, l in ((-.20, .42, .10), (.16, .34, .13), (.30, .64, .08)): q = a*1.02; ball(.038*s, (q*s, -.13*s, (b-l)*s), 'i_jaune', sq=(1, .8, 1.5), out=.007, u=10, v=8)
    tourne(CUR['list'][n:], (0, 0, 0), (inc, 0, 0)); tourne(CUR['list'][n:], (0, 0, 0), (0, 0, 0), (x, y, z))
def tomate(x, y, z, r): ball(r, (x, y, z+r*.8), 'fraise', sq=(1, 1, .84), u=18, v=12); [ball(r*.34, (x+r*.30*cos(a), y+r*.30*sin(a), z+r*1.62), 'feuilf', sq=(1.2, .4, .3), rot=(0, 0, a), out=.006, u=8, v=6) for a in [2*pi*i/5 for i in range(5)]]
def b_v25pizza(k):
    sol(k)
    if k == 2:
        cyl(.66, .66, .06, (0, 0, .10), 'boisc', seg=32); box((.26, .50, .055), (.62, -.44, .13), 'boisc', rot=(0, 0, .95), bev=.02); part(0, .10, .17, 1.12); box((.70, .16, .10), (0, .10, .20), 'boisf', bev=.02); tomate(-.60, -.44, .10, .14); [ball(.09, (-.34+.10*i, -.66, .14), 'feuil', sq=(1.2, .7, .35), rot=(0, 0, i), out=.008, u=12, v=8) for i in range(2)]
    else:
        x, y = -.30, .26; box((1.02, .86, .34), (x, y, .27), 'pierre', bev=.02); lathe([(0, .0), (.50, 0), (.49, .20), (.42, .40), (.28, .54), (.10, .60), (0, .60)], 'brique', (x, y, .44), seg=26); P_ = [(.20*cos(a), .24*sin(a)*1.15) for a in [pi*i/12 for i in range(13)]]; poly([(a*1.30, b*1.24) for a, b in P_], .10, 'pierre', (x, y-.40, .45), (pi/2, 0, 0), bev=.01); poly(P_, .02, 'charb', (x, y-.50, .45), (pi/2, 0, 0), out=0); flamme((x-.06, y-.50, .46), .34); flamme((x+.08, y-.50, .46), .26); cyl(.10, .10, .44, (x-.12, y+.10, .98), 'brique', seg=14); cyl(.14, .14, .06, (x-.12, y+.10, 1.40), 'pierre', seg=14)
        for i in range(9): a = 2*pi*i/9; [box((.13, .02, .05), (x+q*cos(a+j*.35), y+q*sin(a+j*.35), zz), 'tuilef', rot=(0, 0, a+j*.35+pi/2), bev=0, out=0) for j, (q, zz) in enumerate(((.497, .52), (.485, .64)))]
        part(.46, -.18, .12, 1.0); box((.62, .14, .10), (.46, -.18, .15), 'boisf', bev=.02); tomate(-.68, -.56, .10, .13); tomate(-.46, -.68, .10, .11); lathe([(0, 0), (.09, 0), (.12, .16), (0, .16)], 'terre', (-.16, -.70, .10), seg=16); [ball(.07, (-.16+.06*cos(a), -.70+.06*sin(a), .33), 'feuil', out=.008, u=10, v=8) for a in (0, 2.1, 4.2)]; flanc(x-.44, y+.30, .30, 1.10, 'i_vert', .26); drapeaux(.10, .74, ('i_rouge', 'i_vert'), .84, .30, .2)
def laitue(r, z, c='i_vertc'):
    bm = bmesh.new(); n = 72; K = [[bm.verts.new((q*(1+.05*sin(9*a+j)*(j > 0))*cos(a), q*(1+.05*sin(9*a+j)*(j > 0))*sin(a), z+(.0, .02+.035*sin(11*a), .05*sin(9*a+.6)-.02)[j])) for a in [2*pi*i/n for i in range(n)]] for j, q in enumerate((r*.6, r*.95, r*1.13))]
    for a, b in zip(K, K[1:]):
        for i in range(n): bm.faces.new((a[i], b[i], b[(i+1) % n], a[(i+1) % n]))
    g = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[v for v in g['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, .035)); fin('lathe', bm, c, angle=60)
def b_v25burger(k):
    sol(k); cyl(.78, .78, .05, (0, 0, .10), 'boisc', seg=32); r = .56 if k == 2 else .58; z = .15; x0 = 0 if k == 2 else -.10; n = len(CUR['list'])
    lathe([(0, 0), (r*.92, 0), (r, .05), (r*1.0, .15), (r*.94, .18), (0, .18)], 'v25_pain', (0, 0, z), seg=34); z += .18
    for i in range(1 if k == 2 else 2):
        laitue(r, z+.02, 'i_vertc' if i == 0 else 'i_vert'); z += .06; cyl(r*1.02, r*1.02, .15, (0, 0, z), 'choc', seg=34, bev=.045); z += .15; box((r*1.62, r*1.62, .035), (0, 0, z+.018), 'i_jaune', rot=(0, 0, .5+i*.4), bev=.008)
        for q in range(4): a = .5+i*.4+pi/4+q*pi/2; p = Vector((r*1.10*cos(a), r*1.10*sin(a), z-.045)); poly([(-.13, .0), (.13, 0), (0, -.15)], .03, 'i_jaune', p+Vector((0, 0, .055)), (pi/2-.15, 0, a+pi/2), bev=.006, out=.009)
        z += .036
    for a in (.2, 2.3, 4.4): cyl(.27, .27, .06, (.27*cos(a), .27*sin(a), z), 'fraise', seg=22, bev=.015)
    z += .06; H_ = .40; lathe([(0, 0), (r*.96, 0), (r*1.03, .07), (r*.98, .20), (r*.74, .33), (r*.36, H_-.01), (0, H_)], 'v25_pain', (0, 0, z), seg=34)
    for i in range(24): a = i*2.4; e = .25+1.15*(i/24); q = r*.96*cos(e); ball(.030, (q*cos(a), q*sin(a), z+.06+.345*sin(e)), 'creme', sq=(.7, 1.25, .6), rot=(0, 0, a), out=.006, u=8, v=6)
    if k == 3:
        tube([(0, 0, z+H_-.04), (0, 0, z+H_+.40)], .016, 'boisc', seg=8, out=.007); poly([(0, 0), (.26, .09), (0, .18)], .015, 'i_rouge', (.01, 0, z+H_+.20), (pi/2, 0, 0), out=.008); ball(.03, (0, 0, z+H_+.41), 'or', out=.007, u=8, v=6); tourne(CUR['list'][n:], (0, 0, 0), (0, 0, 0), (x0, .06, 0))
        x, y = .66, -.42; box((.30, .20, .30), (x, y, .26), 'i_rouge', bev=.02, taper=1.15); poly([(-.06, -.05), (.06, -.05), (.06, .05), (-.06, .05)], .01, 'i_jaune', (x, y-.115, .27), (pi/2, 0, 0), out=0)
        for i in range(11): box((.042, .042, .30), (x-.13+.026*i, y-.05+.035*(i % 3), .46+.05*sin(i*2.1)), 'i_jaune', rot=(.12*sin(i), .10*cos(i*1.7), 0), bev=.006, out=.008)
        lathe([(0, 0), (.11, 0), (.15, .36), (0, .36)], 'i_cyan', (-.70, -.46, .10), seg=22); lathe([(0, 0), (.165, 0), (.165, .04), (0, .05)], 'blanc', (-.70, -.46, .46), seg=22); tube([(-.70, -.46, .48), (-.70, -.46, .66), (-.62, -.46, .76)], .020, 'i_rouge', seg=8, out=.008); cyl(.153, .155, .08, (-.70, -.46, .26), 'blanc', seg=22, bev=0, out=0)
def b_v25cupcake(k):
    sol(k)
    def cup(x, y, z, s, pap, cr, cerise=True, vermi=True):
        raye([(0, 0), (.38*s, 0), (.54*s, .46*s), (0, .46*s)], pap, 14, (x, y, z), sub=2, gonfle=.07); cyl(.57*s, .60*s, .09*s, (x, y, z+.44*s), 'v25_pate', seg=30, bev=.03*s); lathe([(0, 0), (.50*s, 0), (.40*s, .22*s), (.18*s, .56*s), (0, .72*s)], cr, (x, y, z+.52*s), seg=24, out=0)
        N = 90; T = 3.35; P = []; Q = []
        for i in range(N+1): t = i/N; a = 2*pi*T*t-pi/2; q = .43*s*(1-t)**.80; P.append((x+q*cos(a), y+q*sin(a), z+(.60+.76*t)*s)); Q.append((.165*(1-t)+.050*t)*s)
        Q[-1] = .008; tube(P, Q, cr, seg=14, out=.012); zt = z+1.40*s
        if vermi:
            for i in range(30): t = R.uniform(.02, .78); a = R.uniform(-pi, 0); q = .43*s*(1-t)**.80+.155*(1-t)*s; c = (i_ := ('i_jaune', 'i_cyan', 'blanc', 'i_vert', 'i_violet'))[i % 5]; box((.070*s, .022*s, .022*s), (x+q*cos(a), y+q*sin(a), z+(.62+.76*t)*s), c, rot=(R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(0, 3)), bev=.006*s, out=.005)
        if cerise: ball(.12*s, (x, y, zt+.03*s), 'fraise', out=.011, u=18, v=12); tube(courbe([(x, y, zt+.12*s), (x+.05*s, y, zt+.24*s), (x+.14*s, y, zt+.32*s)], 4), .014*s, 'feuilf', seg=6, out=.007)
        return zt
    if k == 2: cup(0, .02, .10, 1.08, ('i_cyan', 'blanc'), 'glacage')
    else:
        zt = cup(0, .16, .10, 1.16, ('or', 'i_jaune'), 'glacage', cerise=False); etoile((0, .16, zt+.17), .20, 'i_jaune', .06, out=.012); cup(-.56, -.46, .10, .40, ('i_violet', 'blanc'), 'i_cyan', vermi=False); cup(.56, -.46, .10, .40, ('i_rouge', 'blanc'), 'choc', vermi=False); sucette(-.78, .16, .70, .16); sucette(.78, .16, .62, .16, ('i_vert', 'blanc')); coeur((0, -.62, .22), .14, 'i_rouge')
def donut(x, y, z, Ro, r, glace, inc=0., rz=0., verm=True, mord=False):
    n = len(CUR['list']); A = [2*pi*i/44 for i in range(44)]; tube([(Ro*cos(a), 0, Ro*sin(a)) for a in A], r, 'v25_pate', closed=True, seg=20); bm = bmesh.new(); m = 12; K = []
    for i, a in enumerate(A):
        d = Vector((cos(a), 0, sin(a))); g = 1.18+.22*sin(5*a)+.10*sin(8*a+1); g2 = 1.15+.18*sin(4*a+2); rw = []
        for j in range(m+1): f = -g2+(g+g2)*j/m; rw.append(bm.verts.new(d*Ro+(Vector((0, -1, 0))*cos(f)+d*sin(f))*r*1.055))
        K.append(rw)
    for i in range(44):
        for j in range(m): bm.faces.new((K[i][j], K[i][j+1], K[(i+1) % 44][j+1], K[(i+1) % 44][j]))
    o = fin('glace', bm, glace, angle=80); p = min(o.data.polygons, key=lambda q: q.center.y)
    if p.normal.y > 0: o.data.flip_normals()
    if verm:
        for i in range(34): a = 2*pi*(i+R.uniform(-.3, .3))/34; f = R.uniform(-.75, .75); d = Vector((cos(a), 0, sin(a))); p = d*Ro+(Vector((0, -1, 0))*cos(f)+d*sin(f))*r*1.08; box((.075*r/.2, .024*r/.2, .024*r/.2), p, ('i_jaune', 'i_cyan', 'blanc', 'i_vert', 'i_violet')[i % 5], rot=(0, R.uniform(0, 3), 0), bev=.006, out=.005)
    tourne(CUR['list'][n:], (0, 0, 0), (inc, 0, rz)); tourne(CUR['list'][n:], (0, 0, 0), (0, 0, 0), (x, y, z))
def b_v25donut(k):
    sol(k)
    if k == 2: cyl(.56, .50, .08, (0, 0, .10), 'blanc', seg=30); box((.50, .40, .16), (0, .02, .22), 'choc', bev=.05); donut(0, 0, .92, .44, .245, 'glacage', -8)
    else:
        cyl(.66, .60, .08, (-.08, .02, .10), 'blanc', seg=30); anneau(.64, .18, .020, 'or', loc=(-.08, .02)); box((.56, .44, .14), (-.18, .10, .23), 'choc', bev=.05); donut(-.18, .12, 1.02, .50, .27, 'glacage', -8); donut(.40, -.22, .60, .30, .17, 'choc', -14, -12); donut(-.60, -.56, .26, .20, .12, 'i_cyan', -62)
        x, y = .62, -.60; lathe([(0, 0), (.13, 0), (.17, .06), (.18, .30), (.15, .30), (0, .26)], 'i_blanc', (x, y, .10), seg=24); cyl(.145, .145, .01, (x, y, .365), 'choc', seg=22, bev=0, out=0); tube(courbe([(x+.17, y, .34), (x+.29, y, .32), (x+.28, y, .20), (x+.16, y, .17)], 5), .024, 'i_blanc', seg=8, out=.009); coeur((x, y-.178, .25), .055, 'i_rouge', .012, out=.005); [ball(q, (x+a, y+.02, zz), 'blanc', out=.008, u=12, v=8) for a, zz, q in ((0, .48, .05), (.04, .58, .04), (-.01, .67, .03))]
        sucette(.84, .22, .62, .15, ('i_orange', 'blanc')); etoile((-.18, .10, 1.95), .13, 'or', .04, out=.010)
