# CARNAGE, map 1 « Ville en ruines » : immeubles, rue et choses qui bougent. Cotes en mètres, réduites au 1/10 (le jeu agrandit ×10).
lib('trois_voitures.py')
import random as rd
S_ = .1
BAS = [False] # version légère (de loin) : fenêtres à plat, pas de détail
COUL.update({k: ('mat', c) for k, c in {
    'brq1': '#8f5140', 'brq2': '#7d4535', 'brq3': '#a0604b', 'crp1': '#bfa27a', 'crp2': '#ad906a', 'crp3': '#cdb48d', 'bet1': '#a39c92', 'bet2': '#948d84', 'bet3': '#b3aca1', 'blf1': '#6d8186', 'blf2': '#5e7277', 'blf3': '#7f9296',
    'suie': '#2a2320', 'suie2': '#483a32', 'vit': '#1d2c38', 'vit2': '#2b4250', 'trou': '#0d0b0b', 'plan': '#8a6238', 'plan2': '#75512d', 'cadre': '#e0d6c4', 'dalle': '#7f7970', 'ferr': '#7b3f25', 'gold': '#e6a92c', 'store1': '#c9382c', 'store2': '#2b8f8a', 'store3': '#e2a32b', 'blc': '#e9e2d4', 'gou': '#33312f', 'arbr': '#4a3527', 'arbr2': '#5d4432', 'busr': '#9c4335', 'busj': '#c39a42', 'sac': '#a58d5f', 'sac2': '#927b50', 'heli': '#5c6b4a', 'heli2': '#47543a', 'jau': '#e8a51d', 'jau2': '#c98712', 'mous': '#6d8148', 'mous2': '#839a57', 'corb': '#17161a'}.items()})
COUL.update({'fen': ('lum', '#ffb75e'), 'fen2': ('lum', '#ff8f3a'), 'rouf': ('lum', '#ff2a1c'), 'vef': ('lum', '#3dff7a'), 'amb': ('lum', '#ffc04a'), 'lamp': ('lum', '#ffe2a0'), 'neoc': ('lum', '#37e6ff'), 'neor': ('lum', '#ff4f8b')})
def s3(v): return tuple(x*S_ for x in v)
PETIT = [0]
def B(t, c, col, rot=(0, 0, 0), no='x', b=0, **k):
    if BAS[0] and sorted(t)[1] < .6: return
    bx(s3(t), s3(c), col, rot, b*S_, no=no, lisse=k.pop('lisse', 30), **k)
def Tu(P, r, col, seg=5, no='x', **k):
    if BAS[0] and (max(r) if isinstance(r, list) else r) < .14: return
    tb([s3(p) for p in P], [q*S_ for q in r] if isinstance(r, list) else r*S_, col, seg, no=no, **k)
