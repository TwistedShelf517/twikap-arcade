exec(open(os_.path.join(os_.environ['TEMP'], 'twk_atelier', 'lib', 'twk_c1.py'), encoding='utf-8').read())

VIL = {26: ('v26stade', 'v26foot', 'v26coupe', 'v26basket', 'v26medaille')}
YAW = dict(v26stade=0, v26foot=-14, v26coupe=0, v26basket=-20, v26medaille=-10)
OPT = dict(v26stade=dict(pen=5, coupe='pierref', bas=.14), v26foot=dict(pen=14, bois='metal'), v26coupe=dict(pen=13, coupe='or', cote=-1), v26basket=dict(pen=11, bois='metal'), v26medaille=dict(pen=12, coupe='or'))
def b_v26stade(k):
    cyl(.96, .94, .10, (0, 0, 0), 'pierre', seg=40, bev=.02); cyl(.56, .56, .03, (0, 0, .10), 'feuil', seg=36, bev=0)
    for i in range(3): x = -.32+.32*i; w = math.sqrt(.54**2-(abs(x)+.08)**2); box((.16, 2*w, .008), (x, 0, .134), 'feuilc', bev=0, out=0)
    ligne_([(.17*cos(a), .17*sin(a), .142) for a in [2*pi*i/28 for i in range(28)]], .011, 'blanc', True); ligne_([(0, -.53, .142), (0, .53, .142)], .011, 'blanc'); ball(.05, (.03, -.03, .19), 'i_blanc', out=.008, u=12, v=8)
    n = 4 if k == 2 else 5; C = ('i_bleu', 'blanc', 'i_rouge', 'i_jaune', 'i_bleu'); a0, a1 = -48, 228; e = .34/n
    for i in range(n): r0 = .58+e*i; secteur(r0, r0+e+.004, .08, .19+.115*i, a0, a1, C[i])
    H = .19+.115*(n-1); secteur(.925, .985, .0, H+.12, a0-2, a1+2, 'marbre'); secteur(.915, .995, H+.12, H+.16, a0-2, a1+2, 'i_bleu' if k == 2 else 'or')
    for i in range(n):
        for j in range(15): a = rad(a0+6+(a1-a0-12)*(j+(i % 2)*.5)/15); q = .58+e*(i+.45); ball(.036, (q*cos(a), q*sin(a), .225+.115*i), ('i_peau', 'i_rose', 'i_jaune', 'i_vert', 'i_orange', 'poilb')[(i*5+j*7) % 6], out=.006, u=8, v=6)
    for s in (-1, 1): a = rad(a0-4 if s > 0 else a1+4); X, Y = .80*cos(a), .80*sin(a); box((.20, .42, H+.18), (.79*cos(a), .79*sin(a), (H+.18)/2), 'marbre', rot=(0, 0, a+pi/2), bev=.02); box((.23, .45, .05), (.79*cos(a), .79*sin(a), H+.20), 'i_bleu' if k == 2 else 'or', rot=(0, 0, a+pi/2), bev=.01); flanc(.79*cos(a), .79*sin(a), H+.22, .34, 'i_rouge' if s < 0 else 'i_jaune', .22)
    if k == 3:
        for a in (18, 66, 114, 162): x, y = 1.0*cos(rad(a)), .92*sin(rad(a)); tube([(x, y, H+.1), (x, y, H+.62)], .024, 'acier', seg=8, out=.009); box((.30, .05, .18), (x, y-.04, H+.68), 'metal', rot=(.3, 0, 0), bev=.01); [ball(.036, (x-.09+.09*j, y-.08, H+.68+.045*q), 'n_blanc', out=0, u=8, v=6) for j in range(3) for q in (-1, 1)]
        secteur(.70, 1.0, H+.30, H+.34, 30, 150, 'i_blanc', z2=H+.24); [flanc(1.0*cos(rad(a)), .98*sin(rad(a)), H+.14, .30, c, .18) for a, c in ((-14, 'i_vert'), (194, 'i_orange'))]; guirlande((-.60, -.72, .62), (.60, -.72, .62), 9, .06); confettis(12, .5, .5, 1.1, t=.8)
