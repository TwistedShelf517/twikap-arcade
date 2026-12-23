# Décors des thèmes, partie 2D : ciel et lointains derrière la scène 3D (decors.py), neige posée sur les cartes et la barre du bas, flocons.
# python3 decors2d.py <theme> <dossier des rendus> <dossier de sortie>
import sys, math, colorsys, numpy as np, cairocffi as cairo
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
TH, SRC, OUT = sys.argv[1:4]; W, H = 780, 1690; rng = np.random.default_rng(11)
def rgb(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
def degrade(st, n): y = np.linspace(0, 1, n); return np.stack([np.interp(y, [s[0] for s in st], [rgb(s[1])[c] for s in st]) for c in range(3)], -1).astype(np.float32)
def bruit1(n, oct, seed): # crête : somme de bruits lissés
    r = np.random.default_rng(seed); y = np.zeros(n, np.float32)
    for k in range(oct): m = 3 * 2 ** k + 2; y += np.interp(np.linspace(0, m - 1, n), np.arange(m), r.random(m) * 2 - 1) * .55 ** k
    return y
def flou(a, s): return np.stack([nd.gaussian_filter(a[..., c], s, mode='nearest') for c in range(a.shape[-1])], -1) if a.ndim == 3 else nd.gaussian_filter(a, s, mode='nearest')
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def etoiles(im, n, bas): # nettes et petites, quelques-unes plus grosses
    m = np.zeros((H, W), np.float32); x = rng.integers(2, W - 2, n); y = (rng.random(n) ** 1.3 * bas * H).astype(int) + 2; m[y, x] = rng.random(n) ** 2.2 * 1.5 + .15; g = rng.integers(0, n, n // 14); m[y[g], x[g]] = 6
    return im + (nd.gaussian_filter(m, .8) * 1.6 + nd.gaussian_filter(m, 3) * 2.2)[..., None] * rgb('#dfeaff')
def lune(im, cx, cy, r, c='#fff6dc', halo='#8fb4ff'):
    d = np.hypot(xx - cx * W, yy - cy * H); im = im + (np.exp(-d / (r * 2.6)) * .55)[..., None] * rgb(halo); a = np.clip((r - d) / 1.6, 0, 1)[..., None]; cr = sum(np.exp(-((xx - cx * W - dx * r) ** 2 + (yy - cy * H - dy * r) ** 2) / (2 * (s * r) ** 2)) * k * 2.1 for dx, dy, s, k in ((-.3, -.2, .22, .10), (.25, .3, .28, .09), (.35, -.35, .14, .08), (-.15, .45, .12, .07)))
    return im * (1 - a) + a * (rgb(c) * .94 - cr[..., None] * np.array([.8, .9, 1.1]))
def aurore(im, bandes):
    for c, y0, amp, ep, f, k, sd in bandes:
        b = nd.gaussian_filter1d(bruit1(W, 4, sd), 14) * amp + y0 * H; d = (yy - b[None, :]); ray = nd.gaussian_filter1d(np.random.default_rng(sd + 50).random(W), 5) * 1.6 + .2
        v = np.where(d > 0, np.exp(-(d / (ep * .18)) ** 2), np.exp(d / ep)); im = im + (v * ray[None, :] * k)[..., None] * rgb(c)
    return im
def monts(im, y0, amp, seed, c, ombre, brume, k, lisse=5): # chaîne enneigée, éclairée d'un côté, qui se perd dans la brume
    h = y0 * H - (np.abs(nd.gaussian_filter1d(bruit1(W, 6, seed), lisse)) * amp); a = np.clip(yy - h[None, :], 0, 1); pente = np.gradient(nd.gaussian_filter1d(h, 7)); t = np.clip(.5 + pente * .9, 0, 1)[None, :, None]; st = nd.gaussian_filter(np.random.default_rng(seed).random((H, W)).astype(np.float32), (9, 3)); st = np.clip((st - .5) * 9, -.5, .5)[..., None] * .10
    col = rgb(c) * t + rgb(ombre) * (1 - t) + st; f = np.clip((yy - h[None, :]) / (amp * 1.7), 0, 1)[..., None] * k; col = col * (1 - f) + rgb(brume) * f; return im * (1 - a[..., None]) + col * a[..., None]
def scene(im, bloom=.55, seuil=.80, bas='#0b1a3c', feu_=0):
    a = Image.open(f'{SRC}/{TH}_3d.png').convert('RGBA'); a = a.resize((W, round(a.height * W / a.width)), Image.LANCZOS); p = np.asarray(a, np.float32) / 255; h = p.shape[0]; al = p[..., 3:]; hx = al[1] > .02; im[:H - h] = np.where(hx, im[:H - h] * (1 - al[1]) + p[1, :, :3] * al[1], im[:H - h]); im[H - h:] = im[H - h:] * (1 - al) + p[..., :3] * al
    lum = np.clip((im.max(-1) - seuil) / (1 - seuil), 0, 1) * np.clip((im[..., 0] - im[..., 2]) * 2.2, 0, 1)
    if feu_: lum = lum * np.clip((im[..., 1] - .60) / .2, 0, 1) * np.clip((.70 - im[..., 2]) / .2, 0, 1) # seulement ce qui brille en jaune (fenêtres, lampes)
    g = im * lum[..., None]; im = im + bloom * (flou(g, 7) * 1.3 + flou(g, 26) * 2.0 + flou(g, 70) * 1.6)
    v = np.clip((yy / H - .86) / .14, 0, 1)[..., None] * .45; return im * (1 - v) + rgb(bas) * v
def garde(im, nom, q=80): Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{OUT}/{nom}.webp', quality=q, method=6)

# ---------- matière posée sur le bord des cartes : gonflée comme de la vraie neige ----------
def gonfle(masque, ray, haut, bas, ombre, brille=.5, grain=0):
    m = nd.gaussian_filter(masque.astype(np.float32), 1.2); d = nd.distance_transform_edt(m > .5).astype(np.float32); t = np.clip(d / ray, 0, 1); z = nd.gaussian_filter(np.sqrt(1 - (1 - t) ** 2) * ray, 2.2); gy, gx = np.gradient(z); n = np.stack([-gx, -gy, np.ones_like(z) * 1.15], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    L = np.array([-.45, -.72, .62]); L = L / np.linalg.norm(L); l = np.clip((n * L).sum(-1), 0, 1); hh = L + np.array([0, 0, 1]); hh /= np.linalg.norm(hh); sp = np.clip((n * hh).sum(-1), 0, 1) ** 40; k = np.clip(l * 1.25 - .12, 0, 1)[..., None]; col = rgb(bas) * (1 - k) + rgb(haut) * k + sp[..., None] * brille
    if grain: s = np.random.default_rng(3).random(z.shape); col = col + nd.gaussian_filter((s > .9975).astype(np.float32), .7)[..., None] * grain
    a = np.clip(nd.gaussian_filter(masque.astype(np.float32), 1.0) * 1.5 - .25, 0, 1); om = nd.gaussian_filter(np.roll(masque.astype(np.float32), 7, 0), 5) * .42 * (1 - a); al = a + om; c = (np.clip(col, 0, 1) * a[..., None] + rgb(ombre) * om[..., None]) / np.maximum(al, 1e-4)[..., None]
    return np.concatenate([c, al[..., None]], -1)
def bord(w, h, ep, coule, pas, bouts, seed, plat=.34, per_=0): # ruban qui recouvre l'arête : bosses douces en haut, coulures arrondies en bas ; se répète en largeur si bouts = 0
    W0, w = w, per_ or w; r = np.random.default_rng(seed); x = np.arange(W0, dtype=np.float32) % w; per = lambda k, a: sum(a / (j + 1) * np.sin(2 * np.pi * (j + 1) * k * x / w + r.random() * 6.28) for j in range(3))
    top = h * plat - ep * .55 + per(2, 2.4) + per(5, 1.2); bot = h * plat + ep * .5 + 0 * x; n = max(3, round(w / pas)); c = (np.arange(n) + .5) * w / n + (r.random(n) - .5) * pas * .35; larg = pas * (.40 + .16 * r.random(n)); lon = coule * np.where(r.random(n) < .3, .12, .3 + .8 * r.random(n))
    for ci, li, lo in zip(c, larg, lon):
        for o in (-w, 0, w): u = np.clip(np.abs(x - ci - o) / li, 0, 1); bot = np.maximum(bot, h * plat + ep * .35 + lo * np.sqrt(1 - u ** 2) + 0 * u)
    y = np.arange(h, dtype=np.float32)[:, None]; m = (y > top[None, :]) & (y < bot[None, :])
    if bouts: q = np.arange(W0); e = np.minimum(q, W0 - 1 - q).astype(np.float32); u = np.clip(e / bouts, 0, 1); mid = h * plat + ep * .1; ht = np.sqrt(1 - (1 - u) ** 2); m &= (y > mid - (mid - top[None, :]) * ht[None, :]) & (y < mid + (bot[None, :] - mid) * ht[None, :])
    return m
def png(a, nom, q=88): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{OUT}/{nom}.webp', quality=q, method=6, alpha_quality=92)
def bordure(nom, sortie, larg, q=84, lueur=1): # guirlande ou couronne : on ajoute la lueur chaude des ampoules
    p = np.asarray(Image.open(f'{SRC}/{TH}_{nom}.png').convert('RGBA'), np.float32) / 255; c, a = p[..., :3] * p[..., 3:], p[..., 3:]; k = (np.clip((c[..., 0] - .93) / .07, 0, 1) * np.clip((c[..., 1] - .60) / .1, 0, 1) * np.clip((.80 - c[..., 2]) / .1, 0, 1))[..., None]
    g = (flou(k, 4) * 1.2 + flou(k, 11) * 2.0)[..., :1] * lueur; hal = np.clip(g, 0, 1) * rgb('#ffb347'); c = c + hal * (1 - .35 * k); a = np.clip(a + g * .75 * (1 - a), 0, 1); im = np.concatenate([np.clip(c, 0, 1) / np.maximum(a, 1e-3), a], -1)
    f = Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA'); f = f.resize((larg, round(f.height * larg / f.width)), Image.LANCZOS) if larg != f.width else f; f.save(f'{OUT}/{sortie}.webp', quality=q, method=6, alpha_quality=90)
def flocons(n, r0, r1, a0, a1, nom, t=384): # tuile qui se répète, pour faire tomber une vraie neige fine
    m = np.zeros((t, t), np.float32); r = np.random.default_rng(int(r1 * 10))
    for _ in range(n):
        x, y, q, k = r.random() * t, r.random() * t, r0 + (r1 - r0) * r.random() ** 2, a0 + (a1 - a0) * r.random(); Y, X = np.mgrid[0:t, 0:t]; dx = np.minimum(np.abs(X - x), t - np.abs(X - x)); dy = np.minimum(np.abs(Y - y), t - np.abs(Y - y)); m = np.maximum(m, k * np.clip(1.25 - np.hypot(dx, dy) / q, 0, 1))
    png(np.concatenate([np.ones((t, t, 3), np.float32), m[..., None]], -1), nom, 80)

# ---------- dessins aux bords lissés (cairo) ----------
def toile(w, h): s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); return s, cairo.Context(s)
def lire(s): h, w = s.get_height(), s.get_width(); a = np.frombuffer(s.get_data(), np.uint8).reshape(h, s.get_stride() // 4, 4)[:, :w].astype(np.float32) / 255; b = a[..., [2, 1, 0, 3]]; b[..., :3] /= np.maximum(b[..., 3:], 1e-4); return b
def sur(a, b): al = b[..., 3:] + a[..., 3:] * (1 - b[..., 3:]); return np.concatenate([(b[..., :3] * b[..., 3:] + a[..., :3] * a[..., 3:] * (1 - b[..., 3:])) / np.maximum(al, 1e-4), al], -1) # b posé sur a
def coul(c, h, a=1, k=1): r = rgb(h) * k; c.set_source_rgba(*[float(min(1, v)) for v in r], a)
def degr(c, h0, h1, y0, y1, a=1): g = cairo.LinearGradient(0, y0, 0, y1); g.add_color_stop_rgba(0, *map(float, rgb(h0)), a); g.add_color_stop_rgba(1, *map(float, rgb(h1)), a); c.set_source(g)
def t_coeur(c): c.move_to(0, .95); c.curve_to(-1.45, -.05, -.95, -1.05, 0, -.42); c.curve_to(.95, -1.05, 1.45, -.05, 0, .95); c.close_path()
def t_petale(c): c.move_to(0, 1); c.curve_to(-.95, .35, -.75, -.85, -.12, -.95); c.line_to(0, -.78); c.line_to(.12, -.95); c.curve_to(.75, -.85, .95, .35, 0, 1); c.close_path()
def t_erable(c):
    P = [(0, -1), (.13, -.70), (.32, -.80), (.27, -.45), (.62, -.62), (.60, -.42), (.98, -.30), (.74, -.10), (.82, .12), (.38, .16), (.10, .36), (.05, .36)]; c.move_to(*P[0]); [c.line_to(*q) for q in P[1:]]; c.line_to(.05, .9); c.line_to(-.05, .9); [c.line_to(-x, y) for x, y in P[:0:-1]]; c.close_path()
def t_ovale(c): c.move_to(0, -1); c.curve_to(.75, -.45, .62, .45, 0, .78); c.curve_to(-.62, .45, -.75, -.45, 0, -1); c.close_path()
def t_chauve(c):
    P = [(0, -.28), (.10, -.48), (.17, -.26), (.42, -.42), (.98, -.52), (.86, -.18), (.72, .10), (.55, -.02), (.40, .20), (.24, .05), (0, .42)]; c.move_to(*P[0]); [c.line_to(*q) for q in P[1:]]; [c.line_to(-x, y) for x, y in P[-2:0:-1]]; c.close_path()
def t_eclat(c): # étoile à 4 branches
    c.move_to(0, -1); [c.curve_to(.09 * a, .09 * b, .09 * a, .09 * b, x, y) for a, b, x, y in ((1, -1, 1, 0), (1, 1, 0, 1), (-1, 1, -1, 0), (-1, -1, 0, -1))]; c.close_path()
def t_fleur(c): [(c.save(), c.rotate(i * 1.2566), c.translate(0, -.56), c.scale(.40, .46), c.arc(0, 0, 1, 0, 6.2832), c.restore(), c.close_path()) for i in range(5)]
def t_etmer(c): # étoile de mer
    P = [((1 if i % 2 == 0 else .40) * math.sin(i * math.pi / 5), -(1 if i % 2 == 0 else .40) * math.cos(i * math.pi / 5)) for i in range(10)]; c.move_to(*P[0]); [c.line_to(*q) for q in P[1:]]; c.close_path()
def f_plein(t, h0, h1, nerv=None, a=1): # forme pleine, dégradé, nervure
    def f(c): t(c); degr(c, h0, h1, -1, 1, a); c.fill(); nerv and (coul(c, nerv, .55 * a), c.set_line_width(.07), c.move_to(0, -.75), c.line_to(0, .8), c.stroke())
    return f
def f_fleur2(h0, h1, k):
    def f(c): t_fleur(c); degr(c, h0, h1, -1, 1); c.set_fill_rule(cairo.FILL_RULE_WINDING); c.fill(); c.arc(0, 0, .27, 0, 6.2832); coul(c, k); c.fill()
    return f
def f_confetti(h, a=1):
    def f(c): c.rectangle(-.55, -1, 1.1, 2); degr(c, h, h, -1, 1, a); c.fill(); c.rectangle(-.55, -1, 1.1, .8); coul(c, '#ffffff', .28 * a); c.fill()
    return f
def f_bulle(h, a=1):
    def f(c): c.arc(0, 0, .93, 0, 6.2832); coul(c, h, .13 * a); c.fill_preserve(); c.set_line_width(.10); coul(c, '#ffffff', .75 * a); c.stroke(); c.arc(0, 0, .62, 3.5, 4.5); c.set_line_width(.14); coul(c, '#ffffff', .9 * a); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke()
    return f
def f_cristal(a=1):
    def f(c):
        c.set_line_width(.13); c.set_line_cap(cairo.LINE_CAP_ROUND); coul(c, '#ffffff', a)
        for i in range(6): c.save(); c.rotate(i * math.pi / 3); c.move_to(0, 0); c.line_to(0, -.95); [(c.move_to(0, -y), c.line_to(s * l, -y - l * .75)) for y, l in ((.42, .30), (.66, .22)) for s in (-1, 1)]; c.stroke(); c.restore()
    return f
def f_rond(h, a=1):
    def f(c): g = cairo.RadialGradient(0, 0, 0, 0, 0, 1); q = tuple(map(float, rgb(h))); g.add_color_stop_rgba(0, 1, 1, 1, a); g.add_color_stop_rgba(.28, *q, a); g.add_color_stop_rgba(1, *q, 0); c.set_source(g); c.arc(0, 0, 1, 0, 6.2832); c.fill()
    return f
def tuile(nom, formes, n, r0, r1, a0=1, a1=1, plat=.45, t=384, sd=1, ecart=.9, rot=6.28): # tuile qui se répète dans les deux sens ; les formes ne se chevauchent pas
    s, c = toile(t, t); r = np.random.default_rng(sd); P = []
    for i in range(n):
        q = r0 + (r1 - r0) * r.random()
        for _ in range(60):
            x, y = r.random() * t, r.random() * t
            if all(math.hypot(min(abs(x - a), t - abs(x - a)), min(abs(y - b), t - abs(y - b))) > ecart * math.sqrt(t * t / n) for a, b in P): break
        P.append((x, y)); ro, sx, f, al = (r.random() - .5) * rot, plat + (1 - plat) * r.random(), formes[i % len(formes)], a0 + (a1 - a0) * r.random()
        for ox in (-t, 0, t):
            for oy in (-t, 0, t):
                if -2 * q < x + ox < t + 2 * q and -2 * q < y + oy < t + 2 * q: c.save(); c.translate(x + ox, y + oy); c.rotate(ro); c.scale(q * sx, q); c.push_group(); f(c); c.pop_group_to_source(); c.paint_with_alpha(al); c.restore()
    png(lire(s), nom, 82)

# ---------- ciels ----------
def ciel(st): return np.broadcast_to(degrade(st, H)[:, None], (H, W, 3)).copy()
def soleil(im, cx, cy, r, c, halo, k=.8, l=4.5): d = np.hypot(xx - cx * W, yy - cy * H); im = im + (np.exp(-np.maximum(d - r, 0) / (r * l)) * k)[..., None] * rgb(halo) * (1 - np.clip(im, 0, 1) * .5); a = np.clip((r - d) / 1.6, 0, 1)[..., None]; return im * (1 - a) + a * rgb(c)
def nuage(im, i, cx, cy, larg, clair, ombre, k=1, miroir=0, bas=.5): # nuages rendus par decors_nuages.py
    a = Image.open(f'{SRC}/nuage{i}.png').convert('RGBA'); a = a.transpose(Image.FLIP_LEFT_RIGHT) if miroir else a; w = round(larg * W); a = np.asarray(a.resize((w, round(w * a.height / a.width)), Image.LANCZOS), np.float32) / 255; h = a.shape[0]
    t = np.clip((a[..., 0] - .42) / .46, 0, 1)[..., None]; t = t * t * (3 - 2 * t); f = np.linspace(0, 1, h)[:, None]; al = a[..., 3] * k * (1 - np.clip((f - bas) / (1 - bas), 0, 1) ** 1.6); x0, y0 = round(cx * W - w / 2), round(cy * H - h); X0, X1, Y0, Y1 = max(x0, 0), min(x0 + w, W), max(y0, 0), min(y0 + h, H)
    q = (slice(Y0 - y0, Y1 - y0), slice(X0 - x0, X1 - x0)); col = rgb(ombre) * (1 - t) + rgb(clair) * t; z = im[Y0:Y1, X0:X1]; im[Y0:Y1, X0:X1] = z * (1 - al[q][..., None]) + col[q] * al[q][..., None]; return im
def arc(im, cx, cy, r, ep, k): d = np.hypot(xx - cx * W, yy - cy * H); t = np.clip((r - d) / ep, 0, 1); T_ = np.linspace(0, 1, 64); C = np.array([colorsys.hsv_to_rgb(.80 * q, .62, 1) for q in T_], np.float32); a = np.clip((r - d) / (ep * .14), 0, 1) * np.clip((d - r + ep) / (ep * .14), 0, 1) * k; col = np.stack([np.interp(t, T_, C[:, i]) for i in range(3)], -1); return im * (1 - a[..., None]) + col * a[..., None]
def collines(im, y0, amp, sd, c, ombre, lisse=60): h = y0 * H - nd.gaussian_filter1d(bruit1(W + 400, 4, sd), lisse)[200:-200] * amp * 2.2; a = np.clip(yy - h[None, :], 0, 1)[..., None]; f = np.clip((yy - h[None, :]) / (amp * 2.4), 0, 1)[..., None]; return im * (1 - a) + a * (rgb(c) * (1 - f) + rgb(ombre) * f)
def pics(im, l, clair, ombre, neige, neige_o, brume, sd=3): # montagnes à facettes : (x, pied, demi-largeur, hauteur)
    s, c = toile(W, H); r = np.random.default_rng(sd)
    for x, y, w, h in l:
        X, Y, A, B = x * W, y * H, w * W, h * H; J = lambda a: (r.random() - .5) * a
        def flanc(sg): return [(X, Y - B)] + [(X + sg * A * t + J(A * .10), Y - B * (1 - t) ** .92 + J(B * .05)) for t in (.2, .4, .6, .8)] + [(X + sg * A, Y)]
        g, d = flanc(-1), flanc(1); a = [(X + J(A * .22) + A * .10 * t, Y - B * (1 - t)) for t in (.25, .5, .75)] + [(X + A * .16, Y)]; tr = lambda P: ([c.move_to(*P[0])] + [c.line_to(*q) for q in P[1:]], c.close_path())
        for P, h0 in ((g + a[::-1], clair), (d + a[::-1], ombre)): tr(P); q = cairo.LinearGradient(0, Y - B, 0, Y); q.add_color_stop_rgb(0, *map(float, rgb(h0))); q.add_color_stop_rgb(1, *map(float, rgb(brume))); c.set_source(q); c.fill()
        for P, h0, sg in ((g, neige, -1), (d, neige_o, 1)): m = (P[2][0], P[2][1]); z = [m] + [(m[0] + (a[1][0] - m[0]) * t, m[1] + (a[1][1] - m[1]) * t + (B * .13 if i % 2 == 0 else -B * .05)) for i, t in enumerate((.2, .4, .6, .8))] + [a[1]]; tr(P[:3] + z[1:] + [a[0]]); coul(c, h0); c.fill()
    b = lire(s); return im * (1 - b[..., 3:]) + b[..., :3] * b[..., 3:]
def feux(im, l, sd=2): # feux d'artifice : traits lumineux qui retombent un peu, avec leur lueur
    r = np.random.default_rng(sd); b = np.zeros((H, W, 3), np.float32)
    for cx, cy, R_, c0, c1, n in l:
        for i in range(n):
            u = r.random() * 2 - 1; a = r.random() * 6.2832; q = math.sqrt(1 - u * u); L = R_ * (.90 + .2 * r.random()); t = np.linspace(.16, 1, 240); x = cx * W + math.cos(a) * q * L * t; y = cy * H + math.sin(a) * q * L * t + .16 * R_ * t * t
            k = (.10 + .9 * t ** 2.2) * (.55 + .45 * q) * min(1, (R_ / 200) ** 1.3); col = rgb(c0) * (1 - t[:, None]) + rgb(c1) * t[:, None]; col[-7:] = 1; k[-7:] *= 3.2; X, Y = x.astype(int), y.astype(int); o = (X >= 0) & (X < W) & (Y >= 0) & (Y < H); np.add.at(b, (Y[o], X[o]), col[o] * k[o, None])
    return im + flou(b, .9) * 1.5 + flou(b, 4) * 2.2 + flou(b, 24) * 3.0
def bokeh(im, n, cs, y0, y1, r0, r1, a, sd=5):
    r = np.random.default_rng(sd)
    for i in range(n): R_ = r0 + (r1 - r0) * r.random() ** 1.6; d = np.hypot(xx - r.random() * W, yy - (y0 + (y1 - y0) * r.random()) * H); m = np.clip((R_ - d) / 2.5, 0, 1) * (.62 + .38 * np.clip(d / R_, 0, 1) ** 4) * a * (.4 + .6 * r.random()); im = im + m[..., None] * rgb(cs[i % len(cs)])
    return im
def rayons(im, cx, cy, n, c, k, l): a = np.arctan2(yy - cy * H, xx - cx * W); m = np.clip(np.sin(a * n) * 3 + .5, 0, 1) * np.exp(-np.hypot(xx - cx * W, yy - cy * H) / l) * k; return im + m[..., None] * rgb(c)
def vols(im, f, l): # petites silhouettes dans le ciel : (x, y, taille, angle)
    s, c = toile(W, H); [(c.save(), c.translate(x * W, y * H), c.rotate(a), c.scale(t, t), f(c), c.restore()) for x, y, t, a in l]; b = lire(s); return im * (1 - b[..., 3:]) + b[..., :3] * b[..., 3:]

# ---------- bords des cartes ----------
CARTE, BARRE = (720, 96, 26, 26, 62, 30, 4, .34, 480), (1170, 120, 34, 30, 90, 0, 8)
def semer(im, m, per, dessins, n, r0, r1, sd=3, marge=5, ecart=15, haut=None): # petits éléments posés dans la matière, au même endroit à chaque répétition
    h, w = m.shape; s, c = toile(w, h); d = nd.distance_transform_edt(m); r = np.random.default_rng(sd); P = []
    for _ in range(n * 40):
        if len(P) >= n: break
        x, y = r.random() * per, r.random() * h; X = [x + k * per for k in range(-1, w // per + 1) if 4 <= x + k * per < w - 4]
        if not X or min(d[int(y), int(q)] for q in X) < marge and haut is None: continue
        if haut is not None and not haut[0] < y < haut[1]: continue
        if all(math.hypot(min(abs(x - a), per - abs(x - a)), y - b) > ecart for a, b in P): P.append((x, y)); q, rot, f = r0 + (r1 - r0) * r.random(), r.random() * 6.28, dessins[len(P) % len(dessins)]; [(c.save(), c.translate(z, y), c.rotate(rot), c.scale(q, q), f(c), c.restore()) for z in X]
    b = lire(s); o = nd.gaussian_filter(np.roll(b[..., 3], 2, 0), 1.6) * .45; om = np.concatenate([np.zeros((h, w, 3), np.float32) + .05, (o * (im[..., 3] > .5))[..., None]], -1); return sur(sur(im, om), b)
def f_verm(h): # vermicelle de sucre
    def f(c): c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_width(.62); c.move_to(-.9, 0); c.line_to(.9, 0); coul(c, h); c.stroke(); c.set_line_width(.18); c.move_to(-.8, -.12); c.line_to(.6, -.12); coul(c, '#ffffff', .6); c.stroke()
    return f
def les2(fait): png(fait(CARTE, 480, 1), 'carte'); png(fait(BARRE, 1170, 1.3), 'barre')
def nappage(haut, bas, ombre, brille=.6, grain=0, semis=None, n=22, r=(4.2, 5.2), coule=1):
    def f(P, per, k): P = (*P[:3], P[3] * coule, *P[4:]); m = bord(*P); im = gonfle(m, 13, haut, bas, ombre, brille, grain); return semer(im, m, per, semis, round(n * per / 480), r[0] * k, r[1] * k) if semis else im
    les2(f)
def paillettes(c0, c1, c2, ombre): # or en paillettes
    def f(P, per, k):
        m = bord(*P); im = gonfle(m, 13, c1, c2, ombre, .5); h, w = m.shape; r = np.random.default_rng(6); g = np.tile(np.kron(r.random((h // 2 + 1, per // 2)), np.ones((2, 2))), (1, w // per + 2))[:h, :w].astype(np.float32); g = nd.gaussian_filter(g, .45); im[..., :3] *= (.62 + .85 * g)[..., None]; e = np.clip((g - .84) / .1, 0, 1)[..., None] * (m[..., None]); im[..., :3] = im[..., :3] * (1 - e) + rgb(c0) * e; return semer(im, m, per, [f_plein(t_eclat, '#ffffff', '#fff6cf')], round(7 * per / 480), 6 * k, 10 * k, 9, 4, 34)
    les2(f)
def glacons():
    def f(P, per, k):
        w, h = P[0], P[1]; s, c = toile(w, h); r = np.random.default_rng(5); n = round(per / 21 / k); y0 = h * P[7 if len(P) > 7 else 0] if len(P) > 7 else h * .34
        for i in range(n):
            x, l, b = (i + .2 + .6 * r.random()) * per / n, (12 + 42 * r.random() ** 1.6) * k, (4.5 + 3.5 * r.random()) * k
            for q in range(-1, w // per + 1):
                X = x + q * per
                if 16 < X < w - 16 or per == w: c.move_to(X - b, y0); c.curve_to(X - b * .8, y0 + l * .5, X - b * .25, y0 + l * .9, X, y0 + l); c.curve_to(X + b * .25, y0 + l * .9, X + b * .8, y0 + l * .5, X + b, y0); c.close_path(); g = cairo.LinearGradient(X - b, 0, X + b, 0); [g.add_color_stop_rgba(p, *map(float, rgb(h_)), a) for p, h_, a in ((0, '#6fb9ee', .92), (.35, '#ffffff', .98), (.6, '#bfe4ff', .92), (1, '#4f9fe0', .92))]; c.set_source(g); c.fill()
        b = lire(s); o = np.concatenate([np.zeros((h, w, 3), np.float32) + rgb('#081a44'), (nd.gaussian_filter(np.roll(b[..., 3], 5, 0), 4) * .4)[..., None]], -1); return sur(sur(o, b), gonfle(bord(w, h, P[2], P[3] * .45, P[4], P[5], P[6], P[7] if len(P) > 7 else .34, P[8] if len(P) > 8 else 0), 13, '#ffffff', '#a9cdf2', '#0b1f4a', .4, .7))
    les2(f)
def gazon(fleurs, c=('#8be04e', '#2f8f3a', '#0c3a22'), brins=('#5fc443', '#3fa53a', '#9be85f')):
    def f(P, per, k):
        w, h = P[0], P[1]; s, c_ = toile(w, h); r = np.random.default_rng(7); y0 = h * .34; n = round(per / 5.2 / k)
        for i in range(n):
            x, l, p, b, q_ = r.random() * per, (13 + 13 * r.random()) * k, (r.random() - .5) * 13 * k, 2.1 * k, brins[r.integers(0, 3)]
            for q in range(-1, w // per + 1):
                X = x + q * per
                if 14 < X < w - 14 or per == w: c_.move_to(X - b, y0 + 4); c_.quad_curve_to(X - b + p * .2, y0 - l * .6, X + p, y0 - l) if hasattr(c_, 'quad_curve_to') else c_.curve_to(X - b, y0 - l * .4, X - b + p * .4, y0 - l * .8, X + p, y0 - l); c_.curve_to(X + b + p * .3, y0 - l * .6, X + b, y0 - l * .3, X + b, y0 + 4); c_.close_path(); degr(c_, q_, c[1], y0 - l, y0 + 4); c_.fill()
        m = bord(*P); im = sur(lire(s), gonfle(m, 11, *c, .12)); return semer(im, m, per, fleurs, round(9 * per / 480), 9.5 * k, 12.5 * k, 12, 0, 36, (y0 - 8 * k, y0 + 12 * k))
    les2(f)
def feuilles(cs):
    def f(P, per, k):
        w, h = P[0], P[1]; s, c = toile(w, h); r = np.random.default_rng(8); n = round(per / 6.2 / k); y0 = h * .40; T_ = (t_erable, t_ovale, t_erable)
        for i in range(n):
            x, y, q_, a, (h0, h1, nv), t = r.random() * per, y0 + (r.random() - .5) * 26 * k, (15 + 7 * r.random()) * k, r.random() * 6.28, cs[r.integers(0, len(cs))], T_[i % 3]
            for q in range(-1, w // per + 1):
                X = x + q * per
                if 20 < X < w - 20 or per == w: [(c.save(), c.translate(X + o, y + o * 1.6), c.rotate(a), c.scale(q_ * (.62 if t is t_ovale else 1), q_), t(c), coul(c, '#2a0a06', .30) if o else degr(c, h0, h1, -1, 1), c.fill(), None if o else (coul(c, nv, .6), c.set_line_width(.06), c.move_to(0, -.75), c.line_to(0, .5), c.stroke()), c.restore()) for o in (2.2, 0)]
        return lire(s)
    les2(f)
VERM = [f_verm(h) for h in ('#ff3d94', '#22c7e8', '#ffd43b', '#4ade80', '#a78bfa', '#ff7a45')]
def fin(lueur=0): bordure('guirlande', 'haut', 780, 84, lueur); bordure('couronne', 'roue', 760, 78, lueur)

def noel():
    im = np.broadcast_to(degrade([(0, '#070d2b'), (.22, '#0f1f55'), (.42, '#234a94'), (.56, '#5f8fd0'), (.66, '#b9d4f2'), (1, '#b9d4f2')], H)[:, None], (H, W, 3)).copy()
    im = etoiles(im, 620, .46); im = aurore(im, [('#27e0a0', .27, 74, 150, 3, .34, 5), ('#38bdf8', .33, 60, 120, 3, .24, 9), ('#a855f7', .20, 66, 130, 3, .20, 13)]); im = lune(im, .79, .115, 44)
    im = monts(im, .612, 120, 21, '#9db9ea', '#3d5ca6', '#7da4dd', .85, 16); im = monts(im, .650, 86, 34, '#c3d7f6', '#5476bd', '#9fc0ec', .85, 12); im = scene(im); garde(im, 'fond', 82)
    N = ('#ffffff', '#a9c8ec', '#0b1f4a'); g = lambda *a, **k: gonfle(bord(*a), 13, *N, .35, .5)
    png(g(720, 96, 26, 26, 62, 30, 4, .34, 480), 'carte'); png(g(1170, 120, 34, 30, 90, 0, 8), 'barre')
    bordure('guirlande', 'haut', 780); bordure('couronne', 'roue', 760, 78)
    flocons(90, 1.3, 2.6, .55, .95, 'n1'); flocons(34, 2.6, 5.0, .5, .9, 'n2'); flocons(9, 7, 13, .16, .34, 'n3')
def hiver(): # aube glacée
    im = ciel([(0, '#0e1c4e'), (.24, '#24439a'), (.44, '#5f86d2'), (.56, '#d9b4dc'), (.63, '#ffd9cf'), (1, '#ffd9cf')]); im = etoiles(im, 260, .26); im = soleil(im, .26, .600, 34, '#fff3dc', '#ffb7a0', .75, 5)
    for a in ((1, .82, .235, .62, .9), (0, .12, .345, .55, .95), (2, .70, .430, .42, .9)): im = nuage(im, *a[:4], '#f6e7ff', '#7d92d6', a[4])
    im = pics(im, ((.10, .66, .34, .150), (.62, .66, .30, .128), (.97, .66, .32, .165)), '#a9b6ea', '#6f7fca', '#ffe9ea', '#b9c3f0', '#e3c4de'); im = pics(im, ((.36, .67, .26, .105), (.80, .67, .24, .098)), '#8ea2e6', '#5b70c2', '#ffffff', '#a9bbf0', '#cfc0e6', 8); im = scene(im, .5, .80, '#14265e', 1); garde(im, 'fond', 82)
    glacons(); fin(); flocons(70, 1.4, 3.0, .6, .95, 'n1'); tuile('n2', [f_cristal(.9)], 9, 9, 15, .7, 1, 1, sd=3); tuile('n3', [f_cristal(.8)], 3, 24, 32, .30, .5, 1, sd=4)
def valentin(): # soir rose
    im = ciel([(0, '#2c0a3c'), (.22, '#6b1a63'), (.42, '#c23d7e'), (.56, '#ff8f9b'), (.64, '#ffd0b0'), (1, '#ffd0b0')]); im = etoiles(im, 300, .30); im = soleil(im, .5, .540, 92, '#ffe3cf', '#ff9f9a', .55, 2.6)
    for a in ((0, .14, .225, .60, .9), (1, .84, .330, .70, .95), (2, .20, .440, .46, .9), (0, .80, .475, .40, .8)): im = nuage(im, *a[:4], '#ffd3e2', '#a8387f', a[4])
    im = collines(im, .640, 60, 5, '#e2608f', '#a32a6c'); im = scene(im, .45, .80, '#3a0d33', 1); garde(im, 'fond', 82)
    nappage('#ffb3cf', '#e0417f', '#3a0528', .85, 0, [f_plein(t_coeur, '#ffffff', '#ffe3ec'), f_plein(t_coeur, '#ff2f5d', '#c40f3d'), f_verm('#ffffff'), f_plein(t_coeur, '#ffd34d', '#f7a81b')], 17, (5.6, 7.4)); fin()
    P = [f_plein(t_petale, '#ffd0de', '#ff6f9f'), f_plein(t_petale, '#ff8fb3', '#e02a63')]; tuile('n1', P, 14, 7, 10, .7, .95, sd=2); tuile('n2', [f_plein(t_coeur, '#ff86ab', '#ff2f6d'), P[0], f_plein(t_coeur, '#ffe0ea', '#ff9dbd')], 7, 13, 19, .75, .95, .7, sd=3); tuile('n3', [f_plein(t_coeur, '#ff9dbd', '#ff3b74')], 3, 24, 34, .30, .5, .85, sd=6)
def printemps(): # matin clair, arc-en-ciel
    im = ciel([(0, '#0b3a73'), (.22, '#1668ad'), (.42, '#2f9bd8'), (.56, '#8ad8ea'), (.64, '#fff0bd'), (1, '#fff0bd')]); im = arc(im, .5, .66, 520, 96, .50); im = soleil(im, .84, .105, 50, '#ffe873', '#ffd95a', .75, 2.6)
    for a in ((0, .16, .215, .66, 1), (1, .78, .325, .74, 1), (2, .10, .430, .44, 1), (0, .92, .500, .46, .95)): im = nuage(im, *a[:4], '#ffffff', '#7fb6e6', a[4])
    im = collines(im, .628, 70, 5, '#8fd66a', '#3f9e57'); im = collines(im, .655, 50, 9, '#6cc257', '#2f8a4a'); im = scene(im, .4, .80, '#0d3b3a', 1); garde(im, 'fond', 80)
    gazon([f_fleur2('#ffffff', '#dfe9ff', '#ffc531'), f_fleur2('#ff9cc4', '#ff5f9d', '#ffe27a'), f_fleur2('#ffe066', '#ffb020', '#f0711c'), f_fleur2('#c3a8ff', '#8d63f2', '#ffe27a')]); fin()
    P = [f_plein(t_petale, '#fff0f6', '#ff9cc4'), f_plein(t_petale, '#ffffff', '#ffc9dd')]; tuile('n1', P, 14, 7, 10, .75, 1, sd=2); tuile('n2', P, 7, 12, 17, .75, .95, sd=5); tuile('n3', P, 3, 22, 30, .32, .5, sd=6)
def paques(): # ciel lilas et nuages pastel
    im = ciel([(0, '#2f2170'), (.22, '#5a43b0'), (.42, '#9a7be0'), (.55, '#f3b3dc'), (.64, '#ffe6bd'), (1, '#ffe6bd')]); im = soleil(im, .20, .115, 48, '#ffe58a', '#ffc27a', .7, 2.8)
    for a in ((1, .74, .190, .74, 1), (0, .14, .300, .62, 1), (2, .84, .400, .48, 1), (1, .18, .480, .56, .95)): im = nuage(im, *a[:4], '#ffffff', '#a98be6', a[4])
    im = collines(im, .628, 70, 5, '#b7dd7a', '#6fae62'); im = collines(im, .655, 50, 9, '#94cb68', '#559a55'); im = scene(im, .4, .80, '#2b1f5c', 1); garde(im, 'fond', 80)
    nappage('#a5663a', '#4d2413', '#180a10', .75, 0, [f_verm(h) for h in ('#ff9cc4', '#8fe3f2', '#ffe27a', '#b9f0a0', '#c9b3ff', '#ffffff')], 26, (4.4, 5.6)); fin()
    C_ = [f_confetti(h) for h in ('#ff9cc4', '#8fe3f2', '#ffe27a', '#c9b3ff', '#b9f0a0')]; P = [f_plein(t_petale, '#ffffff', '#ffc2dc'), f_plein(t_petale, '#f3e8ff', '#c9a8ff')]; tuile('n1', P, 14, 7, 10, .75, 1, sd=2); tuile('n2', [P[0], C_[0], P[1], C_[1], C_[2]], 9, 8, 13, .75, .95, sd=5); tuile('n3', P, 3, 22, 30, .3, .5, sd=6)
def ete(): # coucher de soleil sur la mer
    im = ciel([(0, '#141a5a'), (.20, '#4a2a8c'), (.38, '#c2427f'), (.50, '#ff7a5c'), (.605, '#ffd27a'), (1, '#ffd27a')]); im = etoiles(im, 160, .18); im = soleil(im, .46, .566, 104, '#fff0b8', '#ffb35c', .6, 2.6)
    for a in ((1, .20, .245, .74, .95), (0, .84, .345, .60, .95), (2, .10, .455, .40, .85), (1, .82, .505, .52, .8)): im = nuage(im, *a[:4], '#ffc2a3', '#9c3f94', a[4])
    im = vols(im, lambda c: (coul(c, '#3a1450', .9), c.set_line_width(.16), c.set_line_cap(cairo.LINE_CAP_ROUND), c.move_to(-1, -.15), c.curve_to(-.7, -.55, -.25, -.45, 0, 0), c.curve_to(.25, -.45, .7, -.55, 1, -.15), c.stroke()), ((.62, .400, 17, -.1), (.71, .418, 12, .08), (.55, .425, 11, 0), (.30, .372, 13, .1)))
    im = scene(im, 0, .9, '#0b2e4f'); y0 = .600 * H; dy = yy - y0; on = np.clip((im[..., 2] - im[..., 0]) * 6 + .25, 0, 1) * (dy > 0) * np.exp(-np.maximum(dy, 0) / 95) * np.exp(-((xx - .46 * W) / (58 + dy * .28)) ** 2) # reflet du soleil sur la mer
    v = np.clip(nd.gaussian_filter(np.random.default_rng(3).random((H, W)), (1.1, 13), mode='wrap') * 9 - 4.1, 0, 1); im = im + (on * (.30 + .95 * v))[..., None] * rgb('#ffcf7a'); garde(im, 'fond', 80)
    nappage('#ffe9b0', '#dfa556', '#2a1030', .1, 1.0, [f_plein(t_etmer, '#ff9a5a', '#e8542f'), f_bulle('#ffffff', .0), f_plein(t_ovale, '#fff6ee', '#ffb7a8', '#e98c7c'), f_plein(t_ovale, '#fdf0ff', '#c9a3e8', '#9a6fc4')], 9, (7, 9.5)); fin(1)
    tuile('n1', [f_rond('#ffe6a8')], 16, 5, 9, .5, .9, 1, sd=2); tuile('n2', [f_bulle('#bfefff')], 6, 11, 19, .6, .9, 1, sd=5); tuile('n3', [f_bulle('#ffd0e8')], 3, 24, 36, .28, .45, 1, sd=6)
def automne(): # fin d'après-midi doré
    im = ciel([(0, '#2c1233'), (.22, '#7a2b45'), (.42, '#d4583a'), (.56, '#ffa84a'), (.64, '#ffe0a0'), (1, '#ffe0a0')]); im = soleil(im, .70, .520, 70, '#fff1c4', '#ffb84d', .6, 3)
    for a in ((0, .82, .215, .62, .95), (1, .18, .325, .72, .95), (2, .90, .425, .40, .85), (0, .10, .470, .42, .85)): im = nuage(im, *a[:4], '#ffcf9a', '#9a3a4a', a[4])
    im = vols(im, lambda c: (coul(c, '#3a1020', .85), c.set_line_width(.18), c.set_line_cap(cairo.LINE_CAP_ROUND), c.move_to(-1, -.15), c.curve_to(-.6, -.45, -.25, -.3, 0, .05), c.curve_to(.25, -.3, .6, -.45, 1, -.15), c.stroke()), [(.40 + .045 * abs(i), .395 + .011 * i, 9, .1) for i in range(-3, 4)])
    im = collines(im, .620, 80, 5, '#d9763a', '#8f3a2c'); im = collines(im, .650, 54, 9, '#b8562c', '#7a2f22'); im = scene(im, .07, .80, '#3a1a12', 1); garde(im, 'fond', 80)
    F = [('#ffb52e', '#e0701a', '#a8420e'), ('#ff7a2a', '#c23a14', '#7a1f0a'), ('#e0402a', '#9a1c1c', '#5c0d10'), ('#ffd45a', '#f0962a', '#b86a10'), ('#c9702a', '#7e3a16', '#4a1f0a')]; feuilles(F); fin(1)
    P = [f_plein(t_erable, *F[0]), f_plein(t_ovale, *F[1]), f_plein(t_erable, *F[2]), f_plein(t_ovale, *F[3])]; tuile('n1', P, 12, 9, 13, .75, 1, .5, sd=2); tuile('n2', P, 7, 16, 23, .8, 1, .5, sd=5); tuile('n3', [P[0], P[2]], 3, 32, 44, .30, .5, .6, sd=6)
def halloween(): # grosse lune, chauves-souris
    im = ciel([(0, '#0b0520'), (.22, '#210d4a'), (.42, '#4b1c80'), (.56, '#a8408c'), (.66, '#ff8a4a'), (1, '#ff8a4a')]); im = etoiles(im, 420, .42); im = lune(im, .60, .455, 150, '#ffc46b', '#ff8a3c')
    for a in ((1, .18, .300, .80, .5), (0, .92, .400, .60, .5), (1, .62, .545, .96, .86), (2, .12, .515, .46, .7)): im = nuage(im, *a[:4], '#7a4ab8', '#23104a', 1, 0, a[4])
    im = vols(im, f_plein(t_chauve, '#1a0a30', '#0d0418'), ((.52, .425, 40, -.12), (.70, .400, 30, .18), (.40, .470, 24, .1), (.24, .235, 34, -.15), (.82, .260, 26, .2), (.34, .345, 20, 0), (.88, .335, 18, -.1)))
    im = collines(im, .640, 70, 5, '#3d1f6e', '#1f0e40'); im = scene(im, .75, .72, '#170a2b', 1); garde(im, 'fond', 82)
    nappage('#c8ff5a', '#4aa314', '#0a1a06', .95, 0, [f_bulle('#eaffb0', .8), f_plein(lambda c: (c.arc(0, 0, .5, 0, 6.2832), c.close_path()), '#f4ffd0', '#a6e03a', None, .75)], 12, (4, 7), 1.75); fin(1)
    tuile('n1', [f_rond('#ff9a3c'), f_rond('#c77dff')], 16, 5, 9, .5, .9, 1, sd=2); tuile('n2', [f_plein(t_chauve, '#2a1150', '#12062a')], 3, 22, 30, .85, 1, .9, sd=5, rot=.7); tuile('n3', [f_rond('#a64bff')], 4, 26, 40, .10, .2, 1, sd=6)
def nouvelan(): # minuit, feux d'artifice sur la ville
    im = ciel([(0, '#05061c'), (.25, '#0f1144'), (.45, '#2a2070'), (.58, '#6a3a86'), (.68, '#d98a6a'), (1, '#d98a6a')]); im = etoiles(im, 420, .46)
    im = feux(im, ((.27, .175, 210, '#fff2c0', '#ffc531', 130), (.76, .270, 190, '#ffd0ec', '#ff4fa3', 120), (.20, .400, 150, '#d0f4ff', '#38c6ff', 100), (.66, .455, 130, '#e8d5ff', '#a366ff', 90), (.50, .335, 90, '#ffffff', '#8dffb0', 60)))
    im = scene(im, .5, .80, '#0a0a24', 1); im = vols(im, f_plein(t_eclat, '#ffffff', '#fff0b8'), ((.268, .612, 34, .1), (.330, .650, 20, .4), (.525, .560, 26, .2), (.555, .590, 15, 0), (.718, .592, 32, .1), (.775, .628, 18, .3), (.300, .640, 10, 0), (.745, .640, 11, .2))); garde(im, 'fond', 82)
    paillettes('#fffbe0', '#ffd45e', '#a8690c', '#0a0620'); fin()
    C_ = [f_confetti(h) for h in ('#ffd45e', '#ffffff', '#ffb01f', '#ff7eb6', '#7fc8ff')]; tuile('n1', [f_rond('#ffe08a')], 16, 5, 9, .5, .95, 1, sd=2); tuile('n2', C_, 11, 6, 10, .75, 1, .3, sd=5); tuile('n3', [f_plein(t_eclat, '#ffffff', '#ffe9a8')], 4, 16, 26, .3, .6, 1, sd=6)
def fete_(st, bk, ray, feu, bas):
    im = ciel(st); im = rayons(im, .5, .70, 9, ray, .20, 900); im = bokeh(im, 46, bk, .02, .60, 10, 62, .17); im = feux(im, feu) if feu else im; im = scene(im, .5, .80, bas, 1); garde(im, 'fond', 80)
def joueur():
    fete_([(0, '#1d0a4e'), (.25, '#4a1590'), (.45, '#9429b8'), (.60, '#ff5fae'), (.72, '#ff9fc0'), (1, '#ff9fc0')], ('#ff7ec0', '#ffd43b', '#6fe3ff', '#b18bff'), '#ffb3e0', None, '#22104f')
    nappage('#ffffff', '#e3b9d8', '#2a0a3a', .5, 0, VERM, 26); fin(); C_ = [f_confetti(h) for h in ('#ff3d94', '#22d3ee', '#ffd43b', '#4ade80', '#a78bfa')]; tuile('n1', C_, 16, 5, 8, .8, 1, .3, sd=2); tuile('n2', C_, 9, 9, 13, .8, 1, .3, sd=5); tuile('n3', [f_plein(t_eclat, '#ffffff', '#ffe9a8')], 4, 16, 26, .3, .6, 1, sd=6)
def appli():
    fete_([(0, '#05071f'), (.25, '#10186a'), (.45, '#2b3ac0'), (.60, '#a436d0'), (.72, '#ff5fc4'), (1, '#ff5fc4')], ('#00d9ff', '#ff2eaa', '#8f7bff', '#ffffff'), '#8fd8ff', ((.24, .215, 170, '#d8fbff', '#00c8ff', 110), (.78, .330, 150, '#ffd6f2', '#ff2eaa', 100)), '#0a0b2a')
    nappage('#dffcff', '#2fa9e6', '#050a30', .8, 0, [f_verm(h) for h in ('#ff2eaa', '#ffffff', '#3a3fc4', '#ff8ad8')], 24); fin(); C_ = [f_confetti(h) for h in ('#ff2eaa', '#00e5ff', '#ffffff')]; tuile('n1', C_, 16, 5, 8, .8, 1, .3, sd=2); tuile('n2', C_, 9, 9, 13, .8, 1, .3, sd=5); tuile('n3', [f_plein(t_eclat, '#ffffff', '#8ff2ff')], 4, 16, 26, .3, .6, 1, sd=6)
def deux():
    fete_([(0, '#12072f'), (.25, '#38148a'), (.45, '#7a28c0'), (.60, '#ff4fa8'), (.72, '#ffc46b'), (1, '#ffc46b')], ('#ffd43b', '#ff2eaa', '#00d9ff', '#ffffff'), '#ffe08a', ((.24, .200, 180, '#fff2c0', '#ffc531', 120), (.78, .320, 160, '#ffd6f2', '#ff2eaa', 105), (.40, .400, 100, '#d8fbff', '#00c8ff', 70)), '#1b0b3f')
    nappage('#ffe58a', '#d8901a', '#2a0a20', .9, 0, [f_verm(h) for h in ('#ff2eaa', '#ffffff', '#00b8dc', '#7c3aed')], 24); fin(); C_ = [f_confetti(h) for h in ('#ffd43b', '#ff2eaa', '#00e5ff', '#ffffff')]; tuile('n1', C_, 16, 5, 8, .8, 1, .3, sd=2); tuile('n2', C_, 9, 9, 13, .8, 1, .3, sd=5); tuile('n3', [f_plein(t_eclat, '#ffffff', '#ffe9a8')], 4, 16, 26, .3, .6, 1, sd=6)
globals()[TH](); print('ok', TH)
