import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {10: ('v10chateau', 'v10couronne', 'v10cheval', 'v10epees', 'v10bouclier')}
YAW = dict(v10chateau=-14, v10couronne=-10, v10cheval=-28, v10epees=0, v10bouclier=-12)
OPT = dict(v10chateau=dict(pen=6, coupe='pierref'), v10couronne=dict(pen=15, coupe='or'), v10cheval=dict(vivant=True), v10epees=dict(pen=13, coupe='metal', cote=-1), v10bouclier=dict(pen=14, coupe='boisc'))
def creneaux(x0, x1, y, z, n, c, s=.10):
    for i in range(n): box((s, .12, s), (x0+(x1-x0)*i/(n-1), y, z+s/2), c, bev=.012, out=.010)
def b_v10chateau(k):
    calme(.02); rond(k, r=.98); c, t = ('pierre', 'tuileb') if k == 2 else ('marbre', 'saphir'); z = .09; h_ = .50; box((1.10, .74, h_), (0, .10, z+h_/2), c, bev=.02); creneaux(-.42, .42, -.24, z+h_, 6, c); arche((0, -.275, z), .30, .40, 'pierref' if k == 2 else 'or', 'nuit', rond=True); [tube([(x, -.315, z), (x, -.315, z+.36)], .010, 'metalf', seg=6, out=0) for x in (-.09, -.03, .03, .09)]; box((.30, .46, .045), (0, -.56, z+.005), 'bois', bev=.008); [box((.30, .025, .05), (0, -.40-.13*i, z+.008), 'boisf', bev=0, out=0) for i in range(3)]
    if k == 2: [tour_(x, -.20, .19, .74, c, t, .44, z) for x in (-.58, .58)]; tour_(0, .22, .27, 1.08, c, t, .52, z); flanc(0, .22, z+1.62, .26, 'tissur', .22); fenetre((0, -.045, z+.84), 0, .11, .16, cadre='pierref', vitre='nuit', croix=False)
    else:
        for x in (-.60, .60): tour_(x, -.22, .20, .84, c, t, .46, z); anneau(.215, z+.84, .024, 'or', loc=(x, -.22)); flanc(x, -.22, z+1.32, .24, 'tissur', .18); fenetre((x, -.42, z+.56), 0, .09, .14, cadre='or', vitre='lampe', croix=False)
        for x in (-.40, .40): tour_(x, .34, .19, 1.14, c, 'tissur', .46, z)
        tour_(0, .18, .28, 1.30, c, t, .56, z); anneau(.295, z+1.30, .030, 'or', loc=(0, .18)); flanc(0, .18, z+1.90, .22, 'or', .20); fenetre((0, -.105, z+1.04), 0, .13, .19, cadre='or', vitre='lampe', croix=False)
        [banniere(x, -.30, z+.44, .15, .32, 'tissur') for x in (-.29, .29)]; [torche(s*.30, -.74, .34) for s in (-1, 1)]; [arbre((x, y, .06), .52, .15) for x, y in ((-.84, -.44), (.84, -.44))]; fleurs(((-.56, -.66), (.56, -.66)))
def b_v10couronne(k):
    rond(k); c = 'pierre' if k == 2 else 'marbre'; cyl(.56, .52, .12, (0, 0, .09), c, seg=10, bev=.02); cyl(.38, .36, .34, (0, 0, .21), c, seg=10, bev=.015); cyl(.48, .48, .08, (0, 0, .55), c if k == 2 else 'or', seg=10, bev=.015); ball(.50, (0, 0, .72), 'tissur' if k == 2 else 'tissuv', sq=(1, 1, .28), u=26, v=12); [ball(.055, (.50*cos(a), .50*sin(a), .70), 'or', out=.008, u=10, v=8) for a in [pi/4+pi/2*i for i in range(4)]]
    if k == 2: couronne((0, 0, .82), .36, .42, 'or', 7)
    else:
        couronne((0, 0, .82), .44, .54, 'or', 8, 'rubis'); [tube([(.44*cos(a)*w, .44*sin(a)*w, .82+q) for w, q in ((1., .36), (.92, .62), (.60, .82), (0, .90))], .030, 'or', seg=8, out=.009) for a in [pi/4+pi/2*i for i in range(4)]]; ball(.085, (0, 0, 1.78), 'rubis', out=.010); ball(.04, (0, 0, 1.88), 'or', out=.008)
        tube([(-.74, -.46, .12), (-.36, -.50, .92)], .032, 'or', seg=10); gemme((-.35, -.50, .90), .10, 'rubis'); tas_or((.52, -.54, .07), .22, 12); [flanc(s*.80, .22, .06, 1.12, c_, .26) for s, c_ in ((-1, 'tissur'), (1, 'tissuv'))]; [lampadaire(x, -.64, .40, 'or', .06) for x in (-.16, .22) if False]; anneau(.545, .215, .022, 'or')
