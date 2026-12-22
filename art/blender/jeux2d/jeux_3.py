# v2 — Astro, vu de dessus (nez des vaisseaux du joueur vers le haut de l'image, ennemis vers le bas)
lib('jeux_0.py')
_m0 = mats_v
def mats_v():
    _m0(); GG = dict(gloss=.75); G = dict(gloss=.45)
    for n, c, k in (('ble', '#3f63f2', GG), ('blef', '#2540b5', G), ('ora', '#ff8a14', GG), ('oraf', '#c95a06', G), ('ros', '#ff3f8f', GG), ('rosf', '#c01f68', G), ('rosc', '#ffb3d4', G), ('rgv', '#ff3b45', GG), ('jau', '#ffc31f', GG), ('jauf', '#d98a06', G), ('vio', '#8b3fe8', GG), ('viof', '#5b1fae', G), ('vioc', '#c79aff', G), ('gri', '#a3adc2', GG), ('grif', '#6d778f', G), ('gris2', '#4a5268', G), ('ver', '#35d07f', GG),
                    ('ro1', '#aaa2c4', dict(vcol=True)), ('ro2', '#c9a184', dict(vcol=True)), ('ro3', '#9ab0cc', dict(vcol=True)), ('vc', '#ffffff', dict(vcol=True, var=0)), ('fum', '#6d5b80', {}), ('fumc', '#a594b5', {}), ('cr0', '#ff2f86', GG), ('cr0f', '#a80f52', G), ('cr1', '#ff4b4b', GG), ('cr1f', '#a31a24', G), ('cr2', '#ff9a14', GG), ('cr2f', '#b85a00', G), ('cr3', '#22b8f0', GG), ('cr3f', '#0c6fa8', G), ('cr4', '#ffd021', GG), ('cr4f', '#b98400', G), ('cr5', '#33cf7c', GG), ('cr5f', '#12804a', G),
                    ('mer', '#2f8fe0', G), ('terv', '#58c26a', {}), ('glcp', '#d9ecff', {}), ('lavn', '#5a2230', {})): toon('j_'+n, c, **{**dict(var=.012, rvar=0), **k})
    toon('j_gaz', '#ffffff', var=.02, rvar=0, grad=[(.0, '#8a3f9e'), (.12, '#b25fa8'), (.22, '#e88a7a'), (.32, '#ffb27a'), (.42, '#ffd9a0'), (.50, '#ff9f6a'), (.60, '#ffd39a'), (.70, '#f08a6a'), (.80, '#ffc08a'), (.90, '#c06aa0'), (1., '#8a3f9e')])
    for n, c, k in (('lrg', '#ff4a5a', .85), ('lvi', '#d59bff', .85), ('lor', '#ffa033', .9), ('lve', '#8dffb0', .85)): toon('j_'+n, c, var=0, rvar=0, glow=k)
Y_ = (-pi/2, 0, 0)  # axe d'une forme tournée : vers le haut de l'image
Yb = (pi/2, 0, 0)   # vers le bas
def plan(P, e, mat, z=0., bev=.03, out=None, x=0., y=0.): return poly(P, e, mat, (x, y, z), bev=bev, out=out)
def deux(f):
    for q in (-1, 1): f(q)
def aile(P, e, mat, z=0., bev=.03, out=None):
    for q in (-1, 1): L = [(q*x, y) for x, y in P]; plan(L if q > 0 else L[::-1], e, mat, z, bev, out)
def verriere(x, y, z, a, b, c='j_cyan'): ball(1., (x, y, z), 'j_nuit', sq=(a*1.18, b*1.12, a*.80), out=0, u=22, v=14); ball(1., (x, y, z+.03), c, sq=(a, b, a*.92), out=.012, u=22, v=14); ball(1., (x-a*.32, y+b*.36, z+.03+a*.78), 'j_blanc', sq=(a*.22, b*.26, a*.10), rot=(0, -.3, 0), out=0, u=12, v=8)
def tuyere(x, y, r, z=0., haut_=False):
    s = 1 if haut_ else -1; cyl(r*.82, r, .16, (x, y, z), 'j_gris2', rot=Y_ if haut_ else Yb, seg=20, bev=.015); cyl(r*.72, r*.72, .02, (x, y+s*.155, z), 'j_lor', rot=Y_ if haut_ else Yb, seg=18, bev=0, out=0)
