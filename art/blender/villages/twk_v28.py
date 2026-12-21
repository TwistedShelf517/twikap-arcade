exec(open(os_.path.join(os_.environ['TEMP'], 'twk_atelier', 'lib', 'twk_c1.py'), encoding='utf-8').read())

VIL = {28: ('v28baleine', 'v28calmar', 'v28fugu', 'v28sirene', 'v28trident')}
YAW = dict(v28baleine=-26, v28calmar=-6, v28fugu=-16, v28sirene=-8, v28trident=-8)
OPT = dict(v28baleine=dict(vivant=True, bas=.09), v28calmar=dict(vivant=True, bas=.12), v28fugu=dict(vivant=True, bas=.12), v28sirene=dict(vivant=True, bas=.12), v28trident=dict(pen=13, coupe='pierref', cote=-1))
def mats_v(): toon('v28_peau', '#b8784a', var=.02, rvar=0); toon('v28_nacre', '#ffe3ee', var=.02, rvar=0, gloss=.8); toon('v28_pourp', '#c64a8c', var=.04, rvar=.03, gloss=.4)
def sol(k):
    dalle(.90, .10, 'gresc', 28)
    for x, y, r in ((-.72, .22, .10), (.70, .30, .12)): roc((x, y, .11), r, 'pierref')
    if k == 3: anneau(.86, .10, .024, 'or')
def etoile_mer(x, y, z=.12, r=.12, c='i_orange', t=.4): etoile((x, y, z), r, c, .04, (0, 0, t), out=.009)
def b_v28baleine(k):
    eau_(.94); c = 'i_bleu'; z = .46; ball(1., (.06, 0, z), c, sq=(.60, .42, .40), u=32, v=20); ball(1., (.11, -.015, z-.075), 'blanc', sq=(.565, .405, .335), out=0, u=30, v=18); T_ = courbe([(-.36, 0, z+.02), (-.62, 0, z+.10), (-.82, 0, z+.34), (-.84, 0, z+.58)], 5); tube(T_, [.25-.0125*i for i in range(16)], c, seg=18)
    for s in (-1, 1):
        ball(.26, (-.84-.03, s*.20, z+.66), c, sq=(.50, 1.05, .22), rot=(s*.42, -.25, s*.35), u=18, v=10); ball(.24, (.12, s*.44, z-.14), c, sq=(.60, 1.0, .20), rot=(-s*.55, 0, -s*.35), u=18, v=10); oeil((.47, s*.285, z+.08), .062, (.62, s*.75, .1)); ball(.045, (.54, s*.25, z-.05), 'i_rose', sq=(1, .5, .6), rot=(0, 0, s*.7), out=0, u=10, v=6)
    ligne_([(.655*cos(a*.9)*1.0, -.44*sin(a)*.98, z-.02+.05*cos(a*2)) for a in [.12+.95*i/10 for i in range(11)]], .012, 'nuit'); [ligne_([(.10+.09*i, -.41+.02*i, z-.16), (.16+.09*i, -.34+.02*i, z-.27)], .010, 'neigef') for i in range(4)]; CUR['tete'] = Vector((.42, -.05, z+.28)); t = z+.40; x = .20
    tube([(x, 0, t-.03), (x, 0, t+.22)], [.030, .045], 'ciel', seg=10, out=.009)
    for s in (-1, 1): tube(courbe([(x, 0, t+.20), (x+s*.10, 0, t+.38), (x+s*.24, 0, t+.36), (x+s*.30, 0, t+.20)], 5), [.045, .046, .047, .048, .048, .047, .045, .042, .038, .034, .030, .026, .022, .018, .014, .010], 'ciel', seg=10, out=.009)
    for a, b in ((-.34, .10), (.36, .08), (0, .46)): ball(.036, (x+a, -.04, t+b), 'ciel', sq=(1, 1, 1.3), out=.007, u=10, v=8)
    if k == 3:
        lathe([(0, .10), (.13, .09), (.20, .03), (.22, -.04), (0, -.04)], 'sable', (-.26, 0, z+.365), seg=20); palmier((-.28, 0, z+.42), .62, .72); coffre((-.10, -.10, z+.38), .22, .1); etoile_mer(-.58, -.60, .07, .11); couronne((.40, 0, z+.31), .13, .15, n=6); bouee((.62, -.58, .09), (.15, 0, 0), .13, .04)
        n = len(CUR['list']); ball(.12, (0, 0, 0), 'i_orange', sq=(1.2, .6, .85), u=16, v=10); poly([(0, 0), (.13, .10), (.13, -.10)], .04, 'i_orange', (.10, .02, 0), (pi/2, 0, 0), out=.009); oeil((-.09, -.055, .03), .026, (-.3, -1, 0)); tourne(CUR['list'][n:], (0, 0, 0), (0, 35, 0), (-.40, -.66, .36)); [ball(.028, (-.40+a, -.70, b), 'ciel', out=.006, u=8, v=6) for a, b in ((-.16, .14), (.04, .10), (.14, .20))]
