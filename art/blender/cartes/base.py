# ===== cartes TwikapMaster : base de modelage =====
# sculpture par champs de distance (formes fondues), materiaux a zones de couleur, visages colles sur la surface. Tout regarde vers -y.
import numpy as NP, re as re_
_lire = lib.__globals__['lire']; _KL = (lib.__globals__.get('L2') or os_.path.join(lib.__globals__['A'], 'lib'))+os_.sep
KM = {'n': 0, 'c': {}}; KB = {}; VN = {}
class _Texte:
    def __init__(s, t): s.t = t
    def read(s): return s.t
def vn(v):
    # fonctions d'un village dans leur propre espace de noms (les bibliotheques qu'il ouvre sont lues au bon endroit)
    if v not in VN:
        os_.environ.setdefault('TEMP', '/tmp'); g = dict(KG); g['open'] = lambda p, *a, **k: _Texte(_lire(os_.path.basename(p))); g['lib'] = lambda n: exec(compile(_lire(n), n, 'exec'), g); exec(compile(_lire('twk_v%02d.py' % v), 'v%02d' % v, 'exec'), g); VN[v] = g
    g = VN[v]
    if 'mats_v' in g and g['mats_v'] is not KG.get('mats_v'): g['mats_v']()
    return g
def H3(c): return tuple(lin(c))
# ---------- materiaux ----------
# chaque piece a son materiau, construit avec les seules couches utiles ; les memes couches = meme code pour la carte graphique (compile une seule fois)
KT = {}
def _bat(sig):
    # sig = (deg, raies, F1 : 0/1/2, reseau, p, z, q, bruit, ombrage, brillant, var)
    if sig in KT and bpy.data.materials.get(KT[sig]): return bpy.data.materials[KT[sig]]
    nd_, nr, nf, ne, np_, nz_, nq, br, om, bri, va = sig; m = bpy.data.materials.new('TWK_c_t%d' % len(KT)); m.use_nodes = True; m.use_fake_user = True; nt = m.node_tree; N = nt.nodes; L = nt.links; N.clear(); KT[sig] = m.name
    def nd(t, nom=None, **k):
        n = N.new(t)
        if nom: n.name = nom
        for a, b in k.items(): setattr(n, a, b)
        return n
    def pose_(s, v):
        if isinstance(v, bpy.types.NodeSocket): L.new(v, s)
        elif v is not None: s.default_value = v
    def mth(op, a, b=None, nom=None, c=None):
        n = nd('ShaderNodeMath', nom, operation=op); pose_(n.inputs[0], a); pose_(n.inputs[1], b); pose_(n.inputs[2], c); return n.outputs[0]
    def vm(op, a, b=None, nom=None): n = nd('ShaderNodeVectorMath', nom, operation=op); pose_(n.inputs[0], a); pose_(n.inputs[1], b); return n.outputs['Value'] if op in ('LENGTH', 'DOT_PRODUCT') else n.outputs['Vector']
    def mr(v, nom, a=1e6, b=2e6): n = nd('ShaderNodeMapRange', nom, interpolation_type='SMOOTHSTEP'); pose_(n.inputs[0], v); n.inputs[1].default_value = a; n.inputs[2].default_value = b; n.inputs[3].default_value = 0; n.inputs[4].default_value = 1; return n.outputs[0]
    def mel(f, a, nom): n = nd('ShaderNodeMix', nom, data_type='RGBA'); pose_(n.inputs[0], f); pose_(n.inputs[6], a); return n.outputs[2]
    out = nd('ShaderNodeOutputMaterial'); em = nd('ShaderNodeEmission'); L.new(em.outputs[0], out.inputs[0]); P = nd('ShaderNodeTexCoord').outputs['Object']; B = None
    if br: bn = nd('ShaderNodeTexNoise'); bn.inputs['Scale'].default_value = 5.; bn.inputs['Detail'].default_value = 1; L.new(P, bn.inputs['Vector']); B = mth('SUBTRACT', bn.outputs[0], .5)
    def ell(nom, bruit=True):
        # distance a un ellipsoide tourne : trois axes deja divises par les rayons
        v = vm('SUBTRACT', P, (0, 0, 0), nom+'c'); c = nd('ShaderNodeCombineXYZ')
        for i in range(3): L.new(vm('DOT_PRODUCT', v, (1, 0, 0), nom+'x%d' % i), c.inputs[i])
        d = vm('LENGTH', c.outputs[0]); return mr(mth('MULTIPLY_ADD', B, 0., nom+'b', d) if B and bruit else d, nom+'m', -1e6, -2e6)
    def masque(f, nom): return mth('MULTIPLY', f, mth('MULTIPLY_ADD', ell(nom, False), 1., nom+'i', 0.))
    col = nd('ShaderNodeRGB', 'base').outputs[0]
    for i in range(nd_): col = mel(mr(vm('DOT_PRODUCT', P, (0, 0, 1), 'd%da' % i), 'd%dm' % i), col, 'd%d' % i)
    if nr: col = mel(masque(mr(mth('SINE', mth('MULTIPLY_ADD', B, 0., 'rb', vm('DOT_PRODUCT', P, (0, 0, 1), 'ra'))), 'rm'), 'rk'), col, 'r')
    for t, f, q in (('f', 'F1', nf), ('e', 'DISTANCE_TO_EDGE', ne)):
        if not q: continue
        vo = nd('ShaderNodeTexVoronoi', t+'v', feature=f); L.new(P, vo.inputs['Vector']); vo.inputs['Randomness'].default_value = .85; d = mth('MULTIPLY_ADD', B, .10, None, vo.outputs['Distance'])
        for j in range(1, q+1): col = mel(masque(mr(d, '%s%dm' % (t, j), -1e6, -2e6), '%s%dk' % (t, j)), col, '%s%d' % (t, j))
    def demi(nom, col): d = vm('DOT_PRODUCT', vm('SUBTRACT', P, (0, 0, 0), nom+'c'), (0, 0, 1), nom+'n'); return mel(mr(mth('MULTIPLY_ADD', B, 0., nom+'b', d) if B else d, nom+'m'), col, nom)
    for i in range(np_): col = demi('p%d' % i, col)
    for i in range(nz_): col = mel(ell('z%d' % i), col, 'z%d' % i)
    for i in range(nq): col = demi('q%d' % i, col)
    if va: nz = nd('ShaderNodeTexNoise', 'nv'); nz.inputs['Detail'].default_value = 1; L.new(P, nz.inputs['Vector']); hs = nd('ShaderNodeHueSaturation'); L.new(mth('MULTIPLY_ADD', mth('SUBTRACT', nz.outputs[0], .5), .12, 'var', 1.), hs.inputs['Value']); L.new(col, hs.inputs['Color']); col = hs.outputs[0]
    if not om: L.new(col, em.inputs[0]); return m
    # meme ombrage que toon()
    df = nd('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value = (1, 1, 1, 1); sr = nd('ShaderNodeShaderToRGB'); L.new(df.outputs[0], sr.inputs[0]); bw = nd('ShaderNodeRGBToBW'); L.new(sr.outputs[0], bw.inputs[0]); ao = nd('ShaderNodeAmbientOcclusion', samples=12); ao.inputs['Distance'].default_value = .3
    val = mth('MULTIPLY', mth('MULTIPLY', bw.outputs[0], .72), mth('ADD', mth('MULTIPLY', ao.outputs['AO'], .6), .4)); sh = nd('ShaderNodeValToRGB'); e = sh.color_ramp.elements
    e[0].position, e[0].color = .05, (.17, .10, .20, 1); e[1].position, e[1].color = 1., (1.12, 1.10, 1.02, 1)
    for p, c in ((.20, (.38, .27, .44, 1)), (.33, (.50, .38, .55, 1)), (.45, (.93, .91, .92, 1)), (.62, (1, 1, 1, 1))): x = e.new(p); x.color = c
    L.new(val, sh.inputs[0]); mm = nd('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY', clamp_result=False); mm.inputs[0].default_value = 1; L.new(col, mm.inputs[6]); L.new(sh.outputs[0], mm.inputs[7])
    hf = nd('ShaderNodeMapRange')
    for i, x in enumerate((.66, 1., 0, .26)): hf.inputs[i+1].default_value = x
    L.new(val, hf.inputs[0]); hm = nd('ShaderNodeMix', data_type='RGBA'); L.new(hf.outputs[0], hm.inputs[0]); L.new(mm.outputs[2], hm.inputs[6]); hm.inputs[7].default_value = l4('#fff3c4'); f = hm.outputs[2]
    if bri:
        gl = nd('ShaderNodeBsdfAnisotropic') if hasattr(bpy.types, 'ShaderNodeBsdfAnisotropic') else nd('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .28; s2 = nd('ShaderNodeShaderToRGB'); L.new(gl.outputs[0], s2.inputs[0]); b2 = nd('ShaderNodeRGBToBW'); L.new(s2.outputs[0], b2.inputs[0]); r2 = nd('ShaderNodeMapRange', 'gloss')
        for i, x in enumerate((.75, 1.6, 0, 0)): r2.inputs[i+1].default_value = x
        L.new(b2.outputs[0], r2.inputs[0]); g2 = nd('ShaderNodeMix', data_type='RGBA'); L.new(r2.outputs[0], g2.inputs[0]); L.new(f, g2.inputs[6]); g2.inputs[7].default_value = (1, 1, 1, 1); f = g2.outputs[2]
    g3 = nd('ShaderNodeMix', 'glow', data_type='RGBA'); g3.inputs[0].default_value = 0; L.new(f, g3.inputs[6]); L.new(col, g3.inputs[7]); L.new(g3.outputs[2], em.inputs[0]); return m
def kmat(base, zones=(), gloss=0., glow=0., var=.03, scale=5., nom=None):
    # couches, toujours dans cet ordre : ('deg', axe, a, b, couleur) ; ('raies', couleur, axe, freq, seuil, bruit, masque) ; ('taches', couleur, echelle, seuil, masque) ou ('ocelles', coeur, bord, echelle, r1, r2, masque) ;
    # ('reseau', couleur, echelle, largeur, masque) ; ('p', point, normale, couleur, doux, bruit) ; ('z', centre, rayons, couleur, doux, rot, bruit, force) ; ('q', …comme p) ; masque : (c, r[, doux]) ou ('non', c, r[, doux])
    KM['n'] += 1; nom = nom or 'c_m%d' % KM['n']; old = bpy.data.materials.get('TWK_'+nom)
    if old: bpy.data.materials.remove(old)
    T = [z[0] for z in zones]; c_ = T.count; br = any(t in ('raies', 'taches', 'ocelles', 'reseau') for t in T) or any((len(z) > 6 and z[0] == 'z' and z[6]) or (len(z) > 5 and z[0] in 'pq' and z[5]) for z in zones)
    m = _bat((c_('deg'), min(1, c_('raies')), 2 if c_('ocelles') else min(1, c_('taches')), min(1, c_('reseau')), c_('p'), c_('z'), c_('q'), int(br), int(glow < 1), int(gloss > 0), int(var > 0))).copy(); m.use_fake_user = False; m.name = 'TWK_'+nom; N = m.node_tree.nodes; N['base'].outputs[0].default_value = l4(base)
    if var > 0: N['var'].inputs[1].default_value = var*4; N['nv'].inputs['Scale'].default_value = scale
    if glow < 1: N['glow'].inputs[0].default_value = glow
    if gloss > 0 and glow < 1: N['gloss'].inputs[4].default_value = gloss
    def coul(n, c): N[n].inputs[7].default_value = l4(c)
    def plage(n, a, b, f=1.): N[n].inputs[1].default_value = a; N[n].inputs[2].default_value = b; N[n].inputs[4].default_value = f
    def elli(n, c, r, rot=None):
        N[n+'c'].inputs[1].default_value = tuple(c); r = (r, r, r) if isinstance(r, (int, float)) else r; M = Euler(rot).to_matrix() if rot else Matrix.Identity(3)
        for i in range(3): N[n+'x%d' % i].inputs[1].default_value = tuple(M.col[i]/r[i])
    I = dict(d=0, p=0, z=0, q=0)
    def masq(n, k):
        i = bool(k) and k[0] == 'non'; k = k[1:] if i else k
        if not k: k = ((0, 0, 0), 1e4)
        elli(n, k[0], k[1]); w = k[2] if len(k) > 2 else .06; plage(n+'m', 1+w, 1-w); N[n+'i'].inputs[1].default_value = -1. if i else 1.; N[n+'i'].inputs[2].default_value = 1. if i else 0.
    for z in zones:
        t = z[0]; g = lambda i, d=None: z[i] if len(z) > i and z[i] is not None else d
        if t == 'z':
            n = 'z%d' % I['z']; I['z'] += 1; elli(n, z[1], z[2], g(5)); w = g(4, .06); plage(n+'m', 1+w, 1-w, g(7, 1.)); coul(n, z[3])
            if br: N[n+'b'].inputs[1].default_value = g(6, 0.)
        elif t in 'pq':
            n = '%s%d' % (t, I[t]); I[t] += 1; N[n+'c'].inputs[1].default_value = tuple(z[1]); N[n+'n'].inputs[1].default_value = tuple(Vector(z[2]).normalized()); w = g(4, .02); plage(n+'m', -w, w); coul(n, z[3])
            if br: N[n+'b'].inputs[1].default_value = g(5, 0.)
        elif t == 'deg': n = 'd%d' % I['d']; I['d'] += 1; N[n+'a'].inputs[1].default_value = tuple(Vector(z[1]).normalized()); plage(n+'m', z[2], z[3]); coul(n, z[4])
        elif t == 'raies': N['ra'].inputs[1].default_value = tuple(Vector(z[2]).normalized()*z[3]); N['rb'].inputs[1].default_value = g(5, 0.); plage('rm', z[4]-.10, z[4]+.10); masq('rk', g(6)); coul('r', z[1])
        elif t == 'taches': N['fv'].inputs['Scale'].default_value = z[2]; plage('f1m', z[3]+.03, z[3]-.03); masq('f1k', g(4)); coul('f1', z[1])
        elif t == 'ocelles': N['fv'].inputs['Scale'].default_value = z[3]; plage('f1m', z[5]+.03, z[5]-.03); plage('f2m', z[4]+.03, z[4]-.03); masq('f1k', g(6)); masq('f2k', g(6)); coul('f1', z[2]); coul('f2', z[1])
        elif t == 'reseau': N['ev'].inputs['Scale'].default_value = z[2]; plage('e1m', z[3]+.015, z[3]-.015); masq('e1k', g(4)); coul('e1', z[1])
    return nom
def kc(c, gloss=0., glow=0., var=.03):
    # couleur unie, une seule fois par image ; un nom de materiau deja connu passe tel quel
    if not c.startswith('#'): return c
    k = (c, gloss, glow, var)
    if k not in KM['c']: KM['c'][k] = kmat(c, (), gloss, glow, var)
    return KM['c'][k]
# ---------- sculpture ----------
def _sdf(p, X):
    # X = points (…,3) ; types : ('e', centre, rayons, rot) ('c', a, b, ra, rb) ('b', centre, taille, arrondi, rot) ('t', centre, R, r, rot) ; p[-1] peut etre un dict(k=fondu, moins=True)
    t = p[0]; f = NP.float32
    def loc_(c, rot):
        q = X-NP.array(c, f)
        if rot: M = NP.array(Euler(rot).to_matrix(), f); q = q@M
        return q
    if t == 'e':
        r = p[2]; r = (r, r, r) if isinstance(r, (int, float)) else r; r = NP.array(r, f); q = loc_(p[1], p[3] if len(p) > 3 and not isinstance(p[3], dict) else None); k0 = NP.sqrt(((q/r)**2).sum(-1)); k1 = NP.sqrt(((q/(r*r))**2).sum(-1))+1e-9; return k0*(k0-1)/k1
    if t == 'c':
        a, b = NP.array(p[1], f), NP.array(p[2], f); r1, r2 = p[3], p[4]; ba = b-a; l2 = float((ba**2).sum()); rr = r1-r2; a2 = l2-rr*rr
        if a2 <= 1e-9 or l2 < 1e-9: c, r = (a, r1) if r1 > r2 else (b, r2); return NP.sqrt(((X-c)**2).sum(-1))-r
        il2 = 1/l2; pa = X-a; y = (pa*ba).sum(-1); z = y-l2; x2 = ((pa*l2-y[..., None]*ba)**2).sum(-1); y2 = y*y*l2; z2 = z*z*l2; k = NP.sign(rr)*rr*rr*x2
        return NP.where(NP.sign(z)*a2*z2 > k, NP.sqrt(x2+z2)*il2-r2, NP.where(NP.sign(y)*a2*y2 < k, NP.sqrt(x2+y2)*il2-r1, (NP.sqrt(x2*a2*il2)+y*rr)*il2-r1))
    if t == 'b':
        q = NP.abs(loc_(p[1], p[4] if len(p) > 4 and not isinstance(p[4], dict) else None))-(NP.array(p[2], f)/2-p[3]); return NP.sqrt((NP.maximum(q, 0)**2).sum(-1))+NP.minimum(q.max(-1), 0)-p[3]
    if t == 'g':
        # ('g', contour [(x, z)…], epaisseur, arrondi, courbure(x, z) -> decalage y, bombe) : plaque dans le plan x-z
        x, z = X[..., 0], X[..., 2]; V = NP.array(p[1], f); d2 = NP.full(x.shape, 1e9, f); sg = NP.ones(x.shape, f); m = len(V)
        for i in range(m):
            a, b = V[i], V[i-1]; ex, ez = b[0]-a[0], b[1]-a[1]; wx, wz = x-a[0], z-a[1]; h = NP.clip((wx*ex+wz*ez)/(ex*ex+ez*ez+1e-12), 0, 1); d2 = NP.minimum(d2, (wx-ex*h)**2+(wz-ez*h)**2); c1, c2, c3 = z >= a[1], z < b[1], ex*wz > ez*wx; sg = NP.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -sg, sg)
        d2 = NP.sqrt(d2)*sg; r = p[3]; y = X[..., 1]-(p[4](x, z) if p[4] else 0); e = p[2]/2; w = p[5] if len(p) > 5 and not isinstance(p[5], dict) else 0
        if w: e = e*NP.sqrt(NP.clip(-d2/w, .02, 1))
        u, v = d2+r, NP.abs(y)-e+r; return NP.sqrt(NP.maximum(u, 0)**2+NP.maximum(v, 0)**2)+NP.minimum(NP.maximum(u, v), 0)-r
    if t == 't': q = loc_(p[1], p[4] if len(p) > 4 and not isinstance(p[4], dict) else None); return NP.sqrt((NP.sqrt(q[..., 0]**2+q[..., 1]**2)-p[2])**2+q[..., 2]**2)-p[3]
def _boite(p):
    if p[0] == 'c': a, b = NP.array(p[1]), NP.array(p[2]); r = max(p[3], p[4]); return NP.minimum(a, b)-r, NP.maximum(a, b)+r
    if p[0] == 'g': V = NP.array(p[1]); y = [float(p[4](NP.float32(a), NP.float32(b))) if p[4] else 0. for a, b in p[1]]+[0.]; return NP.array([V[:, 0].min(), min(y)-p[2], V[:, 1].min()]), NP.array([V[:, 0].max(), max(y)+p[2], V[:, 1].max()])
    if p[0] == 'e': r = max(p[2]) if not isinstance(p[2], (int, float)) else p[2]
    elif p[0] == 'b': r = math.sqrt(sum(x*x for x in p[2]))/2
    else: r = p[2]+p[3]
    c = NP.array(p[1]); return c-r, c+r
def _filet(F, o, h):
    # surface lisse (surface nets) d'un champ F < 0 a l'interieur
    S = F < 0; f = NP.float32; n = [s-1 for s in F.shape]; cs = NP.zeros((*n, 3), f); cn = NP.zeros(n, f); C = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]; sl = lambda c: tuple(slice(c[i], c[i]+n[i]) for i in range(3))
    for a in C:
        for ax in range(3):
            if a[ax]: continue
            b = list(a); b[ax] = 1; fa, fb = F[sl(a)], F[sl(b)]; m = S[sl(a)] != S[sl(b)]; t = NP.where(m, fa/NP.where(m, fa-fb, 1), 0)
            for i in range(3): cs[..., i] += m*(a[i] if i != ax else t)
            cn += m
    act = cn > 0; ix = NP.full(n, -1, NP.int64); ix[act] = NP.arange(int(act.sum())); g = NP.stack(NP.nonzero(act), -1); V = (cs[act]/cn[act][:, None]+g)*h+NP.array(o, f); Q = []
    for ax in range(3):
        u, v = (ax+1) % 3, (ax+2) % 3; lo = [slice(0, None)]*3; hi = [slice(0, None)]*3; lo[ax] = slice(0, -1); hi[ax] = slice(1, None); a, b = S[tuple(lo)], S[tuple(hi)]; e = a != b; I = NP.stack(NP.nonzero(e), -1); I = I[(I[:, u] > 0) & (I[:, v] > 0) & (I[:, u] < F.shape[u]-1) & (I[:, v] < F.shape[v]-1)]
        if not len(I): continue
        s = a[tuple(I.T)]; q = []
        for du, dv in ((1, 1), (0, 1), (0, 0), (1, 0)): J = I.copy(); J[:, u] -= du; J[:, v] -= dv; q.append(ix[tuple(J.T)])
        q = NP.stack(q, -1); q[~s] = q[~s][:, ::-1]; Q.append(q)
    return V, NP.concatenate(Q)
