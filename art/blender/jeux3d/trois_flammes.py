# CARNAGE, map 3 « Centre en flammes » : quartier d'affaires qui brûle (mètres, réduits au 1/10 ; façade vers -y)
lib('trois_fantome.py')
COUL.update({k: ('mat', c) for k, c in {'gl1': '#2c3c4c', 'gl2': '#243240', 'gl3': '#35495b', 'gln': '#141a21', 'mt1': '#6d737a', 'mt2': '#565c63', 'mt3': '#868c93', 'pr1': '#a39a8e', 'pr2': '#8b8277', 'pr3': '#b7aea1', 'chb1': '#38302c', 'chb2': '#27211f', 'chb3': '#4a3f39', 'poj': '#d9a11f', 'pob': '#2c4f8c', 'por': '#b5281e', 'pow': '#d8d5cc', 'trm': '#3f7d6a', 'trm2': '#dccfae', 'lan': '#c9b27a'}.items()})
COUL.update({'br_1': ('lum', '#ff7a22'), 'br_2': ('lum', '#ffb03a'), 'br_3': ('lum', '#ff4a12'), 'br_4': ('lum', '#ffd873'), 'bal': ('lum', '#ff2418'), 'flb': ('lum', '#3a7bff'), 'flr2': ('lum', '#ff2a22'), 'ecr': ('lum', '#ff5a2a'), 'ecr2': ('lum', '#ffe3a0')})
def rideau(no, W, H0, nx, ny, hy, org, ax, R, feu=(), casse=.10, m='gl', lum=.05, bande='mt1', haut=None): # mur-rideau : vitres, bandeaux d'étage, étages en feu
    ax = Vector(ax); nz = Vector((0, 0, 1)); out = ax.cross(nz); P0 = Vector(org); bm = bmesh.new(); cols = [m+'1', m+'2', m+'3', 'trou', 'chb1', 'chb2', 'br_1', 'br_2', 'br_3', 'br_4', 'fen', bande]; ix = {c: i for i, c in enumerate(cols)}; cw = W/nx
    def q(pts, c): f = bm.faces.new([bm.verts.new((P0+ax*u+nz*v+out*w)*S_) for u, v, w in pts]); f.material_index = ix[c]
    if BAS[0]: # de loin : une bande de vitres par étage, le détail seulement aux étages en feu
        for j in range(ny):
            v0 = H0+j*hy; v1 = v0+hy; ob = .95; q([(0, v0, .10), (W, v0, .10), (W, v0+ob, .10), (0, v0+ob, .10)], 'chb1' if any(abs(j-f-1) < 1 for f in feu) else bande)
            if j in feu: [q([(i*cw+.1, v0+ob, 0), ((i+1)*cw-.1, v0+ob, 0), ((i+1)*cw-.1, v1, 0), (i*cw+.1, v1, 0)], R.choice(('br_1', 'br_2', 'br_3', 'br_4', 'trou'))) for i in range(nx)]
            else: a = R.randrange(nx); q([(.1, v0+ob, 0), (W-.1, v0+ob, 0), (W-.1, v1, 0), (.1, v1, 0)], 'chb2' if (j-1) in feu else m+R.choice('1123')); (q([(a*cw+.1, v0+ob, .06), ((a+1)*cw-.1, v0+ob, .06), ((a+1)*cw-.1, v1, .06), (a*cw+.1, v1, .06)], R.choice(('trou', 'trou', 'fen'))) if R.random() < .7 else None)
        bm.normal_update(); _garde(bm, cols, no, 's', 20); return
    for j in range(ny):
        v0 = H0+j*hy; v1 = v0+hy; ob = .95
        if haut and v1 > haut: break
        q([(0, v0, .14), (W, v0, .14), (W, v0+ob, .14), (0, v0+ob, .14)], 'chb1' if any(abs(j-f-1) < 1 for f in feu) else bande); q([(0, v0+ob, .14), (W, v0+ob, .14), (W, v0+ob, 0), (0, v0+ob, 0)], bande)
        for i in range(nx):
            u0 = i*cw+.10; u1 = (i+1)*cw-.10; x = R.random(); d = 0
            if j in feu: c = R.choice(('br_1', 'br_2', 'br_3', 'br_4', 'trou')); d = -.5 if c == 'trou' else -.2
            elif (j-1) in feu and x < .7: c = 'chb2'
            elif x < casse: c = 'trou'; d = -.4
            elif x > 1-lum: c = 'fen'
            else: c = m+R.choice('1123')
            q([(u0, v0+ob, d), (u1, v0+ob, d), (u1, v1, d), (u0, v1, d)], c)
            if i: q([(u0-.20, v0+ob, .10), (u0, v0+ob, .10), (u0, v1, .10), (u0-.20, v1, .10)], bande)
    bm.normal_update(); _garde(bm, cols, no, 's', 20)
