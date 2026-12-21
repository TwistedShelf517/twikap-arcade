
BR = {"on": 0., "suf": "", "r": None, "s": {}, "i": 0}; GR = {}; CUR['list'] = []
_beg = begin; _fin0 = fin
def begin(name, pos, yaw=0., s=1.):
    CUR['list'] = []; GR.clear(); BR['i'] = 0; e = _beg(name+BR['suf'], pos, yaw, s); R.seed(name); return e
def fin(name, bm, mats, loc=(0, 0, 0), rot=(0, 0, 0), **k):
    ob = _fin0(name, bm, mats, loc, rot, **k); j = BR['on']; CUR['list'].append(ob)
    if j:
        f = lambda: R.uniform(-1, 1)*j; ob.rotation_euler = (Euler((f(), f(), f())).to_matrix()@Euler(rot).to_matrix()).to_euler(); c = R.choice((1, 1, .86, .72, .60)); ob.color = (c, c*.95, c*.92, 1)
    return ob
def deb(n): GR['_'+n] = len(CUR['list'])
def fing(n): GR.setdefault(n, []).append(CUR['list'][GR.pop('_'+n):])
def _grp(fn, name, calme=1.):
    def g(*a, **k):
        i = len(CUR['list']); o = BR['on']; BR['on'] = o*calme; r = fn(*a, **k); BR['on'] = o; GR.setdefault(name, []).append(CUR['list'][i:]); return r
    return g
def poser():
    for n in ('parasol', 'transat', 'chateau', 'ballon', 'tong', 'cocktail', 'torche', 'serviette', 'seau', 'bouee', 'fleur', 'moteur', 'parebrise', 'guirlande', 'pointe', 'tonneau', 'bouteille', 'fanion'): globals()[n] = _grp(globals()[n], n, .3)
    for n in ('deck', 'dune', 'socle', 'coque', 'moai'): globals()[n] = _grp(globals()[n], n, 0)
    globals()['bamboo'] = _grp(globals()['bamboo'], 'bamboo')
def tourne(obs, piv, rot, d=(0, 0, 0)):
    piv = Vector(piv); M = Matrix.Translation(piv+Vector(d))@Euler([rad(a) for a in rot]).to_matrix().to_4x4()@Matrix.Translation(-piv)
    for o in obs:
        B = Matrix.Translation(o.location)@o.rotation_euler.to_matrix().to_4x4(); n = M@B; o.location = n.translation; o.rotation_euler = n.to_euler()
def enleve(obs):
    for o in list(obs):
        if o in CUR['list']: CUR['list'].remove(o)
        bpy.data.objects.remove(o, do_unlink=True)
def suie(obs, c):
    for o in obs: o.color = (c, c*.93, c*.90, 1)
def chaume_(items, out=.008):
    bm = bmesh.new(); lay = bm.verts.layers.float_color.new('Col')
    for a in items: clump(bm, lay, *a)
    return fin('chaume', bm, 'paille', out=out, angle=60)
_tr1 = thatch_round; _ts1 = thatch_slope
def thatch_round(r0, z0, r1, z1, n=30, layers=4, over=1.5, t=.06, mat='paille', loc=(0, 0, 0), skip=0., curve=.0):
    h = BR['r']
    if not BR['on'] or not h: return _tr1(r0, z0, r1, z1, n, layers, over, t, mat, loc, skip, curve)
    it = []
    for L in range(layers):
        f0 = L/layers; f1 = min(1, f0+over/layers); nn = max(9, int(n*(1-.45*f0)))
        for i in range(nn):
            a = 2*pi*(i+(L % 2)*.5+R.uniform(-.16, .16))/nn; q = abs((a-rad(h[0])+pi) % (2*pi)-pi); w = rad(h[1])*(1-.35*f0)*R.uniform(.85, 1.15)
            if (q < w and f0 < h[2]) or R.random() < max(skip, .07): continue
            d = Vector((cos(a), sin(a), 0)); s = Vector((-sin(a), cos(a), 0)); rb, zb = r0+(r1-r0)*f0+R.uniform(-.02, .05), z0+(z1-z0)*f0-R.uniform(0, .12); rt, zt = r0+(r1-r0)*f1, z0+(z1-z0)*f1
            A = d*rt+Vector((0, 0, zt)); B = d*rb+Vector((0, 0, zb)); c = tints()
            if q < w*1.55 and f0 < h[2]+.2: k = R.uniform(.30, .55); c = tuple(x*k for x in c); B = A.lerp(B, R.uniform(.55, .95))
            elif R.random() < .2: c = tuple(x*.65 for x in c)
            ln = (B-A).normalized(); nr = s.cross(ln).normalized(); nr = -nr if nr.z < 0 else nr; j = nr*(.016*(layers-L)+R.uniform(0, .05)); it.append((A+j, B+j+s*R.uniform(-.06, .06), nr, s, 2*pi*max(rt, .06)/nn*1.35, 2*pi*rb/nn*1.25, t, c))
    return chaume_(it)