def kchaine(P, r, n=4, **o):
    # membre courbe : suite de cones arrondis le long d'une courbe ; r = rayon ou liste (un par point de P)
    P = [Vector(p) for p in P]; r = [r]*len(P) if isinstance(r, (int, float)) else list(r); C = courbe(P, n) if len(P) > 2 else P; m = len(C)-1; rr = lambda t: (lambda x, i: r[i]+(r[min(i+1, len(r)-1)]-r[i])*(x-i))(t*(len(r)-1), min(int(t*(len(r)-1)), len(r)-1)); return [('c', tuple(C[i]), tuple(C[i+1]), rr(i/m), rr((i+1)/m), o) for i in range(m)]
def kblob(parts, mat, k=.06, vox=.027, out=None, bosse=None, lisse=1, nom='ball', loc=(0, 0, 0), rot=(0, 0, 0), ech=None):
    # parts : liste (les sous-listes sont aplaties) ; k = fondu entre les formes ; bosse = fonction(point, normale) -> deplacement
    L = [p if isinstance(p, list) else [p] for p in parts if p]; B = [_boite(q) for p in L for q in p if not (isinstance(q[-1], dict) and q[-1].get('moins'))]; a = NP.min([b[0] for b in B], 0)-vox*2.5; b = NP.max([b[1] for b in B], 0)+vox*2.5; n = NP.ceil((b-a)/vox).astype(int)+1
    ax = [(a[i]+NP.arange(n[i])*vox).astype(NP.float32) for i in range(3)]; X = NP.stack(NP.meshgrid(*ax, indexing='ij'), -1); F = None
    for p in L:
        o = p[0][-1] if isinstance(p[0][-1], dict) else {}; kk = o.get('k', k); d = _sdf(p[0], X).astype(NP.float32)
        for q in p[1:]: d = NP.minimum(d, _sdf(q, X).astype(NP.float32))
        if o.get('moins'): d = -d; h = NP.maximum(kk-NP.abs(F-d), 0)/max(kk, 1e-6); F = NP.maximum(F, d)+h*h*kk*.25
        elif F is None: F = d
        else: h = NP.maximum(kk-NP.abs(F-d), 0)/max(kk, 1e-6); F = NP.minimum(F, d)-h*h*kk*.25
    V, Q = _filet(F, a, vox); me = bpy.data.meshes.new('t'); me.from_pydata(V.tolist(), [], Q.tolist()); bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me)
    for _ in range(lisse): bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    if bosse:
        bm.normal_update(); D = [bosse(v.co.copy(), v.normal.copy()) for v in bm.verts]
        for v, d in zip(bm.verts, D): v.co += d if isinstance(d, Vector) else v.normal*d
    if ech:
        for v in bm.verts: v.co = Vector((v.co.x*ech[0], v.co.y*ech[1], v.co.z*ech[2]))
    bm.verts.ensure_lookup_table(); T = BVHTree.FromBMesh(bm); ob = fin(nom, bm, kc(mat), loc, rot, out=out, angle=180); KB[ob.name] = T; return ob
