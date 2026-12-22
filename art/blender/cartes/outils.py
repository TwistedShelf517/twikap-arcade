# ===== cartes : outils communs (personnages, oiseaux, poissons, feuilles, eclats) =====
OR = '#ffc02a'
def kpose(n, s=1., d=(0, 0, 0), rot=(0, 0, 0)):
    # met a l'echelle et place ce qui a ete fait depuis n
    M = Matrix.Translation(Vector(d))@Euler([rad(a) for a in rot]).to_matrix().to_4x4()@Matrix.Scale(s, 4)
    for o in CUR['list'][n:]: l, r, k = (M@Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)).decompose(); o.location = l; o.rotation_euler = r.to_euler(); o.scale = k
def kfeuille(p, a, L, w, c, e=.35, t=.28, ep=.028, nerv=None):
    # feuille arquee partant de p dans la direction a (radians, vu de dessus) ; e = montee, t = retombee
    q = Vector(p); d = Vector((cos(a), sin(a), 0)); s = Vector((-sin(a), cos(a), 0)); Z = Vector((0, 0, 1)); g = e; C = []
    for i in range(9): C.append(q.copy()); q = q+(d*cos(g)+Z*sin(g))*(L/8); g -= t
    W = (.30, .70, .92, 1., .95, .80, .58, .32, .03); bm = bmesh.new(); K = [(bm.verts.new(b-s*w*k), bm.verts.new(b-Z*w*.22*k), bm.verts.new(b+s*w*k)) for b, k in zip(C, W)]
    for a_, b_ in zip(K, K[1:]):
        for j in (0, 1): bm.faces.new((a_[j], a_[j+1], b_[j+1], b_[j]))
    g_ = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[v for v in g_['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, ep)); o = fin('poly', bm, kc(c), out=.011, angle=60)
    if nerv: tube([b+Z*(ep-w*.20*k) for b, k in zip(C[:-1], W)], [.012*(1-i/9) for i in range(8)], kc(nerv), seg=6, out=0)
    return o
def kplat(P, ep, c, loc=(0, 0, 0), rot=(pi/2, 0, 0), bev=.02, out=None): return poly(P, ep, kc(c), loc, rot, bev=bev, out=out)
def klisse(P, n=5, ferme=True):
    # contour lisse passant par les points donnes (x, y)
    m = len(P); o = []
    for i in range(m if ferme else m-1):
        a, b, c, d = [Vector((*P[(i+j) % m], 0)) if ferme else Vector((*P[max(0, min(m-1, i+j))], 0)) for j in (-1, 0, 1, 2)]
        for j in range(n): t = j/n; q = .5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3); o.append((q.x, q.y))
    return o if ferme else o+[tuple(P[-1])]
def ktetep(peau='#ffcf9f', iris='#3b7fd0', joues=True, bouche='sourire', yeux=True, sourc='#5a3216', oreille='rond', nez=.036, r=.078, reg=(0, 0), cil=False, ex=.145, ez=-.005, inc=0., mz=-.155, noir=False, menton=0., zones=()):
    # tete de personnage, a l'origine
    P = [('e', (0, 0, 0), (.375, .345, .345)), ('e', (0, -.10, -.14), (.27, .24, .20+menton)), ('e', (0, -.345, -.045), (nez, nez, nez*.9))]
    if oreille == 'rond': P += [('e', (s*.37, .02, -.03), (.06, .045, .075)) for s in (-1, 1)]
    elif oreille == 'pointe': P += [('c', (s*.35, .02, -.03), (s*.60, .06, .16), .075, .012) for s in (-1, 1)]
    H = kblob(P, kmat(peau, zones, var=.01))
    if yeux: kyeux(H, ex, ez, r, iris=iris, h=1.35, reg=reg, cil=cil, noir=noir)
    if bouche == 'sourire': ksourire(H, mz, .095, .05, .014)
    elif bouche == 'rire': kbouche(H, mz+.01, .115, .115)
    elif bouche == 'malin': kligne(H, [(-.07, mz), (-.02, mz-.03), (.05, mz-.02), (.11, mz+.025)], .014, '#5a2318')
    if joues: kjoues(H, .235, -.10, .055)
    if sourc: ksourcils(H, ex, ez+.15, .11, inc, .015, sourc)
    return H
def ktronc(c, bas=None, chaus='#6b3a22', z=(), w=1., h=1., jambes=True, ecart=.11, zb=()):
    # buste + jambes + chaussures (pieds au sol, epaules a z = .60)
    if jambes:
        for s in (-1, 1): kblob([('c', (s*ecart*.9, 0, .26*h), (s*ecart, -.01, .08), .098*w, .088)], kmat(bas or c, zb)); kblob([('e', (s*(ecart+.008), -.055, .060), (.092, .142, .068))], kmat(chaus, [('p', (0, 0, .022), (0, 0, -1), kmix(chaus, '#000000', .4), .004)], .3))
    return kblob([('c', (0, 0, .26*h), (0, 0, .60*h), .215*w, .150*w)], kmat(c, z), .05)
def krobe(c, z=(), r=.36, h=.62, w=1., plis=.018, n=9, haut=.15):
    # robe evasee a plis
    return kblob([('c', (0, 0, .10), (0, 0, h), r*w, haut*w), ('b', (0, 0, -.12), (2, 2, .28), 0, dict(moins=True, k=.03))], kmat(c, z), .03, bosse=lambda p, q: plis*sin(math.atan2(p.y, p.x)*n)*max(0, min(1, (h*.7-p.z)/h*2)))
def kbras(P, c, main='#ffcf9f', r=(.082, .074, .070), zones=(), rm=.074, poing=None):
    # un bras : P = points de l'epaule a la main
    kblob([kchaine(P, list(r), 4)], kmat(c, zones) if zones else c); m = Vector(P[-1]); d = (m-Vector(P[-2])).normalized(); return kblob([('e', tuple(m+d*rm*.55), rm)]+([('c', tuple(m+d*rm*.5), tuple(m+d*rm*.5+Vector(poing)), rm*.45, rm*.32)] if poing else []), main, .02, vox=.018)
def koiseau(c, zones=(), h=1., w=1., tete=(.27, .25, .255), zt=.90, yt=-.05, pattes='#f0a030', k=.10, cou=(.23, .20), gloss=0., xp=.12, extra=(), pz=.02, bosse=None):
    # oiseau debout, de face ; renvoie l'objet corps + tete
    H = kblob([('e', (0, .03, .42*h), (.31*w, .29*w, .36*h)), ('c', (0, .0, .60*h), (0, yt*.6, zt-.06), cou[0]*w, cou[1]*w), ('e', (0, yt, zt), tete)]+list(extra), kmat(c, zones, gloss), k, bosse=bosse)
    if pattes:
        for s in (-1, 1): tube([(s*xp, -.02, .14), (s*xp, -.06, pz+.03)], .028, kc(pattes), seg=8); [tube([(s*xp, -.05, pz+.03), (s*xp+q*.075, -.17+abs(q)*.03, pz)], [.028, .020], kc(pattes), seg=8, out=.009) for q in (-1, 0, 1)]
    return H
def kaile(c, P, W, s=1, zones=(), k=.03, vox=.022, ep=.6):
    # aile a plumes, vue de face : P = epaule, W = liste (angle en degres, longueur, largeur)
    o = Vector(P); L = [('e', (0, 0, 0), (.13, .08, .12))]
    for i, (a, l, w) in enumerate(W): d = Vector((s*cos(rad(a)), 0, sin(rad(a)))); q = Vector((0, .012*i, 0)); L.append([('c', tuple(d*.03+q), tuple(d*l*.72+q), w*.72, w), ('c', tuple(d*l*.72+q), tuple(d*l+q), w, w*.45)])
    b = kblob(L, kmat(c, zones) if zones else c, k, vox, ech=(1, ep, 1)); b.location = o; return b
def kbec(p, L, r, c, rot=pi/2+.12, crochu=False, c2=None):
    p = Vector(p)
    if crochu: kblob([kchaine([p, p+Vector((0, -L*.55, .01)), p+Vector((0, -L*.95, -L*.35)), p+Vector((0, -L*.90, -L*.85))], [r, r*.92, r*.55, r*.10], 4)], kmat(c, [('p', p+Vector((0, -L*.80, -L*.35)), (0, -.3, -1), c2 or kmix(c, '#000000', .55), .03)], .5), vox=.016)
    else: cyl(r, .004, L, p+Vector((0, .02, 0)), kc(c, .5), rot=(rot, 0, 0), seg=16, bev=0, out=.010)
def knageoire(P, c, ep=.045, loc=(0, 0, 0), rot=(pi/2, 0, 0), n=5, raies=None): return poly(klisse(P, n), ep, kmat(c, raies) if raies else kc(c), loc, rot, bev=ep*.40)
def keclats(P, c='#ffffff', t=1.):
    for x, y, z, r in P: poly([(r*(1 if i % 2 == 0 else .24)*cos(pi*i/4), r*(1 if i % 2 == 0 else .24)*sin(pi*i/4)) for i in range(8)], .012, kc(c, glow=1, var=0), (x, y, z), (pi/2, 0, 0), out=.007*t).visible_shadow = False
def kbulles(P, c='#d9f3ff'):
    for x, y, z, r in P: ball(r, (x, y, z), kmat(c, [('z', (-r*.35, -r*.8, r*.40), (r*.30, r*.6, r*.26), '#ffffff', .15), ('z', (r*.3, -r*.8, -r*.4), (r*.18, r*.6, r*.14), '#ffffff', .15)], .3, .25, 0), out=.009, u=18, v=12)
def kgoutte(p, r, c='#bfe9ff'): return kblob([('c', (0, 0, 0), (0, 0, r*1.9), r, r*.10)], kmat(c, [('z', (-r*.35, -r*.8, r*.1), (r*.22, r*.6, r*.4), '#ffffff', .15)], .6), vox=max(.010, r*.16), out=.009, loc=p)
def kflamme(p, s=1., c1='#ff6a1c', c2='#ffc22e', rot=0, c3='#fff2a0', glow=.55, x=0, prof=0):
    # flamme a trois langues, pointe vers le haut ; rot = inclinaison (degres) dans le plan de l'image
    n = len(CUR['list']); L = [kchaine([(0, 0, .16), (.02, 0, .34), (-.03, 0, .56), (.05, 0, .82)], [.20, .165, .10, .012], 5), kchaine([(-.13, 0, .16), (-.19, 0, .32), (-.15, 0, .52)], [.13, .09, .01], 4), kchaine([(.13, 0, .15), (.20, 0, .28), (.18, 0, .46)], [.13, .085, .01], 4)]
    kblob(L, kmat(c1, [('deg', (0, 0, 1), .75, .20, kmix(c1, c2, .45))], 0, glow), .06); kblob([kchaine([(0, -.12, .15), (.02, -.13, .28), (-.01, -.12, .50)], [.125, .09, .01], 4)], kmat(c2, [('deg', (0, 0, 1), .40, .12, c3)], 0, .8), .04, out=0); kpose(n, s, p, (0, rot, 0))
def kfleur(p, r, c='#ff6fa5', c2='#ffd23a', n=5, rot=(pi/2, 0, 0), out=.010):
    m = Euler(rot).to_matrix(); L = Vector(p)
    for i in range(n): a = 2*pi*i/n+pi/2; ball(r*.42, L+m@Vector((cos(a)*r*.58, sin(a)*r*.58, 0)), kc(c), sq=(1.15, .80, .34), rot=(m@Euler((0, 0, a)).to_matrix()).to_euler(), out=out, u=16, v=10)
    ball(r*.27, L+m@Vector((0, 0, r*.10)), kc(c2), sq=(1, 1, .7), rot=rot, out=out*.7, u=14, v=10)
def kcoeur(p, s, c='#ff3f6a', d=.06, out=None): return poly([(s*16*sin(t)**3/17, s*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/17) for t in [-2*pi*i/28 for i in range(28)]], d, kc(c, .6), p, (pi/2, 0, 0), bev=.012, out=out)
def kgemme(p, r, c, rot=(0, 0, 0), h=1., out=.011, seg=8):
    # pierre taillee (table, couronne, culasse), facettes franches
    prof = [(0, -.95*h*r), (.52*r, -.46*h*r), (1.*r, 0), (1.*r, .06*r), (.80*r, .28*r), (.52*r, .40*r), (0, .40*r)]; bm = bmesh.new(); R_ = []
    for i, (q, z) in enumerate(prof): R_.append([bm.verts.new((0, 0, z))] if q < 1e-5 else [bm.verts.new((q*cos(2*pi*(j+(.5 if i in (1, 4) else 0))/seg), q*sin(2*pi*(j+(.5 if i in (1, 4) else 0))/seg), z)) for j in range(seg)])
    for i, (a, b) in enumerate(zip(R_, R_[1:])):
        for j in range(seg):
            k = (j+1) % seg
            if len(a) == 1: bm.faces.new((a[0], b[k], b[j]))
            elif len(b) == 1: bm.faces.new((a[j], a[k], b[0]))
            elif i in (1, 4): bm.faces.new((a[j], a[k], b[k])); bm.faces.new((a[j], b[k], b[j]))
            elif i == 3: bm.faces.new((a[j], a[k], b[j])); bm.faces.new((a[k], b[k], b[j]))
            else: bm.faces.new((a[j], a[k], b[k], b[j]))
    return fin('lathe', bm, kmat(c, [('deg', (0, 0, 1), .2*r, -.9*r, kmix(c, '#000000', .28)), ('z', (-r*.30, -r*.72, r*.22), (r*.16, r*.4, r*.09), '#ffffff', .15)], .9, .12, 0), p, rot, out=out, angle=5)
def kor(z=(), g=.9, c=OR): return kmat(c, [('deg', (0, 0, 1), -.1, .9, kmix(c, '#fff0a0', .5))]+list(z), g)
def kpiece(p, r=.12, rot=(pi/2, 0, 0), c=OR): cyl(r, r, r*.34, p, kc(c, .8), rot=rot, seg=26, bev=r*.07, out=.010); m = Euler(rot).to_matrix(); etoile(Vector(p)+m@Vector((0, 0, r*.33)), r*.58, kc('#ffe27a', .6), .012, rot, out=.004)
def ketoilem(p, r, c): return kblob([[('c', (0, 0, 0), (r*cos(pi/2+2*pi*i/5), 0, r*sin(pi/2+2*pi*i/5)), r*.42, r*.18)] for i in range(5)], kmat(c, [('z', (0, -.05, 0), (r*.3, .1, r*.3), kmix(c, '#ffffff', .4), .4)], .4), .04, max(.012, r*.09), loc=p)
def kstjacques(loc, r, c, rot=(pi/2, 0, 0), n=7):
    # petite coquille en eventail
    c = kc(c, .4); m = Euler(rot).to_matrix(); L = Vector(loc); A = [rad(18+144*i/(n*4)) for i in range(n*4+1)]; poly([(-.16*r, 0), (.16*r, 0)]+[(r*(1+.05*abs(sin(pi*i/4)))*cos(a), r*(1+.05*abs(sin(pi*i/4)))*sin(a)) for i, a in enumerate(A)], .10*r, c, loc, rot, bev=.02*r)
    for i in range(n): a = rad(18+144*(i+.5)/n); tube([L+m@Vector((.10*r*cos(a), .10*r*sin(a), .11*r)), L+m@Vector((.60*r*cos(a), .60*r*sin(a), .15*r)), L+m@Vector((.98*r*cos(a), .98*r*sin(a), .09*r))], [.03*r, .06*r, .07*r], c, seg=8, out=.007)
def koeil3(p, n, r, iris, h=1.2, reg=(0, 0), noir=False):
    # oeil pose ailleurs que de face : p, n = point et normale
    q = Vector((0, -1, 0)).rotation_difference(Vector(n).normalized()); ir = r*.72; i2 = kmix(iris, '#ffffff', .45); i0 = kmix(iris, '#000000', .55); gx, gz = reg[0]*r, reg[1]*r
    m = kmat('#ffffff', [('p', (0, 0, r*h*.62), (0, 0, 1), '#c9d3e6', .10), ('z', (gx, 0, gz), (ir, 9, ir*1.08), i0, .06), ('z', (gx, 0, gz), (ir*.86, 9, ir*.94), iris, .10), ('z', (gx, 0, gz-ir*.42), (ir*.62, 9, ir*.44), i2, .6), ('z', (gx, 0, gz), (ir*.52, 9, ir*.56), '#140c10', .08), ('z', (gx-ir*.36, 0, gz+ir*.44), (ir*.34, 9, ir*.34), '#ffffff', .10), ('z', (gx+ir*.38, 0, gz-ir*.40), (ir*.15, 9, ir*.15), '#ffffff', .15)], glow=1, var=0) if not noir else kmat('#241510', [('z', (0, 0, -r*h*.42), (r*.72, 9, r*h*.46), iris, .55), ('z', (-r*.24, 0, r*h*.34), (r*.34, 9, r*h*.32), '#ffffff', .10), ('z', (r*.30, 0, -r*h*.34), (r*.15, 9, r*.15), '#ffffff', .14)], glow=1, var=0)
    return ball(r, p, m, sq=(1, .50, h), rot=q.to_euler(), out=.013, u=28, v=18)
def kpoisson(c, zones=(), gloss=.45, L=1., w=1., k=.07, extra=()):
    # poisson rond, tete vers -y
    return kblob([kchaine([(0, -.34*L, 0), (0, -.12*L, .02), (0, .20*L, .02), (0, .50*L, .0)], [.23*w, .37*w, .32*w, .10*w], 6)]+list(extra), kmat(c, zones, gloss), k)
def kqueuep(y, c, raies=None, ep=.05, s=1.): return knageoire([(a*s, b*s) for a, b in ((0, .05), (.16, .20), (.36, .38), (.40, .20), (.30, 0), (.40, -.20), (.36, -.38), (.16, -.20), (0, -.05))], c, ep, (-ep/2, y, 0), (pi/2, 0, pi/2), raies=raies)


def kplaque(P, c, ep=.06, r=.02, courbe_=None, bombe=0, zones=(), gloss=0., vox=.022, lisse_=0, loc=(0, 0, 0), rot=(0, 0, 0), out=None, extra=(), k=.03, bosse=None, glow=0.):
    # plaque epaisse de contour quelconque (x, z), eventuellement courbee et bombee ; se prete aux decalques (kdecal, kligne)
    return kblob([('g', klisse(P, lisse_) if lisse_ else P, ep, r, courbe_, bombe)]+list(extra), kmat(c, zones, gloss, glow) if zones or glow else kc(c, gloss), k, vox, loc=loc, rot=rot, out=out, bosse=bosse)
def krect(w, h, r=.04, n=4, dents=0, dr=.03):
    # rectangle a coins arrondis (ou a bords denteles)
    P = []
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, pi/2), (-w/2+r, -h/2+r, pi), (w/2-r, -h/2+r, 3*pi/2)): P += [(cx+r*cos(a0+pi/2*i/n), cy+r*sin(a0+pi/2*i/n)) for i in range(n+1)]
    return P
def kombre(o, v=False): o.visible_shadow = v; return o
