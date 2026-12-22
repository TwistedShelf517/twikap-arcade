# v2 — Aventure : sols des 4 mondes, blocs, pièces, pics, drapeaux, château de Lumi (1 unité = 1 case)
lib('jeux_0.py')
_m0 = mats_v
M4 = (('herbe', 'herbf', 'terre', 'terrf', 'terrc'), ('sab', 'sabf', 'gres', 'gresf', 'gresc'), ('neig', 'neigf', 'glace', 'glacf', 'glacc'), ('dal', 'dalf', 'mur', 'murf', 'murc'))
def mats_v():
    _m0()
    toon('j_nua', '#ffffff', var=0, rvar=0, glow=.62)
    for n, c, k in (('herbe', '#7ed34a', {}), ('herbf', '#4aa53a', {}), ('terre', '#a4683a', {}), ('terrf', '#85502b', {}), ('terrc', '#c99264', {}), ('sab', '#ffdf8a', {}), ('sabf', '#eebb55', {}), ('gres', '#dda052', {}), ('gresf', '#bf7f3a', {}), ('gresc', '#f0c07a', {}), ('neig', '#ffffff', {}), ('neigf', '#d5ecff', {}), ('glace', '#7cc6f2', {}), ('glacf', '#4f9fdc', {}), ('glacc', '#b9e6ff', dict(gloss=.5)),
                    ('dal', '#a9b0c9', {}), ('dalf', '#7f86a4', {}), ('mur', '#565c80', {}), ('murf', '#363a58', {}), ('murc', '#6f769c', {}), ('mousse', '#6fae4a', {}), ('briq0', '#e07a3c', {}), ('joint0', '#8a4322', {}), ('briq1', '#e59a4a', {}), ('joint1', '#94551f', {}), ('briq2', '#58b7ee', dict(gloss=.5)), ('joint2', '#dff4ff', {}), ('briq3', '#b03444', {}), ('joint3', '#4a1526', {}),
                    ('use', '#a0764a', {}), ('usef', '#7a5533', {}), ('pier0', '#b7b3a8', {}), ('pier0f', '#8d897f', {}), ('bois', '#c98a4c', {}), ('boisf', '#8f5a2c', {}), ('toit', '#7a4fd0', dict(gloss=.35)), ('mursl', '#efe6f5', {}), ('mursf', '#cbbfdc', {})): toon('j_'+n, c, **{**dict(var=0, rvar=0), **k})
def face(P, d, mat, y=0., bev=.03, out=None, x=0., z=0.):
    # plaque découpée dans le plan de l'image, avant à y - d
    return poly(P, d, mat, (x, y, z), (pi/2, 0, 0), bev=bev, out=out)
def bas_onde(x, lobes, z0, a, ep=.80):
    n = len(lobes); t = (x % 1.)*n; i = int(t) % n; return z0-a*(.10+.90*lobes[i]*(.5-.5*cos(2*pi*(t-int(t))))**ep)
LOB = ((1., .62, 1.15), (.8, 1.1), (1.1, .55, .85, 1.3), (1.,))
def tapis_(m, x0, x1, z0=.80, a=.19, y=-.10, mat=None, d=.34, bev=.045, haut_=1.):
    # couche du dessus (herbe, sable, neige) avec un bord en gouttes, raccord exact d'une case à l'autre
    n = int(round((x1-x0)*36)); X = [x0+(x1-x0)*i/n for i in range(n+1)]; B = [(x, bas_onde(x+.5, LOB[m], z0, a)) for x in X]; P = B+[(x1, haut_), (x0, haut_)]
    return face(P, d, mat or 'j_'+M4[m][0], y+d, bev=bev)
