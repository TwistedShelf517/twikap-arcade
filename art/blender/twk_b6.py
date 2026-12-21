
def mats4():
    mats3()
    for n, c in (('i_rose', '#ff3d8b'), ('i_cyan', '#19c3e6'), ('i_jaune', '#ffc81e'), ('i_violet', '#9340f0'), ('i_vert', '#2fbf4a'), ('i_rouge', '#f0392f'), ('i_bleu', '#2b6df6'), ('i_orange', '#ff8424'), ('i_lilas', '#a9b4ff'), ('i_corail', '#ff7a6b'), ('i_vertf', '#1f8a3c'), ('i_vertc', '#8fe05a'), ('i_ventre', '#d8f5a2')): toon(n, c, var=.02, rvar=0, gloss=.55)
    toon('i_noir', '#23202e', var=.02, rvar=0, gloss=.5); toon('i_blanc', '#ffffff', var=0, rvar=0, gloss=.3); toon('i_gris', '#8d97a8', var=.03, rvar=0, gloss=.5); toon('i_peau', '#ffcf9f', var=.02, rvar=0); toon('i_nuit', '#14235c', var=0, rvar=0); toon('i_pneu', '#33303a', var=.04, rvar=0, gloss=.25); toon('i_carr', '#d3262b', var=.03, rvar=0, gloss=.65); toon('i_lum', '#fff3b0', var=0, rvar=0, glow=.8); toon('i_herbe', '#6cc644', var=.06, rvar=0, scale=5.); toon('i_terre', '#9a5a2c', var=.08, rvar=0, scale=4.)
def courbe(P, n=8):
    P = [Vector(p) for p in P]; Q = [P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; o = []
    for i in range(1, len(Q)-2):
        a, b, c, d = Q[i-1:i+3]
        for j in range(n): t = j/n; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o+[P[-1]]
def tube2(pts, rf, mats_, pas=3, seg=16, out=None):
    pts = [Vector(p) for p in pts]; bm = bmesh.new(); rings = []; n = len(pts); up = None
    for i, p in enumerate(pts):
        t = (pts[min(i+1, n-1)]-pts[max(i-1, 0)]).normalized()
        if up is None: up = t.orthogonal().normalized()
        up = (up-t*up.dot(t)).normalized(); s = t.cross(up); r = rf(i/(n-1)); rings.append([bm.verts.new(p+up*r*cos(2*pi*k/seg)+s*r*sin(2*pi*k/seg)) for k in range(seg)])
    for i in range(n-1):
        for k in range(seg): f = bm.faces.new((rings[i][k], rings[i][(k+1) % seg], rings[i+1][(k+1) % seg], rings[i+1][k])); f.material_index = (i//pas) % len(mats_)
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1]); return fin('tube', bm, mats_, out=out, angle=80)
def texte(t, size, depth, mat, loc, rot=(pi/2, 0, 0), out=None):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = t; cu.size = size; cu.extrude = depth; cu.bevel_depth = size*.02; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.resolution_u = 4
    for p in ('C:\\Windows\\Fonts\\ariblk.ttf', 'C:\\Windows\\Fonts\\arialbd.ttf'):
        if os_.path.exists(p): cu.font = bpy.data.fonts.load(p, check_existing=True); break
    o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = o.evaluated_get(dg).to_mesh(); bm = bmesh.new(); bm.from_mesh(me); o.evaluated_get(dg).to_mesh_clear(); bpy.data.objects.remove(o, do_unlink=True)
    for v in list(bm.faces): v.material_index = 0
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005); return fin('texte', bm, mat, loc, rot, out=out, angle=35)
import os as os_
def etoile(loc, r, mat='i_jaune', d=.08, rot=(pi/2, 0, 0), out=None):
    P = [((r if i % 2 == 0 else r*.48)*cos(pi/2+pi*i/5), (r if i % 2 == 0 else r*.48)*sin(pi/2+pi*i/5)) for i in range(10)]; return poly(P, d, mat, loc, rot, bev=.02*r/.3, out=out)