# ---------- visage ----------
def kray(H, x, z, y=-6., d=(0, 1, 0)):
    # point de la surface vu de face en (x, z) : position et normale (repere de l'objet)
    T = KB[H.name] if not isinstance(H, BVHTree) else H; h = T.ray_cast(Vector((x, y, z)), Vector(d))
    if h[0] is None: h = T.find_nearest(Vector((x, -.3, z)))
    n = h[1]; return h[0], n if n.y < 0 or d != (0, 1, 0) else -n
def kvers(H, o, d):
    # point touche depuis o dans la direction d
    T = H if isinstance(H, BVHTree) else KB[H.name]; h = T.ray_cast(Vector(o), Vector(d).normalized()); return (h[0], h[1]) if h[0] is not None else T.find_nearest(Vector(o))[:2]
def karbre(*obs):
    # arbre de collision d'objets quelconques (pour y coller un visage)
    bm = bmesh.new()
    for o in obs: b2 = bmesh.new(); b2.from_mesh(o.data); b2.transform(_M(o)); m = bpy.data.meshes.new('t'); b2.to_mesh(m); b2.free(); bm.from_mesh(m); bpy.data.meshes.remove(m)
    T = BVHTree.FromBMesh(bm); bm.free(); return T
def kdecal(H, P, mat, e=.006, c=None, an=5, out=0):
    # dessin plat (contour etoile autour de c, en x, z) moule sur la surface
    c = c or (sum(p[0] for p in P)/len(P), sum(p[1] for p in P)/len(P)); bm = bmesh.new()
    def v(x, z): p, n = kray(H, x, z); return bm.verts.new(p+n*e+Vector((0, -e*.6, 0)))
    o = v(*c); R0 = [[v(c[0]+(x-c[0])*k/an, c[1]+(z-c[1])*k/an) for x, z in P] for k in range(1, an+1)]; n = len(P)
    for i in range(n): bm.faces.new((o, R0[0][i], R0[0][(i+1) % n])); [bm.faces.new((a[i], b[i], b[(i+1) % n], a[(i+1) % n])) for a, b in zip(R0, R0[1:])]
    ob = fin('zig', bm, kc(mat), out=out, angle=180)
    if sum(p.normal.y for p in ob.data.polygons) > 0: ob.data.flip_normals()
    return ob