def b_v28calmar(k):
    sol(k); c = 'v28_pourp' if k == 2 else 'coral'; z = .46; y = .10
    lathe([(0, 0), (.24, 0), (.32, .16), (.315, .42), (.22, .74), (.10, .96), (0, 1.02)], c, (0, y, z+.26), seg=30)
    for s in (-1, 1): poly([(s*.12, .92), (s*.46, .66), (s*.44, .54), (s*.24, .52)][::-s], .06, c, (0, y+.03, z+.26), (pi/2, 0, 0), bev=.02)
    ball(.33, (0, y-.04, z+.16), c, sq=(1.08, 1, .92), u=26, v=16); H = Vector((0, y-.04, z+.18)); CUR['tete'] = Vector((0, y-.10, z+.66)); oeil2(H, .33, .44, -.86, .16, .30); joues(H, .33, 'i_rose', .74, -.70, -.16, .13); sourire(H, .33, 'nuit', .20, -1.0, -.18, .045)
    for i, (a, b) in enumerate(((.36, .10), (.15, .20), (.02, .40))): ball(.05-.008*i, (a*.6-.05, y-.27+.03*i, z+.68+.13*i), 'rosep', sq=(1, .4, 1), out=0, u=10, v=8)
    A = (-150, -118, -62, -30, 20, 70, 110, 160)
    for i, a in enumerate(A):
        d = Vector((cos(rad(a)), sin(rad(a)), 0)); up = k == 3 and i in (0, 3); e = Vector((-d.y, d.x, 0))*(1 if i % 2 else -1); o = Vector((0, y, z))
        P = [o+d*.14+Vector((0, 0, -.02)), o+d*.40+Vector((0, 0, -.04)), o+d*.62+Vector((0, 0, .26)), o+d*.74+Vector((0, 0, .62)), o+d*.60+Vector((0, 0, .84))] if up else [o+d*.14+Vector((0, 0, -.04)), o+d*.38+Vector((0, 0, -.18)), Vector((d.x*.60, y*.6+d.y*.60, .17)), Vector((d.x*.78, y*.3+d.y*.76, .16))+e*.08, Vector((d.x*.74, y*.3+d.y*.70, .22))+e*.22]
        Q = courbe(P, 5); m = len(Q); tube(Q, [.095*(1-.80*j/(m-1)) for j in range(m)], c, seg=12)
        for j in range(5, m-2, 3): ball(.026*(1-.5*j/m), Q[j]+Vector((0, -.055*(1-.7*j/m), -.035 if not up else 0)), 'rosep', sq=(1, .6, 1), out=0, u=8, v=6)
    if k == 2: corail(-.66, -.40, .08, .8, 'i_orange'); etoile_mer(.60, -.58)
    else:
        coffre((0, -.60, .10), .74, 0); p = Vector((.60*cos(rad(-150)), y+.60*sin(rad(-150)), z+.92)); piece(p+Vector((0, .02, .06)), .15); p = Vector((.60*cos(rad(-30)), y+.60*sin(rad(-30)), z+.94)); ball(.12, p, 'v28_nacre', out=.010, u=18, v=12); ball(.03, p+Vector((-.04, -.10, .05)), 'i_blanc', out=0, u=8, v=6); corail(-.74, -.30, .08, .8, 'i_violet'); corail(.76, -.20, .08, .75, 'i_orange'); etoile_mer(-.46, -.72); bulles(((-.34, 0, 1.70, .07), (.32, 0, 1.56, .055), (.42, 0, 1.78, .04)))
