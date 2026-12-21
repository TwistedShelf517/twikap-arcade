import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {3: ('v03tour', 'v03arcade', 'v03voiture', 'v03roue', 'v03soucoupe')}
YAW = dict(v03tour=-28, v03arcade=-24, v03voiture=-28, v03roue=-20, v03soucoupe=0)
_m = dict(bois='metalf', coupe='metalf')
OPT = dict(v03tour=dict(pen=7, **_m), v03arcade=dict(pen=12, **_m), v03voiture=dict(pen=9, f=.62, **_m), v03roue=dict(pen=12, **_m), v03soucoupe=dict(pen=16, f=.50, **_m))
def fen_neon(x0, x1, y, z0, z1, nc, nr, face='y', cols=('n_jaune', 'n_cyan', 'nuitf', 'n_jaune', 'n_rose', 'nuitf')):
    for r in range(nr):
        for c in range(nc):
            u = x0+(x1-x0)*(c+.5)/nc; z = z0+(z1-z0)*(r+.5)/nr; w = (x1-x0)/nc*.62; h_ = (z1-z0)/nr*.56; m = R.choice(cols)
            box((w, .02, h_) if face == 'y' else (.02, w, h_), (u, y, z) if face == 'y' else (y, u, z), m, bev=0, out=.005)
def b_v03tour(k):
    calme(); plaque(k, 'n_cyan', 'n_rose'); h_ = 1.16 if k == 2 else 1.22; z = .12; box((.84, .70, h_), (0, 0, z+h_/2), 'nuit', bev=.03); fen_neon(-.36, .36, -.355, z+.36, z+h_-.06, 4, 4); fen_neon(-.30, .30, .425, z+.10, z+h_-.06, 3, 5, 'x')
    for x, y in ((-.42, -.35), (.42, -.35), (.42, .35)): tube([(x, y, z), (x, y, z+h_)], .020, 'n_rose', seg=8, out=.006)
    for a, b in (((-.42, -.35), (.42, -.35)), ((.42, -.35), (.42, .35))): tube([(*a, z+h_), (*b, z+h_)], .022, 'n_cyan', seg=8, out=.006)
    arche((0, -.35, z), .22, .26, 'n_rose', 'n_jaune', rond=True)
    if k == 2: box((.30, .26, .16), (.14, .10, z+h_+.08), 'metalf', bev=.02); tube([(-.18, 0, z+h_), (-.18, 0, z+h_+.40)], .018, 'metal', seg=8, out=.008); ball(.045, (-.18, 0, z+h_+.42), 'n_rose', out=.008); box((.40, .05, .20), (0, -.36, z+h_+.12), 'nuitf', bev=.03); etoile((0, -.385, z+h_+.12), .075, 'n_jaune', .02, out=0)
    else:
        z2 = z+h_; box((.58, .48, .44), (0, .02, z2+.22), 'nuit', bev=.03); fen_neon(-.24, .24, -.225, z2+.05, z2+.40, 3, 2); fen_neon(-.17, .21, .295, z2+.05, z2+.40, 2, 2, 'x'); [tube([(x, y, z2), (x, y, z2+.44)], .016, 'n_violet', seg=8, out=.005) for x, y in ((-.29, -.22), (.29, -.22), (.29, .26))]
        cyl(.20, .20, .05, (0, .02, z2+.44), 'metalf'); anneau(.155, z2+.495, .014, 'n_vert', loc=(0, .02), out=0); tube([(0, .02, z2+.46), (0, .02, z2+.76)], .016, 'metal', seg=8, out=.008); ball(.05, (0, .02, z2+.78), 'n_rose', out=.008)
        box((.10, .22, .74), (-.50, -.20, z+.72), 'nuitf', bev=.02); [box((.03, .15, .10), (-.555+.0, -.20, z+.46+.17*i), ('n_rose', 'n_jaune', 'n_cyan', 'n_vert')[i], bev=0, out=0) for i in range(4)]; [box((.07, .02, .10), (-.50, -.315, z+.46+.17*i), ('n_rose', 'n_jaune', 'n_cyan', 'n_vert')[i], bev=0, out=0) for i in range(4)]
        for x in (-.62, .62): lampadaire(x, -.52, .42, 'metalf', .12, 'n_cyan')
