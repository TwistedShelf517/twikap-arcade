import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_v14.py'), encoding='utf-8').read(), globals())
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_v06.py'), encoding='utf-8').read(), globals())
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_v02.py'), encoding='utf-8').read(), globals())

VIL = {20: ('v20bateau', 'v20tresor', 'v20perroquet', 'v20carte', 'v20ancre')}
YAW = dict(v20bateau=-28, v20tresor=-18, v20perroquet=-10, v20carte=-10, v20ancre=-14)
OPT = dict(v20bateau=dict(pen=12, feu=True, bas=.06), v20tresor=dict(pen=9), v20perroquet=dict(vivant=True), v20carte=dict(pen=12), v20ancre=dict(pen=14, coupe='metalf', cote=-1))
def crane(loc, s, c='blanc', y=-1): L = Vector(loc); ball(.5*s, L, c, sq=(1, .35, .92), out=.006); box((.46*s, .20*s, .30*s), L+Vector((0, 0, -.44*s)), c, bev=.06*s, out=.006); [ball(.13*s, L+Vector((q*.20*s, -.17*s, -.05*s)), 'encre', sq=(1, .4, 1.1), out=0) for q in (-1, 1)]
def b_v20bateau(k):
    eau_(.98); c = coque(1.66, .40, .50, 'brun' if k == 2 else 'nuit', 'boisf', 'boisc', 'boisc', 'or', z=-.06, ck=.50, mur='bois'); z = c['zd'](.2); box((.44, .60, .24), (-.60, 0, z+.10), 'bois', bev=.02); box((.48, .64, .05), (-.60, 0, z+.23), 'or' if k == 3 else 'boisf', bev=.01); H1 = 1.62 if k == 2 else 1.86; V = ('encre',) if k == 3 else ('blanc',)
    tube([(-.10, 0, .20), (-.10, 0, H1)], .036, 'boisf', seg=10); voile(-.08, .72, H1-.18, .92, V, .18, 5); [tube([(-.10, -.48, zz), (-.10, .48, zz)], .024, 'boisf', seg=8) for zz in (.72, H1-.18)]; tube([(.62, 0, z+.10), (1.04, 0, z+.40)], .030, 'boisf', seg=8); poly([(0, 0), (.30, .07), (.26, .18), (.30, .28), (0, .24)], .02, 'encre', (-.09, 0, H1-.06), (pi/2, 0, 0), out=.009); crane((-.02+.06, -.03, H1+.09), .13)
    m = Matrix.Rotation(pi/2, 3, 'Z'); p = Vector((.125, 0, .72+(H1-.90)*.56)); [ball(q, p+Vector((d, a, b)), 'encre' if k == 2 else 'blanc', sq=(.35, 1, w), out=.005) for q, d, a, b, w in ((.15, .0, 0, .05, .95), (.085, .0, 0, -.09, .9))]; [ball(.036, p+Vector((.052, q*.055, .04)), 'blanc' if k == 2 else 'encre', sq=(.4, 1, 1.1), out=0) for q in (-1, 1)]; [tube([p+Vector((.0, -.20, -.20*q)), p+Vector((.0, .20, .0-.20+.20*q+.0))], .018, 'encre' if k == 2 else 'blanc', seg=6, out=0) for q in (1,)]
    [(cyl(.055, .055, .02, CUR['pt'](t, .62, .012), 'or', rot=(pi/2, 0, 0), seg=14, bev=0, out=.006), cyl(.036, .036, .07, CUR['pt'](t, .62, .012), 'charb', rot=(pi/2, 0, 0), seg=12, bev=0, out=.006)) for t in (.22, .38, .54)]
    if k == 3: tube([(.40, 0, .24), (.40, 0, 1.36)], .030, 'boisf', seg=8); voile(.42, .70, 1.26, .62, ('tissur',), .12, 4); coffre((-.56, 0, z+.25), .42, 1.2); [ball(.05, (-.80, q*.24, z+.40), 'lampe', out=.007) for q in (-1, 1)]; flanc(.40, 0, 1.36, .20, 'tissur', .18)
def ile(k): eau_(.98); lathe([(0, .18), (.52, .17), (.72, .12), (.84, .05), (.80, 0), (0, 0)], 'sable', seg=34)
def b_v20tresor(k):
    ile(k)
    if k == 2: coffre((0, .06, .16), 1.30, 0); sac_or((.52, -.34, .12), .34); [piece((x, y, .15), .07, (0, 0, 0), .03, False) for x, y in ((-.44, -.40), (-.30, -.50), (.10, -.52))]
    else: tas_or((0, .10, .14), .72, 34); coffre((-.10, .14, .36), 1.36, .12); [gemme((x, y, zz), q, c, rot=(0, b, 0)) for x, y, zz, q, c, b in ((.50, -.20, .34, .14, 'emer', .3), (-.56, -.16, .30, .13, 'rubis', -.3), (.18, -.44, .30, .10, 'saphir', .2))]; couronne((.52, .26, .44), .17, .20, 'or', 6); epee((-.62, -.34, .20), (-.80, .02, 1.02), .7); palmier((.62, .42, .10), 1.24, .80); crane((-.22, -.58, .24), .22)
