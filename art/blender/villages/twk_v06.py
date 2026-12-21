import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {6: ('v06hutte', 'v06singe', 'v06fleur', 'v06perroquet', 'v06temple')}
YAW = dict(v06hutte=-14, v06singe=-10, v06fleur=0, v06perroquet=-14, v06temple=-20)
OPT = dict(v06hutte=dict(pen=10, feu=True, coupe='gresf'), v06singe=dict(vivant=True), v06fleur=dict(pen=16, coupe='feuilc'), v06perroquet=dict(vivant=True), v06temple=dict(pen=5, coupe='pierref'))
def sol(k, r=.92):
    lathe([(0, .10), (r*.80, .10), (r*.96, .07), (r, .02), (r*.98, 0), (0, 0)], 'vert', seg=40)
def b_v06hutte(k):
    sol(k); z = .09; h_ = .52 if k == 2 else .58; lathe([(0, 0), (.56, 0), (.54, h_), (0, h_)], 'gres', (0, .06, z), seg=26); anneau(.565, z+.05, .035, 'gresf', loc=(0, .06)); w = z+h_*.62
    tube([(.555*cos(a), .06+.555*sin(a), w+(.035 if i % 2 else -.035)) for i, a in enumerate([2*pi*i/40 for i in range(40)])], .016, 'tissur' if k == 2 else 'tuileb', closed=True, seg=6, out=0)
    arche((0, -.50, z), .28, .42, 'boisf', 'nuitf', rond=True); [bamboo((.60*cos(a), .06+.60*sin(a), z-.02), (.60*cos(a), .06+.60*sin(a), z+h_+.06), .035, n=3) for a in (-2.35, -.79, .5, 2.6)]
    if k == 2: thatch_round(.84, z+h_-.05, .06, z+h_+.72, n=26, layers=4, loc=(0, .06, 0)); tube([(0, .06, z+h_+.62), (0, .06, z+h_+.86)], .03, 'boisf', seg=8, out=.010); touffe(-.66, -.42, .08, 4, .28, -3.0, -1.2); pot(.62, -.48, .06, .8)
    else:
        thatch_round(.88, z+h_-.05, .34, z+h_+.42, n=28, layers=3, loc=(0, .06, 0)); cyl(.32, .32, .20, (0, .06, z+h_+.36), 'gres', seg=20, bev=.01); [box((.09, .02, .10), (.32*cos(a), .06+.32*sin(a), z+h_+.46), 'lampe', rot=(0, 0, a+pi/2), bev=0, out=.006) for a in (-2.2, -1.57, -.94)]; thatch_round(.50, z+h_+.50, .05, z+h_+.98, n=20, layers=3, loc=(0, .06, 0)); lathe([(0, 0), (.05, .02), (.07, .10), (.03, .18), (0, .20)], 'or', (0, .06, z+h_+.92), seg=14)
        for x in (-.44, .44): torche(x, -.66, .62)
        for i, c in enumerate(('i_rouge', 'i_jaune', 'turq')): cyl(.13, .13, .20, (.76, .02, .08+.20*i), c, seg=16, bev=.02); [ball(.026, (.76+q*.05, -.115, .19+.20*i), 'i_blanc', out=.005, u=8, v=6) for q in (-1, 1)]; box((.08, .02, .025), (.76, -.13, .14+.20*i), 'encre', bev=0, out=0)
        poly([(0, 0), (.16, .06), (.20, .12), (.04, .10)], .03, 'or', (.86, .02, .56), (pi/2, 0, 0), out=.008); poly([(0, 0), (-.16, .06), (-.20, .12), (-.04, .10)][::-1], .03, 'or', (.66, .02, .56), (pi/2, 0, 0), out=.008)
        touffe(-.74, -.36, .08, 5, .34, -3.2, -1.2); pot(-.40, -.78, .04, .7, 'or'); bouclier((-.16, -.555, z+.62), .0001) if False else None
