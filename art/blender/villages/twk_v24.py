exec(open(os_.path.join(os_.environ['TEMP'], 'twk_atelier', 'lib', 'twk_c1.py'), encoding='utf-8').read())

VIL = {24: ('v24temple', 'v24bouclier', 'v24raisin', 'v24amphore', 'v24louve')}
YAW = dict(v24temple=-20, v24bouclier=-10, v24raisin=-14, v24amphore=0, v24louve=-28)
OPT = dict(v24temple=dict(pen=6, coupe='marbref'), v24bouclier=dict(pen=13, coupe='marbref'), v24raisin=dict(pen=12), v24amphore=dict(pen=12, coupe='terre', cote=-1), v24louve=dict(vivant=True, bas=.50))
def b_v24temple(k):
    z = marches(1.78, 1.36, 2 if k == 2 else 3, .08, 'marbre', ret=.08); W = 1.30 if k == 2 else 1.36; H = .78 if k == 2 else .86; box((W*.72, .66, H), (0, .16, z+H/2), 'platref', bev=.015); poly([(-.13, 0), (.13, 0), (.13, H*.70), (-.13, H*.70)], .02, 'nuitf', (0, -.165, z), (pi/2, 0, 0), out=.010); g = None if k == 2 else 'or'
    n = 4 if k == 2 else 5; [colonne(-W/2+.09+(W-.18)*i/(n-1), -.42, H, .072, 'marbre', z, g) for i in range(n)]; [colonne(s*(W/2-.09), y, H, .072, 'marbre', z, g) for s in (-1, 1) for y in (.0, .42)]
    q = z+H; box((W+.10, 1.12, .11), (0, .02, q+.055), 'marbre', bev=.012); box((W+.16, 1.18, .04), (0, .02, q+.13), 'marbref' if k == 2 else 'or', bev=.008, out=.010); a = W/2+.07; h_ = .34; poly([(-a, 0), (a, 0), (0, h_)], 1.10, 'marbre', (0, .57, q+.15), (pi/2, 0, 0)); poly([(-a*.70, .045), (a*.70, .045), (0, h_*.80)], .02, 'tissub' if k == 2 else 'tissur', (0, -.535, q+.15), (pi/2, 0, 0), out=.008)
    L = math.hypot(a+.06, h_+.02); t = math.atan2(h_+.02, a+.06)
    for s in (-1, 1):
        for i in range(5): box((L, .245, .05), (s*(a+.06)/2, -.45+i*.235, q+.15+h_/2+.045), 'tuile' if i % 2 else 'tuilef', rot=(0, s*t, 0), bev=.008, out=.009)
    tube([(0, -.60, q+.15+h_+.05), (0, .62, q+.15+h_+.05)], .035, 'marbre' if k == 2 else 'or', seg=8); ball(.075, (0, -.56, q+.27), 'or', sq=(1, .4, 1), out=.009, u=14, v=8)
    if k == 3:
        for x, zz in ((0, h_+.12), (-a-.02, .10), (a+.02, .10)): lathe([(0, 0), (.05, 0), (.03, .05), (.07, .11), (.03, .17), (0, .22)], 'or', (x, -.55, q+.13+zz), seg=14)
        for s in (-1, 1): cyl(.06, .05, .30, (s*.80, -.62, .08), 'marbref', seg=14); lathe([(0, 0), (.05, 0), (.14, .10), (.15, .13), (0, .12)], 'or', (s*.80, -.62, .38), seg=18); flamme((s*.80, -.62, .48), .50); poly([(-.075, 0), (.075, 0), (.075, .42), (-.075, .42)], .015, 'tissur', (s*.33, -.44, z+H-.50), (pi/2, 0, 0), out=.008); etoile((s*.33, -.455, z+H-.26), .05, 'or', .012, out=.005)
def lance(p, q):
    p, q = Vector(p), Vector(q); d = (q-p).normalized(); tube([p, q], .026, 'boisc', seg=8, out=.010); r = d.to_track_quat('Z', 'Y').to_euler(); lathe([(0, 0), (.035, 0), (.075, .08), (.035, .22), (0, .30)], 'metal', q, r, seg=4, angle=8); cyl(.045, .045, .04, q-d*.03, 'or', rot=r, seg=12, bev=0, out=.008)