def brin(x, h, w, inc, mat, y=-.14, z=.97): n = len(CUR['list']); lathe([(0, 0), (w*.6, 0), (w, h*.28), (w*.62, h*.70), (0, h)], mat, (x, y, z), (0, inc, 0), seg=10); return CUR['list'][n:]
def pierre_(x, z, r, mat, y=-.02, sq=(1.25, .55, .9), a=0., out=None): return ball(r, (x, y, z), mat, sq=sq, rot=(0, a, 0), out=out, u=14, v=9)
def fond(m, seul, z1=1., v=0):
    c = 'j_'+M4[m][2]
    if seul:
        if m == 3: box((.98, .5, 3.), (0, .25, z1-1.5), c, bev=.02)
        else: box((.98, .5, 3.), (0, .25, z1-1.5), c, bev=.09)
    else: box((5., .5, 3.), (0, .25, z1-1.5), c, bev=0, out=0)
def rep(f, seul):
    for k in ((0,) if seul else (-1, 0, 1)): f(k)
def motif(m, v, seul=False, haut_=False):
    # dessin de la terre ; rien ne dépasse du bord de la case (raccord entre les variantes)
    A, F, C = ('j_'+M4[m][i] for i in (2, 3, 4)); q = lambda k: (lambda x: x+k)
    def un(k, dz=0.):
        if m == 0:
            L = {0: ((-.24, .66, .085, F), (.20, .72, .055, F), (.27, .30, .10, F), (-.12, .24, .060, F), (-.33, .12, .04, F), (.02, .48, .045, F)), 1: ((.22, .62, .06, F), (-.28, .34, .07, F), (.05, .16, .05, F), (-.05, .80, .05, F), (.34, .20, .04, F)), 2: ((-.30, .74, .055, F), (.12, .26, .06, F), (.32, .56, .05, F), (-.26, .20, .045, F))}[v]
            for x, z, r, c in L: ball(r, (x+k, -.004, z+dz), c, sq=(1.35, .10, .85), out=0, u=16, v=8)
            if v == 0: pierre_(.02+k, .58+dz, .075, C)
            if v == 1: pierre_(.18+k, .40+dz, .135, C, a=.2); pierre_(-.20+k, .62+dz, .085, C, a=-.3); pierre_(-.32+k, .14+dz, .06, C)
            if v == 2:
                e = tube([(-.19+k, -.03, .42+dz), (.13+k, -.03, .60+dz)], .045, 'j_os', seg=10, out=.014)
                for a, b in ((-.21, .46), (-.17, .37), (.12, .65), (.17, .57)): ball(.062, (a+k, -.03, b+dz), 'j_os', out=.014, u=12, v=8)
        elif m == 1:
            box((1.02, .02, .055), (k, 0, .50+dz), F, bev=0, out=0); box((1.02, .02, .030), (k, 0, .965+dz-.93), F, bev=0, out=0)
            L = {0: ((-.22, .74, .07), (.26, .70, .05), (.10, .22, .075), (-.30, .26, .045)), 1: ((.24, .24, .05), (-.05, .76, .05)), 2: ((-.26, .22, .06), (.30, .78, .05), (.05, .30, .04))}[v]
            for x, z, r in L: ball(r, (x+k, -.004, z+dz), F, sq=(1.5, .10, .62), out=0, u=16, v=8)
            if v == 1:
                P = [(-.12+k+.15*(1-t/26)*cos(t*.52), -.02, .26+dz+.15*(1-t/26)*sin(t*.52)) for t in range(25)]; tube(P, [.040*(1-t/32) for t in range(25)], C, seg=8, out=.012)
                pierre_(.28+k, .74+dz, .075, C)
            if v == 2: tube([(-.30+k, -.006, .92+dz), (-.18+k, -.006, .80+dz), (-.22+k, -.006, .70+dz), (-.06+k, -.006, .60+dz)], [.018, .022, .020, .006], 'j_joint1', seg=6, out=0); pierre_(.22+k, .28+dz, .10, C, a=.2); pierre_(.05+k, .16+dz, .06, C)
        elif m == 2:
            L = {0: (((-.34, .30), (-.10, .74), (.02, .66), (-.20, .26)), ((.12, .20), (.30, .54), (.36, .48), (.20, .16))), 1: (((-.10, .22), (.16, .70), (.26, .62), (.02, .16)), ((-.36, .56), (-.26, .80), (-.20, .76), (-.30, .52))), 2: (((.22, .60), (.34, .84), (.40, .78), (.29, .57)),)}[v]
            for P in L: face([(x+k, z+dz) for x, z in P], .012, C, 0, bev=0, out=0)
            for x, z, r in {0: ((.30, .80, .05), (-.36, .14, .035)), 1: ((.36, .24, .045), (-.12, .88, .03)), 2: ((-.34, .22, .035),)}[v]: ball(r, (x+k, -.01, z+dz), 'j_blanc', sq=(1, .3, 1), out=0, u=12, v=8)
            if v == 2:
                ball(.19, (-.04+k, -.02, .40+dz), F, sq=(1.35, .20, .72), out=.012, u=20, v=10); face([(.17+k, .40+dz), (.34+k, .53+dz), (.30+k, .40+dz), (.34+k, .27+dz)], .03, F, 0, bev=.01, out=.012); ball(.035, (-.17+k, -.06, .43+dz), 'j_blanc', out=0, u=10, v=8); ball(.018, (-.175+k, -.09, .43+dz), 'j_noir', out=0, u=8, v=6)
        else:
            w = .46
            for x, z, ww in ((0, .75, .96), (-.25, .25, .46), (.25, .25, .46)):
                c = {(1, 0): 'j_murc', (2, 1): 'j_murc'}.get((v, 0 if x == 0 else 1 if x < 0 else 2), 'j_mur'); box((ww, .10, .45), (x+k, -.02, z+dz), c, bev=.035, out=.010)
            if v == 1: [ball(r, (x+k, -.075, z+dz), 'j_mousse', sq=(1.4, .4, .8), out=.010, u=12, v=8) for x, z, r in ((-.36, .56, .07), (-.24, .545, .05), (.34, .54, .055))]
            if v == 2: tube([(-.20+k, -.078, .94+dz), (-.12+k, -.078, .84+dz), (-.18+k, -.078, .76+dz), (-.06+k, -.078, .64+dz)], [.016, .020, .018, .005], 'j_murf', seg=6, out=0)
    for dz in (-1., 0.) if haut_ else (-1., 0., 1.):
        if m == 3 and seul: un(0, dz)
        else: rep(lambda k: un(k, dz), seul)
    if m == 3 and not seul: pass
