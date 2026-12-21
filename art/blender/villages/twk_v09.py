import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {9: ('v09ferme', 'v09vache', 'v09tournesol', 'v09tracteur', 'v09coq')}
YAW = dict(v09ferme=-26, v09vache=-28, v09tournesol=0, v09tracteur=-30, v09coq=-14)
OPT = dict(v09ferme=dict(pen=9, feu=True), v09vache=dict(vivant=True), v09tournesol=dict(pen=17, coupe='feuilc'), v09tracteur=dict(pen=10, f=.60, bois='boisc', coupe='metalf'), v09coq=dict(vivant=True))
def sol(k, r=.94): lathe([(0, .10), (r*.82, .10), (r*.96, .07), (r, .02), (r*.98, 0), (0, 0)], 'vert', seg=40)
def b_v09ferme(k):
    sol(k, .98); z = .09; x0 = 0 if k == 2 else -.14; P = [(-.52, 0), (.52, 0), (.52, .52), (.38, .82), (0, 1.02), (-.38, .82), (-.52, .52)]; poly([(a+x0, b) for a, b in P], .94, 'tissur', (0, .52, z), (pi/2, 0, 0), bev=.01); Q = [(-.60, .46), (-.42, .86), (0, 1.08), (.42, .86), (.60, .46)]; pans([(a+x0, b) for a, b in Q], 1.08, .05, z, 'metalf' if k == 2 else 'tuilef'); tube([(x0, -.50, z+1.10), (x0, .60, z+1.10)], .035, 'blanc', seg=8, out=.010)
    y = -.43; box((.54, .04, .50), (x0, y, z+.25), 'blanc', bev=.008, out=.010)
    for s in (-1, 1):
        box((.215, .03, .42), (x0+s*.125, y-.022, z+.23), 'tuilef', bev=.004, out=.007); [box((.44, .02, .035), (x0+s*.125, y-.042, z+.23), 'blanc', rot=(0, q*1.10, 0), bev=0, out=.005) for q in (-1, 1)]; box((.05, .03, .50), (x0+s*.51, y, z+.26), 'blanc', bev=0, out=.007)
    box((.26, .04, .24), (x0, y, z+.72), 'blanc', bev=.008, out=.009); box((.18, .02, .16), (x0, y-.025, z+.72), 'nuitf' if k == 2 else 'lampe', bev=0, out=0); [ball(.05, (x0+q, y-.03, z+.655), 'or', sq=(1.2, .7, .6), out=.007, u=10, v=6) for q in (-.05, .05)]
    if k == 2: botte(.66, -.52, .06, 1.); botte(-.68, -.46, .06, .9, -.3); fleurs(((-.30, -.74), (.24, -.78)))
    else:
        cyl(.25, .25, 1.16, (.66, .20, z), 'metal', seg=22, bev=.01); [anneau(.255, z+.28+.28*i, .016, 'metalf', loc=(.66, .20), out=0) for i in range(4)]; ball(.26, (.66, .20, z+1.16), 'i_bleu', sq=(1, 1, .72)); ball(.045, (.66, .20, z+1.36), 'or', out=.008)
        barriere((.28, -.74, .05), (.92, -.40, .05), 4, .30); barriere((-.92, -.36, .05), (-.52, -.80, .05), 4, .30); botte(.60, -.34, .08, .95); botte(.80, -.20, .08, .85, .8); botte(.68, -.26, .36, .8, .1); [citrouille((x, yy, .06), .11, False) for x, yy in ((-.44, -.62), (-.24, -.72))]; flanc(x0, .50, z+1.10, .40, 'i_jaune', .24); arbre((-.78, .40, .06), .95, .28); fleurs(((.02, -.80), (.16, -.86)))