def oeil(loc, r, reg=(0, -1, 0), pup='i_noir'):
    n = Vector(reg).normalized(); ball(r, loc, 'i_blanc', out=.012, u=16, v=10); ball(r*.58, Vector(loc)+n*r*.56, pup, out=0, u=14, v=8); ball(r*.20, Vector(loc)+n*r*1.02+Vector((-r*.20, 0, r*.24)), 'i_blanc', out=0, u=8, v=6)
def flamme(loc, s, c1='i_orange', c2='i_jaune', rot=(0, 0, 0)):
    m = Euler(rot).to_matrix(); lathe([(0, 0), (.13*s, .06*s), (.17*s, .17*s), (.12*s, .33*s), (.045*s, .50*s), (0, .60*s)], c1, loc, rot, seg=16); lathe([(0, 0), (.08*s, .05*s), (.10*s, .12*s), (.05*s, .26*s), (0, .36*s)], c2, Vector(loc)+m@Vector((0, -.10*s, .02*s)), rot, out=0, seg=14)

def ic_wheel():
    begin('icone_wheel', IP('wheel'), yaw=-16); C = ('i_rose', 'i_cyan', 'i_jaune', 'i_violet', 'i_vert'); R0 = .98; z = 1.05
    for i, c in enumerate(C):
        a0 = pi/2+pi/5-2*pi*i/5; P = [(0, 0)]+[(R0*cos(a0-2*pi/5*j/14), R0*sin(a0-2*pi/5*j/14)) for j in range(15)]; poly(P, .16, c, (0, .08, z), (pi/2, 0, 0), out=.012)
    T = [(1.06*cos(2*pi*i/64), -.0, z+1.06*sin(2*pi*i/64)) for i in range(64)]; tube(T, .125, 'or', seg=14, closed=True)
    for i in range(15): a = 2*pi*i/15; ball(.052, (1.06*cos(a), -.12, z+1.06*sin(a)), 'i_lum', out=.006, u=12, v=8)
    cyl(.27, .25, .16, (0, -.05, z), 'or', rot=(pi/2, 0, 0), bev=.03); etoile((0, -.20, z), .19, 'i_blanc', .05, out=.010); poly([(-.24, .26), (.24, .26), (0, -.30)], .20, 'i_rouge', (0, -.06, z+1.13), (pi/2, 0, 0), bev=.04)
def ic_snake():
    begin('icone_snake', IP('snake')); P = courbe([(-.98, .42, .10), (-.62, .80, .16), (.10, .82, .20), (.72, .58, .21), (.62, .12, .22), (-.10, .04, .22), (-.74, -.16, .22), (-.70, -.66, .22), (-.05, -.74, .24), (.38, -.62, .30)], 9)
    tube2(P, lambda t: .235*min(1, .10+t*3.2), ['i_vert', 'i_vertc'], pas=5, seg=20); h = Vector((.62, -.62, .40)); ball(.36, h, 'i_vert', sq=(1.12, 1., .82))
    for s in (-1, 1): oeil(h+Vector((.10+.10*s*-1*.0, -.02, 0))+Vector((s*.17, -.14, .25)), .125, (0, -.8, .55))
    tube([h+Vector((.05, -.36, -.06)), h+Vector((.07, -.50, -.08)), h+Vector((.02, -.60, -.10))], .025, 'i_rouge', seg=8, out=.007); tube([h+Vector((.07, -.50, -.08)), h+Vector((.14, -.59, -.10))], .022, 'i_rouge', seg=8, out=.007)
    ball(.25, (.86, .06, .25), 'i_rouge', sq=(1, 1, .92)); tube([(.86, .06, .46), (.89, .06, .60)], .025, 'boisf', seg=8, out=.007); poly([(0, 0), (.10, .07), (.22, .06), (.14, -.03)], .02, 'i_vertc', (.89, .04, .55), (pi/2, 0, 0), out=.008)
def ic_g2048():
    begin('icone_g2048', IP('g2048'), yaw=-14); box((1.95, .55, 1.95), (0, .1, 1.02), 'i_orange', bev=.24); box((1.62, .05, 1.62), (0, -.18, 1.02), 'i_jaune', bev=.02, out=0); texte('20', .92, .07, 'i_blanc', (0, -.26, 1.42), out=.014); texte('48', .92, .07, 'i_blanc', (0, -.26, .66), out=.014)
