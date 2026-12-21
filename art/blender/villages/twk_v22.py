exec(open(os_.path.join(os_.environ['TEMP'], 'twk_atelier', 'lib', 'twk_c1.py'), encoding='utf-8').read())

VIL = {22: ('v22lion', 'v22girafe', 'v22elephant', 'v22zebre', 'v22tente')}
YAW = dict(v22lion=-28, v22girafe=-30, v22elephant=-28, v22zebre=-28, v22tente=-24)
OPT = dict(v22lion=dict(vivant=True, bas=.44), v22girafe=dict(vivant=True), v22elephant=dict(vivant=True), v22zebre=dict(vivant=True), v22tente=dict(feu=True, pen=12, coupe='toile', cote=1))
def sol(k, c='gresf', H=((-.70, -.30), (.60, -.58), (-.30, -.76), (.76, .20))):
    dalle(.90, .10, c, 28)
    for x, y in H: brins(x, y, .08, 1.)
    if k == 3: anneau(.86, .10, .022, 'or')
def acacia(x, y, z, h, s=1.):
    tube([(x, y, z), (x+.04*s, y, z+h*.45), (x-.12*s, y, z+h*.84)], [.075*s, .058*s, .04*s], 'boisf'); tube([(x+.04*s, y, z+h*.43), (x+.22*s, y, z+h*.88)], [.05*s, .035*s], 'boisf')
    for a, b, q, r, c in ((-.18, 0, .90, .33, 'feuil'), (.26, .02, .95, .29, 'feuil'), (.03, -.05, 1.07, .30, 'feuilc')): ball(r*s, (x+a*s, y+b*s, z+h*q), c, sq=(1.2, .95, .40), u=20, v=10)
def b_v22lion(k):
    sol(k); lathe([(0, 0), (.70, 0), (.66, .16), (.56, .30), (.50, .36), (0, .36)], 'gres', (-.04, 0, .08), seg=9, angle=20)
    if k == 3: (lambda n: (acacia(-.52, .46, .08, 1.50), decor(n)))(len(CUR['list']))
    q = quad(.42, L=.29, r=.22, hl=.20, c='poilr', cou=(.13, .24), ct=.14, tete=.215, mus=(.125, 1.08), cm='poilc', ore='rond', queue='fine', sab='poilc', jb=.078); g = q['h']; ball(.27, g+Vector((-.13, 0, -.01)), 'poilb', sq=(.62, 1, 1.02), u=22, v=14)
    for i in range(14): a = 2*pi*i/14; ball(.105, g+Vector((-.085, .245*cos(a), .245*sin(a))), 'brun' if i % 2 else 'poilb', sq=(.9, 1, 1), out=.010, u=12, v=8)
    ball(.045, q['m']+Vector((.115, 0, .055)), 'charb', out=0, u=10, v=8); 
    for x, y, r in ((-.72, .02, .12), (.66, -.30, .10)): roc((x, y, .12), r, 'gres')
    if k == 3: couronne(g+Vector((-.08, 0, .29)), .16, .17, n=6); torche(.74, .30, .74); brins(-.40, -.52, .10, 1.2); fleur((.34, -.70, .16), 'i_rouge', .08, (.7, 0, 0)); fleur((.20, -.78, .16), 'i_jaune', .07, (.7, 0, 0))