def b_v09vache(k):
    sol(k); q = quad(.09, L=.40, r=.31, hl=.27, c='poilbl', cou=(.17, .17), ct=.16, tete=.225, mus=(.165, .95), cm='rosep', ore='long', crin='charb', queue='fine') if False else quad(.09, L=.40, r=.31, hl=.27, c='poilbl', cou=(.17, .17), ct=.16, tete=.225, mus=(.165, .95), cm='rosep', ore='long'); taches(q, ((.2, -1, .5), (-.6, -1, .1), (.0, -.4, 1), (-.9, -.3, .6), (.55, -1, -.4)), .17, 'charb' if k == 2 else 'brun'); H = q['h']; [cyl(.035, .004, .13, H+Vector((-.02, s*.11, .19)), 'creme', rot=(-s*.5, 0, 0), seg=10, bev=0, out=.008) for s in (-1, 1)]; ball(.10, (-.16, 0, q['zc']-.27), 'rosep', sq=(1.2, 1, .7), out=.010); tete(H); n = q['N'][3]
    cl = lambda s, c: (lathe([(0, 0), (.075*s, 0), (.060*s, .07*s), (.030*s, .12*s), (0, .125*s)], c, (n.x+.13, -.02, n.z-.34*s), seg=16, out=.010), ball(.020*s, (n.x+.13, -.02, n.z-.35*s), 'charb', out=0, u=8, v=6))
    tube([n+Vector((.05+.15*cos(a)*.6, .185*sin(a), .02+.17*cos(a)*-.5)) for a in [2*pi*i/20 for i in range(20)]], .024, 'tissur' if k == 2 else 'tuileb', closed=True, seg=8, out=.008); cl(1. if k == 2 else 1.35, 'or'); barriere((-.80, .52, .05), (.62, .62, .05), 6, .34)
    if k == 2: fleurs(((-.46, -.62), (.60, -.56))); herbe(.2, -.72, .06)
    else:
        [fleur(H+Vector((.02+.20*cos(a)*.4, .20*sin(a), .20)), ('i_rose', 'i_jaune', 'blanc')[i % 3], .075, (0, .3, 0)) for i, a in enumerate((-1.9, -1.2, -.4, .4, 1.4))]; [lathe([(0, 0), (.11, 0), (.12, .20), (.065, .28), (.075, .34), (0, .34)], 'metal', (x, y, .07), seg=18) for x, y in ((-.62, -.44), (-.44, -.62))]; botte(.62, -.52, .06, 1.05, .8); botte(-.84, .16, .06, .9, .2); arbre((-.62, .66, .04), 1.35, .36); [ball(.05, (-.62+.24*cos(a), .40+.1*sin(a), .98+.18*sin(a*2)), 'i_rouge', out=.007) for a in (-2.4, -1.4, -.5)]; fleurs(((-.12, -.76), (.14, -.80), (.38, -.76))); etoile((n.x-.40, -.335, q['zc']+.05), .001) if False else None
def tournesol(x, y, z, H_, r, c='i_jaune', visage=False, n=15):
    tube(courbe([(x, y+.06, z), (x+.04, y+.07, z+H_*.5), (x, y, z+H_)], 5), r*.13, 'feuilf', seg=10); feuille(x, y+.06, z+H_*.36, -2.8, r*1.1, r*.28, r*.35, 'feuil'); feuille(x, y+.06, z+H_*.28, -.35, r*1.1, r*.28, r*.35, 'feuil'); M = Euler((pi/2-.22, 0, 0)).to_matrix(); L = Vector((x, y-.04, z+H_))
    for w, m, o in ((.80, 'citrf' if c == 'i_jaune' else c, .12), (.76, c, 0)):
        for i in range(n): a = 2*pi*(i+(.5 if o else 0))/n; ball(r*.34, L+M@Vector((r*w*cos(a), r*w*sin(a), -.03 if o else .0)), m, sq=(1, .48, .22), rot=(M@Euler((0, 0, a)).to_matrix()).to_euler(), out=.009, u=14, v=8)
    ball(r*.58, L+M@Vector((0, 0, .02)), 'choc', sq=(1, 1, .32), rot=M.to_euler(), out=.011, u=24, v=12)
    if visage:
        for s in (-1, 1): ball(r*.075, L+M@Vector((s*r*.20, r*.10, r*.185)), 'i_blanc', sq=(.85, 1.2, .5), rot=M.to_euler(), out=0, u=10, v=8); ball(r*.040, L+M@Vector((s*r*.20, r*.11, r*.215)), 'i_noir', out=0, u=8, v=6)
        tube([L+M@Vector((-r*.20, -r*.12, r*.175)), L+M@Vector((0, -r*.24, r*.165)), L+M@Vector((r*.20, -r*.12, r*.175))], r*.030, 'i_blanc', seg=6, out=0)
    else: [ball(r*.045, L+M@Vector((r*.09*math.sqrt(i)*cos(i*2.4), r*.09*math.sqrt(i)*sin(i*2.4), r*.185-.003*i)), 'chocc', out=0, u=6, v=5) for i in range(1, 26)]