def L(prof, col, c=(0, 0, 0), axe='z', seg=8, no='x', **k): lt([(a*S_, z*S_) for a, z in prof], col, s3(c), axe, seg, no=no, **k)
def mur(no, W, H0, nx, ny, hy, org, ax, R, m, ruine=.2, lum=.06, haut=None, bal=0, nu=False):
    # façade percée : W large, ny étages de hy à partir de H0 ; org = coin bas gauche, ax = direction ; profondeur des fenêtres vraie
    ax = Vector(ax); nz = Vector((0, 0, 1)); out = ax.cross(nz); bm = bmesh.new(); cols = [m+'1', m+'2', m+'3', 'suie', 'suie2', 'vit', 'vit2', 'trou', 'plan', 'fen', 'fen2', 'cadre', 'dalle']; ix = {c: i for i, c in enumerate(cols)}; cw = W/nx; P0 = Vector(org)
    def q(pts, c): f = bm.faces.new([bm.verts.new((P0+ax*u+nz*v+out*w)*S_) for u, v, w in pts]); f.material_index = ix[c]
    if BAS[0]:
        for j in range(ny):
            for i in range(nx):
                u0, v0 = i*cw, H0+j*hy
                if haut and v0+hy > haut(i)+.01: continue
                x = R.random(); fw = min(cw*.56, 2.3)/2; um = u0+cw/2; b0, b1 = v0+hy*.27, v0+hy*.82; q([(u0, v0, 0), (u0+cw, v0, 0), (u0+cw, v0+hy, 0), (u0, v0+hy, 0)], m+str(R.choice((1, 1, 1, 2, 3))) if x > ruine*.5 else 'suie2')
                q([(um-fw, b0, .06), (um+fw, b0, .06), (um+fw, b1, .06), (um-fw, b1, .06)], 'trou' if x < ruine*1.7 else 'fen' if x > 1-lum else R.choice(('vit', 'vit2')))
        bm.normal_update(); _garde(bm, cols, no, 's', 20); return
    det = []
    for j in range(ny):
        for i in range(nx):
            u0, v0 = i*cw, H0+j*hy; u1, v1 = u0+cw, v0+hy
            if haut and v1 > haut(i)+.01: continue
            x = R.random(); et = 'noir' if x < ruine else 'plan' if x < ruine*1.5 else 'trou' if x < ruine*1.72 else 'lum' if x > 1-lum else 'vit'; c = m+str(R.choice((1, 1, 1, 2, 3)))
            fw = min(cw*.56, 2.3)/2; um = (u0+u1)/2; a0, a1, b0, b1 = um-fw, um+fw, v0+hy*.27, v0+hy*.82; d = -.38
            if et == 'trou': a0, a1, b0, b1 = u0+.35, u1-.3, v0+.3, v1-.35; d = -1.1
            cs = 'suie2' if et in ('noir', 'trou') else c; ch = 'suie' if et == 'noir' else cs
            q([(u0, v0, 0), (u1, v0, 0), (a1, b0, 0), (a0, b0, 0)], c); q([(u1, v0, 0), (u1, v1, 0), (a1, b1, 0), (a1, b0, 0)], cs); q([(u1, v1, 0), (u0, v1, 0), (a0, b1, 0), (a1, b1, 0)], ch); q([(u0, v1, 0), (u0, v0, 0), (a0, b0, 0), (a0, b1, 0)], cs)
            co = [(a0, b0), (a1, b0), (a1, b1), (a0, b1)]; kr = 'dalle' if et != 'noir' else 'suie'
            for (p, r_), (s, t) in zip(co, co[1:]+co[:1]): q([(p, r_, 0), (s, t, 0), (s, t, d), (p, r_, d)], kr)
            pane = {'noir': 'trou', 'trou': 'trou', 'plan': 'trou', 'lum': R.choice(('fen', 'fen', 'fen2')), 'vit': R.choice(('vit', 'vit2'))}[et]; q([(a0, b0, d), (a1, b0, d), (a1, b1, d), (a0, b1, d)], pane)
            if not nu and et in ('vit', 'lum'): q([(um-.05, b0, d+.08), (um+.05, b0, d+.08), (um+.05, b1, d+.08), (um-.05, b1, d+.08)], 'cadre'); bz = b0+(b1-b0)*.62; q([(a0, bz-.05, d+.08), (a1, bz-.05, d+.08), (a1, bz+.05, d+.08), (a0, bz+.05, d+.08)], 'cadre')
            det.append((et, um, fw, b0, b1, i, j))
    bm.normal_update(); _garde(bm, cols, no, 's', 20); yaw = math.atan2(ax.y, ax.x); at = lambda u, v, w: tuple(P0+ax*u+nz*v+out*w)
    for et, um, fw, b0, b1, i, j in det:
        if et == 'plan': [B((fw*2+.5, .08, .34), at(um, b0+.5+k*.85, .06), R.choice(('plan', 'plan2')), (0, R.uniform(-.16, .16), yaw), no) for k in range(2)]
        elif et != 'trou' and not nu: B((fw*2+.4, .34, .16), at(um, b0-.06, .12), 'dalle', (0, 0, yaw), no)
        if bal and (i+j*2) % bal == 1 and et != 'trou': B((fw*2+1.1, 1.3, .16), at(um, b0-1.0, .65), 'dalle', (R.uniform(-.05, .12), 0, yaw), no); B((fw*2+1.1, .06, .1), at(um, b0+.02, 1.26), 'gou', (0, 0, yaw), no); [B((.07, .06, .95), at(um-fw-.4+k*(fw*2+.8)/2, b0-.45, 1.26), 'gou', (0, 0, yaw), no) for k in range(3)]
def corps(no, W, D, H0, nx, nd, ny, hy, R, m, **k):
    # l'arrière est rarement vu : ni balcon, ni encadrement
    for org, ax, w, n, ar in (((-W/2, -D/2, 0), (1, 0, 0), W, nx, 0), ((W/2, -D/2, 0), (0, 1, 0), D, nd, 0), ((W/2, D/2, 0), (-1, 0, 0), W, max(2, nx-2), 1), ((-W/2, D/2, 0), (0, -1, 0), D, nd, 0)): mur(no, w, H0, n, ny, hy, org, ax, R, m, **dict(k, nu=bool(ar), bal=0 if ar or ax[1] else k.get('bal', 0)))
