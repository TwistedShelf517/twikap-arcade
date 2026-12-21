import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {12: ('v12poisson', 'v12corail', 'v12poulpe', 'v12coquillage', 'v12plongeur')}
YAW = dict(v12poisson=-24, v12corail=0, v12poulpe=0, v12coquillage=-10, v12plongeur=-14)
OPT = dict(v12poisson=dict(vivant=True), v12corail=dict(pen=12, coupe='coral'), v12poulpe=dict(vivant=True), v12coquillage=dict(pen=13, coupe='creme'), v12plongeur=dict(pen=13, coupe='laiton'))
def alg(x, y, z=.08, H=.5, c='algue', n=3):
    for i in range(n): a = i*2.1+x*5; q = .06*i; tube(courbe([(x+q*cos(a), y+q*sin(a), z), (x+q*cos(a)+.06, y+q*sin(a), z+H*.35), (x+q*cos(a)-.04, y+q*sin(a), z+H*.7), (x+q*cos(a)+.05, y+q*sin(a), z+H*(1-.18*i))], 4), [.030*(1.05-j/13) for j in range(13)], c if i % 2 == 0 else 'feuil', seg=7, out=.008)
def bulles(P, r=.05):
    for i, (x, y, z) in enumerate(P): ball(r*(1, .7, 1.25, .55)[i % 4], (x, y, z), 'verre2', out=.007, u=14, v=10)
def etoilem(x, y, z=.10, r=.12, c='i_orange'):
    for i in range(5): a = 2*pi*i/5+.3; tube([(x, y, z), (x+r*cos(a), y+r*sin(a), z-.015)], [r*.34, r*.10], c, seg=8, out=.009)
    ball(r*.34, (x, y, z+.005), c, sq=(1, 1, .7), out=0, u=12, v=8)
def branche(p, d, L, r, c, n, prof=0):
    p, d = Vector(p), Vector(d).normalized(); q = p+d*L; tube([p, (p+q)/2+Vector((R.uniform(-.02, .02), R.uniform(-.02, .02), 0)), q], [r, r*.88, r*.78], c, seg=10, out=.010); ball(r*.80, q, c, out=.009, u=12, v=8)
    if n > 0:
        for s in ((-1, 1) if prof else (-1, 1)): e = Vector((d.x+s*R.uniform(.55, .85), d.y+R.uniform(-.35, .25), abs(d.z)+R.uniform(.15, .45))); branche(q-d*L*.12, e, L*R.uniform(.66, .82), r*.74, c, n-1, prof+1)
def sol(k):
    rond(k, 'sable', .96); [ball(q, (x, y, .07), 'sablef', sq=(1.4, 1, .35), out=.009) for x, y, q in ((-.52, -.54, .12), (.40, -.66, .10))]
def poisson(loc, s=1., c='i_violet', c2='i_jaune', c3='i_rose'):
    x, y, z = loc; P = lambda a, b, d: Vector((x+a*s, y+b*s, z+d*s)); ball(.42*s, P(0, 0, 0), c, sq=(1.12, .56, .92), u=28, v=18, out=.017*min(1, s+.3))
    for a, w in ((-.12, .050), (.14, .050)): k_ = math.sqrt(1-(a/.47)**2); tube([P(a, .235*k_*cos(t), .388*k_*sin(t)) for t in [2*pi*i/30 for i in range(30)]], w*s, c2, closed=True, seg=8, out=0)
    lame([P(-.40, 0, 0), P(-.54, 0, .02), P(-.68, 0, .04), P(-.78, 0, .06)], [.06*s, .16*s, .27*s, .24*s], (0, 0, 1), c3, .03*s); poly([(-.26*s, 0), (.22*s, 0), (.02*s, .22*s), (-.20*s, .24*s)], .04*s, c3, P(-.02, .02, .33), (pi/2, 0, 0), bev=.01*s, out=.010); poly([(-.12*s, 0), (.14*s, 0), (-.02*s, -.18*s)][::-1], .04*s, c3, P(-.02, .02, -.34), (pi/2, 0, 0), bev=.01*s, out=.010)
    for q in (-1, 1): ball(.15*s, P(-.02, q*.25, -.08), c3, sq=(1.1, .25, .65), rot=(0, .5, q*-.4), out=.009, u=14, v=8); oeil(P(.27, q*.16, .10), .085*s, (.55, q*.85, .05))
    tube([P(.455, -.05, -.07), P(.46, 0, -.10), P(.455, .05, -.07)], .018*s, 'tissur', seg=6, out=0); ball(.05*s, P(.36, -.17, -.05), 'i_rose', sq=(1, .4, .7), out=0, u=10, v=6)
