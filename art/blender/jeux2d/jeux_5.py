# v1 — Puissance 4 (plateau, jetons), Fioles (goulot, bouchon, étagère), cube à teinter
lib('jeux_0.py')
_m0 = mats_v
def mats_v():
    _m0(); G = dict(gloss=.45); GG = dict(gloss=.75)
    for n, c, k in (('p4b', '#2f6bf5', G), ('p4c', '#5a92ff', G), ('p4f', '#1f49c4', G), ('p4r', '#f2343f', GG), ('p4rf', '#b51828', G), ('p4rc', '#ff6a6a', G), ('p4j', '#ffcb1f', GG), ('p4jf', '#d9930a', G), ('p4jc', '#ffe36b', G), ('ver', '#cfeaff', dict(gloss=.85)), ('verf', '#8fbfe8', G), ('lieg', '#d9a066', dict(var=.06, scale=9.)), ('liegf', '#a86f3c', dict(var=.05, scale=9.)), ('pla', '#b9743a', dict(var=.07, scale=2.4, stretch=(.5, 5, 6))), ('plac', '#d9985a', dict(var=.05, scale=2.4, stretch=(.5, 5, 6))), ('plaf', '#7d4a22', dict(var=.05, scale=2.4, stretch=(.5, 5, 6))), ('laitn', '#e0a93f', GG), ('cub', '#ffffff', {})): toon('j_'+n, c, **{**dict(var=0, rvar=0), **k})
    # masque des reflets seulement (noir + brillance), à ajouter en clair sur la couleur
    toon('j_refl', '#000000', var=0, rvar=0, gloss=1.)
def plaque_trouee(nx, ny, r, mat, y=0., e=.10, seg=48):
    bm = bmesh.new()
    for i in range(nx):
        for j in range(ny):
            cx, cz = i-(nx-1)/2, j-(ny-1)/2; C, Q = [], []
            for k in range(seg):
                a = 2*pi*(k+.5)/seg; c, s = cos(a), sin(a); m = max(abs(c), abs(s)); C.append(bm.verts.new((cx+r*c, y, cz+r*s))); Q.append(bm.verts.new((cx+.5*c/m, y, cz+.5*s/m)))
            K = {}
            for k in range(seg):
                q = (k+1) % seg; a, b = Q[k].co, Q[q].co; bm.faces.new((C[k], C[q], Q[q], Q[k]))
                if abs(a.x-b.x) > 1e-5 and abs(a.z-b.z) > 1e-5: v = bm.verts.new((a.x if abs(abs(a.x-cx)-.5) < 1e-5 else b.x, y, a.z if abs(abs(a.z-cz)-.5) < 1e-5 else b.z)); bm.faces.new((Q[k], Q[q], v))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); return fin('plaque', bm, mat, out=0, angle=30)
def plateau():
    # 7 x 6 cases d'une unité, trous de rayon .413 ; bord arrondi, pieds
    plaque_trouee(7, 6, .425, 'j_p4b', 0.)
    for i in range(7):
        for j in range(6): cx, cz = i-3, j-2.5; tube([(cx+.440*cos(a), -.01, cz+.440*sin(a)) for a in [2*pi*k/40 for k in range(40)]], .032, 'j_p4c', closed=True, seg=10, out=0)
    for i in range(8):
        for j in range(7): x, z = i-3.5, j-3; (ball(.062, (x, -.02, z), 'j_p4c', sq=(1, .5, 1), out=0, u=16, v=8) if 0 < i < 7 and 0 < j < 6 else None)
    P = []; W, H, R0 = 3.5+.175, 3.+.175, .34
    for cx, cz, a0 in ((W-R0, H-R0, 0), (-W+R0, H-R0, 90), (-W+R0, -H+R0, 180), (W-R0, -H+R0, 270)): P += [(cx+R0*cos(rad(a0+9*k)), -.02, cz+R0*sin(rad(a0+9*k))) for k in range(11)]
    tube(P, .135, 'j_p4b', closed=True, seg=16)
    for q in (-1, 1): box((.40, .50, .62), (q*(W-.12), .10, -H-.22), 'j_p4f', bev=.08); box((.70, .60, .20), (q*(W-.12), .06, -H-.52), 'j_p4b', bev=.07)
def jeton(k):
    a, f, c = (('j_p4r', 'j_p4rf', 'j_p4rc'), ('j_p4j', 'j_p4jf', 'j_p4jc'))[k]; rot = (pi/2, 0, 0)
    lathe([(0, 0), (.485, 0), (.500, .03), (.500, .10), (.470, .15), (.400, .155), (.372, .115), (0, .115)], a, (0, .10, 0), rot, seg=56, angle=40, out=.014); lathe([(.374, .118), (.366, .121), (.350, .118)], f, (0, .10, 0), rot, seg=48, out=0); etoile((0, -.012, 0), .275, c, .050, rot, out=.010)
def goulot():
    # col en verre d'une fiole : anneau bombé (1 unité = largeur de la fiole)
    lathe([(.250, 0), (.300, .012), (.335, .06), (.335, .12), (.300, .165), (.250, .175), (.225, .15), (.225, .03)], 'j_ver', seg=48, angle=70, out=.016); ball(.045, (-.20, -.27, .105), 'j_blanc', sq=(1.5, .3, .55), out=0, u=14, v=8)
def bouchon(): lathe([(0, 0), (.205, 0), (.215, .02), (.262, .27), (.262, .34), (.240, .375), (0, .38)], 'j_lieg', seg=36, angle=40, out=.016); [ball(r, (x, -math.sqrt(max(0, .235**2-x*x))-.004, z), 'j_liegf', sq=(1.4, .3, .8), out=0, u=10, v=6) for x, z, r in ((-.10, .12, .022), (.06, .22, .026), (.13, .09, .017), (-.04, .30, .018), (-.16, .24, .016), (.02, .06, .015))]
def etagere():
    # planche : 10 unités de long, posée à z = 0 (dessus)
    box((10., .9, .30), (0, .1, -.15), 'j_pla', bev=.05, out=.03); box((9.9, .02, .05), (0, -.365, -.045), 'j_plac', bev=0, out=0)
    for q in (-1, 1): box((.42, .30, .62), (q*3.9, -.12, -.52), 'j_plaf', bev=.06, out=.03); ball(.055, (q*3.9, -.29, -.40), 'j_laitn', out=.012, u=14, v=8); ball(.055, (q*3.9, -.29, -.64), 'j_laitn', out=.012, u=14, v=8)
def cube(mode=0, plat=False):
    # cube vu de face, une unité ; mode 0 : ombres (à multiplier), 1 : reflets (à éclaircir)
    c = 'j_refl' if mode else 'j_cub'; o = 0 if mode else .026; box((.93, .60, .93), (0, .30, .5), c, bev=.13, bseg=4, out=o) if False else None
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x*.93, v.co.y*.6, v.co.z*.93))
    fin('box', bm, c, (0, .30, .5), bev=.125, bseg=5, out=o)
    if not plat:
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts: k = .86 if v.co.y < 0 else 1.; v.co = Vector((v.co.x*.62*k, v.co.y*.10, v.co.z*.62*k))
        fin('box', bm, c, (0, -.02, .5), bev=.03, bseg=3, out=0)