def tour(no, W, D, H0, nx, nd, ny, hy, R, x0=0, y0=0, noyau='chb2', **k):
    B((W-1.3, D-1.3, ny*hy), (x0, y0, H0+ny*hy/2), noyau, no=no)
    for org, ax, w, n in (((x0-W/2, y0-D/2, 0), (1, 0, 0), W, nx), ((x0+W/2, y0-D/2, 0), (0, 1, 0), D, nd), ((x0+W/2, y0+D/2, 0), (-1, 0, 0), W, max(2, nx-1)), ((x0-W/2, y0+D/2, 0), (0, -1, 0), D, nd)): rideau(no, w, H0, n, ny, hy, org, ax, R, **k)
def brasier(no, x, y, z, w, h, R): # vitrine en feu : clair en bas, sombre en haut, montants noirs
    [B((w, .3, h*k), (x, y, z-h/2+h*(a+k/2)), c, no=no) for a, k, c in ((0, .30, 'br_4'), (.30, .34, 'br_1'), (.64, .36, 'br_3'))]; [B((.14, .42, h), (x+q*w/3, y-.04, z), 'chb2', no=no) for q in (-1.5, -.5, .5, 1.5)]; B((w, .42, .14), (x, y-.04, z+h*.18), 'chb2', no=no)
