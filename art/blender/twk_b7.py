
from mathutils.bvhtree import BVHTree
def mats5():
    mats4()
    for n, c, k in (('tuile', '#e2543a', {}), ('tuilef', '#b93a2a', {}), ('tuileb', '#3f7fc9', {}), ('platre', '#fff3dc', {}), ('platref', '#e8cfa6', {}), ('metal', '#c3ccd8', dict(gloss=.6)), ('metalf', '#5a6377', dict(gloss=.5)), ('gres', '#ecc079', dict(scale=5., var=.08)), ('gresf', '#cf9a52', dict(scale=5., var=.08)), ('gresc', '#f9dda6', dict(scale=5., var=.06)),
                    ('neige', '#f6fbff', dict(var=.02)), ('neigef', '#cfe6f8', dict(var=.03)), ('glace', '#9fe0ff', dict(gloss=.8, var=.04)), ('glacef', '#5cb6ee', dict(gloss=.7, var=.04)), ('glacec', '#d9f5ff', dict(gloss=.8, var=.02)), ('carotte', '#ff8a2a', {}), ('nuit', '#222a4d', dict(gloss=.35)), ('nuitf', '#151a33', dict(gloss=.3)), ('charb', '#2a2530', dict(gloss=.3)),
                    ('poil', '#d9a05a', dict(var=.06)), ('poilc', '#f2d3a0', {}), ('terre', '#c96f3d', dict(var=.06)), ('cactus', '#4fae52', dict(var=.05)), ('cactusc', '#86d56a', {}), ('tissur', '#d6324a', {}), ('tissub', '#2a63c9', {}), ('tissuv', '#7b3fd1', {})): toon(n, c, **{**dict(var=.04, rvar=.05), **k})
    for n, c in (('n_rose', '#ff4fd0'), ('n_cyan', '#3df2ff'), ('n_vert', '#6bff8a'), ('n_jaune', '#fff06a'), ('n_violet', '#a86bff'), ('n_blanc', '#f2fbff'), ('n_orange', '#ffb14a')): toon(n, c, var=0, rvar=0, glow=.92)
    toon('verre2', '#d9f3ff', var=0, rvar=0, gloss=.7); toon('casse', '#4a2f28', var=.10, rvar=.05, scale=6.)
def anneau(r, z, t, mat, n=40, loc=(0, 0), out=.009, seg=8): return tube([(loc[0]+r*cos(2*pi*i/n), loc[1]+r*sin(2*pi*i/n), z) for i in range(n)], t, mat, closed=True, seg=seg, out=out)
def dalle(r, h, mat, seg=8, bord=None):
    cyl(r, r*.97, h, (0, 0, 0), mat, seg=seg, bev=.02)
    if bord: anneau(r*.95 if seg > 12 else r*.90, h, .022, bord)
def toit(w, d, z0, z1, mat, n=4, x=0, y=0, fait='boisf', ov=.10):
    # toit a deux pentes en rangs de tuiles, faitage sur l'axe x
    for s in (-1, 1):
        L = math.hypot(d/2+ov, z1-z0); a = math.atan2(z1-z0, d/2+ov)
        for i in range(n):
            f = (i+.5)/n; yy = y+s*(d/2+ov)*(1-f); zz = z0+(z1-z0)*f; box((w+2*ov-(.03 if i % 2 else 0), L/n*1.42, .060), (x, yy, zz+.035), mat, rot=(-s*(a-.10), 0, 0), bev=.012, out=.010)
    tube([(x-w/2-ov-.02, y, z1+.045), (x+w/2+ov+.02, y, z1+.045)], .045, fait, seg=8, out=.010)
def pignon(w, d, z0, z1, mat, x=0, y=0):
    for s in (-1, 1): poly([(-d/2, 0), (d/2, 0), (0, z1-z0)], .04, mat, (x+s*(w/2-.02)-.02, y, z0), (pi/2, 0, pi/2), out=.010)
def fenetre(loc, rz=0, w=.20, h=.24, cadre='blanc', vitre='nuit', croix=True):
    m = Euler((0, 0, rz)).to_matrix(); L = Vector(loc); box((w+.07, .05, h+.07), L, cadre, rot=(0, 0, rz), bev=.012, out=.010); box((w, .03, h), L+m@Vector((0, -.025, 0)), vitre, rot=(0, 0, rz), bev=0, out=0)
    if croix: box((.022, .02, h), L+m@Vector((0, -.045, 0)), cadre, rot=(0, 0, rz), bev=0, out=0); box((w, .02, .022), L+m@Vector((0, -.045, 0)), cadre, rot=(0, 0, rz), bev=0, out=0)
def porte_(loc, rz=0, w=.28, h=.50, mat='boisf', cadre='boisc', arc=False):
    m = Euler((0, 0, rz)).to_matrix(); L = Vector(loc); box((w+.09, .06, h+.05), L+Vector((0, 0, h/2+.02)), cadre, rot=(0, 0, rz), bev=.015, out=.011); box((w, .04, h), L+m@Vector((0, -.03, 0))+Vector((0, 0, h/2)), mat, rot=(0, 0, rz), bev=.01, out=.007); ball(.020, L+m@Vector((w*.32, -.06, 0))+Vector((0, 0, h*.48)), 'or', out=.005, u=8, v=6)
