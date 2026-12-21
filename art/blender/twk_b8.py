
# ---------- boite a accessoires partagee : animaux, personnages, decors ----------
def mats6():
    mats5(); G = dict(gloss=.35); GG = dict(gloss=.8)
    for n, c, k in (('poilb', '#8f5a34', {}), ('poilg', '#949ba8', {}), ('poilgf', '#666d7a', {}), ('poiln', '#3a3340', {}), ('poilr', '#eda23c', {}), ('poilbl', '#f6f0e4', {}), ('rosep', '#ffb3c7', {}), ('elph', '#9fb0c6', {}), ('elphc', '#c3d0e0', {}),
                    ('lave', '#ff5a1f', dict(glow=.7)), ('lavef', '#ffb52e', dict(glow=.8)), ('roche', '#5a4c52', dict(var=.08)), ('rochef', '#3a3037', dict(var=.08)), ('choc', '#6b3a22', G), ('chocc', '#a2633a', {}), ('gateau', '#f4c67e', {}), ('cremer', '#ffd9e7', {}), ('glacage', '#ff7fb5', G), ('fraise', '#ef3340', G),
                    ('laiton', '#d79b3f', dict(gloss=.6)), ('cuivre', '#cf6f3e', dict(gloss=.6)), ('acier', '#8791a1', dict(gloss=.5)), ('jade', '#2fbf8f', G), ('emer', '#1fb765', GG), ('rubis', '#e6284e', GG), ('saphir', '#2f6bff', GG), ('diam', '#7fe7ff', GG), ('ameth', '#a45bff', GG),
                    ('lune', '#dfe3ee', {}), ('lunef', '#b3bacd', {}), ('regol', '#9aa1b6', {}), ('alien', '#7be04a', G), ('citr', '#ff9430', {}), ('citrf', '#e2701a', {}), ('feuil', '#58ba49', {}), ('feuilf', '#2f8f3f', {}), ('feuilc', '#9fdc52', {}), ('ceris', '#ffbcd7', {}), ('cerisf', '#ff8fbc', {}), ('toile', '#f5e6c6', {}),
                    ('mer', '#2aa5d8', G), ('mauve', '#8f63d6', {}), ('mauvef', '#5c3a99', {}), ('papier', '#fbf6e9', {}), ('encre', '#2b2a3a', {}), ('fantome', '#f5f8ff', dict(var=.01)), ('marbre', '#f3efe6', dict(var=.03)), ('marbref', '#d6cebe', dict(var=.03)), ('ciel', '#8fd0ff', {}), ('coral', '#ff6f61', {}), ('algue', '#2f9e6e', {}), ('brun', '#7a4a2c', {})): toon(n, c, **{**dict(var=.04, rvar=.04), **k})
def oeil2(H, t, q=.40, v=-.86, h=.10, r=.27, reg=(0, -1, .05)):
    for s in (-1, 1): oeil(Vector(H)+Vector((s*q*t, v*t, h*t)), r*t, (reg[0]+s*.12, reg[1], reg[2]))
def joues(H, t, c='i_rose', q=.60, v=-.76, h=-.24, r=.14):
    for s in (-1, 1): ball(r*t, Vector(H)+Vector((s*q*t, v*t, h*t)), c, sq=(1.1, .4, .7), out=0, u=10, v=6)
def sourire(H, t, c='i_rouge', w=.26, v=-.95, h=-.30, e=.045): tube([Vector(H)+Vector((-w*t, v*t+.02, h*t)), Vector(H)+Vector((0, (v-.03)*t, (h-.13)*t)), Vector(H)+Vector((w*t, v*t+.02, h*t))], e*t, c, seg=6, out=0)
def quad(z=.12, L=.36, r=.26, hl=.34, c='poil', cp=None, cou=(.16, .32), ct=.13, tete=.20, mus=(.13, 1.25), cm='poilc', ore='long', queue='fine', sab='charb', jb=.075, la=.92, crin=None, x=0, narine=True):
    # animal a 4 pattes, tete vers +x (mettre YAW vers -28) ; renvoie positions utiles
    zc = z+hl+r*.66; P = cp or c
    for sx in (-1, 1):
        for sy in (-1, 1): X, Y = x+sx*L*.86, sy*r*.56; tube([(X, Y, z+.05), (X, Y, zc)], [jb*.88, jb*1.25], P, seg=12); cyl(jb*1.12, jb*.95, .08, (X, Y, z), sab, seg=12, bev=.012, out=.010)
    B = (L+r*.62, r*la, r); ball(1., (x, 0, zc), c, sq=B, u=28, v=16); a = Vector((x+L*.86, 0, zc+r*.10)); h = a+Vector((cou[0], 0, cou[1])); N = courbe([a-Vector((.05, 0, .06)), a+Vector((cou[0]*.40, 0, cou[1]*.5)), h], 5); tube(N, [ct*(1.45-.45*i/10) for i in range(11)], c, seg=16)
    ball(tete, h, c, sq=(1.05, .94, 1.), u=24, v=14); m = h+Vector((tete*.80, 0, -tete*.28)); ball(mus[0], m, cm, sq=(mus[1], .95, .86), u=18, v=12)
    for s in (-1, 1):
        oeil(h+Vector((tete*.42, s*tete*.66, tete*.30)), tete*.25, (.55, s*.85, .1))
        if narine: ball(mus[0]*.16, m+Vector((mus[0]*mus[1]*.86, s*mus[0]*.40, mus[0]*.22)), 'charb', out=0, u=8, v=6)
        e = h+Vector((-tete*.12, s*tete*.62, tete*.80))
        if ore == 'long': ball(tete*.44, e, c, sq=(.42, .36, 1.15), rot=(-s*.55, -.2, 0), out=.010, u=12, v=8)
        elif ore == 'rond': ball(tete*.36, e+Vector((0, s*tete*.12, -tete*.05)), c, sq=(.55, 1, 1), out=.010, u=14, v=10); ball(tete*.22, e+Vector((tete*.13, s*tete*.12, -tete*.05)), 'rosep', sq=(.4, 1, 1), out=0, u=10, v=8)
        elif ore == 'pointe': cyl(tete*.34, 0, tete*.72, e-Vector((0, 0, tete*.20)), c, rot=(-s*.25, -.1, 0), seg=10, bev=0, out=.010)
        elif ore == 'grand': ball(tete*1.05, h+Vector((-tete*.30, s*tete*1.02, 0)), c, sq=(.20, .72, 1.), rot=(0, 0, s*.35), out=.012, u=18, v=12)
    b = Vector((x-L-r*.46, 0, zc+r*.22))
    if queue == 'fine': tube(courbe([b, b+Vector((-.13, 0, .02)), b+Vector((-.17, 0, -.16)), b+Vector((-.15, 0, -.30))], 4), .026, c, seg=8, out=.009); ball(.055, b+Vector((-.15, 0, -.34)), crin or 'poilb', sq=(1, 1, 1.4), out=.009, u=10, v=8)
    elif queue == 'touffe': tube(courbe([b, b+Vector((-.16, 0, .04)), b+Vector((-.24, 0, -.20)), b+Vector((-.20, 0, -.44))], 5), [.05, .06, .07, .08, .085, .09, .09, .085, .08, .07, .06, .05, .04, .03, .02, .01][:16], crin or c, seg=10, out=.010)
    elif queue == 'courte': ball(.08, b+Vector((-.03, 0, .04)), 'poilc' if crin is None else crin, out=.010, u=12, v=8)
    elif queue == 'loup': tube(courbe([b, b+Vector((-.16, 0, .06)), b+Vector((-.32, 0, .20)), b+Vector((-.40, 0, .36))], 4), [.05, .07, .09, .10, .11, .115, .11, .10, .09, .075, .05, .03, .01][:13], c, seg=10, out=.010)
    if crin and queue != 'courte':
        K = [p+Vector((-ct*.95, 0, ct*.20)) for p in N[2:]]+[h+Vector((-tete*.55, 0, tete*.70)), h+Vector((tete*.10, 0, tete*1.02))]; tube(K, [ct*.55]*(len(K)-1)+[ct*.30], crin, seg=10, out=.010)
    return dict(h=h, m=m, zc=zc, B=B, x=x, tete=tete, N=N)