def b_v10cheval(k):
    rond(k); q = cheval(.10, 'poilbl', 'poilr' if k == 2 else 'or', 'rosep', sab='poilg' if k == 2 else 'or')
    if k == 2: selle(q, 'tissub', 'or', .22); bride(q, 'brun'); barriere((-.80, .54, .05), (.62, .62, .05), 6, .34, 'boisc'); fleurs(((-.30, -.66), (.36, -.66)))
    else:
        selle(q, 'tissur', 'or', .36); bride(q); H = q['h']; box((.26, .26, .08), (-.02, 0, q['zc']+.27), 'brun', bev=.03); box((.06, .24, .14), (-.15, 0, q['zc']+.33), 'or', bev=.02, out=.010); [etoile((x, -.262, q['zc']+.02), .07, 'or', .02, out=.005) for x in (-.16, .14)]; B = q['B']; ball(1., (.33, 0, q['zc']+.02), 'or', sq=(.10, B[1]*.86, B[2]*.90), out=.010)
        lame(courbe([H+Vector((.02, 0, .16)), H+Vector((-.06, 0, .40)), H+Vector((-.24, 0, .52)), H+Vector((-.40, 0, .42))], 4), [.03, .05, .06, .07, .075, .08, .08, .075, .07, .06, .05, .03, .01], (0, 1, 0), 'tissur'); [flanc(x, .56, .05, 1.36, c, .30) for x, c in ((-.66, 'tissur'), (.50, 'tissub'))]
        raye([(.05, 0), (.045, 1.30), (0, 1.42)], ('tissur', 'blanc'), 2, (-.62, -.42, .06), (0, .42, 0), sub=6, tors=9.); cyl(.10, .05, .10, (-.51, -.42, .30), 'or', rot=(0, .42, 0), seg=16, bev=.01); fleurs(((.10, -.70), (.36, -.66), (.60, -.56)))
def b_v10epees(k):
    rond(k)
    if k == 2: roc((0, .02, .22), .42); roc((-.42, -.20, .12), .18); roc((.40, -.24, .12), .16); epee((.34, -.02, .22), (-.44, -.04, 1.62), 1.15, 'metal', 'or', 'tissub'); epee((-.34, -.10, .22), (.44, -.12, 1.62), 1.15, 'metal', 'or', 'tissur'); fleurs(((-.60, -.52), (.62, -.50)))
    else:
        cyl(.62, .56, .16, (0, .02, .09), 'marbre', seg=10, bev=.02); anneau(.57, .255, .024, 'or', loc=(0, .02)); cyl(.40, .36, .20, (0, .02, .25), 'marbre', seg=10, bev=.02); epee((.46, .02, .34), (-.56, 0, 1.98), 1.45, 'metal', 'or', 'tissub'); epee((-.46, -.08, .34), (.56, -.10, 1.98), 1.45, 'metal', 'or', 'tissur'); bouclier((0, -.20, 1.00), .62, 'tissur', 'or'); laurier((0, -.02, 1.02), .62, 'or', 9)
        [flanc(s*.84, .24, .05, 1.10, c, .26) for s, c in ((-1, 'tissub'), (1, 'tissur'))]; [torche(s*.62, -.52, .44) for s in (-1, 1)]; tas_or((0, -.66, .06), .20, 10); [cristal((x, y, .06), .07, .26, c, (0, b, 0)) for x, y, c, b in ((-.34, -.66, 'saphir', -.2), (.34, -.66, 'rubis', .2))]
def b_v10bouclier(k):
    rond(k)
    if k == 2: [tube([(s*.34, .22, .08), (s*.10, .02, 1.30)], .035, 'boisf', seg=10) for s in (-1, 1)]; tube([(-.30, .02, .32), (.30, .02, .32)], .035, 'boisf', seg=10); bouclier((0, 0, .86), 1.12, 'i_bleu', 'blanc'); fleurs(((-.56, -.50), (.58, -.46)))
    else:
        cyl(.62, .56, .16, (0, .04, .09), 'marbre', seg=10, bev=.02); anneau(.57, .255, .024, 'or', loc=(0, .04)); [tube([(-s*.50, .12, .22), (s*.62, .10, 2.02)], .030, 'boisc', seg=10) for s in (-1, 1)]; [lathe([(0, 0), (.06, .06), (.045, .12), (0, .30)], 'or', (s*.62, .10, 2.00), (0, s*.55, 0), seg=4, angle=20) for s in (-1, 1)]; [lame([(s*(.50-.02*i), .06-.01*i, 1.74-.08*i) for i in range(5)], [.02, .07, .08, .06, .01], (.6, 0, .8*-s), 'tissur') for s in ()]
        bouclier((0, 0, 1.10), 1.30, 'saphir', 'tissur'); P = [(0, 0), (.05, .12), (.0, .20), (-.05, .12)]; [ball(.055, (x*1.30, -.12, 1.10+zz*1.30), 'rubis', out=.007, u=12, v=8) for x, zz in ((-.38, .36), (.38, .36), (0, -.50))]; couronne((0, .02, 1.82), .20, .20, 'or', 6); [banniere(s*.72, -.02, 1.34, .24, .72, c) for s, c in ((-1, 'tissur'), (1, 'tissub'))]; [tube([(s*.72, .02, .08), (s*.72, .02, 1.40)], .024, 'boisf', seg=8) for s in (-1, 1)]; [bouclier((x, -.52, .30), .34, c, 'or', True, (pi/2-.35, 0, 0)) for x, c in ((-.40, 'tissur'), (.42, 'tissub'))]; tas_or((.02, -.62, .06), .16, 9, False)