def b_v03arcade(k):
    plaque(k, 'n_rose', 'n_jaune'); W = .86; P = [(.36, 0), (.36, 1.42), (-.06, 1.50), (-.34, 1.44), (-.32, 1.24), (-.06, 1.18), (-.16, .80), (-.44, .68), (-.44, .56), (-.32, .48), (-.32, 0)]; c = 'i_violet' if k == 2 else 'i_rose'
    poly(P, W, 'nuit', (-W/2, 0, .12), (pi/2, 0, pi/2), bev=.015); [poly([(a*1.05, b*1.02) for a, b in P], .06, c, (s*W/2-.03, 0, .11), (pi/2, 0, pi/2), bev=.012) for s in (-1, 1)]
    i = -math.atan2(.10, .38); box((.70, .03, .40), (0, -.125, 1.115), 'nuitf', rot=(i, 0, 0), bev=.01, out=.008); pixels((0, -.150, 1.115), ['..a...a..', '.aaaaaaa.', 'aa.aaa.aa', 'aaaaaaaaa', 'a.a...a.a', '...b.b...'], .058, dict(a='n_vert', b='n_jaune'), i)
    box((.76, .05, .19), (0, -.35, 1.46), 'n_cyan' if k == 2 else 'n_jaune', bev=.03); [etoile((x, -.38, 1.46), .070, 'i_rose' if k == 3 else 'i_violet', .02, out=.006) for x in (-.22, 0, .22)]
    j = math.atan2(.12, .28); box((.74, .30, .03), (0, -.30, .875), 'metalf', rot=(j, 0, 0), bev=.01, out=.008); tube([(-.20, -.30, .88), (-.20, -.33, 1.04)], .020, 'metal', seg=8, out=.007); ball(.065, (-.20, -.335, 1.07), 'i_rouge', out=.010, u=14, v=10)
    for q, m in ((.04, 'n_jaune'), (.16, 'n_vert'), (.28, 'n_cyan')): cyl(.042, .042, .04, (q, -.30, .885), m, rot=(j, 0, 0), seg=14, bev=.008, out=.007)
    box((.30, .02, .24), (0, -.335, .38), 'metalf', bev=.01, out=.008); [box((.07, .02, .10), (x, -.35, .40), 'n_jaune', bev=0, out=.006) for x in (-.07, .07)]
    if k == 3:
        z = 1.60; box((.52, .42, .10), (0, .12, z+.02), 'metalf', bev=.03); anneau(.15, z+.075, .020, 'n_cyan', loc=(0, .12), out=.005); tube([(0, .12, z+.05), (.05, .10, z+.34)], .045, 'metal', seg=12); ball(.155, (.06, .09, z+.44), 'i_rouge', out=.013)
        for x, y in ((-.66, -.40), (-.60, -.56), (.66, -.44)): [piece((x, y, .13+.045*q), .10, (0, 0, 0), .04, q == 3) for q in range(4)]
        for s in (-1, 1): tube([(s*.47, -.36, .16), (s*.47, -.36, .60)], .018, 'n_cyan', seg=8, out=.005)
def b_v03voiture(k):
    plaque(k, 'n_violet', 'n_cyan'); box((1.62, .78, .05), (0, 0, .145), 'charb', bev=.01); [box((.22, .05, .02), (-.60+.40*i, -.0, .178), 'n_jaune', bev=0, out=0) for i in range(4)]; [box((1.62, .03, .03), (0, s*.40, .165), 'n_cyan', bev=0, out=.005) for s in (-1, 1)]
    if k == 2: auto(.17, 1.0, 'i_violet', 'nuit', 'n_cyan'); box((1.0, .02, .035), (0, -.375, .42), 'n_rose', bev=0, out=0)
    else:
        for r_, c in ((.76, 'n_rose'), (.65, 'n_violet'), (.54, 'n_cyan')): tube([(r_*cos(a)-.06, .44, .12+1.42*r_*sin(a)) for a in [pi*i/26 for i in range(27)]], .030, c, seg=8, out=.007)
        auto(.17, 1.06, 'i_rose', 'nuit', 'n_cyan'); box((1.0, .02, .035), (0, -.395, .44), 'n_jaune', bev=0, out=0); box((.20, .86, .05), (-.76, 0, .80), 'nuit', bev=.01); [box((.05, .04, .26), (-.72, q*.26, .68), 'metalf', bev=0, out=.008) for q in (-1, 1)]
        for q in (-.18, .18): flamme((-.84, q, .42), .62, 'n_cyan', 'n_blanc', rot=(0, -pi/2, 0))
        box((.34, .22, .10), (.42, 0, .71), 'metalf', bev=.03); [cyl(.03, .03, .10, (.36+.12*i, 0, .74), 'metal', seg=10, bev=0, out=.007) for i in range(2)]