def b_v12poisson(k):
    sol(k)
    if k == 2: alg(-.60, .10, H=.62); alg(.62, .16, H=.52); tube([(0, .02, .09), (0, .02, .62)], .035, 'verre2', seg=10); poisson((0, 0, .96), 1.05); bulles(((.62, -.10, 1.10), (.70, -.06, 1.30), (.60, -.10, 1.46))); etoilem(.44, -.52)
    else:
        for x, y, c, d in ((-.62, .24, 'coral', -.2), (.66, .22, 'i_rose', .2)): branche((x, y, .08), (d, 0, 1), .26, .070, c, 2)
        alg(-.80, -.08, H=.60); alg(.82, -.10, H=.50); tube([(0, .02, .09), (0, .02, .70)], .040, 'verre2', seg=10); poisson((0, 0, 1.14), 1.22, 'i_rose', 'or', 'i_violet'); poisson((-.60, -.42, .52), .36, 'i_cyan', 'blanc', 'i_bleu'); poisson((.52, -.48, .44), .34, 'i_jaune', 'i_orange', 'i_orange'); poisson((-.42, -.10, 1.74), .30, 'i_vertc', 'i_vert', 'i_vert'); couronne((.18, 0, 1.52), .15, .17, 'or', 6); bulles(((.74, -.10, 1.20), (.82, -.06, 1.44), (.72, -.10, 1.62), (.66, -.1, 1.80))); etoilem(.10, -.72); lathe([(0, 0), (.10, .02), (.12, .07), (0, .10)], 'i_rose', (-.20, -.74, .08), seg=12); tete((0, 0, 1.14))
def b_v12corail(k):
    sol(k); roc((0, .06, .14), .34, 'gresf')
    if k == 2: branche((0, .06, .26), (0, 0, 1), .40, .115, 'coral', 3); alg(-.62, -.10, H=.46); alg(.62, -.06, H=.40); etoilem(-.30, -.60); bulles(((.52, -.1, 1.0), (.60, -.1, 1.2)))
    else:
        branche((0, .10, .26), (0, 0, 1), .46, .125, 'coral', 3); branche((-.56, .0, .08), (-.25, 0, 1), .28, .085, 'i_violet', 2); branche((.58, .0, .08), (.25, 0, 1), .28, .085, 'i_jaune', 2)
        for x, y, c in ((-.42, -.46, 'i_rose'), (.40, -.50, 'i_cyan')): ball(.11, (x, y, .14), c, sq=(1, 1, .8), out=.010); [tube([(x+.07*cos(a), y+.07*sin(a), .18), (x+.12*cos(a), y+.12*sin(a), .30), (x+.10*cos(a+.4), y+.10*sin(a+.4), .38)], [.028, .024, .020], c, seg=7, out=.007) for a in [2*pi*i/8 for i in range(8)]]
        poisson((.62, -.24, 1.02), .28, 'i_cyan', 'i_jaune', 'i_bleu'); poisson((-.70, -.20, 1.20), .26, 'i_jaune', 'blanc', 'i_orange'); etoilem(0, -.66, c='i_rouge'); ball(.085, (-.12, -.44, .20), 'blanc', out=.009); alg(-.86, .16, H=.56); alg(.86, .16, H=.50); bulles(((.30, -.1, 1.66), (.40, -.1, 1.84), (-.34, -.1, 1.72)))
