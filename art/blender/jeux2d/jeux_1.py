# v2 — Aventure : Kap, gluants, Lumi
lib('jeux_0.py')
def yeux(H, r, q, dy, dz, etat='o', c='j_noir', s=1., lx=0.):
    for k in (-1, 1):
        p = H+Vector((k*q*r+lx, dy*r, dz*r))
        if etat == 'o': ball(.19*r*s, p, c, sq=(.72, .5, 1.45), out=0, u=16, v=10); ball(.070*r*s, p+Vector((.045*r, -.085*r, .13*r*s)), 'j_blanc', out=0, u=10, v=8)
        elif etat == 'f': tube([p+Vector((-.15*r, 0, .02*r)), p+Vector((0, -.05*r, -.05*r)), p+Vector((.15*r, 0, .02*r))], .045*r, c, seg=6, out=0)
        elif etat == 'g': tube([p+Vector((-.15*r, 0, -.05*r)), p+Vector((0, -.05*r, .06*r)), p+Vector((.15*r, 0, -.05*r))], .050*r, c, seg=6, out=0)
        elif etat == 'x':
            for a in (-1, 1): tube([p+Vector((-.13*r, -.03*r, -.13*r*a)), p+Vector((.13*r, -.03*r, .13*r*a))], .050*r, c, seg=6, out=0)