def rez(no, W, D, H, R, m, boutique=True, st=('store1', 'store2', 'store3')):
    # rez-de-chaussée : vitrines, stores déchirés, porte ; la rue est vers -y
    B((W, D, H), (0, 0, H/2), m+'2', no=no); B((W+.5, D+.5, .45), (0, 0, H-.1), 'dalle', no=no); B((W+.3, D+.3, .6), (0, 0, .3), 'suie2', no=no); n = max(2, round(W/5)); w = W/n
    if BAS[0]:
        [B((w-1.2, .2, H-1.6), (-W/2+w*(i+.5), -D/2-.05, (H-1.6)/2+.5), R.choice(('trou', 'vit2')), no=no) for i in range(n)]
        if boutique: B((W-.6, 1.6, .1), (0, -D/2-.9, H-1.0), st[0], (.42, 0, 0), no)
        return
    for i in range(n):
        x = -W/2+w*(i+.5); g = R.random()
        B((w-1.0, .3, H-1.5), (x, -D/2-.02, (H-1.5)/2+.45), 'cadre' if g > .3 else 'suie2', no=no); B((w-1.4, .3, H-1.9), (x, -D/2-.10, (H-1.9)/2+.6), 'trou' if g < .45 else 'vit2' if g < .8 else 'fen', no=no)
        if boutique:
            c = R.choice(st); k = R.uniform(-.09, .09); n2 = 5
            for q in range(n2): B(((w-.7)/n2, 1.7, .10), (x-(w-.7)/2+(q+.5)*(w-.7)/n2, -D/2-.95, H-1.0), c if q % 2 == 0 else 'blc', (.42, k, 0), no)
            if g > .5: B((w-1.6, .22, .85), (x, -D/2-.25, H+.55), 'suie', no=no); [B((.34, .1, R.uniform(.3, .55)), (x-(w-2.6)/2+z*(w-2.6)/4, -D/2-.38, H+.55), R.choice(('neoc', 'neor', 'amb')) if R.random() < .75 else 'suie2', (0, R.uniform(-.2, .2), 0), no) for z in range(5)]
def fer(no, P, R, n=4, h=1.5):
    if BAS[0]: return
    for _ in range(n): dx, dy = R.uniform(-.5, .5), R.uniform(-.5, .5); Tu([P, (P[0]+dx*.4, P[1]+dy*.4, P[2]+h*.6), (P[0]+dx*1.6, P[1]+dy*1.6, P[2]+h*R.uniform(.8, 1.1))], .055, 'ferr', 3, no, bouts=False)
def creneaux(no, W, D, z, R, m, hy=3.4, cw=3., p=.62, coin=None):
    # étage détruit : pans de murs percés, dalles cassées et ferrailles
    for org, ax, w in (((-W/2, -D/2), (1, 0), W), ((W/2, -D/2), (0, 1), D), ((W/2, D/2), (-1, 0), W), ((-W/2, D/2), (0, -1), D)):
        n = max(1, round(w/cw)); c_ = w/n; yaw = math.atan2(ax[1], ax[0]); h = R.uniform(.4, 1.)
        for i in range(n):
            h = max(0, min(1.6, h+R.uniform(-.7, .6)))
            if R.random() > p: continue
            P = lambda u, v, w_=-.2: (org[0]+ax[0]*u+ax[1]*w_*-1, org[1]+ax[1]*u-ax[0]*w_*-1*-1, z+v); u = (i+.5)*c_; hh = hy*(.45+.75*min(1, h)); c = m+R.choice('123')
            for a in (-1, 1): B((c_*.22, .4, hh*R.uniform(.75, 1.05)), P(u+a*c_*.39, hh*.45), c, (0, R.uniform(-.03, .03), yaw), no)
            B((c_*.60, .4, hy*.26), P(u, hy*.13), c, (0, 0, yaw), no)
            if h > .75: B((c_, .42, hy*.2), P(u, hh*.95), R.choice((c, 'suie2')), (0, R.uniform(-.06, .06), yaw), no)
            if R.random() < .5: fer(no, P(u+R.uniform(-1, 1), hh*.8), R, 2, 1.4)
    for _ in range(5): B((R.uniform(1.2, 3.2), R.uniform(1, 2.4), R.uniform(.25, .7)), (R.uniform(-.35, .35)*W, R.uniform(-.35, .35)*D, z+R.uniform(.2, .7)), R.choice(('dalle', m+'2', 'suie2')), (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 3)), no)
def tas(no, x, y, r, h, R, n=9, cs=('bet1', 'bet2', 'dalle', 'suie2')):
    for i in range(n): a = R.uniform(0, 6.28); q = R.random()**.7*r; s = R.uniform(.35, 1.)*(1.25-q/r*.7)*h; B((s*R.uniform(.8, 1.7), s*R.uniform(.7, 1.4), s*R.uniform(.45, .9)), (x+q*cos(a), y+q*sin(a), max(.12, h*(1-q/r)*.7)), R.choice(cs), (R.uniform(-.6, .6), R.uniform(-.6, .6), a), no)
