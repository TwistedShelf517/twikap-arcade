# TONGKITONG : héros, tong géante et objets du niveau (dessins originaux) ; mêmes outils que les voitures
lib('trois_voitures.py')
FAM.update({k: (.6, 0, 0, 0) for k in ('haut', 'bas', 'peau', 'chapeau', 'semelle', 'bride', 'bras')})
COUL.update({'haut': ('haut', '#ffffff'), 'bas': ('bas', '#ffffff'), 'peau': ('peau', '#ffffff'), 'chap': ('chapeau', '#ffffff'), 'sem': ('semelle', '#ffffff'), 'semf': ('semelle', '#b9b2b8'), 'semc': ('semelle', '#ffe9f1'), 'brid': ('bride', '#ffffff'), 'bra': ('bras', '#ffffff'), 'braf': ('bras', '#b0a8b0'),
    'chev': ('mat', '#5b3722'), 'lun': ('mat', '#12141d'), 'reflet': ('mat', '#7fd3ff'), 'blancm': ('mat', '#fbf7ee'), 'bouche': ('mat', '#9c2b36'), 'tongj': ('mat', '#ffc928'), 'tongr': ('mat', '#f0443e'), 'sable': ('mat', '#ecd09a'), 'sablef': ('mat', '#cfa968'), 'bois1': ('mat', '#c98a4d'), 'bois2': ('mat', '#b57a40'), 'bois3': ('mat', '#d99d5e'), 'boisf': ('mat', '#7d4e29'), 'fer2': ('mat', '#555d69'), 'rose': ('mat', '#ff5fa2'), 'cyan': ('mat', '#2cc9e8'), 'jaune': ('mat', '#ffcf33'), 'vert': ('mat', '#3ec45a'), 'vertf': ('mat', '#1f9145'), 'vertc': ('mat', '#7ddc63'), 'rouge': ('mat', '#ef3f36'), 'rougef': ('mat', '#b92522'), 'bleu': ('mat', '#2f74ee'), 'bleuf': ('mat', '#1e4fb8'), 'glac': ('mat', '#bfeeff'), 'glacf': ('mat', '#6cc7f2'), 'creme2': ('mat', '#fff1d6'), 'gauf': ('mat', '#d99a4e'), 'gauff': ('mat', '#b5763a'), 'coco': ('mat', '#6b4326'), 'noirm': ('mat', '#1a1420'), 'langue': ('mat', '#ff6f86'), 'violet': ('mat', '#8b5cf6'), 'gris2': ('mat', '#dfe3ea'), 'gris3': ('mat', '#aab2c0'), 'orl': ('metal', '#ffcb3d'), 'orf': ('metal', '#d9932a'), 'feu1': ('lum', '#ff6a1a'), 'feu2': ('lum', '#ffd84a'), 'led': ('lum', '#4ff3ff'), 'ledr': ('lum', '#ff4fd0'), 'rub': ('metal', '#ff3b5c'), 'saph': ('metal', '#38a0ff')})
def bez(a, b, c, d, n=6): return [tuple(sum(k*p[i] for k, p in zip(((1-t)**3, 3*t*(1-t)**2, 3*t*t*(1-t), t**3), (a, b, c, d))) for i in (0, 1)) for t in [j/n for j in range(n)]]
def semelle_pts(s=1., n=6):
    # contour d'une tong vue de dessus (longueur 1, orteils vers le haut)
    P = bez((0, -.5), (.2, -.5), (.24, -.28), (.2, -.05), n)+bez((.2, -.05), (.17, .12), (.3, .3), (.26, .42), n)+bez((.26, .42), (.22, .55), (-.2, .56), (-.25, .42), n)+bez((-.25, .42), (-.3, .28), (-.17, .1), (-.19, -.05), n)+bez((-.19, -.05), (-.23, -.3), (-.2, -.5), (0, -.5), n); return [(x*s, y*s) for x, y in P]
def reduit(P, k): # contour rétréci vers l'intérieur
    o = []; n = len(P)
    for i in range(n): a, b = Vector(P[i-1]), Vector(P[(i+1) % n]); t = (b-a).normalized(); o.append((P[i][0]-t.y*k, P[i][1]+t.x*k))
    return o
def empile(couches, no, col=None, rot=(pi/2, 0, 0), c=(0, 0, 0), mode='s', lisse=40):
    # couches = [(contour, hauteur, couleur du bord montant)…] fermé des deux côtés
    bm = bmesh.new(); R_ = []; K = []
    for P, z, k in couches: R_.append([bm.verts.new((x, y, z)) for x, y in P]); K.append(k)
    ks = sorted(set(K)); n = len(R_[0])
    for q, (a, b) in enumerate(zip(R_, R_[1:])):
        for i in range(n): f = bm.faces.new((a[i], a[(i+1) % n], b[(i+1) % n], b[i])); f.material_index = ks.index(K[q])
    f = bm.faces.new(R_[0][::-1]); f.material_index = ks.index(K[0]); f = bm.faces.new(R_[-1]); f.material_index = ks.index(K[-1]); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); _pose(bm, c, rot); _garde(bm, ks, no, mode, lisse)
def petite_tong(no, c, s, rot, sem='tongj', brid='tongr', ep=.10, n=3):
    m = Euler(rot).to_matrix(); f = lambda x, y, z: Vector(c)+m@Vector((x*s, y*s, z*s)); P = semelle_pts(s, n); empile([(reduit(P, .02*s), 0, sem), (P, .02*s, sem), (P, (ep-.02)*s, sem), (reduit(P, .025*s), ep*s, sem)], no, rot=rot, c=c, lisse=60)
    for q in (-1, 1): tb([f(0, .28, ep-.02), f(q*.09, .14, ep+.085), f(q*.20, -.06, ep-.02)], .036*s, brid, 5, 's', no=no, bouts=False)