def canon(x, y, L, r, z=0., c='j_grif', bas=False):
    R_ = Yb if bas else Y_; s = -1 if bas else 1; cyl(r, r, L, (x, y, z), c, rot=R_, seg=14, bev=.01); cyl(r*1.35, r*1.35, L*.16, (x, y+s*L*.84, z), 'j_gris2', rot=R_, seg=14, bev=.01)
def vaisseau(n):
    if n == 0:   # Éclair : fin et rapide
        aile([(.10, .20), (.36, -.04), (.86, -.72), (.92, -.98), (.60, -.78), (.12, -.60)], .09, 'j_cyan', -.06); aile([(.30, -.02), (.50, -.20), (.90, -.80), (.92, -.98), (.78, -.84), (.42, -.34)], .03, 'j_blanc', .035, bev=.008, out=0)
        aile([(.10, .74), (.42, .46), (.40, .34), (.10, .46)], .06, 'j_blanc', -.02, bev=.02); tuyere(0, -.86, .175)
        lathe([(0, -.92), (.15, -.90), (.225, -.50), (.235, 0), (.185, .50), (.09, .92), (0, 1.16)], 'j_cyan', rot=Y_, seg=28); lathe([(.115, .82), (.070, .98), (0, 1.175)], 'j_jaune', rot=Y_, seg=24); aile([(.0, 0), (0, 0.01), (0.001, 0)], .001, 'j_cyan', -.4, 0, 0)
        verriere(0, .28, .15, .120, .27, 'j_nuit'); plan([(.05, -.12), (-.10, -.42), (-.005, -.40), (-.06, -.70), (.11, -.32), (.015, -.34), (.10, -.12)], .03, 'j_jaune', .225, bev=.006, out=.010)
        deux(lambda q: canon(q*.62, -.52, .34, .036, .02))
    elif n == 1:   # Faucon : ailes à plumes
        aile([(.12, .36), (.46, .16), (.92, -.28), (1.10, -.72), (.90, -.60), (.84, -.86), (.64, -.66), (.56, -.92), (.36, -.68), (.12, -.62)], .10, 'j_ble', -.08); aile([(.22, .28), (.46, .14), (.92, -.29), (1.09, -.70), (.96, -.56), (.80, -.30), (.42, .02), (.22, .10)], .03, 'j_blanc', .025, bev=.008, out=0)
        aile([(.40, -.24), (.62, -.36), (.72, -.58), (.60, -.50), (.52, -.68), (.40, -.48)], .02, 'j_blef', .022, bev=0, out=0)
        deux(lambda q: tuyere(q*.155, -.80, .125)); lathe([(0, -.88), (.20, -.86), (.285, -.46), (.295, -.05), (.235, .42), (.125, .84), (0, 1.12)], 'j_blanc', rot=Y_, seg=30); lathe([(.150, .78), (.095, .94), (0, 1.135)], 'j_orange', rot=Y_, seg=26)
        plan([(-.085, -.84), (.085, -.84), (.11, -.20), (0, -.06), (-.11, -.20)], .03, 'j_ble', .27, bev=.01, out=.010); verriere(0, .26, .20, .150, .29); deux(lambda q: canon(q*.74, -.22, .46, .045, .03)); deux(lambda q: ball(.055, (q*1.04, -.66, .02), 'j_lrg', out=.010, u=12, v=8))
    else:   # Titan : large et blindé
        aile([(.20, .40), (.78, .22), (1.02, -.10), (1.02, -.52), (.72, -.66), (.20, -.62)], .16, 'j_ora', -.12, bev=.05); deux(lambda q: (tuyere(q*.76, -.86, .200), lathe([(0, -.86), (.225, -.84), (.265, -.50), (.265, .30), (.20, .50), (0, .58)], 'j_gri', (q*.76, 0, .04), Y_, seg=26), lathe([(.275, -.10), (.280, .06), (.270, .06)], 'j_jaune', (q*.76, 0, .04), Y_, seg=26, out=0), lathe([(.272, -.34), (.277, -.24), (.268, -.24)], 'j_gris2', (q*.76, 0, .04), Y_, seg=26, out=0)))
        tuyere(0, -.80, .21); plan([(-.40, -.72), (.40, -.72), (.50, -.30), (.46, .34), (.26, .74), (.12, .90), (-.12, .90), (-.26, .74), (-.46, .34), (-.50, -.30)], .34, 'j_ora', -.14, bev=.10); plan([(-.20, .50), (.20, .50), (.13, .82), (-.13, .82)], .05, 'j_blanc', .185, bev=.02, out=.010)
        plan([(-.30, -.62), (.30, -.62), (.34, -.24), (.20, -.10), (-.20, -.10), (-.34, -.24)], .05, 'j_oraf', .185, bev=.02, out=.010); [box((.07, .30, .02), (x, -.38, .245), 'j_jaune', rot=(0, 0, -.5), bev=0, out=0) for x in (-.18, 0, .18)]
        verriere(0, .22, .20, .165, .22); deux(lambda q: canon(q*.30, .52, .46, .065, .06)); deux(lambda q: ball(.05, (q*.42, .10, .20), 'j_acier', out=.009, u=10, v=8))
