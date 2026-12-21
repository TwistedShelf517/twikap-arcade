
def haut_ok(ob, test):
    # surface ouverte : normales vers l'exterieur
    p = max(ob.data.polygons, key=lambda q: test(q.center)); 
    return p
def parasol(loc, h, r, cols, tilt=(0, 0), drop=.46, g=8, pole=.030):
    ro = Euler((rad(tilt[0]), rad(tilt[1]), 0)); m = ro.to_matrix(); P = lambda v: Vector(loc)+m@Vector(v)
    tube([P((0, 0, 0)), P((0, 0, h+.05))], pole, 'blanc', seg=10); bm = bmesh.new(); nu = 5; na = g*4; rings = []; top = bm.verts.new((0, 0, 0))
    for i in range(1, nu+2):
        u = min(i, nu)/nu; ring = []
        for j in range(na):
            a = 2*pi*j/na; f = (j % 4)/4; k = 1-.05*sin(pi*f)*u; rr = r*sin(u*1.25)/sin(1.25)*k; z = -r*drop*(1-cos(u*1.25))/(1-cos(1.25))
            if i > nu: z -= .10*r+.05*r*sin(pi*f); rr *= 1.01
            ring.append(bm.verts.new((rr*cos(a), rr*sin(a), z)))
        rings.append(ring)
    for j in range(na):
        q = (j+1) % na; f = bm.faces.new((rings[0][j], rings[0][q], top)); f.material_index = (j//4) % len(cols)
        for i in range(nu): f = bm.faces.new((rings[i][j], rings[i+1][j], rings[i+1][q], rings[i][q])); f.material_index = (j//4) % len(cols)
    ob = fin('toile', bm, cols, P((0, 0, h)), ro, angle=30)
    if max(ob.data.polygons, key=lambda q: q.center.z).normal.z < 0: ob.data.flip_normals()
    ball(.045, P((0, 0, h+.045)), 'or', out=.010, u=12, v=8); return ob
def transat(loc, rz, s=1., cols=('turq', 'blanc')):
    m = Euler((0, 0, rz)).to_matrix(); P = lambda a, b, c: Vector(loc)+m@Vector((a*s, b*s, c*s)); pr = [(-.50, .17), (-.30, .14), (-.05, .16), (.12, .23), (.30, .43), (.44, .66)]
    for x in (-.23, .23):
        tube([P(x, y, z) for y, z in pr], .024*s, 'boisc'); tube([P(x, -.44, 0), P(x, -.40, .16)], .022*s, 'boisf'); tube([P(x, .02, 0), P(x, .10, .22)], .022*s, 'boisf'); tube([P(x, .42, 0), P(x, .27, .40)], .020*s, 'boisf')
    bm = bmesh.new(); N = 5; rows = [[bm.verts.new(P(-.21+.42*i/N, y, z+.014)) for i in range(N+1)] for y, z in pr]
    for a, b in zip(rows, rows[1:]):
        for i in range(N): f = bm.faces.new((a[i], a[i+1], b[i+1], b[i])); f.material_index = i % len(cols)
    ob = fin('toile', bm, cols, angle=70)
    if ob.data.polygons[0].normal.z < 0: ob.data.flip_normals()
    ball(.10*s, P(0, .37, .60), 'rouge', sq=(1.7, .55, .85), rot=(rad(-32), 0, rz), out=.010)
def ballon(loc, r, cols=('rouge', 'blanc', 'bleu', 'blanc', 'jaune', 'blanc'), rot=(.5, .5, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=r)
    for f in bm.faces: c = f.calc_center_median(); f.material_index = int(((math.atan2(c.y, c.x)+pi)/(2*pi))*len(cols)) % len(cols)
    fin('ballon', bm, cols, loc, rot, angle=80, out=.012)
def serviette(loc, rz, L, W, cols, n=7):
    m = Euler((0, 0, rz)).to_matrix()
    for i in range(n): box((L/n*1.01, W, .022), Vector(loc)+m@Vector((-L/2+L*(i+.5)/n, 0, .011)), cols[i % len(cols)], rot=(0, 0, rz), bev=0, out=.010)
def seau(loc, col='rouge', s=1.):
    x, y, z = loc; lathe([(0, 0), (.075*s, 0), (.105*s, .17*s), (.115*s, .17*s), (.115*s, .19*s), (.095*s, .19*s), (0, .15*s)], col, loc, out=.010, seg=18)
    tube([(x+.105*s*cos(a), y+.02*s*sin(a), z+.18*s+.11*s*sin(a)) for a in [pi*i/8 for i in range(9)]], .009*s, 'blanc', seg=6, out=.005)
def fanion(loc, h, col, s=.2):
    x, y, z = loc; tube([(x, y, z), (x, y, z+h)], .010, 'boisf', seg=6, out=.006); poly([(0, 0), (s, .05*s/.2), (0, .10*s/.2)], .012, col, (x+.005, y, z+h-.11*s/.2), (pi/2, 0, 0), out=.008)
def chateau(loc, s=1.):
    x, y, z = loc
    def tour(dx, dy, h, r):
        cyl(r*1.12*s, r*.94*s, h*s, (x+dx*s, y+dy*s, z), 'sablef', seg=18, bev=.006, out=.011)
        for i in range(6): a = 2*pi*i/6+.3; box((.045*s, .045*s, .05*s), (x+dx*s+r*.78*s*cos(a), y+dy*s+r*.78*s*sin(a), z+h*s+.018*s), 'sablef', rot=(0, 0, a), bev=.006, out=.008)
    box((.34*s, .14*s, .17*s), (x, y-.02*s, z+.085*s), 'sablef', bev=.01, out=.010); box((.09*s, .03*s, .10*s), (x, y-.10*s, z+.05*s), 'boisf', bev=.01, out=.006)
    tour(0, .10, .38, .115); tour(-.19, -.02, .25, .095); tour(.19, -.02, .25, .095); fanion((x, y+.10*s, z+.38*s), .22*s, 'rouge', .16*s)
def dune(r=.95):
    lathe([(0, .11), (r*.35, .105), (r*.62, .085), (r*.84, .05), (r*.96, .02), (r, 0), (0, 0)], 'sable', seg=40)
def plage(k, pos):
    s = {1: .86, 2: .94, 3: 1.}[k]; begin('plage_%d' % k, pos, s=s); dune(.86 if k == 1 else .94)
    if k == 1:
        serviette((.16, -.30, .085), rad(-24), .92, .40, ('turq', 'blanc')); parasol((-.18, .12, .06), 1.02, .60, ('rouge', 'blanc'), tilt=(4, -9)); seau((-.52, -.36, .06)); tube([(-.30, -.52, .08), (-.16, -.60, .10)], .014, 'jaune', seg=6, out=.006); box((.10, .07, .02), (-.10, -.635, .10), 'jaune', rot=(0, 0, -.5), out=.007); return
    if k == 2:
        parasol((-.12, .22, .08), 1.26, .72, ('rouge', 'blanc'), tilt=(3, -7)); transat((.12, -.18, .09), rad(152), .98); serviette((-.52, -.36, .07), rad(66), .66, .30, ('jaune', 'orange'), 6); ballon((.62, -.44, .20), .15); seau((-.12, -.72, .05), 'turq', .9); return
    parasol((.52, .40, .07), 1.02, .48, ('turq', 'blanc'), tilt=(2, 9)); parasol((-.12, .20, .09), 1.40, .74, ('rouge', 'blanc'), tilt=(3, -6)); transat((.10, -.10, .09), rad(152), .95, ('turq', 'jaune')); chateau((.52, -.46, .05), .92)
    tong((-.66, -.22, .44), (rad(78), 0, rad(20)), 1.12, 'rose', 'jaune'); tong((-.40, -.34, .42), (rad(78), 0, rad(8)), 1.12, 'rose', 'jaune')
    ballon((-.10, -.68, .16), .125); box((.24, .17, .16), (.80, .02, .13), 'bleu', rot=(0, 0, -.35)); box((.26, .19, .05), (.80, .02, .235), 'blanc', rot=(0, 0, -.35))

def abox(bm, size, loc, rot=(0, 0, 0), tx=1., ty=1.):
    r = bmesh.ops.create_cube(bm, size=1); m = Euler(rot).to_matrix()
    for v in r['verts']: k = v.co.z > 0; v.co = m@Vector((v.co.x*size[0]*(tx if k else 1), v.co.y*size[1]*(ty if k else 1), v.co.z*size[2]))+Vector(loc)
def roc(loc, r, mat='pierre'):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
    for v in bm.verts: v.co *= 1+.28*noise_(v.co*(2.2/r)+Vector(loc)*7); v.co.z *= .72
    fin('roc', bm, mat, loc, angle=35, out=.012)
def noise_(p):
    from mathutils import noise as nn
    return nn.noise(p)
def moai(z, s, brut=False):
    bm = bmesh.new(); q = lambda t: tuple(a*s for a in t)
    if brut: abox(bm, q((.70, .58, .52)), q((0, .02, .26))); abox(bm, q((.62, .54, .66)), q((.01, .02, .80)), tx=.88, ty=.88); abox(bm, q((.60, .15, .12)), q((0, -.26, .90))); abox(bm, q((.16, .18, .34)), q((0, -.30, .70)), (rad(-8), 0, 0), .8); abox(bm, q((.16, .60, .20)), q((.30, .0, .56)), (0, .2, .1))
    else:
        abox(bm, q((.60, .52, .78)), q((0, .02, .74)), tx=.84, ty=.86); abox(bm, q((.54, .50, .42)), q((0, 0, .24)), tx=1.09); abox(bm, q((.62, .17, .12)), q((0, -.26, .885))); abox(bm, q((.15, .20, .40)), q((0, -.32, .70)), (rad(-10), 0, 0), .75); abox(bm, q((.25, .17, .12)), q((0, -.36, .53)))
        abox(bm, q((.36, .13, .055)), q((0, -.275, .395))); abox(bm, q((.31, .13, .055)), q((0, -.275, .305))); abox(bm, q((.40, .14, .14)), q((0, -.25, .13)))
        for x in (-1, 1): abox(bm, q((.09, .18, .46)), q((x*.335, 0, .70))); abox(bm, q((.10, .13, .14)), q((x*.345, -.01, .44)))
    fin('moai', bm, 'peau', (0, 0, z), angle=60, remesh=.020*s)
    if not brut:
        for x in (-1, 1): ball(.078*s, (x*.155*s, -.236*s, z+.775*s), 'pierref', sq=(1.15, .30, .66), out=0)
def torche(x, y, h):
    bamboo((x, y, 0), (x, y, h), .034, n=4); lathe([(0, 0), (.05, 0), (.095, .10), (.105, .12), (0, .11)], 'boisf', (x, y, h-.02), out=.010, seg=16)
    lathe([(0, 0), (.075, .05), (.085, .11), (.055, .20), (.02, .29), (0, .33)], 'orange', (x, y, h+.08), out=.010, seg=14); lathe([(0, 0), (.045, .03), (.05, .08), (.025, .15), (0, .20)], 'lampe', (x, y-.05, h+.085), out=0, seg=12)
def socle(r, h, or_=False):
    cyl(r, r*.95, h, (0, 0, 0), 'pierre', seg=10, bev=.02); cyl(r*.84, r*.80, h*.7, (0, 0, h), 'pierre', seg=10, bev=.02)
    if or_: tube([(r*.845*cos(2*pi*i/40), r*.845*sin(2*pi*i/40), h+.05) for i in range(40)], .026, 'or', closed=True, out=.009)
def herbe(x, y, z, s=1.):
    for i in range(5): a = 2*pi*i/5+x*9; tube([(x, y, z), (x+.03*s*cos(a), y+.03*s*sin(a), z+.09*s), (x+.09*s*cos(a), y+.09*s*sin(a), z+.13*s)], [.022*s, .018*s, .003], 'vert' if i % 2 else 'vertf', seg=5, out=.007)
def statue(k, pos):
    s = {1: .90, 2: .96, 3: 1.}[k]; begin('statue_%d' % k, pos, yaw=-22, s=s)
    if k == 1:
        cyl(.60, .58, .10, (0, 0, 0), 'pierref', seg=10, bev=.02); moai(.08, 1.04, True)
        for x in (-.60, -.18): bamboo((x, -.52, 0), (x, -.52, 1.16), .030, 'bambouv', n=4)
        bamboo((-.68, -.52, .60), (-.10, -.52, .60), .026, n=3); bamboo((-.68, -.52, 1.08), (-.10, -.52, 1.08), .026, n=3); 
        for y in (-.52, -.42): box((.66, .10, .035), (-.39, y, .645), 'boisc', bev=.008, out=.009)
        for x in (.30, .50): tube([(x, -.72, .0), (x-.02, -.34, 1.0)], .022, 'bois', seg=8, out=.009)
        for i in range(6): t = (i+.7)/6.4; tube([(.29, -.72+.38*t, t), (.50, -.72+.38*t, t)], .016, 'boisc', seg=6, out=.007)
        for x, y, r in ((.70, -.12, .12), (.62, .14, .09), (-.66, -.10, .10), (-.02, -.74, .085), (.12, -.80, .06)): roc((x, y, r*.5), r)
        tube([(-.44, -.50, .68), (-.30, -.47, .74)], .014, 'boisc', seg=6, out=.006); box((.10, .055, .055), (-.29, -.467, .745), 'pierref', rot=(0, -.4, .2), out=.007); return
    if k == 2:
        socle(.70, .10); moai(.16, 1.16)
        for x, y, z, r in ((-.12, .05, 1.47, .16), (.10, .0, 1.475, .12), (.30, -.10, 1.05, .07)): ball(r, (x, y, z), 'vert', sq=(1, 1, .32), out=.009, u=12, v=8)
        for x, y in ((-.56, -.42), (.60, -.30), (.38, -.60), (-.70, .06)): herbe(x, y, .02, 1.2)
        fleur((-.40, -.58, .12), 'rose', .10, (.5, 0, 0)); fleur((.52, -.50, .12), 'jaune', .09, (.5, 0, 0)); return
    socle(.74, .11, True); S = 1.22; z = .18; moai(z, S)
    cyl(.32, .29, .22, (0, .02, z+1.12*S), 'brique', seg=24, bev=.025); cyl(.15, .13, .09, (0, .02, z+1.12*S+.21), 'brique', seg=18, bev=.02)
    ze = z+.775*S; ye = -.375*S; len_ = [(-.115, .06), (-.10, .085), (.10, .085), (.118, .06), (.10, -.045), (.05, -.085), (-.04, -.085), (-.10, -.045)]
    for x in (-1, 1):
        c = Vector((x*.155*S, ye, ze)); L = [(a*x*S*1.12, b*S*1.12) for a, b in len_]; L = L if x > 0 else L[::-1]
        poly([(a*1.17, b*1.20) for a, b in L], .03, 'or', c+Vector((0, .03, 0)), (pi/2, 0, 0), bev=.006, out=.010); poly(L, .022, 'noir', c, (pi/2, 0, 0), bev=.005, out=0); poly([(a*.28-.035*S, b*.34+.030*S) for a, b in L], .006, 'verre', c+Vector((0, -.022, 0)), (pi/2, 0, 0), out=0)
        tube([(x*.28*S, ye+.01, ze+.05), (x*.36*S, -.12*S, ze+.05), (x*.37*S, .02*S, ze+.03)], .020, 'or', seg=8, out=.008)
    tube([(-.05*S, ye-.005, ze+.05), (0, ye-.025, ze+.065), (.05*S, ye-.005, ze+.05)], .020, 'or', seg=8, out=.008)
    for i in range(18): a = 2*pi*i/18; fleur((.385*S*cos(a), -.02*S+.375*S*sin(a), z+.09*S-.03*sin(a)), ('rose', 'jaune', 'blanc', 'rouge')[i % 4] if i % 4 != 1 else 'orange', .105, (rad(58)*-sin(a), rad(58)*cos(a), 0))
    torche(-.76, -.30, .98); torche(.76, -.30, .98)
    for x, y in ((-.50, -.60), (.50, -.60)): herbe(x, y, .02, 1.1)
