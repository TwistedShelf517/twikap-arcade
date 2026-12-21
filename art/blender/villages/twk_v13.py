import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {13: ('v13cowboy', 'v13cheval', 'v13cactus', 'v13mesa', 'v13banque')}
YAW = dict(v13cowboy=-8, v13cheval=-28, v13cactus=0, v13mesa=0, v13banque=-24)
OPT = dict(v13cowboy=dict(vivant=True), v13cheval=dict(vivant=True), v13cactus=dict(pen=14, coupe='cactusc'), v13mesa=dict(pen=4, coupe='terre', bas=.05), v13banque=dict(pen=9, feu=True))
def sol(k): rond(k, 'gres', .97); roc((-.72, -.40, .08), .09, 'terre'); roc((.76, -.30, .07), .08, 'terre'); herbe(.56, -.62, .05, .8)
def cowb(x, y, z, s=1., haut='tissub', bas='brun', ch='brun', gilet='boisf', sherif=False, bras=((-.36, -.12, .36), (.38, -.10, .36))):
    H, t = perso(z, s, haut, bas, 'i_peau', chaus='boisf', x=x, y=y, bras=bras); stetson(H+Vector((0, 0, t*.16)), t, ch, 'tissur' if not sherif else 'or'); P = lambda a, b, c: Vector((x+a*s, y+b*s, z+c*s))
    for q in (-1, 1): ball(.185*s, P(q*.115, -.015, .46), gilet, sq=(.62, 1.12, 1.05), out=.010, u=16, v=10)
    anneau(.17*s, z+.635*s, .055*s, 'tissur', loc=(x, y)); poly([(-.12*s, 0), (.12*s, 0), (0, -.16*s)][::-1], .03*s, 'tissur', P(0, -.17, .62), (pi/2+.25, 0, 0), out=.009); anneau(.225*s, z+.30*s, .035*s, 'encre', loc=(x, y)); box((.11*s, .04, .085*s), P(0, -.245, .30), 'or', bev=.01, out=.007)
    if sherif: etoile(P(.13, -.235, .48), .075*s, 'or', .025, out=.007)
    tube([H+Vector((-t*.30, -t*.94, -t*.18)), H+Vector((0, -t*1.02, -t*.13)), H+Vector((t*.30, -t*.94, -t*.18))], [t*.05, t*.10, t*.05], 'boisf', seg=8, out=0); tete(H); return H, t
def b_v13cowboy(k):
    sol(k)
    if k == 2: cowb(0, 0, .09, 1.22); tonneau((.62, .02, .07), .17, .40); cact(-.66, .14, .07, .60, .13)
    else:
        for x in (-.66, .66): box((.09, .09, 1.40), (x, .40, .78), 'boisf', bev=.012)
        box((1.50, .10, .16), (0, .40, 1.50), 'bois', bev=.015); etoile((0, .33, 1.50), .16, 'or', .05); [box((.36, .05, .62), (s*.30, .42+.10*0, .62), 'boisc', rot=(0, 0, s*.35), bev=.01) for s in (-1, 1)]; [box((.27, .06, .03), (s*.30, .38, .44+.09*i), 'boisf', rot=(0, 0, s*.35), bev=0, out=.005) for s in (-1, 1) for i in range(5)]
        cowb(0, -.10, .09, 1.30, 'blanc', 'tissub', 'poilbl', 'boisf', True, ((-.34, -.16, .32), (.42, -.06, .78))); tube(courbe([(.52+.17*cos(a), -.16, 1.40+.17*sin(a)) for a in [2*pi*i/14 for i in range(15)]], 2), .020, 'corde', seg=7, out=.007); tonneau((-.70, -.14, .07), .17, .40); tonneau((-.50, -.42, .06), .13, .30); botte(.68, -.30, .07, 1.0, .4); tas_or((.30, -.70, .06), .14, 9, False); lampadaire(.80, .10, .62, 'charb', .06)