def feu_r(i, c=0):
    # flamme de réacteur vers le bas, 3 images
    a, b, d = (('j_feu', 'j_feuj', 'j_lbl'), ('j_cr3', 'j_lcy', 'j_lbl'))[c]; L = (1.0, 1.32, .82)[i]; w = (1., .90, 1.08)[i]; x = (0, .05, -.05)[i]
    pr = lambda t: (.30*w*sin(pi*min(1, t*.86+.14)**.62)**.9) if t < 1 else 0
    f = lambda k, s, z, m: lathe([(0, .07)]+[(pr(t)*s, .05-t*1.16*L*k) for t in [i/16 for i in range(16)]]+[(0, .05-1.16*L*k)], m, (0, 0, z), Y_, seg=24, out=0)
    f(1., 1., 0, a); f(.72, .66, .20, b); f(.44, .34, .42, d)
def ennemi(t):
    if t == 'drone':
        lathe([(0, -.16), (.55, -.14), (1.0, .0), (.96, .09), (.58, .20), (0, .24)], 'j_ros', seg=36); lathe([(.60, .195), (.64, .19), (.58, .225), (.54, .22)], 'j_rosf', seg=36, out=0)
        for i in range(8): a = 2*pi*i/8+.39; ball(.095, (.80*cos(a), .80*sin(a), .12), ('j_feuj', 'j_lbl')[i % 2], out=.012, u=12, v=8)
        ball(.47, (0, 0, .20), 'j_rosc', sq=(1, 1, .70), u=26, v=16); ball(.25, (0, -.08, .47), 'j_blanc', sq=(1, 1, .5), out=.014, u=18, v=10); ball(.135, (0, -.13, .58), 'j_noir', sq=(1, 1, .4), out=0, u=14, v=8); ball(.05, (-.05, -.07, .66), 'j_blanc', out=0, u=8, v=6)
    elif t == 'fighter':
        aile([(.10, -.30), (.50, .10), (1.06, .86), (.62, .60), (.36, .78), (.10, .50)], .12, 'j_rgv', -.06, bev=.04); aile([(.52, .16), (1.0, .80), (.70, .56)], .03, 'j_jaune', .062, bev=0, out=0); lathe([(0, .70), (.22, .66), (.30, .20), (.22, -.45), (0, -1.05)][::-1], 'j_rgv', rot=Y_, seg=22)
        ball(1., (0, -.06, .20), 'j_jaune', sq=(.17, .30, .17), out=.014, u=18, v=10); ball(1., (0, .01, .34), 'j_blanc', sq=(.05, .09, .05), out=0, u=10, v=8); tuyere(0, .66, .15, 0, True)
    elif t == 'diver':
        aile([(.14, -.05), (.62, .30), (.98, .96), (.58, .74), (.14, .62)], .10, 'j_jau', -.06, bev=.04); aile([(.60, .34), (.97, .93), (.76, .72)], .03, 'j_noir', .045, bev=0, out=0)
        lathe([(0, -1.12), (.09, -.92), (.24, -.50), (.36, 0), (.34, .46), (.20, .74), (0, .78)], 'j_jau', rot=Y_, seg=26)
        for y, r in ((-.06, .356), (.24, .366), (.52, .315)): lathe([(r, y-.065), (r+.008, y), (r-.004, y+.065)], 'j_noir', rot=Y_, seg=26, out=0)
        lathe([(0, -1.15), (.10, -.92), (.165, -.72), (.15, -.70)], 'j_acier', rot=Y_, seg=22, out=.012); deux(lambda q: (ball(.13, (q*.15, -.36, .24), 'j_blanc', sq=(1, 1.15, .6), out=.012, u=14, v=10), ball(.07, (q*.14, -.41, .315), 'j_noir', sq=(1, 1.1, .5), out=0, u=12, v=8), box((.24, .07, .05), (q*.17, -.235, .33), 'j_jauf', rot=(0, 0, q*.5), bev=.015, out=.009))); tuyere(0, .74, .17, 0, True)
    elif t == 'shooter':
        cyl(.98, .90, .26, (0, 0, -.13), 'j_vio', rot=(0, 0, 0), seg=6, bev=.06); cyl(.70, .64, .08, (0, 0, .13), 'j_viof', seg=6, bev=.02, out=.012); canon(0, -.40, .78, .165, .14, 'j_gri', True); [ball(.080, (.80*cos(pi*i/3), .80*sin(pi*i/3), .13), 'j_feuj', out=.010, u=12, v=8) for i in range(6)]
        ball(.42, (0, .02, .18), 'j_blanc', sq=(1, 1, .62), u=24, v=14); ball(.26, (0, -.07, .37), 'j_lro', sq=(1, 1, .5), out=0, u=20, v=10); ball(.13, (0, -.10, .485), 'j_noir', sq=(1, 1, .4), out=0, u=14, v=8); ball(.06, (-.09, .05, .50), 'j_blanc', out=0, u=10, v=6)
    elif t == 'cruiser':
        aile([(.30, .60), (.86, .54), (1.10, .16), (1.02, -.22), (.62, -.40), (.30, -.36)], .20, 'j_grif', -.16, bev=.06); aile([(.72, .44), (.90, .40), (1.02, .14), (.96, -.12), (.80, -.12)], .05, 'j_rgv', .055, bev=.015, out=.010)
        plan([(-.46, .74), (.46, .74), (.60, .30), (.50, -.44), (.20, -.92), (-.20, -.92), (-.50, -.44), (-.60, .30)], .32, 'j_gri', -.14, bev=.10); plan([(-.30, .60), (.30, .60), (.38, .28), (-.38, .28)], .05, 'j_grif', .185, bev=.02, out=.010); plan([(-.24, -.46), (.24, -.46), (.12, -.78), (-.12, -.78)], .05, 'j_grif', .185, bev=.02, out=.010)
        anneau(.30, .20, .060, 'j_gris2', n=30, out=.012); ball(.25, (0, 0, .18), 'j_lrg', sq=(1, 1, .7), out=0, u=22, v=12); ball(.10, (-.07, .08, .34), 'j_blanc', sq=(1.2, .8, .4), out=0, u=12, v=8); deux(lambda q: (canon(q*.74, -.24, .62, .095, .06, 'j_gris2', True), tuyere(q*.28, .70, .15, 0, True)))