def casque(loc, s=1., c='laiton'):
    x, y, z = loc; lathe([(0, .46*s), (.12*s, .44*s), (.23*s, .35*s), (.28*s, .20*s), (.285*s, .0), (.31*s, -.03*s), (.31*s, -.06*s), (.25*s, -.05*s), (.24*s, 0), (0, 0)], c, loc, seg=28)
    for q in (-1, 1): poly([(-.10*s, 0), (.09*s, 0), (.06*s, -.24*s), (-.03*s, -.28*s)], .035*s, c, (x+q*.225*s, y-.12*s, z-.02*s), (pi/2, 0, q*.95), bev=.006, out=.010)
    A = [pi*(.02+.96*i/16) for i in range(17)]; poly([(.62*s*cos(a)*.88, .52*s*sin(a)+.10*s) for a in A]+[(.40*s*cos(a)*.88, .36*s*sin(a)+.10*s) for a in A[::-1]], .12*s, 'tissur', (x+.06*s, y+.02*s, z+.02*s), (pi/2, 0, pi/2), bev=.02*s)
def b_v24bouclier(k):
    z = socl(k, 'marbre', 10); box((1.0, .50, .16), (0, .02, z+.08), 'marbref', bev=.02); z += .16
    lance((-.62, .16, .12), (.52, .16, 1.62)); lance((.62, .20, .12), (-.52, .20, 1.62)); L0 = Vector((0, -.06, z+.62 if k == 2 else z+.66)); S = 1.18 if k == 2 else 1.32; bouclier(L0, S, 'i_rouge' if k == 2 else 'tissur', 'or', True)
    if k == 3:
        laurier(L0+Vector((0, -.20, 0)), .36, 'or', n=7, noeud=None); casque((0, -.02, 1.66), .72)
        for s in (-1, 1):
            tube([(s*.74, .16, .10), (s*.74, .16, 1.66)], .024, 'or', seg=8, out=.009); tube([(s*.74-.18, .16, 1.50), (s*.74+.18, .16, 1.50)], .020, 'or', seg=8, out=.008); poly([(-.15, .02), (0, -.04), (.15, .02), (.15, .52), (-.15, .52)], .02, 'tissur', (s*.74, .15, .97), (pi/2, 0, 0), out=.009); etoile((s*.74, .13, 1.27), .08, 'or', .015, out=.006); ball(.06, (s*.74, .16, 1.72), 'or', out=.010, u=12, v=8); torche(s*.60, -.50, .46)
    else: casque((.0, -.44, z+.12), .50); epee((-.58, -.40, .30), (-.40, -.66, .16), .60)
def grappe(x, y, z, s=1., c=('i_violet', 'mauve')):
    for dz, r, n in ((0, .25, 8), (-.17, .25, 8), (-.34, .20, 7), (-.49, .12, 5), (-.62, .0, 1)):
        for i in range(n): a = 2*pi*i/n+dz*4; ball(.128*s, (x+r*s*cos(a), y+r*s*sin(a), z+dz*s), c[i % 2], out=.011, u=14, v=10); 
    ball(.20*s, (x, y, z-.10*s), c[0], sq=(1, 1, 1.4), out=0, u=12, v=8); tube([(x, y, z+.06*s), (x+.02*s, y, z+.30*s)], .028*s, 'boisf', seg=8, out=.009)
    for a in (-2.2, -.9): feuille((x, y, z+.16*s), a, .34*s, .13*s, 'feuil', .55, .26)
def b_v24raisin(k):
    socl(k, 'feuil', 28); X = .60 if k == 2 else .74; H = 1.46 if k == 2 else 1.62
    for s in (-1, 1): tube([(s*X, .06, .08), (s*X, .06, H)], .050, 'boisf', seg=10); P = [(s*X+.075*cos(i*.75)*s, .06+.075*sin(i*.75), .12+i*(H-.2)/22) for i in range(23)]; tube(P, .020, 'feuilf', seg=6, out=.007); [ball(.075, P[j], 'feuil', sq=(1, .6, .8), out=.009, u=10, v=6) for j in (5, 11, 17)]
    for y in (-.05, .18): tube([(-X-.16, y, H), (X+.16, y, H)], .040, 'bois', seg=10)
    for i in range(6 if k == 2 else 8): f = (i+.5)/(6 if k == 2 else 8); ball(.17, (-X-.08+(2*X+.16)*f, .06+.05*(-1)**i, H+.10), 'feuil' if i % 2 else 'feuilc', sq=(1.1, 1, .62), u=14, v=8)
    if k == 2: grappe(0, -.02, 1.10, 1.12); lathe([(0, 0), (.20, 0), (.27, .16), (.24, .16), (0, .12)], 'boisc', (.46, -.52, .10), seg=20); [ball(.075, (.46+.12*cos(a), -.52+.12*sin(a), .27), 'i_violet', out=.009, u=10, v=8) for a in (0, 1.6, 3.1, 4.7)]
    else:
        grappe(-.32, -.04, 1.26, 1.10); grappe(.36, -.02, 1.28, 1.0, ('i_vertc', 'feuilc')); tonneau((-.62, -.50, .10), .19, .40); lathe([(0, 0), (.13, 0), (.12, .03), (.03, .06), (.03, .20), (.12, .30), (.15, .46), (.12, .46), (0, .36)], 'or', (.10, -.70, .10), seg=22); ball(.12, (.10, -.70, .53), 'ameth', sq=(1, 1, .25), out=0, u=14, v=8); lathe([(0, 0), (.20, 0), (.27, .16), (.24, .16), (0, .12)], 'boisc', (.58, -.54, .10), seg=20); [ball(.075, (.58+.12*cos(a), -.54+.12*sin(a), .27), ('i_violet', 'i_vertc')[i % 2], out=.009, u=10, v=8) for i, a in enumerate((0, 1.6, 3.1, 4.7))]; guirlande((-X, -.09, H-.04), (X, -.09, H-.04), 9, .05)