def b_v26foot(k):
    dalle(.90, .10, 'feuil', 28); ligne_([(.80*cos(a), .80*sin(a), .105) for a in [2*pi*i/40 for i in range(40)]], .014, 'blanc', True)
    if k == 3:
        for s in (-1, 1): tube([(s*.78, .34, .08), (s*.78, .34, 1.34), (s*.74, .74, .10)], .012, 'blanc', seg=6, out=.006)
        tube([(-.78, .34, .08), (-.78, .34, 1.36), (.78, .34, 1.36), (.78, .34, .08)], .040, 'i_blanc', seg=12)
        for i in range(9): x = -.70+1.4*i/8; ligne_([(x, .36, 1.34), (x*.98, .72, .12)], .008, 'blanc')
        for i in range(6): f = (i+.5)/6; ligne_([(-.77, .36+.36*f, 1.34-1.22*f), (.77, .36+.36*f, 1.34-1.22*f)], .008, 'blanc')
    z = .10; r = .54 if k == 2 else .56; y = 0 if k == 2 else -.14; lathe([(0, 0), (.36, 0), (.30, .08), (.26, .16), (.31, .22), (.27, .22), (0, .12)], 'i_bleu' if k == 2 else 'or', (0, y, z), seg=28); bfoot((0, y, z+.14+r), r)
    if k == 2: [flanc(x, .30, .08, .56, 'i_rouge', .2) for x in (-.74, .74)]
    else:
        drapeaux(.08, .60, ('i_rouge', 'i_jaune'), .84, -.24, .22); etoile((0, y-.33, .20), .09, 'i_rouge', .03, out=.007); x, yy = -.62, -.56; box((.34, .15, .10), (x, yy, .16), 'i_vert', rot=(0, 0, .3), bev=.035); ball(.10, (x-.10, yy-.02, .24), 'i_vert', sq=(.9, .8, 1), out=.010, u=14, v=10); [cyl(.020, .014, .04, (x-.12+.08*i, yy-.06+.025*i, .08), 'blanc', seg=8, bev=0, out=.005) for i in range(4)]; laurier((.58, -.60, .32), .19, 'or', (pi/2-.4, 0, 0), n=6); bfoot((.58, -.62, .30), .115)
def b_v26coupe(k):
    dalle(.90, .10, 'nuit', 28); anneau(.84, .10, .024, 'i_cyan' if k == 2 else 'or')
    if k == 2: cyl(.52, .48, .16, (0, 0, .10), 'i_bleu', seg=28, bev=.03); anneau(.47, .26, .020, 'i_blanc'); trophee((0, 0, .26), 1.28); [etoile((s*.64, -.42, .22), .12, 'i_jaune', .05) for s in (-1, 1)]
    else:
        for x, w, hh, c in ((-.52, .52, .24, 'i_blanc'), (.52, .52, .18, 'i_blanc'), (0, .56, .42, 'i_bleu')): box((w, .60, hh), (x, .04, .10+hh/2), c, bev=.02); box((w+.03, .63, .04), (x, .04, .10+hh), 'or', bev=.008, out=.009); etoile((x, -.27, .10+hh*.5), .075 if x else .12, 'or', .02, out=.006)
        trophee((0, .04, .54), 1.18); trophee((-.52, .04, .36), .62, 'metal'); trophee((.52, .04, .30), .58, 'cuivre'); laurier((0, -.34, .22), .16, 'or', (pi/2-.5, 0, 0), n=5, noeud=None); confettis(22, .85, 1.0, 1.95)
        for s in (-1, 1): cyl(.07, .10, .16, (s*.76, -.46, .14), 'charb', rot=(-.6, s*-.5, 0), seg=14); ball(.075, (s*.72, -.38, .29), 'n_jaune', sq=(1, 1, .6), out=.007, u=12, v=8)