def ic_blocs():
    begin('icone_blocs', IP('blocs'), yaw=-24); c = .50
    for col, L in (('i_cyan', ((0, 0), (1, 0), (2, 0), (1, 1))), ('i_jaune', ((3, 0), (3, 1), (3, 2), (2, 2))), ('i_rose', ((0, 1), (0, 2), (1, 2), (1, 3))), ('i_vert', ((2, 1),))):
        for x, z in L: box((c*.985, c*.985, c*.985), ((x-1.5)*c, 0, (z+.5)*c), col, bev=.07); box((c*.52, .02, c*.52), ((x-1.5)*c, -c*.5, (z+.5)*c), col, bev=.0, out=.005)
def ic_space():
    begin('icone_space', IP('space')); m0 = len(CUR['list'])
    lathe([(0, 0), (.20, 0), (.30, .14), (.36, .46), (.33, .84), (.21, 1.18), (.21, 1.181)], 'i_blanc', (0, 0, .30), seg=28); lathe([(.215, 0), (.13, .20), (.04, .36), (0, .39)], 'i_rouge', (0, 0, 1.47), seg=28); lathe([(.31, 0), (.345, .10), (.31, .10)], 'i_rouge', (0, 0, .42), seg=28)
    tube([(.19*cos(2*pi*i/20), -.325, 1.02+.19*sin(2*pi*i/20)) for i in range(20)], .045, 'i_gris', closed=True, seg=10); ball(.165, (0, -.29, 1.02), 'i_cyan', sq=(1, .45, 1), out=0)
    for a in (0, 130, 230): poly([(.26, .34), (.62, -.02), (.62, .26), (.34, .74)], .09, 'i_rouge', (-.045*sin(rad(a)), .045*cos(rad(a)), .30), (pi/2, 0, rad(a)), bev=.02)
    cyl(.15, .20, .12, (0, 0, .20), 'i_gris'); flamme((0, 0, .26), 1.25, rot=(pi, 0, 0)); tourne(CUR['list'][m0:], (0, 0, .95), (6, 30, 0), (-.05, 0, .08))
    ball(.24, (-.70, .3, 1.66), 'i_violet'); tube([(-.70+.40*cos(2*pi*i/40), .3+.12*sin(2*pi*i/40), 1.66+.14*cos(2*pi*i/40)) for i in range(40)], .035, 'i_jaune', closed=True, seg=8, out=.009)
    for x, z, r in ((.80, 1.80, .15), (-.80, .56, .13), (.86, .52, .10)): etoile((x, .2, z), r, 'i_jaune', .05, out=.010)
def ic_bblast():
    begin('icone_bblast', IP('bblast'), yaw=-18); c = .66; G = (('i_rose', 'i_rose', 'i_jaune'), ('i_cyan', None, 'i_jaune'), ('i_vert', 'i_violet', 'i_violet'))
    for r, row in enumerate(G):
        for x, col in enumerate(row):
            if col: box((c*.96, c*.80, c*.96), ((x-1)*c, 0, (2.5-r)*c), col, bev=.10); box((c*.50, .02, c*.50), ((x-1)*c, -c*.405, (2.5-r)*c), col, bev=0, out=.006)
    etoile((0, -.10, 1.5*c), .33, 'i_lum', .14)
    for a in range(8): b = 2*pi*a/8+.2; box((.045, .04, .16), (.44*cos(b), -.34, 1.5*c+.44*sin(b)), 'i_lum', rot=(0, pi/2-b, 0), bev=.01, out=.007)
def ic_arrows():
    begin('icone_arrows', IP('arrows'), yaw=-10); 
    def f(P, col, d): tube(P, .165, col, seg=18); v = Vector(d).normalized(); q = v.to_track_quat('Z', 'Y').to_euler(); cyl(.38, .0, .52, Vector(P[-1])-v*.02, col, rot=q, seg=26, bev=0)
    f([(-.72, 0, .20), (-.72, 0, 1.30), (-.70, 0, 1.42), (-.62, 0, 1.52), (-.50, 0, 1.55), (.30, 0, 1.55)], 'i_lilas', (1, 0, 0)); f([(-.22, -.05, .98), (.52, -.05, .98), (.64, -.05, .95), (.72, -.05, .86), (.74, -.05, .74), (.74, -.05, .62)], 'i_corail', (0, 0, -1))
