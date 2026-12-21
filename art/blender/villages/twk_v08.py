import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {8: ('v08fusee', 'v08satellite', 'v08alien', 'v08lune', 'v08planete')}
YAW = dict(v08fusee=-14, v08satellite=-20, v08alien=-8, v08lune=-10, v08planete=0)
_m = dict(bois='metalf', coupe='metalf')
OPT = dict(v08fusee=dict(pen=12, feu=True, **_m), v08satellite=dict(pen=16, **_m), v08alien=dict(vivant=True), v08lune=dict(pen=14, bois='metalf', coupe='lunef'), v08planete=dict(pen=14, bois='metalf', coupe='lunef'))
def sol(k, r=.94):
    lathe([(0, .10), (r*.84, .10), (r*.96, .07), (r, .02), (r*.98, 0), (0, 0)], 'lune', seg=36)
    for x, y, q in ((-.62, -.40, .15), (.60, -.46, .12), (.20, -.72, .08), (-.24, -.70, .10), (.74, .10, .10)): lathe([(0, 0), (q*.70, .004), (q, .05), (q*1.2, 0)], 'lunef', (x, y, .088), seg=20, out=.007)
def b_v08fusee(k):
    sol(k); cyl(.52, .48, .10, (0, 0, .08), 'metalf', seg=8, bev=.015); anneau(.43, .185, .020, 'i_jaune', out=.006)
    if k == 2: fusee(.20, 1.04, 'i_blanc', 'i_rouge'); [tube([(x, .40, .10), (x, .40, 1.30)], .024, 'metalf', seg=8) for x in (.44, .62)]; [tube([(.44, .40, .24+.21*i), (.62, .40, .24+.21*((i+1)))], .014, 'metalf', seg=6, out=.007) for i in range(5)]; tube([(.52, .40, 1.10), (.20, .10, 1.10)], .024, 'i_rouge', seg=8, out=.010)
    else:
        for s in (-1, 1): m = len(CUR['list']); lathe([(0, 0), (.10, 0), (.12, .10), (.12, .62), (.07, .78), (0, .86)], 'i_jaune', (s*.40, .02, .36), seg=18); cyl(.06, .09, .08, (s*.40, .02, .29), 'metalf', seg=14); flamme((s*.40, .02, .34), .52, 'lave', 'lavef', rot=(pi, 0, 0))
        fusee(.30, 1.10, 'i_blanc', 'saphir'); anneau(.392, .30+1.10*.80, .022, 'or'); flamme((0, 0, .40), .85, 'lave', 'lavef', rot=(pi, 0, 0)); etoile((0, -.385, .82), .12, 'or', .03, (pi/2-.06, 0, 0), out=.008)
        [ball(q, (x, y, .16), 'fumee', out=.010, u=14, v=10) for x, y, q in ((-.52, -.30, .15), (.50, -.32, .16), (-.28, -.48, .12), (.24, -.50, .13), (.70, -.10, .12), (-.70, -.06, .12), (0, -.54, .11))]
        for x in (.62, .80): tube([(x, .44, .08), (x, .44, 1.70)], .024, 'metalf', seg=8)
        [tube([(.62 if i % 2 else .80, .44, .20+.21*i), (.80 if i % 2 else .62, .44, .41+.21*i)], .014, 'metalf', seg=6, out=.007) for i in range(7)]; ball(.06, (.71, .44, 1.78), 'n_rose', out=.008); tube([(.62, .42, 1.30), (.26, .10, 1.30)], .026, 'i_rouge', seg=8, out=.010); flanc(-.80, .16, .08, 1.0, 'saphir', .26); [lampadaire(x, -.72, .34, 'metalf', .08, 'n_cyan') for x in (-.46, .46)]
def panneau(x, y, z, w, h_, inc=0., c='saphir', n=3):
    m = Euler((inc, 0, 0)).to_matrix(); L = Vector((x, y, z)); box((w, .035, h_), L, 'metal', rot=(inc, 0, 0), bev=.006, out=.010)
    for i in range(n):
        for j in (-1, 1): box((w/n*.86, .02, h_*.42), L+m@Vector((-w/2+w*(i+.5)/n, -.020, j*h_*.24)), c, rot=(inc, 0, 0), bev=0, out=0)