def b_v26basket(k):
    for i in range(8): box((1.72, .175, .08), (0, -.66+i*.18, .05), 'boisc' if i % 2 else 'v26_parq', bev=.008, out=.009)
    box((.66, .86, .012), (0, .02, .092), 'i_bleu', bev=0, out=0); ligne_([(-.33, .45, .10), (-.33, -.41, .10), (.33, -.41, .10), (.33, .45, .10)], .012, 'blanc'); ligne_([(.33*cos(a), -.41+.30*sin(a), .10) for a in [pi+pi*i/14 for i in range(15)]], .012, 'blanc')
    y = .58; box((.50, .34, .16), (0, y, .15), 'nuit', bev=.04); tube(courbe([(0, y, .16), (0, y, 1.10), (0, y-.05, 1.42), (0, y-.28, 1.50)], 5), .055, 'i_rouge' if k == 2 else 'or', seg=12); b = y-.32; box((.94, .05, .64), (0, b, 1.58), 'i_blanc', bev=.02); W = [(-.17, 1.42), (.17, 1.42), (.17, 1.68), (-.17, 1.68)]; tube([(x, b-.035, z) for x, z in W], .017, 'i_rouge', closed=True, seg=6, out=0); tube([(x, b-.03, z) for x, z in ((-.46, 1.27), (.46, 1.27), (.46, 1.89), (-.46, 1.89))], .024, 'i_rouge' if k == 2 else 'or', closed=True, seg=8, out=.008)
    c = b-.27; z = 1.40; anneau(.20, z, .026, 'i_orange', loc=(0, c), out=.010); box((.12, .10, .04), (0, b-.06, z), 'i_orange', bev=.01)
    for i in range(12): a = 2*pi*i/12; d = 2*pi/12; [ligne_([(.195*cos(a), c+.195*sin(a), z-.01), (.155*cos(a+s*d), c+.155*sin(a+s*d), z-.15), (.115*cos(a), c+.115*sin(a), z-.30)], .009, 'blanc') for s in (.5, -.5)]
    bbasket((.0, c, z+.17), .165); bbasket((-.56, -.42, .26), .175)
    if k == 3:
        bbasket((.64, -.52, .24), .150); box((.62, .10, .24), (0, b+.02, 2.06), 'nuit', bev=.02); [ball(.035, (-.22+.11*i, b-.04, 2.06), ('n_rose', 'n_jaune', 'n_vert', 'n_cyan', 'n_orange')[i], out=0, u=8, v=6) for i in range(5)]
        for s in (-1, 1): lampadaire(s*.80, .52, 1.24, 'acier', .08, 'n_jaune'); box((.36, .15, .05), (s*.68, .08, .26), 'i_bleu', rot=(0, 0, s*pi/2), bev=.012); [box((.05, .12, .16), (s*.68, .08+q*.13, .16), 'acier', bev=.008, out=.008) for q in (-1, 1)]
        etoile((0, b-.03, 1.82), .07, 'or', .02, out=.006)
def mats_v(): toon('v26_parq', '#e8b878', var=.07, rvar=.06, scale=3., stretch=(.6, 7, 7)); toon('v26_arg', '#d5dce6', var=.03, rvar=0, gloss=.7); toon('v26_bro', '#d18a52', var=.03, rvar=0, gloss=.6)
def medaille(x, y, z, r, c, rb, H):
    for s in (-1, 1): poly([(s*(-.02)*r/.4, 0), (s*.20*r/.4, 0), (s*(.20*r/.4+H*.34), H), (s*(-.02*r/.4+H*.34), H)][::s], .035, rb, (x, y+(.02 if s < 0 else -.01), z+r*.92), (pi/2, 0, 0), out=.010); poly([(s*.055*r/.4, 0), (s*.125*r/.4, 0), (s*(.125*r/.4+H*.34), H), (s*(.055*r/.4+H*.34), H)][::s], .008, 'blanc', (x, y+(.02 if s < 0 else -.01)-.036, z+r*.92), (pi/2, 0, 0), out=0)
    bague((x, y-.02, z+r*1.06), (0, 1, 0), r*.16, r*.05, c, out=.009, seg=8); cyl(r, r, .10, (x, y+.05, z), c, rot=(pi/2, 0, 0), seg=36, bev=.02); tube([(x+r*.84*cos(a), y-.055, z+r*.84*sin(a)) for a in [2*pi*i/36 for i in range(36)]], r*.045, c, closed=True, seg=8, out=.007); etoile((x, y-.045, z), r*.62, 'i_blanc' if c == 'or' else c, .045, out=.009)
def b_v26medaille(k):
    dalle(.90, .10, 'i_bleu' if k == 2 else 'nuit', 10); anneau(.76, .10, .024, 'i_blanc' if k == 2 else 'or'); X = .62 if k == 2 else .84; H = 1.78 if k == 2 else 1.92
    for s in (-1, 1): cyl(.10, .08, .08, (s*X, .12, .08), 'boisf', seg=14); tube([(s*X, .12, .10), (s*X, .12, H)], .040, 'boisf', seg=10); ball(.07, (s*X, .12, H+.03), 'or', out=.010, u=12, v=8)
    tube([(-X-.08, .12, H-.06), (X+.08, .12, H-.06)], .040, 'boisf', seg=10)
    if k == 2: medaille(0, 0, .74, .46, 'or', 'i_rouge', .58)
    else:
        medaille(0, -.04, .86, .48, 'or', 'i_rouge', .58); medaille(-.62, .06, 1.02, .22, 'v26_arg', 'i_bleu', .66); medaille(.62, .06, 1.02, .22, 'v26_bro', 'i_vert', .66); laurier((0, -.16, .86), .60, 'feuil', n=9, ouv=.75)
        for x, w, hh, c in ((-.40, .36, .14, 'i_blanc'), (.40, .36, .10, 'i_blanc'), (0, .42, .24, 'i_jaune')): box((w, .30, hh), (x, -.58, .10+hh/2), c, bev=.015)
        confettis(14, .8, 1.2, 1.9)