def ic_potions():
    begin('icone_potions', IP('potions'), yaw=0)
    def t(x, L, rz, H=1.62):
        n = len(CUR['list']); r = .34; z = .34; c0, h0 = L[0]
        lathe([(0, -r), (r*.40, -r*.92), (r*.74, -r*.67), (r*.95, -r*.28), (r, 0), (r, h0), (0, h0)], c0, (x, 0, z), seg=28); z += h0
        for c, h in L[1:]: cyl(r, r, h, (x, 0, z), c, bev=0, seg=28, out=.012); z += h
        cyl(r*1.0, r*1.0, H-z, (x, 0, z), 'verre2', bev=0, seg=28); cyl(r*1.22, r*1.22, .13, (x, 0, H-.02), 'verre2', bev=.03, seg=28); cyl(r*.86, r*.72, .22, (x, 0, H+.10), 'boisc', bev=.03)
        poly([(-.045, 0), (.045, 0), (.045, .80), (-.045, .80)], .01, 'i_blanc', (x-.17, -r*.90, .46), (pi/2, 0, rad(-26)), bev=0, out=0); ball(.045, (x-.17, -r*.90, 1.36), 'i_blanc', sq=(1, .4, 1), out=0, u=10, v=8)
        for bx, bz, br in ((.10, .52, .045), (.02, .70, .03), (.14, .95, .035)): ball(br, (x+bx, -r*.93, bz), 'i_blanc', sq=(1, .4, 1), out=0, u=10, v=8)
        tourne(CUR['list'][n:], (x, 0, .3), (0, rz, 0))
    t(-.46, (('i_rose', .30), ('i_jaune', .34), ('i_cyan', .30)), -8); t(.48, (('i_vert', .46), ('i_violet', .30)), 9)
    for x, z, r, c in ((-.04, 2.02, .10, 'i_cyan'), (.10, 1.76, .06, 'i_rose')): ball(r, (x, -.2, z), c, out=.010, u=14, v=10)
def ic_lizard():
    begin('icone_lizard', IP('lizard'), yaw=0); poly([(1.18*cos(a)*(1-.25*sin(a)**2), .86*sin(a)) for a in [2*pi*i/28 for i in range(28)]], .06, 'vertf', (0, 0, 0), (0, 0, .5), bev=.01); tube([(-1.0, -.52, .07), (0, 0, .09), (1.0, .52, .07)], .022, 'i_vertc', seg=6, out=0)
    P = courbe([(-.98, .55, .12), (-.90, .18, .14), (-.55, .02, .18), (-.12, .14, .24), (.22, .06, .26), (.46, -.18, .28)], 8); tube2(P, lambda t: .04+.25*min(1, t*1.7)**1.2, ['i_vertc'], seg=18)
    for x, y, r in ((-.20, .10, .06), (.06, .16, .07), (.22, -.04, .05), (-.44, .03, .045)): ball(r, (x, y, .47-.12*abs(x-.1)), 'i_jaune', sq=(1, 1, .45), out=0, u=12, v=8)
    for a, b, c in (((-.05, .30, .20), (-.10, .62, .16), (.12, .74, .08)), ((-.22, -.06, .18), (-.38, -.36, .16), (-.22, -.52, .08)), ((.36, .16, .22), (.60, .40, .16), (.82, .34, .08)), ((.20, -.26, .20), (.08, -.56, .16), (.26, -.70, .08))):
        tube([a, b, c], [.10, .085, .07], 'i_vertc', seg=12)
        for d in (-.7, 0, .7): e = Vector(c)-Vector(b); g = math.atan2(e.y, e.x)+d; ball(.055, Vector(c)+Vector((.10*cos(g), .10*sin(g), 0)), 'i_vertc', out=.010, u=10, v=8)
    h = Vector((.62, -.34, .36)); ball(.34, h, 'i_vertc', sq=(1.1, 1.02, .78))
    for s in (-1, 1): oeil(h+Vector((s*.21-.02, -.05-.06*s*0, .22)), .15, (.10*s, -.75, .5))
    tube([h+Vector((-.13, -.33, -.05)), h+Vector((0, -.37, -.09)), h+Vector((.14, -.33, -.05))], .014, 'i_vertf', seg=6, out=0)
