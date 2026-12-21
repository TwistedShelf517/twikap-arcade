import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {15: ('v15pagode', 'v15poupees', 'v15cerisier', 'v15dragon', 'v15sushi')}
YAW = dict(v15pagode=-24, v15poupees=-8, v15cerisier=0, v15dragon=0, v15sushi=-18)
OPT = dict(v15pagode=dict(pen=7, feu=True), v15poupees=dict(vivant=True), v15cerisier=dict(pen=12), v15dragon=dict(vivant=True), v15sushi=dict(pen=12, coupe='blanc'))
def cerisier(x, y, z, H, r):
    P = courbe([(x, y, z), (x-.06*H, y, z+H*.30), (x+.05*H, y, z+H*.55), (x, y, z+H*.75)], 4); tube(P, [.10*H*(1.1-.05*i) for i in range(len(P))], 'boisf', seg=10); [tube([P[6], (x+s*r*.8, y, z+H*.80)], [.05*H, .025*H], 'boisf', seg=8) for s in (-1, 1)]
    for i, (a, b, c, k) in enumerate(((0, 0, .98, .62), (-.72, .02, .82, .50), (.72, 0, .86, .50), (.30, -.36, .80, .44), (-.34, -.34, .86, .44), (0, .1, 1.22, .42))): ball(r*k, (x+a*r, y+b*r, z+H*c), 'ceris' if i % 2 == 0 else 'cerisf', u=18, v=12)
def lanterne(x, y, z=.08, s=1.): cyl(.09*s, .07*s, .10*s, (x, y, z), 'pierre', seg=8, bev=.008); cyl(.04*s, .04*s, .16*s, (x, y, z+.10*s), 'pierre', seg=8, bev=0); box((.16*s, .16*s, .13*s), (x, y, z+.32*s), 'lampe', bev=.01); lathe([(.17*s, 0), (.10*s, .06*s), (.02*s, .12*s), (0, .13*s)], 'pierref', (x, y, z+.385*s), (0, 0, pi/4), seg=4)
def b_v15pagode(k):
    calme(.02); rond(k, r=.98); cyl(.66, .60, .16, (0, .04, .08), 'pierre', seg=8, bev=.02); z = pagode(0, .04, .24, 1.04, 2 if k == 2 else 3, 'creme' if k == 2 else 'blanc', 'tuileb' if k == 2 else 'tissur', .30, .75, 'boisf' if k == 2 else 'or'); arche((0, -.35, .24), .22, .26, 'tissur', 'nuitf', rond=True); lathe([(0, 0), (.05, 0), (.03, .10), (.05, .14), (0, .28)], 'or', (0, .04, z-.02), seg=12); marches(2, .34, -.58, .06, .10, .06, 'pierre')
    if k == 2: cerisier(.74, .30, .06, .74, .26)
    else: cerisier(-.76, .30, .06, .86, .30); cerisier(.78, .28, .06, .80, .28); [lanterne(s*.50, -.68) for s in (-1, 1)]; [ball(.07, (s*.52, -.44, .72), 'i_rouge', sq=(1, 1, 1.2), out=.009) for s in (-1, 1)]
def poupee(x, y, z, s, robe, ob, cheveux='encre', dame=True):
    H, t = perso(z, s, robe=robe, tete=.27, x=x, y=y, bras=((-.20, -.24, .36), (.20, -.24, .36))); ball(t*1.05, H+Vector((0, t*.18, t*.12)), cheveux, sq=(1.04, .92, 1.), out=.010); ball(t*.60, H+Vector((0, -t*.40, t*.72)), cheveux, sq=(1.25, .8, .42), out=0); anneau(.20*s, z+.44*s, .055*s, ob, loc=(x, y)); [poly([(0, 0), (q*.10*s, .16*s), (0, .20*s)][::q], .02, ob, (x, y-.16*s, z+.46*s), (pi/2-.3, 0, 0), out=.006) for q in (-1, 1)]
    if dame: [ball(t*.42, H+Vector((q*t*.62, 0, t*.78)), cheveux, out=.009) for q in (-1, 1)]; fleur(H+Vector((t*.55, -t*.62, t*.72)), 'i_rose', t*.26, (1.2, 0, 0)); tube([H+Vector((-t*.9, 0, t*1.05)), H+Vector((t*.9, 0, t*1.15))], t*.05, 'or', seg=6, out=.006)
    else: cyl(t*.42, t*.36, t*.40, H+Vector((0, .02, t*.86)), 'nuit', seg=14, bev=.01); lame([H+Vector((0, .04, t*1.1)), H+Vector((0, .08, t*1.6)), H+Vector((0, .06, t*2.0))], [t*.12, t*.16, t*.05], (1, 0, 0), 'nuit')
    tete(H); return H, t