def kap(jd=(0, 0), jg=(0, 0), bd=(0, 0), bg=(0, 0), pen=0., haut=0., nod=0., tt=-20, oe='o', bo='s', pd=0, pg=0, sac=0., ec=0., lb=1.):
    # jd, jg : jambe (cuisse, genou) ; bd, bg : bras (épaule, coude, écart) ; pen : buste penché ; tt : tête tournée vers nous
    H = .52
    for q, (a, b), f in ((-1, jd, pd), (1, jg, pg)):
        h = Vector((q*.125, 0, H)); k = h+d_(a)*.215; s = k+d_(a-b)*.20; x = Vector((q*ec, 0, 0)); tube([h+Vector((0, 0, .08)), h, k+x*.5, s+x], [.135, .135, .122, .112], 'j_bleu', seg=16)
        t = -(a-b)*.80+f; m = Euler((rad(t), 0, 0)).to_matrix(); A = s+x+d_(a-b)*.045; ball(.150, A+m@Vector((0, -.075, -.035)), 'j_blanc', sq=(.86, 1.42, .74), rot=(rad(t), 0, 0), u=20, v=12); ball(.150, A+m@Vector((0, -.075, -.075)), 'j_rouge', sq=(.90, 1.47, .40), rot=(rad(t), 0, 0), out=.012, u=20, v=10)
    n = len(CUR['list'])
    lathe([(0, 0), (.215, 0), (.262, .07), (.258, .24), (.205, .38), (.12, .46), (0, .48)], 'j_orange', (0, 0, H-.03), seg=26); lathe([(.268, .10), (.270, .19), (.255, .19), (.255, .10)], 'j_blanc', (0, 0, H-.03), seg=26, out=0)
    box((.40, .24, .44), (0, .30, H+.20+sac), 'j_jaune', bev=.09); box((.28, .10, .19), (0, .42, H+.11+sac), 'j_jaunef', bev=.04)
    for q in (-1, 1): tube([(q*.15, .16, H+.42), (q*.175, -.02, H+.47), (q*.20, -.20, H+.34), (q*.21, -.22, H+.18), (q*.20, -.05, H+.06)], .032, 'j_jaunef', seg=8, out=.010)
    for q, t in ((-1, bd), (1, bg)):
        a, b = t[:2]; e = t[2] if len(t) > 2 else .07; S = Vector((q*.225, 0, H+.35)); U = S+d_(a)*.19*lb+Vector((q*e, 0, 0)); F = U+d_(a+b)*.15*lb+Vector((q*e*.3, 0, 0)); tube([S, U, F], [.092, .088, .080], 'j_orange', seg=14); ball(.108, F+d_(a+b)*.065, 'j_peau', out=.014, u=16, v=12)
    c = len(CUR['list']); T = Vector((0, -.02, H+.79)); r = .41
    ball(r, T, 'j_peau', sq=(1., .96, .95), u=30, v=20); ball(r*1.005, T+Vector((0, .075, .015)), 'j_chev', sq=(1.02, .93, .96), u=28, v=18)
    for q in (-1, 1): ball(.095, T+Vector((q*.405, .02, -.06)), 'j_peau', sq=(.5, .85, 1.1), out=.013, u=14, v=10); ball(.12, T+Vector((q*.30, -.17, .08)), 'j_chev', sq=(.7, .9, 1.3), rot=(0, q*.2, 0), out=.012, u=14, v=10)
    for x, z, s in ((-.16, .135, .085), (0, .150, .095), (.16, .135, .085)): ball(s, T+Vector((x, -.345, z)), 'j_chev', sq=(1.1, .6, 1.), out=.010, u=12, v=8)
    for x, y, z, s in ((0, .44, -.20, .10), (-.18, .38, -.22, .09), (.18, .38, -.22, .09)): ball(s, T+Vector((x, y, z)), 'j_chev', sq=(.9, 1., 1.15), out=.012, u=12, v=8)
    lathe([(.435, 0), (.440, .07), (.405, .21), (.30, .335), (.15, .405), (0, .42)], 'j_casq', T+Vector((0, .025, .085)), (rad(-7), 0, 0), seg=32); lathe([(.446, 0), (.450, .055), (.438, .06), (.43, 0)], 'j_casqf', T+Vector((0, .025, .080)), (rad(-7), 0, 0), seg=32, out=0)
    ball(.32, T+Vector((0, -.46, .155)), 'j_casqf', sq=(1.06, .92, .17), rot=(rad(7), 0, 0), u=26, v=12); ball(.062, T+Vector((0, .075, .515)), 'j_casqf', out=.012, u=12, v=8); ball(.125, T+Vector((0, -.355, .345)), 'j_blanc', sq=(1., .35, 1.), rot=(rad(-38), 0, 0), out=0, u=18, v=10); etoile(T+Vector((0, -.392, .372)), .085, 'j_jaune', .012, (rad(52), 0, 0), out=0)
    yeux(T, r, .37, -.88, -.10, oe)
    for q in (-1, 1): ball(.075, T+Vector((q*.265, -.280, -.150)), 'j_joue', sq=(1.1, .4, .75), out=0, u=12, v=8)
    if bo == 's': tube([T+Vector((-.085, -.372, -.165)), T+Vector((0, -.382, -.205)), T+Vector((.085, -.372, -.165))], .020, 'j_rougef', seg=6, out=0)
    elif bo == 'o': ball(.085, T+Vector((0, -.350, -.195)), 'j_rougef', sq=(1., .45, 1.05), out=0, u=16, v=10); ball(.050, T+Vector((0, -.375, -.235)), 'j_rose', sq=(1.1, .4, .6), out=0, u=12, v=8)
    elif bo == 'r': ball(.115, T+Vector((0, -.342, -.175)), 'j_rougef', sq=(1.15, .45, .85), out=0, u=18, v=10); box((.15, .02, .035), T+Vector((0, -.388, -.125)), 'j_blanc', bev=.01, out=0)
    elif bo == 'd': tube([T+Vector((-.09, -.372, -.20)), T+Vector((-.03, -.385, -.165)), T+Vector((.03, -.385, -.205)), T+Vector((.09, -.372, -.170))], .022, 'j_rougef', seg=6, out=0)
    tourne(CUR['list'][c:], T+Vector((0, .05, -.30)), (nod, 0, tt)); tourne(CUR['list'][n:], (0, 0, H), (pen, 0, 0)); pose_au_sol(haut)
JAMBE = ((40, 10), (24, 34), (0, 24), (-24, 10), (-40, 24), (-26, 86), (18, 108), (48, 64)); PIED = (-14, 0, 0, 14, 26, 10, 0, -8); SAUT = (0, 0, .015, .07, 0, 0, .015, .07)
def kap_course(i):
    k = (i+4) % 8; ar = lambda p: (-50*cos(2*pi*p/8), 78+14*sin(2*pi*p/8), .05)
    kap(JAMBE[i], JAMBE[k], ar(i), ar(k), pen=13, haut=SAUT[i], nod=-9+(3 if i % 4 in (1, 2) else 0), tt=-31, bo='o' if i % 4 == 3 else 's', pd=PIED[i], pg=PIED[k], sac=(0, -.015, 0, .03)[i % 4])