def b_v22girafe(k):
    sol(k)
    if k == 3: (lambda n: (acacia(-.46, .40, .08, 1.46), decor(n)))(len(CUR['list']))
    q = quad(.10, L=.25, r=.215, hl=.50, c='poilr', cou=(.20, .80), ct=.095, tete=.17, mus=(.12, 1.22), cm='poilc', ore='long', queue='fine', crin='brun', sab='brun', jb=.056, x=-.06); g = q['h']
    taches(q, ((.25, -1, .35), (-.45, -1, .1), (-.15, -.75, .9), (.85, -.6, .3), (-.95, -.4, .5), (.45, -.35, 1), (-.7, -.6, .85)), .085, 'brun')
    for i in (3, 5, 7, 9): r = .095*(1.45-.045*i); ball(.052, q['N'][i]+Vector((.01*(-1)**i, -r*.92, 0)), 'brun', sq=(1, .30, 1.15), out=0, u=12, v=8)
    for s in (-1, 1): tube([g+Vector((-.03, s*.055, .13)), g+Vector((-.06, s*.065, .27))], .020, 'poilr', seg=8, out=.008); ball(.036, g+Vector((-.062, s*.066, .29)), 'brun', out=.008, u=10, v=8)
    if k == 3:
        p, t = q['N'][6], q['N'][8]-q['N'][5]; bague(p, t, .135, .038, 'i_rouge', out=.009, seg=8); poly([(0, 0), (.09, -.02), (.05, -.26), (-.05, -.22)], .025, 'i_rouge', p+Vector((.03, -.15, -.02)), (pi/2, 0, 0), out=.009); barriere((-.80, -.52, .08), (.10, -.82, .08), 5, .26, 'boisc'); fleurs(((.62, -.42), (.74, -.22)), z=.08); drapeaux(.08, .86, ('i_vert', 'i_jaune'), .80, .22, .2)
def couverture(q, x0, x1, c='tissur', bord='or', a0=-.10, e=1.05):
    B = q['B']; n = 16; bm = bmesh.new(); f = lambda x, a, g=e: Vector((q['x']+x, B[1]*g*math.sqrt(max(.02, 1-(x/B[0])**2))*cos(a), q['zc']+B[2]*g*math.sqrt(max(.02, 1-(x/B[0])**2))*sin(a))); X = [x0+(x1-x0)*i/6 for i in range(7)]; A = [a0+(pi-2*a0)*j/n for j in range(n+1)]; K = [[bm.verts.new(f(x, a)) for a in A] for x in X]
    for r, s in zip(K, K[1:]):
        for j in range(n): bm.faces.new((r[j], r[j+1], s[j+1], s[j]))
    ret_(fin('toile', bm, c, angle=80))
    for x in (x0, x1): tube([f(x, a) for a in A], .024, bord, seg=6, out=.007)
    for a in (a0, pi-a0): tube([f(x, a) for x in X], .024, bord, seg=6, out=.007); [ball(.032, f(x, a)-Vector((0, 0, .05)), bord, out=.007, u=8, v=6) for x in X[::2]]
def b_v22elephant(k):
    sol(k, H=((-.76, .10), (-.62, -.52), (.80, .10))); lathe([(0, .03), (.34, .03), (.38, 0), (0, 0)], 'eau', (.44, -.46, .09), seg=26, out=.010)
    q = quad(.10, L=.34, r=.36, hl=.20, c='elph', cou=(.20, .14), ct=.20, tete=.30, mus=(.01, 1), cm='elph', ore='grand', queue='fine', sab='elphc', jb=.125, narine=False, x=-.20); g = q['h']; v = lambda *a: g+Vector(a)
    P = courbe([v(.20, 0, -.05), v(.40, 0, -.16), v(.46, 0, -.38), v(.50, 0, -.54), v(.62, 0, -.56)] if k == 2 else [v(.20, 0, -.05), v(.42, 0, -.12), v(.54, 0, .06), v(.52, 0, .30), v(.64, 0, .46)], 5); tube(P, [.115-.060*i/(len(P)-1) for i in range(len(P))], 'elph', seg=14)
    for s in (-1, 1): tube(courbe([v(.18, s*.13, -.14), v(.32, s*.16, -.25), v(.44, s*.15, -.21)], 4), [.036-.0036*i for i in range(9)], 'creme', seg=10, out=.010)
    if k == 3:
        couverture(q, -.24, .20); z = q['zc']+.37; box((.42, .42, .07), (-.22, 0, z), 'or', bev=.015)
        for a in (-1, 1):
            for b in (-1, 1): tube([(-.22+a*.17, b*.17, z), (-.22+a*.17, b*.17, z+.36)], .022, 'or', seg=8, out=.009)
        raye([(.31, 0), (.30, .03), (.17, .18), (.02, .28)], ('i_rouge', 'i_jaune'), 6, (-.22, 0, z+.33)); raye([(0, .02), (.29, .02)], ('i_rouge',), 6, (-.22, 0, z+.31), out=0); ball(.045, (-.22, 0, z+.63), 'or', out=.009, u=10, v=8); ball(.05, v(.27, 0, .16), 'rubis', out=.009, u=10, v=8)
        e = P[-1]
        for i, (a, b, r) in enumerate(((.10, .14, .045), (.22, .20, .05), (.33, .16, .045), (.40, .02, .04), (.06, .26, .035), (.24, .32, .035))): ball(r, e+Vector((a, -.02*i, b)), 'ciel', sq=(1, 1, 1.25), out=.008, u=10, v=8)
        fleurs(((-.66, -.40), (-.50, -.62)), z=.08)
    else: ball(.045, (.36, -.42, .15), 'i_vertc', sq=(1, 1, .5), out=.008); ball(.05, (.56, -.36, .14), 'i_rose', sq=(1, 1, .6), out=.008)