# ---------- le héros : tête, torse, bras et jambes séparés ; accessoires par tenue (a_<tenue>_<pièce>) ----------
PIV_H = {'tete': (0, 0, 1.14), 'torse': (0, 0, .62), 'bras_g': (.325, 0, 1.06), 'bras_d': (-.325, 0, 1.06), 'jambe_g': (.165, 0, .64), 'jambe_d': (-.165, 0, .64), 'tapette': (0, 0, 0)}
def meche(no, P, r, col): tb(P, r, col, 6, 's', no=no)
def lunettes(no, col='lun', refl='reflet', z=1.60):
    for s in (-1, 1): bx((.275, .10, .185), (s*.165, -.375, z), col, (0, 0, s*.20), .05, no=no, seg=1); bx((.10, .012, .035), (s*.165-.05, -.432, z+.045), refl, (0, .5, s*.20), 0, no=no); tb([(s*.30, -.34, z+.02), (s*.41, -.05, z+.02)], .022, col, 4, no=no, bouts=False)
    bx((.10, .05, .05), (0, -.405, z+.02), col, no=no)
def yeux(no, z=1.58):
    for s in (-1, 1): bl(.095, (s*.155, -.345, z), 'blancm', (.85, .5, 1.15), 10, 7, no=no); bl(.062, (s*.150, -.385, z-.005), 'lun', (.85, .5, 1.2), 8, 6, no=no); bl(.022, (s*.150-.02, -.415, z+.03), 'blancm', (1, .6, 1), 6, 4, no=no)