def taches(q, D, r, c):
    # taches collees sur le corps ; D = directions (x, y, z)
    for i, d in enumerate(D): v = Vector(d).normalized(); B = q['B']; p = Vector((q['x']+B[0]*v.x, B[1]*v.y, q['zc']+B[2]*v.z)); n = Vector((v.x/B[0], v.y/B[1], v.z/B[2])).normalized(); ball(r*(1, .8, 1.15)[i % 3], p-n*r*.10, c, sq=(1, .8, .22), rot=n.to_track_quat('Z', 'Y').to_euler(), out=0, u=14, v=8)
def rayures(q, X, c='charb', t=.022):
    for d in X: B = q['B']; k = math.sqrt(max(.01, 1-(d/B[0])**2)); tube([(q['x']+d+.03*sin(a*2), B[1]*k*cos(a)*1.004, q['zc']+B[2]*k*sin(a)*1.004) for a in [2*pi*i/28 for i in range(28)]], t, c, closed=True, seg=6, out=0)
def perso(z=.1, s=1., haut='i_rouge', bas='i_bleu', peau='i_peau', robe=None, bras=((-.38, -.06, .34), (.38, -.06, .34)), chaus='boisf', tete=.29, x=0, y=0, mains=None, visage=True):
    # petit bonhomme de face ; renvoie (centre de la tete, rayon)
    P = lambda a, b, c: Vector((x+a*s, y+b*s, z+c*s)); c = robe or haut
    if robe: lathe([(q*s, w*s) for q, w in ((0, 0), (.33, 0), (.355, .04), (.27, .28), (.185, .52), (.13, .64), (0, .67))], robe, P(0, 0, 0), seg=26)
    else:
        for q in (-1, 1): tube([P(q*.115, 0, .06), P(q*.10, 0, .32)], .088*s, bas, seg=12); ball(.115*s, P(q*.12, -.05, .06), chaus, sq=(.92, 1.35, .66), out=.011, u=14, v=8)
        lathe([(q*s, w*s) for q, w in ((0, 0), (.19, 0), (.235, .08), (.22, .24), (.15, .38), (0, .41))], haut, P(0, 0, .25), seg=24)
    for q, t in zip((-1, 1), bras):
        S = Vector((q*.15, 0, .54)); T = Vector(t); tube([P(*S), P(*((S+T)/2+Vector((q*.05, 0, -.02)))), P(*T)], .068*s, c, seg=12); ball(.082*s, P(*T), mains or peau, out=.011, u=14, v=10)
    H = P(0, -.01, .62+tete*.88); t = tete*s; ball(t, H, peau, sq=(1, .95, .95), u=26, v=16)
    if visage:
        for q in (-1, 1): ball(t*.165, H+Vector((q*t*.36, -t*.86, t*.05)), 'i_noir', sq=(.80, .5, 1.25), out=0, u=12, v=8); ball(t*.05, H+Vector((q*t*.36-t*.05, -t*.955, t*.14)), 'i_blanc', out=0, u=8, v=6)
        joues(H, t); sourire(H, t)
    return H, t
def oiseau(z=.1, s=1., c='i_rouge', v='i_jaune', bec='i_orange', ail='i_bleu', r=.36, tete=.27, pat='i_orange', etire=1.22, becl=.20, x=0, y=0, ouvre=0, ventre=True):
    P = lambda a, b, d: Vector((x+a*s, y+b*s, z+d*s)); zc = .12+r*etire*.92
    for q in (-1, 1): ball(.12*s, P(q*.15, -.10, .04), pat, sq=(.9, 1.35, .42), out=.010, u=12, v=8); tube([P(q*.15, 0, .05), P(q*.14, 0, .20)], .035*s, pat, seg=8, out=.009)
    ball(r*s, P(0, 0, zc), c, sq=(.95, .90, etire), u=26, v=16)
    if ventre: ball(r*.80*s, P(0, -r*.22, zc-.03), v, sq=(.86, .92, etire*.98), out=0, u=22, v=14)
    for q in (-1, 1): ball(r*.95*s, P(q*(r*.92+ouvre*.22), .03, zc+.04+ouvre*.14), ail, sq=(.26, .62, 1.02), rot=(0, q*(-.22-ouvre*.9), 0), out=.012, u=18, v=12)
    H = P(0, -.02, zc+r*etire*.78+tete*.52); t = tete*s; ball(t, H, c, sq=(1, .95, .95), u=24, v=14); oeil2(H, t, .42, -.80, .14, .28); cyl(becl*.52*s, .004, becl*s, H+Vector((0, -t*.82, -t*.16)), bec, rot=(pi/2+.12, 0, 0), seg=14, bev=0, out=.010)
    return H, t
