
def mats3():
    mats2(); toon('peau', '#c4bbaa', var=.12, rvar=0, scale=6.); toon('pierre', '#b6afa2', var=.10, rvar=.05, scale=5.)
    toon('dedans', '#4a2c22', var=.05, rvar=0); toon('fumee', '#d8d2cb', var=.05, rvar=.04, scale=4.); toon('fumeef', '#a59c96', var=.05, rvar=.04, scale=4.); toon('charbon', '#4b3a34', var=.15, rvar=.05, scale=6.); toon('fissure', '#3b2620', var=0, rvar=0)

def coque(L, W, H, haut, bas, pont='blanc', sol='boisc', bande=None, z=0., ck=.52, n=16, mur='creme'):
    T = [i/n for i in range(n+1)]; wd = lambda t: W*(1-max(0, (t-.28)/.72)**2.3)*(.88+.12*min(1, t/.25)); zd = lambda t: z+H*(1+.34*t*t); zk = lambda t: z+H*.85*max(0, (t-.55)/.45)**2.1
    X = lambda t, h=1.: -L/2+L*t*(.94+.06*h)
    bm = bmesh.new(); rows = []
    for t in T:
        w = max(wd(t), .012); a, b = zd(t), zk(t); g = lambda f: b+(a-b)*f
        rows.append([bm.verts.new((X(t, f), y, g(f))) for y, f in ((-w, 1), (-w*.95, .66), (-w*.76, .32), (0, 0), (w*.76, .32), (w*.95, .66), (w, 1))])
    M_ = [haut, bande or haut, bas]
    for a, b in zip(rows, rows[1:]):
        for i in range(6): f = bm.faces.new((a[i], b[i], b[i+1], a[i+1])); f.material_index = (0, 1, 2, 2, 1, 0)[i]
    f = bm.faces.new(rows[0]); f.material_index = 0
    ob = fin('coque', bm, M_, angle=55); p = max(ob.data.polygons, key=lambda q: abs(q.center.y))
    if p.normal.y*p.center.y < 0: ob.data.flip_normals()
    # pont, plat-bord, cockpit
    bm = bmesh.new(); e = .045; fl = .20*H/.34; i1 = max(1, round(ck*n)); V = lambda x, y, zz: bm.verts.new((x, y, zz)); A = []
    for i, t in enumerate(T):
        w = max(wd(t), .012); a = zd(t)+.004; x = X(t)
        if 1 <= i <= i1: wi = max(w-e, .01); A.append((V(x, -w, a), V(x, -wi, a), V(x, -wi*.94, a-fl), V(x, wi*.94, a-fl), V(x, wi, a), V(x, w, a)))
        else: A.append(None)
    def q(vs, m): f = bm.faces.new(vs); f.material_index = m
    for i in range(1, i1):
        a, b = A[i], A[i+1]; q((a[0], b[0], b[1], a[1]), 0); q((a[1], b[1], b[2], a[2]), 1); q((a[2], b[2], b[3], a[3]), 2); q((a[3], b[3], b[4], a[4]), 1); q((a[4], b[4], b[5], a[5]), 0)
    q((A[1][1], A[1][2], A[1][3], A[1][4]), 1); a = A[i1]; q((a[4], a[3], a[2], a[1]), 1)
    s0 = (V(X(0), -max(wd(0), .01), zd(0)+.004), V(X(0), wd(0), zd(0)+.004)); a = A[1]; q((s0[0], a[0], a[1], a[4], a[5], s0[1]), 0)
    pr = (A[i1][0], V(X(T[i1]), 0, zd(T[i1])+.012), A[i1][5])
    for i in range(i1+1, n+1): t = T[i]; w = max(wd(t), .012); a = zd(t)+.004; c = (V(X(t), -w, a), V(X(t), 0, a+.035*(w/W)), V(X(t), w, a)); q((pr[0], c[0], c[1], pr[1]), 0); q((pr[1], c[1], c[2], pr[2]), 0); pr = c
    ob = fin('pont', bm, [pont, mur, sol], angle=40); fl_ = [p for p in ob.data.polygons if p.material_index == 2]
    if fl_ and fl_[0].normal.z < 0: ob.data.flip_normals()
    def pt(t, f, o=.004):
        w = wd(t); y = w*(f/.32*.76 if f < .32 else .76+(f-.32)/.34*.19 if f < .66 else .95+(f-.66)/.34*.05); return Vector((X(t, f), -y-o, zk(t)+(zd(t)-zk(t))*f))
    CUR['pt'] = pt
    return {"X": X, "wd": wd, "zd": zd, "fl": fl, "xc": X(T[i1])}