def cact(x, y, z, H, r, bras=(), fl=True):
    raye([(0, 0), (r*.90, 0), (r, H*.18), (r, H*.78), (r*.80, H*.92), (r*.40, H*.99), (0, H)], ('cactus',), 9, (x, y, z), sub=3, gonfle=.13, angle=70)
    for s, a, b, l in bras:
        P = courbe([(x+s*r*.6, y, z+H*a), (x+s*(r+.18*b), y, z+H*a+.02), (x+s*(r+.24*b), y, z+H*a+.14), (x+s*(r+.24*b), y, z+H*a+.14+l)], 5); tube(P, r*.52, 'cactus', seg=12); ball(r*.53, P[-1], 'cactus', out=.012)
        if fl: fleur((P[-1].x, y-.02, P[-1].z+r*.46), 'i_rose', r*.42, (.5, 0, 0))
    for i in range(16): a = -pi+pi*((i*.618) % 1); w = z+H*(.12+.74*((i*.37) % 1)); p = Vector((x+r*1.06*cos(a), y+r*1.06*sin(a), w)); tube([p, p+Vector((cos(a), sin(a), .15))*.055], [.012, .001], 'creme', seg=5, out=0)
def b_v13cheval(k):
    sol(k)
    if k == 2: q = cheval(.09, 'poilb', 'poiln', 'poil'); selle(q, 'tissur', 'creme', .16); ball(.17, (-.02, 0, q['zc']+.23), 'brun', sq=(1.2, .9, .42), out=.011); bride(q, 'boisf'); [tube([(x, .56, .06), (x, .56, .52)], .035, 'boisf', seg=8) for x in (-.40, .44)]; tube([(-.56, .56, .44), (.60, .56, .44)], .030, 'bois', seg=8)
    else:
        q = cheval(.09, 'poilr', 'creme', 'poilbl'); selle(q, 'tissub', 'or', .26); ball(.19, (-.02, 0, q['zc']+.23), 'boisf', sq=(1.25, .92, .42), out=.011); ball(.06, (.17, 0, q['zc']+.34), 'or', out=.009); box((.05, .24, .16), (-.22, 0, q['zc']+.32), 'boisf', bev=.02); bride(q); [ball(.10, (-.24, s*.27, q['zc']-.02), 'brun', sq=(1, .6, 1.2), out=.010) for s in (-1, 1)]; stetson(q['h']+Vector((-.02, 0, .02)), .15, 'tissur', 'or')
        [tube([(x, .60, .06), (x, .60, .62)], .035, 'boisf', seg=8) for x in (-.62, 0, .62)]; [tube([(-.74, .60, zz), (.74, .60, zz)], .028, 'bois', seg=8) for zz in (.32, .54)]; box((.52, .24, .16), (.52, -.56, .14), 'bois', bev=.015); box((.44, .17, .02), (.52, -.56, .215), 'eau', bev=0, out=0); botte(-.62, -.46, .06, 1.1, .9); botte(-.78, -.18, .06, .9, .4); m = (-.50, .52, .40); tube([(m[0]+.26*cos(a), m[1], m[2]+.26*sin(a)) for a in [2*pi*i/28 for i in range(28)]], .030, 'boisf', closed=True, seg=8); [tube([(m[0], m[1], m[2]), (m[0]+.26*cos(a), m[1], m[2]+.26*sin(a))], .018, 'boisc', seg=6, out=.007) for a in [2*pi*i/8 for i in range(8)]]; ball(.05, m, 'metalf', out=.008); flanc(.74, .60, .60, .64, 'tissur', .24)