def immeubles():
    R = rd.Random(4); no = 'imm_a' # logements en brique, cinq étages, coin arraché
    rez(no, 16, 13, 4.4, R, 'brq'); corps(no, 16, 13, 4.4, 5, 4, 4, 3.4, R, 'brq', ruine=.26, bal=3, lum=.07); B((16.6, 13.6, .5), (0, 0, 18.1), 'dalle', no=no); creneaux(no, 16, 13, 18.3, R, 'brq')
    R = rd.Random(11); no = 'imm_b' # tour de bureaux, béton et verre bleu
    rez(no, 15, 15, 5, R, 'blf', False); corps(no, 14.4, 14.4, 5, 4, 4, 8, 3.5, R, 'blf', ruine=.17, lum=.09); [B((.7, .7, 28.6), (x, y, 19.1), 'bet3', no=no) for x in (-7.3, 7.3) for y in (-7.3, 7.3)]; B((15.4, 15.4, .6), (0, 0, 33.2), 'bet3', no=no)
    [B((.55, .55, R.uniform(2, 5)), (x, y, 34.8), 'bet2', no=no) for x in (-6.8, -2.2, 2.2, 6.8) for y in (-6.8, 6.8)]; B((9, 7, .4), (-2, 1, 36.6), 'bet1', (.10, .16, 0), no); [fer(no, (x, y, 36), R, 3, 2) for x, y in ((-6.8, -6.8), (6.8, -6.8), (2.2, 6.8))]; Tu([(5, 4, 33), (5, 4, 40)], .12, 'ferr', 5, no); B((.5, .5, .5), (5, 4, 40.2), 'rouf', no=no)
    R = rd.Random(8); no = 'imm_c' # immeuble crépi à commerces, trois étages, toit avec réservoir et escalier de secours
    rez(no, 19, 12, 4.4, R, 'crp'); corps(no, 19, 12, 4.4, 6, 3, 3, 3.5, R, 'crp', ruine=.2, bal=2, lum=.1); B((19.8, 12.8, .7), (0, 0, 15.1), 'crp3', no=no); B((19, .5, 1.1), (0, -6.2, 15.9), 'crp1', no=no)
    [Tu([(x, y, 15.4), (x*.92+.4, y*.92, 18.4)], .12, 'gou', 4, no) for x in (3.4, 6.4) for y in (-.6, 2.6)]; L([(0, 18.2), (2.0, 18.2), (2.0, 21.4), (0, 22.8)], 'plan', (5, 1, 0), seg=10, no=no, cols=['plan2', 'plan', 'gou']); [L([(2.03, z), (2.1, z+.1), (2.03, z+.2)], 'gou', (5, 1, 0), seg=10, no=no) for z in (18.9, 20.4)]
    for k in range(3): z = 7.4+k*3.5; B((4.2, 1.3, .12), (-5.5, -6.7, z), 'gou', no=no); B((4.2, .07, .08), (-5.5, -7.3, z+1.), 'gou', no=no); [B((.07, .07, 1.), (-7.5+i*1, -7.3, z+.5), 'gou', no=no) for i in range(5)]; (Tu([(-7.2, -7., z), (-4.2, -7., z+3.5)], .09, 'gou', 4, no) if k < 2 else None)
    [B((1.8, 1.5, 1.3), (x, y, 16.1), 'bet3', no=no, b=.12) for x, y in ((-6, 2), (-2.6, 3.2))]
    R = rd.Random(21); no = 'imm_d' # carcasse de béton : dalles et poteaux à nu, un côté effondré
    for k in range(6): w = 17 if k < 4 else 11; x = 0 if k < 4 else -3; B((w, 13, .5), (x, 0, .3+k*4.), 'bet1' if k % 2 else 'bet2', (0, .0 if k < 3 else .025*k, 0), no); [B((.8, .8, 4.), (x+a*(w/2-1), y, 2.3+k*4.), 'bet3', (0, R.uniform(-.03, .03), 0), no) for a in (-1, 0, 1) for y in (-5.6, 5.6) if k < 5 and not (k > 2 and a == 1)]
    B((8, 12.4, .5), (6.2, 0, 13.6), 'bet2', (0, .62, 0), no); mur(no, 17, .5, 5, 2, 4., (8.5, 6.4, 0), (-1, 0, 0), R, 'bet', ruine=.5); mur(no, 12.6, .5, 3, 3, 4., (-8.4, 6.3, 0), (0, -1, 0), R, 'bet', ruine=.35, lum=.1); tas(no, 7, -3, 5, 2.6, R, 16); [fer(no, (x, y, z), R, 4, 1.8) for x, y, z in ((2.4, -6, 20.4), (2.4, 5, 20.4), (8.4, -5, 12.2), (-8, -6, 20.6), (8.6, 3, 12.4))]
    [B((2.6, .06, 2.2), (-5+i*3.4, -6.55, 5.4+4*(i % 3)), R.choice(('store1', 'store2', 'sac')), (.08, R.uniform(-.1, .1), 0), no) for i in range(4)]
    R = rd.Random(33); no = 'imm_e' # petite maison de ville à moitié brûlée + mur mitoyen
    rez(no, 11, 11, 4.2, R, 'crp', st=('store2', 'store3')); corps(no, 11, 11, 4.2, 3, 3, 2, 3.4, R, 'crp', ruine=.45, bal=2); creneaux(no, 11, 11, 11, R, 'crp', p=.55); [Tu([(-5, y, 11.2), (0, y, 14.6), (5, y, 11.2)], .16, 'suie', 4, no) for y in (-4, -1, 2)]; Tu([(0, -5, 14.6), (0, 2.6, 14.6)], .16, 'suie', 4, no); B((1.5, 1.5, 5), (3.6, 3.6, 13), 'brq2', no=no); B((1.8, 1.8, .4), (3.6, 3.6, 15.6), 'dalle', no=no)
    R = rd.Random(40); no = 'imm_f' # garage-cinéma : enseigne verticale au néon, marquise
    rez(no, 20, 15, 6, R, 'brq', False); B((20, 15, 7), (0, 0, 9.4), 'crp2', no=no); [B((.7, .5, 7), (x, -7.6, 9.4), 'crp3', no=no) for x in (-9.4, -6.4, -3.2, 3.2, 6.4, 9.4)]; B((20.8, 15.8, .7), (0, 0, 13), 'crp3', no=no); B((13, 3.4, 1.2), (0, -9, 6), 'store1', no=no, b=.2); [B((.28, .14, .28), (-6+i*1., -10.75, 6), 'lamp' if i % 3 else 'suie', no=no) for i in range(13)]
    B((2.2, 1.2, 10), (-8, -8.4, 14), 'store2', (0, .05, 0), no, b=.15); [B((1.1, .1, .28), (-8.05+.01*i, -9.06, 10.4+i*1.2), 'neoc' if i not in (2, 5) else 'suie', (0, .05, 0), no) for i in range(7)]; [B((.12, .1, 9.4), (-8+s*.98, -9.06, 14), 'neor', (0, .05, 0), no) for s in (-1, 1)]; creneaux(no, 20, 15, 13.3, R, 'brq', p=.3, hy=2.4)
    return ('imm_a', 'imm_b', 'imm_c', 'imm_d', 'imm_e', 'imm_f')