def bouee(loc, rot, r=.13, t=.035):
    for i in range(8): tube([(r*cos(a), r*sin(a), 0) for a in [2*pi*(i+j/4)/8 for j in range(5)]], t, 'rouge' if i % 2 else 'blanc', seg=10, loc=loc, rot=rot, out=.009)
def parebrise(x, z, w, h, inc=34):
    m = Matrix.Rotation(rad(-inc), 3, 'Y')@Euler((pi/2, 0, pi/2)).to_matrix(); r = m.to_euler(); pts = [(-w, 0), (w, 0), (w*.80, h), (-w*.80, h)]
    poly(pts, .018, 'vitre', (x, 0, z), r, out=.009); P = [Vector((x, 0, z))+m@Vector((a, b, .009)) for a, b in pts]; tube([P[0], P[3], P[2], P[1]], .017, 'blanc', seg=8, out=.007)
def moteur(x, z, s=1.):
    box((.17*s, .20*s, .20*s), (x-.05*s, 0, z+.12*s), 'noir', bev=.035*s); box((.18*s, .21*s, .05*s), (x-.05*s, 0, z+.17*s), 'rouge', bev=.012*s, out=.008); box((.07*s, .07*s, .34*s), (x-.06*s, 0, z-.13*s), 'pierref', bev=.01); box((.05, .22*s, .05), (x+.01, 0, z+.02), 'pierref', bev=.01, out=.008)
def pointe(x, y, z, h, col): tube([(x, y, z), (x, y, z+h)], .016, 'blanc', seg=8, out=.008); poly([(0, 0), (.26, .03), (.20, .09), (.26, .16), (0, .18)], .014, col, (x+.01, y+.007, z+h-.20), (pi/2, 0, 0), out=.009)
def guirlande(a, b, n=7, creux=.10):
    a, b = Vector(a), Vector(b); P = [a.lerp(b, i/18)-Vector((0, 0, creux*4*(i/18)*(1-i/18))) for i in range(19)]; tube(P, .008, 'blanc', seg=5, out=.004); rz = math.atan2((b-a).y, (b-a).x)
    for i in range(n): p = P[round((i+.5)*18/n)]; poly([(-.045, 0), (.045, 0), (0, -.10)], .008, ('rouge', 'jaune', 'turq', 'rose')[i % 4], p, (pi/2, 0, rz), out=.007)