def b_v28fugu(k):
    sol(k); r = .46 if k == 2 else .50; C = Vector((0, .04, .86 if k == 2 else .96)); bulles(((0, 0, .24, .15), (-.18, -.10, .20, .10), (.20, -.06, .20, .11), (.02, -.22, .17, .07)), 'ciel'); ball(r, C, 'i_jaune', sq=(1.04, 1, .96), u=30, v=20); ball(r*.965, C+Vector((0, -.045, -.055)), 'blanc', sq=(1.0, .97, .90), out=0, u=28, v=18)
    N = 58
    for i in range(N):
        t = 1-2*(i+.5)/N; a = i*2.39996; q = math.sqrt(1-t*t); v = Vector((q*cos(a), q*sin(a), t))
        if v.y < -.52 and -.45 < v.z < .72 and abs(v.x) < .70: continue
        p = C+Vector((v.x*r*1.02, v.y*r*.98, v.z*r*.94)); cyl(.040, .002, .13, p, 'i_orange' if v.z > -.25 else 'creme', rot=v.to_track_quat('Z', 'Y').to_euler(), seg=8, bev=0, out=.009)
    for a, b, q in ((-.16, .40, .07), (.12, .42, .055), (.0, .46, .045)): ball(q, C+Vector((a, -r*.56+abs(a)*.2, b*r/.5)), 'i_orange', sq=(1.1, .5, .6), rot=(.7, 0, 0), out=0, u=10, v=8)
    oeil2(C, r, .40, -.80, .20, .25); CUR['tete'] = C+Vector((0, -.05, .22)); bague(C+Vector((0, -r*.97, -.06)), (0, 1, 0), .062, .030, 'i_rose', out=.009, seg=10); joues(C, r, 'i_rose', .60, -.72, -.06, .11)
    for s in (-1, 1): ball(.20, C+Vector((s*r*1.10, -.04, -.02)), 'i_orange', sq=(.85, .22, .95), rot=(0, s*.5, -s*.35), out=.011, u=16, v=10)
    ball(.18, C+Vector((0, r*1.1, .06)), 'i_orange', sq=(.25, .9, 1.1), u=14, v=10); corail(-.62, -.30, .08, .95 if k == 2 else 1.15, 'coral'); algue(.66, -.10, .08, .52); algue(.76, .06, .08, .42); etoile_mer(.40, -.66)
    if k == 3:
        corail(.62, -.32, .08, 1.0, 'i_violet'); algue(-.76, .10, .08, .72); algue(-.66, .20, .08, .58, 'jade'); coquille((-.24, -.62, .12), .20, 'cremer', (pi/2-.5, 0, 0)); ball(.07, (-.24, -.70, .20), 'v28_nacre', out=.008, u=14, v=10); couronne(C+Vector((0, .0, r*.88)), .17, .18, n=6); bulles(((-.62, 0, 1.40, .07), (.64, 0, 1.52, .085), (.56, 0, 1.76, .05), (-.50, 0, 1.68, .05)))
        n = len(CUR['list']); q = .13; ball(q, (0, 0, 0), 'i_cyan', u=18, v=12); ball(q*.95, (0, -.014, -.018), 'blanc', out=0, u=18, v=12); [cyl(.018, .002, .05, Vector((cos(a), 0, sin(a)))*q, 'i_bleu', rot=Vector((cos(a), 0, sin(a))).to_track_quat('Z', 'Y').to_euler(), seg=6, bev=0, out=.006) for a in [2*pi*i/10 for i in range(10)]]; oeil2((0, 0, 0), q, .40, -.80, .20, .27); tourne(CUR['list'][n:], (0, 0, 0), (0, 0, 0), (.62, -.42, .74))
