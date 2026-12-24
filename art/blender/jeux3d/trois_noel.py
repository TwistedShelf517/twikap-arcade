# NOËL dans les jeux 3D (Carnage, Tongkitong, Bolide) : objets légers, cotes en mètres réduites au 1/10. Repère : x gauche, y arrière, z haut.
lib('trois_ville.py')
from math import atan2, hypot
COUL.update({k: ('mat', c) for k, c in {'sap1': '#17492e', 'sap2': '#23693f', 'neig': '#f6faff', 'neigb': '#cddff2', 'tron': '#5b3a22', 'rgn': '#cf1330', 'rgf': '#960c22', 'blcn': '#fffdf8', 'orn': '#f2b632', 'orf': '#c58718', 'vrn': '#15803d', 'vrf': '#0e5a2b', 'blun': '#2f74d8',
    'pain': '#b56f37', 'paif': '#8d5226', 'glac': '#fff6e8', 'four': '#faf6ee', 'fouf': '#d9d6d8', 'ren': '#7b4c2b', 'renc': '#a8744a', 'andl': '#8a5b34', 'anfc': '#b98a5a', 'logc': '#8f5a30', 'logf': '#74461f', 'caro': '#f08a24', 'char': '#17171c', 'peaun': '#f3c19a', 'rosn': '#ff6fa0', 'fern': '#20303a', 'glab': '#dff0fb', 'glaf': '#a9cbe6'}.items()})
COUL.update({'l_r': ('lum', '#ff3a3a'), 'l_j': ('lum', '#ffd352'), 'l_v': ('lum', '#52ff86'), 'l_b': ('lum', '#62ccff'), 'l_f': ('lum', '#ffc65c'), 'l_n': ('lum', '#ff2323')})
def Bo(r, c, col, sq=(1, 1, 1), seg=8, an=5, no='x', rot=(0, 0, 0), demi=False): bl(r*S_, s3(c), col, sq, seg, an, no=no, rot=rot, demi=demi)
def Po(pts, ep, col, c=(0, 0, 0), rot=(0, 0, 0), no='x', cote=None, b=0): po([(x*S_, y*S_) for x, y in pts], ep*S_, col, s3(c), rot, b*S_, no=no, cote=cote)
def etoile(r, no, c, ep=.16, col='l_j', n=5): Po([((r if i % 2 == 0 else r*.45)*sin(pi*i/n), (r if i % 2 == 0 else r*.45)*cos(pi*i/n)) for i in range(2*n)], ep, col, (c[0], c[1]+ep/2, c[2]), (pi/2, 0, 0), no)
def rayure(P, r, no, c1='rgn', c2='blcn', seg=8): tb([s3(p) for p in P], r*S_, c1, seg, no=no, cols=[(c1, c2)[i % 2] for i in range(len(P))])
def crosse(h, R, no, x=0, s=1, n=9, m=8, r=.16): # canne en sucre d'orge : montant puis crosse
    P = [(x, 0, h*i/n) for i in range(n+1)]+[(x+s*R*(1-cos(pi*i/m*1.12)), 0, h+R*sin(pi*i/m*1.12)) for i in range(1, m+1)]; rayure(P, r, no)
def noeud(no, c, s=1., col='orn', cf='orf'): [Bo(.20*s, (c[0]+q*.21*s, c[1], c[2]+.05*s), col, (1.15, .55, .8), 7, 4, no, (0, q*.35, 0)) for q in (-1, 1)]; Bo(.09*s, (c[0], c[1], c[2]+.04*s), cf, seg=6, an=4, no=no)
def sapin(no, orne, et=4, seg=9, h=6.4):
    L([(.34, 0), (.24, 1.2)], 'tron', seg=6, no=no); z = .75
    for i in range(et): r = 2.05*(1-i/(et+.35)); H = h*.42*(1-i*.10); d = i*.35; L([(0, .22), (r*.62, .10), (r, 0), (r*.90, .30), (r*.50, H*.52), (.06, H)], 'sap2', (0, 0, z), 'z', seg, no, cols=['sap1', 'sap1', 'neig', 'neig' if i % 2 else 'sap2', 'sap2'], dep=d, lisse=35); z += H*.52
    if not orne: return
    z = .75; K = ('rgn', 'orn', 'blun', 'l_r', 'l_j', 'l_b', 'l_v')
    for i in range(et):
        r = 2.05*(1-i/(et+.35)); H = h*.42*(1-i*.10); m = 7-i
        for q in range(m): a = 2*pi*q/m+i*.7; k = K[(q*3+i*2) % 7]; rr = r*.74; Bo(.17 if k[0] != 'l' else .11, (rr*cos(a), rr*sin(a), z+H*.27+.12), k, seg=6, an=4, no=no)
        z += H*.52
    etoile(.55, no, (0, 0, h+.62))