def tours():
    R = rd.Random(4); no = 't_verre' # gratte-ciel de verre, deux étages en feu
    B((17, 17, 6), (0, 0, 3), 'mt2', no=no); [(B((2.3, .4, 4.6), (-6.6+i*3.3, -8.55, 2.6), 'gl2', no=no) if i % 3 else brasier(no, -6.6+i*3.3, -8.6, 2.6, 2.3, 4.4, R)) for i in range(5)]; B((18, 18, .6), (0, 0, 6.1), 'mt3', no=no); tour(no, 16, 16, 6.4, 5, 5, 14, 3.5, R, feu=(4, 5, 11), casse=.12); B((16.6, 16.6, .8), (0, 0, 55.8), 'mt3', no=no); B((8, 7, 3.2), (1, 1, 57.6), 'mt2', no=no); B((3, 3, 1.6), (-4.5, -3, 57), 'mt1', no=no); Tu([(3, 3, 59), (3, 3, 68)], .16, 'mt3', 5, no); B((.6, .6, .6), (3, 3, 68.2), 'bal', no=no)
    [B((.5, .5, 49), (x*8.05, y*8.05, 31), 'mt3', no=no) for x in (-1, 1) for y in (-1, 1)]
    R = rd.Random(9); no = 't_deco' # tour art déco à gradins, flèche
    B((21, 21, 7), (0, 0, 3.5), 'pr2', no=no); [B((1.2, .8, 6.4), (-9+i*3.6, -10.7, 3.4), 'pr3', no=no) for i in range(6)]; [(brasier(no, -7.2+i*3.6, -10.55, 2.6, 2.1, 4.6, R) if i in (1, 3) else B((2.1, .3, 4.6), (-7.2+i*3.6, -10.55, 2.6), 'gln', no=no)) for i in range(5)]; tour(no, 20, 20, 7, 5, 5, 6, 3.6, R, feu=(3,), m='gl', bande='pr1', casse=.10, lum=.08, noyau='chb1'); B((20.8, 20.8, .8), (0, 0, 28.8), 'pr3', no=no)
    tour(no, 14.5, 14.5, 29.2, 4, 4, 6, 3.6, R, feu=(1, 2), bande='pr1', casse=.16, noyau='chb1'); B((15.2, 15.2, .8), (0, 0, 51.2), 'pr3', no=no); tour(no, 9.5, 9.5, 51.6, 3, 3, 4, 3.6, R, feu=(), bande='pr1', casse=.22, noyau='chb1'); B((10, 10, .8), (0, 0, 66.4), 'pr3', no=no); L([(4.4, 66.8), (3.2, 70), (1.6, 73), (.5, 77), (.14, 84), (0, 84)], 'mt3', seg=8, no=no); B((.7, .7, .7), (0, 0, 84.2), 'bal', no=no)
    [B((1.0, 1.0, 22), (x*9.9, y*9.9, 18), 'pr2', no=no) for x in (-1, 1) for y in (-1, 1)]
    R = rd.Random(15); no = 't_brulee' # squelette calciné : dalles, poteaux, panneaux qui pendent
    for k in range(13):
        z = .3+k*3.6; g = 0 if k < 9 else (k-8)*1.5; B((15-g, 14-g*.7, .5), (g*.35, -g*.2, z), 'chb1' if k % 3 else 'chb3', (0, .0 if k < 8 else .012*k, 0), no)
        if k < 12: [B((.7, .7, 3.6), (x*(6.7-g*.5)+g*.35, y*(6.2-g*.35)-g*.2, z+1.8), 'chb2', (R.uniform(-.03, .03), R.uniform(-.03, .03), 0), no) for x in (-1, 0, 1) for y in (-1, 1) if not (k > 8 and x == 1)]
        if R.random() < .6 and k < 12: w = R.uniform(2, 5); B((w, .12, 2.6), (R.uniform(-4, 4), -7.0+g*.3, z+1.9), R.choice(('gl2', 'chb3', 'gl1')), (R.uniform(0, .3), R.uniform(-.2, .2), 0), no)
        if k in (3, 4, 7): [B((2.6, .3, 2.3), (-4.6+i*3.1, -5.9, z+1.7), R.choice(('br_1', 'br_2', 'br_3')), no=no) for i in range(4)]; [B((.3, 2.6, 2.3), (6.1, -3.6+i*3.4, z+1.7), R.choice(('br_1', 'br_3')), no=no) for i in range(3)]
    [fer(no, (x, y, 47), R, 4, 2.4) for x, y in ((-3, -3), (1, 3), (3, -2))]; tas(no, 5, -8.5, 5, 2.6, R, 14, ('chb1', 'chb3', 'mt2', 'suie')); B((5, 5, 47), (-1, 1, 23.5), 'chb2', no=no)
    R = rd.Random(22); no = 'i_affaires' # immeuble de bureaux trapu, coin arraché en feu
    B((20, 14, 5), (0, 0, 2.5), 'pr2', no=no); [(B((3.0, .4, 3.4), (-7.8+i*3.9, -7.1, 2.1), 'gln', no=no) if i % 2 else brasier(no, -7.8+i*3.9, -7.1, 2.1, 3.0, 3.4, R)) for i in range(5)]; B((21, 15, .6), (0, 0, 5.1), 'pr3', no=no); tour(no, 19, 13, 5.4, 6, 4, 5, 3.5, R, feu=(2,), bande='pr1', casse=.2, lum=.04, noyau='chb1'); B((19.8, 13.8, .7), (0, 0, 23.2), 'pr3', no=no); creneaux(no, 19, 13, 23.5, R, 'bet', p=.4, hy=2.6); [B((2.2, 2, 1.6), (x, 2, 24.6), 'mt1', no=no, b=.1) for x in (-6, 5)]
    no = 'i_banque' # temple bancaire : colonnes, fronton, brasier derrière
    B((20, 14, 1.4), (0, 0, .7), 'pr2', no=no); [B((22-i*1.0, 1, .45), (0, -7.4-i*0-(2-i)*.9, .22+i*.45), 'pr1', no=no) for i in range(3)]; B((18, 10, 9), (0, 1.6, 5.9), 'pr1', no=no); [L([(.95, 0), (.95, .4), (.72, .6), (.62, 7.4), (.9, 7.8), (.9, 8.2), (0, 8.2)], 'pr3', (-8+i*3.2, -5.6, 1.4), seg=9, no=no) for i in range(6) if i != 4]; L([(.95, 0), (.95, .4), (.72, .6), (.66, 3.1), (0, 3.4)], 'pr3', (4.8, -5.6, 1.4), seg=9, no=no); L([(0, 0), (.66, 0), (.62, 4), (0, 4)], 'pr3', (7.2, -8.6, .8), 'x', 9, no)
    B((19.4, 3.6, 1.3), (0, -5.4, 10.2), 'pr2', no=no); po([s3(p+(0,))[:2] for p in ((-10, 0), (10, 0), (0, 3.4))], .34, 'pr1', s3((0, -3.6, 10.9)), (pi/2, 0, 0), no=no); [brasier(no, -6.4+i*3.2, -3.5, 4.4, 2.0, 5.2, R) for i in range(5)]; B((18.6, 11, .7), (0, 1.6, 10.7), 'pr3', no=no); mot(no, 'BANK', 0, -7.35, 9.75, 1.0, 'chb2', .10)
    # la tour effondrée qui enjambe la piste : souche à droite, corps couché en travers, appuyé à gauche
    R = rd.Random(31); no = 'tour_x'
    tour(no, 14, 14, 0, 4, 4, 4, 3.6, R, x0=27, feu=(2,), casse=.4, bande='mt1'); [fer(no, (x, y, 14.4), R, 5, 2.6) for x, y in ((22, -5), (24, 4), (31, -4), (30, 5))]; tas(no, 21, -1, 5, 2.4, R, 12, ('mt2', 'chb1', 'bet2', 'suie'))
    a = len(P3.get((no, False), [])); tour(no, 13, 12, 0, 4, 4, 15, 3.6, R, feu=(3, 4, 9), casse=.3, bande='mt1'); M = Euler((0, -1.26, 0)).to_matrix(); O_ = Vector(s3((24.5, 0, 15.2)))
    P3[(no, False)][a:] = [([tuple(M @ Vector(v)+O_) for v in V_], F, [[tuple(M @ Vector(n)) for n in q] for q in N_], C, U) for V_, F, N_, C, U in P3[(no, False)][a:]]
    tas(no, -28, 0, 7, 4.5, R, 18, ('mt2', 'chb1', 'bet2', 'gl2', 'suie')); [Tu([(x, y, z), (x+R.uniform(-.5, .5), y, z-R.uniform(2, 3.6))], .05, 'ferr', 3, no, bouts=False) for x, y, z in ((8, -5, 14.4), (2, 4, 16), (-6, -4, 18.5), (-12, 3, 20.5), (5, 0, 15))]
    return ()