def heros():
    no = 'tete'; bl(.405, (0, 0, 1.565), 'peau', (1, .94, .95), 18, 11, no=no); [bl(.09, (s*.40, .02, 1.53), 'peau', (.55, .9, 1.1), 8, 6, no=no) for s in (-1, 1)]; bl(.062, (0, -.395, 1.485), 'peau', (1, .8, .85), 8, 6, no=no); tb([(-.15, -.340, 1.400), (-.07, -.366, 1.350), (.07, -.366, 1.350), (.15, -.340, 1.400)], .018, 'bouche', 4, no=no)
    no = 'torse'; lt([(0, .56), (.215, .56), (.262, .64), (.268, .78), (.250, .96), (.185, 1.10), (.10, 1.16), (0, 1.17)], 'haut', seg=14, no=no, lisse=75, cols=['bas', 'bas', 'haut', 'haut', 'haut', 'haut', 'haut'])
    for s, q in ((1, 'g'), (-1, 'd')):
        no = 'bras_'+q; x = s*.325; bl(.118, (x-s*.015, 0, 1.055), 'haut', (1, 1, 1), 8, 6, no=no); tb([(x+s*.01, 0, 1.03), (x+s*.085, -.005, .85)], [.112, .112], 'haut', 8, no=no); tb([(x+s*.080, -.005, .88), (x+s*.095, -.03, .64)], [.074, .070], 'peau', 7, no=no, bouts=False); bl(.108, (x+s*.095, -.035, .575), 'peau', (.95, 1, 1.05), 9, 7, no=no); bl(.045, (x+s*.02, -.10, .60), 'peau', (1, 1, 1.3), 6, 5, no=no)
        no = 'jambe_'+q; x = s*.165; tb([(x, 0, .70), (x+s*.005, 0, .36)], [.140, .152], 'bas', 8, no=no); tb([(x, 0, .38), (x, -.01, .10)], [.080, .072], 'peau', 7, no=no, bouts=False); bl(.105, (x, -.05, .105), 'peau', (.9, 1.45, .62), 9, 6, no=no); petite_tong(no, (x, -.05, .0), .46, (0, 0, pi), 'tongj', 'tongr', .13)
    # Twiko : bob de plage, lunettes, maillot rayé
    no = 'a_base_tete'; lt([(.60, -.015), (.605, .01), (.415, .105), (.385, .30), (.30, .375), (0, .39)], 'chap', (0, .015, 1.70), seg=18, no=no, lisse=62); lt([(.0, .02), (.40, .075), (.60, -.016)], 'chap', (0, .015, 1.70), seg=14, no=no, lisse=180); lt([(.422, .105), (.412, .165), (.397, .165)], 'blancm', (0, .015, 1.70), seg=18, no=no, lisse=180); lunettes(no); [bl(.10, (x, y, 1.62), 'chev', (.9, .7, 1.2), 7, 5, no=no) for x, y in ((-.34, .16), (.34, .16), (-.14, .33), (.14, .33))]; bl(.085, (0, -.41, 1.87), 'blancm', (1, .35, .9), 8, 6, no=no); bl(.05, (0, -.435, 1.87), 'chap', (1, .35, .9), 7, 5, no=no)
    no = 'a_base_torse'; lt([(.276, .80), (.272, .88)], 'blancm', seg=14, no=no, lisse=180); lt([(.262, .93), (.240, .99)], 'blancm', seg=14, no=no, lisse=180)
    # Surfeur : tignasse, collier de coquillages, planche dans le dos
    no = 'a_surf_tete'; bl(.43, (0, .05, 1.64), 'chap', (1.0, .98, .92), 14, 9, no=no); lunettes(no)
    for P in (((-.20, -.36, 1.86), (-.33, -.36, 1.74), (-.42, -.22, 1.52)), ((.02, -.40, 1.88), (.22, -.40, 1.80), (.40, -.26, 1.56)), ((-.40, .10, 1.55), (-.44, .14, 1.36), (-.36, .16, 1.20)), ((.40, .10, 1.55), (.44, .14, 1.36), (.36, .16, 1.20)), ((-.16, .40, 1.55), (-.18, .44, 1.32), (-.12, .36, 1.12)), ((.16, .40, 1.55), (.18, .44, 1.32), (.12, .36, 1.12))): meche(no, P, [.12, .11, .04], 'chap')
    no = 'a_surf_torse'; [bl(.036, (.185*sin(a), -.185*cos(a)*1.02, 1.10-.07*max(0, cos(a))), 'blancm', (1, 1, 1), 6, 4, no=no) for a in [2*pi*i/12 for i in range(12)]]; P = [(.30*sin(t)*(1 if abs(t) < 9 else 1), .82*cos(t)) for t in [2*pi*i/16 for i in range(16)]]
    m = Euler((pi/2+.08, .32, 0)); empile([(reduit(P, -.03), 0, 'blancm'), (reduit(P, -.0), .03, 'cyan'), (reduit(P, -.0), .06, 'cyan'), (reduit(P, -.03), .09, 'jaune')], no, rot=tuple(m), c=(0, .42, .98), lisse=50)
    # Ninja : cagoule, bandeau à rubans, bandes aux bras
    no = 'a_nuit_tete'; bl(.425, (0, .015, 1.565), 'haut', (1, .955, .965), 18, 11, no=no); bx((.60, .16, .17), (0, -.335, 1.585), 'peau', b=.06, no=no); [bl(.075, (s*.145, -.415, 1.585), 'blancm', (1.2, .45, .75), 8, 6, no=no) for s in (-1, 1)]; [bl(.040, (s*.135, -.445, 1.58), 'lun', (1, .5, 1.1), 7, 5, no=no) for s in (-1, 1)]; [bx((.17, .05, .035), (s*.15, -.43, 1.665), 'haut', (0, s*.35, 0), 0, no=no) for s in (-1, 1)]
    lt([(.418, .14), (.432, .16), (.418, .25), (.395, .27)], 'chap', (0, .015, 1.555), seg=18, no=no, lisse=180); tb([(.05, .40, 1.74), (.14, .56, 1.70), (.10, .72, 1.52), (.20, .82, 1.36)], [.05, .07, .07, .03], 'chap', 4, no=no, plat=.25); tb([(-.05, .40, 1.74), (-.08, .58, 1.64), (-.20, .68, 1.42), (-.16, .76, 1.22)], [.05, .07, .07, .03], 'chap', 4, no=no, plat=.25); bl(.07, (0, .42, 1.75), 'chap', (1.2, .8, .9), 7, 5, no=no)
    no = 'a_nuit_torse'; lt([(.277, .62), (.285, .66), (.280, .72)], 'chap', seg=14, no=no, lisse=180); tb([(-.22, -.10, 1.08), (.0, -.275, .90), (.20, -.20, .72)], .045, 'gris3', 4, no=no, bouts=False, plat=.4); tb([(-.30, .30, 1.40), (.26, .30, .62)], .035, 'lun', 6, no=no); tb([(-.30, .30, 1.40), (-.40, .30, 1.54)], .042, 'chap', 6, no=no)
    for s, q in ((1, 'g'), (-1, 'd')): x = s*.325; no = 'a_nuit_bras_'+q; tb([(x+s*.080, -.005, .88), (x+s*.095, -.02, .74), (x+s*.095, -.03, .63)], [.085, .088, .088], 'haut', 8, no=no); lt([(.095, -.02), (.098, .05)], 'chap', (x+s*.095, -.03, .64), seg=8, no=no, lisse=180); no = 'a_nuit_jambe_'+q; tb([(s*.165, 0, .40), (s*.165, 0, .22), (s*.165, -.01, .12)], [.100, .098, .098], 'bas', 8, no=no)
    # Doré : couronne, lunettes d'or, chaîne et médaille
    no = 'a_gold_tete'; bl(.418, (0, .05, 1.62), 'chev', (1.0, .96, .90), 14, 9, no=no); lunettes(no, 'orf', 'blancm'); lt([(.36, 0), (.375, .02), (.385, .15), (.355, .15), (.35, .02)], 'orl', (0, .02, 1.86), seg=16, no=no, lisse=60)
    for i in range(8): a = 2*pi*i/8; po([(-.085, 0), (.085, 0), (0, .19)], .035, 'orl', (.375*sin(a), .02-.375*cos(a), 1.98), (pi/2, 0, a), no=no); bl(.040, (.395*sin(a), .02-.395*cos(a), 1.94), ('rub', 'saph')[i % 2], (1, 1, 1), 6, 4, no=no); bl(.036, (.375*sin(a), .02-.375*cos(a), 2.18), 'orl', (1, 1, 1), 6, 4, no=no)
    no = 'a_gold_torse'; tb([(.20*sin(a), -.205*cos(a)-.02, 1.09-.16*max(0, cos(a))**2) for a in [2*pi*i/12 for i in range(12)]], .030, 'orl', 5, ferme=True, no=no); lt([(0, -.02), (.10, -.02), (.11, .02), (.085, .035), (0, .03)], 'orl', (0, -.285, .86), 'y', 12, no=no); bx((.10, .02, .03), (0, -.325, .895), 'orf', no=no); bx((.03, .02, .10), (0, -.325, .855), 'orf', no=no)
    # Néon TM : visière lumineuse, crête, liserés
    no = 'a_neon_tete'; bl(.418, (0, .06, 1.63), 'chap', (1.0, .95, .88), 14, 9, no=no); [po([(-.10, 0), (.12, -.02), (.02+x*.2, h)], .07, 'chap', (.035, y, z), (pi/2, 0, pi/2), no=no) for y, z, h, x in ((-.30, 1.86, .24, -1), (-.12, 1.96, .30, -.2), (.08, 1.98, .32, .3), (.28, 1.88, .28, .9))]; bx((.72, .13, .17), (0, -.325, 1.60), 'lun', b=.055, no=no); bx((.60, .03, .055), (0, -.395, 1.61), 'led', b=0, no=no, lisse=180); [bx((.05, .18, .12), (s*.415, -.05, 1.58), 'ledr', no=no) for s in (-1, 1)]
    no = 'a_neon_torse'; lt([(.276, .70), (.279, .735)], 'led', seg=14, no=no, lisse=180); [tb([(s*.13, -.225, 1.08), (s*.14, -.262, .92), (s*.10, -.272, .74)], .016, 'led', 4, no=no, bouts=False) for s in (-1, 1)]
    for s, q in ((1, 'g'), (-1, 'd')): lt([(.108, -.018), (.112, .018)], 'led', (s*.405, -.003, .875), seg=9, no='a_neon_bras_'+q, lisse=180); lt([(.153, -.018), (.153, .018)], 'led', (s*.168, 0, .385), seg=9, no='a_neon_jambe_'+q, lisse=180)
    # Mika : longs cheveux, gros nœud, jupe
    no = 'a_mika_tete'; bl(.425, (0, .055, 1.62), 'chev', (1.0, .96, .92), 16, 10, no=no); yeux(no); [bl(.05, (s*.25, -.335, 1.44), 'langue', (1.2, .35, .7), 7, 5, no=no) for s in (-1, 1)]
    for P, r in ((((-.12, -.36, 1.90), (-.28, -.36, 1.80), (-.40, -.20, 1.58)), [.12, .10, .04]), (((.05, -.38, 1.90), (.26, -.36, 1.80), (.40, -.20, 1.58)), [.12, .10, .04]), (((-.36, .12, 1.60), (-.44, .18, 1.28), (-.40, .20, .98)), [.14, .13, .05]), (((.36, .12, 1.60), (.44, .18, 1.28), (.40, .20, .98)), [.14, .13, .05]), (((0, .36, 1.60), (0, .46, 1.24), (0, .42, .90)), [.22, .20, .07])): meche(no, P, r, 'chev')
    for s in (-1, 1): po([(0, -.05), (s*.24, -.15), (s*.26, .15), (0, .05)][::s], .09, 'chap', (.20, -.06, 2.02), (pi/2-.2, .15, 0), b=.02, no=no)
    bl(.065, (.20, -.10, 2.02), 'chap', (1, 1, 1), 7, 5, no=no); no = 'a_mika_torse'; lt([(.10, .74), (.262, .72), (.40, .44), (.41, .42), (.36, .42), (.20, .60)], 'haut', seg=14, no=no, lisse=70); lt([(.268, .70), (.274, .75)], 'chap', seg=14, no=no, lisse=180); lt([(.414, .418), (.392, .46)], 'blancm', seg=14, no=no, lisse=180)
    # tapette à tonneaux : manche et large raquette ajourée
    no = 'tapette'; tb([(0, 0, -.10), (0, 0, .86)], .045, 'boisf', 7, no=no); lt([(.058, 0), (.062, .22), (.05, .24)], 'rouge', (0, 0, -.10), seg=7, no=no, lisse=70); P = [(.40*cos(a)*(1.02 if abs(cos(2*a)) < .4 else .98), .46*sin(a)) for a in [2*pi*i/16 for i in range(16)]]; tb([(x, 0, 1.30+y) for x, y in P], .050, 'vert', 6, ferme=True, no=no)
    for i in range(-2, 3): h = .44*math.sqrt(max(0, 1-(i*.13/.42)**2)); bx((.050, .045, 2*h), (i*.13, 0, 1.30), 'vertc', b=0, no=no, lisse=180)
    for i in range(-2, 3): w = .38*math.sqrt(max(0, 1-(i*.15/.48)**2)); bx((2*w, .040, .050), (0, 0, 1.30+i*.15), 'vertc', b=0, no=no, lisse=180)
    return PIV_H

