"""Sculpts the two Birdkeepers, the game's characters: the man (assets/chars/keeper.bin) and the woman (keeper_f.bin).
Every part is a smooth solid made of rounded shapes, turned into a mesh here once, so the game only has to load it.
Needs: pip install numpy scikit-image fast-simplification.   Run: python3 tools/birdkeeper.py m   and   python3 tools/birdkeeper.py f
Units: about 58 tall. They face +z, their left is +x, their feet are on y = 0.
After making new ones, put up the ?r= number in js/birdkeeper.js, or phones keep the old ones.
"""
import json, os, sys
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

V = lambda *a: np.array(a, float)
F_ = sys.argv[1:] == ['f']                 # sculpting the woman?
pick = lambda man, woman: woman if F_ else man
# ---------- shapes: each takes points (n, 3) and gives the distance to its surface, negative inside ----------
def ell(c, r):
    c, r = V(*c), V(*r)
    def f(p):
        q = p - c; a = np.linalg.norm(q / r, axis=1); b = np.linalg.norm(q / (r * r), axis=1) + 1e-9
        return a * (a - 1) / b
    return f
def cap(a, b, ra, rb=None):
    a, b = V(*a), V(*b); rb = ra if rb is None else rb; ab = b - a; L = ab @ ab
    def f(p):
        t = np.clip((p - a) @ ab / L, 0, 1)
        return np.linalg.norm(p - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
    return f
def path(pts, rs, k=.4): return smin(k, *[cap(pts[i], pts[i + 1], rs[i], rs[i + 1]) for i in range(len(pts) - 1)])
def box(c, h, r=.4, yaw=0, tilt=0):
    c, h = V(*c), V(*h) - r; cy, sy, ct, st = np.cos(yaw), np.sin(yaw), np.cos(tilt), np.sin(tilt)
    def f(p):
        q = p - c; x, z = cy * q[:, 0] - sy * q[:, 2], sy * q[:, 0] + cy * q[:, 2]; y, z = ct * q[:, 1] + st * z, -st * q[:, 1] + ct * z
        d = np.abs(np.stack([x, y, z], 1)) - h
        return np.linalg.norm(np.maximum(d, 0), axis=1) + np.minimum(d.max(1), 0) - r
    return f
def ring(c, R, r, flat=1., axis=1, wob=0):   # an oval ring lying flat (axis 1) or facing forward (axis 2)
    c = V(*c)
    def f(p):
        q = p - c; i, j = (0, 2) if axis == 1 else (0, 1)
        x, y, h = q[:, i], q[:, j] / flat, q[:, axis]; a = np.arctan2(y, x)
        return np.hypot(np.hypot(x, y) - R, h - wob * np.sin(a * 5 + 1)) - r * (1 + .12 * np.sin(a * 7))
    return f
def smin(k, *fs):
    def f(p):
        d = fs[0](p)
        for g in fs[1:]:
            e = g(p); h = np.clip(.5 + .5 * (e - d) / k, 0, 1); d = e + (d - e) * h - k * h * (1 - h)
        return d
    return f
def cut(a, b, k=.3): return lambda p: -smin(k, lambda q: -a(q), b)(p)       # a without b
def both(a, b, k=.3): return lambda p: -smin(k, lambda q: -a(q), lambda q: -b(q))(p)
def off(a, d): return lambda p: a(p) - d
def half(n, d): n = V(*n); n = n / np.linalg.norm(n); return lambda p: p @ n - d   # solid where p.n < d
def union(*fs): return lambda p: np.min([f(p) for f in fs], axis=0)
def mirror(f): return lambda p: f(p * V(-1, 1, 1))
def sides(f): return union(f, mirror(f))
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# her build: the same clothes, drawn in at the waist and shoulders
def slim(f, cx=0., k=.88):               # thinner round an upright line, on both sides of her
    if not F_: return f
    return lambda p: f(np.stack([(p[:, 0] - cx) / k + cx, p[:, 1], p[:, 2] / k], 1)) * k
def build(f):
    if not F_: return f
    def g(p):
        y = p[:, 1]; kx = np.interp(y, [15, 18, 23, 28, 33], [.97, .93, .79, .86, .84]); kz = np.interp(y, [15, 18, 23, 28, 33], [.97, .95, .86, .95, .92])
        return f(np.stack([p[:, 0] / kx, y, p[:, 2] / kz], 1)) * .82
    return g

# ---------- bones ----------
BONES = [('hips', None, (0, 18.5, 0)), ('chest', 'hips', (0, 23, 0)), ('head', 'chest', (0, 35, 0)),
         ('armL', 'chest', (pick(8, 6.8), 32, 0)), ('foreL', 'armL', (pick(12.8, 11.4), 26.2, .4)), ('armR', 'chest', (-pick(8, 6.8), 32, 0)), ('foreR', 'armR', (-pick(11.8, 10.3), 25.4, .4)),
         ('legL', 'hips', (4, 18, 0)), ('shinL', 'legL', (4.4, 10.6, .4)), ('legR', 'hips', (-4, 18, 0)), ('shinR', 'legR', (-4.4, 10.6, .4))]
B = {b[0]: i for i, b in enumerate(BONES)}
rigid = lambda n: lambda p: [(B[n], np.ones(len(p)))]
def blend(a, b, t): return lambda p: (lambda w: [(B[a], 1 - w), (B[b], w)])(t(p))
def leg(s):
    up, lo = ('legL', 'shinL') if s > 0 else ('legR', 'shinR')
    return blend(up, lo, lambda p: 1 - S(9, 12.4, p[:, 1]))
def trousers(p):
    left = S(-1.2, 1.2, p[:, 0]); hip = S(15.5, 20, p[:, 1]); shin = (1 - S(9, 12.4, p[:, 1]))
    return [(B['hips'], hip), (B['legL'], (1 - hip) * left * (1 - shin)), (B['legR'], (1 - hip) * (1 - left) * (1 - shin)), (B['shinL'], left * shin * (1 - hip)), (B['shinR'], (1 - left) * shin * (1 - hip))]
body = blend('hips', 'chest', lambda p: S(18, 26, p[:, 1]))
def cape(p):
    a = S(7, 13, np.abs(p[:, 0])) * S(33.5, 28, p[:, 1]) * .55
    return [(B['chest'], 1 - a), (B['armL'], a * (p[:, 0] > 0)), (B['armR'], a * (p[:, 0] <= 0))]

parts, solids = [], []
def add(name, slot, f, lo, hi, skin, tris, step=.36, mix=None, opt=None, solid=True):
    """opt: shown only when the player picks it, like 'hair:short'. mix: how far to the slot's second colour, 0 to 1."""
    if opt == 'pack':                        # worn high, with its top level with the shoulders, and just clear of the cape
        up = V(0, 4.6, -.8); f, lo, hi = (lambda g: lambda p: g(p - up))(f), tuple(V(*lo) + up), tuple(V(*hi) + up)
    parts.append(dict(name=name, slot=slot, f=f, lo=lo, hi=hi, skin=skin, tris=tris, step=step, mix=mix, opt=opt))
    if solid: solids.append(f)

# ---------- head ----------
skull = smin(2.6, ell((0, 43.6, -.2), (8.5, 8.6, 8.1)), ell((0, pick(38.7, 39.2), 1.2), pick((6.0, 5.2, 6.3), (5.0, 4.8, 6.0))))
cheeks = sides(pick(ell((4.3, 39.9, 5.1), (2.5, 2.1, 2.1)), ell((3.7, 40.5, 5.3), (2.3, 1.9, 1.9))))
face = smin(1.0, smin(1.6, skull, cheeks), ell((0, 41.0, pick(8.5, 8.2)), pick((1.75, 1.6, 1.9), (1.2, 1.05, 1.5))), sides(ell((pick(8.5, 8.1), 41.9, -.4), pick((1.25, 2.4, 1.9), (1.1, 2.0, 1.6)))), cap((-pick(.9, .3), pick(35.6, 36.2), 6.0), (pick(.9, .3), pick(35.6, 36.2), 6.0), pick(1.7, 1.35)))
face = cut(face, sides(ell((pick(9.5, 9.0), 41.9, .2), (.7, pick(1.4, 1.1), pick(1.0, .8)))), .5)
face = cut(face, sides(ell((3.25, 43.0, 9.1), (2.3, 2.5, 1.5))), 1.2)      # soft eye sockets
head = smin(1.2, face, cap((0, 30, -.4), (0, 37, -.2), pick(3.9, 3.1)))
add('head', 'skin', head, (-11, 31, -10), (11, 53, 12), rigid('head'), 2200, .32,
    mix=lambda p: np.clip(np.exp(-((np.abs(p[:, 0]) - 5) ** 2 + (p[:, 1] - 39.9) ** 2) / 4.5) * (p[:, 2] > 3) * .75 + np.exp(-(p[:, 0] ** 2 + (p[:, 1] - 41) ** 2) / 3) * (p[:, 2] > 8) * .6 + (np.abs(p[:, 0]) > 8.7) * .45, 0, 1))
def front(x, y, f=face):                 # where the face is, at this height and distance across
    z = np.linspace(12, 0, 1201); d = f(np.stack([np.full_like(z, x), np.full_like(z, y), z], 1)); return z[np.argmax(d < 0)]
smile = [(x, pick(37.2, 37.7) + .15 * abs(x) ** 1.7 + pick(.1, .05) * x, 0) for x in np.linspace(-pick(2.9, 2.4), pick(3.2, 2.6), 11)]
smile = [(x, y, front(x, y) + .02) for x, y, _ in smile]
add('smile', 'mouth', path(smile, [.16, .24, .3, .36, .4, .42, .4, .36, .3, .24, .16]), (-4, 36, 3), (4, 41, 11), rigid('head'), 220, .14, solid=False)
brow = path([(1.7, 47.0, front(1.7, 47.0) + .1), (3.6, 47.95, front(3.6, 47.95) + .15), (5.7, 46.7, front(5.7, 46.7) + .05)], pick([.6, .78, .28], [.34, .46, .16]), .9)
add('brows', 'hair', sides(brow), (-7, 44, 3), (7, 49, 11), rigid('head'), 420, .22, solid=False)

# ---------- hair ----------
def lock(*pts, r=(1.2, 1.5, .2)): return path(pts, r, .5)
shell = lambda d: off(skull, d)
def cutout(d, ear=2.9): return cut(cut(shell(d), smin(1.2, box((0, 39.6, 9), (6.6, 9.0, 9.0), 2.4), box((0, 32.2, 3), (14, 5.8, 14), 1.0)), .6), sides(ell((9.4, 41.6, -.2), (3.4, ear, ear))), .5)
sidehair = smin(.8, cutout(.62), sides(cap((7.75, 44.5, 2.3), (7.55, 41.4, 2.9), .75, .35)))
hairline = sidehair
def tuft_(x, z, up, back, over, r):       # one windswept tuft: up off his head, then over and back to a point
    y = 50.8 - .035 * x * x - .02 * z * z
    return lock((x, y, z), (x * 1.1 + over * .25, y + up * .72, z - back * .2), (x * 1.12 + over * .7, y + up, z - back * .62), (x * 1.1 + over * 1.15, y + up * .93, z - back * 1.05), r=(r, r * 1.02, r * .62, .12))
quiff = [tuft_(*q) for q in ((-5.2, 4.2, 3.2, 3.6, 1.0, 1.7), (-2.3, 5.4, 5.6, 4.6, 2.6, 2.0), (1.0, 5.6, 6.8, 4.8, 4.0, 2.1), (4.2, 4.4, 5.0, 4.4, 4.2, 1.8))]
top = [tuft_(*q) for q in ((-5.8, .4, 2.4, 5.4, -.4, 1.9), (-2.6, .8, 4.0, 6.0, .8, 2.2), (1.4, .6, 4.8, 6.2, 2.2, 2.2), (5.0, .2, 3.4, 5.6, 2.6, 2.0), (-4.2, -4.0, 1.6, 5.2, -.8, 1.9), (0, -4.2, 2.4, 5.6, .4, 2.0), (4.0, -4.0, 1.8, 5.2, 1.6, 1.9))]
crown = ell((0, 49.6, -1.4), (7.2, 3.4, 7.0))
nape = [lock((x, 42.6, -7.9), (x * 1.03, 39.8, -8.5), (x * .95 + .3, 36.9, -8.0), r=(1.1, 1.35, .15)) for x in (-4.4, -2.2, 0, 2.2, 4.4)]
side = []
H0, H1 = (-13, 26, -15), (14, 61, 12)
hmix = lambda p: np.clip(S(38, 58, p[:, 1]) * .4 + .1 * np.sin(p[:, 0] * 2.1 + p[:, 2]), 0, 1)
if not F_:
    mane = smin(.3, crown, *top, *quiff)
    short = smin(.45, hairline, mane, *nape)
    add('hair short', 'hair', short, H0, H1, rigid('head'), 2600, .3, hmix, 'hair:short')
    add('hair buzzed', 'hair', cutout(.36), H0, H1, rigid('head'), 1100, .32, None, 'hair:buzzed')
    longs = [lock((x, 44, -6.6), (x * 1.18, 38, -8.6), (x * 1.22, 32.6, -8.4), (x * 1.08 + .5, 29.4, -9.6), r=(1.9, 2.1, 1.9, .3)) for x in (-6, -3.6, -1.2, 1.2, 3.6, 6)]
    longside = [mirror(l) if s < 0 else l for s in (1, -1) for l in [lock((7.8, 45.6, 1.4), (9.6, 41, .4), (9.5, 36, -.6), (8.4, 33.2, .4), r=(1.4, 1.6, 1.5, .3)), lock((7.8, 45, -3), (9.4, 39, -4), (9.2, 33.6, -4.6), (8.4, 30.8, -4.6), r=(1.8, 2.0, 1.8, .3))]]
    add('hair long', 'hair', smin(.45, cutout(.62, 1.6), mane, *longs, *longside), H0, H1, rigid('head'), 2700, .38, hmix, 'hair:long')
    bun = smin(.6, ell((0, 51.6, -7.4), (3.6, 3.3, 3.3)), lock((-2, 53.4, -8), (.5, 55.2, -7.6), (2.6, 54.6, -5.8), r=(1, 1.2, .3)), lock((2.4, 50, -9.6), (.4, 49, -11), (-2.2, 50.4, -10.6), r=(1, 1.1, .3)))
    sweep = [lock((x, 49.6, 5.4 - abs(x) * .28), (x * .9, 52.9 - abs(x) * .18, .6), (x * .35, 52.4, -5.4), r=(1.35, 1.5, 1.0)) for x in (-5.4, -3.3, -1.1, 1.1, 3.3, 5.4)]
    add('hair bun', 'hair', smin(.6, hairline, bun, *sweep, *nape[1:4], crown), H0, H1, rigid('head'), 2500, .36, hmix, 'hair:buns')
else:
    part = (1.6, 52.6, 2.6)                      # her hair falls from a parting on her left
    swL = [lock(part, (5.0, 51.6, 4.3), (7.6, 47.8, 4.6), (8.7, 43.6, 3.6), r=(1.2, 1.7, 1.5, .8)), lock((1.8, 52.8, -.4), (6.4, 51.0, 1.6), (9.0, 46.5, .8), (9.3, 42.4, .4), r=(1.4, 1.9, 1.8, 1.2))]
    swR = [lock(part, (-1.8, 52.2, 4.9), (-6.3, 49.0, 5.0), (-8.2, 45.2, 4.6), (-8.7, 42.4, 3.4), r=(1.2, 1.7, 1.7, 1.5, .8)), lock((1.2, 53.0, 0), (-4.0, 52.2, 2.8), (-8.0, 48.4, 2.6), (-9.3, 43.6, 1.0), r=(1.4, 2.0, 2.0, 1.4))]
    dome = cut(ell((0, 45.6, -1.6), (9.5, 8.6, 9.0)), smin(1.2, box((0, 39.6, 9), (7.2, 9.4, 9.4), 2.4), box((0, 34.6, 3), (14, 5.8, 14), 1.0)), .8)
    strands = [lock((x * .35, 53.8, -3.0), (x * .85, 51.0, -7.0), (x * 1.08, 46.2, -9.9 + x * x * .05), (x * 1.0, 41.4, -8.9 + x * x * .05), r=(1.2, 1.5, 1.5, .8)) for x in (-6.6, -4, -1.3, 1.3, 4, 6.6)]
    fall = smin(.5, dome, *swL, *swR, *strands)
    fmix = lambda p: np.clip(.18 + S(44, 54, p[:, 1]) * .3 + .2 * np.sin(p[:, 0] * 2.0 + p[:, 1] * .5), 0, 1)
    bob = [lock((sx * 8.8, 44, z), (sx * 9.9, 40.2, z + .3), (sx * 9.0, 36.6, z + 1.2), r=(1.6, 1.9, .5)) for sx in (1, -1) for z in (-4.6, -1.4, 1.6)] + [lock((x, 43, -8.4 + x * x * .05), (x * 1.08, 39.4, -9.6 + x * x * .05), (x, 36.2, -7.8 + x * x * .05), r=(1.7, 2.0, .5)) for x in (-6.4, -3.8, -1.3, 1.3, 3.8, 6.4)]
    add('hair short', 'hair', smin(.5, fall, *bob), H0, H1, rigid('head'), 3200, .3, fmix, 'hair:short')
    add('hair buzzed', 'hair', cutout(.36), H0, H1, rigid('head'), 1100, .32, None, 'hair:buzzed')
    # long: gathered into one thick braid that comes forward over her right shoulder
    way = lambda t: V(-7.4 - 3.0 * np.sin(t * 2.2), 39.6 - 16.5 * t, -4.6 + 13.4 * S(0, .62, t))
    knots = [f for i in range(8) for f in [(lambda c, rr, d: ell(tuple(c + V(d * .75, 0, .1)), (rr * 1.0, rr * 1.12, rr)))(way(i / 7 * .9), 2.35 - .1 * i, 1 if i % 2 else -1)]]
    tail = lock(tuple(way(.96)), tuple(way(1.05)), tuple(way(1.18)), r=(1.0, 1.55, .2))
    gather = [lock((8.2, 43, -2), (5.6, 39.6, -7.6), (-2, 38.6, -8.9), (-7.2, 39.6, -5.2), r=(1.3, 1.8, 2.0, 1.9)), lock((-9.0, 44, .6), (-9.3, 41, -1.6), (-7.8, 39.4, -4.4), r=(1.4, 1.7, 1.8))]
    withchest = blend('chest', 'head', lambda p: S(31, 38, p[:, 1]))
    add('hair long', 'hair', union(smin(.5, fall, *gather), smin(.18, *knots), tail), (-15, 16, -15), (13, 58, 13), withchest, 3600, .3, fmix, 'hair:long')
    tie = way(.93); add('braid tie', 'team', ell(tuple(tie), (1.5, .8, 1.5)), (-15, 18, 2), (-4, 30, 13), withchest, 160, .28, None, 'hair:long')
    puffs = sides(smin(.12, ell((6.6, 54.0, -2.6), (3.7, 2.5, 3.7)), ell((7.5, 56.0, -2.7), (2.7, 2.1, 2.7))))    # each bun is a coil with a smaller coil on top
    add('bun ties', 'team', sides(lambda p: (lambda q, n: np.hypot(np.linalg.norm(q - (q @ n)[:, None] * n, axis=1) - 2.9, q @ n) - .6)(p - V(5.9, 52.4, -2.5), V(.42, .9, -.05))), (-12, 47, -8), (12, 57, 3), rigid('head'), 420, .28, None, 'hair:buns')
    add('hair buns', 'hair', union(smin(.45, fall, *nape), puffs), H0, H1, rigid('head'), 3200, .3, fmix, 'hair:buns')
jaw = cut(off(smin(1.6, skull, cheeks), .95), smin(1.0, box((0, 47.4, 4), (14, 7.4, 14), 1.2), box((0, 38, -9.2), (14, 12, 8.4), 1.2), ell((0, 38.0, 9), (2.9, 1.35, 4))), .7)
tuft = [lock((x, 36.8, 6.6 - abs(x) * .35), (x * .95, 34.4 + abs(x) * .12, 7.2 - abs(x) * .4), (x * .72, 32.6 + abs(x) * .28, 6.7 - abs(x) * .38), r=(1.5, 1.4, .25)) for x in (-4.8, -2.4, 0, 2.4, 4.8)]
tache = sides(lock((.25, 39.6, 8.5), (2.5, 39.35, 8.1), (4.6, 38.3, 7.0), r=(.95, 1.0, .25)))
if not F_: add('beard', 'hair', union(smin(.7, jaw, *tuft), tache), (-10, 30, -3), (10, 44, 12), rigid('head'), 1500, .32, lambda p: S(38, 33, p[:, 1]) * .6, 'beard')

# ---------- goggles, pushed up into his hair ----------
def tip(f, a=.62, o=(0, pick(49.7, 50.3), pick(7.5, 8.2))):     # lean something back to sit on his forehead
    o = V(*o); c, s = np.cos(a), np.sin(a)
    def g(p):
        q = p - o; return f(np.stack([q[:, 0], c * q[:, 1] - s * -q[:, 2] * 1, s * -q[:, 1] * 1 + c * q[:, 2]], 1))
    return g
lens = lambda R, r: sides(ring((3.35, 0, 0), R, r, 1, 2))
G0, G1 = (-10, 44, -10), (10, 56, 13)
add('goggle rims', 'brass', tip(union(lens(2.45, .62), cap((-1, .1, .1), (1, .1, .1), .5))), G0, G1, rigid('head'), 1100, .22, None, 'goggles')
add('goggle cups', 'leather', tip(sides(both(cap((3.35, 0, -2.6), (3.35, 0, -.2), 2.75), box((3.35, 0, -1.5), (4, 4, 1.35), .3)))), G0, G1, rigid('head'), 360, .36, None, 'goggles')
add('goggle glass', 'glass', tip(sides(ell((3.35, 0, -.05), (2.2, 2.2, .55)))), G0, G1, rigid('head'), 300, .3, lambda p: S(48.6, 51.4, p[:, 1] + p[:, 0] * .3 % 1), 'goggles')
strap = both(cut(off(skull, 1.35), off(skull, .3), .1), lambda p: np.abs((p[:, 1] - 47.4) - (p[:, 2]) * .16) - .72, .3)
add('goggle strap', 'leather', cut(strap, box((0, 48, 12), (5, 6, 5.6), .5)), (-12, 43, -12), (12, 53, 9), rigid('head'), 700, .34, None, 'goggles')

# ---------- body ----------
torso = smin(3, ell((0, 28.4, -.1), (8.0, 6.8, 5.7)), ell((0, 22.4, .3), (6.9, 5.6, 5.4)))
SL, EL, HL = (pick(7.8, 6.5), 30.4, -.1), (pick(12.8, 11.4), 26.2, .4), (pick(15.0, 13.8), 28.6, 8.6)       # his left arm is held out for the bird
SR, ER, HR = (-pick(7.8, 6.5), 30.4, -.1), (-pick(11.8, 10.3), 25.4, .4), (-pick(12.6, 11.2), 19.4, 3.0)
ak = pick(1, .85)                            # how thick the arms are
mid = lambda a, b, t: tuple(V(*a) + (V(*b) - V(*a)) * t)
add('shirt', 'linen', smin(1.4, build(torso), cap(SL, EL, 3.2 * ak, 3.0 * ak), cap(SR, ER, 3.2 * ak, 3.0 * ak)), (-17, 15, -8), (17, 38, 8),
    lambda p: (lambda c, l, r: [(B['hips'], (1 - S(18, 26, p[:, 1])) * (1 - l - r)), (B['chest'], S(18, 26, p[:, 1]) * (1 - l - r)), (B['armL'], l), (B['armR'], r)])(None, S(pick(7, 6), pick(10, 8.6), p[:, 0]), S(pick(7, 6), pick(10, 8.6), -p[:, 0])), 900, .42)
def cuffs(E, H, n):                      # sleeves rolled up to just past the elbow
    u = V(*H) - V(*E); u /= np.linalg.norm(u); a = V(*E) + u * .6
    return smin(.35, *[cap(tuple(a + u * d), tuple(a + u * (d + .5)), r * ak) for d, r in ((0, 3.25), (1.25, 3.45), (2.4, 3.3))][:n])
add('cuff L', 'linen', cuffs(EL, HL, 3), (7, 20, -6), (20, 34, 10), rigid('foreL'), 420, .4)
add('cuff R', 'linen', cuffs(ER, HR, 3), (-18, 16, -5), (-7, 31, 9), rigid('foreR'), 420, .4)
add('forearm L', 'skin', cap(mid(EL, HL, .3), mid(EL, HL, .8), 2.3 * ak, 1.9 * ak), (6, 20, -5), (22, 34, 14), rigid('foreL'), 160, .45)
# right hand: relaxed, fingers curled
wr = V(*HR)
def about(f, c, k=.86): return (lambda p: f((p - c) / k + c) * k) if F_ else f   # smaller hands
hand = smin(.7, cap(mid(ER, HR, .3), tuple(wr + V(0, .8, -.4)), 2.35, 1.75), ell(tuple(wr + V(0, -1.3, .5)), (1.75, 2.3, 2.5)))
fing = [path([tuple(wr + V(-.5, -2.6, 2.2 - i * 1.25)), tuple(wr + V(-.3, -4.5 + .25 * abs(i - 1.2), 2.4 - i * 1.15)), tuple(wr + V(1.2, -5.0 + .25 * abs(i - 1.2), 2.2 - i * 1.1))], [.95, .92, .74]) for i in range(4)]
thumb = path([tuple(wr + V(.7, -.6, 2.3)), tuple(wr + V(1.2, -2.2, 3.7)), tuple(wr + V(1.3, -3.7, 3.7))], [1.0, .95, .75])
add('hand R', 'skin', about(smin(.35, hand, thumb, *fing), wr), (-18, 11, -4), (-7, 26, 10), rigid('foreR'), 1000, .28, lambda p: S(17, 14, p[:, 1]) * .35)
# left: a falconer's gauntlet. Thick dark leather, with a stiff cuff that flares out over the sleeve, a strap at the wrist and a tassel
wl = V(*HL); u = (wl - V(*EL)) / np.linalg.norm(wl - V(*EL))
gx = np.cross(V(0, 1, 0), u); gx /= np.linalg.norm(gx); gy = np.cross(u, gx)              # across the arm, and up from it
def along(p): q = p - wl; t = q @ u; return t, np.linalg.norm(q - t[:, None] * u, axis=1), np.arctan2(q @ gy, q @ gx)
CT, CR = (-6.6, -5.0, -3.2, -1.8), (4.95, 4.15, 3.15, 2.6)                                # how wide the cuff is, from its mouth to the wrist
def cuffw(t): return np.interp(t, CT, CR)
def shellcuff(p):
    t, r, _ = along(p); return np.maximum(np.abs(r - cuffw(t)) - .42, np.maximum(CT[0] - t, t + 1.4)) * .85
def hoop(t0, R, h, w):                   # a flat band round the arm: h thick, w wide
    def f(p):
        t, r, _ = along(p); a, b = np.abs(r - R) - h + .2, np.abs(t - t0) - w + .2
        return np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(np.maximum(a, b), 0) - .2
    return f
def on(t, a, r): return tuple(wl + u * t + (gx * np.cos(a) + gy * np.sin(a)) * r)         # a place on the glove: how far along, how far round, how far out
glove = lambda f: about(f, wl, .92)
GB = ((4, 17, -7), (25, 38, 18)); gauntlet = rigid('foreL')
palm = smin(.7, cap(tuple(wl - u * 4.6), tuple(wl - u * .4), 2.7, 2.35), ell(tuple(wl + V(0, .1, 1.0)), (2.75, 2.4, 2.8)))
fg = [path([tuple(wl + V(2.4 - i * 1.65, 1.3 - .12 * (i == 3), 2.5)), tuple(wl + V(2.45 - i * 1.68, .75, 4.5 - .25 * abs(i - 1.2))), tuple(wl + V(2.35 - i * 1.6, -1.4, 4.0 - .25 * abs(i - 1.2)))], [.84, .92, .76]) for i in range(4)]
gt = path([tuple(wl + V(-2.3, .9, .4)), tuple(wl + V(-3.35, .1, 2.6)), tuple(wl + V(-2.3, -1.2, 5.0))], [1.1, 1.1, .85])
add('glove', 'glove', glove(smin(.08, smin(.5, palm, shellcuff), smin(.3, palm, gt), *fg)), *GB, gauntlet, 2200, .22,
    lambda p: np.clip(S(29.6, 31.4, p[:, 1]) * .55 + S(-5.2, -6.4, along(p)[0]) * .3, 0, 1))          # worn pale on top, where the bird stands
add('glove rim', 'team', glove(hoop(CT[0] + .1, CR[0], .62, .62)), *GB, gauntlet, 420, .28)
add('glove strap', 'strap', glove(hoop(-1.7, 2.75, .42, .62)), *GB, gauntlet, 300, .24)
ba = .35                                                                                   # the buckle faces out and a little up
add('glove buckle', 'brass', glove(cut(ell(on(-1.7, ba, 3.2), (1.15, 1.15, 1.15)), ell(on(-1.7, ba, 3.75), (.62, .62, .62)), .15)), *GB, gauntlet, 140, .2)
stitch = [cap(on(-5.35, a - .1, cuffw(-5.35) + .42), on(-5.35, a + .1, cuffw(-5.35) + .42), .17) for a in np.arange(14) / 14 * 2 * np.pi]
stitch += [cap(tuple(wl + V(1.5 - i * 1.5, 2.32 - .16 * abs(i - 1), z)), tuple(wl + V(1.5 - i * 1.5, 2.3 - .16 * abs(i - 1), z + .5)), .16) for i in range(3) for z in (-.1, .9, 1.9)]
add('glove stitches', 'linen', glove(union(*stitch)), *GB, gauntlet, 700, .13, solid=False)
tk = V(*on(CT[0] + .3, -np.pi / 2 + .35, CR[0] + .5))
add('glove tassel', 'team', glove(smin(.25, ell(tuple(tk - V(0, .5, 0)), (.62, .62, .62)), *[cap(tuple(tk - V(0, .8, 0)), tuple(tk + V(x, -3.5, z)), .34, .3) for x, z in ((-.5, 0), (.5, .1), (0, .5), (0, -.5))])), *GB, gauntlet, 320, .24, lambda p: S(tk[1] - 1.5, tk[1] - 3.4, p[:, 1]) * .7)

# leather waistcoat, open at the front
vest = cut(off(torso, .75), union(lambda p: np.where(p[:, 2] > 0, np.abs(p[:, 0]) - (1.1 + np.clip(p[:, 1] - 23, 0, 20) * .33), 9.), sides(ell((9.4, 30.8, 0), (3.2, 5.2, 4.2)))), .4)
vest = both(vest, lambda p: 17.2 + .1 * np.abs(p[:, 0]) - p[:, 1], .5)
add('waistcoat', 'leather', build(vest), (-11, 14, -9), (11, 38, 9), body, 900, .36, lambda p: S(20, 17, p[:, 1]) * .5)
add('pockets', 'leather', build(sides(union(box((4.6, 21.4, 5.0), (1.9, 1.7, .75), .4, yaw=.55), box((4.65, 23.0, 5.25), (2.1, .55, .8), .3, yaw=.55)))), (-9, 18, 2), (9, 25, 8), body, 420, .3, lambda p: S(22.2, 23.2, p[:, 1]) * .7)
add('buttons', 'brass', build(union(*[ell((1.75 + .33 * max(0, y - 23), y, 5.95 + (.32 if y > 24 else .1)), (.55, .55, .4)) for y in (20.4, 23, 25.6)], *[ell((s * 4.65, 23, 6.25), (.42, .42, .35)) for s in (1, -1)])), (-6, 19, 4), (6, 27, 8), body, 300, .2)
hipsF = ell((0, 19, .1), (7.1, 3.6, 5.6))
add('belt', 'strap', build(both(cut(off(smin(3, torso, hipsF), 1.25), off(smin(3, torso, hipsF), -.5), .1), lambda p: np.abs(p[:, 1] - 18.7) - 1.15, .3)), (-11, 16, -9), (11, 21, 9), rigid('hips'), 700, .32)
add('buckle', 'brass', build(cut(box((0, 18.7, 6.95), (1.9, 1.6, .6), .45), box((0, 18.7, 7.2), (1.05, .8, 1.4), .2), .2)), (-3, 16, 5), (3, 21, 9), rigid('hips'), 260, .22)
add('pouch', 'strap', union(box((-6.4, 16.9, 3.6), (1.9, 2.0, 1.4), .7, yaw=-.95), box((-6.5, 18.0, 3.7), (2.05, .9, 1.6), .5, yaw=-.95)), (-10, 14, 0), (-3, 20, 7), rigid('hips'), 380, .3, lambda p: S(17.4, 18, p[:, 1]) * .5)

# ---------- legs ----------
one = path([(3.9, pick(18, 15.6), 0), (4.3, 11.4, .5), (4.4, 8, 0)], [4.0, 3.7, 3.4], .8)
folds = lambda f: lambda p: f(p) - .16 * np.sin(p[:, 1] * 2.6 + p[:, 0] * .8) * S(13, 9.5, p[:, 1])
add('trousers', 'legs', folds(smin(1.4, build(hipsF), sides(slim(one, 4.2, .86)))), (-10, 6, -8), (10, 23, 8), trousers, 1000, .38)
for s, n in ((1, 'L'), (-1, 'R')):
    m = (lambda f: slim(f, 4.5, .9)) if s > 0 else (lambda f: mirror(slim(f, 4.5, .9))); lo, hi = ((.2, -1, -6), (10, 13, 11)) if s > 0 else ((-10, -1, -6), (-.2, 13, 11))
    foot = smin(1.4, ell((4.7, 2.9, 3.4), (3.35, 2.75, 4.5)), ell((4.5, 2.9, -.8), (2.9, 3.0, 3.2)), cap((4.5, 3.5, -.6), (4.4, 7.6, -.1), 3.0, 3.5))
    foot = both(foot, half((0, -1, 0), -1.0), .3)
    add('boot ' + n, 'boot', m(foot), lo, hi, rigid('shin' + n), 700, .36, lambda p: S(4.5, 8, p[:, 2]) * .65)
    add('sole ' + n, 'sole', m(both(off(smin(1.4, ell((4.7, 2.2, 3.4), (3.35, 2.75, 4.5)), ell((4.5, 2.2, -.8), (2.9, 3.0, 3.2))), .3), lambda p: np.abs(p[:, 1] - .65) - .65, .25)), lo, hi, rigid('shin' + n), 220, .36)
    add('boot top ' + n, 'boot', m(both(cut(off(cap((4.5, 4, -.6), (4.4, 9.6, 0), 2.9, 3.95), .25), cap((4.4, 9.4, 0), (4.4, 14, 0), 3.45), .2), lambda p: np.abs(p[:, 1] - 8.0 - .12 * (p[:, 2])) - 1.35, .5)), lo, hi, rigid('shin' + n), 420, .34, lambda p: np.full(len(p), .8))
    add('boot strap ' + n, 'strap', m(both(off(foot, .32), lambda p: np.abs(p[:, 1] - 4.6 + .35 * (p[:, 2] - 2)) - .55, .2)), lo, hi, rigid('shin' + n), 220, .32)
    add('boot buckle ' + n, 'brass', m(ell((7.75, 5.0, .6), (.45, .75, .8))), lo, hi, rigid('shin' + n), 120, .24)

if F_:                                       # her shirt is a long tunic, flaring out under the belt
    def flare(p, d=0.):
        t = np.clip((18.6 - p[:, 1]) / 7.0, 0, 1); a = np.arctan2(p[:, 2], p[:, 0]); w = 1 + .035 * t * np.sin(a * 9)
        return (np.hypot(p[:, 0] / ((6.5 + 3.5 * t ** .8) * w - d), p[:, 2] / ((5.4 + 3.1 * t ** .8) * w - d)) - 1) * 6
    hem = lambda p: 11.9 + .35 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 9 + 1.5) - p[:, 1]
    skirt = cut(both(flare, lambda p: np.maximum(p[:, 1] - 19, hem(p)), .25), lambda p: np.maximum(flare(p, .75), p[:, 1] - 17.5), .15)
    def skirtskin(p): a = S(18, 12, p[:, 1]) * .5 * S(0, 2.5, np.abs(p[:, 0])); return [(B['hips'], 1 - a), (B['legL'], a * (p[:, 0] > 0)), (B['legR'], a * (p[:, 0] <= 0))]
    add('tunic', 'linen', skirt, (-12, 10, -11), (12, 20, 11), skirtskin, 1500, .32, lambda p: np.maximum(S(13.6, 13.2, p[:, 1]) * .9, .12))

