import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {16: ('v16pyramide', 'v16chameau', 'v16jarre', 'v16oeil', 'v16serpent')}
YAW = dict(v16pyramide=-24, v16chameau=-28, v16jarre=0, v16oeil=-8, v16serpent=0)
OPT = dict(v16pyramide=dict(pen=3, coupe='gresf', bas=.05), v16chameau=dict(vivant=True), v16jarre=dict(pen=13, coupe='terre'), v16oeil=dict(pen=12, coupe='gresf'), v16serpent=dict(vivant=True))
def pyra(x, y, z, W, H, n, c='gres', c2='gresc', top=None):
    for i in range(n): w = W*(1-i/n); box((w, w, H/n*1.02), (x, y, z+H*(i+.5)/n), (top or c) if i == n-1 and top else c if i % 2 == 0 else c2, bev=.012)
def b_v16pyramide(k):
    dune(.99)
    if k == 2: pyra(0, .08, .05, 1.36, 1.10, 7); arche((0, -.60, .05), .22, .28, 'gresc', 'nuitf'); palmier((.70, -.42, .04), .62, .55, False)
    else: pyra(-.06, .12, .05, 1.36, 1.42, 9, top='or'); pyra(.68, .34, .05, .60, .62, 5, 'gresf', 'gres', 'or'); pyra(-.06, .12, 1.34, .24, .26, 2, 'or', 'or'); arche((-.06, -.565, .05), .24, .32, 'or', 'lampe'); [(box((.12, .12, .62), (x, -.70, .36), 'gresc', bev=.01, taper=.7), lathe([(.06, 0), (0, .12)], 'or', (x, -.70, .67), (0, 0, pi/4), seg=4)) for x in (-.40, .30)]; palmier((-.82, -.12, .04), .92, .62); [torche(x, -.80, .30) for x in (-.18, .10)]; tas_or((.62, -.52, .05), .16, 9)
def b_v16chameau(k):
    dune(.98); q = quad(.06, L=.42, r=.26, hl=.46, c='poilr', cou=(.28, .40), ct=.095, tete=.165, mus=(.12, 1.35), cm='poilc', ore='long', queue='fine', sab='poilb', jb=.060); z = q['zc']; tete(q['h']); [ball(.17, (x, 0, z+.24), 'poilr', sq=(.95, .85, 1.15)) for x in (-.24, .16)]; ball(.09, q['h']+Vector((-.02, 0, .15)), 'poilb', sq=(1, 1, .7), out=.009)
    if k == 2: selle(q, 'tuileb', 'or', .10); roc((-.70, -.46, .06), .10, 'gres')
    else: selle(q, 'saphir', 'or', .16); bride(q); [box((.24, .16, .24), (-.30, s*.33, z-.02), 'or', bev=.02) for s in (-1, 1)]; ball(.10, (-.04, 0, z+.34), 'tissur', sq=(1.1, 1.3, .7)); H = q['h']; lathe([(.10, 0), (.12, .12), (.07, .20), (0, .22)], 'saphir', H+Vector((0, 0, .13)), seg=16); anneau(.105, H.z+.15, .022, 'or', loc=(H.x, H.y)); pyra(-.62, .56, .04, .50, .50, 4, top='or'); palmier((.62, .56, .04), 1.10, .72); amphore((-.62, -.50, .04), .36); flanc(-.86, .10, .04, .90, 'saphir', .24)
def b_v16jarre(k):
    dune(.98); cyl(.50, .46, .16, (0, 0, .05), 'gres', seg=8, bev=.02)
    def canope(x, y, z, s, c, m, t):
        lathe([(q*s, w*s) for q, w in ((0, 0), (.20, 0), (.28, .20), (.36, .52), (.34, .70), (.22, .80), (0, .80))], c, (x, y, z), seg=28); [anneau(q*s, z+w*s, .028*s, m, loc=(x, y)) for q, w in ((.245, .12), (.35, .60))]; H = Vector((x, y, z+.98*s)); ball(.22*s, H, t, sq=(1, .95, 1)); [cyl(.075*s, 0, .18*s, H+Vector((q*.13*s, .02, .14*s)), t, seg=8, bev=0, out=.009) for q in (-1, 1)]; [ball(.036*s, H+Vector((q*.08*s, -.195*s, .03*s)), 'n_jaune', sq=(1.3, .5, .8), out=.005) for q in (-1, 1)]; ball(.035*s, H+Vector((0, -.215*s, -.06*s)), 'rosep', out=0); anneau(.20*s, z+.80*s, .045*s, m, loc=(x, y)); etoile((x, y-.36*s, z+.40*s), .10*s, m, .02, out=.006)
    if k == 2: canope(0, 0, .21, 1.12, 'terre', 'tuileb', 'encre'); roc((.62, -.40, .06), .10, 'gres')
    else: anneau(.465, .21, .024, 'or'); canope(0, 0, .21, 1.40, 'saphir', 'or', 'encre'); canope(-.64, -.24, .05, .66, 'gresc', 'tissur', 'or'); canope(.64, -.24, .05, .62, 'jade', 'or', 'encre'); tas_or((-.06, -.66, .05), .22, 12); [torche(s*.78, .24, .60) for s in (-1, 1)]