def sol(m, seul=False, v=0):
    # dessus du sol : z = 1 est la ligne où marchent les personnages
    c = 'j_'+M4[m][0]; cf = 'j_'+M4[m][1]; w = .5 if seul else 2.5
    if m == 3:
        box(((.98 if seul else 5.), .5, 3.), (0, .27, -.52), 'j_murf', bev=0, out=None if seul else 0)
        for k in (0,) if seul else (-1, 0, 1):
            box((.985, .62, .30), (k, .20, .85), c, bev=.05); box((.80, .02, .035), (k, -.125, .915), 'j_dalc' if 'TWK_j_dalc' in bpy.data.materials else 'j_blanc', bev=0, out=0)
            [box((.46, .10, .61), (x+k, -.02, .355), 'j_mur', bev=.035, out=.010) for x in (-.25, .25)]
            if v == 1: [ball(r, (x+k, -.13, z), 'j_mousse', sq=(1.4, .5, .8), out=.010, u=12, v=8) for x, z, r in ((-.20, .995, .09), (-.05, 1.0, .07), (-.32, .97, .06), (-.14, .82, .06))]
        return
    fond(m, seul, .95); motif(m, v if m != 0 else 0, seul, True)
    # ombre de la couche du dessus sur la terre
    n = 40; X = [-w*.985+2*w*.985*i/n for i in range(n+1)]; face([(x, bas_onde(x+.5, LOB[m], .80, .19)-.055) for x in X]+[(X[-1], .9), (X[0], .9)], .015, 'j_'+M4[m][3], 0., bev=0, out=0)
    if seul: tapis_(m, -.57, .57, bev=.07)
    else: tapis_(m, -2.5, 2.5)
    # liseré clair
    e = .53 if seul else 2.5; box((2*e, .02, .050), (0, -.108, .945), {0: 'j_vertc', 1: 'j_orc', 2: 'j_blanc'}[m], bev=0, out=0)
    def deco(k):
        if m == 0:
            for x, h, wd, i in {0: ((-.30, .20, .050, -.35), (-.22, .28, .055, .05), (-.14, .19, .050, .45), (.27, .17, .045, -.3), (.34, .22, .050, .2)), 1: ((-.04, .20, .050, -.4), (.05, .27, .055, 0.), (.13, .18, .050, .4), (.40, .15, .04, .2))}[v]: brin(x+k, h, wd, i, c if x < 0 or v else cf)
        if m == 2 and v == 1: ball(.13, (.15+k, -.05, 1.0), c, sq=(1.5, .8, .55), u=18, v=10); ball(.09, (.33+k, -.05, .99), c, sq=(1.4, .8, .55), u=18, v=10)
        if m == 1 and v == 1: ball(.10, (-.22+k, -.06, 1.0), 'j_gresc', sq=(1.3, .8, .75), u=16, v=10); ball(.065, (-.06+k, -.08, .99), 'j_gresc', sq=(1.2, .8, .8), u=14, v=9)
    if not seul: rep(deco, False)
    if m == 2:
        for x, h in ((-.13, .16), (.36, .13)):
            for k in (0,) if seul else (-1, 0, 1): cyl(.040, .002, h, (x+k, -.09, .63), 'j_glacc', rot=(pi, 0, 0), seg=10, bev=0, out=.010)