def kap_pose(n):
    if n == 'r1': kap((4, 6), (-6, 4), (-8, 22), (10, 26), tt=-31)
    elif n == 'r2': kap((11, 20), (3, 18), (-11, 32), (13, 36), tt=-31, nod=3, sac=-.012)
    elif n == 'rf': kap((4, 6), (-6, 4), (-8, 22), (10, 26), tt=-31, oe='f')
    elif n == 'saut': kap((70, 100), (-26, 40), (-62, 40, .10), (112, 14, .02), pen=6, haut=.10, nod=-10, tt=-31, bo='o', pg=24, sac=-.03, lb=1.35)
    elif n == 'chute': kap((30, 52), (-22, 60), (-118, -14, .14), (118, 10, .04), pen=-3, haut=.12, nod=8, tt=-31, bo='o', pd=10, pg=18, sac=.05, lb=1.45)
    elif n == 'coup': kap((58, 16), (40, 30), (86, -6, .12), (64, 6, .12), pen=-26, haut=.10, nod=14, tt=-34, oe='x', bo='d', pd=-10, pg=-10, sac=.02)
    elif n == 'v1': kap((6, 14), (-2, 10), (150, 10, .30), (24, 96, .12), haut=0, nod=-6, tt=0, bo='r', oe='g', ec=.05, lb=1.55)
    elif n == 'v2': kap((30, 66), (-18, 44), (152, 8, .32), (152, 8, .32), haut=.20, nod=-8, tt=0, bo='r', oe='g', ec=.06, pg=20, lb=1.6)