def b_v16oeil(k):
    dune(.98); z = .92 if k == 2 else 1.06; s = 1. if k == 2 else 1.18; c = 'gres' if k == 2 else 'or'; box((.90, .40, .14), (0, .06, .12), 'gresf', bev=.02); box((.50, .28, z-.40), (0, .08, .19+(z-.40)/2), 'gresc', bev=.02, taper=.8); y = -.02
    A = [(.62*s*cos(a), .34*s*sin(a)) for a in [2*pi*i/36 for i in range(36)]]; P = [(x*1.0, w*(1-abs(x/(.62*s))**2.2*.55)) for x, w in A]; poly([(a*1.18, b*1.24) for a, b in P], .16, c, (0, y+.10, z), (pi/2, 0, 0), bev=.03); poly(P, .04, 'blanc', (0, y-.05, z), (pi/2, 0, 0), out=.007); cyl(.22*s, .22*s, .04, (0, y-.08, z), 'tuileb' if k == 2 else 'saphir', rot=(pi/2, 0, 0), seg=28, bev=.005, out=.006); cyl(.11*s, .11*s, .03, (0, y-.11, z), 'encre', rot=(pi/2, 0, 0), seg=22, bev=0, out=0); ball(.045*s, (-.07*s, y-.14, z+.08*s), 'i_blanc', out=0)
    tube(courbe([(-.74*s, y-.02, z+.24*s), (-.30*s, y-.02, z+.52*s), (.30*s, y-.02, z+.52*s), (.76*s, y-.02, z+.24*s)], 6), .055*s, 'encre' if k == 2 else 'saphir', seg=10); tube(courbe([(-.12*s, y-.02, z-.36*s), (-.16*s, y-.02, z-.56*s), (-.40*s, y-.02, z-.66*s), (-.52*s, y-.02, z-.52*s), (-.42*s, y-.02, z-.46*s)], 5), .042*s, c if k == 3 else 'encre', seg=9)
    if k == 3: [torche(s_*.70, -.46, .50) for s_ in (-1, 1)]; [gemme((x, -.70, .05), .10, m) for x, m in ((-.30, 'rubis'), (.0, 'emer'), (.30, 'saphir'))]; palmier((.78, .40, .04), 1.0, .62); pyra(-.74, .46, .04, .44, .44, 4, top='or'); etoile((0, y, z+.72*s), .11, 'or', .04)
def b_v16serpent(k):
    dune(.98); c = ('gresf', 'or') if k == 2 else ('saphir', 'or'); s = 1. if k == 2 else 1.12
    H = serpent([(.60*s, .36, .16), (0, .58, .18), (-.58*s, .22, .20), (-.36*s, -.30, .22), (.30*s, -.36, .26), (.46*s, .06, .38), (.04, .20, .66), (-.02, .04, .98*s), (0, -.10, 1.24*s)], .135*s, c, 1.35); ball(.30*s, H+Vector((0, .10, -.12*s)), c[0], sq=(1.10, .34, 1.15)); [box((.22*s*(1-.1*i), .02, .035), H+Vector((0, -.005, -(.20+.07*i)*s)), c[1], bev=0, out=0) for i in range(3)]; tete(H)
    if k == 2: roc((-.70, -.50, .06), .11, 'gres')
    else: couronne(H+Vector((0, .02, .12)), .13, .16, 'or', 6); amphore((-.72, .34, .04), .50, 'terre', 'or'); tas_or((.02, -.72, .05), .20, 11); [torche(s_*.80, -.16, .54) for s_ in (-1, 1)]; pyra(.72, .52, .04, .44, .46, 4, top='or')