def rocher(v):
    c = ('ro1', 'ro2', 'ro3', 'ro1', 'ro2')[v]; rr_ = random.Random(17+v*7); C = []
    for i in range(40):
        a = 2*pi*rr_.random(); t = math.sqrt(rr_.random())*.86; q = Vector((cos(a)*t, sin(a)*t, math.sqrt(1-t*t))).normalized(); r = rr_.choice((.16, .20, .28, .36) if len(C) > 1 else (.38, .44))
        if all(q.angle(p) > (r+s_)*1.02 for p, s_ in C) and len(C) < 7: C.append((q, r))
    rocheux(.90, 5, C, lambda d: .34*noise_(d*1.15+Vector((v*3.1, 1.7*v, .4)))+.09*noise_(d*2.9+Vector((v, 2.*v, 1.3))), .20, .045, (rr_.uniform(.94, 1.12), rr_.uniform(.90, 1.04), 1), .58, 'j_'+c)
def boss_(n):
    if n == 0:
        aile([(.30, .62), (.98, .74), (1.42, .30), (1.36, -.10), (1.02, -.34), (.30, -.44)], .24, 'j_vio', -.20, bev=.07); aile([(1.02, .60), (1.32, .28), (1.26, -.02), (1.06, .10)], .05, 'j_vioc', .06, bev=.015, out=.010)
        deux(lambda q: (canon(q*1.04, -.10, .72, .125, .06, 'j_ros', True), cyl(.20, .17, .10, (q*1.04, .02, .05), 'j_rosf', seg=22, bev=.02), tuyere(q*.42, .70, .17, 0, True)))
        plan([(-.52, .80), (.52, .80), (.80, .36), (.72, -.30), (.36, -.74), (-.36, -.74), (-.72, -.30), (-.80, .36)], .36, 'j_viof', -.16, bev=.12); [ball(.055, (.62*cos(a), .03+.60*sin(a), .20), 'j_feuj', out=.010, u=10, v=8) for a in [pi*i/5+.31 for i in range(10)]]
        ball(.50, (0, 0, .16), 'j_blanc', sq=(1, 1, .60), u=32, v=18); ball(.33, (0, -.09, .36), 'j_cyan', sq=(1, 1, .5), out=.012, u=26, v=12); ball(.165, (0, -.13, .50), 'j_noir', sq=(1, 1, .4), out=0, u=18, v=8); ball(.075, (-.12, .04, .54), 'j_blanc', out=0, u=12, v=8); deux(lambda q: box((.44, .10, .10), (q*.26, .34, .40), 'j_ros', rot=(0, 0, q*.42), bev=.03, out=.012))
    elif n == 1:
        for q in (-1, 1):
            for i, (a, L) in enumerate(((.50, .86), (.18, .98), (-.16, .92))): tube([(q*.50, a*.7+.1, 0), (q*(.50+L*.62), a+.22, .10), (q*(.50+L*.96), a-.10, -.06)], [.10, .085, .035], 'j_cr1f', seg=12)
            tube([(q*.50, -.30, .05), (q*.98, -.34, .12), (q*1.10, -.66, .10)], [.14, .13, .12], 'j_cr1', seg=14); n0 = len(CUR['list']); plan([(-.24, .06), (.24, .06), (.30, -.26), (.10, -.62), (.12, -.28), (0, -.18), (-.06, -.28), (-.16, -.66), (-.30, -.26)], .20, 'j_cr1', 0, bev=.06); tourne(CUR['list'][n0:], (0, 0, 0), (0, 0, q*12), (q*1.12, -.66, .02))
        ball(1., (0, .10, -.02), 'j_cr1', sq=(.86, .66, .34), u=36, v=18); [ball(1., (x, y, z), 'j_cr1f', sq=(r, r*.72, .06), out=0, u=16, v=8) for x, y, r, z in ((-.40, .34, .13, .25), (.42, .32, .12, .25), (0, .52, .12, .24), (-.60, .06, .08, .21), (.60, .08, .08, .21))]
        anneau(.27, .30, .05, 'j_gris2', n=30, loc=(0, .16), out=.012); ball(.22, (0, .16, .28), 'j_lor', sq=(1, 1, .6), out=0, u=20, v=12); ball(.08, (-.07, .23, .40), 'j_blanc', out=0, u=10, v=8)
        deux(lambda q: (tube([(q*.22, -.42, .16), (q*.27, -.60, .30)], .07, 'j_cr1f', seg=12), ball(.165, (q*.28, -.66, .34), 'j_blanc', sq=(1, 1.05, .8), out=.016, u=18, v=12), ball(.09, (q*.26, -.74, .44), 'j_noir', sq=(1, 1, .6), out=0, u=12, v=8), ball(.034, (q*.26-.03, -.69, .50), 'j_blanc', out=0, u=8, v=6)))
    else:
        cyl(1.02, .92, .22, (0, 0, -.20), 'j_gris2', seg=8, bev=.06); [plan([(-.13, .86), (.13, .86), (0, 1.22)], .16, 'j_jau', -.14, bev=.03) if False else None for _ in (0,)]
        aile([(.55, .66), (1.10, .56), (1.44, .10), (1.30, -.46), (.92, -.62), (.55, -.52)], .22, 'j_jau', -.16, bev=.07); aile([(1.06, .44), (1.32, .10), (1.22, -.32), (1.02, -.20)], .05, 'j_noir', .075, bev=.012, out=0)
        plan([(-.50, .86), (.50, .86), (.86, .50), (.86, -.42), (.46, -.80), (-.46, -.80), (-.86, -.42), (-.86, .50)], .30, 'j_nuit', -.10, bev=.09); [box((.50, .07, .03), (.60*cos(a), .02+.58*sin(a), .215), 'j_jau', rot=(0, 0, a+pi/2), bev=.01, out=0) for a in [pi/4+pi*i/2 for i in range(4)]]
        for x, y in ((-1.0, .10), (1.0, .10), (-.46, -.56), (.46, -.56)): cyl(.19, .16, .14, (x, y, .08 if abs(x) > .9 else .16), 'j_grif', seg=20, bev=.03); canon(x, y-.06, .46, .070, .20 if abs(x) > .9 else .28, 'j_gri', True)
        lathe([(.46, .18), (.50, .24), (.44, .32), (.38, .30)], 'j_jau', seg=36); ball(.36, (0, 0, .18), 'j_lor', sq=(1, 1, .62), out=0, u=26, v=14); ball(.20, (0, 0, .34), 'j_lum', sq=(1, 1, .5), out=0, u=20, v=10); [box((.05, .74, .03), (0, 0, .42), 'j_nuit', rot=(0, 0, a), bev=0, out=0) for a in (0, pi/3, -pi/3)]; cyl(.10, .09, .05, (0, 0, .41), 'j_jau', seg=18, bev=.01, out=.010); deux(lambda q: tuyere(q*.34, .82, .17, 0, True))