def b_v15poupees(k):
    rond(k)
    if k == 2: box((1.36, .72, .16), (0, .02, .16), 'tissur', bev=.02); poupee(-.32, .02, .24, .92, 'i_bleu', 'i_jaune', dame=False); poupee(.34, 0, .24, .92, 'i_rose', 'i_jaune')
    else:
        box((1.56, .90, .14), (0, .04, .15), 'or', bev=.02); box((1.48, .84, .14), (0, .06, .27), 'tissur', bev=.02); [box((.40, .04, 1.30), (-.62+.41*i, .46-.04*(i % 2), .98), 'or', rot=(0, 0, .22*(-1)**i), bev=.01) for i in range(4)]; poupee(-.34, .06, .34, 1.12, 'saphir', 'or', dame=False); poupee(.36, .04, .34, 1.12, 'i_rouge', 'or'); [lanterne(s*.80, -.44, .06, 1.1) for s in (-1, 1)]; cerisier(-.84, .30, .06, .60, .20); [ball(.055, (x, -.56, .14), c, out=.008) for x, c in ((-.10, 'i_rose'), (.02, 'blanc'), (.14, 'i_vert'))]
def b_v15cerisier(k):
    rond(k)
    if k == 2: cerisier(0, .06, .08, 1.36, .62); [ball(.03, (x, y, .11), 'cerisf', sq=(1.3, 1, .3), out=0, u=8, v=6) for x, y in ((-.4, -.5), (.3, -.6), (.55, -.3), (-.1, -.7))]
    else: cerisier(0, .12, .08, 1.38, .72); lathe([(0, 0), (.36, 0), (.38, .04), (0, .04)], 'eau', (.46, -.46, .07), seg=26); box((.60, .22, .05), (.40, -.42, .22), 'tissur', rot=(0, 0, -.5), bev=.01); [box((.05, .24, .12), (.40+q*.26, -.42-q*.14, .16), 'tissur', rot=(0, 0, -.5), bev=0) for q in (-1, 1)]; lanterne(-.60, -.40, .07, 1.3); [ball(.055, (x, y, z), 'i_rouge', sq=(1, 1, 1.25), out=.008) for x, y, z in ((-.50, -.26, .86), (.50, -.28, .88), (.0, -.46, .84))]; [ball(.03, (x, y, .11), 'cerisf', sq=(1.3, 1, .3), out=0, u=8, v=6) for x, y in ((-.3, -.6), (-.1, -.74), (-.78, -.1), (.1, -.5))]