def b_v13cactus(k):
    sol(k)
    if k == 2: cact(0, .04, .08, 1.24, .22, ((-1, .32, 1.3, .36), (1, .24, 1.2, .30)), False); stetson((0, .04, 1.18), .22, 'brun', 'tissur'); cact(.56, -.34, .06, .34, .13, (), False); roc((-.48, -.52, .08), .12, 'terre')
    else:
        cact(0, .04, .08, 1.44, .26, ((-1, .28, 1.5, .44), (1, .24, 1.4, .30)), True); stetson((0, .04, 1.36), .27, 'poilbl', 'or'); anneau(.285, .98, .060, 'tissur', loc=(0, .04)); poly([(-.20, 0), (.20, 0), (0, -.26)][::-1], .035, 'tissur', (0, -.25, 1.00), (pi/2+.12, 0, 0), out=.010); H = Vector((0, .02, 1.20)); [ball(.045, (q*.095, -.255, 1.20), 'i_noir', sq=(.8, .5, 1.25), out=0, u=10, v=8) for q in (-1, 1)]; [ball(.040, (q*.165, -.225, 1.13), 'i_rose', sq=(1.1, .4, .7), out=0, u=10, v=6) for q in (-1, 1)]; tube([(-.06, -.272, 1.125), (0, -.28, 1.095), (.06, -.272, 1.125)], .012, 'tissur', seg=6, out=0)
        m0 = len(CUR['list']); ball(.17, (.52, -.38, .28), 'citrf', sq=(1, .38, 1)); ball(.135, (.52, -.38, .50), 'citrf', sq=(1, .40, 1)); cyl(.055, .055, .012, (.52, -.445, .42), 'encre', rot=(pi/2, 0, 0), seg=16, bev=0, out=.005); box((.055, .04, .44), (.52, -.38, .80), 'boisf', bev=.01, out=.009); box((.085, .05, .13), (.52, -.38, 1.04), 'brun', bev=.015, out=.009); [tube([(.52+q, -.455, .28), (.52+q*.7, -.415, 1.02)], .005, 'creme', seg=4, out=0) for q in (-.015, 0, .015)]; tourne(CUR['list'][m0:], (.52, -.38, .12), (-8, 14, 0))
        cact(-.62, -.30, .06, .48, .15, (), False); stetson((-.62, -.30, .50), .13, 'brun', 'or'); cact(-.36, -.60, .05, .28, .12, (), False); fleur((-.36, -.62, .34), 'i_jaune', .07, (.5, 0, 0)); [flanc(s*.84, .26, .05, .90, c, .22) for s, c in ((-1, 'tissur'), (1, 'i_jaune'))]
def strate(x, y, z, W, D, H, n=5, seed=1., cols=('terre', 'citrf', 'gresf', 'terre', 'citrf')):
    from mathutils import noise as nn
    for i in range(n):
        h_ = H/n; w = 1-.05*i+.05*nn.noise(Vector((i*1.7, seed, 0))); bm = bmesh.new(); S = 11; rg = []
        for q in (0, 1): rg.append([bm.verts.new((W/2*w*(1+.13*nn.noise(Vector((2*cos(a), 2*sin(a), seed+i*.35))))*cos(a)*(1 if q == 0 else .965), D/2*w*(1+.13*nn.noise(Vector((2*cos(a), 2*sin(a), seed+i*.35))))*sin(a)*(1 if q == 0 else .965), h_*q)) for a in [2*pi*j/S for j in range(S)]])
        for j in range(S): bm.faces.new((rg[0][j], rg[0][(j+1) % S], rg[1][(j+1) % S], rg[1][j]))
        bm.faces.new(rg[1]); bm.faces.new(rg[0][::-1]); fin('cyl', bm, cols[i % len(cols)], (x, y, z+h_*i), bev=.012, angle=30)
def b_v13mesa(k):
    sol(k)
    if k == 2: strate(-.16, .10, .07, 1.0, .74, 1.10, 5, 1.); strate(.56, .14, .07, .46, .44, .70, 4, 3.); cact(-.62, -.42, .06, .46, .12, ((1, .3, 1., .12),), False); roc((.34, -.44, .10), .15, 'terre'); roc((.12, -.60, .07), .09, 'gresf')
    else:
        strate(-.22, .16, .07, 1.06, .78, 1.46, 6, 1.); strate(.54, .18, .07, .60, .52, 1.02, 5, 3.); strate(.10, .30, 1.0, .9, .34, .26, 1, 5.); x, y = -.20, -.30
        poly([(-.24, 0), (.24, 0), (.21, .46), (-.21, .46)], .10, 'nuitf', (x, y+.04, .08), (pi/2, 0, 0), out=.008); [box((.08, .10, .52), (x+s*.25, y-.08, .34), 'boisf', rot=(0, s*.06, 0), bev=.012) for s in (-1, 1)]; box((.66, .11, .10), (x, y-.08, .63), 'bois', bev=.012); ball(.055, (x, y-.16, .52), 'lampe', out=.007)
        rails([(x+.02*i, y-.10-.10*i, .095+.0*i) for i in range(6)], .10, 'metalf', 'boisf', False, False, 1, .08, .014); box((.32, .26, .18), (x+.07, y-.40, .27), 'metalf', bev=.02); tas_or((x+.07, y-.40, .36), .15, 10); [cyl(.055, .055, .03, (x+.07+q*.10, y-.53, .15), 'charb', rot=(pi/2, 0, 0), seg=14, bev=0, out=.007) for q in (-1, 1)]
        cact(.62, -.38, .06, .52, .13, ((-1, .3, 1., .14), (1, .4, .9, .10)), True); roc((.36, -.56, .10), .13, 'terre'); [gemme((xx, yy, .06), .07, 'or') for xx, yy in ((.26, -.40), (.44, -.70))]; flanc(-.22, .16, 1.52, .36, 'tissur', .24); tonneau((-.70, -.32, .06), .13, .30)