def gluant(monde=0, sx=1., sz=1., lean=0., plat=False):
    c = ('j_violet', 'j_terra', 'j_glac', 'j_sang')[monde]; cf = ('j_violetf', 'j_orf', 'j_bleuf', 'j_rougef')[monde]
    if plat: sx, sz = 1.32, .34
    P = [(0, 0), (.62, 0), (.70, .08), (.685, .22), (.62, .46), (.48, .70), (.27, .86), (0, .92)]; b = lathe([(r*sx, z*sz) for r, z in P], c, (0, 0, 0), seg=36, angle=80); etire(b, lambda x, y, z: (x+lean*z, y, z))
    for a in (-150, -112, -72, -34, -5): ball(.135*(1 if a % 4 else .85), (.60*sx*cos(rad(a)), .60*sx*sin(rad(a)), .065), c, sq=(1.15, 1, .62), out=.016, u=16, v=8)
    top = Vector((lean*.92*sz, 0, .92*sz)); g = .30*sx
    a = rad(-ROT); L_ = lambda x, y, z: Vector((x*cos(a)-y*sin(a), x*sin(a)+y*cos(a), z))
    for x, y, z, r_, k in ((-.345, -.27, .645, .125, 1.35), (-.505, -.25, .43, .050, 1.)): nr = L_(x, y, (z-.18)*.9).normalized(); ball(r_, L_(x*sx, y*sx, z*sz)+Vector((lean*z*.8, 0, 0))+nr*.055, 'j_blanc', sq=(k, 1., .25), rot=nr.to_track_quat('Z', 'X').to_euler(), out=0, u=16, v=8)
    f = CUR['list']; n = len(f); e = Vector((lean*.5, -.60*sx, .50*sz))
    if plat:
        for q in (-1, 1): p = Vector((q*.27, -.62*sx, .20)); [tube([p+Vector((-.09, 0, -.07*a)), p+Vector((.09, 0, .07*a))], .032, 'j_noir', seg=6, out=0) for a in (-1, 1)]
        tube([(-.14, -.80, .085), (0, -.83, .115), (.14, -.80, .085)], .026, 'j_noir', seg=6, out=0)
    else:
        for q in (-1, 1): oe = e+Vector((q*.235*sx, .03*abs(q), 0)); ball(.205, oe, 'j_feuj' if monde == 3 else 'j_blanc', sq=(.92, .62, 1.12), out=.016, u=20, v=14); ball(.115, oe+Vector((.035, -.085, -.01)), 'j_noir', sq=(.85, .6, 1.15), out=0, u=16, v=10); ball(.040, oe+Vector((.005, -.155, .055)), 'j_blanc', out=0, u=8, v=6)
        for q in (-1, 1): box((.27, .06, .075), e+Vector((q*.245*sx, -.07, .225)), cf, rot=(0, rad(q*-20), 0), bev=.02, out=.010)
        ball(.115, e+Vector((.02, -.03, -.285*sz)), 'j_noir', sq=(1.25, .4, .72), out=0, u=16, v=10)
        if monde in (0, 3): [poly([(-.035, 0), (.035, 0), (0, -.075)], .02, 'j_blanc', e+Vector((.02+k*.065, -.085, -.225*sz)), (pi/2, 0, 0), out=0) for k in (-1, 1)]
        else: ball(.06, e+Vector((.02, -.065, -.325*sz)), 'j_rose', sq=(1.2, .3, .6), out=0, u=12, v=8)
    if monde == 0:
        tube(courbe([top-Vector((0, 0, .04)), top+Vector((.02, 0, .11)), top+Vector((.07, 0, .20))], 4), .034, 'j_vertf', seg=8, out=.013)
        for q, a in ((-1, .5), (1, -.35)): ball(.155, top+Vector((.07+q*.135, -.02, .245)), 'j_vert', sq=(1.15, .5, .52), rot=(0, a, 0), out=.015, u=18, v=10)
    elif monde == 1:
        lathe([(0, 0), (.115, 0), (.135, .10), (.125, .25), (.07, .33), (0, .345)], 'j_vert', top-Vector((0, 0, .05)), seg=16); [tube([top+Vector((q*.10, 0, z)), top+Vector((q*.20, 0, z)), top+Vector((q*.215, 0, z+.10))], .050, 'j_vert', seg=10, out=.013) for q, z in ((-1, .06), (1, .10))]
        for i in range(5): a = 2*pi*i/5+.3; ball(.062, top+Vector((.075*cos(a), .075*sin(a)-.02, .325)), 'j_rose', sq=(1, 1, .6), out=.010, u=10, v=8)
        ball(.045, top+Vector((0, -.03, .355)), 'j_jaune', out=0, u=10, v=8)
    elif monde == 2:
        z = top-Vector((0, 0, .20*sz)); tourne_ = len(CUR['list']); lathe([(.40, 0), (.41, .08), (.34, .25), (.20, .38), (.06, .44), (0, .45)], 'j_rouge', z, seg=26); lathe([(.415, -.02), (.465, .02), (.465, .11), (.415, .14), (.37, .10), (.37, 0)], 'j_blanc', z, seg=26); ball(.115, z+Vector((0, 0, .49)), 'j_blanc', u=16, v=10); tourne(CUR['list'][tourne_:], z, (0, 8, 0))
    else:
        for q in (-1, 1): tube(courbe([top+Vector((q*.22, 0, -.14)), top+Vector((q*.36, 0, .02)), top+Vector((q*.35, 0, .17)), top+Vector((q*.27, 0, .26))], 4), [.085, .083, .080, .076, .072, .067, .061, .054, .046, .036, .026, .015, .006], 'j_os', seg=12, out=.015)