def abeille(loc, s=.10):
    L = Vector(loc); ball(s, L, 'i_jaune', sq=(1.3, .9, .9), out=.008, u=14, v=10); [tube([L+Vector((q*s, s*.90*cos(a), s*.90*sin(a))) for a in [2*pi*i/14 for i in range(14)]], s*.13, 'encre', closed=True, seg=6, out=0) for q in (-.35, .30)]; [ball(s*.6, L+Vector((0, w*s*.3, s*1.0)), 'verre2', sq=(.6, .3, 1), rot=(w*-.5, 0, 0), out=.006, u=10, v=8) for w in (-1, 1)]; ball(s*.16, L+Vector((s*1.05, -s*.45, s*.25)), 'i_noir', out=0, u=8, v=6)
def b_v09tournesol(k):
    sol(k)
    if k == 2: tournesol(0, .06, .08, 1.18, .50); fleurs(((-.50, -.46), (.52, -.42), (.10, -.68))); herbe(-.24, -.62, .06); herbe(.34, -.60, .06)
    else:
        tournesol(-.52, .12, .08, .92, .34, 'i_orange'); tournesol(.54, .14, .08, 1.02, .34, 'i_jaune'); tournesol(0, .0, .08, 1.42, .60, 'i_jaune', True); barriere((-.82, -.42, .05), (.82, -.42, .05), 7, .30); abeille((-.62, -.20, 1.62)); abeille((.74, -.24, 1.52), .085); fleurs(((-.60, -.62), (-.20, -.72), (.22, -.72), (.62, -.60)), ('i_rose', 'blanc', 'i_cyan', 'i_rouge')); lathe([(0, 0), (.12, 0), (.14, .20), (0, .20)], 'metal', (.70, -.20, .08), seg=16); tube([(.82, -.22, .16), (.94, -.26, .30)], .022, 'metal', seg=8, out=.008); tube(courbe([(.60, -.20, .24), (.56, -.20, .36), (.70, -.20, .42), (.80, -.20, .24)], 4), .014, 'metal', seg=6, out=.006)
def tracteur(z, s=1., c='i_rouge', j='i_jaune', x=0):
    P = lambda a, b, d: Vector((x+a*s, b*s, z+d*s))
    for y in (-.36, .36): roue(P(-.36, y, .36), .36*s, .22*s, j); roue(P(.52, y*.86, .21), .21*s, .16*s, j)
    box((.94*s, .34*s, .16*s), P(.10, 0, .36), 'metalf', bev=.03*s); box((.72*s, .38*s, .30*s), P(.32, 0, .56), c, bev=.07*s); box((.03, .30*s, .20*s), P(.685, 0, .55), 'charb', bev=.01*s, out=.007); [box((.02, .02*s, .18*s), P(.705, q*.08*s/s, .55), 'metal', bev=0, out=0) for q in (-1, 0, 1)]; [ball(.055*s, P(.68, q*.15, .68), 'i_lum', out=.009, u=12, v=8) for q in (-1, 1)]; [box((.44*s, .015, .035*s), P(.34, q*.195, .60), 'blanc', bev=0, out=0) for q in (-1, 1)]
    box((.44*s, .50*s, .26*s), P(-.24, 0, .58), c, bev=.04*s); box((.24*s, .26*s, .08*s), P(-.26, 0, .75), 'charb', bev=.03*s); box((.08*s, .26*s, .24*s), P(-.38, 0, .86), 'charb', bev=.03*s)
    for a in (-.44, .0): [tube([P(a, q*.23, .68), P(a+.02, q*.23, 1.18)], .022*s, 'charb', seg=8, out=.009) for q in (-1, 1)]
    box((.62*s, .60*s, .06*s), P(-.21, 0, 1.20), c, bev=.02*s); tube([P(.02, 0, .70), P(-.08, 0, .88)], .016*s, 'charb', seg=6, out=.006); tube([P(-.09, .10*cos(a), .88+.08*sin(a)) for a in [2*pi*i/16 for i in range(16)]], .014*s, 'charb', closed=True, seg=6, out=.006); cyl(.032*s, .032*s, .34*s, P(.44, .10, .70), 'metalf', seg=12, bev=0); cyl(.045*s, .045*s, .05*s, P(.44, .10, 1.02), 'metalf', seg=12, bev=0, out=.008)
    for q in (-1, 1): poly([(.40*s*cos(a), .40*s*sin(a)) for a in [.35+2.3*i/10 for i in range(11)]]+[(.34*s*cos(a), .34*s*sin(a)) for a in [2.65-2.3*i/10 for i in range(11)]], .20*s, c, P(-.36, q*.36+.10, .36), (pi/2, 0, 0), out=.010)