def antenne(loc, r=.3, rot=(.9, 0, 0), c='blanc', c2='i_rouge'):
    lathe([(0, 0), (r*.5, r*.09), (r*.86, r*.30), (r, r*.46), (r*.96, r*.50), (r*.80, r*.34), (r*.45, r*.15), (0, r*.08)], c, loc, rot, seg=26); m = Euler(rot).to_matrix(); L = Vector(loc); tube([L+m@Vector((0, 0, r*.06)), L+m@Vector((0, 0, r*.72))], r*.05, 'metalf', seg=8, out=.007); ball(r*.12, L+m@Vector((0, 0, r*.76)), c2, out=.008, u=12, v=8)
def b_v08satellite(k):
    sol(k); cyl(.40, .34, .10, (0, 0, .08), 'metalf', seg=8, bev=.015)
    if k == 2: tube([(0, 0, .16), (0, 0, .66)], .05, 'metal', seg=12); z = .90; i = -.30; box((.36, .32, .44), (0, 0, z), 'metal', bev=.04); box((.30, .02, .16), (0, -.17, z+.08), 'nuitf', bev=.01, out=.007); [ball(.028, (q, -.19, z-.12), c, out=.004, u=8, v=6) for q, c in ((-.08, 'n_rose'), (0, 'n_jaune'), (.08, 'n_vert'))]; [tube([(s*.18, 0, z), (s*.34, 0, z)], .025, 'metalf', seg=8) for s in (-1, 1)]; [panneau(s*.62, 0, z, .56, .40, i) for s in (-1, 1)]; antenne((0, -.02, z+.24), .26, (.55, 0, 0))
    else:
        tube([(0, 0, .16), (0, 0, .60)], .06, 'or', seg=12); anneau(.40, .185, .020, 'or'); z = 1.02; i = -.32; cyl(.25, .25, .52, (0, 0, z-.26), 'or', seg=8, bev=.03); box((.26, .02, .16), (0, -.245, z+.06), 'nuitf', bev=.01, out=.007); [ball(.030, (q, -.26, z-.13), c, out=.004, u=8, v=6) for q, c in ((-.09, 'n_rose'), (0, 'n_jaune'), (.09, 'n_vert'))]
        for s in (-1, 1): tube([(s*.22, 0, z+.12), (s*.96, 0, z+.12)], .022, 'metalf', seg=8); [panneau(s*.62, .0, z+.12+q*.24, .62, .40, i, 'saphir', 4) for q in (-1, 1)]
        antenne((0, -.02, z+.30), .34, (.60, 0, 0), 'blanc', 'or'); tube([(.14, .06, z+.26), (.20, .06, z+.80)], .012, 'metal', seg=6, out=.006); ball(.040, (.20, .06, z+.82), 'n_rose', out=.006); antenne((-.60, -.50, .24), .20, (.75, 0, .3)); tube([(-.60, -.50, .08), (-.60, -.48, .28)], .025, 'metalf', seg=8); box((.32, .20, .22), (.60, -.50, .19), 'metalf', bev=.03); box((.26, .02, .12), (.60, -.605, .22), 'n_cyan', bev=0, out=.006); [flanc(s*.84, .20, .06, .50, 'saphir', .20) for s in ()]