def singe(x, y, z, s=1., banane_=True, c='poilb', v='poilc'):
    P = lambda a, b, d: Vector((x+a*s, y+b*s, z+d*s)); tube(courbe([P(0, .20, .16), P(.42, .26, .14), P(.62, .22, .46), P(.46, .20, .72), (P(.34, .20, .56))], 5), .040*s, c, seg=10, out=.010)
    ball(.28*s, P(0, 0, .35), c, sq=(.98, .86, 1.15)); ball(.225*s, P(0, -.075, .33), v, sq=(.88, .85, 1.08), out=0)
    for q in (-1, 1): tube([P(q*.14, -.02, .16), P(q*.30, -.16, .22), P(q*.32, -.28, .07)], .080*s, c, seg=12); ball(.095*s, P(q*.33, -.34, .055), v, sq=(.95, 1.3, .6), out=.010)
    A = P(.44, -.12, .92) if banane_ else P(.34, -.24, .30); tube([P(.20, 0, .52), P(.42, -.04, .62), A], .062*s, c, seg=12); ball(.080*s, A, v, out=.010); B = P(-.32, -.22, .34); tube([P(-.20, 0, .52), P(-.38, -.08, .44), B], .062*s, c, seg=12); ball(.080*s, B, v, out=.010)
    H = P(0, -.02, .88); t = .285*s; ball(t, H, c, sq=(1.05, .95, 1.), u=26, v=16)
    for q in (-1, 1): ball(t*.44, H+Vector((q*t*1.04, t*.10, t*.02)), c, sq=(.75, .45, 1), out=.011, u=16, v=10); ball(t*.28, H+Vector((q*t*1.06, -t*.08, t*.02)), 'rosep', sq=(.75, .35, 1), out=0, u=12, v=8); ball(t*.50, H+Vector((q*t*.32, -t*.58, t*.12)), v, sq=(.95, .75, 1.), out=0, u=18, v=12)
    ball(t*.60, H+Vector((0, -t*.62, -t*.34)), v, sq=(1.15, .72, .72), out=0, u=20, v=12); oeil2(H, t, .33, -1.0, .16, .22); [ball(t*.05, H+Vector((q*t*.10, -t*1.05, -t*.20)), 'charb', out=0, u=8, v=6) for q in (-1, 1)]; sourire(H, t, 'tissur', .34, -.98, -.42, .045); [tube([H+Vector((q*t*.05, 0, t*.92)), H+Vector((q*t*.16, -.02, t*1.22))], [t*.10, t*.02], c, seg=6, out=.008) for q in (-1, 0, 1)]
    if banane_: banane(A+Vector((.02*s, -.04*s, .10*s)), .36*s, .2, .2)
    tete(H); return H, t
def b_v06singe(k):
    sol(k)
    if k == 2: cyl(.44, .40, .22, (0, .02, .08), 'bois', seg=14, bev=.02); cyl(.37, .37, .01, (0, .02, .30), 'boisc', seg=14, bev=0, out=0); singe(0, .02, .30, 1.0); banane((-.62, -.42, .12), .30, .5); touffe(.66, -.36, .08, 4, .28, -2., -.2)
    else:
        cyl(.50, .44, .24, (0, .02, .08), 'or', seg=16, bev=.02); cyl(.40, .40, .02, (0, .02, .32), 'tissur', seg=16, bev=0, out=0); [ball(.045, (.475*cos(a), .02+.475*sin(a), .20), 'jade' if i % 2 else 'rubis', out=.007, u=10, v=8) for i, a in enumerate([-pi+pi*(i+.5)/7 for i in range(7)])]
        H, t = singe(0, .02, .33, 1.08); couronne((0, 0, H.z+t*.74), .18, .20, 'or', 6); palmier((-.62, .46, .06), 1.45, 1.0, False); [banane((-.52+.12*cos(a), .40+.10*sin(a), 1.34), .26, a, .9) for a in (-2.2, -1.57, -.9)]
        for i, (x, y) in enumerate(((.60, -.44), (.72, -.36), (.66, -.54), (-.56, -.52))): banane((x, y, .13+.05*(i % 2)), .32, .5*i)
        touffe(.74, .16, .08, 5, .38, -1.8, .6); touffe(-.80, -.14, .08, 4, .30, -3.4, -1.6)