def roue(loc, r, w, jante='i_jaune'):
    cyl(r, r, w, Vector(loc)+Vector((0, w/2, 0)), 'i_pneu', rot=(pi/2, 0, 0), seg=26, bev=.05); cyl(r*.52, r*.48, .03, Vector(loc)+Vector((0, -w/2+.01, 0)), jante, rot=(pi/2, 0, 0), seg=18, bev=.01)
    for i in range(12): a = 2*pi*i/12; box((.10, w*1.04, .07), Vector(loc)+Vector((r*cos(a), 0, r*sin(a))), 'i_pneu', rot=(0, pi/2-a, 0), bev=.015, out=.010)
def ic_race():
    begin('icone_race', IP('race'), yaw=-24); ball(1.9, (.1, .3, -1.72), 'i_herbe', sq=(1, .8, 1)); n = len(CUR['list'])
    for x in (-.60, .62): roue((x, .42, .42), .36, .26); roue((x, -.42, .42), .36, .26)
    box((1.55, .62, .24), (0, 0, .66), 'i_carr', bev=.07); poly([(-.80, 0), (.82, 0), (.95, .16), (.42, .30), (-.80, .34)], .60, 'i_carr', (0, .30, .70), (pi/2, 0, 0), bev=.05); box((.55, .50, .10), (-.12, 0, 1.02), 'i_noir', bev=.03)
    for y in (-.27, .27): tube([(-.52, y, .98), (-.46, y, 1.50), (.14, y, 1.50), (.40, y, 1.00)], .040, 'i_gris', seg=10, out=.010)
    for x in (-.46, .14): tube([(x, -.27, 1.50), (x, .27, 1.50)], .040, 'i_gris', seg=10, out=.010)
    ball(.22, (-.14, 0, 1.24), 'i_bleu'); box((.12, .30, .11), (.03, 0, 1.24), 'i_noir', bev=.04, out=.006)
    for y in (-.20, .20): ball(.085, (.90, y, .84), 'i_lum', out=.010, u=12, v=8)
    tourne(CUR['list'][n:], (0, 0, .4), (0, -9, 0), (0, 0, .06))
