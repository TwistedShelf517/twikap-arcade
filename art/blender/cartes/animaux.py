# ===== cartes : animaux generiques =====
def kassis(c, zones=(), w=1., h=1., pied=1., gloss=0., extra=(), bras=None, k=.07, var=.03, doigts=True, cd='#5a3a2a', ecart=1.):
    # corps d'animal assis, vu de face ; tete a poser vers (0, -.10, .98*h)
    P = [('e', (0, .04, .44*h), (.33*w, .29*w, .42*h)), ('e', (0, -.02, .70*h), (.25*w, .23*w, .25*h))]
    for s in (-1, 1):
        P += [('e', (s*.27*w*ecart, .0, .22*h), (.17*w, .25*w, .20*h)), ('e', (s*.31*w*ecart, -.27*w, .075*pied), (.105*pied, .17*pied, .078*pied))]
        P += bras[(s+1)//2] if bras else [('c', (s*.17*w, -.13, .60*h), (s*.165*w, -.26, .12), .105*w, .088*pied), ('e', (s*.165*w, -.31, .072*pied), (.105*pied, .135*pied, .074*pied))]
    o = kblob(P+list(extra), kmat(c, zones, gloss, var=var), k)
    if doigts:
        for s in (-1, 1):
            for x, L in ((.31*w*ecart, .040), (.165*w, .038)):
                if bras and x < .2*w: continue
                for q in (-1, 1): kligne(o, [(s*x+q*L*pied, .035*pied), (s*x+q*L*.92*pied, .075*pied), (s*x+q*L*.85*pied, .105*pied)], .0065, cd)
    return o
def kdebout(c, zones=(), L=.36, r=.26, hl=.26, rl=.095, sab=None, extra=(), k=.07, cou=None, gloss=0., var=.03, ec=.52, la=.92):
    # corps a 4 pattes, tourne vers +x ; sabots par la couleur « sab » ; renvoie (objet, hauteur du corps)
    zc = hl+r*.78; P = [('e', (0, 0, zc), (L+r*.42, r*la, r)), ('e', (L*.55, 0, zc+.02), (r*.95, r*la*.95, r*1.02))]
    for sx in (-1, 1):
        for sy in (-1, 1): x, y = sx*L*.82, sy*r*ec; P += [('c', (x, y, zc-.02), (x+sx*.01, y, .10), rl*1.30, rl), ('c', (x+sx*.01, y, .10), (x+sx*.015, y-.005, .065), rl, rl*1.05)]
    if cou: P += [('c', (L*.72, 0, zc+r*.20), cou[0], cou[1], cou[2])]
    Z = list(zones)+([('p', (0, 0, .115), (0, 0, -1), sab, .006)] if sab else [])
    return kblob(P+[('b', (0, 0, -.06), (3, 3, .12), .0, dict(moins=True, k=.02))]+list(extra), kmat(c, Z, gloss, var=var), k), zc
def kqueue(P, r, c, n=5, zones=None, out=None): return kblob([kchaine(P, r, n)], kmat(c, zones) if zones else c, vox=.022, out=out)
def kfelin(c, cm='#fff3e0', iris='#e0a020', pat=(), patc=(), ore='rond', cor='#ffb3c0', criniere=None, queue=None, qz=None, yaw=(4, 0, 0), hz=1.0, reg=(0, 0), bouche='rire', corps=True, tr=1., sourc='#3a2216', nez='#e8788a', w=1., ventre=True, regard=.105):
    # grand chat assis : pat = motifs de la tete, patc = motifs du corps
    if corps:
        if queue: kqueue(queue, [.075, .068, .062, .058, .055], c, zones=qz)
        kassis(c, list(patc)+([('z', (0, -.30, .50), (.17*w, .20, .27), cm, .12)] if ventre else []), w=w)
    n = len(CUR['list'])
    if criniere: criniere()
    Z = list(pat)+[('z', (0, -.36, -.15), (.215, .20, .135), cm, .10), ('z', (-.165, -.36, .175), (.085, .12, .055), cm, .15), ('z', (.165, -.36, .175), (.085, .12, .055), cm, .15)]
    H = kblob([('e', (0, 0, 0), (.415, .355, .355)), ('e', (-.235, -.07, -.13), (.175, .20, .145)), ('e', (.235, -.07, -.13), (.175, .20, .145)), ('e', (-.082, -.325, -.125), (.118, .105, .088)), ('e', (.082, -.325, -.125), (.118, .105, .088)), ('e', (0, -.29, -.215), (.10, .09, .065)), ('c', (0, -.22, .12), (0, -.36, -.055), .09, .058)], kmat(c, Z))
    if ore == 'rond': koreilles('rond', .285, .03, .275, .135, (.05, .42, 0), c, cor)
    elif ore: koreilles('pointe', .235, .02, .25, .21, (.0, .22, 0), c, cor)
    kyeux(H, .168, .045, regard, iris=iris, reg=reg); knez(H, -.052, .052, nez, (1.35, .75, .85))
    if bouche == 'rire': kbouche(H, -.150, .115, .115, crocs=1, dents=False)
    else: kchat(H, -.125, .105)
    if sourc: ksourcils(H, .168, .20, .12, .10, .017, sourc)
    kmoust(H, .17, -.115, .20, '#ffffff'); kgroupe(n, (0, 0, 0), yaw, (0, -.10, hz)); return H