def rue():
    R = rd.Random(5); no = 'lampad' # lampadaire double, un bras tordu
    L([(.42, 0), (.42, .5), (.2, .8), (.13, 8.2), (0, 8.3)], 'gou', seg=7, no=no); Tu([(0, 0, 7.6), (0, -.9, 8.6), (0, -2.3, 8.75)], .10, 'gou', 5, no); B((.5, 1.2, .22), (0, -2.7, 8.72), 'gou', no=no); B((.36, .95, .08), (0, -2.7, 8.58), 'lamp', no=no); Tu([(0, 0, 7.4), (0, .7, 7.9), (.3, 1.3, 7.2)], .09, 'gou', 5, no); B((.45, 1., .2), (.35, 1.6, 6.8), 'gou', (.9, 0, .2), no); B((.9, .1, 1.3), (0, -.2, 3.4), 'store1', (0, .12, 0), no); B((.6, .12, .8), (0, -.23, 3.45), 'blc', (0, .12, 0), no)
    no = 'feu' # potence de feu tricolore (les lampes sont à part, elles clignotent)
    L([(.4, 0), (.4, .4), (.17, .7), (.14, 6.6), (0, 6.7)], 'gou', seg=7, no=no); Tu([(0, 0, 6.3), (0, -3, 6.7), (0, -6.6, 6.5)], .12, 'gou', 5, no); [B((.62, .5, 1.75), (0, y, z), 'jau', (r, 0, 0), no, b=.06) for y, z, r in ((-6.2, 5.5, .16), (-.0, 3.6, 0))]
    for y, z, r in ((-6.2, 5.5, .16), (0, 3.6, 0)): [L([(0, 0), (.19, .0), (.19, .06), (0, .06)], 'suie', (.31, y-r*(i-1)*-.5, z+(i-1)*-.52), 'x', 7, no) for i in range(3)]
    no = 'feu_r'; [L([(0, 0), (.17, .0), (.12, .08), (0, .1)], 'rouf', (.36, y, z), 'x', 7, no) for y, z in ((-6.28, 6.02), (0, 4.12))]
    no = 'feu_o'; [L([(0, 0), (.17, .0), (.12, .08), (0, .1)], 'amb', (.36, y, z), 'x', 7, no) for y, z in ((-6.2, 5.5), (0, 3.6))]
    no = 'poteau' # poteau électrique en bois, deux traverses
    Tu([(0, 0, 0), (.1, 0, 5), (0, 0, 10.4)], [.24, .2, .15], 'plan2', 6, no); [B((.18, 3.4-k*.8, .2), (0, 0, 9.7-k*1.1), 'plan', (.04, 0, 0), no) for k in (0, 1)]; [L([(0, 0), (.1, 0), (.07, .3), (0, .34)], 'store2', (0, y, 9.8), seg=5, no=no) for y in (-1.5, -.8, .8, 1.5)]; L([(0, 0), (.42, 0), (.42, 1.2), (0, 1.25)], 'bet2', (.55, 0, 7.2), seg=8, no=no)
    no = 'bus' # bus renversé contre le trottoir
    B((2.7, 10.5, 2.5), (0, 0, 1.75), 'busr', no=no, b=.28); B((2.5, 10.2, .25), (0, 0, 3.05), 'blc', no=no, b=.1); B((2.74, 10.52, .3), (0, 0, 1.15), 'busj', no=no)
    for s in (-1, 1): [B((.06, 1.35, .95), (s*1.36, -4+i*1.62, 2.2), R.choice(('vit', 'trou', 'vit2')), no=no) for i in range(6)]; [L([(0, -.14), (.5, -.14), (.52, .14), (0, .14)], 'pneu', (s*1.2, y, .5), 'x', 10, no) for y in (-3.4, 3.2)]
    B((2.2, .06, 1.3), (0, -5.27, 2.1), 'vit', no=no); B((1.6, .08, .38), (0, -5.28, 2.98), 'amb', no=no); [B((.4, .08, .22), (s*.95, -5.28, .95), 'blc', no=no) for s in (-1, 1)]; B((2.2, 2.4, .12), (.2, 2.6, 3.25), 'suie', (0, .1, .2), no)
    no = 'gravats'; tas(no, 0, 0, 3.4, 1.7, R, 15, ('brq1', 'brq2', 'bet1', 'dalle', 'suie2')); [fer(no, (x, y, .6), R, 3, 1.7) for x, y in ((-.8, .4), (1.2, -.6))]; Tu([(-2.6, 1, .3), (2.2, -1.2, 1.2)], .13, 'ferr', 5, no)
    no = 'gravats2'; tas(no, 0, 0, 2.2, 1.0, R, 9); B((2.8, 1.8, .3), (.5, .3, .7), 'bet3', (.35, .25, .4), no); fer(no, (1.6, .9, .9), R, 4, 1.2)
    no = 'sacs' # barricade de sacs de sable, planche et barbelés
    for k in range(3): [L([(0, -.62), (.2, -.55), (.27, 0), (.2, .55), (0, .62)], R.choice(('sac', 'sac2')), (-2.4+i*1.2+(k % 2)*.6, R.uniform(-.06, .06), .22+k*.36), 'x', 6, no) for i in range(5-k)]
    Tu([(-2.6+.13*i, .22*cos(i*1.3), 1.55+.24*sin(i*1.3)) for i in range(38)], .025, 'gou', 3, no, bouts=False)
    no = 'chevre' # barrage routier rayé, lampe (elle clignote)
    [B((3.2, .08, .34), (0, 0, z), 'blc', no=no) for z in (.95, .5)]; [B((.38, .1, .35), (-1.3+i*.87, 0, z), 'store1', (0, .35, 0), no) for i in range(4) for z in (.95, .5)]; [B((.1, 1., .1), (x, 0, .08), 'gou', no=no) for x in (-1.3, 1.3)]; [B((.1, .1, 1.2), (x, 0, .6), 'gou', no=no) for x in (-1.3, 1.3)]; no = 'chevre_l'; [L([(0, 0), (.16, 0), (.16, .2), (0, .3)], 'amb', (x, 0, 1.2), seg=7, no=no) for x in (-1.3, 1.3)]
    no = 'arbre' # arbre mort
    Tu([(0, 0, 0), (.1, .1, 1.6), (-.1, 0, 3.4), (.2, .1, 5.2)], [.36, .27, .2, .1], 'arbr', 6, no)
    for i in range(8): a = i*2.4; z = 1.9+i*.42; l = 2.4-i*.17; Tu([(0, 0, z), (cos(a)*l*.5, sin(a)*l*.5, z+.7), (cos(a+.3)*l, sin(a+.3)*l, z+1.6)], [.12, .08, .03], 'arbr2', 4, no, bouts=False); Tu([(cos(a)*l*.5, sin(a)*l*.5, z+.7), (cos(a-.5)*l*.85, sin(a-.5)*l*.85, z+1.0)], [.06, .02], 'arbr2', 3, no, bouts=False)
    no = 'herbe' # touffe et buisson dans les fissures
    for i in range(11): a = i*2.4; l = R.uniform(.5, 1.); r = R.uniform(.05, .5); po([(-.012, 0), (.012, 0), (R.uniform(-.02, .02), l*.1)], .002, R.choice(('mous', 'mous2')), s3((r*cos(a), r*sin(a), 0)), (pi/2-.35, 0, a+pi/2), no=no)
    no = 'kiosque' # kiosque à journaux
    L([(0, 0), (1.6, 0), (1.6, .3), (1.5, .3), (1.5, 2.8)], 'store2', seg=6, no=no); L([(2.2, 2.7), (2.2, 2.95), (1.2, 3.6), (.5, 4.1), (.12, 4.3), (0, 4.8)], 'gou', seg=6, no=no); [B((.9, .06, 1.4), (1.34*cos(a), 1.34*sin(a), 1.75), c, (0, 0, a+pi/2), no) for a, c in ((-pi/2, 'trou'), (-pi/2+pi/3, 'blc'), (-pi/2-pi/3, 'store3'), (pi/2, 'store1'))]; B((1.6, .7, .1), (0, -1.75, 1.05), 'plan', (.12, 0, 0), no)
    no = 'borne'; L([(0, 0), (.32, 0), (.32, .12), (.21, .16), (.21, .72), (.27, .76), (.2, .98), (0, 1.1)], 'store1', seg=8, no=no); L([(0, -.36), (.1, -.36), (.1, .36), (0, .36)], 'jau', (0, 0, .58), 'x', 6, no)
    return ('lampad', 'feu', 'feu_r', 'feu_o', 'poteau', 'bus', 'gravats', 'gravats2', 'sacs', 'chevre', 'chevre_l', 'arbre', 'herbe', 'kiosque', 'borne')