def cadeau(no, t, col, rub): x, y, z = t; B((x, y, z), (0, 0, z/2), col, no=no, b=.04); B((x*.20, y+.03, z+.03), (0, 0, z/2), rub, no=no); B((x+.03, y*.20, z+.03), (0, 0, z/2), rub, no=no); noeud(no, (0, 0, z+.05), max(x, y)*.95, rub, 'orf' if rub == 'orn' else 'rgf')
def bonnet(no, pen=1, seg=9): # bonnet pour une tête de rayon 1 : le bord de fourrure est posé en z = 0
    L([(.86, -.20), (1.12, -.16), (1.16, .10), (.98, .24), (.80, .10)], 'four', seg=seg, no=no, cols=['fouf', 'four', 'four', 'four'], lisse=80)
    P = [(0, 0, .02), (.02, .03, .45), (.10, .10, .86), (.32, .20, 1.18), (.66, .30, 1.26), (.96, .36, 1.05)]; tb([(x*S_*pen, y*S_, z*S_) for x, y, z in P], [q*S_ for q in (1.0, .86, .62, .42, .27, .16)], 'rgn', seg, no=no); Bo(.27, (1.04*pen, .38, .88), 'four', seg=7, an=5, no=no)
def bois(no, s=1.): # bois de renne : pieds écartés de 1
    for q in (-1, 1):
        A = [(q*.5, 0, 0), (q*.62, .02, .36), (q*.86, .05, .74), (q*.96, .02, 1.16), (q*.88, -.04, 1.52)]; Tu([tuple(v*s for v in p) for p in A], [.085*s, .08*s, .07*s, .055*s, .03*s], 'andl', 6, no)
        for a, b, c in ((A[1], (q*.40, -.10, .66), .055), (A[2], (q*1.20, -.06, .98), .055), (A[3], (q*.70, -.08, 1.40), .045)): Tu([tuple(v*s for v in a), tuple(v*s for v in b)], [c*s, c*.45*s], 'anfc', 5, no)
        Bo(.12*s, (q*.5*s, 0, .02*s), 'four', (1, 1, .6), 6, 4, no)
def renne(no, x, y, z, k=0, nez=False):
    o = lambda a, b, c: (x+a, y+b, z+c); Bo(.42, o(0, 0, 1.15), 'ren', (.72, 1.45, .80), 8, 5, no); Tu([o(0, -.45, 1.30), o(0, -.72, 1.72)], [.20, .15], 'ren', 6, no); Bo(.20, o(0, -.88, 1.86), 'renc', (.8, 1.35, .85), 7, 4, no); Bo(.085, o(0, -1.16, 1.83), 'l_n' if nez else 'char', seg=6, an=4, no=no)
    for i, (a, b) in enumerate(((-.17, -.42), (.17, -.42), (-.17, .42), (.17, .42))): d = (.34 if (i+k) % 2 else -.30); Tu([o(a, b, .95), o(a, b+d*.6, .50), o(a, b+d*1.3, .12 if d < 0 else .22)], [.09, .07, .05], 'ren', 5, no)
    for q in (-1, 1): Tu([o(q*.08, -.80, 2.02), o(q*.26, -.74, 2.34), o(q*.34, -.80, 2.62)], [.035, .03, .015], 'anfc', 5, no); Tu([o(q*.26, -.74, 2.34), o(q*.42, -.92, 2.44)], [.028, .012], 'anfc', 5, no)
    Bo(.10, o(0, .66, 1.32), 'four', seg=6, an=4, no=no); L([(.31, -.05), (.33, 0), (.31, .05)], 'rgn', o(0, -.30, 1.22), 'y', 8, no)