def b_v28sirene(k):
    sol(k); pe = 'v28_peau'; q1, q2 = ('i_orange', 'i_jaune'); y = .06
    if k == 2: lathe([(0, 0), (.50, 0), (.48, .16), (.38, .34), (.30, .40), (0, .40)], 'pierre', (-.06, .10, .08), seg=9, angle=20)
    else: coquille((0, .42, .34), .86, 'cremer', (pi/2-.10, 0, 0), 9); lathe([(0, 0), (.54, 0), (.52, .14), (.42, .32), (.34, .38), (0, .38)], 'v28_nacre', (0, .12, .08), seg=26)
    z = .50; T_ = courbe([(0, y, z+.16), (.02, y-.20, z+.08), (.16, -.42, z-.12), (.42, -.56, z-.26), (.70, -.50, z-.22), (.86, -.34, z-.02)], 5); m = len(T_); tube2(T_, lambda t: .175*(1-.72*t), [q1, q2], pas=3, seg=18); e = T_[-1]
    for a, s in ((.55, -1), (-.65, 1)): ball(.20, e+Vector((.09*s*-.6+.02, .04, .13)), q1, sq=(.40, .22, 1.0), rot=(0, a, .3), out=.011, u=14, v=10)
    lathe([(0, 0), (.165, 0), (.175, .12), (.150, .30), (.10, .37), (0, .39)], 'mauve', (0, y, z+.16), seg=24); anneau(.172, z+.20, .026, 'or', loc=(0, y), out=.007)
    for s in (-1, 1): G = [(s*.13, y, z+.47), (s*.30, y-.04, z+.40), (s*.34, y-.16, z+.24)] if (k == 2 or s < 0) else [(s*.13, y, z+.47), (s*.32, y-.04, z+.52), (s*.42, y-.08, z+.74)]; tube(G, .052, pe, seg=12); ball(.064, G[-1], pe, out=.010, u=14, v=10); bague(Vector(G[1]).lerp(Vector(G[2]), .7), Vector(G[2])-Vector(G[1]), .056, .016, 'or', out=0)
    tt = .265; H = Vector((0, y-.01, z+.53+tt*.86)); ch = 'turq'; ball(tt*1.10, H+Vector((0, .055, .045)), ch, sq=(1, .92, 1), u=24, v=16)
    for s in (-1, 1): tube(courbe([H+Vector((s*tt*.80, .06, .10)), H+Vector((s*tt*1.10, .04, -.16)), H+Vector((s*tt*.95, .02, -.42)), H+Vector((s*tt*1.20, -.02, -.62))], 5), [.10, .115, .12, .125, .125, .12, .115, .11, .10, .095, .085, .075, .06, .05, .035, .02], ch, seg=12)
    tube(courbe([H+Vector((0, .16, .12)), H+Vector((-.05, .24, -.22)), H+Vector((.05, .22, -.56))], 6), [.17, .18, .185, .185, .18, .17, .16, .14, .12, .10, .07, .05, .02], ch, seg=12); tete_(H, tt, pe); [ball(.10, H+Vector((a*tt, -.62*tt, b*tt)), ch, sq=(1.2, .6, .8), rot=(0, r_, 0), out=.009, u=12, v=8) for a, b, r_ in ((-.48, .70, -.5), (.10, .80, .1), (.56, .62, .6))]; etoile(H+Vector((tt*.86, -.12, tt*.62)), .085, 'i_rose', .03, out=.008)
    if k == 2: corail(-.66, -.36, .08, .85); etoile_mer(-.30, -.66); bulles(((-.52, 0, 1.26, .06), (.50, 0, 1.44, .05)))
    else:
        couronne(H+Vector((0, .02, tt*.86)), .15, .17, n=6, coussin='saphir'); p = Vector((.42, y-.08, z+.86)); ball(.10, p, 'v28_nacre', out=.010, u=18, v=12); ball(.024, p+Vector((-.03, -.085, .04)), 'i_blanc', out=0, u=8, v=6); corail(-.76, -.26, .08, 1.0, 'i_violet'); corail(-.50, -.62, .08, .7, 'coral'); algue(.80, .16, .08, .66); [ball(.050, (x, yy, .15), 'v28_nacre', out=.008, u=12, v=8) for x, yy in ((-.16, -.70), (-.04, -.76), (.10, -.80))]; bulles(((-.62, 0, 1.30, .07), (.70, 0, 1.40, .06), (-.52, 0, 1.56, .045)))
def b_v28trident(k):
    sol(k); g = 'laiton' if k == 2 else 'or'; w = .055 if k == 2 else .066; lathe([(0, 0), (.44, 0), (.42, .12), (.32, .26), (.24, .32), (0, .32)], 'pierre', (0, .04, .08), seg=9, angle=20); z = 1.34 if k == 2 else 1.42; tube([(0, .04, .30), (0, .04, z)], w, g, seg=14); [bague((0, .04, q), (0, 0, 1), w*1.15, w*.40, g, out=.008) for q in (.52, .72, z-.14)]
    x = .30 if k == 2 else .36; tube(courbe([(-x, .04, z+.34), (-x*1.02, .04, z+.12), (-x*.62, .04, z-.06), (0, .04, z-.10), (x*.62, .04, z-.06), (x*1.02, .04, z+.12), (x, .04, z+.34)], 6), w*.95, g, seg=14); tube([(0, .04, z-.10), (0, .04, z+.44)], w*.95, g, seg=14)
    for a, b in ((-x, z+.32), (x, z+.32), (0, z+.42)): lathe([(0, 0), (w*.9, 0), (w*2.1, .02), (w*.9, .16), (0, .28)], g, (a, .04, b), seg=4, angle=10)
    ball(.085, (0, -.02, z-.10), 'saphir' if k == 2 else 'rubis', out=.010, u=16, v=10); coquille((0, -.36, .13), .26 if k == 2 else .30, 'cremer', (pi/2-.35, 0, 0)); corail(-.62, -.20, .08, .8); algue(.64, -.10, .08, .5)
    if k == 3:
        ball(.10, (0, -.46, .24), 'v28_nacre', out=.010, u=18, v=12); colonne(-.58, .36, 1.10, .10, 'marbre', .08); colonne(.62, .34, .66, .10, 'marbre', .08); corail(.60, -.40, .08, .85, 'i_violet'); algue(-.80, .02, .08, .6, 'jade')
        P = [(.32*cos(a)*(1-.25*i/40), .04+.32*sin(a)*(1-.25*i/40), .42+.70*i/40) for i, a in enumerate([4*pi*i/40-pi/2 for i in range(41)])]; tube(P, [.012+.030*sin(pi*i/40) for i in range(41)], 'ciel', seg=8, out=.008); etoile_mer(-.34, -.68); tas_or((.26, -.68, .10), .17, 10, False); bulles(((-.30, 0, 1.76, .06), (.56, 0, 1.30, .07), (.64, 0, 1.60, .05), (-.62, 0, 1.52, .055)))