def bonus(i):
    c = 'j_cr%d' % i; box((1.86, 1.86, .34), (0, 0, 0), c, bev=.30); box((1.40, 1.40, .06), (0, 0, .165), c+'f', bev=.03, out=0); box((1.86, 1.86, .10), (0, 0, -.20), c+'f', bev=.03, out=.02)
    lettre('SLMBX+'[i], 1.70 if i < 5 else 2.1, .035, 'j_lbl', (0, 0, .23), (0, 0, 0), out=.052); ball(.12, (-.62, .64, .18), 'j_blanc', sq=(1.7, .55, .3), rot=(0, 0, .75), out=0, u=12, v=8)
def missile():
    lathe([(0, -.70), (.20, -.68), (.24, -.30), (.24, .36), (.14, .70), (0, .92)], 'j_blanc', rot=Y_, seg=24); lathe([(.225, .42), (.15, .70), (0, .935)], 'j_rouge', rot=Y_, seg=24); aile([(.18, -.18), (.52, -.62), (.52, -.86), (.18, -.66)], .08, 'j_orange', -.04, bev=.02); lathe([(.245, -.05), (.252, .05), (.245, .12)], 'j_orange', rot=Y_, seg=24, out=0)
def boum(i):
    rr_ = random.Random(5); A = [2*pi*k/9+.2*rr_.random() for k in range(9)]; B = lambda r, x, y, z, c, o=0: ball(r, (x, y, z), c, out=o, u=22, v=14)
    if i == 0: B(.30, 0, 0, .3, 'j_lbl'); etoile((0, 0, .1), .62, 'j_feuj', .05, (0, 0, .2), out=0); etoile((0, 0, 0), .86, 'j_feu', .05, (0, 0, .8), out=.0)
    elif i == 1:
        for k, a in enumerate(A): B(.30, .36*cos(a), .36*sin(a), 0, 'j_feu', .02); B(.21, .30*cos(a+.3), .30*sin(a+.3), .30, 'j_feuj')
        B(.36, 0, 0, .45, 'j_lbl'); [cyl(.075, .004, .62, (.50*cos(a), .50*sin(a), -.1), 'j_feuj', rot=(pi/2, 0, a+pi/2), seg=10, bev=0, out=0) for a in A[::1]]
    elif i == 2:
        for k, a in enumerate(A): r = .66+.05*(k % 3); B(.33+.05*(k % 2), r*cos(a), r*sin(a), 0, 'j_feu', .02); B(.22+.04*(k % 2), .56*cos(a+.35), .56*sin(a+.35), .30, 'j_feuj')
        B(.50, 0, 0, .30, 'j_feuj'); B(.32, .02, .02, .66, 'j_lbl')
    elif i == 3:
        for k, a in enumerate(A): r = .84+.06*(k % 3); B(.31+.06*(k % 2), r*cos(a), r*sin(a), -.05, 'j_fumc' if k % 3 == 0 else 'j_feu', .02); B(.24, .56*cos(a+.35), .56*sin(a+.35), .22, 'j_feuj' if k % 2 else 'j_feu')
        B(.24, .10, .05, .30, 'j_feuj')
    elif i == 4:
        for k, a in enumerate(A): r = .92+.08*(k % 3); B(.28+.06*(k % 2), r*cos(a), r*sin(a), 0, 'j_fumc' if k % 2 else 'j_fum', .02)
        for k, a in enumerate(A[::2]): B(.17, .62*cos(a+.35), .62*sin(a+.35), .22, 'j_feu')
    elif i == 5:
        for k, a in enumerate(A): r = 1.02+.09*(k % 3); B(.15+.06*(k % 3), r*cos(a), r*sin(a), 0, 'j_fumc' if k % 2 else 'j_fum', .02)
    else:
        for k, a in enumerate(A[::2]): r = 1.12+.08*(k % 2); B(.09+.03*(k % 2), r*cos(a+.2), r*sin(a+.2), 0, 'j_fumc', .02)