def ic_plat():
    begin('icone_plat', IP('plat'), yaw=-16); box((1.9, .9, .36), (0, 0, .18), 'i_terre', bev=.06); box((1.98, .98, .20), (0, 0, .42), 'i_herbe', bev=.07)
    for i, x in enumerate((-.72, -.30, .22, .66)): box((.20, .06, .13), (x, -.49, .33), 'i_herbe', bev=.05, out=.008)
    z = .52; hx = -.14; n = len(CUR['list'])
    for q in (-1, 1): tube([(hx+q*.11, 0, z+.42), (hx+q*.14, -.02, z+.22), (hx+q*.13, 0, z+.08)], .085, 'i_bleu', seg=12); ball(.12, (hx+q*.13, -.05, z+.07), 'i_blanc', sq=(.9, 1.35, .62), u=14, v=8)
    lathe([(0, 0), (.20, 0), (.245, .08), (.235, .28), (.17, .42), (0, .44)], 'i_orange', (hx, 0, z+.36), seg=24); box((.36, .18, .38), (hx, .25, z+.60), 'i_jaune', bev=.07); tube([(hx+.225*cos(a), -.0+.225*sin(a), z+.40) for a in [2*pi*i/24 for i in range(24)]], .035, 'i_blanc', closed=True, seg=8, out=.008)
    tube([(hx-.17, 0, z+.70), (hx-.40, -.06, z+.86), (hx-.46, -.08, z+1.10)], .072, 'i_orange', seg=12); ball(.095, (hx-.47, -.08, z+1.19), 'i_peau', u=14, v=10); tube([(hx+.17, 0, z+.70), (hx+.36, -.14, z+.60), (hx+.46, -.22, z+.72)], .072, 'i_orange', seg=12); ball(.095, (hx+.49, -.25, z+.78), 'i_peau', u=14, v=10)
    ball(.29, (hx, -.02, z+1.05), 'i_peau', sq=(1, .96, 1.02)); ball(.30, (hx, .05, z+1.09), 'boisf', sq=(1.02, .92, .98), u=18, v=12)
    for q, d in ((-.20, .10), (-.08, .05), (.06, .06), (.18, .12)): ball(.085, (hx+q, -.25+d*.5, z+1.21), 'boisf', out=.008, u=10, v=8)
    lathe([(.325, 0), (.325, .07), (.27, .19), (.14, .27), (0, .285)], 'turq', (hx, .03, z+1.17), seg=28); poly([(.27*cos(a), .24*sin(a)) for a in [pi+pi*i/12 for i in range(13)]], .045, 'turq', (hx, -.22, z+1.20), (rad(10), 0, 0), bev=.01)
    for q in (-1, 1): ball(.050, (hx+q*.105, -.275, z+1.05), 'i_noir', sq=(.8, .5, 1.25), out=0, u=12, v=8); ball(.040, (hx+q*.185, -.235, z+.95), 'i_rose', sq=(1.1, .4, .7), out=0, u=10, v=6)
    tube([(hx-.07, -.292, z+.94), (hx, -.303, z+.905), (hx+.07, -.292, z+.94)], .014, 'i_rouge', seg=6, out=0); tourne(CUR['list'][n:], (hx, 0, z), (0, 0, 0), (0, 0, .05))
    cyl(.24, .24, .09, (.68, -.05, 1.62), 'or', rot=(pi/2, 0, .2), bev=.025); cyl(.15, .15, .02, (.675, -.135, 1.62), 'i_jaune', rot=(pi/2, 0, .2), bev=.004, out=.006); cyl(.10, .10, .22, (.70, -.05, .52), 'creme', bev=.02); lathe([(.24, 0), (.23, .08), (.14, .20), (0, .25)], 'i_rose', (.70, -.05, .72), seg=22)
def ic_p4():
    begin('icone_p4', IP('p4'), yaw=-20); box((2.0, .34, 1.62), (0, 0, .98), 'i_bleu', bev=.09); box((2.14, .50, .14), (0, 0, .10), 'i_bleu', bev=.05); G = ((0, 0, 'j', 0), (0, 'r', 'j', 0), ('r', 'j', 'r', 'j'))
    for r, row in enumerate(G):
        for x, c in enumerate(row):
            p = ((x-1.5)*.46, -.175, 1.50-r*.50); tube([(p[0]+.195*cos(2*pi*i/24), p[1]-.005, p[2]+.195*sin(2*pi*i/24)) for i in range(24)], .022, 'i_bleu', closed=True, seg=8, out=.006); cyl(.185, .185, .02, p, {'j': 'i_jaune', 'r': 'i_rouge', 0: 'i_nuit'}[c], rot=(pi/2, 0, 0), bev=0, out=0)
            if c: cyl(.115, .115, .012, (p[0], p[1]-.018, p[2]), {'j': 'i_jaune', 'r': 'i_rouge'}[c], rot=(pi/2, 0, 0), bev=0, out=.005)
    cyl(.235, .235, .13, (.23, .06, 2.08), 'i_rouge', rot=(pi/2, 0, 0), bev=.03)