def kligne(H, P, r, mat, e=0., out=0, seg=8):
    # trait en relief qui suit la surface ; P = points (x, z) ; r = rayon ou liste
    Q = [(lambda pn: pn[0]+pn[1]*e)(kray(H, x, z)) for x, z in P]; return tube(Q, r, kc(mat), seg=seg, out=out)
def karc(x0, x1, z, creux, n=10): return [(x0+(x1-x0)*i/n, z-creux*(1-(2*i/n-1)**2)) for i in range(n+1)]
def _tourne_vers(n, f=.55):
    n = (Vector(n)*f+Vector((0, -1, 0))*(1-f)).normalized(); return Vector((0, -1, 0)).rotation_difference(n).to_euler()
def koeil(H, x, z, r, s=1, iris='#7a4a1e', h=1.22, reg=(0, 0), blanc='#ffffff', paup=0., peau='#888888', noir=False, f=.45, pup=.52, cil=False, dep=.0, fente=False, w=1., ti=.72):
    # un oeil brillant : blanc, iris, pupille, reflets ; paup = part fermee par la paupiere ; noir = oeil sombre « peluche »
    p, n = kray(H, x, z); gx, gz = reg[0]*r, reg[1]*r; Z = []
    if noir:
        base = '#241510'; Z += [('z', (gx, 0, -r*h*.42), (r*.72, 9, r*h*.46), iris, .55), ('z', (-r*.24, 0, r*h*.34), (r*.34, 9, r*h*.32), '#ffffff', .10), ('z', (r*.30, 0, -r*h*.34), (r*.15, 9, r*.15), '#ffffff', .14)]
    else:
        i2 = kmix(iris, '#ffffff', .45); i0 = kmix(iris, '#000000', .55); base = blanc; ir = r*ti
        Z += [('p', (0, 0, r*h*.62), (0, 0, 1), '#c9d3e6', .10), ('z', (gx, 0, gz), (ir, 9, ir*1.08), i0, .06), ('z', (gx, 0, gz), (ir*.86, 9, ir*.94), iris, .10), ('z', (gx, 0, gz-ir*.42), (ir*.62, 9, ir*.44), i2, .6), ('z', (gx, 0, gz), ((ir*.20 if fente else ir*pup), 9, ir*(.80 if fente else pup*1.08)), '#140c10', .08), ('z', (gx-ir*.36, 0, gz+ir*.44), (ir*.34, 9, ir*.34), '#ffffff', .10), ('z', (gx+ir*.38, 0, gz-ir*.40), (ir*.15, 9, ir*.15), '#ffffff', .15)]
    if paup: zp = r*h*(1-2*paup); Z += [('p', (0, 0, zp-r*.05), (s*-.10, 0, 1), '#2a1712', .02), ('p', (0, 0, zp+r*.07), (s*-.10, 0, 1), peau, .02)]
    m = kmat(base, Z, glow=1, var=0); o = ball(r, p+Vector((0, dep*r, 0)), m, sq=(w, .50, h), rot=_tourne_vers(n, f), out=.013, u=28, v=18)
    if cil:
        q = _tourne_vers(n, f).to_matrix()
        for i in range(3): a = rad(35+i*24); d = Vector((s*cos(a)*w, 0, sin(a)*h)); b = p+q@Vector((d.x*r, -r*.10, d.z*r)); tube([b, b+q@Vector((s*r*(.34-.04*i), -r*.06, r*(.16+.10*i)))], [r*.085, .002], 'i_noir', seg=6, out=0)
    return o