def terre(m, v=0, seul=False): fond(m, seul, 2.4); motif(m, v, seul)
def rivets(c, y=-.02, e=.36, r=.055):
    for x in (-e, e):
        for z in (.5-e, .5+e): ball(r, (x, y, z), c, sq=(1, .6, 1), out=.010, u=12, v=8)
def bloc(k):
    if k == 'q':
        box((.97, .5, .97), (0, .25, .5), 'j_or', bev=.11); box((.72, .04, .72), (0, -.005, .5), 'j_orf', bev=.06, out=0); box((.70, .05, .70), (0, .0, .49), 'j_or', bev=.05, out=0); rivets('j_orc', -.01, .385, .048); lettre('?', .80, .035, 'j_lbl', (0.01, -.05, .515), out=.030)
    elif k == 'u': box((.97, .5, .97), (0, .25, .5), 'j_use', bev=.11); box((.70, .04, .70), (0, -.004, .5), 'j_usef', bev=.06, out=.010); rivets('j_usef', -.01, .385, .045)
    elif k[0] == 'b':
        m = int(k[1]); box((.985, .5, .985), (0, .27, .5), 'j_joint%d' % m, bev=.03)
        for x, z, w in ((-.245, .26, .44), (.245, .26, .44), (-.375, .745, .185), (.0, .745, .50), (.375, .745, .185)): box((w, .12, .42), (x, 0, z), 'j_briq%d' % m, bev=.045, out=.012)
        if m == 2: [face([(x, z), (x+.05, z), (x+.13, z+.16), (x+.08, z+.16)], .01, 'j_blanc', -.062, bev=0, out=0) for x, z in ((-.38, .18), (.12, .18), (-.14, .67))]
    else:
        m = int(k[1])
        if m == 0:
            box((.97, .5, .97), (0, .25, .5), 'j_bois', bev=.05)
            for z in (.345, .655): box((.80, .02, .025), (0, -.004, z), 'j_boisf', bev=0, out=0)
            L = .60; box((L*1.42, .06, .15), (0, -.02, .5), 'j_boisf', rot=(0, rad(-45), 0), bev=.02, out=.012)
            for x in (-.405, .405): box((.17, .10, .97), (x, -.03, .5), 'j_bois', bev=.03, out=.014)
            for z in (.095, .905): box((.97, .12, .17), (0, -.035, z), 'j_bois', bev=.03, out=.014)
            rivets('j_acierf', -.10, .405, .038)
        elif m == 1:
            box((.97, .5, .97), (0, .25, .5), 'j_gres', bev=.10); box((.70, .04, .70), (0, -.004, .5), 'j_gresf', bev=.05, out=0); box((.66, .05, .66), (0, .0, .485), 'j_gresc', bev=.04, out=0)
            ball(.135, (0, -.03, .5), 'j_or', sq=(1, .4, 1), out=.012, u=20, v=10)
            for i in range(8): a = 2*pi*i/8; face([(-.036, 0), (.036, 0), (0, .10)], .03, 'j_or', 0, bev=0, out=.010); o = CUR['list'][-1]; o.location = (.19*cos(a), -.01, .5+.19*sin(a)); o.rotation_euler = (Euler((0, -(a-pi/2), 0)).to_matrix()@Euler((pi/2, 0, 0)).to_matrix()).to_euler()
        elif m == 2:
            box((.97, .5, .97), (0, .25, .5), 'j_glace', bev=.10); box((.68, .03, .62), (0, -.002, .46), 'j_glacc', bev=.05, out=0); box((.62, .04, .56), (.02, .0, .44), 'j_glace', bev=.05, out=0)
            for x, z in ((-.22, .30), (.02, .30)): face([(x, z), (x+.09, z), (x+.25, z+.30), (x+.16, z+.30)], .012, 'j_blanc', -.02, bev=0, out=0)
            n = 24; X = [-.50+1.0*i/n for i in range(n+1)]; face([(x, bas_onde(x+.5, (1., .5, 1.2, .7), .90, .13)) for x in X]+[(.50, 1.0), (-.50, 1.0)], .30, 'j_neig', .20, bev=.04)
        else:
            box((.97, .5, .97), (0, .25, .5), 'j_murc', bev=.06); box((.66, .04, .66), (0, -.004, .5), 'j_murf', bev=.05, out=0); box((.62, .05, .62), (0, .0, .485), 'j_mur', bev=.05, out=0)
            for x in (-.44, .44): box((.11, .10, .985), (x, -.02, .5), 'j_acierf', bev=.02, out=.012)
            for z in (.06, .94): box((.985, .11, .11), (0, -.025, z), 'j_acierf', bev=.02, out=.012)
            rivets('j_acier', -.085, .43, .042); face([(-.13, .5), (0, .67), (.13, .5), (0, .33)], .05, 'j_sang', -.01, bev=.02, out=.012)