def b_v13banque(k):
    sol(k); z = .08; w = 1.10; h_ = .72 if k == 2 else .84; box((1.40, 1.02, .08), (0, -.06, z+.02), 'bois', bev=.012); box((w, .70, h_), (0, .10, z+.05+h_/2), 'boisc' if k == 2 else 'platre', bev=.02); f = z+.05+h_; P = [(-w/2-.04, 0), (w/2+.04, 0), (w/2+.04, .24), (w/4, .24), (w/4, .36), (0, .46), (-w/4, .36), (-w/4, .24), (-w/2-.04, .24)]; poly(P, .07, 'tissur' if k == 2 else 'tissub', (0, -.22, f-.06), (pi/2, 0, 0), bev=.01); poly([(a*1.0, b+.0) for a, b in ((-w/2-.06, .235), (-w/4-.02, .235), (-w/4-.02, .355), (0, .46), (w/4+.02, .355), (w/4+.02, .235), (w/2+.06, .235), (w/2+.06, .275), (w/4-.01, .275), (w/4-.01, .39), (0, .505), (-w/4+.01, .39), (-w/4+.01, .275), (-w/2-.06, .275))], .10, 'or' if k == 3 else 'boisf', (0, -.205, f-.06), (pi/2, 0, 0), out=.010)
    piece((0, -.30, f+.12), .16, (pi/2, 0, 0), .05); porte_((0, -.25, z+.06), 0, .28, .46, 'boisf', 'or' if k == 3 else 'boisc'); [fenetre((x, -.25, z+.38), 0, .20, .24, vitre='lampe' if k == 3 else 'nuit', cadre='or' if k == 3 else 'blanc') for x in (-.36, .36)]; fenetre((w/2+.0, .08, z+.40), pi/2, .20, .24)
    box((1.34, .42, .045), (0, -.40, z+.66), 'boisf' if k == 2 else 'tissur', rot=(rad(14), 0, 0), bev=.008); [tube([(x, -.56, z+.05), (x, -.56, z+.62)], .028, 'blanc' if k == 3 else 'boisf', seg=8) for x in (-.62, -.24, .24, .62)]
    if k == 2: sac_or((.46, -.78, .05), .52); tonneau((-.60, -.66, .11), .12, .28)
    else:
        sac_or((.40, -.78, .05), .60); sac_or((.68, -.64, .06), .50); sac_or((.56, -.86, .04), .40, 'gres'); box((.34, .30, .36), (-.52, -.72, .23), 'metalf', bev=.03); cyl(.085, .085, .03, (-.52, -.88, .24), 'or', rot=(pi/2, 0, 0), seg=16, bev=.005, out=.008); [tube([(-.52-.12*cos(a), -.91, .24-.12*sin(a)), (-.52+.12*cos(a), -.91, .24+.12*sin(a))], .012, 'or', seg=6, out=.005) for a in (.4, 1.45, 2.5)]; [flanc(s*.54, .10, f, .56, c, .22) for s, c in ((-1, 'tissur'), (1, 'i_jaune'))]; [ball(.055, (x, -.60, z+.52), 'lampe', out=.007) for x in (-.43, .43)]; tas_or((.06, -.84, .05), .13, 8, False)