def b_v20perroquet(k):
    ile(k)
    if k == 2: tonneau((0, .06, .14), .30, .50); H, t = perroquet(0, 0, .64, 1.02, 0, 'i_vert', 'i_vertf', 'i_jaune', 'i_rouge')
    else: coffre((0, .14, .15), 1.16, 0); H, t = perroquet(0, .02, .84, 1.06, .5, 'i_rouge', 'i_bleu', 'i_jaune', 'i_vert')
    ball(t*.36, H+Vector((t*.40, -t*.86, t*.12)), 'encre', sq=(1, .5, 1), out=.007); tube([H+Vector((t*1.0*cos(a), t*.96*sin(a), t*.28+.10*t*cos(a))) for a in [2*pi*i/24 for i in range(24)]], t*.055, 'encre', closed=True, seg=6, out=0)
    P = [(-1.25, 0), (-.7, .22), (-.42, .70), (0, .84), (.42, .70), (.7, .22), (1.25, 0), (.6, -.14), (-.6, -.14)]; poly([(a*t, b*t) for a, b in P], t*.7, 'nuit' if k == 2 else 'tissur', H+Vector((0, t*.30, t*.70)), (pi/2, 0, 0), bev=.02); crane(H+Vector((0, -t*.44, t*1.12)), t*.42); tete(H)
    if k == 3: [tube([(q*.70, .30, .12), (q*.70, .30, .12+.9)], .03, 'boisf', seg=8) for q in (-1, 1)]; [flanc(q*.70, .30, 1.0, .30, 'encre', .22) for q in (-1, 1)]; tas_or((.46, -.44, .12), .18, 10); tas_or((-.46, -.44, .12), .15, 9, False)
def b_v20carte(k):
    ile(k); s = 1. if k == 2 else 1.22; z = .78 if k == 2 else .92; [tube([(q*.40*s, .22, .12), (q*.30*s, .06, z+.40*s)], .035, 'boisf', seg=8) for q in (-1, 1)]; m0 = len(CUR['list']); box((1.10*s, .035, .80*s), (0, 0, z), 'gresc', bev=.01); [cyl(.055*s, .055*s, 1.16*s, (-.58*s, 0, z+q*.41*s), 'gres', rot=(0, pi/2, 0), seg=16, bev=.01) for q in (-1, 1)]
    ball(.20*s, (.12*s, -.02, z+.06*s), 'vert', sq=(1.3, .06, .85), out=.006); ball(.10*s, (-.32*s, -.02, z-.18*s), 'vert', sq=(1.2, .06, .8), out=.006); [box((.055*s, .02, .018*s), ((-.40+.075*i)*s, -.03, z+(-.10-.12*sin(i*.9)*.5+.0*i)*s+(.02*i*s)), 'tissur', rot=(0, .5*cos(i*.9), 0), bev=0, out=0) for i in range(8)]; [box((.17*s, .02, .040*s), (.26*s, -.045, z+.10*s), 'i_rouge', rot=(0, a, 0), bev=0, out=.005) for a in (.785, -.785)]; etoile((.40*s, -.02, z-.24*s), .09*s, 'or', .02, out=.005); tourne(CUR['list'][m0:], (0, 0, z), (-14, 0, 0))
    if k == 2: roc((.60, -.26, .14), .10)
    else: coffre((-.44, -.46, .13), .56, .3); epee((.62, -.40, .16), (.50, -.20, .92), .6); palmier((.70, .40, .10), 1.30, .80); crane((.22, -.56, .22), .20); tas_or((-.04, -.60, .10), .14, 8); [ball(.055, (q*.60, -.06, z+.62), 'lampe', out=.007) for q in (-1, 1)]
def b_v20ancre(k):
    ile(k); m0 = len(CUR['list']); b_v02ancre(2); [enleve([o]) for o in list(CUR['list'][m0:]) if o.name.startswith('cyl') and max(o.dimensions) > .9]; crane((0, -.10, .86), .24)
    if k == 3: coffre((-.52, -.44, .14), .54, .3); tas_or((.50, -.44, .12), .20, 11); [flanc(q*.74, .28, .10, 1.20, 'encre', .28) for q in (-1, 1)]; tonneau((.66, .06, .12), .15, .34); epee((-.70, .0, .16), (-.60, .10, .98), .6); etoile((0, -.10, .50), .12, 'or', .04, out=.007)