def planete(n):
    if n == 0:
        k = len(CUR['list']); ball(1., (0, 0, 0), 'j_gaz', out=0, u=64, v=40); bm = bmesh.new(); N = 96
        for r0, r1, m, z in ((1.28, 1.52, 'j_orc', 0), (1.56, 1.78, 'j_glcp', .005)):
            bm = bmesh.new(); V = [(bm.verts.new((r0*cos(2*pi*i/N), r0*sin(2*pi*i/N), z)), bm.verts.new((r1*cos(2*pi*i/N), r1*sin(2*pi*i/N), z))) for i in range(N)]
            for i in range(N): a, b = V[i], V[(i+1) % N]; bm.faces.new((a[0], a[1], b[1], b[0]))
            g = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[v for v in g['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, .02)); fin('anneau', bm, m, out=0)
        tourne(CUR['list'][k:], (0, 0, 0), (12, -20, 0))
    elif n == 1:
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=7, radius=1.); lay = bm.verts.layers.float_color.new('Col'); mix = lambda a, b, t: tuple(x+(y-x)*t for x, y in zip(a, b)); pas_ = lambda v, a, b: max(0, min(1, (v-a)/(b-a))); eau, eauc, ter, terc, sab_, nua = (lin(x) for x in ('#2b7fe0', '#4fb4f5', '#4fbf62', '#8fdc6a', '#ffe19a', '#ffffff'))
        for w in bm.verts:
            d = w.co.normalized(); h = noise_(d*1.5+Vector((4.2, .3, 2.1)))+.38*noise_(d*3.6+Vector((1., 5., 2.)))+.14*noise_(d*8.); c = mix(eau, eauc, pas_(h, -.16, .015)); c = mix(c, sab_, pas_(h, .010, .030)); c = mix(c, ter, pas_(h, .050, .075)); c = mix(c, terc, pas_(h, .20, .34)*.9)
            n_ = noise_(Vector((d.x*1.7, d.y*1.7, d.z*4.6))+Vector((9., 1., 3.)))+.35*noise_(Vector((d.x*4, d.y*4, d.z*9.))); c = mix(c, nua, pas_(n_, .20, .27)); w[lay] = (*c, 1)
        fin('ball', bm, 'j_vc', angle=80, out=0)
    else:
        rr_ = random.Random(3); C = []
        for i in range(260):
            d = Vector((rr_.uniform(-1, 1), rr_.uniform(-1, .1), rr_.uniform(-1, 1))).normalized(); r = rr_.choice((.07, .10, .14, .20, .30) if len(C) > 2 else (.36, .30))
            if all(d.angle(q) > (r+s_)*1.08 for q, s_ in C): C.append((d, r))
        rocheux(1., 6, C, lambda d: 0, .055, .018, (1, 1, 1), .70, 'j_ro3', 0)