# ---------- scarf and the solid part of the cape, under its feathers ----------
add('scarf', 'team', smin(.5, ring((0, 34.6, .1), 5.7, 1.75, .9, wob=.35), ring((0, 33.2, .3), 6.5, 1.5, .88, wob=-.3), ell((1.9, 32.6, 6.3), (1.8, 1.6, 1.3)), path([(1.9, 32.2, 6.4), (2.9, 29.8, 7.4), (3.0, 26.9, 7.5)], [1.2, 1.5, 1.7]), path([(1.7, 32.2, 6.4), (.5, 30.4, 7.2), (-.1, 28.6, 7.3)], [1.1, 1.3, 1.4])),
    (-10, 24, -9), (10, 38, 10), blend('chest', 'head', lambda p: S(33, 37, p[:, 1]) * .35), 1300, .36, lambda p: np.full(len(p), .85) + .15 * np.sin(p[:, 1] * 2))
def capeR(y): t = np.clip((35.2 - y) / 9.6, 0, 1); return pick(6.6, 5.9) + pick(8.8, 7.6) * t ** .5, pick(5.7, 5.3) + pick(4.2, 3.9) * t ** .65       # half its width and depth at this height
def under(p):
    rx, rz = capeR(p[:, 1]); q = np.hypot(p[:, 0] / rx, (p[:, 2] + .5) / rz); return np.maximum((q - .97) * np.minimum(rx, rz), np.maximum(p[:, 1] - 35, 26.4 - p[:, 1]))