def ic_carnage():
    begin('icone_carnage', IP('carnage'), yaw=26)
    for x, y, s, a in ((-.55, .75, 1.75, -8), (0, .85, 2.35, 2), (.55, .75, 1.85, 10), (-.86, .6, 1.05, -14), (.88, .6, 1.15, 14)): flamme((x, y, .25), s, rot=(0, rad(a), 0))
    for x in (-.70, .70):
        for y in (-.62, .55): cyl(.30, .30, .26, (x-.13, y, .30), 'i_pneu', rot=(0, pi/2, 0), seg=22, bev=.05); cyl(.15, .14, .03, (x+(.13 if x > 0 else -.16), y, .30), 'i_gris', rot=(0, pi/2, 0), seg=14, bev=.01)
    box((1.36, 1.95, .34), (0, 0, .50), 'i_carr', bev=.09); box((1.24, .80, .20), (0, -.52, .72), 'i_carr', bev=.08); box((1.02, .92, .40), (0, .22, .88), 'i_carr', bev=.12, taper=.80); box((.86, .05, .26), (0, -.215, .91), 'i_nuit', rot=(rad(-14), 0, 0), bev=.03, out=.010)
    for s in (-1, 1): box((.18, .05, .13), (s*.46, -.985, .60), 'i_lum', bev=.03); box((.10, .82, .02), (s*.14, -.52, .825), 'i_noir', bev=0, out=0)
    box((1.50, .16, .20), (0, -1.05, .36), 'i_gris', bev=.05)
    for i in range(5): cyl(.075, 0, .30, (-.56+i*.28, -1.12, .37), 'i_gris', rot=(pi/2, 0, 0), seg=12, bev=0)
    box((.34, .30, .20), (0, -.45, .90), 'i_noir', bev=.05)
    for s in (-1, 1): cyl(.055, .055, .46, (s*.09, -.55, .92), 'i_gris', rot=(pi/2, 0, 0), seg=12)
def ic_tong():
    begin('icone_tong', IP('tong'), yaw=0); s = 2.75; ball(1.5, (0, .3, -1.36), 'sable', sq=(1, .8, 1)); tong((0, .12, 1.10), (pi/2, 0, 0), s, 'i_rose', 'i_cyan'); y = -.24
    for q in (-1, 1): oeil((q*.17-.0, y, 1.02), .15, (0, -1, -.05)); box((.27, .07, .085), (q*.18, y-.12, 1.20), 'i_noir', rot=(0, rad(-q*24), 0), bev=.02, out=0)
    poly([(-.21, .02), (-.12, .09), (.12, .09), (.21, .02), (.14, -.13), (-.14, -.13)], .06, 'i_noir', (0, y+.04, .68), (pi/2, 0, 0), bev=.015, out=.012)
    for x in (-.10, 0, .10): poly([(-.045, 0), (.045, 0), (0, -.07)], .03, 'i_blanc', (x, y-.02, .775), (pi/2, 0, 0), out=0)
    for q in (-1, 1): tube(courbe([(q*.36, .02, .95), (q*.68, -.08, .92), (q*.86, -.12, 1.22), (q*.84, -.12, 1.42)], 5), .085, 'i_rose', seg=12); ball(.16, (q*.84, -.14, 1.52), 'i_rose', u=16, v=10); box((.17, .34, .12), (q*.17, -.10, .10), 'i_rose', bev=.05)
IC = ('wheel', 'snake', 'g2048', 'blocs', 'space', 'bblast', 'arrows', 'potions', 'lizard', 'race', 'plat', 'p4', 'carnage', 'tong')
IP = lambda n: (3.4*(IC.index(n) % 7), 30+5*(IC.index(n)//7), 0)
VUE = {'wheel': (12, 1.06, 2.72), 'snake': (50, .16, 2.55), 'g2048': (12, 1.00, 2.55), 'blocs': (20, .98, 2.75), 'space': (6, 1.02, 2.45), 'bblast': (14, .98, 2.60), 'arrows': (10, .92, 2.45), 'potions': (12, 1.06, 2.36), 'lizard': (52, .14, 2.55), 'race': (17, .74, 2.60), 'plat': (13, 1.03, 2.55), 'p4': (13, 1.10, 2.72), 'carnage': (18, .80, 2.78), 'tong': (7, 1.02, 2.42)}

TONG_L = TONG
def _lisse():
    P = [Vector((x, y, 0)) for x, y in TONG_L]; n = len(P); o = []
    for i in range(n):
        a, b, c, d = P[i-1], P[i], P[(i+1) % n], P[(i+2) % n]
        for j in range(5): t = j/5; q = .5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3); o.append((q.x, q.y))
    return o
TONG = _lisse()