def b_v22zebre(k):
    sol(k, 'feuil', H=()); [herbe(x, y, .09, 1.3) for x, y in ((-.68, -.34), (.60, -.56), (-.24, -.74), (.76, .16))]
    if k == 3: (lambda n: (acacia(-.50, .46, .08, 1.40, .95), decor(n)))(len(CUR['list']))
    q = quad(.10, L=.33, r=.25, hl=.35, c='poilbl', cou=(.18, .36), ct=.125, tete=.195, mus=(.125, 1.28), cm='charb', ore='long', queue='touffe', crin='charb', sab='charb', jb=.070, x=-.06); rayures(q, (-.36, -.22, -.08, .06, .20, .33), 'charb', .024); N = q['N']; g = q['h']
    for i in (3, 5, 7, 9): bague(N[i], N[min(i+1, 10)]-N[i-1], .125*(1.45-.045*i)*1.0, .018, 'charb')
    for sx in (-1, 1):
        for sy in (-1, 1):
            for z in (.30, .40): bague((q['x']+sx*.33*.86, sy*.25*.56, z), (0, 0, 1), .070, .014, 'charb', n=14)
    for s in (-1, 1): tube([g+Vector((.10, s*.13, .15)), g+Vector((.02, s*.19, .02)), g+Vector((.06, s*.18, -.10))], .014, 'charb', seg=6, out=0)
    if k == 3:
        p, t = N[4], N[6]-N[2]; t = t.normalized(); u = t.orthogonal().normalized(); w = t.cross(u)
        for i in range(12): a = 2*pi*i/12; ball(.052, p+(u*cos(a)+w*sin(a))*.20, ('i_rose', 'i_jaune', 'i_orange')[i % 3], out=.008, u=10, v=8)
        barriere((-.10, -.86, .08), (.84, -.40, .08), 5, .26, 'blanc'); fleurs(((-.62, -.50), (-.46, -.66), (-.78, -.16)), z=.08); drapeaux(.08, .80, ('i_orange', 'i_cyan'), .82, .24, .2)
def b_v22tente(k):
    z = .10
    if k == 2: sol(k, H=((.74, -.40), (-.80, .16), (.10, -.84)))
    else:
        sol(2, H=((.84, -.20), (-.84, .10))); z = .20
        for i in range(7): box((1.62, .185, .09), (.04, -.44+i*.19, .14), 'bois', bev=.012, out=.010)
    tente(1.18 if k == 2 else 1.34, 1.0, .92 if k == 2 else 1.12, 'toile', 'terre' if k == 2 else 'tissur', (.10, .18, z), 6 if k == 2 else 8); feu_camp(-.56, -.56, .08, .95 if k == 2 else 1.05); caisse(.74, -.52, .08, .22, .3)
    if k == 3:
        torche(-.76, -.12, .78); torche(.88, -.10, .78); flanc(.10, -.36, z+1.22, .36, 'or', .26); amphore((.52, -.62, .08), .30, 'terre'); tonneau((-.70, .42, .08), .14, .32); guirlande((.10, -.40, z+1.20), (.80, -.42, .60), 6, .05); guirlande((.10, -.40, z+1.20), (-.62, -.42, .60), 6, .05); serviette((-.06, -.64, .09), .1, .42, .26, ('tissur', 'or', 'tissub'), 5)