def tour_(x, y, r, h, mat, toitm, th=.5, z=0, seg=20, cr=False, boule='or'):
    cyl(r*1.05, r*.96, h, (x, y, z), mat, seg=seg, bev=.02); anneau(r*1.03, z+h, .035, mat, n=24, loc=(x, y))
    if cr:
        for i in range(8): a = 2*pi*i/8; box((.09, .07, .11), (x+r*.98*cos(a), y+r*.98*sin(a), z+h+.06), mat, rot=(0, 0, a+pi/2), bev=.01, out=.009)
    if toitm:
        lathe([(r*1.28, 0), (r*.92, th*.34), (r*.86, th*.32), (r*.50, th*.68), (r*.46, th*.66), (0, th)], toitm, (x, y, z+h+.02), seg=seg); ball(.045, (x, y, z+h+th+.04), boule, out=.009, u=10, v=8)
def flanc(x, y, z, h, col, s=.24): fanion((x, y, z), h, col, s)
def caisse(x, y, z=0, s=.24, rz=.3, mat='boisc'):
    box((s, s, s), (x, y, z+s/2), mat, rot=(0, 0, rz), bev=.012); m = Euler((0, 0, rz)).to_matrix()
    for q in (-1, 1): box((s*1.03, .02, s*.16), Vector((x, y, z+s/2+q*s*.38))+m@Vector((0, -s/2, 0)), 'boisf', rot=(0, 0, rz), bev=0, out=.005)
def eau_(r=.96):
    lathe([(0, .055), (r*.93, .055), (r*.99, .035), (r, 0), (0, 0)], 'eau', seg=44); tube([(r*.94*(1+.010*sin(14*a))*cos(a), r*.94*(1+.010*sin(14*a))*sin(a), .058) for a in [2*pi*i/120 for i in range(120)]], .015, 'mousse', seg=6, closed=True, out=0)

# ---------- chantier et casse automatiques ----------
def _M(o): return Matrix.Translation(o.location)@o.rotation_euler.to_matrix().to_4x4()
def zminmax(o): M = _M(o); z = [(M@v.co).z for v in o.data.vertices]; return min(z), max(z)
def hauteur(): return max(zminmax(o)[1] for o in CUR['list'])
def coupe(o, co, no, mat='casse'):
    # enleve ce qui est au-dessus du plan, bouche avec une face sombre
    M = _M(o).inverted(); c = M@Vector(co); n = (M.to_3x3()@Vector(no)).normalized(); d = [(v.co-c).dot(n) for v in o.data.vertices]
    if max(d) <= .004: return True
    if min(d) >= -.012: enleve([o]); return False
    e = [max(q)-min(q) for q in zip(*[(M@v.co)[:] for v in o.data.vertices])]
    if max(e) < .36:
        if sum(d) > 0: enleve([o]); return False
        return True
    bm = bmesh.new(); bm.from_mesh(o.data); r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], dist=1e-5, plane_co=c, plane_no=n, clear_outer=True); E = [g for g in r['geom_cut'] if isinstance(g, bmesh.types.BMEdge)]
    nm = max(0, len(o.data.materials)-1); o.data.materials.append(o.data.materials[-1]) if nm else None
    try:
        F = bmesh.ops.edgenet_fill(bm, edges=E).get('faces', [])
        if nm and F:
            o.data.materials[nm] = bpy.data.materials['TWK_'+mat]
            for f in F: f.material_index = nm; f.smooth = False
            if sum(f.calc_area() for f in F) > .10 and len(F) == 1 and o.name.startswith(('box', 'cyl', 'lathe')):
                bmesh.ops.inset_region(bm, faces=F, thickness=.055, use_even_offset=True); o.data.materials.append(o.data.materials[nm+1]); o.data.materials[nm+1] = bpy.data.materials['TWK_dedans']; nm += 1
                for f in F: f.material_index = nm
                for v in {v for f in F for v in f.verts}: v.co -= n*.035
            for md in o.modifiers:
                if md.type == 'SOLIDIFY': md.material_offset = nm+1
    except Exception: pass
    bm.to_mesh(o.data); bm.free(); return True