def b_v24amphore(k):
    socl(k, 'marbre', 10)
    if k == 2: cyl(.40, .36, .14, (-.08, .10, .12), 'marbref', seg=10); amphore((-.08, .10, .26), 1.18, 'terre', 'charb', 'or'); amphore((.52, -.36, .12), .55, 'tuileb', 'or', 'blanc'); brins(-.58, -.40, .10, 1., ('feuil', 'feuilf'))
    else:
        cyl(.46, .42, .12, (-.04, .16, .12), 'marbref', seg=10); cyl(.36, .32, .10, (-.04, .16, .24), 'marbre', seg=10); amphore((-.04, .16, .34), 1.36, 'terre', 'charb', 'or'); etoile((-.04, -.32, 1.16), .16, 'or', .03, (pi/2-.05, 0, 0), out=.009); amphore((-.66, -.16, .12), .68, 'tuileb', 'or', 'blanc')
        n = len(CUR['list']); amphore((0, 0, 0), .74, 'gres', 'tuilef', 'or'); tourne(CUR['list'][n:], (0, 0, 0), (24, 98, 0), (.30, -.30, .40)); tas_or((.64, -.62, .12), .26, 12); laurier((-.04, -.40, .24), .20, 'feuil', n=6)
        for x, y in ((.74, .22), (-.50, .52)): arbre((x, y, .10), .92, .20, 'feuilf', 'feuil')
def b_v24louve(k):
    marches(1.56, 1.12, 2, .10, 'marbre', ret=.10); box((1.14, .70, .30), (0, 0, .35), 'marbref' if k == 2 else 'marbre', bev=.02); box((1.20, .76, .05), (0, 0, .47), 'marbre' if k == 2 else 'or', bev=.01, out=.010)
    n0 = len(CUR['list'])
    if k == 3: [colonne(x, .46, 1.62, .085, 'marbre', .10, 'or') for x in (-.62, .62)]; box((1.62, .30, .10), (0, .46, 1.77), 'marbre', bev=.015); box((1.68, .34, .04), (0, .46, 1.84), 'or', bev=.008, out=.010); poly([(-.50, 0), (.50, 0), (.42, .84), (-.42, .84)], .02, 'tissur', (0, .47, .86), (pi/2, 0, 0), out=.010)
    decor(n0); q = quad(.50, L=.29, r=.205, hl=.27, c='poilg', cou=(.16, .26), ct=.125, tete=.20, mus=(.115, 1.38), cm='poilbl', ore='pointe', queue='loup', sab='poilgf', jb=.066); N = q['N']; ball(.15, N[3]+Vector((.07, 0, -.04)), 'poilbl', sq=(.8, .9, 1.25), out=0, u=14, v=10); ball(.034, q['m']+Vector((.155, 0, .03)), 'charb', out=0, u=8, v=6)
    if k == 3: bague(N[5], N[7]-N[3], .165, .036, 'or', out=.010, seg=8); gemme(N[5]+Vector((.15, 0, -.16)), .05, 'rubis'); laurier((0, -.385, .33), .13, 'or', n=6, noeud=None); torche(-.74, -.42, .74); torche(.74, -.42, .74)
    else: etoile((0, -.355, .35), .10, 'or', .02, out=.008); herbe(-.80, -.30, 0, 1.2); herbe(.80, -.22, 0, 1.2)