opening = lambda p: np.where(p[:, 2] > 0, np.abs(p[:, 0]) - (4.4 + (34 - p[:, 1]) * .62), 9.)
hollow = lambda p: under(p) + 1.1
add('cape', 'team', cut(cut(under, lambda p: np.maximum(hollow(p), p[:, 1] - 32), .2), opening, .3), (-17, 25, -12), (17, 36, 12), cape, 900, .4, lambda p: np.zeros(len(p)))

# ---------- backpack with a rolled blanket ----------
pk = lambda f: f
add('pack', 'pack', build(smin(.4, box((0, 22.4, -8.9), (5.3, 5.3, 2.9), 1.7), box((0, 20.4, -11.6), (3.5, 2.5, 1.3), .9))), (-8, 14, -15), (8, 30, -3), body, 800, .38, None, 'pack')
add('pack flap', 'pack', build(union(box((0, 26.3, -9.3), (5.6, 1.9, 3.3), 1.3), box((0, 22.3, -12.5), (3.7, .8, .8), .5))), (-8, 20, -15), (8, 30, -3), body, 520, .38, lambda p: np.full(len(p), .7), 'pack')
add('blanket', 'linen', build(cut(both(cap((-9, 16.2, -9.4), (9, 16.2, -9.4), 2.3), box((0, 16.2, -9.4), (7.2, 4, 4), .5), .4), sides(ring((0, 0, 0), .1, .01)), .1)), (-9, 12, -14), (9, 20, -5), body, 420, .4, lambda p: (np.abs(np.abs(p[:, 0]) - 5.4) < .7) * 1., 'pack')
add('pack straps', 'strap', build(union(sides(both(ring((3.2, 16.2, -9.4), .01, 2.55), box((3.2, 16.2, -9.4), (.55, 4, 4), .2), .2)), sides(cap((3.0, 24, -11.9), (3.0, 27.6, -12.1), .55)))), (-6, 12, -15), (6, 30, -5), body, 420, .28, None, 'pack')
add('pack buckles', 'brass', build(sides(box((3.0, 24.2, -12.4), (.85, .7, .5), .25))), (-5, 22, -14), (5, 26, -11), body, 200, .22, None, 'pack')