def thatch_slope(p0, p1, q0, q1, n=14, layers=4, over=1.5, t=.06, mat='paille'):
    i0 = BR['i']; BR['i'] += 1; h = BR['s'].get(i0)
    if not BR['on']: return _ts1(p0, p1, q0, q1, n, layers, over, t, mat)
    p0, p1, q0, q1 = map(Vector, (p0, p1, q0, q1)); s = (p1-p0).normalized(); it = []
    for L in range(layers):
        f0 = L/layers; f1 = min(1, f0+over/layers); w = (p1-p0).length+((q1-q0).length-(p1-p0).length)*f0; nn = max(3, int(n*w/(p1-p0).length+.5))
        for i in range(nn):
            u = min(1, max(0, (i+.5+(L % 2)*.3+R.uniform(-.14, .14))/nn)); lo = p0.lerp(p1, u); hi = q0.lerp(q1, u); B = lo.lerp(hi, f0); A = lo.lerp(hi, f1); B.z -= R.uniform(0, .12); c = tints(); dh = 9
            if h: dh = max(h[0]-u, u-h[1])+R.uniform(-.03, .03)
            if (dh < 0 and f0 < h[2]) if h else False: continue
            if R.random() < .07: continue
            if dh < .10 and f0 < h[2]+.2: k = R.uniform(.30, .55); c = tuple(x*k for x in c); B = A.lerp(B, R.uniform(.55, .95))
            elif R.random() < .2: c = tuple(x*.65 for x in c)
            ln = (B-A).normalized(); nr = s.cross(ln).normalized(); nr = -nr if nr.z < 0 else nr; j = nr*(.016*(layers-L)+R.uniform(0, .05)); it.append((A+j, B+j+s*R.uniform(-.05, .05), nr, s, max((q1-q0).length/nn, .05)*1.35, w/nn*1.28, t, c))
    return chaume_(it)
def fumee(loc, s=1., n=4, d=(.09, .03)):
    o = BR['on']; BR['on'] = 0; s *= .84; n = min(n, 5)
    for i in range(n):
        r = s*(.075+.030*i); x, y, z = loc; c = Vector((x+d[0]*s*i+.03*s*sin(i*2.4), y+d[1]*s*i, z+s*(.13*i+.006*i*i)))
        for a, b, q in ((0, 0, 1), (.75, .15, .68), (-.72, .05, .62), (.1, .62, .60)): ball(r*q, c+Vector((a*r, -.1*r, b*r)), 'fumeef' if i < 2 else 'fumee', out=.009, u=14, v=10)
    BR['on'] = o
def feu(loc, s=1.):
    x, y, z = loc; lathe([(0, 0), (.075*s, .05*s), (.085*s, .11*s), (.055*s, .20*s), (.02*s, .29*s), (0, .33*s)], 'orange', loc, out=.010, seg=14); lathe([(0, 0), (.045*s, .03*s), (.05*s, .08*s), (.025*s, .15*s), (0, .20*s)], 'lampe', (x, y-.05*s, z+.01), out=0, seg=12)
def zig(pts, side, w=.022):
    side = Vector(side).normalized(); bm = bmesh.new(); n = len(pts); rows = []
    for i, p in enumerate(pts): k = w*sin(pi*(i+.35)/(n-.3)); c = Vector(p)+side*(.035*(1 if i % 2 else -1)); rows.append((bm.verts.new(c-side*k), bm.verts.new(c+side*k)))
    for a, b in zip(rows, rows[1:]): bm.faces.new((a[0], a[1], b[1], b[0]))
    o = BR['on']; BR['on'] = 0; r = fin('zig', bm, 'fissure', out=0); BR['on'] = o; return r
