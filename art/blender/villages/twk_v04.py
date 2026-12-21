import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {4: ('v04tente', 'v04chameau', 'v04amphore', 'v04cactus', 'v04palais')}
YAW = dict(v04tente=-24, v04chameau=-28, v04amphore=0, v04cactus=0, v04palais=-14)
OPT = dict(v04tente=dict(pen=13, feu=True, coupe='boisf'), v04chameau=dict(vivant=True), v04amphore=dict(pen=14, coupe='terre'), v04cactus=dict(pen=14, coupe='cactusc'), v04palais=dict(pen=6, coupe='gresf'))
def b_v04tente(k):
    dune(.98)
    if k == 2: tente(1.32, 1.06, 1.02, 'toile', 'tissur', (0, .10, .07)); tapis(.0, -.66, .085, .46, .34, pi/2); pot(-.72, -.38, .05, .9); pot(.74, -.30, .05, .8, 'gres'); pot(.60, -.52, .04, .6)
    else:
        x, y, z = 0, .08, .07; raye([(0, 0), (.66, 0), (.62, .52)], ('toile', 'tissuv'), 8, (x, y, z)); raye([(.76, .46), (.78, .52), (.50, .74), (.20, 1.02), (.04, 1.30)], ('tissuv', 'toile'), 8, (x, y, z), angle=40); [ball(.075, (x+.76*cos(a), y+.76*sin(a), z+.45), 'or', sq=(1, 1, .7), out=.008, u=10, v=6) for a in [2*pi*(i+.5)/16 for i in range(16)]]
        bulbe((x, y, z+1.24), .085, 'or', .20); arche((x, y-.60, z), .34, .46, 'or', 'nuitf'); [flanc(x+s*.50, y-.20, z+.60, .72, 'tissur', .24) for s in (-1, 1)]
        tapis(0, -.74, .075, .50, .40, pi/2, 'tissub'); feu_camp(.60, -.62, .04, .72); pot(-.60, -.52, .05, 1., 'or'); pot(-.78, -.30, .05, .8); ball(.12, (-.34, -.78, .10), 'tissur', sq=(1.2, .9, .55), out=.010); ball(.11, (-.42, -.66, .12), 'i_jaune', sq=(1.2, .9, .55), out=.010); [ball(.06, (s*.32, -.62, .66), 'lampe', out=.009) for s in (-1, 1)]
def b_v04chameau(k):
    dune(.98); q = quad(.06, L=.38, r=.26, hl=.46, c='poil', cou=(.30, .40), ct=.095, tete=.165, mus=(.12, 1.35), cm='poilc', ore='long', queue='fine', sab='poilb', jb=.060, crin=None); tete(q['h']); z = q['zc']; ball(.21, (-.04, 0, z+.23), 'poil', sq=(1.05, .85, 1.05)); ball(.09, q['h']+Vector((-.02, 0, .15)), 'poilb', sq=(1, 1, .7), out=.009)
    if k == 2: selle(q, 'tissur', 'or', .20)
    else:
        selle(q, 'tissuv', 'or', .30); ball(.14, (-.04, 0, z+.44), 'tissur', sq=(1.35, 1.3, .6)); anneau(.17, z+.42, .024, 'or', loc=(-.04, 0)); [ball(.035, (-.04+.24*cos(a), .27*sin(a), z-.10), 'or', out=.006) for a in (-2.4, -2.0, -1.57, -1.14, -.74)]
        for s in (-1, 1): box((.26, .16, .24), (-.22, s*.33, z-.02), 'boisc', bev=.02); box((.27, .17, .05), (-.22, s*.33, z+.02), 'or', bev=.01, out=.007)
        m = q['m']; tube([m+Vector((-.02, .135*cos(a), .115*sin(a))) for a in [2*pi*i/18 for i in range(18)]], .016, 'or', closed=True, seg=6, out=.006); H = q['h']; tube([H+Vector((.05, .165*cos(a), .165*sin(a))) for a in [2*pi*i/18 for i in range(18)]], .016, 'or', closed=True, seg=6, out=.006); ball(.05, H+Vector((.10, 0, .17)), 'rubis', out=.007)
        palmier((-.62, .52, .04), 1.35, .92); flanc(.74, .42, .04, 1.0, 'tissur', .24); pot(.58, -.66, .04, .8, 'or')
    roc((-.70, -.50, .06), .11, 'gres'); roc((.80, -.12, .05), .09, 'gres'); herbe(-.56, -.62, .05, .9)
def b_v04amphore(k):
    dune(.98); cyl(.52, .48, .16, (0, 0, .05), 'gres', seg=8, bev=.02); z = .21
    if k == 2: cyl(.36, .34, .08, (0, 0, z), 'gresf', seg=8, bev=.015); amphore((0, 0, z+.08), 1.16)
    else:
        anneau(.48, z, .024, 'or'); cyl(.38, .36, .10, (0, 0, z), 'or', seg=8, bev=.015); amphore((0, 0, z+.10), 1.30, 'tuileb', 'or', 'or'); [ball(.045, (.475*cos(a), .475*sin(a), z+.10+.78), 'rubis' if i % 2 else 'jade', out=.007) for i, a in enumerate([2*pi*i/10 for i in range(10)])]
        amphore((-.66, -.28, .05), .56, 'terre', 'or', 'creme'); amphore((.66, -.24, .05), .50, 'jade', 'or', 'creme'); tas_or((.40, -.62, .05), .22, 12); tas_or((-.30, -.68, .04), .15, 9, False); palmier((.70, .46, .04), 1.0, .78)
    roc((-.80, .10, .05), .10, 'gres'); roc((.62, .20, .05), .09, 'gres'); herbe(-.62, -.56, .04, .8)