def kyeux(H, x, z, r, **k):
    reg = k.pop('reg', (0, 0)); i2 = k.pop('iris2', None); a = koeil(H, -x, z, r, -1, reg=reg, **k)
    if i2: k['iris'] = i2
    return a, koeil(H, x, z, r, 1, reg=reg, **k)
def kmix(a, b, t): a, b = srgb(a), srgb(b); return '#%02x%02x%02x' % tuple(int(round(255*max(0, min(1, x+(y-x)*t)))) for x, y in zip(a, b))
def ksourcils(H, x, z, w, inc=0., r=.02, mat='#3a2216', arc=.25):
    # inc > 0 : fache (vers le nez en bas) ; < 0 : inquiet
    for s in (-1, 1): kligne(H, [(s*(x+w*(t-.5)), z+inc*w*(t-.5)*1.+arc*w*(1-(2*t-1)**2)*.5) for t in [i/6 for i in range(7)]], [r*(.55+.45*sin(pi*(.15+.7*i/6))) for i in range(7)], mat, e=r*.4)
def kjoues(H, x, z, r, c='#ff7f9e', h=.62):
    for s in (-1, 1): kdecal(H, [(s*x+r*cos(a), z+r*h*sin(a)) for a in [2*pi*i/16 for i in range(16)]], c, e=.005, an=2)