# ---------- la tong géante ----------
PIV_B = {'corps': (0, 0, 0), 'bras_g': (1.05, -.2, -.5), 'bras_d': (-1.05, -.2, -.5), 'oeil_g': (.52, -.80, -.28), 'oeil_d': (-.52, -.80, -.28), 'v0': (0, 0, 0), 'v1': (0, 0, 0), 'v2': (0, 0, 0), 'v3': (0, 0, 0)}
def cristal3(no, p, d, r, h, col): lt([(r*.75, 0), (r, h*.62), (0, h)], col, p, rot=Vector(d).to_track_quat('Z', 'Y').to_euler(), seg=5, no=no, lisse=20)
def flamme3(no, p, s, inc=0., k=('feu1', 'feu2')): lt([(0, 0), (.20*s, .10*s), (.25*s, .28*s), (.16*s, .58*s), (.05*s, .86*s), (0, 1.0*s)], k[0], p, rot=(0, inc, 0), seg=8, no=no, lisse=80); lt([(0, .02*s), (.13*s, .10*s), (.14*s, .24*s), (.06*s, .48*s), (0, .62*s)], k[1], (p[0], p[1]-.13*s, p[2]), rot=(0, inc, 0), seg=7, no=no, lisse=80)
def boss():
    # debout, face au joueur : contour agrandi, trois couches de mousse, crampons au dos, bride en V, visage en colère
    P = semelle_pts(5.25, 7); P = [(x*1.04, y) for x, y in P]; no = 'corps'; Q = lambda k: reduit(P, k)
    empile([(Q(.10), -.46, 'semf'), (Q(.0), -.40, 'semf'), (Q(.0), -.22, 'semf'), (Q(.05), -.20, 'blancm'), (Q(.03), -.02, 'blancm'), (Q(-.01), .0, 'sem'), (Q(-.01), .22, 'sem'), (Q(.07), .33, 'sem'), (Q(.20), .37, 'sem')], no, lisse=34)
    for i in range(9): z = -2.15+i*.52; w = .72+.34*max(0, min(1, (z+.4)/2)); bx((2*w*.92, .16, .20), (0, .50, z), 'semf', b=.04, no=no)
    empile([(Q(.34), .355, 'semc'), (Q(.36), .385, 'semc')], no, lisse=30)
    # bride : deux boudins qui se rejoignent en haut
    for s in (-1, 1): tb(courbe([(0, -.42, 1.62), (s*.30, -.80, 1.36), (s*.82, -.86, .62), (s*1.18, -.52, -.02), (s*1.24, -.10, -.22)], 3), [.19, .20, .22, .235, .25, .255, .26, .26, .255, .25, .24, .23, .22], 'brid', 9, no=no); tb(courbe([(s*.10, -.62, 1.56), (s*.36, -.97, 1.28), (s*.84, -1.06, .60), (s*1.16, -.74, .02)], 3), .035, 'blancm', 5, no=no, bouts=False)
    bl(.30, (0, -.55, 1.62), 'brid', (1, .85, 1), 12, 8, no=no)
    # yeux, paupières, sourcils
    for s in (-1, 1):
        bl(.50, (s*.52, -.42, -.28), 'blancm', (1, .72, 1.08), 16, 10, no=no); bl(.535, (s*.52, -.42, -.27), 'sem', (1.0, .74, 1.08), 14, 9, no=no, rot=(0, s*.42, 0), demi=True) if False else None
        lt([(0, .54), (.30, .47), (.475, .30), (.545, .12)][::-1], 'sem', (s*.52, -.42, -.26), rot=(.30, -s*.34, 0), seg=14, no=no, lisse=80); tb([(s*.06, -.93, -.02), (s*.45, -.99, .16), (s*.98, -.80, .42)], [.10, .125, .07], 'noirm', 6, no=no)
        bl(.215, (s*.52, -.735, -.28), 'noirm', (1, .5, 1.12), 11, 8, no='oeil_'+('g' if s > 0 else 'd')); bl(.075, (s*.52-.07, -.845, -.18), 'blancm', (1, .5, 1), 7, 5, no='oeil_'+('g' if s > 0 else 'd')); bl(.115, (s*.52+.0, -.775, -.28), 'rougef', (1, .5, 1.1), 8, 6, no='oeil_'+('g' if s > 0 else 'd')) if False else None
    # gueule : cavité, langue, dents, lèvre
    M = [(-.86, -1.02), (-.42, -.90), (0, -.86), (.42, -.90), (.86, -1.02), (.74, -1.52), (.40, -1.82), (0, -1.90), (-.40, -1.82), (-.74, -1.52)]; empile([(M, .36, 'noirm'), (M, .43, 'noirm')], no, lisse=30); bl(.40, (0, -.42, -1.70), 'langue', (1.05, .42, .42), 10, 6, no=no); tb([(x*1.02, -.44, z*1.0) for x, z in M], .085, 'semf', 7, ferme=True, no=no)
    for x, z, h in ((-.62, -.98, .30), (-.36, -.92, .27), (-.12, -.89, .24), (.12, -.89, .24), (.36, -.92, .27), (.62, -.98, .30)): po([(-.125, .02), (.125, .02), (0, -h)][::-1], .14, 'blancm', (x, -.40, z), (pi/2, 0, 0), b=.015, no=no)
    for x, z, h in ((-.46, -1.76, .27), (-.16, -1.87, .22), (.16, -1.87, .22), (.46, -1.76, .27)): po([(-.12, -.02), (.12, -.02), (0, h)], .14, 'blancm', (x, -.40, z), (pi/2, 0, 0), b=.015, no=no)
    # jambes courtes et gros pieds
    for s in (-1, 1): tb([(s*.52, .0, -2.15), (s*.56, -.02, -2.62)], [.27, .24], 'bra', 9, no=no); bl(.40, (s*.60, -.18, -2.68), 'brid', (.92, 1.35, .66), 12, 8, no=no); [bl(.13, (s*.60+x*.21, -.66, -2.76), 'blancm', (1, .8, .9), 7, 5, no=no) for x in (-1, 0, 1)]
    # bras : épaule, biceps, avant-bras, poing serré, bracelet
    for s, q in ((1, 'g'), (-1, 'd')):
        no = 'bras_'+q; x, y, z = s*1.05, -.2, -.5; bl(.30, (x, y, z), 'bra', (1, 1, 1), 11, 8, no=no); tb([(x, y, z), (x+s*.05, y, z-.42), (x, y, z-.76)], [.23, .285, .19], 'bra', 10, no=no); tb([(x, y, z-.70), (x, y-.03, z-1.02), (x, y-.05, z-1.30)], [.20, .275, .21], 'bra', 10, no=no); lt([(.235, -.07), (.265, -.05), (.265, .05), (.235, .07)], 'noirm', (x, y-.05, z-1.24), seg=10, no=no, lisse=60)
        for i in range(6): a = 2*pi*i/6; pointe((x+.25*cos(a), y-.05+.25*sin(a), z-1.24), (cos(a), sin(a), 0), .055, .15, 'gris2', seg=4, no_=no)
        bl(.345, (x, y-.06, z-1.60), 'bra', (1, .98, .92), 12, 8, no=no); [bl(.125, (x-s*.21+s*i*.14, y-.33, z-1.66), 'bra', (.9, 1, 1.15), 7, 5, no=no) for i in range(4)]; bl(.13, (x-s*.27, y-.24, z-1.46), 'bra', (1.1, 1, 1.2), 7, 5, no=no)
    # variantes : fleur, glace, feu, couronne
    no = 'v0'; [bl(.21, (.30*cos(a), -.86, 1.62+.30*sin(a)), 'blancm', (1, .4, 1), 8, 6, no=no) for a in [2*pi*i/6 for i in range(6)]]; bl(.17, (0, -.93, 1.62), 'jaune', (1, .55, 1), 9, 6, no=no)
    no = 'v1'; [cristal3(no, (x, y, z), d, r, h, c) for x, y, z, d, r, h, c in ((0, .0, 2.55, (0, 0, 1), .24, .95, 'glac'), (-.48, .0, 2.48, (-.35, 0, 1), .20, .72, 'glacf'), (.48, .0, 2.48, (.35, 0, 1), .20, .74, 'glacf'), (-.88, .0, 2.20, (-.7, 0, 1), .17, .55, 'glac'), (.88, .0, 2.20, (.7, 0, 1), .17, .55, 'glac'), (0, -.62, 1.70, (0, -1, .5), .17, .42, 'glac'), (.18, -.60, 1.66, (.6, -1, .3), .11, .30, 'glacf'), (-.18, -.60, 1.66, (-.6, -1, .3), .11, .30, 'glacf'))]; [lt([(.085, 0), (0, -h)][::-1], 'glac', (x, -.44, -1.92), seg=5, no=no, lisse=180) for x, h in ((-.55, .28), (-.28, .40), (.05, .30), (.34, .44), (.60, .26))]
    no = 'v2'; [flamme3(no, (x, y, z), s, i) for x, y, z, s, i in ((0, 0, 2.40, 1.35, 0), (-.50, 0, 2.38, 1.0, -.30), (.50, 0, 2.38, 1.05, .30), (-.92, 0, 2.10, .75, -.6), (.92, 0, 2.10, .75, .6), (0, -.62, 1.62, .55, 0))]
    no = 'v3'; lt([(.80, 0), (.86, .04), (.90, .34), (.82, .34), (.78, .04)], 'orl', (0, .0, 2.52), seg=20, no=no, lisse=60)
    for i in range(9): a = 2*pi*i/9; po([(-.20, 0), (.20, 0), (0, .46)], .07, 'orl', (.86*sin(a), -.86*cos(a), 2.82), (pi/2, 0, a), no=no); bl(.085, (.86*sin(a), -.86*cos(a), 3.31), 'orl', (1, 1, 1), 7, 5, no=no); bl(.095, (.90*sin(a), -.90*cos(a), 2.70), ('rub', 'saph')[i % 2], (1, 1, 1), 7, 5, no=no)
    lt([(0, -.02), (.30, -.02), (.33, .05), (.25, .09), (0, .08)], 'orl', (0, -.80, 1.62), 'y', 14, no=no); bl(.12, (0, -.90, 1.62), 'rub', (1, .6, 1), 8, 6, no=no)
    return PIV_B