def vie():
    R = rd.Random(9); no = 'pont' # autoroute effondrée qui enjambe la piste (ouverture 24 m, passage libre 7,5 m)
    for s in (-1, 1): L([(1.5, 0), (1.5, .5), (1.15, .8), (1.15, 7.), (1.9, 8.2), (0, 8.2)], 'bet1', (s*14, 0, 0), seg=8, no=no); B((7, 3.4, 1.), (s*12.4, 0, 8.4), 'bet2', no=no)
    B((25, 11, 1.1), (-3.5, 0, 9.4), 'bet1', no=no); B((25, 9.6, .14), (-3.5, 0, 10.0), 'suie2', no=no); [B((25, .4, 1.1), (-3.5, y, 10.4), 'bet3', no=no) for y in (-5.3, 5.3)]; [B((2.4, .16, .05), (-13+i*4.6, 0, 10.1), 'jau', no=no) for i in range(5)]; B((10, 11, 1.1), (17.6, 0, 7.4), 'bet2', (0, .42, 0), no); [B((10, .4, 1.1), (18, y, 8.3), 'bet3', (0, .42, 0), no) for y in (-5.3, 5.3)]
    [fer(no, (9.2, y, 9.4), R, 3, 1.5) for y in (-4, -1, 2, 4.6)]; [Tu([(9., y, 9.2), (10.2, y, 9.0), (10.8, y+.2, 8.0)], .07, 'ferr', 3, no, bouts=False) for y in (-4.6, -2.8, -.6, 1.4, 3.6)]; B((7, .2, 2.2), (-2, -5.75, 11.9), 'store2', no=no); B((6.6, .1, 1.8), (-2, -5.86, 11.9), 'mous', no=no); [B((w, .06, .24), (x, -5.93, z), 'blc', no=no) for x, z, w in ((-3.4, 12.3, 2.6), (-3.8, 11.7, 1.8), (.2, 12.3, 1.2), (.0, 11.7, 1.6))]; po([(-.03, -.04), (.03, -.04), (.03, .02), (.06, .02), (0, .08), (-.06, .02), (-.03, .02)], .006, 'blc', s3((-5.5+6.4, -5.9, 11.6)), (pi/2, 0, 0), no=no)
    no = 'grue' # grue de chantier : le mât ne bouge pas, la flèche tourne
    B((4, 4, 1), (0, 0, .5), 'bet2', no=no); [B((.28, .28, 40), (x, y, 21), 'jau', no=no) for x in (-1, 1) for y in (-1, 1)]
    for k in range(13): z = 2.5+k*3; s = 1 if k % 2 else -1; [Tu([(-1*s, y, z), (1*s, y, z+3)], .09, 'jau2', 3, no, bouts=False) for y in (-1, 1)]; [Tu([(x, -1*s, z), (x, 1*s, z+3)], .09, 'jau2', 3, no, bouts=False) for x in (-1, 1)]
    no = 'fleche'; B((2.4, 2.4, 1.2), (0, 0, .6), 'gou', no=no); B((2, 2.2, 2.4), (1.6, 1.6, .4), 'jau', no=no, b=.15); B((.06, 1.6, 1.2), (2.62, 1.6, .7), 'vit2', no=no); [Tu([(-12, y, 1.4), (30, y, 1.4)], .13, 'jau', 4, no) for y in (-.8, .8)]; Tu([(-12, 0, 2.7), (30, 0, 2.7)], .13, 'jau', 4, no)
    for k in range(14): x = -12+k*3; [Tu([(x, y, 1.4), (x+1.5, 0, 2.7), (x+3, y, 1.4)], .07, 'jau2', 3, no, bouts=False) for y in (-.8, .8)]
    Tu([(0, 0, 1.4), (0, 0, 8)], .25, 'jau', 4, no); [Tu([(0, 0, 8), (x, 0, 2.7)], .05, 'gou', 3, no, bouts=False) for x in (-11, 14, 27)]; B((3, 2, 2.6), (-10.5, 0, .4), 'bet1', no=no); B((.6, .6, .6), (0, 0, 8.3), 'rouf', no=no); B((.6, .6, .6), (30, 0, 2.2), 'rouf', no=no)
    no = 'crochet'; [Tu([(x, 0, 0), (x*.3, 0, -14)], .04, 'gou', 3, no, bouts=False) for x in (-.4, .4)]; B((.7, .5, 1), (0, 0, -14.4), 'jau', no=no); B((5.5, .5, .6), (0, 0, -16.4), 'ferr', no=no); [Tu([(0, 0, -14.8), (x, 0, -16.2)], .04, 'gou', 3, no, bouts=False) for x in (-2.2, 2.2)]
    no = 'helico' # hélicoptère de surveillance qui tourne au-dessus de la ville
    bl(.15, (0, -.05, 0), 'heli', (1, 1.75, 1), 12, 8, no=no); bl(.135, (0, -.16, .02), 'vit2', (1, 1.2, .95), 10, 6, no=no); Tu([(0, 1.8, .3), (0, 7.4, .8)], [.55, .16], 'heli', 7, no); B((.12, 1.2, 1.9), (0, 7.4, 1.5), 'heli2', (.4, 0, 0), no); B((2.4, .7, .1), (0, 6.6, .75), 'heli2', no=no); [Tu([(s*1.2, -2.4, -1.9), (s*1.25, -1.6, -2.1), (s*1.25, 2, -2.1)], .08, 'gou', 4, no) for s in (-1, 1)]; [Tu([(s*.6, y, -1.2), (s*1.25, y, -2.1)], .07, 'gou', 3, no, bouts=False) for s in (-1, 1) for y in (-1, 1.2)]; Tu([(0, 0, 1.3), (0, 0, 2.1)], .16, 'gou', 6, no); B((2.2, .5, .5), (0, .3, -.6), 'gou', no=no); [L([(0, -.7), (.28, -.6), (.28, .7), (0, .7)], 'heli2', (s*1.3, .3, -.6), 'y', 8, no) for s in (-1, 1)]; B((.3, .3, .3), (0, 7.5, 2.4), 'rouf', no=no); L([(0, 0), (.3, 0), (.36, .3), (0, .32)], 'lamp', (0, -2.2, -1.3), 'y', 8, no)
    no = 'pale'; [B((10.5, .34, .06), (0, 0, 2.15), 'gou', (0, 0, a), no) for a in (0, pi/2)]; no = 'corbeau_c'; bl(.045, (0, 0, 0), 'corb', (.6, 1.6, .6), 6, 4, no=no); po([(-.02, 0), (.02, 0), (.035, .06), (-.035, .06)], .004, 'corb', (0, .05, 0), no=no); L([(.12, 0), (0, .5)], 'jau2', (0, -.68, .02), 'y', 4, no)
    no = 'corbeau_a'; po([(0, -.03), (.09, -.035), (.17, .02), (.15, .045), (.08, .035), (0, .045)], .004, 'corb', no=no)
    no = 'drap'; [B((1., .05, 1.6), (-3+i*1.5, 0, -.9), c, (0, 0, 0), no) for i, c in enumerate(('blc', 'store1', 'sac', 'store2', 'blc'))]; [B((.1, .1, .2), (-3.3+i*1.5+.6*k, 0, -.05), 'plan', no=no) for i in range(5) for k in (0, 1)]; Tu([(-9, 0, .5), (-4, 0, .05), (0, 0, -.05), (4, 0, .05), (9, 0, .5)], .035, 'gou', 3, no, bouts=False)
    return ('pont', 'grue', 'fleche', 'crochet', 'helico', 'pale', 'corbeau_c', 'corbeau_a', 'drap')
def immeubles2():
    immeubles(); g = dict(P3); BAS[0] = True; P3.clear(); immeubles(); P3.update({(k+'_l', m): v for (k, m), v in list(P3.items())}); [P3.pop((k, m)) for (k, m) in list(P3) if not k.endswith('_l')]; BAS[0] = False; P3.update(g)
LOTS = {'c-imm': immeubles2, 'c-rue': rue, 'c-vie': vie}
def export_nd(path, j):
    begin('s_'+j['key'], (0, 0, 0), 0); debut3(); LOTS[j['v']](); tout = dict(P3); O = []; tot = {}
    for (k, m), v in tout.items():
        P3.clear(); P3[(k, m)] = v; X = assemble3([k], sol=0 if j['v'] != 'c-vie' or k in ('pont', 'grue') else -9, force=.72, port=.42)[(k, m)]; O.append(maille(X, k, enc=True)); tot[k] = tris3(X)
    exporte3(path, O); open(path[:-4]+'.json', 'w').write(js3.dumps(tot))