def ksourire(H, z, w, creux=None, r=.016, mat='#5a2318', x=0., coins=True):
    c = w*.45 if creux is None else creux; kligne(H, karc(x-w, x+w, z, c), r, mat)
    if coins:
        for s in (-1, 1): p, n = kray(H, x+s*w, z); ball(r*1.35, p, kc(mat), out=0, u=8, v=6)
def kbouche(H, z, w, h, x=0., langue=True, dents=True, c='#7a1626', crocs=0, bas=False, tl='#ff6f86'):
    # bouche ouverte en demi-lune, moulee sur la surface
    A = lambda k, dz=0: [(x+w*k*cos(a), z+dz+(h*k*sin(a)*(.16 if sin(a) > 0 else 1))) for a in [2*pi*i/28 for i in range(28)]]
    kdecal(H, A(1.10, .0), '#4a1512', .004, (x, z-h*.35)); kdecal(H, A(.96), c, .008, (x, z-h*.35))
    if langue: kdecal(H, [(x+w*.56*cos(a), z-h*.70+h*.24*sin(a)) for a in [2*pi*i/16 for i in range(16)]], tl, .012, an=3)
    if dents: kdecal(H, [(x-w*.74, z+h*.05), (x-w*.35, z+h*.11), (x, z+h*.13), (x+w*.35, z+h*.11), (x+w*.74, z+h*.05), (x+w*.66, z-h*.18), (x+w*.3, z-h*.20), (x, z-h*.21), (x-w*.3, z-h*.20), (x-w*.66, z-h*.18)], '#ffffff', .012, an=3)
    for i in range(crocs):
        for s in ((-1, 1) if crocs > 1 or True else (1,)):
            q = x+s*w*(.62-.30*i); kdecal(H, [(q-w*.13, z+h*.06), (q, z+h*.10), (q+w*.13, z+h*.06), (q, z-h*.42)], '#ffffff', .014, an=2)