# ---------- objets du niveau ----------
def etoile3(no, c, r, ep, col, rot=(pi/2, 0, 0)): po([((r if i % 2 == 0 else r*.46)*cos(pi/2+pi*i/5), (r if i % 2 == 0 else r*.46)*sin(pi/2+pi*i/5)) for i in range(10)], ep, col, c, rot, no=no)
def objets():
    Z = {}
    # pièce (axe y, face au joueur) : tranche crantée, étoile en relief des deux côtés
    no = 'piece'; lt([(0, -.045), (.285, -.045), (.30, -.065), (.36, -.065), (.385, -.03), (.385, .03), (.36, .065), (.30, .065), (.285, .045), (0, .045)], 'orl', axe='y', seg=18, no=no, lisse=35); etoile3(no, (0, -.04, 0), .215, .035, 'orf'); etoile3(no, (0, .04, 0), .215, .035, 'orf', (-pi/2, 0, 0))
    # tonneau : douves bombées, cercles de fer, tongs qui dépassent
    def tonneau(no, C, fer):
        prof = [(.455, -.525), (.535, -.30), (.565, 0), (.535, .30), (.455, .525)]; n = 14; bm = bmesh.new(); R_ = [[bm.verts.new((r*cos(2*pi*i/n), h, r*sin(2*pi*i/n))) for i in range(n)] for r, h in prof]
        for a, b in zip(R_, R_[1:]):
            for i in range(n): f = bm.faces.new((a[i], a[(i+1) % n], b[(i+1) % n], b[i])); f.material_index = (i*5 % 3)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); _garde(bm, C, no, 's', 60)
        for h, r in ((-.30, .55), (.30, .55), (0, .577)): lt([(r-.005, -.05), (r+.022, -.045), (r+.022, .045), (r-.005, .05)], fer, (0, h, 0), 'y', 14, no=no, lisse=60)
        for s in (-1, 1): lt([(.455, 0), (.40, 0), (.39, -.06), (0, -.06)], C[1], (0, s*.525, 0), rot=(-s*pi/2, 0, 0), seg=12, no=no, lisse=40)
        for i, (k, b) in enumerate((('rose', 'blancm'), ('cyan', 'blancm'), ('jaune', 'rouge'))): petite_tong(no, ((i-1)*.23, -.52, (i % 2)*.10-.05), .62, (pi-.25-(i-1)*.1, (i-1)*.28, (i-1)*.25), k, b, .10, 2)
    tonneau('tonneau', ['bois1', 'bois2', 'bois3'], 'fer2'); tonneau('tonneau2', ['bleu', 'bleuf', 'bleu'], 'jaune')
    # crabe : carapace, yeux sur tiges, pinces ; pattes en deux groupes
    no = 'crabe'; bl(.46, (0, 0, .40), 'rouge', (1.18, .86, .66), 14, 9, no=no); bl(.40, (0, -.10, .33), 'jaune', (1.05, .80, .50), 10, 6, no=no); [bl(.05, (x, -.12, z), 'rougef', (1, 1, .5), 6, 4, no=no) for x, z in ((-.22, .665), (.0, .70), (.22, .665))]
    for s in (-1, 1): tb([(s*.15, -.22, .58), (s*.17, -.28, .80)], .030, 'rouge', 5, no=no); bl(.105, (s*.17, -.30, .87), 'blancm', (1, 1, 1.05), 9, 7, no=no); bl(.055, (s*.165, -.385, .87), 'lun', (1, .6, 1.1), 7, 5, no=no); tb([(s*.02, -.39, .915), (s*.29, -.36, 1.0)], .028, 'rougef', 4, no=no); tb([(s*.42, -.20, .42), (s*.64, -.32, .52)], .060, 'rouge', 6, no=no); bl(.185, (s*.72, -.36, .60), 'rouge', (1.0, .75, 1.15), 10, 7, no=no); po([(-.05, 0), (.10, .02), (.12, .26), (.02, .16)], .10, 'rougef', (s*.72+.0, -.31, .70), (pi/2, 0, 0), b=.015, no=no); po([(.05, 0), (-.10, .02), (-.13, .24), (-.03, .15)][::-1], .10, 'rouge', (s*.72, -.31, .70), (pi/2, 0, 0), b=.015, no=no)
    tb([(-.10, -.40, .40), (0, -.425, .375), (.10, -.40, .40)], .018, 'lun', 4, no=no)
    for i in range(6): s = -1 if i < 3 else 1; y = ((i % 3)-1)*.24; no = 'patte_'+'ab'[i % 2]; tb([(s*.38, y, .32), (s*.62, y*1.25, .34), (s*.70, y*1.35, .02)], [.055, .048, .022], 'rougef', 5, no=no)
    # seau de plage
    no = 'seau'; lt([(0, .0), (.68, .0), (.72, .06), (.90, 1.34), (.98, 1.36), (.98, 1.44), (.90, 1.46), (.84, 1.38), (.70, .16)], 'rouge', seg=20, no=no, lisse=50, cols=['rougef', 'rougef', 'rouge', 'jaune', 'jaune', 'jaune', 'rougef', 'rougef', 'rougef']); lt([(.845, .55), (.875, .80)], 'jaune', seg=20, no=no, lisse=180); etoile3(no, (0, -.875, .82), .24, .05, 'blancm', (pi/2-.13, 0, 0)); bl(.78, (0, 0, 1.18), 'sable', (1, 1, .28), 14, 6, no=no); tb([(.95*cos(a), .10, 1.42+.62*sin(a)) for a in [pi*i/10 for i in range(11)]], .045, 'blancm', 6, no=no); tb([(.28, .18, 1.30), (.42, .22, 2.05)], .05, 'bleu', 6, no=no); bx((.26, .07, .12), (.435, .225, 2.10), 'bleu', (0, .18, 0), .02, no=no)
    # tong d'or et socle
    no = 'trophee'; P = semelle_pts(2.15, 5); empile([(reduit(P, .05), 0, 'orf'), (P, .06, 'orl'), (P, .20, 'orl'), (reduit(P, .06), .26, 'orl')], no, rot=(pi/2, 0, 0), c=(0, .13, 1.15), lisse=45)
    for s in (-1, 1): tb(courbe([(0, -.12, 1.75), (s*.20, -.36, 1.52), (s*.42, -.16, 1.05)], 3), .085, 'orf', 7, no=no)
    bl(.12, (0, -.18, 1.76), 'rub', (1, .8, 1), 9, 6, no=no); no = 'socle'; lt([(0, 0), (.86, 0), (.86, .14), (.70, .20), (.62, .62), (.76, .70), (.76, .84), (0, .84)], 'bleuf', seg=18, no=no, lisse=35, cols=['jaune', 'jaune', 'bleuf', 'bleuf', 'jaune', 'jaune', 'bleu']); etoile3(no, (0, -.655, .40), .17, .06, 'jaune')
    # cornet de glace
    no = 'glace'; lt([(0, -.62), (.05, -.60), (.27, .02), (.30, .06), (.24, .08)], 'gauf', seg=12, no=no, lisse=60, cols=['gauff', 'gauf', 'gauff', 'gauf']); bl(.30, (0, 0, .24), 'rose', (1, 1, .92), 12, 8, no=no); bl(.25, (.02, 0, .56), 'creme2', (1, 1, .92), 11, 7, no=no); bl(.085, (.02, -.02, .83), 'rouge', (1, 1, 1), 8, 6, no=no); tb([(.02, 0, .88), (.07, .02, 1.02)], .018, 'vertf', 4, no=no); [bx((.022, .022, .10), (.27*cos(a)*.98, .27*sin(a)*.98, .30+.09*sin(a*3)), ('jaune', 'cyan', 'vertc')[i % 3], (.5*sin(a*2), .6, a), no=no) for i, a in enumerate([2*pi*i/9 for i in range(9)])]; tb([(-.14, .05, .52), (-.24, .08, 1.02)], .055, 'gauff', 6, no=no)
    # boulon
    no = 'rivet'; lt([(.16, -.30), (.16, .02), (.36, .02), (.40, .06), (.40, .16), (.33, .24), (.16, .29), (0, .30)], 'orl', seg=12, no=no, lisse=40); bx((.40, .09, .06), (0, 0, .30), 'orf', b=0, no=no, lisse=30)
    # modules du sol (1 de large, 3 de profondeur, dessus à 0) : planches ; poutre d'acier ajourée
    no = 'sol_bois'
    for i, (c, h) in enumerate((('bois1', 0), ('bois3', -.012), ('bois2', -.004))): x = -.5+(i+.5)/3; bx((.322, 3.04, .16), (x, 0, -.08+h), c, b=.022, no=no); [bl(.026, (x, y, h+.002), 'boisf', (1, 1, .5), 5, 4, no=no) for y in (-1.36,)]
    bx((1.0, .16, .30), (0, -1.33, -.31), 'boisf', b=0, no=no, lisse=30); bx((1.0, .16, .30), (0, 1.33, -.31), 'boisf', b=0, no=no, lisse=30); bx((.12, .20, .36), (-.5, -1.36, -.31), 'bois2', b=.018, no=no)
    no = 'sol_acier'; bx((1.0, 3.0, .11), (0, 0, -.055), 'gris2', b=0, no=no, lisse=30); bx((1.0, .20, .08), (0, -1.40, -.51), 'gris2', b=0, no=no, lisse=30); bx((1.0, .20, .08), (0, 1.40, -.51), 'gris2', b=0, no=no, lisse=30)
    for s in (-1, 1): tb([(-.5*s, -1.42, -.11), (.5*s, -1.42, -.48)], .042, 'gris3', 4, no=no, bouts=False)
    bx((.09, .10, .40), (-.5, -1.42, -.30), 'gris2', b=0, no=no, lisse=30); [bl(.045, (x, -1.505, z), 'gris3', (1, .5, 1), 6, 4, no=no) for x, z in ((-.5, -.10), (-.5, -.50), (0, -.295))]; [bl(.038, (x, -1.25, .0), 'gris3', (1, 1, .4), 5, 4, no=no) for x in (-.25, .25)]
    # échelon (hauteur .55), poteau (hauteur 1), nacelle d'ascenseur
    no = 'echelon'; [bx((.13, .13, .56), (s*.42, 0, .275), 'gris2', b=.02, no=no) for s in (-1, 1)]; tb([(-.42, 0, .275), (.42, 0, .275)], .058, 'blancm', 6, no=no, bouts=False)
    no = 'poteau'; tb([(0, 0, 0), (.01, 0, .5), (0, 0, 1)], [.16, .15, .16], 'bois2', 7, no=no, bouts=False); [lt([(.17, -.03), (.195, 0), (.17, .03)], 'creme2', (0, 0, .70+i*.055), seg=7, no=no, lisse=180) for i in range(3)]
    no = 'nacelle'; bx((3.0, 2.6, .20), (0, 0, .125), 'cyan', b=.03, no=no); bx((2.8, 2.3, .22), (0, 0, -.09), 'bleuf', b=.03, no=no); [bx((.30, .03, .16), (x, -1.305, .125), 'jaune', (0, .5, 0), 0, no=no, lisse=30) for x in (-1.2, -.6, 0, .6, 1.2)]; [cy(.11, .10, (s*1.30, 0, .24), 'gris3', 'z', 8, no=no) for s in (-1, 1)]
    # palmier : tronc courbe à anneaux, palmes dentelées, noix
    no = 'palmier'; T = courbe([(0, 0, 0), (.10, 0, .34), (.02, 0, .70), (-.14, 0, 1.0)], 4); tb(T, [.052-.024*i/12+(.006 if i % 2 else 0) for i in range(13)], 'bois2', 8, no=no, cols=['bois2', 'boisf']*6, bouts=False); p = Vector(T[-1])
    for i in range(8):
        a = 2*pi*i/8+.2; d = Vector((cos(a), sin(a), 0)); e = Vector((-sin(a), cos(a), 0)); L = .44*(1+.12*(i % 2)); bm = bmesh.new(); C = [p+d*L*f+Vector((0, 0, .13*sin(pi*f*.75)-.26*f*f+.015*(i % 3))) for f in (0, .2, .42, .64, .84, 1.)]; W = (.012, .085, .105, .095, .060, .004); R_ = []
        for c, w in zip(C, W): R_.append((bm.verts.new(c-e*w-Vector((0, 0, w*.55))), bm.verts.new(c+Vector((0, 0, .012))), bm.verts.new(c+e*w-Vector((0, 0, w*.55)))))
        for q, g in zip(R_, R_[1:]):
            for j in (0, 1): f = bm.faces.new((q[j], g[j], g[j+1], q[j+1])); f.material_index = (i+j) % 2
        bm.normal_update()
        if sum(f.normal.z for f in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
        g = bmesh.ops.duplicate(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:]); F = [x for x in g['geom'] if isinstance(x, bmesh.types.BMFace)]; bmesh.ops.reverse_faces(bm, faces=F); bmesh.ops.translate(bm, verts=[x for x in g['geom'] if isinstance(x, bmesh.types.BMVert)], vec=(0, 0, -.004))
        for f in F: f.material_index = 2
        _garde(bm, ['vert', 'vertc', 'vertf'], no, 's', 70)
    [bl(.038, p+Vector((.045*cos(a), .045*sin(a), -.03)), 'coco', (1, 1, 1.1), 8, 6, no=no) for a in (-2.2, -1.1, .3, 1.7)]
    # décor de plage : parasol, château de sable, chaise longue
    no = 'parasol'; tb([(0, 0, 0), (.12, 0, 2.5)], .05, 'blancm', 6, no=no); n = 12; bm = bmesh.new(); H = [[bm.verts.new((.12+r*cos(2*pi*i/n), r*sin(2*pi*i/n), z)) for i in range(n)] for r, z in ((1.30, 1.98), (1.24, 2.10), (.72, 2.42))]; ap = bm.verts.new((.12, 0, 2.60))
    for a, b in zip(H, H[1:]):
        for i in range(n): f = bm.faces.new((a[i], a[(i+1) % n], b[(i+1) % n], b[i])); f.material_index = (i//2) % 2
    for i in range(n): f = bm.faces.new((H[-1][i], H[-1][(i+1) % n], ap)); f.material_index = (i//2) % 2
    f = bm.faces.new(H[0][::-1]); f.material_index = 2; _garde(bm, ['rouge', 'blancm', 'rougef'], no, 's', 50); bl(.07, (.12, 0, 2.63), 'jaune', (1, 1, 1), 7, 5, no=no); bl(.55, (0, 0, .02), 'sable', (1, 1, .28), 10, 5, no=no)
    no = 'chateau'; bl(1.15, (0, 0, 0), 'sablef', (1, .8, .18), 14, 5, no=no); bx((1.10, .80, .50), (0, 0, .34), 'sable', b=.05, no=no, tap=(.9, .9))
    for x, y, r, h in ((-.52, -.36, .24, .80), (.52, -.36, .24, .80), (-.46, .34, .20, .70), (.46, .34, .20, .70), (0, .02, .27, 1.25)):
        lt([(r*1.1, 0), (r*.92, h), (r*1.12, h+.05), (r*1.12, h+.16), (0, h+.16)], 'sable', (x, y, .08), seg=10, no=no, lisse=45); lt([(r*1.02, 0), (0, r*1.7)], 'rouge' if h > 1 else 'cyan', (x, y, h+.24), seg=9, no=no, lisse=180)
    po([(-.13, 0), (.13, 0), (.13, .20), (0, .32), (-.13, .20)], .03, 'boisf', (0, -.42, .10), (pi/2, 0, 0), no=no); tb([(0, .02, 1.75), (0, .02, 2.12)], .018, 'boisf', 4, no=no); po([(0, 0), (.30, .08), (0, .18)], .02, 'jaune', (0, .03, 1.94), (pi/2, 0, 0), no=no)
    return {k: (0, 0, 0) for k, _ in P3}
PIV_O = {'patte_a': (0, 0, .30), 'patte_b': (0, 0, .30)}

SUJETS = {'tong-heros': heros, 'tong-boss': boss, 'tong-objets': objets}
def export_nd(path, j):
    # exporte des pièces nommées, chacune posée à son pivot
    begin('s_'+j['key'], (0, 0, 0), 0); debut3(); PV = dict(SUJETS[j['v']]()); PV.update(PIV_O if j['v'] == 'tong-objets' else {}); O = []; tot = {}
    # ombres : chaque objet du niveau seul ; le personnage entier (tenue par tenue)
    noms = [k for k, _ in P3]; tout = dict(P3); T = {}
    if j['v'] == 'tong-objets':
        for k in noms: g = {q: tout[(q, False)] for q in noms if q == k or k.startswith('patte') and q == 'crabe'}; P3.clear(); P3.update({(q, False): v for q, v in g.items()}); T[(k, False)] = assemble3([k], sol=-9, force=.62, port=.5)[(k, False)]
    else:
        var = sorted({k.split('_')[1] for k in noms if k.startswith('a_')} | {k for k in noms if k[0] == 'v' and k[1:].isdigit()}) or ['']; com = [k for k in noms if not k.startswith('a_') and not (k[0] == 'v' and k[1:].isdigit())]
        P3.clear(); P3.update({(k, False): tout[(k, False)] for k in com if k != 'tapette'}); T.update(assemble3(sol=-9, force=.60, port=.5 if 'heros' in j['v'] else 1.1))
        for v in var:
            ac = [k for k in noms if k.startswith('a_'+v+'_') or k == v]; P3.clear(); P3.update({(k, False): tout[(k, False)] for k in com+ac if k != 'tapette'}); T.update(assemble3(ac, sol=-9, force=.60, port=.5 if 'heros' in j['v'] else 1.1))
        if 'tapette' in noms: P3.clear(); P3[('tapette', False)] = tout[('tapette', False)]; T.update(assemble3(sol=-9, force=.5, port=.4))
    for (k, _), X in T.items():
        if k.endswith(('bras_d', 'jambe_d', 'oeil_d')): continue
        b = k.split('_', 2)[2] if k.startswith('a_') else k; p = PV.get(k) or PV.get(b) or (0, 0, 0); X = ([(x-p[0], y-p[1], z-p[2]) for x, y, z in X[0]], *X[1:]); o = maille(X, k, enc=True); o.location = p; O.append(o); tot[k] = [tris3(X), len(X[0])]
    exporte3(path, O); open(path[:-4]+'.json', 'w').write(js3.dumps(tot))