def b_v06fleur(k):
    sol(k)
    if k == 2: tube(courbe([(0, .10, .08), (.05, .10, .50), (0, .02, .92)], 6), .055, 'feuilf', seg=10); feuille(0, .10, .30, -2.7, .62, .17, .30, 'feuil'); feuille(0, .10, .24, -.35, .60, .16, .26, 'feuil'); grande_fleur((0, -.04, 1.04), .62, 'i_rose', 'tissur'); touffe(-.52, -.44, .08, 4, .26); touffe(.56, -.40, .08, 4, .24)
    else:
        tube(courbe([(0, .16, .08), (.06, .16, .60), (0, .06, 1.12)], 6), .065, 'feuilf', seg=10); feuille(0, .16, .40, -2.8, .74, .20, .36, 'feuil'); feuille(0, .16, .34, -.30, .74, .20, .32, 'feuil'); grande_fleur((0, .02, 1.28), .72, 'i_rose', 'tissur', coeur='or')
        for x, y, zz, r_, c, c2 in ((-.58, -.22, .56, .36, 'i_orange', 'i_rouge'), (.60, -.24, .50, .34, 'i_violet', 'i_rose')): tube([(x*.8, y+.12, .08), (x, y+.06, zz)], .035, 'feuilf', seg=8); grande_fleur((x, y, zz+.05), r_, c, c2); feuille(x*.8, y+.12, .16, -1.57+(1.3 if x > 0 else -1.3), .34, .09, .16, 'feuilc')
        [papillon(p, .17, c, q) for p, c, q in (((-.72, -.30, 1.30), 'i_cyan', .4), ((.76, -.20, 1.12), 'i_jaune', -.4))]; fleurs(((-.24, -.66), (.24, -.70), (0, -.80)), ('i_jaune', 'blanc', 'i_cyan'), .075, .05); [ball(.05, (x, -.74, .60), 'lampe', out=.006) for x in ()]
def perroquet(x, y, z, s=1., ouvre=0, c='i_rouge', ail='i_bleu', ventre='i_jaune', bout='i_jaune'):
    for q, m in ((-.10, ail), (.10, ail), (0, c)): ball(.12*s, (x+q*s, y+.20*s, z-.06*s), m, sq=(.62, .40, 2.9), rot=(-.16, q*.9, 0), out=.010, u=14, v=10)
    H, t = oiseau(z, s, c, ventre, 'charb', ail, r=.33, tete=.27, pat='gresf', x=x, y=y, becl=.20, ouvre=ouvre)
    for q in (-1, 1): ball(t*.42, H+Vector((q*t*.42, -t*.66, t*.04)), 'blanc', sq=(1, .5, 1.1), out=0, u=14, v=10); ball(.15*s, (x+q*(.33+ouvre*.38)*s, y-.02*s, z+(.34+ouvre*.04)*s), bout, sq=(.30, .70, 1.0), rot=(0, q*(-.22-ouvre*.9), 0), out=.009, u=14, v=10)
    oeil2(H, t, .42, -.92, .10, .22); ball(t*.30, H+Vector((0, -t*.98, -t*.10)), 'charb', sq=(.9, 1.1, .9), out=.010, u=14, v=10); cyl(t*.24, .01, t*.42, H+Vector((0, -t*1.20, -t*.12)), 'charb', rot=(pi-.25, 0, 0), seg=12, bev=0, out=.009)
    for i, q in enumerate((-.10, 0, .10)): tube(courbe([H+Vector((q*s, 0, t*.85)), H+Vector((q*1.6*s, .06*s, t*1.35)), H+Vector((q*2.4*s, .16*s, t*1.45))], 4), [.030*s*(1.1-i_/10) for i_ in range(9)], bout, seg=8, out=.008)
    tete(H); return H, t