def impact(loc, nrm, r=.12, n=9):
    o = BR['on']; BR['on'] = 0; q = Vector(nrm).to_track_quat('Z', 'Y').to_euler(); P = [(r*k*cos(2*pi*i/(2*n)), r*k*sin(2*pi*i/(2*n))) for i, k in [(i, R.uniform(.92, 1.2) if i % 2 else R.uniform(.52, .72)) for i in range(2*n)]]
    poly([(a*1.22, b*1.22) for a, b in P], .004, 'charbon', loc, q, out=0); poly(P, .004, 'fissure', Vector(loc)+Vector(nrm).normalized()*.006, q, out=0); BR['on'] = o
def debris(n=7, mats_=('bois', 'boisc', 'boisf'), r0=.70, r1=.98, z=.04, a0=-172, a1=-8, roc_=0):
    for i in range(n):
        a = rad(a0+(a1-a0)*(i+R.random())/n); r = R.uniform(r0, r1); box((R.uniform(.16, .34), R.uniform(.05, .09), .035), (r*cos(a), r*sin(a), z), R.choice(mats_), rot=(R.uniform(-.25, .25), R.uniform(-.25, .25), R.uniform(0, 3.1)), bev=.007, out=.009)
    for i in range(roc_): a = rad(R.uniform(a0, a1)); r = R.uniform(r0, r1); q = R.uniform(.045, .10); roc((r*cos(a), r*sin(a), q*.45), q, 'pierre')
def paille_sol(n=8, z=.05):
    for i in range(n): a = rad(-172+164*(i+R.random())/n); r = R.uniform(.72, .98); b = R.uniform(0, 3.1); l = R.uniform(.10, .17); d = Vector((cos(b), sin(b), 0))*l; c = Vector((r*cos(a), r*sin(a), z)); chaume_([(c-d, c+d, Vector((0, 0, 1)), Vector((-sin(b), cos(b), 0)), .05, .06, .05, tuple(x*R.uniform(.5, 1) for x in tints()))])