def b_v15dragon(k):
    rond(k); c, v = ('i_vert', 'i_jaune') if k == 2 else ('i_rouge', 'or'); s = 1. if k == 2 else 1.14
    P = courbe([(.62*s, .40, .16), (.10*s, .56, .22), (-.52*s, .34, .26), (-.56*s, -.10, .32), (-.06*s, -.26, .40), (.46*s, -.06, .52), (.42*s, .20, .84), (.04*s, .16, 1.08*s), (-.06*s, -.10, 1.30*s)], 7); tube2(P, lambda t: .165*s*min(1, .12+t*2.6), [c], seg=16); [cyl(.055*s, .003, .13*s, P[i]+Vector((0, 0, .14*s)), v, seg=8, bev=0, out=.008) for i in range(8, len(P)-6, 5)]
    H = P[-1]; t = .25*s; ball(t, H, c, sq=(1.05, 1.0, .88)); ball(t*.62, H+Vector((0, -t*.80, -t*.22)), c, sq=(1.1, 1., .68)); oeil2(H, t, .46, -.62, .46, .28); [ball(t*.08, H+Vector((q*t*.24, -t*1.36, -t*.06)), 'charb', out=0, u=8, v=6) for q in (-1, 1)]
    for q in (-1, 1): tube(courbe([H+Vector((q*t*.5, 0, t*.7)), H+Vector((q*t*.9, .02, t*1.3)), H+Vector((q*t*.8, .04, t*1.9))], 3), [t*.16, t*.15, t*.13, t*.11, t*.09, t*.06, t*.02], v, seg=8, out=.008); tube(courbe([H+Vector((q*t*.5, -t*1.2, -t*.2)), H+Vector((q*t*1.3, -t*1.3, 0)), H+Vector((q*t*1.8, -t*1.0, t*.5))], 4), t*.045, v, seg=6, out=.006); ball(t*.42, H+Vector((q*t*1.05, t*.2, t*.1)), v, sq=(1, .4, .8), out=.009)
    tete(H)
    if k == 3: ball(.13, (-.30, -.52, .22), 'n_jaune', out=.010); flamme(H+Vector((0, -t*1.5, -t*.3)), .5, 'lave', 'lavef', rot=(1.7, 0, 0)); [nuage((x, y, z), .36, 'blanc') for x, y, z in ((-.72, -.20, .22), (.70, -.40, .20))]; [lanterne(q*.80, .30, .06) for q in (-1, 1)]; tas_or((.20, -.66, .07), .16, 9, False)
def b_v15sushi(k):
    rond(k); box((1.40, .86, .10), (0, 0, .20), 'boisc', bev=.02); [box((.12, .80, .10), (q*.48, 0, .11), 'boisf', bev=.01) for q in (-1, 1)]
    def nig(x, y, z, s, c, r='blanc'): ball(.24*s, (x, y, z+.12*s), 'blanc', sq=(1.35, .80, .62)); box((.66*s, .36*s, .10*s), (x, y, z+.27*s), c, bev=.045*s); [box((.03*s, .37*s, .012), (x+q*.13*s, y, z+.325*s), r, rot=(0, 0, .3), bev=0, out=0) for q in (-1, 0, 1)]
    def maki(x, y, z, s, c): cyl(.20*s, .20*s, .22*s, (x, y, z), 'encre', seg=24, bev=.02*s); cyl(.165*s, .165*s, .012, (x, y, z+.22*s), 'blanc', seg=22, bev=0, out=0); cyl(.075*s, .075*s, .014, (x, y, z+.225*s), c, seg=14, bev=0, out=0)
    if k == 2: nig(-.26, .10, .25, 1.15, 'i_corail'); maki(.42, .16, .25, 1.1, 'i_orange'); maki(.30, -.24, .25, 1., 'i_vert')
    else: nig(-.34, .16, .25, 1.15, 'i_corail'); nig(.24, .20, .25, 1.10, 'i_rouge'); nig(-.04, .18, .60, 1.05, 'i_orange'); maki(-.50, -.26, .25, 1.05, 'i_orange'); maki(-.10, -.28, .25, 1.05, 'i_vert'); maki(.28, -.26, .25, 1.05, 'i_rose'); [tube([(.64+q, -.40, .28), (.50+q, .52, .34)], .020, 'tissur', seg=8) for q in (0, .07)]; [flanc(s*.70, .36, .24, .90, c, .24) for s, c in ((-1, 'tissur'), (1, 'blanc'))]; ball(.09, (.56, -.02, .30), 'i_vertc', sq=(1, 1, .7), out=.009); lanterne(-.80, -.50, .05); lanterne(.84, -.42, .05)