def extra(x, y, z, s=1., c='alien', hb='metal', bras=((-.40, -.08, .36), (.42, -.10, .66)), or_=False):
    H, t = perso(z, s, hb, hb, c, chaus='metalf', tete=.34, x=x, y=y, visage=False, bras=bras); [ball(t*.34, H+Vector((q*t*.42, -t*.72, t*.02)), 'i_noir', sq=(.80, .55, 1.15), rot=(0, q*.45, 0), out=0, u=16, v=12) for q in (-1, 1)]; [ball(t*.085, H+Vector((q*t*.42-t*.10, -t*.95, t*.18)), 'i_blanc', out=0, u=8, v=6) for q in (-1, 1)]; sourire(H, t, 'feuilf', .20, -.90, -.48, .04)
    for q in (-1, 1): tube([H+Vector((q*t*.36, 0, t*.86)), H+Vector((q*t*.62, 0, t*1.40))], t*.055, c, seg=8, out=.008); ball(t*.15, H+Vector((q*t*.64, 0, t*1.46)), 'n_rose' if or_ else 'n_jaune', out=.008, u=12, v=8)
    box((.20*s, .04, .13*s), (x, y-.215*s, z+.42*s), 'nuitf', bev=.01, out=.006); ball(.030*s, (x, y-.245*s, z+.42*s), 'n_cyan', out=0, u=8, v=6); tete(H); return H, t
def b_v08alien(k):
    sol(k)
    if k == 2: extra(0, 0, .10, 1.12); roc((.66, -.30, .14), .13, 'lunef'); ball(.10, (-.66, -.24, .18), 'n_vert', out=.009)
    else:
        lathe([(0, 0), (.46, 0), (.60, .10), (.52, .18), (0, .18)], 'metalf', (0, 0, .10), seg=28); anneau(.585, .20, .024, 'n_cyan', out=.006); [ball(.042, (.55*cos(a), .55*sin(a), .16), ('n_rose', 'n_jaune', 'n_vert')[i % 3], out=.005, u=10, v=8) for i, a in enumerate([2*pi*i/12 for i in range(12)])]
        H, t = extra(0, 0, .28, 1.12, 'alien', 'mauve', ((-.42, -.08, .60), (.42, -.10, .66)), True); etoile((.48, -.16, 1.16), .15, 'n_jaune', .05, out=.008); extra(-.64, -.44, .09, .46, 'i_cyan', 'metal'); extra(.66, -.42, .09, .44, 'i_rose', 'metal'); soucoupe((.52, .50, 1.62), .30); flanc(-.70, .40, .08, 1.30, 'mauve', .28)
def croissant(loc, r, d, c, a0=.75):
    P = [(r*cos(a), r*sin(a)) for a in [a0+(2*pi-2*a0)*i/36 for i in range(37)]]; cx = r*.52; q = math.hypot(r*cos(a0)-cx, r*sin(a0)); b0 = math.atan2(r*sin(a0), r*cos(a0)-cx); P += [(cx+q*cos(a), q*sin(a)) for a in [-b0-(2*pi-2*b0)*0-(-0) for _ in ()]]; Q = [(cx+q*cos(a), q*sin(a)) for a in [2*pi-b0-(2*pi-2*b0)*i/28 for i in range(1, 28)]]; return poly(P+Q, d, c, loc, (pi/2, .42, 0), bev=.045)