def arbre(loc, h=1., r=.36, c1='feuil', c2='feuilc', tronc='boisf'):
    x, y, z = loc; tube([(x, y, z), (x+.02, y, z+h*.35), (x-.02, y, z+h*.62)], [.085*h, .065*h, .055*h], tronc, seg=10)
    for i, (a, b, c, k) in enumerate(((0, .04, .80, 1.), (-.62, 0, .62, .72), (.62, -.02, .64, .74), (.05, -.42, .62, .66), (.02, 0, 1.10, .62))): ball(r*k, (x+a*r, y+b*r, z+h*c), c2 if i in (3, 4) else c1, sq=(1, 1, .9), u=20, v=12)
def sapin(loc, h=1., r=.34, c='feuilf', n=3, neige=False):
    x, y, z = loc; cyl(r*.22, r*.20, h*.22, (x, y, z), 'boisf', seg=10, bev=0)
    for i in range(n):
        k = 1-i*.26; z0 = z+h*(.16+.25*i); H = h*.40; raye([(0, 0), (r*k, -.02*h), (r*k*.96, .03*h), (r*k*.42, H*.60), (.004, H)], (c,), 9, (x, y, z0), sub=2, gonfle=.13, angle=60)
        if neige: raye([(r*k*.74, H*.30), (r*k*.66, H*.37), (r*k*.34, H*.70), (.004, H*1.03)], ('neige',), 9, (x, y, z0+.012), sub=2, gonfle=.16, angle=60, out=.008)