def bateau(k, pos):
    s = {1: .92, 2: .96, 3: 1.}[k]; begin('bateau_%d' % k, pos, yaw=-30, s=s)
    if k == 1:
        for x in (-.40, .34): lathe([(0, 0), (.075, 0), (.075, .92), (0, .92)], 'boisf', (x, .46, .075), (pi/2, 0, 0), seg=14); 
        for x, y in ((-.40, -.465), (.34, -.465)): cyl(.055, .055, .008, (x, y, .075), 'boisc', rot=(pi/2, 0, 0), bev=0, out=0)
        c = coque(1.42, .36, .32, 'bois', 'boisf', 'boisc', 'boisf', 'boisc', z=.14, ck=.80, mur='bois')
        for x in (-.30, .16): box((.14, .60, .04), (x, 0, .42), 'boisc', bev=.01)
        for y, a in ((-.10, .10), (.06, -.06)): p = Vector((-.62, y, .50)); q = Vector((.40, y+a*3, .56)); tube([p, q], .020, 'boisc', seg=8, out=.009); poly([(-.03, 0), (.03, 0), (.055, .10), (.045, .24), (-.045, .24), (-.055, .10)], .02, 'rouge', q+Vector((-.02, 0, -.01)), (0, 0, rad(-90)+a*3), out=.010)
        seau((-.10, -.66, 0), 'bleu', 1.1); seau((.16, -.70, 0), 'rouge', 1.1); tube([(.17, -.70, .16), (.24, -.76, .36)], .014, 'boisc', seg=6, out=.006); box((.52, .11, .03), (-.56, -.62, .02), 'boisc', rot=(0, 0, .3), bev=.006, out=.009); box((.50, .11, .03), (-.54, -.60, .05), 'bois', rot=(0, 0, -.1), bev=.006, out=.009); return
    if k == 2:
        for x in (-.44, .30):
            box((.12, .98, .09), (x, 0, .045), 'boisf', bev=.012)
            for y in (-1, 1): box((.10, .10, .26), (x, y*.30, .20), 'boisc', rot=(y*-.35, 0, 0), bev=.012)
        c = coque(1.62, .40, .38, 'rouge', 'blanc', 'blanc', 'boisc', 'jaune', z=.17, ck=.52)
        parebrise(c['xc']+.05, c['zd'](.54)-.005, .27, .20); box((.18, .52, .13), (-.36, 0, .43), 'turq', bev=.03); box((.07, .52, .20), (-.45, 0, .52), 'turq', bev=.03); moteur(-.82, .50); ball(.03, (.70, 0, .66), 'or', out=.008, u=10, v=8); seau((.52, -.62, 0), 'jaune', 1.); bouee((-.02, -.60, .04), (.1, .1, 0), .14); return
    lathe([(0, .055), (.90, .055), (.965, .035), (.98, 0), (0, 0)], 'eau', seg=48)
    for r, a0, a1, t in ((.915, 0, 2*pi, .015), (.74, 3.9, 4.5, .010), (.80, 4.75, 5.05, .010), (.80, 3.3, 3.6, .010)): cl = a1-a0 > 6; n = 120 if cl else 16; tube([(r*(1+.010*sin(14*a))*cos(a), r*(1+.010*sin(14*a))*sin(a), .058) for a in [a0+(a1-a0)*i/n for i in range(n if cl else n+1)]], t, 'mousse', seg=6, closed=cl, out=0)
    for i in range(6): box((.155, .40, .045), (-.72+i*.165, .66-.0*i, .23), 'boisc' if i % 2 else 'bois', bev=.010, out=.010)
    for x, y in ((-.76, .50), (-.76, .84), (.12, .50), (.12, .84)): bamboo((x, y, 0), (x, y, .44 if x < 0 else .96), .036, n=3)
    c = coque(1.72, .43, .42, 'rouge', 'blanc', 'blanc', 'boisc', 'jaune', z=-.13, ck=.50)
    tube([(c['X'](t, .3)*1.0, (c['wd'](t)*.90+.035)*sg, .060) for sg, R_ in ((-1, range(0, 41)), (1, range(40, -1, -1))) for t in [i/40 for i in R_]], .017, 'mousse', seg=6, out=0)
    parebrise(c['xc']+.05, c['zd'](.52)-.005, .30, .24); box((.18, .56, .14), (-.40, 0, .17), 'turq', bev=.03); box((.07, .56, .24), (-.50, 0, .27), 'turq', bev=.03); box((.16, .16, .13), (.02, -.12, .16), 'jaune', bev=.03); moteur(-.88, .27, 1.15)
    for sg in (-1, 1): 
        for i in range(3): t = .60+.10*i; poly([(-.05, -.016), (.05, -.016), (.05, .016), (-.05, .016)], .006, 'jaune', (c['X'](t), sg*.10*(1-.25*i), c['zd'](t)+.030), (0, 0, 0), out=0)
    tong((.36, 0, c['zd'](.70)+.028), (0, rad(-9), rad(-90)), .40, 'turq', 'jaune'); pointe(-.74, 0, .29, .70, 'turq'); ball(.034, (.80, 0, .47), 'or', out=.008, u=10, v=8)
    guirlande((-.74, 0, .93), (.12, .84, .94), 7, .06); bouee((-.76, .45, .27), (pi/2, 0, 0), .11, .030); tube([(.12, .50, .40), (.30, .40, .30), (.52, .22, .46)], .013, 'corde', seg=6, out=.006)
    lathe([(0, 0), (.06, .02), (.085, .09), (.05, .17), (.015, .20), (0, .20)], 'rouge', (.62, -.60, .03), out=.010, seg=16); tube([(.62+.088*cos(2*pi*i/16), -.60+.088*sin(2*pi*i/16), .12) for i in range(16)], .014, 'blanc', closed=True, seg=6, out=0)