def b_v08lune(k):
    sol(k); c = 'lune' if k == 2 else 'i_jaune'; z = .98 if k == 2 else 1.18; r = .62 if k == 2 else .74; cyl(.40, .34, .10, (0, 0, .08), 'metalf' if k == 2 else 'nuit', seg=8, bev=.015); tube([(0, .02, .16), (0, .02, z-r*.86)], .055, 'metalf' if k == 2 else 'or', seg=12); croissant((0, .12, z), r, .24, c)
    ex, ez = -r*.62, z+r*.16; tube(courbe([(ex-.10, -.135, ez+.02), (ex-.03, -.145, ez-.03), (ex+.05, -.135, ez+.01)], 5), .017, 'encre', seg=6, out=0); tube(courbe([(ex-.03, -.135, ez-.22*r/.62), (ex+.05, -.145, ez-.29*r/.62), (ex+.14, -.135, ez-.25*r/.62)], 5), .016, 'tissur', seg=6, out=0); ball(.06, (ex-.10, -.13, ez-.12), 'i_rose', sq=(1, .4, .7), out=0, u=10, v=6)
    if k == 2: [etoile((x, -.06, zz), q, 'i_jaune', .04, out=.009) for x, zz, q in ((.42, 1.42, .11), (.62, 1.06, .08))]
    else:
        T = Vector((.10*r, 0, z+r*.98)); m = len(CUR['list']); raye([(0, .50), (.05, .40), (.13, .22), (.20, 0), (0, 0)][::-1], ('saphir', 'blanc'), 5, (-.10, 0, z+r*.86), (0, -.45, 0), sub=4); anneau(.205, 0, .045, 'blanc'); o = CUR['list'][-1]; o.location = (-.10, 0, z+r*.86); o.rotation_euler = (0, -.45, 0); ball(.075, Vector((-.10, 0, z+r*.86))+Euler((0, -.45, 0)).to_matrix()@Vector((0, 0, .52)), 'blanc', out=.010)
        for x, l, q, c_ in ((.18, .46, .10, 'n_jaune'), (.36, .70, .08, 'n_cyan'), (.52, .40, .09, 'n_rose')): tube([(x, 0, z+.52), (x, 0, z+.52-l)], .007, 'blanc', seg=5, out=.003); etoile((x, .02, z+.46-l), q, c_, .04, out=.007)
        tube([(.10, 0, z+.53), (.60, 0, z+.53)], .016, 'or', seg=8, out=.007); [nuage((x, y, .20), .42, 'blanc') for x, y in ((-.56, -.40), (.58, -.42))]; anneau(.36, .185, .020, 'or')
def b_v08planete(k):
    sol(k); cyl(.40, .34, .10, (0, 0, .08), 'metalf', seg=8, bev=.015); z = .98 if k == 2 else 1.14; r = .46 if k == 2 else .54; tube([(0, 0, .16), (0, 0, z-r*.9)], .06, 'metalf' if k == 2 else 'or', seg=12); c = ('i_orange', 'poilr', 'gresc') if k == 2 else ('i_violet', 'i_rose', 'i_corail')
    m0 = len(CUR['list']); ball(r, (0, 0, z), c[0], u=32, v=20); [tube([(r*1.005*cos(e)*cos(a), r*1.005*cos(e)*sin(a), z+r*1.005*sin(e)) for a in [2*pi*i/36 for i in range(36)]], w, c[1+i_ % 2], closed=True, seg=6, out=0) for i_, (e, w) in enumerate(((.62, .035), (.28, .050), (-.25, .040), (-.62, .035)))]
    for q0, q1, c_ in (((1.30, 1.62, 'gresc'),) if k == 2 else ((1.26, 1.46, 'i_jaune'), (1.52, 1.78, 'i_cyan'))): lathe([(r*q0, -.012), (r*q1, -.012), (r*q1, .012), (r*q0, .012), (r*q0, -.012)], c_, (0, 0, z), seg=56)
    tourne(CUR['list'][m0:], (0, 0, z), (16, -20, 0))
    if k == 2: [etoile((x, .10, zz), q, 'i_jaune', .04, out=.009) for x, zz, q in ((-.62, 1.52, .09), (.60, .52, .07))]
    else:
        ball(.13, (-.74, -.20, 1.62), 'lune', out=.011); ball(.09, (.80, -.24, .72), 'i_vert', out=.010); [etoile((x, .20, zz), q, 'n_jaune', .03, out=.006) for x, zz, q in ((.66, 1.82, .10), (-.84, .84, .07), (.0, 2.02, .06))]; anneau(.36, .185, .020, 'or')
        tube([(-.60, -.50, .60), (-.40, -.34, .46)], [.075, .060], 'or', seg=14); cyl(.085, .085, .03, (-.60, -.50, .60), 'nuit', rot=Vector((-.2, -.16, .14)).to_track_quat('Z', 'Y').to_euler(), seg=16, bev=.005, out=.007); [tube([(-.50, -.42, .52), (-.50+.18*cos(a), -.42+.18*sin(a), .09)], .018, 'boisf', seg=8, out=.008) for a in (-2.4, -.4, 1.4)]; [flanc(s*.86, .12, .06, .62, c_, .20) for s, c_ in ((1, 'i_violet'),)]