def b_v12poulpe(k):
    sol(k); c = 'i_violet' if k == 2 else 'i_rouge'; s = 1. if k == 2 else 1.12; z = .10
    for i in range(8):
        a = 2*pi*i/8+pi/8; u = 1 if i % 2 else -1; P = courbe([(.20*s*cos(a), .20*s*sin(a), z+.34), (.44*s*cos(a), .44*s*sin(a), z+.12), (.68*s*cos(a+.16*u), .62*s*sin(a+.16*u), z+.08), (.82*s*cos(a+.40*u), .76*s*sin(a+.40*u), z+.20+(.10 if i % 3 else .26)), (.74*s*cos(a+.58*u), .70*s*sin(a+.58*u), z+.34+(.10 if i % 3 else .26))], 5); tube2(P, lambda t: s*(.125*(1-t)**.8+.030), [c], seg=12)
        if sin(a) < 0: [ball(.030*s, p+Vector((-.02*cos(a), -.075*s, .02)), 'i_rose' if k == 2 else 'i_corail', sq=(1, .6, 1), out=0, u=8, v=6) for p in P[6:15:3]]
    H = Vector((0, 0, z+.80*s)); t = .44*s; lathe([(0, -.44*s), (.20*s, -.42*s), (.30*s, -.24*s), (.44*s, .02*s), (.45*s, .22*s), (.34*s, .44*s), (.16*s, .55*s), (0, .57*s)], c, H, seg=30, angle=70); F = H+Vector((0, .02, .0)); [oeil(F+Vector((q*.155*s, -.385*s, .06*s)), .105*s, (q*.12, -1, .05)) for q in (-1, 1)]; sourire(F, t, 'tissur' if k == 2 else 'tuilef', .22, -.90, -.24, .04); joues(F, t, 'i_rose', .56, -.76, -.14, .12); CUR['tete'] = [o for o in CUR['list'] if o.name.startswith('lathe')][-1]
    if k == 2: alg(-.78, .30, H=.50); etoilem(.10, -.82, c='i_orange'); bulles(((.60, -.1, 1.20), (.68, -.1, 1.40)))
    else:
        cyl(.40, .40, .05, H+Vector((0, 0, .44*s)), 'nuit', rot=(.10, 0, 0), bev=.01); lathe([(.30, 0), (.34, .16), (.30, .22), (0, .22)], 'blanc', H+Vector((0, 0, .47*s)), (.10, 0, 0), seg=24); anneau(.315, 0, .035, 'nuit'); o = CUR['list'][-1]; o.location = H+Vector((0, 0, .50*s)); o.rotation_euler = (.10, 0, 0); etoile(H+Vector((0, -.335, .60*s)), .08, 'or', .03, out=.007); coffre((-.52, -.52, .08), .62, .3); alg(.84, .30, H=.60); alg(-.84, .34, H=.62); tas_or((.46, -.66, .07), .15, 9, False); bulles(((.66, -.1, 1.30), (.76, -.1, 1.52), (.64, -.1, 1.70), (-.62, -.1, 1.44)))
def coquille(loc, r, rot, c='i_rose', c2='creme', n=9, bomb=.30):
    M = Euler(rot).to_matrix(); L = Vector(loc); bm = bmesh.new(); A = 40; T = 10; g = []
    for i in range(T+1):
        t = .06+.94*i/T; rw = []
        for j in range(A+1): a = -1.32+2.64*j/A; q = r*t*(1+.035*cos(2*n*a*.76)*t); rw.append(bm.verts.new((q*sin(a), -bomb*r*(sin(pi*min(1, t*.92+.02))**.8)*(1-.35*abs(a/1.32)**2)-.05*r*t*(1 if cos(2*n*a*.76) > 0 else 0)*.8, q*cos(a))))
        g.append(rw)
    for i in range(T):
        for j in range(A): f = bm.faces.new((g[i][j], g[i][j+1], g[i+1][j+1], g[i+1][j])); f.material_index = 1 if i in (4, 7) else 0
    e = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, .045*r+.01, 0)); fin('lathe', bm, (c, c2), L, rot, angle=40); [ball(.11*r, L+M@Vector((s*.16*r, -.02, .05*r)), c, sq=(1.3, .7, .8), rot=rot, out=.010, u=12, v=8) for s in (-1, 1)]