def ville3():
    R = rd.Random(6); no = 'tram' # tramway couché
    B((2.6, 13, 2.9), (0, 0, 1.9), 'trm', no=no, b=.3); B((2.64, 12.4, .5), (0, 0, 1.1), 'trm2', no=no); B((2.4, 12.6, .3), (0, 0, 3.45), 'trm2', no=no, b=.1); [B((.08, 1.5, 1.1), (s*1.32, -5+i*2, 2.45), R.choice(('trou', 'vit', 'trou', 'br_1')), no=no) for s in (-1, 1) for i in range(6)]; B((2.1, .1, 1.5), (0, -6.5, 2.4), 'vit', no=no); [L([(0, -.1), (.42, -.1), (.42, .1), (0, .1)], 'fr1', (s*.9, y, .42), 'x', 9, no) for s in (-1, 1) for y in (-4.4, -3, 3, 4.4)]; Tu([(0, -1, 3.6), (0, .6, 4.6), (0, -.6, 5.3)], .06, 'fr1', 4, no)
    no = 'abribus'; [B((.12, .12, 2.6), (x, y, 1.3), 'mt2', no=no) for x in (-2, 2) for y in (0, 1.3)]; B((4.6, 1.8, .14), (0, .65, 2.65), 'mt1', (.06, 0, 0), no); B((3.9, .06, 1.9), (0, 1.3, 1.45), 'gl3', no=no); B((2.6, .5, .10), (-.4, .9, .55), 'crb' if 'crb' in COUL else 'plan', no=no); B((.10, 1.1, 1.8), (2.02, .65, 1.4), 'ecr2', no=no); [B((.7, .3, .02), (x, -.4, .03), 'gl3', (0, 0, x), no) for x in (-1, .4, 1.6)]
    no = 'barpol'; B((2.6, .10, .36), (0, 0, .95), 'pob', no=no); B((.9, .12, .20), (0, 0, .95), 'pow', no=no); [B((.10, .7, .10), (x, 0, .05), 'mt2', no=no) for x in (-1.1, 1.1)]; [B((.08, .08, .95), (x, 0, .5), 'mt2', no=no) for x in (-1.1, 1.1)]
    no = 'lampv'; L([(.34, 0), (.34, .4), (.16, .7), (.12, 6.4), (0, 6.5)], 'chb1', seg=7, no=no); [Tu([(0, 0, 6.2), (s*.7, 0, 6.8), (s*1.3, 0, 6.6)], .07, 'chb1', 5, no) for s in (-1, 1)]; [bl(.030, s3((s*1.35, 0, 6.35)), 'lamp', (1, 1, 1), 8, 6, no=no) for s in (-1, 1)]
    no = 'arbre_f'; Tu([(0, 0, 0), (.1, 0, 1.7), (-.05, .1, 3.2)], [.26, .2, .13], 'chb2', 6, no); [Tu([(0, 0, 1.6+i*.3), (cos(i*2.1)*.9, sin(i*2.1)*.9, 2.6+i*.32), (cos(i*2.1+.3)*1.7, sin(i*2.1+.3)*1.7, 3.6+i*.3)], [.1, .07, .02], 'chb1', 4, no, bouts=False) for i in range(6)]
    no = 'proj_s'; B((1.6, 1.6, .5), (0, 0, .25), 'mt2', no=no); [B((.18, .3, 1.3), (s*.62, 0, 1.0), 'mt1', no=no) for s in (-1, 1)]; no = 'proj_t'; L([(0, -.5), (.45, -.45), (.55, .45), (.55, .5), (0, .44)], 'mt3', (0, 0, 0), 'z', 12, no, cols=['mt2', 'mt3', 'mt3', 'lamp']);
    no = 'gyro_b'; [B((.5, .34, .22), (s*.34, 0, .11), 'flb' if s < 0 else 'mt1', no=no) for s in (-1, 1)]; no = 'gyro_r'; [B((.5, .34, .22), (s*.34, 0, .11), 'flr2' if s > 0 else 'mt1', no=no) for s in (-1, 1)]
    no = 'tuyau'; Tu([(0, 0, .06), (1.2, .5, .06), (2.2, -.3, .06), (3.6, .2, .06), (4.4, 1.4, .06), (5.8, 1.0, .06)], .07, 'lan', 5, no); no = 'bloc'; tas(no, 0, 0, .5, 1.5, R, 5, ('chb1', 'mt2', 'bet2', 'chb3')); fer(no, (0, 0, .5), R, 3, 1.2)
    no = 'pompier' # camion de pompiers : cabine, coffres à rideaux, échelle, canon à eau
    B((2.5, 2.3, 1.95), (0, -3.0, 1.62), 'por', no=no, b=.16); B((2.4, 5.5, 1.95), (0, .95, 1.62), 'por', no=no, b=.08); B((2.56, 7.9, .24), (0, -.1, .98), 'pow', no=no); B((2.3, 7.8, .4), (0, -.1, .62), 'chb1', no=no); B((2.6, .25, .5), (0, -4.2, .72), 'mt3', no=no, b=.05); B((2.2, .10, .95), (0, -4.15, 2.05), 'vit', (.10, 0, 0), no); [B((.08, 1.2, .85), (s*1.25, -3.05, 2.05), 'vit', no=no) for s in (-1, 1)]; [B((.42, .10, .24), (s*.9, -4.18, 1.18), 'lamp', no=no) for s in (-1, 1)]; B((1.3, .10, .5), (0, -4.17, 1.25), 'mt2', no=no)
    for s in (-1, 1): [B((.08, 1.45, 1.15), (s*1.21, -.85+i*1.62, 1.9), 'mt3', no=no) for i in range(3)]; [B((.09, 1.4, .05), (s*1.22, -.85+i*1.62, 1.5+q*.27), 'mt2', no=no) for i in range(3) for q in range(4)]; [L([(0, -.16), (.40, -.16), (.50, -.12), (.52, 0), (.50, .12), (.40, .16), (0, .16)], 'pneu', (s*1.08, y, .52), 'x', 12, no, cols=['mt3', 'mt3', 'pneu', 'pneu', 'mt3', 'mt3']) for y in (-2.7, .9, 2.2)]
    [Tu([(x, -2.6, 3.05), (x, 3.9, 3.2)], .06, 'mt3', 4, no) for x in (-.42, .42)]; [B((.84, .07, .07), (0, -2.3+i*.5, 3.06+i*.012), 'mt3', no=no) for i in range(13)]; B((.7, .7, .4), (0, 3.0, 2.8), 'mt2', no=no); L([(.12, 0), (.12, .9), (.16, 1.0), (.10, 1.0)], 'mt3', (.85, -.9, 2.95), 'y', 7, no); B((.3, .3, .5), (.85, -.7, 2.75), 'mt2', no=no); B((1.5, .4, .10), (0, -2.9, 2.64), 'mt2', no=no); [L([(.22, -.14), (.42, -.14), (.42, .14), (.22, .14)], 'lan', (s*.7, 3.72, 1.7), 'y', 10, no) for s in (-1, 1)]; B((1.8, .08, 1.2), (0, 3.72, 1.7), 'mt2', no=no)
    no = 'gravf'; tas(no, 0, 0, 3.2, 1.8, R, 15, ('chb1', 'chb3', 'mt2', 'bet2', 'suie')); [B((R.uniform(.5, 1.2), .08, R.uniform(.5, 1)), (R.uniform(-2, 2), R.uniform(-2, 2), .5), 'gl3', (R.uniform(-1, 1), R.uniform(-1, 1), 0), no) for _ in range(4)]; [fer(no, (x, y, .7), R, 3, 1.8) for x, y in ((-.8, .4), (1.2, -.6))]; [B((.3, .3, .2), (x, y, .35), 'br_1', no=no) for x, y in ((.6, -1.4), (-1.5, .6))]
    no = 'ecran_c'; B((13, .5, 7), (0, .3, 0), 'mt2', no=no, b=.1); [B((.4, .8, 9), (x, .9, -1), 'mt1', no=no) for x in (-4, 4)]
    return ()
def tours2():
    leger(tours)(); [P3.pop((k, m)) for k, m in list(P3) if k in ('tour_x_l', 't_brulee_l')]
LOTS['c-tours'] = tours2; LOTS['c-flam'] = ville3