def knez(H, z, r, c='#3a2020', sq=(1.35, .8, .9), x=0., y=0.): p, n = kray(H, x, z); return ball(r, p+Vector((0, y, 0)), kc(c, .8), sq=sq, out=.010, u=18, v=12)
def kchat(H, z, w, r=.015, c='#5a2318', h=.10, mil=.05):
    # museau : petit trait sous le nez puis deux arcs (« ω »)
    kligne(H, [(0, z+mil), (0, z)], r, c)
    for s in (-1, 1): kligne(H, [(s*w*i/8, z-h*w*2.2*sin(pi*(i/8)*.92)) for i in range(9)], r, c)
def kmoust(H, x, z, L=.2, c='#ffffff', n=3):
    for s in (-1, 1):
        for i in range(n): p, q = kray(H, s*x, z-.045*i+.045); tube([p, p+Vector((s*L*.6, -.05, .02*(1-i))), p+Vector((s*L, .0, .035*(1-i)-.01))], [.008, .006, .002], kc(c), seg=5, out=0)
# ---------- morceaux ----------
def kgroupe(n0, piv=(0, 0, 0), rot=(0, 0, 0), d=(0, 0, 0)): L = CUR['list'][n0:]; tourne(L, piv, rot, d); return L
def koreille(t, p, r, rot, c, c2='#ff9db5', s=1, k2=.60, ep=.40, zones=(), out=None):
    # oreille posee en p, cote s ; types rond, pointe, longue
    if t == 'rond': o = kblob([('e', (0, 0, 0), (r, r*ep, r*.98)), ('e', (0, -r*.42, -r*.02), (r*k2*.92, r*.24, r*k2*.92), dict(moins=True, k=.05))], kmat(c, list(zones)+[('z', (0, -r*.2, 0), (r*k2, r*.30, r*k2), c2, .12)]), vox=max(.014, r*.10), out=out)
    elif t == 'pointe': o = kblob([('c', (0, 0, 0), (s*r*.10, 0, r*1.15), r*.62, r*.10), ('e', (0, -r*.60, r*.28), (r*.34, r*.34, r*.62), dict(moins=True, k=.05))], kmat(c, list(zones)+[('z', (0, -r*.42, r*.26), (r*.40, r*.34, r*.66), c2, .12)]), vox=max(.014, r*.09), out=out)
    else: o = kblob([('e', (0, 0, r*.8), (r*.40, r*.24, r)), ('e', (0, -r*.30, r*.84), (r*.22, r*.20, r*.72), dict(moins=True, k=.04))], kmat(c, list(zones)+[('z', (0, -r*.22, r*.82), (r*.24, r*.17, r*.74), c2, .12)]), vox=max(.014, r*.07), out=out)
    o.location = p; o.rotation_euler = rot; return o