def palmier(loc, h=1.1, s=1., noix=True):
    x, y, z = loc; T = courbe([(x, y, z), (x+.05*s, y, z+h*.4), (x+.16*s, y, z+h)], 6); tube(T, [.085*s*(1.15-.4*i/12) for i in range(13)], 'bois', seg=10); p = T[-1]
    for i in range(7):
        a = 2*pi*i/7+.3; d = Vector((cos(a), sin(a), 0)); e = Vector((-sin(a), cos(a), 0)); L = .56*s; bm = bmesh.new(); W = (.03, .12, .13, .09, .01); C = [p+d*L*f+Vector((0, 0, s*(.16*sin(pi*f*.8)-.34*f*f))) for f in (0, .25, .55, .82, 1.)]; Rw = [(bm.verts.new(c-e*w*s-Vector((0, 0, w*.5*s))), bm.verts.new(c+Vector((0, 0, .02*s))), bm.verts.new(c+e*w*s-Vector((0, 0, w*.5*s)))) for c, w in zip(C, W)]
        for q, g in zip(Rw, Rw[1:]):
            for j in (0, 1): bm.faces.new((q[j], g[j], g[j+1], q[j+1]))
        g = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[v for v in g['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, .022*s)); fin('poly', bm, 'feuil' if i % 2 else 'feuilf', out=.010, angle=40)
    if noix:
        for a in (3.9, 5.0, 5.9): ball(.075*s, p+Vector((.10*s*cos(a), .10*s*sin(a), -.07*s)), 'brun', out=.009, u=12, v=8)
def raye(prof, cols, n=8, loc=(0, 0, 0), rot=(0, 0, 0), sub=4, out=None, angle=50, tors=0., gonfle=0.):
    # forme tournee a bandes verticales de couleurs (tente, ballon, bonbon, citrouille)
    seg = n*sub; bm = bmesh.new(); rings = []; N = len(prof)
    for q, (r, z) in enumerate(prof):
        if r < 1e-4: rings.append([bm.verts.new((0, 0, z))]); continue
        rings.append([bm.verts.new((r*(1+gonfle*sin(pi*(i % sub)/sub))*cos(2*pi*i/seg+tors*q/(N-1)), r*(1+gonfle*sin(pi*(i % sub)/sub))*sin(2*pi*i/seg+tors*q/(N-1)), z)) for i in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i+1) % seg
            if len(a) == 1 and len(b) == 1: continue
            f = bm.faces.new((a[0], b[j], b[i])) if len(a) == 1 else bm.faces.new((a[i], a[j], b[0])) if len(b) == 1 else bm.faces.new((a[i], a[j], b[j], b[i])); f.material_index = (i//sub) % len(cols)
    return fin('lathe', bm, cols, loc, rot, out=out, angle=angle)
def chapiteau(r=.72, h=1.5, c1='i_rouge', c2='blanc', loc=(0, 0, 0), n=8, mur=.40, drap='i_jaune', porte='i_jaune'):
    x, y, z = loc; m = mur*h; raye([(0, 0), (r, 0), (r, m)], (c1, c2), n, loc); raye([(r*1.10, m-.05), (r*1.13, m+.01), (r*.66, m+.20*h), (r*.28, h*.84), (.03, h)], (c2, c1), n, loc, angle=40)
    for i in range(n*2): a = 2*pi*(i+.5)/(n*2); ball(r*.20, (x+r*1.08*cos(a), y+r*1.08*sin(a), z+m-.05), (c2, c1)[(i//2) % 2] if False else 'or', sq=(1, 1, .55), out=.009, u=10, v=6)
    P = [(-.24*r, 0), (.24*r, 0), (.24*r, m*.62), (.12*r, m*.80), (-.12*r, m*.80), (-.24*r, m*.62)]; poly([(a*1.25, b*1.1) for a, b in P], .03, porte, (x, y-r*.93, z), (pi/2, 0, 0), out=.010); poly(P, .02, 'nuitf', (x, y-r*.93-.025, z), (pi/2, 0, 0), out=0)
    for q in (-1, 1): poly([(q*.25*r, 0), (q*.25*r, m*.80), (0, m*.80), (q*.19*r, m*.30)][::q], .02, porte, (x, y-r*.93-.045, z), (pi/2, 0, 0), out=.008)
    ball(.05, (x, y, z+h), 'or', out=.010, u=12, v=8); flanc(x, y, z+h, .34, drap, .24)
def montagne(r=.85, h=1.3, c='pierre', n='neige', lim=.58, seed=1., p=.95, rug=.16, loc=(0, 0, 0), cr=0., seg=22, rg=10, rides=5):
    # cr > 0 : volcan (rayon du cratere)
    from mathutils import noise as nn
    bm = bmesh.new(); rings = []; f_ = lambda t: cr+(r-cr)*(1-t)**(p if not cr else 1.45)
    for i in range(rg+1):
        t = i/rg
        if i == rg and not cr: rings.append([bm.verts.new((0, 0, h))]); break
        rings.append([bm.verts.new((lambda k: (f_(t)*k*cos(a), f_(t)*k*sin(a), h*t+(.05*h*sin(2*a+seed) if i == rg else 0)))(1+rug*nn.noise(Vector((1.5*cos(a)+seed, 1.5*sin(a), t*3.2)))*1.6+.07*cos(rides*a+seed+t*2)*(1-t*.6))) for a in [2*pi*j/seg for j in range(seg)]])
    for i, (a, b) in enumerate(zip(rings, rings[1:])):
        for j in range(seg):
            q = (j+1) % seg; f = bm.faces.new((a[j], a[q], b[0])) if len(b) == 1 else bm.faces.new((a[j], a[q], b[q], b[j])); f.material_index = 1 if (i+.5)/rg > lim+.09*sin(3*2*pi*j/seg+seed)+.06*sin(5*2*pi*j/seg) else 0
    if cr: bm.faces.new(rings[-1])
    return fin('mont', bm, (c, n), loc, angle=24)
def gemme(loc, r=.2, c='diam', rot=(0, 0, 0), seg=8): return lathe([(0, 0), (r, r*.98), (r*.98, r*1.08), (r*.60, r*1.42), (0, r*1.42)], c, loc, rot, seg=seg, angle=8, out=.012)
def cristal(loc, r=.12, h=.5, c='diam', rot=(0, 0, 0)): return lathe([(0, 0), (r*.8, 0), (r, h*.70), (0, h)], c, loc, rot, seg=6, angle=8, out=.012)
def piece(loc, r=.12, rot=(pi/2, 0, 0), e=.04, motif=True):
    cyl(r, r, e, loc, 'or', rot=rot, seg=20, bev=.008, out=.009)
    if motif: m = Euler(rot).to_matrix(); etoile(Vector(loc)+m@Vector((0, 0, e)), r*.62, 'i_jaune', .010, rot, out=.004)
def tas_or(loc, r=.4, n=16, gem=True):
    x, y, z = loc; ball(r, (x, y, z), 'or', sq=(1, .85, .52), u=20, v=10)
    for i in range(n): a = 2*pi*i/n*2.4; k = R.uniform(.25, .98); cyl(r*.20, r*.20, r*.07, (x+r*k*cos(a), y+r*.85*k*sin(a), z+r*.52*math.sqrt(1-k*k)-.01), 'i_jaune' if i % 3 else 'or', rot=(R.uniform(-.6, .6), R.uniform(-.6, .6), 0), seg=14, bev=.004, out=.008)
    if gem:
        for a, k, c in ((-1.9, .62, 'rubis'), (-1.0, .70, 'emer'), (-2.7, .74, 'saphir')): gemme((x+r*k*cos(a), y+r*.85*k*sin(a), z+r*.38), r*.17, c, rot=(.4, .3, 0))
def coffre(loc, s=1., rz=0, ouvert=True, bois='bois', fer='or'):
    m = Euler((0, 0, rz)).to_matrix(); L = Vector(loc); w, d, h = .62*s, .42*s, .32*s; box((w, d, h), L+Vector((0, 0, h/2)), bois, rot=(0, 0, rz), bev=.02*s)
    for q in (-.36, 0, .36): box((.075*s, d*1.05, h*1.03), L+m@Vector((q*w*1.05, 0, h/2)), fer, rot=(0, 0, rz), bev=.008*s, out=.009)
    inc = rad(-62) if ouvert else 0; M = m@Euler((inc, 0, 0)).to_matrix(); piv = L+m@Vector((0, d/2, h)); prof = [(d/2*cos(a), d/2*sin(a)*.82) for a in [pi*i/10 for i in range(11)]]; b = (M@Euler((pi/2, 0, pi/2)).to_matrix()).to_euler()
    poly(prof, w, bois, piv+M@Vector((-w/2, -d/2, 0)), b, bev=.01*s)
    for q in (-.36, 0, .36): poly([(a*1.06, c*1.06) for a, c in prof], .075*s, fer, piv+M@Vector((q*w*1.05-.0375*s, -d/2, 0)), b, out=.009)
    if ouvert: tas_or(L+Vector((0, 0, h*.94)), d*.60, 12)
    box((.11*s, .05*s, .13*s), L+m@Vector((0, -d*.53, h*.88)), 'acier', rot=(0, 0, rz), bev=.01*s, out=.009)
def sac_or(loc, s=1., c='gresf', motif='or'):
    x, y, z = loc; lathe([(q*s, w*s) for q, w in ((0, 0), (.26, 0), (.36, .12), (.37, .28), (.27, .48), (.12, .60), (.10, .64), (.17, .76), (.13, .76), (0, .68))], c, loc, seg=22); anneau(.115*s, z+.62*s, .032*s, 'i_rouge', n=18, loc=(x, y)); piece((x, y-.345*s, z+.27*s), .15*s, (pi/2-.08, 0, 0), .04*s)
def couronne(loc, r=.36, h=.42, c='or', n=8, coussin='rubis'):
    x, y, z = loc; lathe([(r*.94, 0), (r*1.0, 0), (r*1.07, h*.42), (r*.98, h*.42), (r*.94, 0)], c, loc, seg=32); ball(r*.90, (x, y, z+h*.26), coussin, sq=(1, 1, .72))
    for i in range(n): a = 2*pi*i/n-pi/2; w = r*sin(pi/n)*.86; poly([(-w, 0), (w, 0), (0, h*.60)], .05, c, (x+(r*1.04-.025)*cos(a), y+(r*1.04-.025)*sin(a), z+h*.36), (pi/2, 0, a+pi/2), bev=.008, out=.010); ball(r*.105, (x+r*1.03*cos(a), y+r*1.03*sin(a), z+h*1.02), c, out=.010, u=12, v=8); b = a+pi/n; ball(r*.13, (x+r*1.04*cos(b), y+r*1.04*sin(b), z+h*.20), ('saphir', 'rubis', 'emer')[i % 3], sq=(1, 1, 1), out=.008, u=12, v=8)
def trophee(loc, s=1., c='or', pied='nuit', motif=True):
    x, y, z = loc; box((.44*s, .44*s, .16*s), (x, y, z+.08*s), pied, bev=.02*s); lathe([(q*s, w*s) for q, w in ((0, .16), (.18, .16), (.16, .22), (.06, .30), (.055, .42), (.14, .50), (.30, .62), (.35, .84), (.35, 1.10), (.38, 1.13), (.38, 1.17), (.32, 1.17), (.30, 1.0), (0, .92))], c, loc, seg=30)
    for q in (-1, 1): tube(courbe([(x+q*.33*s, y, z+1.04*s), (x+q*.54*s, y, z+1.06*s), (x+q*.56*s, y, z+.82*s), (x+q*.24*s, y, z+.62*s)], 6), .040*s, c, seg=10, out=.011)
    if motif: etoile((x, y-.335*s, z+.86*s), .17*s, 'i_rouge', .04*s, (pi/2-.10, 0, 0), out=.009)
def bouclier(loc, s=1., c1='i_bleu', c2='i_jaune', rond=False, rot=(pi/2, 0, 0)):
    m = Euler(rot).to_matrix(); L = Vector(loc)
    if rond:
        raye([(0, 0), (.50*s, 0), (.50*s, .04*s), (.30*s, .11*s), (0, .12*s)], (c1, c2), 8, loc, rot, sub=4); tube([L+m@Vector((.50*s*cos(a), .50*s*sin(a), .03*s)) for a in [2*pi*i/36 for i in range(36)]], .045*s, 'acier', closed=True, seg=10); ball(.13*s, L+m@Vector((0, 0, .13*s)), 'or', sq=(1, 1, 1), out=.011, u=16, v=10)
        for i in range(8): a = 2*pi*i/8+pi/8; ball(.030*s, L+m@Vector((.50*s*cos(a), .50*s*sin(a), .07*s)), 'or', out=.007, u=8, v=6)
    else:
        P = [(-.44, .46), (-.16, .50), (0, .56), (.16, .50), (.44, .46), (.45, .10), (.36, -.22), (.18, -.46), (0, -.60), (-.18, -.46), (-.36, -.22), (-.45, .10)]
        poly([(a*s, b*s) for a, b in P], .08*s, 'or', loc, rot, bev=.02*s); poly([(a*.82*s, b*.82*s) for a, b in P], .03*s, c1, L+m@Vector((0, 0, .075*s)), rot, out=.006); poly([(a*s, b*s) for a, b in ((0, .455), (.36, .38), (.37, .08), (.29, -.18), (0, -.49))], .012*s, c2, L+m@Vector((0, 0, .102*s)), rot, out=0); etoile(L+m@Vector((0, 0, .11*s)), .19*s, 'or', .04*s, rot, out=.008)
def epee(p, q, s=1., lame='metal', garde='or', manche='tissur'):
    # de la pointe p vers le pommeau q
    p, q = Vector(p), Vector(q); d = (q-p).normalized(); L = (q-p).length; r = d.to_track_quat('Y', 'Z').to_euler(); m = d.to_track_quat('Y', 'Z').to_matrix(); g = p+d*(L*.76); w = .055*s
    poly([(0, 0), (w, .10*s), (w, L*.76), (-w, L*.76), (-w, .10*s)], .035*s, lame, p-m@Vector((0, 0, .0175*s)), r, bev=.010*s, out=.010); box((.30*s, .06*s, .07*s), g, garde, rot=r, bev=.015*s, out=.010); tube([g, q], .032*s, manche, seg=10, out=.010); ball(.055*s, q, garde, out=.010, u=12, v=8)
def engrenage(loc, r=.4, n=10, d=.10, c='laiton', rot=(pi/2, 0, 0), centre='acier', a0=0.):
    P = [];
    for i in range(n):
        a = 2*pi*i/n+a0; w = pi/n
        for k, b in ((.80, -.98), (.80, -.60), (1., -.40), (1., .40), (.80, .60)): P.append((r*k*cos(a+b*w), r*k*sin(a+b*w)))
    m = Euler(rot).to_matrix(); L = Vector(loc); poly(P, d, c, loc, rot, bev=.012*r/.4); cyl(r*.52, r*.52, .02, L+m@Vector((0, 0, d)), 'charb', rot=rot, seg=24, bev=0, out=0); cyl(r*.24, r*.22, d*.6, L+m@Vector((0, 0, d*.8)), centre, rot=rot, seg=16, bev=.01, out=.010)
    for i in range(4): a = pi*i/4+a0; box((r*1.10, r*.13, .03), L+m@Vector((0, 0, d+.012)), c, rot=(m@Euler((0, 0, a)).to_matrix()).to_euler(), bev=.004, out=.006)
def amphore(loc, s=1., c='terre', b='tuilef', b2='creme'):
    x, y, z = loc; lathe([(q*s, w*s) for q, w in ((0, 0), (.14, 0), (.16, .05), (.11, .09), (.29, .36), (.36, .60), (.30, .82), (.14, .96), (.115, 1.10), (.19, 1.19), (.18, 1.23), (.11, 1.20), (0, 1.10))], c, loc, seg=30)
    for q in (-1, 1): tube(courbe([(x+q*.12*s, y, z+1.10*s), (x+q*.34*s, y, z+1.10*s), (x+q*.40*s, y, z+.92*s), (x+q*.31*s, y, z+.76*s)], 5), .036*s, c, seg=10, out=.010)
    for r_, h, m in ((.355, .56, b), (.350, .66, b2), (.315, .42, b)): anneau(r_*s, z+h*s, .022*s, m, n=30, loc=(x, y), out=0)
    for i in range(12): a = 2*pi*i/12; poly([(-.05*s, 0), (.05*s, 0), (0, .08*s)], .012, b, (x+.312*s*cos(a), y+.312*s*sin(a), z+.74*s), (pi/2-.45, 0, a+pi/2), out=0)
def tente(w=1.3, d=1.1, h=.95, c1='toile', c2='i_rouge', loc=(0, 0, 0), n=6, ouvert=True):
    x, y, z = loc; a = math.atan2(h, w/2); L = math.hypot(w/2, h)
    for i in range(n):
        yy = y-d/2+d*(i+.5)/n
        for s in (-1, 1): box((L, d/n*1.01, .04), (x+s*w/4, yy, z+h/2), (c1, c2)[i % 2], rot=(0, s*a, 0), bev=.004, out=.010)
    poly([(-w/2*.93, 0), (w/2*.93, 0), (0, h*.93)], .03, 'nuitf' if ouvert else c1, (x, y-d/2+.05, z), (pi/2, 0, 0), out=.008); poly([(-w/2*.93, 0), (w/2*.93, 0), (0, h*.93)], .03, c1, (x, y+d/2-.02, z), (pi/2, 0, 0), out=.008)
    if ouvert:
        for s in (-1, 1): poly([(s*w/2*.95, 0), (0, h*.95), (s*w*.17, 0)][::s], .025, c1, (x, y-d/2+.015, z), (pi/2, 0, 0), out=.010)
    for yy in (y-d/2-.04, y+d/2+.04): tube([(x, yy, z), (x, yy, z+h+.14)], .024, 'boisf', seg=8, out=.010); ball(.045, (x, yy, z+h+.15), 'or', out=.009, u=10, v=8)
    for s in (-1, 1):
        for yy in (y-d*.40, y+d*.40): tube([(x+s*w*.44, yy, z+h*.10), (x+s*(w/2+.16), yy-.05, z)], .010, 'corde', seg=5, out=.005)
def champi(loc, s=1., c='i_rouge', pois='blanc', pied='creme'):
    x, y, z = loc; lathe([(q*s, w*s) for q, w in ((0, 0), (.20, 0), (.17, .10), (.14, .30), (.16, .50), (0, .50))], pied, loc, seg=20); lathe([(q*s, w*s) for q, w in ((0, .44), (.48, .40), (.55, .47), (.50, .66), (.34, .84), (.14, .93), (0, .95))], c, loc, seg=30)
    for a, e in ((-1.6, .55), (-.75, .35), (-2.45, .38), (-1.15, .95), (-2.1, .92), (-.1, .60), (-3.0, .62), (1.4, .7)): k = cos(e); p = Vector((.53*k*cos(a), .53*k*sin(a), .47+.47*sin(e))); ball(.085*s, Vector(loc)+p*s, pois, sq=(1, 1, .35), rot=Vector((p.x, p.y, p.z-.30)).to_track_quat('Z', 'Y').to_euler(), out=0, u=12, v=8)
def flocon(loc, r=.5, c='glacec', e=.05):
    L = Vector(loc)
    for i in range(6):
        a = pi/6+pi*i/3; d = Vector((cos(a), 0, sin(a))); n = Vector((-sin(a), 0, cos(a))); tube([L, L+d*r], e, c, seg=8, out=.011); ball(e*1.35, L+d*r, c, out=.010, u=10, v=8)
        for f, w in ((.45, .26), (.72, .20)):
            for s in (-1, 1): tube([L+d*r*f, L+d*r*(f+w*.75)+n*s*r*w], e*.72, c, seg=8, out=.010)
    ball(e*2.0, L, 'glace', out=.011, u=14, v=10)
def nuage(loc, s=1., c='blanc'):
    for a, b, d, r in ((0, .02, .02, .32), (.30, .04, -.04, .25), (-.31, .04, -.05, .24), (.13, -.10, .13, .22), (-.14, -.08, .12, .22), (.52, .02, -.10, .16), (-.52, .02, -.11, .15), (.0, -.14, -.08, .22)): ball(r*s, Vector(loc)+Vector((a*s, b*s, d*s)), c, sq=(1, .9, .88), out=.012, u=20, v=12)
def arcenciel(loc, r=.8, w=.085, cols=('i_rouge', 'i_orange', 'i_jaune', 'i_vert', 'i_cyan', 'i_violet')):
    x, y, z = loc
    for i, c in enumerate(cols): q = r-i*w; tube([(x+q*cos(a), y, z+q*sin(a)) for a in [pi*j/28 for j in range(29)]], w*.56, c, seg=10, out=.008)
def robot(z=.1, s=1., c='i_gris', c2='i_cyan', oe='n_cyan', x=0, y=0, bras=((-.50, -.10, .30), (.50, -.10, .30))):
    P = lambda a, b, d: Vector((x+a*s, y+b*s, z+d*s))
    for q in (-1, 1): box((.18*s, .28*s, .12*s), P(q*.15, -.03, .06), 'nuit', bev=.03*s); cyl(.06*s, .06*s, .16*s, P(q*.15, 0, .10), 'acier', seg=12, bev=0)
    box((.58*s, .42*s, .50*s), P(0, 0, .48), c, bev=.07*s); box((.34*s, .03, .20*s), P(0, -.215, .50), 'nuitf', bev=.02*s, out=.008); [ball(.030*s, P(q*.09, -.235, .52), k, out=0, u=8, v=6) for q, k in ((-1, 'n_rose'), (0, 'n_jaune'), (1, 'n_vert'))]
    for q, t in zip((-1, 1), bras): S = P(q*.30, 0, .62); T = P(*t); ball(.085*s, S, c2, out=.010, u=14, v=10); tube([S, (S+T)/2+Vector((q*.08*s, 0, 0)), T], .045*s, 'acier', seg=10); ball(.075*s, T, c2, out=.010, u=14, v=10); [tube([T, T+Vector((g*.06*s, -.03*s, .10*s))], .024*s, 'acier', seg=8, out=.008) for g in (-1, 1)]
    cyl(.08*s, .08*s, .08*s, P(0, 0, .72), 'acier', seg=12, bev=0); box((.66*s, .46*s, .44*s), P(0, 0, 1.00), c, bev=.09*s); box((.50*s, .04, .26*s), P(0, -.23, 1.01), 'nuitf', bev=.05*s, out=.009)
    for q in (-1, 1): ball(.075*s, P(q*.12, -.25, 1.03), oe, sq=(1, .5, 1.2), out=0, u=14, v=10); cyl(.07*s, .07*s, .06*s, P(q*.33+(-.06 if q < 0 else 0), 0, 1.0), c2, rot=(0, pi/2, 0), seg=14, bev=.01)
    tube([P(0, 0, 1.2), P(0, 0, 1.42)], .018*s, 'acier', seg=8, out=.008); ball(.06*s, P(0, 0, 1.45), 'i_rouge', out=.010, u=12, v=8); return P(0, 0, 1.0)
def soucoupe(loc, s=1., c='metal', d='verre2', l=('n_rose', 'n_jaune', 'n_vert')):
    x, y, z = loc; lathe([(q*s, w*s) for q, w in ((0, -.20), (.30, -.18), (.78, -.02), (.84, .04), (.78, .10), (.40, .22), (0, .26))], c, loc, seg=36); ball(.38*s, (x, y, z+.18*s), d, sq=(1, 1, .92), u=26, v=16); anneau(.40*s, z+.215*s, .035*s, 'i_violet', loc=(x, y))
    for i in range(12): a = 2*pi*i/12; ball(.055*s, (x+.80*s*cos(a), y+.80*s*sin(a), z+.045*s), l[i % len(l)], out=.007, u=10, v=8)
    cyl(.26*s, .20*s, .08*s, (x, y, z-.27*s), 'metalf', seg=20, bev=.01)
def fusee(z=.1, s=1., c='i_blanc', c2='i_rouge', x=0, y=0, feu_=False):
    L = (x, y, z); lathe([(q*s, w*s) for q, w in ((0, .10), (.20, .10), (.30, .26), (.36, .60), (.33, 1.0), (.215, 1.34), (.21, 1.35))], c, L, seg=28); lathe([(q*s, w*s) for q, w in ((.222, 1.34), (.13, 1.56), (.04, 1.72), (0, 1.76))], c2, L, seg=28); lathe([(.335*s, 0), (.37*s, .06*s), (.36*s, .12*s), (.33*s, .12*s)], c2, (x, y, z+.44*s), seg=28)
    tube([(x+.17*s*cos(2*pi*i/20), y-.345*s, z+.98*s+.17*s*sin(2*pi*i/20)) for i in range(20)], .042*s, 'i_gris', closed=True, seg=10); ball(.15*s, (x, y-.31*s, z+.98*s), 'i_cyan', sq=(1, .45, 1), out=0)
    for a in (0, 122, 238): poly([(.24*s, .30*s), (.64*s, -.02*s), (.66*s, .24*s), (.32*s, .72*s)], .09*s, c2, (x-.045*s*sin(rad(a)), y+.045*s*cos(rad(a)), z), (pi/2, 0, rad(a)), bev=.02*s)
    cyl(.15*s, .19*s, .10*s, (x, y, z+.02*s), 'i_gris')
def auto(z=.1, s=1., c='i_rouge', vit='nuit', jante='metal', course=False, cb=None):
    # voiture, avant vers +x (YAW vers -28)
    P = lambda a, b, d: (a*s, b*s, z+d*s); r = .22 if not course else .24
    for X in (-.50, .52):
        for Y in (-.36, .36): roue(P(X, Y, r), r*s, .17*s, jante)
    if course:
        box((1.50*s, .34*s, .20*s), P(0, 0, .26), c, bev=.05*s); poly([(-.10*s, 0), (.95*s, 0), (.95*s, .06*s), (.10*s, .22*s), (-.10*s, .24*s)], .30*s, c, P(0, .15, .28), (pi/2, 0, 0), bev=.03*s); box((.62*s, .62*s, .20*s), P(-.10, 0, .30), cb or 'blanc', bev=.05*s); ball(.17*s, P(-.06, 0, .54), 'i_jaune', out=.011); box((.20*s, .24*s, .07*s), P(.02, 0, .56), 'nuitf', bev=.02*s, out=.006)
        box((.22*s, .86*s, .05*s), P(-.78, 0, .66), cb or 'blanc', bev=.01*s); box((.26*s, .92*s, .04*s), P(.92, 0, .20), cb or 'blanc', bev=.01*s); [box((.05*s, .04*s, .34*s), P(-.76, q*.18, .50), 'charb', bev=0, out=.008) for q in (-1, 1)]
    else:
        box((1.48*s, .72*s, .26*s), P(0, 0, .34), c, bev=.08*s); poly([(-.52*s, 0), (.36*s, 0), (.16*s, .28*s), (-.38*s, .28*s)], .60*s, c, P(-.04, .30, .46), (pi/2, 0, 0), bev=.05*s); poly([(-.42*s, .03*s), (-.08*s, .03*s), (-.08*s, .22*s), (-.32*s, .22*s)], .64*s, vit, P(-.04, .32, .46), (pi/2, 0, 0), out=0); poly([(-.02*s, .03*s), (.26*s, .03*s), (.12*s, .22*s), (-.02*s, .22*s)], .64*s, vit, P(-.04, .32, .46), (pi/2, 0, 0), out=0)
        poly([(-.25*s, 0), (.25*s, 0), (.21*s, .25*s), (-.21*s, .25*s)], .02, vit, P(.31, 0, .475), (rad(90-36), 0, pi/2), out=.006)
        for q in (-1, 1): ball(.075*s, P(.72, q*.24, .38), 'i_lum', out=.010, u=12, v=8)
        box((.10*s, .74*s, .09*s), P(.74, 0, .24), 'metal', bev=.02*s, out=.010); box((.10*s, .74*s, .09*s), P(-.74, 0, .24), 'metal', bev=.02*s, out=.010)
def serpent(P, r=.12, cols=('i_vert', 'i_vertc'), tete=1.5, pas=4, reg=(0, -1, .2)):
    P = courbe(P, 8); tube2(P, lambda t: r*min(1, .12+t*3.4), list(cols), pas=pas, seg=16); h = Vector(P[-1]); d = (P[-1]-P[-3]).normalized(); t = r*tete; ball(t, h, cols[0], sq=(1.0, 1.05, .80), u=20, v=12)
    for s in (-1, 1): oeil(h+Vector((s*t*.46, -t*.62, t*.44)), t*.34, reg)
    f = h+Vector((0, -t*1.0, -t*.20)); tube([f, f+Vector((0, -t*.55, -t*.05))], t*.09, 'i_rouge', seg=6, out=.006); [tube([f+Vector((0, -t*.5, -t*.05)), f+Vector((s*t*.22, -t*.85, -t*.05))], t*.08, 'i_rouge', seg=6, out=.006) for s in (-1, 1)]; return h
def citrouille(loc, r=.5, visage=True, c='citr'):
    x, y, z = loc; raye([(0, r*.10), (r*.42, r*.02), (r*.86, r*.32), (r*1., r*.80), (r*.88, r*1.24), (r*.48, r*1.50), (r*.10, r*1.44), (0, r*1.40)], (c,), 9, loc, sub=5, gonfle=.10, angle=70); tube([(x, y, z+r*1.38), (x+r*.04, y, z+r*1.62), (x+r*.18, y, z+r*1.80)], [r*.13, r*.10, r*.12], 'feuilf', seg=8)
    if visage:
        for s in (-1, 1): poly([(-.20*r, 0), (.20*r, 0), (0, .32*r)], .03, 'n_jaune', (x+s*.38*r, y-r*.96, z+r*.86), (pi/2-.12, 0, s*.32), out=.008)
        poly([(a*r, b*r) for a, b in ((-.56, .16), (-.34, .06), (-.26, .15), (-.12, .02), (0, .13), (.12, .02), (.26, .15), (.34, .06), (.56, .16), (.40, -.14), (.16, -.24), (-.16, -.24), (-.40, -.14))], .03, 'n_jaune', (x, y-r*1.05, z+r*.60), (pi/2+.10, 0, 0), out=.008)
def ballon_(loc, r=.22, c='i_rouge', bas=None):
    x, y, z = loc; ball(r, loc, c, sq=(1, 1, 1.16), u=22, v=14); cyl(r*.18, r*.06, r*.18, (x, y, z-r*1.30), c, seg=10, bev=0, out=.008)
    if bas: tube([(x, y, z-r*1.28), Vector(bas)], .008, 'blanc', seg=5, out=.005)
def barriere(a, b, n=5, h=.30, c='blanc'):
    a, b = Vector(a), Vector(b); rz = math.atan2((b-a).y, (b-a).x)
    for i in range(n): p = a.lerp(b, i/(n-1)); box((.06, .04, h), p+Vector((0, 0, h/2)), c, rot=(0, 0, rz), bev=.010, out=.009)
    for q in (.36, .74): box(((b-a).length, .03, .05), (a+b)/2+Vector((0, 0, h*q)), c, rot=(0, 0, rz), bev=.006, out=.008)
def lampadaire(x, y, h=.9, c='charb', z=0, l='lampe'): cyl(.07, .05, .08, (x, y, z), c, seg=12, bev=.01, out=.010); tube([(x, y, z), (x, y, z+h)], .022, c, seg=8, out=.010); ball(.09, (x, y, z+h+.06), l, out=.010, u=14, v=10); cyl(.07, .02, .06, (x, y, z+h+.12), c, seg=12, bev=0, out=.009)
def socl(k, c='pierre', seg=10, r=.84, h=.12, or_=True):
    # socle commun, lisere dore a l'etape 3 ; renvoie la hauteur
    dalle(r, h, c, seg)
    if k == 3 and or_: anneau(r*(.93 if seg > 12 else .85), h+.004, .024, 'or')
    return h
def drapeaux(z=.05, h=1.0, c=('i_rouge', 'i_bleu'), x=.76, y=.10, s=.24):
    for q, k in zip((-1, 1), c): flanc(q*x, y, z, h, k, s)
def fleurs(P, cols=('i_rose', 'i_jaune', 'blanc'), s=.075, z=.05):
    for i, (x, y) in enumerate(P): herbe(x, y, z-.02, .8); fleur((x, y, z+.10), cols[i % len(cols)], s, (.7, 0, 0))

def caissage(f=.50, w=1.30, d=1.10, y=0.):
    # etape 1 d'un animal ou d'un personnage : il arrive dans une caisse ouverte pleine de paille
    H = hauteur(); h = max(.42, H*f); z = .05
    for s in (-1, 1):
        for i in range(4): c = 'bois' if i % 2 else 'boisc'; q = z+h*(i+.5)/4; box((w, .05, h/4*.93), (0, y+s*d/2, q), c, bev=.010, out=.010); box((.05, d, h/4*.93), (s*w/2, y, q), c, bev=.010, out=.010)
        for t in (-1, 1): box((.10, .10, h+.07), (s*w/2, y+t*d/2, z+h/2), 'boisf', bev=.012)
    box((math.hypot(w, h)*.90, .035, .09), (0, y-d/2-.045, z+h/2), 'boisf', rot=(0, -math.atan2(h, w), 0), bev=.010, out=.010); it = []
    for i in range(16): a = -w/2+.08+(w-.16)*(i+.5)/16; c = Vector((a, y-d/2+.10, z+h-.05)); it.append((c, c+Vector((R.uniform(-.10, .10), R.uniform(-.12, .02), R.uniform(.12, .24))), Vector((0, -1, .3)).normalized(), Vector((1, 0, 0)), .07, .05, .05, tints()))
    chaume_(it); box((.42, .09, .035), (-.62, -.90, .02), 'boisc', rot=(0, 0, .3), bev=.006, out=.009); box((.40, .09, .035), (-.58, -.93, .055), 'bois', rot=(0, 0, .05), bev=.006, out=.009)
def pansement(p, n, s=1.):
    q = Vector(n).normalized().to_track_quat('Z', 'Y').to_matrix()
    for a in (.7, -.7): box((.30*s, .085*s, .022), p, 'creme', rot=(q@Euler((0, 0, a)).to_matrix()).to_euler(), bev=.006, out=.007)
def sonner(cote=1, pen=11, mats_=None, bas=None):
    # animal ou personnage attaque : penche, pansements, etoiles qui tournent, socle casse ; jamais coupe
    b0 = .17 if bas is None else bas; base = [o for o in CUR['list'] if zminmax(o)[1] <= b0+.02]; L = [o for o in CUR['list'] if o not in base]; tourne(L, (-cote*.30, 0, b0), (R.uniform(-3, 3), cote*pen, 0), (0, 0, -.03))
    for o in base: coupe(o, (cote*.50, -.34, .05), (cote*.80, -.56, .22), 'pierref')
    for o in L:
        if R.random() < .35 and max(o.dimensions) > .15: suie([o], R.uniform(.70, .84))
    dg = bpy.context.evaluated_depsgraph_get(); T = []
    for o in L:
        if len(o.data.polygons) > 20: bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(_M(o)); T.append(BVHTree.FromBMesh(bm)); bm.free()
    H = hauteur(); n = 0
    for t in range(30):
        r = surf(R.uniform(-.34, .34), H*R.uniform(.34, .72), T)
        if r and r[1].y < -.55 and n < 2: pansement(r[0]+r[1]*.012, r[1], 1. if n == 0 else .8); n += 1
    m = max(L, key=lambda o: zminmax(o)[1]); M = _M(m); C = sum(((M@v.co) for v in m.data.vertices), Vector())/len(m.data.vertices)
    for i in range(5): a = 2*pi*i/5+.4; etoile((C.x+.36*cos(a), C.y+.20*sin(a)-.05, H+.10+.05*sin(a)), .085 if i % 2 else .065, 'i_jaune', .03, out=.009)
    debris(6, mats_ or ('pierre', 'pierref', 'boisc'), roc_=6); fumee((-cote*.62, .30, .30), .95, 5, (-cote*.05, .03))