def mord(ob, loc, r, seed=1):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r)
    for v in bm.verts: v.co *= 1+.45*noise_(v.co*(1.7/r)+Vector((seed*3.1, seed, 0)))
    o = BR['on']; BR['on'] = 0; c = _fin0('mors', bm, 'pierref', loc, out=0); BR['on'] = o; c.hide_render = True; c.hide_viewport = True
    m = ob.modifiers.new('b', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'; ob.modifiers.move(len(ob.modifiers)-1, len(ob.modifiers)-2)

def c_paillote(k):
    if k == 1:
        P = GR['bamboo']; tourne(P[4], P[4][0].location, (0, -24, 0)); tourne(P[5], P[5][0].location, (74, 0, 40), (0, 0, .03)); tourne(P[3], P[3][0].location, (0, -14, 0)); enleve(P[9]); enleve(P[11]); tourne(P[10], (0, 0, 1.4), (10, 22, 0), (0, 0, -.10))
        for i in range(14, 19): tourne(P[i], (-.3, -.75, .1), (0, 0, (i-16)*22), ((i-16)*.10, 0, 0))
        debris(5); paille_sol(6); fumee((-.18, -.20, 1.16), .95); return
    cyl(.76, .05, .66, (0, 0, .86), 'dedans', bev=0, out=0)
    for i in range(9): a = rad(-118+(i-4)*15); bamboo((.80*cos(a), .80*sin(a), .84), (.10*cos(a), .10*sin(a), 1.50), .026, n=3)
    d = Vector((cos(rad(-112)), sin(rad(-112)), 0)); tourne(GR['porte'][0], d*.62+Vector((0, 0, .12)), (0, 15, 8), (.05, -.05, 0))
    for a, z0, z1 in ((-52, .80, .46), (-74, .30, .62)): q = Vector((cos(rad(a)), sin(rad(a)), 0)); s = Vector((-q.y, q.x, 0)); zig([q*(.588)+Vector((0, 0, z0+(z1-z0)*i/5)) for i in range(6)], s, .020)
    if k == 3: tourne(GR['haut'][0], (0, 0, 1.45), (-5, 19, 0), (.07, 0, -.10)); tourne(GR['surf'][0], (.80, -.40, .1), (0, 30, -10), (.02, 0, 0))
    else: tourne(GR['tonneau'][0], (.66, -.50, .22), (0, 86, 20), (.02, -.04, .04))
    p = Vector((cos(rad(-118)), sin(rad(-118)), 0)); debris(8); paille_sol(9); feu(p*.70+Vector((-.16, 0, 1.02)), .75); fumee(p*.44+Vector((0, 0, 1.26)), 1.15, 6)
def c_bar(k):
    if k == 1:
        tourne(GR['tonneau'][1], (.40, -.04, .18), (0, 84, 25), (.10, -.10, .06)); P = [o for o in CUR['list'] if o.name.startswith('box')][6:9]; tourne(P, (-.50, 0, .55), (0, 17, 0), (0, 0, 0)); tourne(GR['cocktail'][0], (-.12, -.05, .60), (0, 40, 0), (.02, 0, -.05)); L = [o for o in CUR['list'] if o.name.startswith(('lathe', 'cyl', 'tube')) and o.location.x > .3 and o.location.z > .55]; enleve(L)
        debris(6); fumee((.42, .10, .42), .85); return
    P = GR['bamboo']; tourne(P[2], (.68, -.34, .08), (0, 36, 0)); T = GR['toit'][0]; tourne(T, (-.75, 0, 1.12), (0, 13, 0), (.02, 0, 0)); tourne(GR['plan'][0], (-.6, -.31, .58), (0, 9, 0), (0, 0, .02))
    tourne(GR['tab'][0], (-.36, -.80, .10), (0, -82, 20), (-.02, -.02, .06)); tourne(GR['tab'][1], (.30, -.80, .10), (76, 0, -30), (.10, -.02, .06)); tourne(GR['cocktail'][-1], (-.30, -.34, .62), (0, 46, 0), (0, 0, .02))
    for i in range(6): u = -.62+i*.25; bamboo((u, -.60, 1.16-.17*(u+.75)*1.2), (u*.45, .03, 1.52-.10*(u+.75)), .024, n=3)
    if k == 3: tourne(GR['cocktail'][0], (0, .03, 1.50), (8, 44, 0), (.10, 0, -.16)); tourne(GR['lampes'][0], (-.9, -.7, 1.04), (0, 19, 0)); box((.34, .12, .02), (.40, -.10, 1.33), 'jusc', rot=(-.75, .3, .2), bev=.008, out=0)
    debris(8); paille_sol(8); feu((.20, -.50, 1.06), .7); fumee((.34, -.30, 1.30), 1.1, 6)
def casse_parasol(i, x, y, h, r, z, ang, dr, a0):
    g = GR['parasol'][i]; toile = next(o for o in g if o.name.startswith('toile')); bp = next(o for o in g if o.name.startswith('ball')); pol = next(o for o in g if o.name.startswith('tube'))
    bm = bmesh.new(); bm.from_mesh(toile.data); F = [f for f in bm.faces if ((math.degrees(math.atan2(f.calc_center_median().y, f.calc_center_median().x))-a0) % 360) < 92]; bmesh.ops.delete(bm, geom=F, context='FACES'); bm.to_mesh(toile.data); bm.free(); enleve([pol])
    m = Vector((x, y, z+h*.52)); tube([(x, y, z-.02), m], .030, 'blanc', seg=10); R_ = Euler([rad(a) for a in ang]).to_matrix(); top = m+R_@Vector((0, 0, h*.48)); tube([m, top], .030, 'blanc', seg=10); ball(.045, m, 'boisf', out=.009, u=10, v=8)
    q = R_@Euler(toile.rotation_euler).to_matrix(); toile.location = top; toile.rotation_euler = q.to_euler(); bp.location = top+R_@Vector((0, 0, .045))
    for j in range(3): a = rad(a0+j*45+2); e = Vector((r*cos(a), r*sin(a), -.46*r)); c = Vector((r*.5*cos(a), r*.5*sin(a), -.11*r)); tube([top, top+q@c, top+q@e], .012, 'pierref', seg=6, out=.006)
def c_plage(k):
    if k == 1: casse_parasol(0, -.18, .12, 1.02, .60, .06, (14, -40, 0), 0, -150); tourne(GR['seau'][0], (-.52, -.36, .12), (0, -84, 20), (0, 0, .03)); fumee((-.30, .0, .62), .8, 4); debris(3, z=.06); return
    if k == 2: casse_parasol(0, -.12, .22, 1.26, .72, .08, (16, -34, 0), 0, -140); tourne(GR['transat'][0], (.12, -.18, .10), (0, 34, 12), (.04, -.04, .03)); g = GR['ballon'][0][0]; g.scale = (1.12, 1.12, .45); g.location.z = .13; tourne(GR['seau'][0], (-.12, -.72, .10), (0, 84, 0), (0, 0, .03)); fumee((-.10, .10, .76), .9, 5); debris(5, z=.07); return
    casse_parasol(0, -.12, .20, 1.40, .74, .09, (12, -36, 0), 0, -140); casse_parasol(1, .52, .40, 1.02, .48, .07, (10, 40, 0), 0, -120); tourne(GR['transat'][0], (.10, -.10, .10), (0, 34, 12), (.04, -.02, .03)); tourne(GR['tong'][0], (-.66, -.22, .08), (58, 0, 0), (0, -.06, .03)); tourne(GR['tong'][1], (-.40, -.34, .08), (0, 24, 0), (.06, 0, 0))
    C = GR['chateau'][0]; H = [o for o in C if o.location.z > .20 or o.name.startswith(('tube', 'poly'))]; enleve(H); 
    for x, y, q in ((.44, -.62, .10), (.62, -.60, .08), (.34, -.50, .07), (.70, -.44, .07)): roc((x, y, .07), q, 'sablef')
    fumee((.10, .10, .86), .95, 5); debris(6, z=.07)
def c_statue(k):
    if k == 1:
        m = GR['moai'][0][0]; mord(m, (.28, -.16, 1.02), .24, 2); zig([(-.24+.05*i, -.268-.004*i, .92-.11*i) for i in range(7)], (1, 0, .3), .022); P = CUR['list']; e = [o for g in GR['bamboo'] for o in g]; tourne(e, (-.4, -.52, 0), (24, -14, 0), (0, -.02, 0)); L = [o for o in P if o.name.startswith('box')][:2]; tourne(L, (-.39, -.47, .3), (30, 24, 10), (.04, -.12, -.42)); T = [o for o in P if o.name.startswith('tube') and o.location.length < .01 and o not in e]; tourne(T[:8], (.40, -.72, 0), (0, 46, 0), (.02, 0, .02)); debris(3, roc_=7); fumee((.22, -.12, 1.02), .85, 4); return
    S = 1.16 if k == 2 else 1.22; z = .16 if k == 2 else .18; m = GR['moai'][0]; mord(m[0], (.30*S, -.12, z+1.06*S), .27, 3); mord(m[0], (-.33*S, -.20, z+.30*S), .17, 5)
    y = -.262*S; zig([(-.20*S+.055*S*i, y-.004, z+(1.06-.07*i)*S) for i in range(5)], (.4, 0, 1), .024); zig([(.17*S+.012*i, -.262*S+.0, z+(.62-.085*i)*S) for i in range(6)], (1, 0, .2), .024)
    top = [o for o in CUR['list'] if o.name.startswith('cyl') and o.data.materials[0].name == 'TWK_brique']; mo = [o for o in CUR['list'] if o.name.startswith('ball') and o.data.materials[0].name == 'TWK_vert']; enleve(mo[1:])
    if k == 3:
        tourne(top, (0, .02, z+1.12*S), (0, 0, 0), (-.02, 0, 0)); B = Vector((.70, -.62, .05)); 
        for o in top: d = Vector(o.location)-Vector((0, .02, z+1.12*S)); o.location = B+Vector((-d.z*.9, d.y, .22)); o.rotation_euler = (rad(8), rad(-78), rad(-18))
        g = [o for o in CUR['list'] if o.data.materials[0].name in ('TWK_noir', 'TWK_verre', 'TWK_or') and o.location.y < -.3*S and o.location.z > .8 or (o.name.startswith('tube') and o.data.materials[0].name == 'TWK_or' and o not in [q for s_ in GR['socle'] for q in s_])]; tourne(g, (0, -.375*S, z+.775*S), (0, 21, 0), (.02, -.03, -.10))
        for f in GR['fleur'][::3]: tourne(f, f[0].location, (0, 0, 40), (R.uniform(-.1, .1), -.16, -.14))
        tourne(GR['torche'][1], (.76, -.30, 0), (0, 0, 0)); T = GR['torche'][0]; tourne(T, (-.76, -.30, .03), (0, 82, -6), (.02, -.52, .03))
    debris(2, roc_=9); fumee((.26*S, -.10, z+1.02*S), 1.05, 5)
def c_bateau(k):
    A = [o for o in CUR['list']]; 
    if k == 1:
        c = [o for o in A if o.name.startswith(('coque', 'pont'))]+[o for o in A if o.name.startswith('box')][:2]; tourne(c, (-.40, 0, .2), (10, 13, 0), (0, -.02, -.03)); O = [o for o in A if o.name.startswith('tube') and o.data.materials[0].name == 'TWK_boisc'][:2]+[o for o in A if o.name.startswith('poly')][:2]; tourne([O[0], O[2]], (0, 0, .5), (0, 0, -30), (-.10, -.46, -.42)); tourne([O[1], O[3]], (0, 0, .5), (12, 13, 8), (0, 0, -.03)); impact(CUR['pt'](.44, .62), (0, -1, -.30), .12); tourne(GR['seau'][1], (.16, -.70, .06), (0, 84, 0), (.04, 0, .03)); debris(5); fumee((-.10, -.10, .42), .8, 4); return
    if k == 2:
        ext = [o for g in GR['seau']+GR['bouee'] for o in g]; tr = [o for o in A if o.name.startswith('box') and o.data.materials[0].name in ('TWK_boisf', 'TWK_boisc') and o.location.z < .26]; c = [o for o in A if o not in ext and o not in tr]; impact(CUR['pt'](.60, .60, .012), (.12, -1, -.28), .13); impact(CUR['pt'](.24, .74, .008), (0, -1, -.16), .085); c += CUR['list'][-4:]; tourne(c, (-.44, 0, .2), (13, 16, 0), (0, -.03, -.02)); tourne(tr[3:], (.30, 0, 0), (0, 0, 14), (.10, .02, 0)); pb = GR['parebrise'][0]; tourne(pb, (.06, 0, .5), (0, 0, 16), (0, .02, 0)); tourne(GR['seau'][0], (.52, -.62, .06), (0, 84, 0), (.04, 0, .03)); debris(6); fumee((-.80, 0, .70), 1.05, 5); return
    eau = [o for o in A if o.data.materials[0].name in ('TWK_eau', 'TWK_mousse')]; gm = [o for o in A if o.name.startswith(('coque', 'pont'))]+[o for n in ('parebrise', 'moteur', 'pointe') for g in GR[n] for o in g]+GR['tong'][0]+[o for o in A if o.name.startswith('box') and o.data.materials[0].name in ('TWK_turq', 'TWK_jaune')]+[o for o in A if o.name.startswith('poly') and o.data.materials[0].name == 'TWK_jaune']+[o for o in A if o.name.startswith('ball') and o.data.materials[0].name == 'TWK_or']
    n0 = len(CUR['list']); impact(CUR['pt'](.62, .74, .012), (.14, -1, -.18), .12); impact(CUR['pt'](.36, .80, .008), (0, -1, -.14), .08); gm += CUR['list'][n0:]; gm = list(dict.fromkeys(gm)); pl = [o for o in A if o.name.startswith('box') and o.data.materials[0].name in ('TWK_boisc', 'TWK_bois')]; tourne(gm, (.1, 0, .06), (9, -17, 0), (.04, 0, -.02)); enleve(GR['guirlande'][0]); enleve([eau[-1]]); tourne([o for g in GR['bamboo'][3:4] for o in g], (.12, .84, 0), (-14, 12, 0)); tourne([pl[3]], pl[3].location, (18, 30, 12), (.05, -.05, -.08)); tourne([pl[5]], pl[5].location, (-20, 16, 40), (.12, -.25, -.17))
    debris(5, r0=.60, r1=.84, z=.075, a0=-160, a1=-20); fumee((-.66, 0, .40), 1.1, 6)
def construire(fn, k, col, row, casse=False):
    BR.update(on=.085 if casse else 0., suf='x' if casse else '', r=(-118, 34, .80) if casse else None, s={3: (.50, .86, .72), 1: (.10, .45, .6)} if casse else {}); BR['i'] = 0
    globals()[fn](k, (3.4*col, 5*row, 0))
    if casse: BR['on'] = .05; globals()['c_'+fn](k); CUR['root'].rotation_euler.x = rad(-1.5); CUR['root'].rotation_euler.y = rad(2.5)
    BR['on'] = 0.