def b_v09tracteur(k):
    sol(k, .98); None
    if k == 2: tracteur(.09, 1.04, 'i_rouge', 'i_jaune'); botte(-.10, -.72, .05, .8, .2)
    else:
        tracteur(.09, 1.12, 'i_vert', 'or', .10); [ball(q, (.62, .11, 1.36+w), 'fumee', out=.009, u=12, v=8) for q, w in ((.06, 0), (.08, .12))]; botte(-.72, -.30, .06, 1.1, .2); botte(-.82, .06, .06, 1., .5); botte(-.76, -.14, .40, .95, .1); barriere((-.70, .74, .03), (.70, .74, .03), 6, .30); [citrouille((x, y, .05), .13, False) for x, y in ((.56, -.68), (.78, -.54), (.36, -.78))]; fleurs(((-.30, -.80), (-.10, -.84))); flanc(-.16, .30, 1.42, .30, 'i_jaune', .22)
def coq(x, y, z, s=1., c='poilbl', ail='citrf', v='creme', q_=('emer', 'saphir', 'tissur', 'emer', 'citrf'), crete=1.):
    for i, m in enumerate(q_):
        a = (i-2)*.42; P = courbe([Vector((x, y+.16*s, z+.42*s)), Vector((x+.24*s*a, y+.36*s, z+(1.02-.08*abs(a))*s)), Vector((x+.66*s*a, y+.44*s, z+(1.36-.22*abs(a))*s)), Vector((x+1.02*s*a, y+.42*s, z+(1.24-.40*abs(a))*s))], 4); lame(P, [.05*s*w for w in (.5, .8, 1., 1.15, 1.25, 1.3, 1.3, 1.25, 1.15, 1., .8, .5, .1)], (cos(a), 0, -sin(a)), m, .020*s)
    H, t = oiseau(z, s, c, v, 'i_jaune', ail, r=.35, tete=.235, pat='i_jaune', etire=1.15, x=x, y=y, becl=.15)
    for i, w in enumerate((-.10, .0, .10)): ball(.075*s*crete, H+Vector((w*.55*s, -.02*s+w*.4*s, t*(1.02 if i == 1 else .92))), 'i_rouge', sq=(.7, .8, 1.25), out=.009, u=12, v=8)
    [ball(.050*s, H+Vector((d*.045*s, -t*.90, -t*.55)), 'i_rouge', sq=(.8, .7, 1.4), out=.008, u=10, v=8) for d in (-1, 1)]; tete(H); return H, t
def b_v09coq(k):
    sol(k)
    if k == 2: botte(0, .10, .07, 1.7, 0); coq(0, .02, .58, .92); [ball(.055, (x, y, .13), 'creme', sq=(1, 1, 1.25), out=.008) for x, y in ((.50, -.46), (.62, -.40))]
    else:
        cyl(.50, .46, .30, (0, .08, .08), 'bois', seg=12, bev=.02); anneau(.49, .34, .028, 'or', loc=(0, .08)); [ball(.12, (.36*cos(a), .08+.36*sin(a), .40), 'or', sq=(1.2, 1, .5), out=.009, u=12, v=8) for a in [2*pi*i/9 for i in range(9)]]; H, t = coq(0, .02, .40, 1.14, 'citrf', 'brun', 'i_jaune', ('emer', 'saphir', 'ameth', 'saphir', 'emer'), 1.15); couronne((0, 0, H.z+t*.86), .001) if False else None; coq(-.62, -.34, .08, .46, 'poilbl', 'poilbl', 'creme', (), .7); coq(.64, -.34, .08, .44, 'poilb', 'brun', 'poilc', (), .7)
        for x, y in ((-.28, -.64), (.06, -.72), (.34, -.62)): ball(.075, (x, y, .16), 'i_jaune', out=.009, u=14, v=10); ball(.055, (x, y-.02, .27), 'i_jaune', out=.008, u=12, v=8); cyl(.018, .002, .04, (x, y-.07, .265), 'i_orange', rot=(pi/2, 0, 0), seg=8, bev=0, out=.005); [ball(.010, (x+d*.022, y-.068, .285), 'i_noir', out=0, u=6, v=5) for d in (-1, 1)]
        barriere((-.86, .40, .05), (-.36, .74, .05), 4, .32); barriere((.36, .74, .05), (.86, .40, .05), 4, .32)