GP = ((1., 1., .0), (1.10, .86, .05), (1.02, .97, -.02), (.90, 1.13, -.07))
def gluant_marche(m, i): gluant(m, *GP[i])
def lumi(bd=(10, 20), bg=(-6, 20), oe='o', bo='s', haut=0., pen=0., nod=0., lb=1., e=.085):
    z0 = .04; lathe([(0, 0), (.47, 0), (.50, .05), (.42, .22), (.30, .42), (.205, .58), (.19, .66), (.16, .74), (0, .78)], 'j_lilasf', (0, 0, z0), seg=36); lathe([(.475, 0), (.515, .035), (.490, .105), (.455, .11)], 'j_or', (0, 0, z0), seg=36, out=.012); lathe([(.218, .555), (.225, .60), (.205, .64), (.18, .60)], 'j_or', (0, 0, z0), seg=26, out=.010)
    for i in range(6): a = 2*pi*i/6-pi/2; etoile((.395*cos(a), .395*sin(a), z0+.25), .075, 'j_orc', .02, (rad(68), 0, a+pi/2), out=0)
    for q in (-1, 1): ball(.12, (q*.21, 0, z0+.68), 'j_lilas', out=.014, u=16, v=10)
    for q, (a, b) in ((-1, bd), (1, bg)): S = Vector((q*.21, 0, z0+.67)); U = S+d_(a)*.17*lb+Vector((q*e, 0, 0)); F = U+d_(a+b)*.15*lb+Vector((q*e*.35, 0, 0)); tube([S, U, F], [.062, .060, .055], 'j_peau2', seg=12, out=.014); ball(.078, F+d_(a+b)*.03, 'j_peau2', out=.013, u=14, v=10)
    n = len(CUR['list']); T = Vector((0, -.02, z0+1.06)); r = .37
    ball(r*1.09, T+Vector((0, .085, .02)), 'j_aub', sq=(1.05, .95, 1.02), u=28, v=18); ball(r, T, 'j_peau2', sq=(1., .95, .96), u=28, v=18)
    for q in (-1, 1):
        ball(.185, T+Vector((q*.34, .06, .33)), 'j_aub', u=20, v=12); anneau(.115, 0, .030, 'j_or', n=16); o = CUR['list'][-1]; o.location = T+Vector((q*.265, .045, .245)); o.rotation_euler = (0, q*.85, 0)
        ball(.13, T+Vector((q*.30, -.14, -.05)), 'j_aub', sq=(.55, .75, 1.75), out=.012, u=14, v=10); ball(.045, T+Vector((q*.345, -.10, -.235)), 'j_or', out=.008, u=10, v=8)
    ball(.215, T+Vector((-.12, -.255, .215)), 'j_aub', sq=(1.15, .55, .62), rot=(-.5, .45, 0), out=0, u=18, v=10); ball(.215, T+Vector((.14, -.245, .225)), 'j_aub', sq=(1.05, .55, .62), rot=(-.5, -.5, 0), out=0, u=18, v=10)
    tube([T+Vector((.375*cos(a), -.02-.30*sin(a)*.98, .285)) for a in [pi*i/14 for i in range(15)]], .030, 'j_or', seg=8, out=.010); etoile(T+Vector((0, -.355, .355)), .150, 'j_or', .05, (rad(82), 0, 0), out=.013)
    yeux(T, r, .37, -.88, -.10, oe)
    if oe == 'o': [tube([T+Vector((q*.175, -.315, .055)), T+Vector((q*.225, -.300, .085))], .016, 'j_noir', seg=6, out=0) for q in (-1, 1)]
    for q in (-1, 1): ball(.066, T+Vector((q*.225, -.262, -.140)), 'j_rose', sq=(1.1, .4, .75), out=0, u=12, v=8)
    if bo == 's': tube([T+Vector((-.07, -.340, -.155)), T+Vector((0, -.350, -.190)), T+Vector((.07, -.340, -.155))], .018, 'j_rougef', seg=6, out=0)
    else: ball(.090, T+Vector((0, -.318, -.165)), 'j_rougef', sq=(1.15, .45, .85), out=0, u=16, v=10)
    tourne(CUR['list'][n:], T-Vector((0, 0, .28)), (nod, 0, 0)); tourne(CUR['list'], (0, 0, 0), (0, pen, 0), (0, 0, haut))
def lumi_pose(i): [lambda: lumi(), lambda: lumi((16, 26), (0, 26), oe='f', nod=4, pen=2), lambda: lumi((140, 14), (140, 14), oe='g', bo='o', haut=.0, lb=1.3, e=.24), lambda: lumi((156, 8), (156, 8), oe='g', bo='o', haut=.16, nod=-6, lb=1.5, e=.27)][i]()