def cact(x, y, z, H, r, bras=(), fl=True):
    raye([(0, 0), (r*.90, 0), (r, H*.18), (r, H*.78), (r*.80, H*.92), (r*.40, H*.99), (0, H)], ('cactus',), 9, (x, y, z), sub=3, gonfle=.13, angle=70)
    for s, a, b, l in bras:
        P = courbe([(x+s*r*.6, y, z+H*a), (x+s*(r+.18*b), y, z+H*a+.02), (x+s*(r+.24*b), y, z+H*a+.14), (x+s*(r+.24*b), y, z+H*a+.14+l)], 5); tube(P, r*.52, 'cactus', seg=12); ball(r*.53, P[-1], 'cactus', out=.012)
        if fl: fleur((P[-1].x, y-.02, P[-1].z+r*.46), 'i_rose', r*.42, (.5, 0, 0))
    for i in range(16): a = -pi+pi*((i*.618) % 1); w = z+H*(.12+.74*((i*.37) % 1)); p = Vector((x+r*1.06*cos(a), y+r*1.06*sin(a), w)); tube([p, p+Vector((cos(a), sin(a), .15))*.055], [.012, .001], 'creme', seg=5, out=0)
def b_v04cactus(k):
    dune(.98)
    if k == 2: cact(0, .05, .06, 1.30, .22, ((-1, .40, 1.1, .26), (1, .30, 1.2, .42))); fleur((0, .02, 1.40), 'i_rose', .11, (.5, 0, 0)); cact(.58, -.36, .04, .34, .13, (), False)
    else:
        lathe([(0, 0), (.36, 0), (.46, .30), (.50, .30), (.50, .40), (.43, .40), (0, .34)], 'terre', (0, .04, .05), seg=28); anneau(.445, .30, .026, 'or', loc=(0, .04)); [poly([(-.06, 0), (.06, 0), (0, .11)], .015, 'or', (.415*cos(a), .04+.415*sin(a), .14), (pi/2+.2, 0, a+pi/2), out=0) for a in [2*pi*i/12 for i in range(12)]]
        cact(0, .04, .36, 1.52, .23, ((-1, .28, 1.5, .52), (1, .22, 1.4, .34), (1, .56, .9, .26))); fleur((0, .0, 1.92), 'i_rose', .15, (.5, 0, 0)); [fleur((x, -.20, zz), c, .065, (1.3, 0, 0)) for x, zz, c in ((-.08, 1.35, 'i_jaune'), (.10, 1.02, 'i_rose'), (-.05, .78, 'i_jaune'))]
        cact(-.68, -.34, .04, .46, .15, (), False); fleur((-.68, -.36, .52), 'i_jaune', .08, (.5, 0, 0)); cact(.70, -.40, .04, .34, .15, (), False); fleur((.70, -.42, .40), 'i_rose', .08, (.5, 0, 0)); [flanc(s*.80, .24, .04, .92, c, .22) for s, c in ((-1, 'tissur'), (1, 'tissub'))]
    roc((-.40, -.70, .05), .10, 'gres'); roc((.30, -.74, .04), .08, 'gres'); herbe(.52, -.66, .04, .8)
def minaret(x, y, z, H, r, c='gresc', d='turq'):
    cyl(r*1.15, r*1.0, H*.66, (x, y, z), c, seg=16, bev=.01); cyl(r*1.45, r*1.45, .05, (x, y, z+H*.66), 'or', seg=16, bev=.01, out=.010); cyl(r*.80, r*.76, H*.18, (x, y, z+H*.66+.05), c, seg=16, bev=.008); bulbe((x, y, z+H*.84+.04), r*1.0, d, r*2.0)
    for i in range(2): box((r*.5, .02, r*1.0), (x, y-r*1.05, z+H*(.24+.24*i)), 'nuitf', bev=0, out=.006)
def b_v04palais(k):
    c, d = ('gresc', 'turq') if k == 2 else ('platre', 'or'); box((1.66, 1.10, .12), (0, .04, .06), 'gres', bev=.02); marches(2, .50, -.51, 0, .11, .06, 'gresc')
    h_ = .50 if k == 2 else .58; box((1.02, .70, h_), (0, .10, .12+h_/2), c, bev=.02); box((1.08, .76, .06), (0, .10, .12+h_), 'or' if k == 3 else 'gresf', bev=.012); z = .15+h_; cyl(.36, .36, .14, (0, .10, z), c, seg=24); [box((.07, .02, .08), (.36*cos(a), .10+.36*sin(a), z+.08), 'nuitf', rot=(0, 0, a+pi/2), bev=0, out=0) for a in [-pi+pi*(i+.5)/6 for i in range(6)]]; bulbe((0, .10, z+.13), .37, d, .66)
    arche((0, -.26, .12), .28, .44, 'or' if k == 3 else 'gresf', 'nuitf')
    for x in (-.34, .34): arche((x, -.26, .24), .13, .24, 'gresf', 'lampe' if k == 3 else 'nuitf')
    for x in (-.68, .68): minaret(x, -.12 if k == 3 else .10, .12, 1.18 if k == 2 else 1.44, .115, c, d)
    if k == 3:
        for x in (-.60, .60): bulbe((x*.56, .10, z-.02), .13, 'turq', .26)
        for x in (-.70, .70): pot(x, -.62, 0, .8, 'or', 'feuil')
        for x in (-.44, .44): lampadaire(x, -.60, .34, 'or', 0)
        [flanc(x, .30, .12+h_, .52, 'tissur', .20) for x in (-.44, .44)]
    else: palmier((.78, -.44, 0), .72, .60)