# ---------- meshing ----------
def shade(P, N, every):
    """Soft contact shadows, painted in: how open is the space in front of each point?"""
    ao = np.zeros(len(P)); w = 0
    for d, k in ((.7, .8), (1.6, 1.), (3.2, 1.), (5.5, .7)):
        ao += k * np.clip(every(P + N * d) / d, 0, 1); w += k
    return np.clip(.42 + .62 * ao / w, 0, 1)
def grad(f, P, h=.05): return np.stack([f(P + e) - f(P - e) for e in np.eye(3) * h], 1)
def mesh(q):
    lo, hi, s = V(*q['lo']), V(*q['hi']), q['step']; ax = [np.arange(a, b + s, s) for a, b in zip(lo, hi)]
    g = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    d = np.concatenate([q['f'](c) for c in np.array_split(g, max(1, len(g) // 200000))]).reshape([len(a) for a in ax])
    v, t, _, _ = marching_cubes(np.pad(d, 1, constant_values=5.), 0, spacing=(s,) * 3); v += lo - s
    for agg in (3, 5, 7, 9):                                       # gently first, so round things stay round
        if len(t) > q['tris'] * 1.05: v, t = fast_simplification.simplify(v.astype(np.float32), t.astype(np.int32), target_count=q['tris'], agg=agg)
    v = v.astype(float); n = grad(q['f'], v)
    for _ in range(2):                                             # back onto the true surface
        L = np.linalg.norm(n, axis=1) + 1e-9; v -= (np.clip(q['f'](v), -.3, .3) / np.maximum(L * 10, .5) )[:, None] * n / L[:, None]; n = grad(q['f'], v)
    n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9
    fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); flip = (fn * n[t].mean(1)).sum() < 0
    return v, n, t[:, ::-1] if flip else t

out = []
def emit(name, slot, v, n, t, sh, mix, skin, opt):
    ws = skin(v); I = np.stack([np.full(len(v), b) for b, _ in ws], 1); W = np.stack([w for _, w in ws], 1)
    if W.shape[1] < 2: I = np.pad(I, ((0, 0), (0, 1))); W = np.pad(W, ((0, 0), (0, 1)))
    o = np.argsort(-W, 1)[:, :2]; I, W = np.take_along_axis(I, o, 1), np.take_along_axis(W, o, 1); W = W / np.maximum(W.sum(1, keepdims=True), 1e-9)
    out.append(dict(name=name, slot=slot, opt=opt, v=v, n=n, t=t, sh=sh, mix=mix, I=I, w=W[:, 0]))
always = [q['f'] for q in parts if q['f'] in solids and not (q['opt'] or '').startswith(('hair:buzz', pick('hair:long', 'hair:short'), 'hair:bun', 'beard'))]
every = union(*always)
for q in parts:
    v, n, t = mesh(q); own = every if q['f'] in always or q['opt'] is None else union(head, build(torso), q['f'])
    emit(q['name'], q['slot'], v, n, t, shade(v, n, own), np.clip(q['mix'](v), 0, 1) if q['mix'] else np.zeros(len(v)), q['skin'], q['opt'])

# eyes: smooth little domes, one on top of the other
def ball(c, r, slot, mix=0, nu=16, nv=9, tilt=0):
    a = np.linspace(0, np.pi, nv); b = np.linspace(0, 2 * np.pi, nu, endpoint=False); A, Bb = np.meshgrid(a, b, indexing='ij')
    d = np.stack([np.sin(A) * np.cos(Bb), np.sin(A) * np.sin(Bb), np.cos(A)], -1).reshape(-1, 3); v = d * V(*r); n = d / V(*r); n /= np.linalg.norm(n, axis=1)[:, None]
    R = np.array([[np.cos(tilt), 0, np.sin(tilt)], [0, 1, 0], [-np.sin(tilt), 0, np.cos(tilt)]]); v, n = v @ R.T + V(*c), n @ R.T
    t = [(i * nu + j, (i + 1) * nu + j, (i + 1) * nu + (j + 1) % nu) for i in range(nv - 1) for j in range(nu)] + [(i * nu + j, (i + 1) * nu + (j + 1) % nu, i * nu + (j + 1) % nu) for i in range(nv - 1) for j in range(nu)]
    emit('eye', slot, v, n, np.array(t), np.ones(len(v)), np.full(len(v), float(mix)), rigid('head'), None)
for s in (1, -1):
    x, y = 3.2 * s, 43.0; z = front(x, y); T = .3 * s; dirn = V(np.sin(T), 0, np.cos(T)); c = V(x, y, z - .55)
    ball(c, (1.85, 2.2, 1.0), 'white', tilt=T)
    ball(c + dirn * .42 + V(-.12 * s, -.05, 0), (1.32, 1.72, .8), 'iris', nu=14, nv=7, tilt=T)
    ball(c + dirn * .62 + V(-.12 * s, -.05, 0), (.84, 1.15, .7), 'mouth', nu=12, nv=7, tilt=T)
    ball(c + dirn * 1.13 + V(.38, .72, 0), (.44, .5, .3), 'white', nu=8, nv=6, tilt=T)
    # upper lid, a soft dark line over the eye
    lid = path([(x + 1.95 * np.cos(a), y - .2 + 2.2 * np.sin(a), front(x + 1.95 * np.cos(a), y - .15 + 2.2 * np.sin(a)) + .55) for a in np.linspace(.35, np.pi - .35, 9)], [.14, .26, .36, .42, .45, .42, .36, .26, .14])
    q = dict(f=lid, lo=(x - 3, y - 1, 3), hi=(x + 3, y + 4, 11), step=.17, tris=160); v, n, t = mesh(q)
    emit('lid', 'lash', v, n, t, np.ones(len(v)), np.zeros(len(v)), rigid('head'), None)

    if F_:                                   # lashes: a little flick at the outer corner
        fl = path([(x + 1.5 * s, y + 1.0, front(x + 1.5 * s, y + 1.0) + .5), (x + 2.35 * s, y + 1.55, front(x + 2.35 * s, y + 1.5) + .45), (x + 2.95 * s, y + 2.3, front(x + 2.8 * s, y + 2.1) + .35)], [.34, .26, .06])
        v, n, t = mesh(dict(f=fl, lo=(x - 4, y - 1, 2), hi=(x + 4, y + 4, 11), step=.15, tris=110)); emit('lash', 'lash', v, n, t, np.ones(len(v)), np.zeros(len(v)), rigid('head'), None)

# feathers: rows of overlapping leaves round his shoulders, each with a raised spine and a tip that lifts
rng = np.random.default_rng(4)
def feather(base, down, outw, L, W, mix0, bone):
    side = np.cross(down, outw); side /= np.linalg.norm(side); st = np.array([0, .35, .7, .9, 1.]); wd = np.array([.6, 1., .9, .52, .05]); lift = np.array([0, .1, .1, .24, .5])
    v, sh, mx = [], [], []
    for s, w, l in zip(st, wd, lift):
        for k, x in enumerate((-1, 0, 1)):
            v.append(base + down * L * (s - .1 * abs(x) * (s > .1)) + side * W * w * x + outw * (.42 * (1 - x * x) + l * L * .16 + .1)); sh.append((.62 + .42 * s) * (.86 if k == 1 else 1.)); mx.append(np.clip(mix0 + S(.5, 1, s) * .75, 0, 1))
    t = []
    for i in range(4):
        for k in range(2): a, b, c, d = i * 3 + k, i * 3 + k + 1, (i + 1) * 3 + k, (i + 1) * 3 + k + 1; t += [(a, c, b), (b, c, d)]
    v = np.array(v); t = np.array(t); n = np.zeros_like(v); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (fn @ outw).sum() < 0: t = t[:, ::-1]; fn = -fn
    for k in range(3): np.add.at(n, t[:, k], fn)
    n /= np.linalg.norm(n, axis=1)[:, None]; return v, n, t, np.array(sh), np.array(mx)
F = [[], [], [], [], []]; count = 0
for row, (y, L, W, num) in enumerate(((27.8, 6.2, 1.95, 25), (29.8, 5.7, 1.9, 24), (31.7, 5.2, 1.8, 21), (33.4, 4.7, 1.7, 18), (34.9, 3.8, 1.5, 14))):
    for i in range(num):
        a = -np.pi / 2 + (i + .5 * (row % 2) - (num - 1) / 2) / num * 2 * np.pi * .84                      # round the back, leaving the front open
        def at(yy): rx, rz = capeR(yy); return V(np.cos(a) * rx, yy, np.sin(a) * rz - .5)
        p0, p1 = at(y), at(y - 2.4); d = p1 - p0; d /= np.linalg.norm(d); rx, rz = capeR(y); o = V(np.cos(a) / rx, .05, np.sin(a) / rz); o -= d * (o @ d); o /= np.linalg.norm(o)
        r = feather(p0 + o * (.1 + .12 * row), d, o, L * pick(1, .92) * rng.uniform(.94, 1.08), W * pick(1.08, 1.0), .06 + .1 * row + rng.uniform(-.05, .08), None)
        for k, x in enumerate(r): F[k].append(x + count if k == 2 else x)
        count += len(r[0])
v, n, t, sh, mx = [np.concatenate(x) for x in F]; emit('feathers', 'team', v, n, t, sh * (.55 + .45 * shade(v, n, union(*[q['f'] for q in parts if q['name'] in ('head', 'scarf', 'cape')]))), mx, cape, None)

if F_:                                       # two team feathers tucked behind her right ear
    for k, (d, L) in enumerate((((-.42, .62, -.66), 9.5), ((-.5, .28, -.82), 8.0))):
        d = V(*d) / np.linalg.norm(d); o = V(-1, -.25, .35); o -= d * (o @ d); o /= np.linalg.norm(o)
        v, n, t, sh, mx = feather(V(-9.4, 45.6 - k * 1.2, -.6), d, o, L, 1.55, .1 + .3 * k, None)
        for sg in (1, -1): emit('hair feather', 'team', v, n * sg, t[:, ::sg], sh, mx, rigid('head'), None)

# ---------- write it out ----------
buf, meta = bytearray(), dict(bones=[[b[0], B.get(b[1], -1), list(b[2])] for b in BONES], perch=list(wl + V(0, 2.2, 1.6)), scale=600, parts=[])
def put(a):
    while len(buf) % 4: buf.append(0)
    at = len(buf); buf.extend(a.tobytes()); return at
for q in out:
    if len(q['v']) > 65535: sys.exit('too many points in ' + q['name'])
    meta['parts'].append(dict(name=q['name'], slot=q['slot'], **({'opt': q['opt']} if q['opt'] else {}), n=len(q['v']), t=len(q['t']) * 3,
        at=[put(np.round(q['v'] * 400).astype('<i2')), put(np.round(q['n'] * 127).astype('i1')), put(np.round(q['sh'].clip(0, 1) * 255).astype('u1')), put(np.round(q['mix'] * 255).astype('u1')), put(q['I'].astype('u1')), put(np.round(q['w'] * 255).astype('u1')), put(q['t'].astype('<u2'))]))
meta['scale'] = 400
head_ = json.dumps(meta, separators=(',', ':')).encode(); head_ += b' ' * (-len(head_) % 4)
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'chars', pick('keeper.bin', 'keeper_f.bin'))
with open(dst, 'wb') as fh: fh.write(len(head_).to_bytes(4, 'little') + head_ + buf)
base = sum(len(q['t']) for q in out if not q['opt'] or q['opt'] in (pick('hair:short', 'hair:long'), 'goggles', 'pack'))
print('triangles shown', base, 'file KB', (len(head_) + len(buf)) // 1024); print({q['name']: len(q['t']) for q in out})