def b_v06perroquet(k):
    sol(k); c = 'bois' if k == 2 else 'or'
    if k == 2: tube([(0, .06, .08), (0, .06, .56)], .06, c, seg=12); tube([(-.56, .04, .56), (.56, .04, .60)], .055, c, seg=12); [ball(.075, (s*.58, .04, .56+.02*(s+1)), c, out=.010) for s in (-1, 1)]; perroquet(0, 0, .60, 1.); pot(.60, -.44, .06, .9, 'terre', 'feuil'); touffe(-.62, -.38, .08, 5, .30, -3.2, -1.2)
    else:
        tube([(-.72, .10, .08), (-.72, .10, 1.10)], .050, 'boisf', seg=12); tube([(.72, .10, .08), (.72, .10, 1.10)], .050, 'boisf', seg=12); tube([(.72*cos(a), .10, 1.10+.72*sin(a)) for a in [pi*i/24 for i in range(25)]], .045, c, seg=12); tube([(-.74, .06, .56), (.74, .06, .56)], .055, c, seg=12)
        for a in (.5, 1.05, 2.1, 2.65): fleur((.72*cos(a), .04, 1.10+.72*sin(a)), ('i_rose', 'i_jaune')[int(a*2) % 2], .10, (1.3, 0, 0)); feuille(.72*cos(a), .06, 1.08+.72*sin(a), a-1.6, .26, .07, .08)
        perroquet(0, 0, .60, 1.12, .5); perroquet(-.50, -.14, .59, .46, 0, 'i_vert', 'i_vertf', 'i_vertc', 'i_rouge'); perroquet(.52, -.14, .59, .46, 0, 'i_cyan', 'i_bleu', 'blanc', 'i_jaune'); touffe(-.70, -.40, .08, 5, .32, -3.2, -1.2); touffe(.70, -.40, .08, 5, .32, -1.9, .1); [ball(.09, (x, -.62, .15), c_, out=.010) for x, c_ in ((-.10, 'i_orange'), (.08, 'i_rouge'))]; ball(.09, (-.01, -.56, .26), 'i_vert', out=.010)
def b_v06temple(k):
    sol(k, .98); z = .08; T = ((1.46, .22), (1.12, .22), (.80, .22)); c = 'pierre'
    for i, (w, h_) in enumerate(T): box((w, w*.86, h_), (0, .12, z+h_/2), c if i % 2 == 0 else 'pierref', bev=.025); box((w+.05, w*.86+.05, .05), (0, .12, z+h_-.01), 'pierref' if k == 2 else 'jade', bev=.01, out=.010); z += h_
    for j in range(9): y = -.78+.068*j; hh = .076*(j+1); box((.36, .085, hh), (0, y, .07+hh/2), 'gresc', bev=.006, out=.009)
    for s in (-1, 1): a = math.atan2(.66, .60); box((.08, .92, .09), (s*.22, -.50, .45), 'pierref' if k == 2 else 'or', rot=(a, 0, 0), bev=.012, out=.010)
    h_ = .36 if k == 2 else .42; box((.56, .48, h_), (0, .12, z+h_/2), c, bev=.02); arche((0, -.125, z), .22, .28, 'pierref' if k == 2 else 'or', 'nuitf'); r = .50; zz = z+h_
    if k == 2: lathe([(r*1.02, 0), (r*.98, .06), (r*.56, .20), (r*.50, .20), (r*.46, .30), (0, .30)], 'terre', (0, .12, zz), (0, 0, pi/4), seg=4, angle=30); touffe(-.70, -.46, .07, 5, .30, -3.2, -1.2); touffe(.72, -.44, .07, 5, .28, -1.9, .1)
    else:
        lathe([(r*1.06, 0), (r*1.02, .07), (r*.58, .20), (r*.54, .20), (r*.50, .30), (r*.26, .38), (0, .38)], 'or', (0, .12, zz), (0, 0, pi/4), seg=4, angle=30); gemme((0, .12, zz+.42), .13, 'emer'); [ball(.05, (s*.16, -.135, z+.34), 'rubis', out=.007) for s in (-1, 1)]
        for s in (-1, 1): torche(s*.42, -.74, .56); cyl(.12, .11, .30, (s*.60, -.42, .28), 'pierref', seg=10, bev=.01); ball(.12, (s*.60, -.42, .66), 'pierref', sq=(1, 1, 1.05), out=.012); [ball(.030, (s*.60+q*.045, -.525, .68), 'jade', out=.004, u=8, v=6) for q in (-1, 1)]
        for x, y0, l in ((-.52, -.36, .30), (.40, -.36, .22), (-.30, -.22, .26)): tube(courbe([(x, y0+.02, .34 if abs(x) > .45 else .55), (x+.02, y0-.03, .22 if abs(x) > .45 else .44), (x-.02, y0-.05, .08 if abs(x) > .45 else .30)], 4), .018, 'feuilf', seg=6, out=.007); [ball(.05, (x+.03*(-1)**i, y0-.05, (.30 if abs(x) > .45 else .52)-.09*i), 'feuil', sq=(1, .5, .7), out=.007, u=10, v=6) for i in range(3)]
        touffe(-.80, -.30, .07, 5, .32, -3.2, -1.4); touffe(.80, -.30, .07, 5, .32, -1.7, .1)