def koreilles(t, x, y, z, r, rot, c, c2='#ff9db5', **k):
    for s in (-1, 1): koreille(t, (s*x, y, z), r, (rot[0], s*rot[1], s*rot[2]), c, c2, s, **k)
def kecl(P, c='n_blanc', t=1.):
    # eclats en etoile a 4 branches, face a la camera ; P = (x, y, z, r)
    for x, y, z, r in P: poly([(r*(1 if i % 2 == 0 else .22)*cos(pi*i/4), r*(1 if i % 2 == 0 else .22)*sin(pi*i/4)) for i in range(8)], .012, kc(c), (x, y, z), (pi/2, 0, 0), out=.007*t)
def kmec(pts, cols, r=.10, y=0): pass
def ksphere_pts(n, k=2.39996): return [Vector((math.sqrt(1-w*w)*cos(i*k), math.sqrt(1-w*w)*sin(i*k), w)) for i, w in [(i, 1-2*(i+.5)/n) for i in range(n)]]
def carte(nom):
    KM['n'] = 0; KM['c'] = {}; sc = bpy.data.scenes['TWIKAP village 1']
    if bpy.context.window: bpy.context.window.scene = sc
    CUR.setdefault('fond', []); R.seed(nom); KG['k_'+nom]()
KG = globals()