def b_v03roue(k):
    plaque(k, 'n_jaune', 'n_vert'); R0 = .66 if k == 2 else .78; z = 1.04 if k == 2 else 1.18; n = 8 if k == 2 else 10
    for y in (-.17, .17):
        for s in (-1, 1): tube([(s*.44, y*1.3, .12), (0, y, z)], .042, 'metalf', seg=10)
        tube([(-.22, y*1.15, .12+(z-.12)*.5), (.22, y*1.15, .12+(z-.12)*.5)], .026, 'metalf', seg=8, out=.010)
        tube([(R0*cos(a), y*.55, z+R0*sin(a)) for a in [2*pi*i/48 for i in range(48)]], .030, 'n_rose' if y < 0 else 'n_violet', closed=True, seg=8, out=.007); tube([(R0*.55*cos(a), y*.55, z+R0*.55*sin(a)) for a in [2*pi*i/36 for i in range(36)]], .016, 'n_cyan', closed=True, seg=6, out=.005)
        for i in range(n): a = 2*pi*i/n+.2; tube([(0, y*.55, z), (R0*cos(a), y*.55, z+R0*sin(a))], .013, 'n_cyan', seg=6, out=.005)
    tube([(0, -.24, z), (0, .24, z)], .085, 'metal', seg=16); etoile((0, -.25, z), .13 if k == 2 else .19, 'n_jaune', .04, out=.008)
    for i in range(n):
        a = 2*pi*i/n+.2; p = Vector((R0*cos(a), 0, z+R0*sin(a)-.02)); c = ('i_rouge', 'i_jaune', 'i_cyan', 'i_vert', 'i_orange')[i % 5]; lathe([(0, -.15), (.07, -.15), (.095, -.10), (.095, -.04), (.075, -.04), (0, -.08)], c, p, seg=16, out=.010); lathe([(.105, .015), (.06, .055), (0, .065)], c, p, seg=16, out=.010); [tube([p+Vector((s*.08, 0, -.05)), p+Vector((s*.08, 0, .02))], .010, 'blanc', seg=5, out=0) for s in (-1, 1)]
        if k == 3: b = a+pi/n; ball(.034, (R0*cos(b), -.115, z+R0*sin(b)), 'n_jaune', out=.005, u=8, v=6)
    box((.50, .22, .20), (.0, -.40, .22), 'nuit', bev=.03); box((.44, .02, .08), (0, -.515, .24), 'n_rose', bev=0, out=0)
    if k == 3: [lampadaire(x, -.46, .40, 'metalf', .12, 'n_vert') for x in (-.60, .60)]
def b_v03soucoupe(k):
    plaque(k, 'n_vert', 'n_cyan'); cyl(.46, .40, .08, (0, 0, .12), 'metalf', seg=24); anneau(.36, .205, .022, 'n_vert', out=.006); z = .72 if k == 2 else 1.10
    if k == 2:
        for a in (-1.57, .52, 2.62): tube([(.42*cos(a), .42*sin(a), z-.10), (.60*cos(a), .60*sin(a), .16)], .035, 'metalf', seg=10); ball(.07, (.60*cos(a), .60*sin(a), .15), 'metalf', sq=(1, 1, .5), out=.010)
        soucoupe((0, 0, z), .92)
    else:
        for i in range(4): anneau(.30+.055*i, .74-.14*i, .020, 'n_vert', out=.005)
        soucoupe((0, 0, z), 1., 'metal', 'metalf', ('n_rose', 'n_cyan', 'n_jaune')); H = Vector((0, -.02, z+.58)); ball(.27, H, 'alien', sq=(1.05, .92, .95), u=24, v=14); oeil2(H, .27, .42, -.80, .10, .32); sourire(H, .27, 'feuilf'); cyl(.41, .41, .05, (0, 0, z+.24), 'verre2', bev=.01)
        for s in (-1, 1): tube([H+Vector((s*.10, 0, .22)), H+Vector((s*.17, 0, .40))], .018, 'alien', seg=8, out=.008); ball(.045, H+Vector((s*.18, 0, .43)), 'n_rose', out=.008)
        for a in (-2.5, -.64, .9): ball(.05, (.70*cos(a), .70*sin(a), .34+.1*sin(a*3)), 'n_jaune', out=.006)