def chantier(bois='boisc', mat='boisc', f=.46):
    H = hauteur(); z = max(.38, H*f)
    for o in list(CUR['list']): coupe(o, (0, 0, z+R.uniform(-.05, .05)), (R.uniform(-.10, .10), R.uniform(-.06, .06), 1), mat)
    R_ = .84
    for x, y in ((-R_, -.34), (-R_*.42, -.80), (R_, -.30)): tube([(x, y, 0), (x, y, z+.34)], .026, bois, seg=8, out=.010)
    a, b = Vector((-R_, -.34, 0)), Vector((-R_*.42, -.80, 0)); 
    for zz in (z*.52, z+.20): tube([a+Vector((0, 0, zz)), b+Vector((0, 0, zz))], .020, bois, seg=8, out=.009)
    rz = math.atan2((b-a).y, (b-a).x); box(((b-a).length*1.12, .20, .035), (a+b)/2+Vector((.05, .07, z*.52+.035)), 'bois', rot=(0, 0, rz), bev=.008, out=.010)
    for q in (0, .17): tube([(.34+q, -.92+q*.10, 0), (.30+q, -.56+q*.10, z+.10)], .018, 'bois', seg=8, out=.008)
    for i in range(5): t = (i+.8)/5.6; tube([(.34-.04*t, -.92+.36*t, (z+.10)*t), (.51-.04*t, -.90+.36*t, (z+.10)*t)], .014, bois, seg=6, out=.007)
    caisse(.70, -.52, 0, .22, .4); box((.40, .08, .035), (-.10, -.93, .02), 'bois', rot=(0, 0, .15), bev=.006, out=.009); box((.38, .08, .035), (-.06, -.95, .055), 'boisc', rot=(0, 0, -.08), bev=.006, out=.009)
def surf(x, z, L):
    # point visible de face le plus proche a (x, z)
    best = None
    for T in L:
        h = T.ray_cast(Vector((x, -4, z)), Vector((0, 1, 0)))
        if h[0] is not None and (best is None or h[0].y < best[0].y): best = h
    return best
def fissures(n=2, seed=0):
    dg = bpy.context.evaluated_depsgraph_get(); L = []
    for o in CUR['list']:
        if len(o.data.polygons) < 4: continue
        bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(_M(o)); L.append(BVHTree.FromBMesh(bm)); bm.free()
    H = hauteur(); k = 0
    for t in range(40):
        if k >= n: break
        x, z = R.uniform(-.42, .42), H*R.uniform(.28, .62); P = []
        for i in range(6):
            h = surf(x+.045*(1 if i % 2 else -1), z-.075*i, L)
            if h is None: break
            P.append(h[0]+Vector((0, -.012, .002)))
        if len(P) < 5 or max(abs(a.y-b.y) for a, b in zip(P, P[1:])) > .16: continue
        bm = bmesh.new(); rows = [(bm.verts.new(p-Vector((.024*sin(pi*(i+.4)/6), 0, 0))), bm.verts.new(p+Vector((.024*sin(pi*(i+.4)/6), 0, 0)))) for i, p in enumerate(P)]
        for a, b in zip(rows, rows[1:]): bm.faces.new((a[0], a[1], b[1], b[0]))
        fin('zig', bm, 'fissure', out=0); k += 1
def casser(cote=1, pen=10, feu_=False, mats_=None, bas=None):
    H = hauteur(); b0 = max(.16, H*.12) if bas is None else bas; haut_ = [o for o in CUR['list'] if zminmax(o)[0] > b0]
    tourne(haut_, (-cote*.35, 0, b0), (R.uniform(-3, 3), cote*pen, 0), (0, 0, -.02)); H = hauteur(); zc = H*.66
    for o in list(CUR['list']): coupe(o, (cote*(.30+R.uniform(-.05, .05)), -.10, zc+R.uniform(-.04, .04)), (cote*.72, -.22+R.uniform(-.1, .1), .66))
    fissures(3); ms = mats_ or list({o.data.materials[0].name[4:] for o in CUR['list'] if o.name.startswith(('box', 'cyl', 'lathe'))})[:5]; debris(7, ms, roc_=5)
    L = [o for o in CUR['list'] if o.name.startswith(('box', 'cyl', 'lathe'))]; p = Vector((cote*.30, -.22, zc*.92))
    if feu_: feu(p+Vector((-cote*.16, -.10, -.06)), .7)
    fumee(p, 1.05, 5, (cote*.09, .03))
def faire(fn, k, x, pos, yaw=0., s=1., opt=None):
    # opt : vivant=True (animal, personnage : jamais coupe ; etape 1 dans une caisse, casse = sonne), sinon cote, pen, feu, coupe, bois, f, debris, bas
    o = opt or {}; vv = o.get('vivant'); BR.update(on=.05 if x and not vv else 0., suf='x' if x else '', r=None, s={}, i=0); begin(fn+'_%d' % k, pos, yaw=yaw, s=s*{1: .88, 2: .94, 3: 1.}[k]); globals()['b_'+fn](max(2, k)); BR['on'] = 0.
    if k == 1: caissage(**o.get('caisse', {})) if vv else chantier(o.get('bois', 'boisc'), o.get('coupe', 'boisc'), o.get('f', .46))
    if x: sonner(o.get('cote', 1), o.get('pen', 11), o.get('debris'), o.get('bas')) if vv else casser(o.get('cote', 1), o.get('pen', 10), o.get('feu', False), o.get('debris'), o.get('bas'))