def b_v12coquillage(k):
    sol(k)
    if k == 2: coquille((0, .02, .10), .92, (0, 0, 0), 'i_rose', 'cremer'); etoilem(.50, -.52); alg(-.66, .10, H=.44); ball(.075, (-.38, -.56, .14), 'blanc', out=.009)
    else:
        coquille((0, .16, .22), 1.06, (-.22, 0, 0), 'i_violet', 'or'); lathe([(0, .10), (.50, .13), (.66, .22), (.70, .20), (.56, .06), (.30, 0), (0, 0)], 'i_violet', (0, -.12, .08), seg=36); ball(.46, (0, -.12, .23), 'cremer', sq=(1, 1, .28), out=0); ball(.25, (0, -.18, .46), 'blanc', u=28, v=18); ball(.05, (-.08, -.38, .56), 'i_blanc', out=0, u=10, v=8)
        [ball(.052, (.60*cos(a), -.12+.60*sin(a), .30), 'or', out=.007, u=10, v=8) for a in [-pi+pi*(i+.5)/9 for i in range(9)]]; etoilem(-.62, -.52, c='i_orange'); etoilem(.66, -.50, c='i_rouge'); alg(-.84, .16, H=.66); alg(.84, .16, H=.60); [ball(q, (x, y, .12), 'blanc', out=.008, u=12, v=8) for x, y, q in ((-.34, -.78, .06), (.36, -.76, .07))]; couronne((0, .10, 1.28), .001) if False else None; bulles(((-.70, -.1, 1.10), (-.80, -.1, 1.32), (.74, -.1, 1.20), (.66, -.1, 1.42)))
def b_v12plongeur(k):
    sol(k); c, b = ('cuivre', 'laiton') if k == 2 else ('or', 'laiton'); s = 1.05 if k == 2 else 1.22; z = .14; P = lambda a, q, d: Vector((a*s, q*s, z+d*s)); lathe([(0, 0), (.50*s, 0), (.54*s, .08*s), (.46*s, .20*s), (.36*s, .28*s), (0, .28*s)], b, (0, 0, z), seg=32); [ball(.040*s, P(.47*cos(a), .47*sin(a), .13), c, out=.007, u=10, v=8) for a in [2*pi*i/12 for i in range(12)]]; anneau(.37*s, z+.31*s, .045*s, c); ball(.46*s, P(0, 0, .70), c, u=32, v=20)
    def hub(a, r, el=0): d = Vector((cos(a)*cos(el), sin(a)*cos(el), sin(el))); q = d.to_track_quat('Z', 'Y').to_euler(); p = P(0, 0, .70)+d*.40*s; cyl(r*s, r*s, .09*s, p, b, rot=q, seg=26, bev=.012); cyl(r*.76*s, r*.76*s, .012, p+d*.088*s, 'nuit' if k == 2 else 'lampe', rot=q, seg=24, bev=0, out=0); m = d.to_track_quat('Z', 'Y').to_matrix(); [box((r*1.6*s, .022*s, .022*s), p+d*.10*s, b, rot=(m@Euler((0, 0, w)).to_matrix()).to_euler(), bev=0, out=.005) for w in (0, pi/2)]; [ball(.020*s, p+d*.09*s+m@Vector((r*.90*s*cos(w), r*.90*s*sin(w), 0)), c, out=.004, u=8, v=6) for w in [2*pi*i/8 for i in range(8)]]
    hub(-pi/2, .24); hub(-pi/2+1.25, .15); hub(-pi/2-1.25, .15); hub(-pi/2, .12, 1.05); cyl(.07*s, .07*s, .10*s, P(0, .10, 1.13), b, seg=14, bev=.01)
    if k == 2: tube(courbe([P(.30, .36, .80), P(.62, .40, .70), P(.74, .10, .20), P(.60, -.30, .0)], 6), .045, 'encre', seg=10); alg(-.72, .12, H=.50); etoilem(-.40, -.66); bulles(((.10, -.05, 1.62), (.20, -.05, 1.80)))
    else:
        tube(courbe([P(.30, .36, .80), P(.58, .44, .84), P(.68, .20, .40), P(.62, -.10, .02)], 6), .050, 'tissur', seg=10); coffre((-.60, -.46, .08), .58, .35); tas_or((.44, -.66, .07), .18, 10); etoile((0, -.60*s, z+.16*s), .09, 'rubis', .03, out=.007); alg(-.86, .20, H=.70); alg(.86, .24, H=.62); poisson((.64, -.12, 1.52), .26, 'i_cyan', 'i_jaune', 'i_bleu'); bulles(((-.10, -.05, 1.72), (.02, -.05, 1.90), (-.24, -.05, 1.98), (-.60, 0, 1.30)))