def pics():
    box((.98, .40, .13), (0, .1, .065), 'j_acierf', bev=.03)
    for x, h, y in ((-.325, .70, -.02), (0, .80, -.05), (.325, .70, -.02)): lathe([(0, .06), (.155, .06), (.150, .12), (.075, h*.60), (0, h)], 'j_acier', (x, y, .04), seg=20, angle=40); lathe([(.158, .07), (.163, .10), (.150, .13)], 'j_acierf', (x, y, .04), seg=20, out=0)
def piece_(a):
    n = len(CUR['list']); cyl(.44, .44, .15, (0, .075, .5), 'j_or', rot=(pi/2, 0, 0), seg=40, bev=.035)
    for y, s in ((-.077, 1), (.077, -1)): anneau(.345, 0, .022, 'j_orf', n=36, out=0); o = CUR['list'][-1]; o.rotation_euler = (pi/2, 0, 0); o.location = (0, y, .5); etoile((0, y+.006*s, .5), .245, 'j_orc', .030, (pi/2, 0, 0 if s > 0 else pi), out=.010)
    tourne(CUR['list'][n:], (0, 0, .5), (0, 0, a))
def tissu(ph, c='j_vert', c2='j_blanc'):
    # drapeau qui ondule, accroché à x = 0 ; 1,5 case de long
    L, H, n = 1.42, 1.02, 26; f = lambda u: (.17*u*sin(2*pi*(u*1.05-ph)), .055*u*sin(2*pi*(u*1.05-ph)+1.1)); bm = bmesh.new(); R_ = []
    for i in range(n+1):
        u = i/n; dy, dz = f(u); cr = .30*max(0, (u-.72)/.28); R_.append([bm.verts.new((L*u*(1-(.0 if abs(v) > .5 else 0)), dy, dz+H*v*.5)) for v in (-1, -.5, 0, .5, 1)]); 
        R_[-1][2].co.x -= cr*.62; R_[-1][1].co.x -= cr*.31; R_[-1][3].co.x -= cr*.31
    for a, b in zip(R_, R_[1:]):
        for j in range(4): bm.faces.new((a[j], b[j], b[j+1], a[j+1]))
    g = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[v for v in g['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, .05, 0)); fin('poly', bm, c, out=.030, angle=60)
    u = .40; dy, dz = f(u); s = (f(u+.05)[0]-f(u-.05)[0])/(.1*L); etoile((L*u, dy-.012, dz), .27, c2, .02, (pi/2, 0, math.atan(s)), out=0)
def mat_(h=5.6):
    lathe([(0, 0), (.34, 0), (.36, .06), (.30, .16), (.17, .22), (.14, .30), (0, .30)], 'j_pier0', (0, 0, 0), seg=24); tube([(0, 0, .2), (0, 0, h)], .085, 'j_blanc', seg=14); [cyl(.092, .092, .30, (0, 0, z), 'j_rouge', seg=14, bev=0, out=0) for z in [.7+.75*i for i in range(6)]]; ball(.20, (0, 0, h+.10), 'j_or', u=20, v=14); lathe([(.10, 0), (.15, .04), (.10, .10)], 'j_orf', (0, 0, h-.12), seg=16)
def chateau_l():
    # petit château de Lumi, 4 cases de large
    W = 'j_mursl'; F = 'j_mursf'; box((2.7, 1.1, 2.0), (0, .3, 1.0), W, bev=.05)
    for i in range(5): box((.36, 1.12, .34), (-1.08+.54*i, .3, 2.14), W, bev=.04)
    for x, h, r in ((-1.45, 2.75, .52), (1.45, 2.75, .52)):
        cyl(r, r*.94, h, (x, .1, 0), W, seg=28, bev=.03); lathe([(r*1.02, 0), (r*1.16, .10), (r*1.16, .26), (r*1.02, .30)], F, (x, .1, h-.16), seg=28); lathe([(r*1.34, 0), (r*1.22, .20), (r*.62, .92), (.05, 1.62), (0, 1.64)], 'j_toit', (x, .1, h+.12), seg=28); ball(.11, (x, .1, h+1.80), 'j_or', u=14, v=10)
        for z in (1.0, 1.95): face([(-.13, 0), (.13, 0), (.13, .24), (.07, .36), (-.07, .36), (-.13, .24)], .05, 'j_lum', .1-r*.96, bev=.0, out=.030, x=x, z=z)
        for a, z in ((-.30, .45), (.26, .62), (-.22, 1.62), (.30, 1.55)): box((.24, .04, .13), (x+a, .1-math.sqrt(max(.01, r*r-a*a))-.0, z), F, rot=(0, 0, a*1.6), bev=.02, out=0)
    cyl(.62, .58, 1.2, (0, .5, 2.0), W, seg=28, bev=.03); lathe([(.86, 0), (.78, .20), (.38, .95), (.05, 1.62), (0, 1.64)], 'j_toit', (0, .5, 3.16), seg=28); ball(.12, (0, .5, 4.86), 'j_or', u=14, v=10); face([(-.15, 0), (.15, 0), (.15, .28), (.08, .42), (-.08, .42), (-.15, .28)], .05, 'j_lum', -.10, bev=0, out=.030, x=0, z=2.50)
    ar = lambda w, h: [(-w, 0), (w, 0)]+[(w*cos(a), h+w*sin(a)) for a in [pi*i/14 for i in range(15)]]; face(ar(.56, .80), .10, F, -.24, bev=.02, x=0, z=0); face(ar(.42, .78), .04, 'j_nuit', -.33, bev=0, out=.012, x=0, z=0)
    for k in range(-1, 2): tube([(k*.21, -.38, 0), (k*.21, -.38, 1.12 if k == 0 else 1.05)], .022, 'j_acierf', seg=6, out=.008)
    for z in (.35, .70): tube([(-.40, -.38, z), (.40, -.38, z)], .022, 'j_acierf', seg=6, out=.008)
    etoile((0, -.27, 1.72), .24, 'j_or', .06, out=.020)
    for a, z in ((-.80, .55), (.78, .40), (-.62, 1.35), (.86, 1.50), (.70, 1.02), (-.92, 1.70)): box((.30, .04, .14), (a, -.26, z), F, bev=.02, out=0)
def coeur(plein=True):
    c = 'j_rouge' if plein else 'j_nuit'; bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=.5)
    for v in bm.verts:
        x, y, z = v.co*2; zz = z*.92+abs(x)*math.sqrt(max(0, 1.15-abs(x)))*.62-.12; v.co = Vector((x*.485*(1-.10*max(0, -z)), y*.24*(1-.35*max(0, -z)), .5+zz*.46))
    fin('coeur', bm, c, angle=80)
    if plein: ball(.085, (-.215, -.215, .735), 'j_blanc', sq=(1.25, .22, .75), rot=(0, -.6, 0), out=0, u=16, v=8)
def nuage_(v=0):
    for a, b, z, r in (((0, .02, .62, .42), (.46, .04, .46, .33), (-.48, .04, .44, .31), (.84, .06, .34, .22), (-.84, .06, .32, .21), (.16, -.12, .34, .30), (-.22, -.12, .32, .30)), ((-.10, .02, .56, .36), (.32, .04, .50, .34), (-.50, .04, .38, .26), (.70, .06, .34, .24), (.08, -.12, .32, .28)))[v]: ball(r, (a, b, z), 'j_nua', sq=(1, .8, .92), out=0, u=32, v=20)
def mat2_(h=2.05):
    lathe([(0, 0), (.24, 0), (.25, .05), (.20, .12), (.11, .16), (0, .16)], 'j_pier0', (0, 0, 0), seg=24); tube([(0, 0, .1), (0, 0, h)], .062, 'j_blanc', seg=14); ball(.125, (0, 0, h+.06), 'j_or', u=18, v=12)
def deco_p(m, v):
    # petits décors posés sur le sol, sans effet sur le jeu
    if (m, v) == (0, 0):
        tube([(0, 0, 0), (.02, 0, .28), (0, 0, .52)], .032, 'j_vertf', seg=8); [ball(.13, (q*.13, -.02, .17+.05*q), 'j_vert', sq=(1.2, .5, .42), rot=(0, -q*.5, 0), u=16, v=8) for q in (-1, 1)]
        for i in range(6): a = 2*pi*i/6; ball(.115, (.155*cos(a), -.04, .60+.155*sin(a)), 'j_rose', sq=(1, .55, 1), u=16, v=10)
        ball(.10, (0, -.10, .60), 'j_jaune', sq=(1, .6, 1), u=16, v=10)
    elif (m, v) == (0, 1):
        for x, h, r, c in ((-.12, .30, .26, 'j_rouge'), (.20, .16, .17, 'j_orange')):
            lathe([(0, 0), (r*.46, 0), (r*.36, h*.5), (r*.40, h), (0, h)], 'j_os', (x, 0, 0), seg=18); lathe([(0, h*.86), (r*.92, h*.80), (r*1.02, h*.98), (r*.86, h*.92+r*.45), (r*.46, h*.92+r*.76), (0, h*.92+r*.84)], c, (x, 0, 0), seg=26); [ball(r*.17, (x+r*a, -r*b, h*.92+r*z), 'j_blanc', sq=(1, .5, 1), out=0, u=12, v=8) for a, b, z in ((-.42, .72, .34), (.30, .78, .30), (.02, .62, .62))]
    elif (m, v) == (1, 0):
        lathe([(0, 0), (.15, 0), (.17, .16), (.165, .48), (.11, .62), (0, .66)], 'j_vert', seg=20); [tube(courbe([(q*.10, 0, z), (q*.30, 0, z+.02), (q*.33, 0, z+.22)], 4), .070, 'j_vert', seg=12) for q, z in ((-1, .22), (1, .32))]
        [box((.018, .02, .05), (x, -.165, z), 'j_vertc', bev=0, out=0) for x, z in ((-.06, .20), (.05, .32), (-.03, .46), (.07, .12))]; [ball(.062, (.075*cos(a), -.02, .68+.055*sin(a)), 'j_rose', sq=(1, .7, 1), out=.012, u=12, v=8) for a in [2*pi*i/5 for i in range(5)]]; ball(.042, (0, -.06, .68), 'j_jaune', out=0, u=10, v=8)
    elif (m, v) == (1, 1):
        for x, z, r, c, sq in ((0, .15, .24, 'j_gres', (1.25, .8, .80)), (.27, .08, .14, 'j_gresc', (1.2, .8, .80)), (-.24, .07, .12, 'j_gresf', (1.2, .8, .80))): ball(r, (x, -abs(x)*.3, z), c, sq=sq, u=14, v=9)
        for i, (x, a, h) in enumerate(((-.05, -.35, .26), (.03, 0, .32), (.10, .35, .24))): lathe([(0, 0), (.020, 0), (.030, h*.4), (0, h)], 'j_vertf' if i % 2 else 'j_vert', (x, .04, .28), (0, a, 0), seg=8)
    elif (m, v) == (2, 0):
        for x, h, r, a, c in ((0, .72, .125, 0, 'j_glace'), (-.17, .46, .095, -.35, 'j_glacc'), (.18, .52, .10, .32, 'j_glacc'), (.07, .34, .08, .12, 'j_glace')): lathe([(0, 0), (r*.8, 0), (r, h*.66), (0, h)], c, (x, -.06 if h < .4 else 0, 0), (0, a, 0), seg=6, angle=8)
        [ball(r, (x, -.08, .02), 'j_neig', sq=(1.5, .8, .6), u=16, v=8) for x, r in ((-.16, .12), (.12, .14))]
    elif (m, v) == (2, 1):
        ball(.24, (0, 0, .19), 'j_neig', u=22, v=14); ball(.165, (0, 0, .50), 'j_neig', u=20, v=12); [ball(.024, (.03+q*.055, -.155, .53), 'j_noir', out=0, u=10, v=6) for q in (-1, 1)]; cyl(.034, .003, .15, (.03, -.14, .485), 'j_orange', rot=(pi/2+.1, 0, .5), seg=10, bev=0, out=.010); tube([(.17*cos(a), .17*sin(a)*.9, .37) for a in [2*pi*i/20 for i in range(20)]], .045, 'j_rouge', closed=True, seg=10); box((.07, .05, .17), (-.11, -.17, .28), 'j_rouge', rot=(0, .15, 0), bev=.015); [ball(.022, (.0, -.235, z), 'j_noir', out=0, u=10, v=6) for z in (.15, .25)]
    elif (m, v) == (3, 0):
        cyl(.13, .10, .06, (0, 0, 0), 'j_acierf', seg=18, bev=.01); tube([(0, 0, .04), (0, 0, .44)], .036, 'j_acierf', seg=10); lathe([(.05, 0), (.13, .08), (.15, .14), (.10, .14), (0, .10)], 'j_acier', (0, 0, .42), seg=20); flamme((0, 0, .52), .62, 'j_feu', 'j_feuj')
    else:
        ball(.19, (0, 0, .20), 'j_os', sq=(1, .9, .92), u=24, v=16); box((.20, .16, .11), (0, -.05, .065), 'j_os', bev=.035); [ball(.055, (q*.082, -.150, .195), 'j_noir', sq=(1, .5, 1.1), out=0, u=14, v=10) for q in (-1, 1)]; ball(.022, (0, -.172, .130), 'j_noir', sq=(1, .5, 1.3), out=0, u=8, v=6); [box((.012, .02, .06), (x, -.135, .055), 'j_noir', bev=0, out=0) for x in (-.045, 0, .045)]; ball(.055, (.24, -.05, .05), 'j_murc', u=12, v=8); ball(.04, (-.23, -.08, .04), 'j_murc', u=12, v=8)