def noel():
    sapin('n_sapin', True); sapin('n_sapinl', False, 3, 7, 6.)
    crosse(2.5, .52, 'n_sucre')
    cadeau('n_cad1', (1.15, 1.15, .95), 'rgn', 'orn'); cadeau('n_cad2', (.95, 1.25, .75), 'vrn', 'blcn'); cadeau('n_cad3', (.85, .85, 1.15), 'blun', 'orn')
    no = 'n_tas'; [(B((a, b, h), (x, y, z+h/2), c, (0, 0, r), no, .03), B((a*.18, b+.03, h+.03), (x, y, z+h/2), d, (0, 0, r), no), B((a+.03, b*.18, h+.03), (x, y, z+h/2), d, (0, 0, r), no)) for a, b, h, x, y, z, r, c, d in ((1.2, 1.1, .9, -.55, 0, 0, .2, 'rgn', 'orn'), (1., .9, 1.2, .7, .1, 0, -.25, 'vrn', 'blcn'), (.7, .7, .6, .1, -.95, 0, .5, 'blun', 'orn'), (.8, .7, .55, -.3, .05, .9, -.2, 'orn', 'rgn'))]
    no = 'n_bonh'; Bo(.86, (0, 0, .70), 'neig', (1, 1, .9), 10, 6, no); Bo(.60, (0, 0, 1.72), 'neig', seg=9, an=6, no=no); Bo(.42, (0, 0, 2.52), 'neig', seg=9, an=6, no=no); L([(.30, -.12), (.50, -.08), (.52, .06), (.34, .12)], 'rgn', (0, 0, 2.16), 'z', 9, no); B((.20, .10, .66), (.24, -.50, 1.82), 'rgn', (.25, 0, .1), no)
    L([(.62, 0), (.62, .07), (.38, .09), (.40, .62), (0, .62)], 'char', (0, 0, 2.82), 'z', 9, no, cols=['char', 'char', 'rgn', 'char']); L([(.085, 0), (0, .46)], 'caro', (0, -.38, 2.52), 'y', 6, no); [Bo(.055, (q*.15, -.38, 2.64), 'char', seg=6, an=4, no=no) for q in (-1, 1)]; [Bo(.07, (0, -.60-.02*i, 1.55+.24*i), 'char', seg=6, an=4, no=no) for i in range(2)]
    [Tu([(q*.50, 0, 1.80), (q*1.05, -.12, 2.16), (q*1.26, -.16, 2.42)], [.05, .04, .025], 'tron', 5, no) for q in (-1, 1)]
    no = 'n_chalet'; W_, D_, H_ = 5.2, 4.4, 2.7; [B((W_+(.12 if i % 2 else 0), D_+(.12 if i % 2 else 0), H_/6), (0, 0, H_/12+i*H_/6), 'logc' if i % 2 else 'logf', no=no) for i in range(6)]
    for q in (-1, 1): Po([(-W_/2, 0), (W_/2, 0), (0, 2.5)], .14, 'logc', (0, q*D_/2+(.14 if q > 0 else 0), H_), (pi/2, 0, 0), no)
    for q in (-1, 1): a = atan2(2.5, W_/2); l = hypot(2.5, W_/2)+.75; m = (q*(W_/4+.16), 0, H_+1.25-.10); B((l, D_+1.1, .20), m, 'tron', (0, q*a, 0), no); B((l+.12, D_+1.2, .34), (m[0]+q*.16, 0, m[2]+.24), 'neig', (0, q*a, 0), no, .10)
    B((.62, .62, 1.5), (1.25, .6, H_+2.0), 'brq1', no=no); B((.80, .80, .24), (1.25, .6, H_+2.82), 'neig', no=no, b=.08)
    B((1.05, .12, 1.9), (0, -D_/2-.05, .95), 'rgn', no=no); B((1.35, .10, .16), (0, -D_/2-.06, 1.98), 'neig', no=no); L([(.20, -.05), (.34, 0), (.20, .05)], 'vrn', (0, -D_/2-.14, 1.42), 'y', 9, no); noeud(no, (0, -D_/2-.22, 1.16), .5, 'rgn', 'rgf')
    for x in (-1.65, 1.65): B((.95, .10, .95), (x, -D_/2-.06, 1.42), 'glac', no=no); B((.78, .12, .78), (x, -D_/2-.07, 1.42), 'l_f', no=no); B((.07, .16, .80), (x, -D_/2-.07, 1.42), 'glac', no=no); B((.80, .16, .07), (x, -D_/2-.07, 1.42), 'glac', no=no); B((1.12, .26, .16), (x, -D_/2-.12, .90), 'neig', no=no)
    [Bo(.10, (-W_/2-.30+i*(W_/2+.30)/6, -D_/2-.62, H_-.32+i*2.62/6), ('l_r', 'l_j', 'l_v', 'l_b')[i % 4], seg=6, an=4, no=no) for i in range(7)]; [Bo(.10, (W_/2+.30-i*(W_/2+.30)/6, -D_/2-.62, H_-.32+i*2.62/6), ('l_b', 'l_r', 'l_j', 'l_v')[i % 4], seg=6, an=4, no=no) for i in range(6)]
    no = 'n_lampe'; L([(.34, 0), (.34, .16), (.16, .30), (.10, .60), (.08, 3.9), (.16, 4.0), (0, 4.02)], 'fern', seg=7, no=no); L([(.20, 0), (.34, .62), (.30, .66)], 'l_f', (0, 0, 4.02), 'z', 6, no); L([(.46, 0), (.10, .34), (0, .42)], 'fern', (0, 0, 4.66), 'z', 6, no); L([(.44, .06), (.16, .34), (0, .46)], 'neig', (0, 0, 4.68), 'z', 6, no)
    L([(.36, -.10), (.58, 0), (.36, .10), (.28, 0), (.36, -.10)], 'vrn', (0, -.14, 3.1), 'y', 10, no); noeud(no, (0, -.28, 2.62), .8, 'rgn', 'rgf'); [Bo(.07, (.47*cos(a), -.24, 3.1+.47*sin(a)), k, seg=6, an=4, no=no) for a, k in ((.6, 'l_j'), (1.6, 'rgn'), (2.7, 'l_j'), (3.7, 'rgn'), (5.6, 'l_j'))]
    # arche au-dessus de la piste : deux sucres d'orge géants et une guirlande (largeur 22 m)
    no = 'n_arche'; crosse(7.2, 1.2, no, -11., 1, 14, 9, .34); crosse(7.2, 1.2, no, 11., -1, 14, 9, .34); N_ = 26; G = [(-10.+20.*i/N_, 0, 8.0-1.35*sin(pi*i/N_)) for i in range(N_+1)]; Tu(G, .11, 'vrn', 5, no); [Bo(.20, (x, 0, z-.24), ('l_r', 'l_j', 'l_v', 'l_b')[i % 4], (1, 1, 1.25), 6, 4, no) for i, (x, _, z) in enumerate(G) if 0 < i < N_]
    etoile(.95, no, (0, -.05, 6.35), .22); [Bo(.9, (q*11., 0, .2), 'neig', (1.2, 1.2, .55), 9, 5, no, demi=True) for q in (-1, 1)]
    no = 'n_igloo'; R_ = 2.6; T_ = [(R_*cos(a), R_*sin(a)*.92) for a in [pi/2*i/5 for i in range(6)]]; L(T_[:-1]+[(0, R_*.92)], 'glab', seg=12, no=no, cols=['glab', 'glaf', 'glab', 'neig', 'neig'], lisse=20); L([(1.05, 0), (1.05, 1.3)], 'glab', (0, -1.95, .55), 'y', 10, no); L([(.72, 0), (.01, .01)], 'fern', (0, -3.27, .55), 'y', 10, no); L([(1.06, 0), (.74, .02)], 'neig', (0, -3.25, .55), 'y', 10, no)
    no = 'n_pain'; C_ = [(0, 0), (.30, .0), (.42, .10), (.36, .95), (.42, 1.15), (.98, 1.05), (1.14, 1.22), (1.08, 1.45), (.46, 1.62), (.42, 1.72), (.60, 1.98), (.62, 2.30), (.44, 2.60), (.16, 2.74)]; P = [(x+.0, y) for x, y in C_[1:]]; Po(P+[(-x, y) for x, y in P[::-1]]+[(0, .62)], .34, 'pain', (0, .17, 0), (pi/2, 0, 0), no, 'paif')
    [Bo(.08, (q*.22, -.19, 2.34), 'char', (1, .5, 1), 6, 4, no) for q in (-1, 1)]; Tu([(-.24, -.19, 2.10), (0, -.19, 1.99), (.24, -.19, 2.10)], .035, 'glac', 4, no); [Bo(.10, (0, -.19, z), k, (1, .5, 1), 6, 4, no) for z, k in ((1.55, 'rgn'), (1.18, 'vrn'), (.86, 'rgn'))]; [Tu([(q*.88, -.18, 1.06), (q*1.0, -.18, 1.42)], .035, 'glac', 4, no) for q in (-1, 1)]; [Tu([(q*.08, -.18, .24), (q*.40, -.18, .24)], .035, 'glac', 4, no) for q in (-1, 1)]
    for no, c1, c2 in (('n_suce1', 'rosn', 'blcn'), ('n_suce2', 'l_b', 'blcn')):
        Tu([(0, 0, 0), (0, 0, 2.3)], .08, 'blcn', 6, no); n = 10
        for i in range(n): a0, a1 = 2*pi*i/n, 2*pi*(i+1)/n; Po([(0, 0), (.85*cos(a0), .85*sin(a0)), (.85*cos((a0+a1)/2), .85*sin((a0+a1)/2)), (.85*cos(a1), .85*sin(a1))], .26, (c1 if c1[0] != 'l' else 'blun') if i % 2 else c2, (0, .13, 2.95), (pi/2, 0, 0), no)
    # boules de Noël géantes qui roulent (Tongkitong) : rayon 0,56
    for no, c1, c2, c3 in (('n_boule1', 'rgn', 'blcn', 'orn'), ('n_boule2', 'blun', 'orn', 'blcn')):
        R_ = .56; A_ = [(-pi/2+pi*i/12) for i in range(13)]; L([(max(0, R_*cos(a)), R_*sin(a)) for a in A_], c1, seg=14, no=no, cols=[c1, c1, c1, c3, c2, c2, c2, c2, c3, c1, c1, c1], lisse=80); L([(.17, .50), (.17, .66), (.12, .70), (0, .70)], 'orn', seg=9, no=no); [Bo(.055, (R_*1.01*cos(2*pi*i/8), R_*1.01*sin(2*pi*i/8), 0), c1, seg=6, an=4, no=no) for i in range(8)]
    bonnet('n_bonnet'); bois('n_bois'); Bo(.5, (0, 0, 0), 'l_n', seg=9, an=6, no='n_nez')
    # traîneau du Père Noël tiré par trois rennes
    no = 'n_traineau'; [Tu([(q*.62, 1.5, .10), (q*.62, -1.2, .10), (q*.62, -1.75, .34), (q*.62, -1.70, .74), (q*.62, -1.45, .80)], .06, 'orn', 5, no) for q in (-1, 1)]; [Tu([(q*.62, y, .10), (q*.55, y, .62)], .05, 'orn', 5, no) for q in (-1, 1) for y in (-.7, .9)]
    B((1.35, 2.5, .22), (0, .15, .68), 'rgf', no=no, b=.05); B((1.45, .20, 1.25), (0, 1.38, 1.32), 'rgn', (-.18, 0, 0), no, .06); B((1.45, .18, .85), (0, -1.02, 1.05), 'rgn', (.25, 0, 0), no, .06); [B((.14, 2.4, .60), (q*.68, .15, 1.02), 'rgn', no=no, b=.04) for q in (-1, 1)]; [B((.17, 2.45, .10), (q*.68, .15, 1.34), 'orn', no=no) for q in (-1, 1)]
    Bo(.52, (0, -.10, 1.55), 'rgn', (1, .9, 1.1), 9, 6, no); L([(.50, -.07), (.53, 0), (.50, .07)], 'four', (0, -.10, 1.18), 'z', 9, no); Bo(.30, (0, -.18, 2.24), 'peaun', seg=8, an=6, no=no); Bo(.30, (0, -.30, 2.08), 'four', (1.05, .75, 1.0), 8, 5, no); Bo(.075, (0, -.50, 2.24), 'rosn', seg=6, an=4, no=no); L([(.30, 0), (.36, .05), (.33, .14), (.24, .16)], 'four', (0, -.15, 2.38), 'z', 9, no); Tu([(0, -.12, 2.48), (.02, 0, 2.76), (.16, .16, 2.92), (.36, .26, 2.78)], [.29, .22, .13, .06], 'rgn', 8, no); Bo(.10, (.40, .28, 2.72), 'four', seg=6, an=4, no=no)
    [Tu([(q*.42, -.16, 1.78), (q*.60, -.52, 1.55), (q*.34, -.86, 1.62)], [.16, .14, .11], 'rgn', 6, no) for q in (-1, 1)]; [Bo(.12, (q*.32, -.92, 1.63), 'vrn', seg=6, an=4, no=no) for q in (-1, 1)]; Bo(.72, (0, .92, 1.65), 'pain', (1.0, .85, 1.15), 9, 6, no); L([(.20, 0), (.30, .22), (.12, .26)], 'paif', (0, .92, 2.42), 'z', 8, no)
    [B((.36, .36, .36), (x, y, z), c, (0, .2, r), no) for x, y, z, r, c in ((.30, .62, 2.32, .3, 'blun'), (-.34, 1.05, 2.36, .8, 'vrn'))]
    for i, (x, y) in enumerate(((-.55, -3.4), (.55, -3.4), (0, -5.7))): renne(no, x, y, .1, i, i == 2)
    [Tu([(q*.30, -.95, 1.62), (q*.55, -3.3, 1.55), (q*.20, -5.6, 1.55)], .025, 'orf', 4, no) for q in (-1, 1)]
    return ()
LOTS['noel'] = noel
