"""Sculpts what the Birdkeepers can wear besides their ordinary clothes: a backpack and a hat for each region from
the expedition shop, the gold and diamond backpacks for inviting friends, and the ones for finishing a
collection of artifacts. One small file each in
assets/chars/gear (and one ending _f to fit the woman), so a phone only loads what somebody nearby has on.
Uses the shapes and the bodies from birdkeeper.py, and needs the same things installed.
Run: python3 tools/keepergear.py m   and   python3 tools/keepergear.py f     (add names to make only those)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); only = sys.argv[2:]; sys.argv = sys.argv[:2]
source = open(os.path.join(HERE, 'birdkeeper.py')).read(); body_, rest = source.split('# ---------- meshing ----------')
exec(body_); exec(rest.split("always = [q['f']")[0])          # the shapes, both bodies, and how to mesh and shade; none of its own meshes
person = union(head, build(torso), under)

ITEMS = {}
def item(name, paint, covers=False):
    ITEMS[name] = dict(paint=paint, covers=covers, stiff=name in ('pack-gold', 'pack-diamond'), parts=[])      # covers: hides all the hair but a short back and sides
    globals()['cur'] = ITEMS[name]
def part(slot, f, lo, hi, tris, step=.3, mix=None): cur['parts'].append(dict(name=slot, slot=slot, f=f, lo=lo, hi=hi, tris=tris, step=step, mix=mix))
def pack(slot, f, lo, hi, tris, step=.3, mix=None):      # her build brings things in towards the middle, so look for them there too
    if F_: lo, hi = tuple(np.minimum(lo, V(*lo) * V(.76, 1, .82))), tuple(np.maximum(hi, V(*hi) * V(.76, 1, .82)))
    part(slot, stiff(f) if cur['stiff'] else build(f), lo, hi, tris, step, mix)
stiff = lambda f: (lambda p: f(p / V(.86, 1, .94)) * .86) if F_ else f      # narrower for her, but not drawn in at the waist
ball_ = lambda c, r: ell(c, (r, r, r))
def turn(f, o, yaw=0, tilt=0, roll=0):     # the shape f, made round the origin, turned and moved to o
    cy, sy, ct, st, cr, sr = np.cos(yaw), np.sin(yaw), np.cos(tilt), np.sin(tilt), np.cos(roll), np.sin(roll)
    R = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, ct, -st], [0, st, ct]]) @ np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]]); o = V(*o)
    return lambda p: f((p - o) @ R)
def tub(c, h, r0, r1, flat=1., k=.6):      # a round tub, h up and down from c, r0 wide at the bottom and r1 at the top
    c = V(*c)
    def f(p):
        q = p - c; r = r0 + (r1 - r0) * np.clip(q[:, 1] / h * .5 + .5, 0, 1); a, b = np.hypot(q[:, 0], q[:, 2] / flat) - r + k, np.abs(q[:, 1]) - h + k
        return np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(np.maximum(a, b), 0) - k
    return f
def hoop(c, R, r, flat):                   # an oval ring lying flat, stretched front to back
    c = V(*c); return lambda p: (lambda q: np.hypot(np.hypot(q[:, 0], q[:, 2] / flat) - R, q[:, 1]) - r)(p - c)
petals = union(*[ell((1.05 * np.cos(a), 1.05 * np.sin(a), .1), (.85, .85, .42)) for a in np.linspace(0, 2 * np.pi, 5, endpoint=False) + .3])
def flowers(put, size=1.): return [turn(lambda p: petals(p / size) * size, o, y, t) for o, y, t in put], [turn(ell((0, 0, .35 * size), (.55 * size,) * 2 + (.45 * size,)), o, y, t) for o, y, t in put]
wave = lambda p: .5 + .5 * np.sin(p[:, 0] * 2.3 + p[:, 1] * 3.1 + p[:, 2] * 1.7)

# ---------- backpacks: on his back, so they're seen from behind (-z) ----------
item('pack-vineyard', dict(basket=['#b98545', '#e6bf7c'], rim=['#8a5a2c', '#a8743c'], grape=['#5b2f86', '#a06ccb'], leaf=['#4f8a35', '#9cc45a'], stem=['#6b4a28', '#6b4a28']))
tb = tub((0, 24.4, -12.6), 6.0, 4.3, 6.1, .78)
weave = lambda p: np.sin(np.arctan2((p[:, 2] + 12.6) / .78, p[:, 0]) * 13) * np.sin(p[:, 1] * np.pi / 1.45)
pack('basket', lambda p: tb(p) - .3 * weave(p), (-8, 17, -19), (8, 32, -6), 2600, .27, lambda p: .5 + .5 * weave(p))
pack('rim', union(hoop((0, 30.3, -12.6), 6.05, .75, .78), hoop((0, 18.8, -12.6), 4.4, .6, .78), hoop((0, 25.2, -12.6), 5.45, .45, .78)), (-8, 17, -19), (8, 32, -6), 900, .27)
gr = np.random.default_rng(7); heap = []
for ring_, (R, y, n) in enumerate(((4.7, 31.0, 12), (3.0, 32.6, 9), (1.3, 33.8, 5), (0, 34.6, 1))):
    for i in range(n): a = i / n * 2 * np.pi + ring_ * .4; heap.append(((np.cos(a) * R), y + gr.uniform(-.25, .25), -12.6 + np.sin(a) * R * .76))
spill = [(-2.6 + x * 1.35 + (r % 2) * .6, 30.4 - r * 1.35, -18.0 + r * .12 - (.35 if 0 < x < 3 - r * .4 else 0)) for r, n in enumerate((4, 4, 3, 2, 1)) for x in np.arange(n) + r * .35]   # a bunch hanging over the edge
pack('grape', union(*[ball_(c, 1.13) for c in heap], *[ball_(c, .95) for c in spill]), (-7, 22, -21), (7, 37, -6), 3000, .25, lambda p: np.clip(S(-1, 1, np.sin(p[:, 1] * 2.2 + p[:, 0])) * .5 + S(30, 36, p[:, 1]) * .4, 0, 1))
def leaf_(o, yaw, tilt, s): return turn(smin(.3, ell((0, 0, 0), (1.9 * s, .28, 1.3 * s)), ell((1.1 * s, .1, .9 * s), (1.1 * s, .25, .9 * s)), ell((1.1 * s, .1, -.9 * s), (1.1 * s, .25, .9 * s)), ell((-1.3 * s, 0, 0), (1.1 * s, .22, .8 * s))), o, yaw, tilt)
pack('leaf', union(leaf_((3.6, 32.4, -16.4), .8, -.7, 1.3), leaf_((-4.4, 32.3, -15.4), 2.2, -.6, 1.2), leaf_((4.9, 32.0, -10.4), -.4, .3, 1.1), leaf_((-1.0, 34.9, -14.4), 1.6, -.5, 1.)), (-9, 28, -21), (9, 38, -6), 900, .2, wave)

item('pack-desert', dict(canvas=['#d9b06c', '#f0d39a'], flap=['#b27a3c', '#d6a25c'], rug=['#b83a2c', '#d95a3c'], stripe=['#f2c14e', '#f7dc8e'], teal=['#1f8a8c', '#58c2b8'], strap=['#6b4226', '#8f5d36'], brass=['#e9b23c', '#ffe08a']))
pack('canvas', smin(.5, box((0, 25.0, -11.6), (5.7, 5.4, 3.2), 1.7), sides(box((5.9, 23.4, -11.6), (1.3, 3.0, 2.2), .9))), (-9, 18, -17), (9, 32, -6), 1100, .33, lambda p: S(20, 31, p[:, 1]))
pack('flap', union(both(off(box((0, 25.0, -11.6), (5.7, 5.4, 3.2), 1.7), .5), lambda p: (25.6 + .06 * p[:, 0] ** 2) - p[:, 1], .3)), (-8, 23, -17), (8, 33, -6), 800, .3, lambda p: S(29, 25, p[:, 1]))
R0, R1 = (-9.6, 32.4, -12.2), (9.6, 32.4, -12.2)
roll = both(cap(R0, R1, 2.55), lambda p: np.abs(p[:, 0]) - 8.6, .3)
spiral = lambda p: np.sin(np.hypot(p[:, 1] - 32.4, p[:, 2] + 12.2) * 5.2 - np.arctan2(p[:, 1] - 32.4, p[:, 2] + 12.2)) * (np.abs(p[:, 0]) > 8.2)
pack('rug', lambda p: roll(p) + .14 * spiral(p), (-10, 29, -16), (10, 36, -8), 1500, .26, wave)
band = lambda xs, w, d: both(off(cap(R0, R1, 2.55), d), lambda p: np.min([np.abs(np.abs(p[:, 0]) - x) for x in xs], axis=0) - w, .1)
pack('stripe', union(band((7.6, 5.2), .42, .16), *[turn(box((0, 0, 0), (.75, .75, .22), .1, 0, 0), (x, 32.4, -14.85), 0, 0, np.pi / 4) for x in (-3.6, -1.2, 1.2, 3.6)], sides(union(*[cap((8.7, 32.4 + 2 * np.sin(a), -12.2 + 2 * np.cos(a)), (9.6, 32.0 + 2.2 * np.sin(a), -12.2 + 2.2 * np.cos(a)), .3, .2) for a in np.linspace(0, 2 * np.pi, 9, endpoint=False)]))), (-11, 28, -17), (11, 36, -8), 1500, .2)
pack('teal', union(band((6.4,), .5, .13), ell((8.6, 23.0, -13.6), (2.7, 3.2, 2.1)), both(off(box((0, 25.0, -11.6), (5.7, 5.4, 3.2), 1.7), .62), lambda p: np.abs(p[:, 1] - (26.6 + .06 * p[:, 0] ** 2)) - .4, .1)), (-10, 19, -17), (12, 36, -6), 1300, .26, lambda p: S(20, 27, p[:, 1]))
pack('strap', union(sides(cap((3.4, 29.2, -14.9), (3.4, 23.4, -15.2), .62)), both(cap((8.6, 25.8, -13.6), (8.6, 27.6, -13.6), .95), lambda p: 26 - p[:, 1], .1), hoop((8.6, 23.0, -13.6), 2.6, .32, .8)), (-6, 19, -17), (13, 31, -10), 700, .24)
pack('brass', union(sides(box((3.4, 24.2, -15.7), (1.0, .8, .45), .25)), ball_((8.6, 28.2, -13.6), .8)), (-6, 22, -17), (11, 30, -12), 320, .2)

item('pack-blossom', dict(cloth=['#ec7f9f', '#fbc4d4'], knot=['#d4587d', '#f08fab'], petal=['#fff3f6', '#ffd3df'], heart=['#f2b632', '#ffdf7a'], paper=['#c93a3a', '#ee7a5e'], cane=['#7a4b26', '#a8713f']))
bun_ = smin(1.6, ell((0, 24.3, -12.6), (6.9, 5.9, 4.9)), cap((0, 28, -12.8), (0, 31.4, -13.2), 2.6, 1.3))
fold = lambda p: np.sin(np.arctan2(p[:, 2] + 12.7, p[:, 0]) * 11) * S(25.5, 30.5, p[:, 1])
pack('cloth', lambda p: bun_(p) - .3 * fold(p), (-9, 17, -20), (9, 34, -6), 2000, .3, lambda p: np.clip(.35 + .35 * fold(p) + S(29, 20, p[:, 1]) * -.3, 0, 1))
ear_ = lambda s: smin(.5, lock((s * .6, 31.4, -13.4), (s * 3.4, 34.2, -14.0), (s * 6.3, 33.8, -14.6), (s * 7.6, 31.4, -14.8), r=(1.0, 1.7, 1.75, .35)))
flatz = lambda f, z, k: lambda p: f(np.stack([p[:, 0], p[:, 1], (p[:, 2] - z) * k + z], 1)) / k
pack('knot', union(ell((0, 31.5, -13.7), (1.9, 1.6, 1.8)), flatz(ear_(1), -14, 1.5), flatz(ear_(-1), -14, 1.5)), (-10, 28, -18), (10, 38, -10), 1300, .24, wave)
def onb(x, y):                             # a flower lying on the bundle, facing out
    z = -np.sqrt(max(0, 1 - (x / 6.9) ** 2 - ((y - 24.3) / 5.9) ** 2)) * 4.9; n = V(x / 6.9 ** 2, (y - 24.3) / 5.9 ** 2, z / 4.9 ** 2); n /= np.linalg.norm(n)
    return ((x, y, z - 12.6), np.arctan2(n[0], n[2]), -np.arcsin(n[1]))
fl, he = zip(*[flowers([onb(x, y)], s) for x, y, s in ((-2.9, 25.8, 1.25), (1.6, 23.0, 1.5), (4.6, 26.0, 1.0), (-4.6, 21.8, .95), (-1.2, 20.4, .9), (5.3, 21.6, .8))])
pack('petal', union(*[a[0] for a in fl]), (-9, 17, -20), (9, 31, -7), 1700, .19, lambda p: wave(p) * .8)
pack('heart', union(*[a[0] for a in he]), (-9, 17, -20), (9, 31, -7), 420, .18)
ua, ub = V(-9.8, 27.6, -10.6), V(9.4, 36.6, -11.6)      # a paper umbrella, folded, pushed through behind the knot
def brolly(p): q = p - ua; ax = (ub - ua) / np.linalg.norm(ub - ua); t = q @ ax; w = q - t[:, None] * ax; a = np.arctan2(w[:, 1], w[:, 2]); return np.maximum(np.linalg.norm(w, axis=1) - (.5 + 1.5 * S(2.5, 15, t)) * (1 + .13 * np.sin(a * 8)), np.maximum(3 - t, t - 16.5)) * .85
pack('paper', brolly, (-11, 24, -15), (12, 40, -7), 1100, .22, lambda p: (np.abs(p[:, 0] - 3) < 1.2) * .9)
pack('cane', cap(tuple(ua), tuple(ub + V(.8, .4, -.05)), .5), (-12, 24, -15), (13, 40, -8), 240, .24)

item('pack-toucan', dict(black=['#23232f', '#4a4a60'], bib=['#ffd23d', '#fff4c4'], beak=['#f58a1f', '#d92b1f'], tip=['#1d1a22', '#1d1a22'], ring=['#2f9fd8', '#8fdcf2'], eye=['#15131a', '#15131a'], white=['#ffffff', '#ffffff'], red=['#d8352b', '#f0705a']))
bird_ = smin(1.6, ell((0, 24.6, -12.2), (6.2, 6.6, 4.8)), ell((0, 30.4, -13.2), (4.7, 4.3, 4.2)))
pack('black', union(bird_, sides(smin(.6, turn(ell((0, 0, 0), (1.3, 5.6, 3.3)), (6.3, 24.2, -12.8), 0, .12, .2), turn(ell((0, 0, 0), (1.0, 3.6, 1.6)), (7.2, 20.0, -14.2), 0, .3, .1))), *[turn(ell((0, -2.2, 0), (1.05, 3.6, .6)), (x, 18.6, -14.0), 0, .35, x * .12) for x in (-1.7, 0, 1.7)],
     lock((0, 34, -13), (0, 35.6, -14), (.4, 36.0, -15.6), r=(1.0, .8, .15))), (-10, 12, -20), (10, 38, -6), 2200, .3, lambda p: np.clip(S(5.6, 8, np.abs(p[:, 0])) * .8, 0, 1))
pack('bib', both(off(bird_, .22), ell((0, 26.4, -18), (3.9, 4.9, 4.5)), .2), (-6, 19, -19), (6, 33, -11), 700, .24, lambda p: S(23, 29, p[:, 1]))
pack('red', both(off(bird_, .3), ell((0, 21.2, -17.5), (3.5, 1.9, 4)), .2), (-6, 17, -19), (6, 25, -11), 300, .24)
bk = smin(.5, path([(0, 30.6, -16.6), (0, 30.9, -19.4), (0, 29.8, -22.0), (0, 27.8, -23.6)], [2.2, 2.1, 1.6, .5], .5))
narrow = lambda f, k: lambda p: f(p * V(k, 1, 1)) / k
pack('beak', cut(narrow(bk, 1.18), box((0, 29.55, -21), (3, .09, 5.2), .05, 0, -.12), .1), (-4, 26, -25), (4, 35, -15), 900, .2, lambda p: S(29.6, 28.4, p[:, 1] + (p[:, 2] + 17) * -.12))
pack('tip', both(off(narrow(bk, 1.18), .12), ell((0, 26.8, -24.2), (3, 3, 2.3)), .1), (-4, 24, -26), (4, 31, -20), 240, .2)
pack('ring', sides(turn(ell((0, 0, 0), (1.55, 1.7, .6)), (2.75, 32.0, -16.3), .62)), (-6, 29, -19), (6, 35, -13), 420, .2)
pack('eye', sides(turn(ell((0, 0, -.35), (.95, 1.1, .55)), (2.75, 32.0, -16.3), .62)), (-6, 29, -19), (6, 35, -13), 300, .18)
pack('white', sides(ball_((2.95, 32.5, -17.15), .32)), (-4, 31, -18), (4, 34, -16), 100, .13)

item('pack-reef', dict(shell=['#1f8f92', '#2aa8a4'], plate=['#3cc3b8', '#a8ecd2'], rim=['#f0cf8e', '#fbe8bd'], skin=['#5fae6b', '#a9dc92'], star=['#f0657f', '#ffa39a'], eye=['#15201c', '#15201c'], white=['#ffffff', '#ffffff']))
dome_ = both(ell((0, 25.4, -9.0), (7.4, 8.0, 7.6)), lambda p: p[:, 2] + 9.4, .5)
pack('shell', dome_, (-9, 16, -18), (9, 35, -8), 700, .35)
sc = [(0, 26.0, 2.7), (0, 31.4, 1.9), (0, 20.4, 1.9), (4.7, 28.9, 2.0), (-4.7, 28.9, 2.0), (4.7, 22.9, 2.0), (-4.7, 22.9, 2.0)]
hexa = lambda x, y, r: lambda p: np.maximum(np.abs(p[:, 0] - x) * .866 + np.abs(p[:, 1] - y) * .5, np.abs(p[:, 1] - y)) - r
pack('plate', both(off(ell((0, 25.4, -9.0), (7.4, 8.0, 7.6)), .45), lambda p: np.maximum(union(*[hexa(*c) for c in sc])(p), p[:, 2] + 10.2), .35), (-9, 16, -18), (9, 35, -9), 2200, .24, lambda p: S(-12, -16.6, p[:, 2]))
pack('rim', lambda p: np.hypot(np.hypot(p[:, 0], (p[:, 1] - 25.4) / 1.08) - 7.5, p[:, 2] + 9.6) - 1.0 - .16 * np.sin(np.arctan2(p[:, 1] - 25.4, p[:, 0]) * 16), (-10, 15, -12), (10, 36, -7), 1300, .27, lambda p: .5 + .5 * np.sin(np.arctan2(p[:, 1] - 25.4, p[:, 0]) * 16))
fin = lambda o, roll, L, W: turn(smin(.4, ell((L * .5, 0, 0), (L * .62, W, .75)), ell((L * .95, -W * .55, 0), (L * .3, W * .6, .5))), o, 0, 0, roll)
pack('skin', union(sides(union(fin((6.0, 30.4, -10.0), .12, 5.2, 1.9), fin((5.0, 19.0, -10.0), -.7, 3.8, 1.6))), smin(.8, cap((0, 33, -10.8), (0, 35.0, -12.6), 1.7, 1.8), ell((0, 36.0, -14.0), (2.25, 2.0, 2.6))), lock((0, 18, -10.4), (0, 15.6, -11), r=(1.1, .2))), (-14, 13, -18), (14, 40, -8), 1500, .28, lambda p: np.clip(wave(p) * .9, 0, 1))
pack('eye', sides(ell((1.55, 36.7, -15.2), (.75, .85, .75))), (-4, 34, -17), (4, 39, -13), 220, .16)
pack('white', sides(ball_((1.75, 37.05, -15.8), .26)), (-3, 36, -17), (3, 38, -15), 80, .11)
star5 = smin(.35, *[cap((0, 0, 0), (2.1 * np.cos(a), 2.1 * np.sin(a), -.1), .8, .35) for a in np.linspace(0, 2 * np.pi, 5, endpoint=False) + .5])
pack('star', turn(star5, (-3.6, 21.2, -15.6), .5 - np.pi * 0, .3), (-8, 17, -19), (0, 25, -12), 420, .2, lambda p: .5 + .5 * np.sin(p[:, 0] * 6) * np.sin(p[:, 1] * 6))

# ---------- the two for inviting friends ----------
item('pack-gold', dict(gold=['#e0a020', '#ffe07a'], trim=['#a8640f', '#d9932a'], coin=['#f7c531', '#fff0a8'], dark=['#4a2a12', '#6b4020'], ruby=['#d42a45', '#ff8a96'], gem=['#1f9e6e', '#8df0c0'], pearl=['#fff8ea', '#ffffff']))
chest = lambda p: box((0, 23.4, -12.0), (6.9, 4.7, 4.0), .7)(p)
hinge = V(0, 28.6, -8.4)                    # the lid is up, hinged on the side by his back, so the treasure shows
lid = turn(both(cap((-6.9, 0, -3.9), (6.9, 0, -3.9), 4.1), lambda p: np.maximum(-p[:, 1], np.abs(p[:, 0]) - 6.9), .4), hinge, 0, 1.0)
planks = lambda p: .1 * np.abs(np.sin(p[:, 1] * 1.55)) ** 8
pack('gold', union(lambda p: chest(p) + planks(p), lid), (-9, 17, -19), (9, 40, -5), 2300, .27, lambda p: np.clip(S(18, 34, p[:, 1]) * .8, 0, 1))
bands = lambda p: np.min([np.abs(np.abs(p[:, 0]) - 4.9) - .75, np.abs(np.abs(p[:, 0]) - 7.0) - .35], axis=0)
pack('trim', union(both(off(chest, .32), bands, .12), both(off(chest, .3), lambda p: np.minimum(np.abs(p[:, 1] - 27.7), np.abs(p[:, 1] - 19.1)) - .5, .12), both(off(lid, .3), bands, .12), box((0, 25.4, -16.3), (1.5, 1.9, .55), .4)), (-9, 17, -19), (9, 41, -5), 2600, .25, lambda p: S(18, 36, p[:, 1]))
pack('dark', union(cap((0, 25.8, -16.95), (0, 25.8, -16.6), .42), cap((0, 25.4, -16.8), (0, 24.5, -16.8), .22)), (-2, 23, -18), (2, 27, -15), 120, .13)
gr = np.random.default_rng(11)
coin = lambda o, yaw, tilt: turn(both(cap((0, 0, -.2), (0, 0, .2), 1.15), lambda p: np.abs(p[:, 2]) - .24, .08), o, yaw, tilt)
heap_ = both(ell((0, 27.6, -12.2), (6.1, 3.0, 3.6)), lambda p: 27.5 - p[:, 1], .2)
coins = [coin((x, 27.6 + 3.0 * np.sqrt(max(0, 1 - (x / 6.1) ** 2 - ((z + 12.2) / 3.6) ** 2)) + .1, z), gr.uniform(-.9, .9), 1.57 + gr.uniform(-.65, .65)) for x in np.linspace(-5, 5, 7) for z in (-14.8, -13.0, -11.2)]
coins += [coin((x, y, z), yaw, .15) for x, y, z, yaw in ((-3.0, 27.3, -16.6, .2), (3.2, 27.1, -16.6, -.3), (-1.9, 25.6, -16.8, -.1))]
pack('coin', union(heap_, *coins), (-8, 23, -19), (8, 34, -7), 3400, .2, wave)
jewel = lambda o, k, yaw: turn(lambda p: (np.abs(p) * V(1, .8, 1.2)).sum(1) * .6 - k, o, yaw, .3)
pack('ruby', union(jewel((-3.7, 30.9, -14.6), .95, .3), jewel((0, 22.0, -16.9), .55, 0)), (-6, 20, -19), (2, 34, -12), 300, .18, lambda p: S(29.5, 32.5, p[:, 1]))
pack('gem', jewel((3.6, 31.2, -14.0), .95, -.4), (1, 28, -17), (6, 34, -11), 200, .18, lambda p: S(30, 33, p[:, 1]))
pack('pearl', union(*[ball_((x, 27.7 - 1.7 * np.sin((x - .6) / 4.6 * np.pi) + (.3 if i in (0, 8) else 0), -16.75), .42) for i, x in enumerate(np.linspace(.6, 5.2, 9))]), (-1, 24, -19), (7, 30, -14), 800, .16)

def cut_gem(c, rings, n, name, flat=1., yaw=0, tilt=0, roll=0, seed=1):
    """A cut stone, every face flat: rings of n corners (height, radius, twist) from the top down, ending in a point if the last radius is 0."""
    M = [turn(lambda p: p[:, k], (0, 0, 0), yaw, tilt, roll)(np.eye(3)) for k in range(3)]; R = np.stack(M, 1)      # its own directions
    P = [[V(np.sin((i + tw) / n * 2 * np.pi) * r_, y, np.cos((i + tw) / n * 2 * np.pi) * r_ * flat) for i in range(n)] for y, r_, tw in rings]
    tri = [(P[0][0], P[0][i], P[0][i + 1]) for i in range(1, n - 1)]; face_ = [0] * (n - 2)
    for a, b, (ya, ra, ta), (yb, rb, tb_) in zip(P, P[1:], rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n; w = tb_ - ta
            if w > 0: ts = [(a[i], b[i], a[j]), (a[j], b[i], b[j])]
            else: ts = [(a[i], b[i], b[j]), (a[i], b[j], a[j])]
            for t_ in ts:
                if np.linalg.norm(np.cross(t_[1] - t_[0], t_[2] - t_[0])) > 1e-3: tri.append(t_); face_.append(len(tri))
    v = np.array(tri).reshape(-1, 3); mid_ = v.mean(0); t = np.arange(len(v)).reshape(-1, 3); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    bad = ((v[t].mean(1) - mid_) * fn).sum(1) < 0; t[bad] = t[bad][:, ::-1]; fn[bad] *= -1; fn /= np.linalg.norm(fn, axis=1)[:, None]
    rg = np.random.default_rng(seed); light = {k: rg.uniform(0, 1) for k in set(face_)}
    fmix = np.array([light[k] for k in face_]); n_ = np.zeros_like(v); mx = np.zeros(len(v))
    for i, q in enumerate(t): n_[q] = fn[i]; mx[q] = np.clip(fmix[i] + np.array([.18, -.12, .05]), 0, 1)
    v, n_ = v @ R.T + V(*c), n_ @ R.T
    if F_: v = v * V(.86, 1, .94)
    ds = (v[t[:, 0]] * (fn @ R.T if not F_ else fn @ R.T)).sum(1); planes = fn @ R.T
    cur['parts'].append(dict(name=name, slot=name, raw=(v, n_, t, mx), f=lambda p: (p @ planes.T - ds).max(1)))
item('pack-diamond', dict(gem=['#1486ea', '#b2e0ff'], small=['#4a6cf0', '#cbd8ff'], silver=['#9fb0c4', '#f2f7fb'], spark=['#ffffff', '#ffffff']))
cut_gem((0, 0, -13.2), [(34.6, 4.3, 0), (32.4, 6.5, .5), (30.0, 7.9, 0), (29.3, 7.9, 0), (23.2, 4.4, .5), (16.4, 0, .5)], 8, 'gem', .66, seed=5)
for (x, y, z), h_, r_, roll_, sd in (((-5.4, 18.6, -12.4), 6.6, 1.7, .5, 2), ((5.4, 18.6, -12.4), 6.0, 1.6, -.5, 3), ((-3.1, 17.0, -14.4), 4.4, 1.25, .32, 4), ((3.0, 16.8, -14.4), 5.0, 1.3, -.28, 6)):
    cut_gem((x, y, z), [(h_, .12, 0), (h_ * .68, r_, 0), (0, r_ * .8, 0)], 6, 'small', 1., 0, .1, roll_, sd)
gemlike = lambda y: np.interp(y, [16.4, 23.2, 29.3, 30.0, 32.4, 34.6], [0, 4.4, 7.9, 7.9, 6.5, 4.3])
claw = lambda a: path([(np.sin(a) * (gemlike(y) + .35), y, -13.2 + np.cos(a) * (gemlike(y) + .35) * .66) for y in (17.2, 21.0, 25.5, 29.6, 31.2)], [.75, .6, .55, .6, .8], .3)
pack('silver', union(*[claw(a) for a in (np.pi * .72, np.pi * 1.28, np.pi * .3, -np.pi * .3)], smin(.4, ell((0, 17.0, -13.4), (4.6, 1.3, 3.0)), hoop((0, 17.8, -13.4), 4.2, .5, .66)), sides(ball_((4.2, 17.4, -15.2), .6))), (-10, 14, -21), (10, 35, -5), 1900, .27, lambda p: S(16, 31, p[:, 1]))
spark_ = lambda o, k: turn(lambda p: np.maximum((np.sqrt(np.abs(p[:, 0]) + 1e-6) + np.sqrt(np.abs(p[:, 1]) + 1e-6)) ** 2 - k, (np.abs(p[:, 2]) - .16) * 2) * .5, o)
pack('spark', union(spark_((-5.0, 33.6, -17.6), 2.8), spark_((5.4, 27.4, -18.4), 2.2), spark_((4.3, 35.4, -16.4), 1.6)), (-9, 23, -20), (9, 39, -15), 1100, .12)

# ---------- hats: they sit on this line, a little lower at the back. The game tucks the hair in above it ----------
line = lambda p: 47.5 + .17 * p[:, 2]
above = lambda f, up=0, k=.3: both(f, lambda p: line(p) + up - p[:, 1], k)
strip = lambda d, a, b: both(off(skull, d), lambda p: np.abs(p[:, 1] - line(p) - (a + b) / 2) - (b - a) / 2, .2)
HL, HH = (-13, 42, -13), (13, 60, 13)

item('hat-viking', dict(steel=['#8f9daa', '#d3dde4'], brass=['#d99a2b', '#ffd977'], horn=['#f4e6c4', '#7d5a34'], fur=['#7a5230', '#b58a58']))
part('steel', above(smin(1.5, off(skull, 1.9), ell((0, 52.5, -.3), (6.5, 4.6, 6.3)))), HL, HH, 900, .36, lambda p: S(48, 57, p[:, 1]))
cap_ = smin(1.5, off(skull, 1.9), ell((0, 52.5, -.3), (6.5, 4.6, 6.3)))
part('brass', union(both(off(cap_, .5), lambda p: np.maximum(np.minimum(np.abs(p[:, 0]), np.abs(p[:, 2] + .3)) - 1.0, line(p) + 1.5 - p[:, 1]), .2), ell((0, 57.6, -.3), (1.3, 1.5, 1.3)), sides(turn(hoop((0, 0, 0), 2.45, .65, 1), (9.7, 51.9, -.3), 0, 0, -1.25)),
     *[ball_(tuple(V(0, 48.0, -.3) + V(np.cos(a), 0, np.sin(a)) * 1), .1) for a in (0,)]), HL, HH, 1500, .26, lambda p: S(50, 58, p[:, 1]))
part('fur', lambda p: strip(3.0, -.4, 2.2)(p) - .28 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 26 + p[:, 1] * 1.5), HL, HH, 1700, .3, lambda p: .5 + .5 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 26 + p[:, 1] * 1.5))
part('horn', sides(path([(8.6, 51.6, -.3), (12.6, 52.8, -.3), (15.4, 56.0, -.1), (15.6, 60.0, .3), (14.2, 63.2, .8)], [2.35, 2.1, 1.65, 1.05, .15], .6)), (-19, 47, -5), (19, 66, 5), 900, .3, lambda p: S(57, 63.5, p[:, 1]))

item('hat-pharaoh', dict(gold=['#e5a823', '#ffe08a'], blue=['#1f4fae', '#4f8be0'], red=['#c8322b', '#f0705a']), True)
side_ = lambda p: path([(8.6, 49.2, -1.6), (11.0, 44.6, -1.8), (11.8, 39.6, -.6), (10.6, 35.4, 1.6)], [2.2, 2.9, 2.9, 2.0], 1.2)(np.stack([p[:, 0], p[:, 1], (p[:, 2] + 1) * .72 - 1], 1))
cloth_ = smin(1.4, above(smin(1.5, off(skull, 1.7), ell((0, 51.8, -1.4), (7.6, 4.2, 7.2)))), sides(side_), lambda p: tub((0, 41.6, -5.2), 6.6, 9.8, 8.6, .68, 1.6)(p))
cloth_ = cut(cloth_, smin(1.2, ell((0, 41.5, 7), (8.3, 9.0, 8.5)), off(head, .55), box((0, 34, 6), (7.6, 9, 8), 1)), .4)
part('gold', cloth_, (-16, 31, -16), (16, 59, 12), 2600, .33, wave)
part('blue', both(off(cloth_, .2), lambda p: (.12 - np.sin(p[:, 1] * 2.35 + np.abs(p[:, 0]) * .35)) * .4, .05), (-16, 31, -16), (16, 59, 12), 4200, .27, lambda p: S(34, 56, p[:, 1]))
browb = union(strip(2.45, -.2, 1.9), path([(0, 49.6, 10.4), (0, 51.4, 11.6), (0, 53.6, 11.0), (0, 55.3, 11.2), (0, 55.4, 12.8)], [.6, .75, .8, .75, .35], .4), ell((0, 53.2, 10.9), (1.9, 1.9, .55)))
part('gold', browb, HL, (13, 60, 15), 1200, .24, lambda p: S(48, 55, p[:, 1]))
part('red', union(ell((0, 53.0, 11.75), (.65, .85, .45)), sides(ball_((.62, 55.7, 11.6), .28))), (-3, 50, 9), (3, 58, 14), 180, .16)

item('hat-bamboo', dict(straw=['#c9983f', '#f3d88a'], ribbon=['#d9527a', '#f58fab'], petal=['#fff3f6', '#ffc9d8'], heart=['#f2b632', '#ffdf7a']))
def cone(p, d=0.): q = p - V(0, 0, -.8); y = q[:, 1] + .1 * q[:, 2]; r = np.hypot(q[:, 0], q[:, 2]); top_ = 61.2 - np.sqrt(r * r + 3) * .68; return np.maximum(np.abs(y - top_) * .83 - .5 - d, r - 16.4)
woven = lambda p: np.sin(np.arctan2(p[:, 2] + .8, p[:, 0]) * 30) * np.sin(np.hypot(p[:, 0], p[:, 2] + .8) * 2.6)
part('straw', union(lambda p: cone(p) - .1 * woven(p), lambda p: np.hypot(np.hypot(p[:, 0], p[:, 2] + .8) - 16.2, p[:, 1] + .1 * (p[:, 2] + .8) - (61.2 - np.sqrt(16.2 ** 2 + 3) * .68)) - .7), (-19, 45, -19), (19, 63, 18), 3400, .32, lambda p: .5 + .5 * woven(p))
part('ribbon', union(both(lambda p: cone(p, .22), lambda p: np.abs(np.hypot(p[:, 0], p[:, 2] + .8) - 9.8) - .95, .1), sides(path([(10.0, 51.5, -.5), (9.9, 44.0, 1.6), (7.0, 36.6, 5.0), (0, 34.2, 7.0)], [.4, .4, .4, .4], .2))), (-13, 32, -13), (13, 58, 12), 1300, .25, wave)
fl, he = zip(*[flowers([(o, y, t)], s) for o, y, t, s in (((7.6, 55.3, 5.0), .9, -.9, 1.7), ((9.9, 54.6, 1.9), 1.4, -.9, 1.35), ((4.6, 55.4, 7.6), .4, -.9, 1.25))])
part('petal', union(*[a[0] for a in fl]), (1, 51, -2), (14, 60, 12), 1100, .2, lambda p: wave(p) * .8); part('heart', union(*[a[0] for a in he]), (1, 51, -2), (14, 60, 12), 260, .18)

item('hat-ranger', dict(felt=['#8a5a2e', '#c58a4c'], band=['#3e2718', '#5f3f28'], brass=['#e9b23c', '#ffe08a'], feather=['#1fa3a8', '#7fe0cf']))
crown_ = cut(cut(tub((0, 52.6, -.5), 5.6, 10.3, 7.6, 1.02, 1.5), ell((0, 59.8, -.5), (2.4, 2.6, 7.4)), 1.6), sides(ell((6.6, 57.6, 6.2), (2.6, 3.4, 3.0))), 1.5)
brim_y = lambda p: 48.6 + .034 * np.maximum(np.abs(p[:, 0]) - 7, 0) ** 2 - .008 * p[:, 2] ** 2 + .05 * p[:, 2]
def brim(p): a, b = np.abs(p[:, 1] - brim_y(p)) * .85, np.hypot(p[:, 0] / 1.02, p[:, 2] + .3) - 16.3; return np.hypot(a, np.maximum(b, 0)) - .62      # a rounded edge
part('felt', smin(.6, crown_, brim), (-19, 43, -19), (19, 60, 18), 3800, .3, lambda p: np.clip(S(50, 58, p[:, 1]) * .7 + S(12, 17, np.hypot(p[:, 0], p[:, 2])) * .6, 0, 1))
part('band', both(off(tub((0, 52.6, -.5), 5.6, 10.3, 7.6, 1.02, 1.5), .3), lambda p: np.abs(p[:, 1] - 50.6) - .95, .15), HL, HH, 600, .3)
star_ = both(union(*[cap((0, 0, 0), (2.1 * np.sin(a), 2.1 * np.cos(a), 0), .95, .12) for a in np.linspace(0, 2 * np.pi, 5, endpoint=False)]), lambda p: np.abs(p[:, 2]) - .4, .15)
part('brass', turn(star_, (0, 51.4, 9.95), 0, -.24), (-3, 48, 8), (3, 55, 12), 260, .15, wave)
part('feather', turn(smin(.2, ell((0, 3.6, 0), (.4, 4.8, 1.45)), cap((0, -2, 0), (0, 7, 0), .3, .15)), (10.2, 51.4, -1.4), 0, -.5, -.25), (6, 46, -12), (16, 63, 6), 420, .2, lambda p: S(51, 59, p[:, 1]))

item('hat-penguin', dict(black=['#2b3242', '#525d78'], white=['#ffffff', '#eef3f7'], wool=['#dfe8ef', '#ffffff'], beak=['#f59a23', '#ffc457'], eye=['#15181f', '#15181f'], shine=['#ffffff', '#ffffff'], blush=['#f7a3a8', '#f7a3a8']))
pen = smin(2, off(skull, 2.0), ell((0, 52.8, -.4), (8.4, 5.6, 8.0)))
part('black', union(above(pen), sides(turn(smin(.5, ell((0, -3.4, 0), (1.25, 5.2, 3.0)), ell((.2, -7, .3), (1.0, 2.6, 1.9))), (9.9, 46.9, -1.0), 0, 0, .04)), lock((0, 57.6, 0), (.4, 60, -1), (1.6, 61.2, -2.4), r=(1.2, .9, .15)), lock((-.6, 57.6, -.6), (-1.2, 59.4, -1.8), (-.8, 60.2, -3.2), r=(1.0, .8, .15))), (-14, 35, -13), (14, 63, 13), 1700, .33, lambda p: S(46, 38, p[:, 1]) * .7 + S(56, 60, p[:, 1]) * .4)
part('white', both(off(pen, .25), lambda p: np.maximum(smin(1.2, sides(ell((3.0, 53.4, 8), (3.6, 3.3, 9))), ell((0, 50.8, 8), (5.6, 2.8, 9)))(p), -p[:, 2]), .2), (-9, 46, 0), (9, 59, 13), 900, .24)
part('wool', lambda p: strip(3.0, -.5, 1.9)(p) - .2 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 34), HL, HH, 1700, .28, lambda p: .5 + .5 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 34))
fz = lambda x, y: front(x, y, pen)
part('eye', sides(ell((3.0, 53.6, fz(3.0, 53.6) + .25), (1.0, 1.25, .6))), (-6, 51, 3), (6, 56, 13), 260, .17)
part('shine', sides(ball_((3.3, 54.1, fz(3.3, 54.1) + .75), .34)), (-5, 53, 3), (5, 56, 13), 90, .12)
part('blush', sides(ell((5.2, 51.6, fz(5.2, 51.6) + .1), (1.0, .7, .5))), (-8, 49, 3), (8, 54, 13), 160, .18)
part('beak', smin(.3, path([(0, 52.2, fz(0, 52.2) - .2), (0, 51.9, fz(0, 52.2) + 1.8), (0, 51.2, fz(0, 52.2) + 3.0)], [1.35, 1.0, .25], .4)), (-3, 49, 7), (3, 55, 16), 240, .19, lambda p: S(51, 53, p[:, 1]))

# Bought with King's Coins (coins.js) rather than trade goods.
item('hat-crown', dict(gold=['#e0951a', '#ffe48a'], velvet=['#8f1530', '#d8395a'], fur=['#e9e2d6', '#ffffff'], spot=['#2b2430', '#2b2430'], ruby=['#d01f3c', '#ff7f8c'], gem=['#1f7fd6', '#8fd4ff']))
at_ = lambda a, r, y: (np.sin(a) * r, y, np.cos(a) * r - .3)
eight = np.linspace(0, 2 * np.pi, 8, endpoint=False)
part('velvet', above(smin(1.5, off(skull, 1.5), ell((0, 53.6, -.3), (8.2, 6.4, 8.0))), 1.5), HL, (13, 63, 13), 900, .34, lambda p: S(50, 60, p[:, 1]))
part('gold', union(strip(2.7, 1.4, 5.0), *[path([at_(a, 10.6, 51.4), at_(a, 11.4, 54.6), at_(a, 12.2, 58.4)], [2.3, 1.5, .5], .7) for a in eight], *[ball_(at_(a, 12.3, 59.2), 1.15) for a in eight], *[ball_(at_(a + np.pi / 8, 11.2, 54.4), .7) for a in eight]), (-15, 44, -15), (15, 62, 15), 3400, .27, lambda p: S(48, 59, p[:, 1]))
part('fur', lambda p: strip(3.3, -1.0, 1.7)(p) - .2 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 28 + p[:, 1] * 1.5), (-15, 42, -15), (15, 55, 15), 1700, .3, lambda p: .5 + .5 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 28 + p[:, 1] * 1.5))
rim_ = strip(3.45, -1.0, 1.7)
part('spot', both(off(rim_, .14), lambda p: np.hypot((((np.arctan2(p[:, 0], p[:, 2]) / (2 * np.pi) * 14) % 1) - .5) * 5.2, (p[:, 1] - line(p) - .35) * .8) - .62, .1), (-15, 42, -15), (15, 55, 15), 500, .2)
part('ruby', union(*[ell(at_(a, 11.6, 51.9 + .17 * (np.cos(a) * 11.6)), (1.25, 1.45, 1.25)) for a in eight[::2]], ball_((0, 60.6, -.3), 1.0)), (-15, 45, -15), (15, 63, 15), 420, .22, wave)
part('gem', union(*[ell(at_(a, 11.6, 51.9 + .17 * (np.cos(a) * 11.6)), (1.05, 1.2, 1.05)) for a in eight[1::2]]), (-15, 45, -15), (15, 56, 15), 360, .22, wave)

item('hat-jester', dict(plum=['#5b2a8c', '#9a63cf'], lime=['#5f9e2e', '#b6dd62'], band=['#e0951a', '#ffe08a'], bell=['#f0b429', '#fff0a8'], slot=['#4a2c0a', '#4a2c0a']))
cap3 = above(smin(1.6, off(skull, 1.7), ell((0, 53.0, -.3), (8.4, 5.6, 8.2))))
arm3 = lambda s: path([(s * 4.5, 54.4, -.3), (s * 9.6, 59.4, -.3), (s * 15.2, 58.8, .4), (s * 17.8, 53.2, 1.0)], [4.6, 3.4, 2.2, .9], 1.4)
back3 = path([(0, 55.0, -3.5), (0, 60.6, -8.0), (0, 59.4, -13.4), (0, 53.6, -15.6)], [4.6, 3.4, 2.2, .9], 1.4)
half = lambda p: p[:, 0]
part('plum', smin(1.2, both(cap3, lambda p: -half(p) - .02, .05), arm3(1)), (-3, 43, -13), (21, 66, 13), 1700, .33, lambda p: S(48, 61, p[:, 1]))
part('lime', smin(1.2, both(cap3, lambda p: half(p) - .02, .05), arm3(-1)), (-21, 43, -13), (3, 66, 13), 1700, .33, lambda p: S(48, 61, p[:, 1]))
part('plum', back3, (-6, 48, -19), (6, 66, 0), 800, .33, lambda p: S(50, 61, p[:, 1]))
def zig(p): a = np.arctan2(p[:, 0], p[:, 2]) / (2 * np.pi) * 10; return line(p) + 2.7 - 2.4 * np.abs((a % 1) - .5) * 2
part('band', union(strip(2.6, -.6, 1.3), both(off(skull, 2.35), lambda p: np.maximum(p[:, 1] - zig(p) - 1.2, line(p) - .4 - p[:, 1]), .15)), HL, HH, 1500, .27, wave)
ends3 = [(18.4, 51.2, 1.1), (-18.4, 51.2, 1.1), (0, 51.6, -16.1)]
part('bell', union(*[ball_(c, 1.75) for c in ends3], *[hoop(c, 1.75, .28, 1) for c in ends3]), (-21, 48, -19), (21, 55, 4), 800, .24, lambda p: S(49, 53, p[:, 1]))
part('slot', union(*[box((c[0], c[1] - 1.1, c[2]), (1.35, .75, .22), .1) for c in ends3], *[box((c[0], c[1] - 1.1, c[2]), (.22, .75, 1.9), .1) for c in ends3]), (-21, 48, -19), (21, 52, 4), 300, .16)

# ---------- for finishing a collection of artifacts (artifacts.js) ----------
item('pack-creel', dict(wicker=['#a8743c', '#e3b878'], leather=['#6b3f22', '#9a6236'], brass=['#e9b23c', '#ffe08a'], fish=['#5f9fb8', '#d5f0f2'], fin=['#e8784a', '#ffb27a'], rod=['#4a2f1b', '#8a5a34'], cork=['#d9b27c', '#f0d6a8'], red=['#c8322b', '#f0705a'], white=['#fffaf0', '#fffaf0']))
creel_ = smin(.8, box((0, 23.6, -11.6), (6.6, 5.6, 4.0), 2.2), box((0, 19.6, -11.4), (5.6, 2.2, 3.5), 1.6))
wick = lambda p: np.sin(p[:, 0] * 2.6 + p[:, 2] * 1.1) * np.sin(p[:, 1] * np.pi / 1.25)
pack('wicker', lambda p: creel_(p) - .26 * wick(p), (-9, 15, -18), (9, 31, -6), 2600, .27, lambda p: .5 + .5 * wick(p))
pack('leather', union(both(off(box((0, 23.6, -11.6), (6.6, 5.6, 4.0), 2.2), .55), lambda p: 27.6 - p[:, 1], .3), box((0, 25.6, -15.9), (1.1, 3.6, .45), .3), both(off(creel_, .42), lambda p: np.abs(np.abs(p[:, 0]) - 4.4) - .55, .1)), (-9, 15, -18), (9, 31, -6), 1500, .28, lambda p: S(18, 30, p[:, 1]))
pack('brass', union(box((0, 23.2, -16.3), (.95, .75, .35), .25), *[ball_((x, 26.6, -15.7), .42) for x in (-4.4, 4.4)]), (-6, 21, -18), (6, 28, -14), 260, .17, wave)
tail_ = lambda p: smin(.6, path([(2.4, 28.6, -11.6), (3.0, 32.4, -11.8), (3.6, 35.0, -12.0)], [2.5, 1.9, .95], .6), turn(union(ell((1.7, 1.5, 0), (1.35, 2.7, .5)), ell((-1.7, 1.5, 0), (1.35, 2.7, .5))), (3.8, 36.2, -12.0), 0, 0, -.12))(p)
pack('fish', tail_, (-2, 27, -16), (9, 42, -8), 900, .24, lambda p: S(-10.5, -13.5, p[:, 2]))
pack('fin', turn(ell((0, 0, 0), (.4, 1.9, 1.3)), (5.4, 32.2, -11.8), 0, 0, -.5), (2, 28, -15), (9, 36, -8), 160, .2)
pack('rod', path([(-6.8, 17.0, -12.6), (-7.2, 32.0, -12.8), (-8.4, 46.0, -13.4), (-10.6, 55.0, -14.2)], [.62, .5, .34, .16], .3), (-13, 15, -17), (-4, 57, -9), 420, .2, lambda p: S(20, 52, p[:, 1]))
pack('cork', cap((-6.75, 17.6, -12.6), (-6.95, 23.2, -12.7), .98), (-9, 15, -15), (-4, 26, -10), 200, .22, wave)
pack('red', both(ball_((-10.9, 47.0, -14.3), 1.5), lambda p: 47.0 - p[:, 1], .1), (-13, 44, -17), (-8, 50, -12), 160, .18); pack('white', both(ball_((-10.9, 47.0, -14.3), 1.5), lambda p: p[:, 1] - 47.0, .1), (-13, 44, -17), (-8, 50, -12), 160, .18)

item('pack-explorer', dict(canvas=['#6f7f4a', '#a3b173'], flap=['#54632f', '#7f8f4d'], leather=['#6b3f22', '#a06a3a'], roll=['#b8492f', '#e0774f'], rope=['#cfae74', '#f0dcae'], brass=['#d99a2b', '#ffe08a'], tube=['#7a2f2a', '#b05246'], glass=['#8fd6e8', '#e0f8ff'], glow=['#ffd34d', '#fff3b8'], iron=['#3a3f47', '#6b7480']))
bag_ = box((0, 24.4, -11.4), (5.7, 6.0, 3.5), 1.8)
pack('canvas', smin(.4, bag_, sides(box((6.1, 21.8, -11.2), (1.5, 2.8, 2.3), 1.0)), box((0, 21.6, -15.2), (3.4, 2.6, 1.2), .9)), (-10, 16, -18), (10, 32, -6), 1500, .32, lambda p: S(18, 31, p[:, 1]))
pack('flap', union(both(off(bag_, .5), lambda p: (26.2 + .05 * p[:, 0] ** 2) - p[:, 1], .3), both(off(box((0, 21.6, -15.2), (3.4, 2.6, 1.2), .9), .35), lambda p: 22.6 - p[:, 1], .2)), (-8, 20, -18), (8, 33, -6), 900, .29, lambda p: S(31, 24, p[:, 1]))
pack('leather', union(*[box((x, 24.6, -15.3), (.6, 3.4, .4), .25) for x in (-3.9, 3.9)], *[both(off(cap((-8.2, 32.6, -11.8), (8.2, 32.6, -11.8), 2.5), .22), lambda p, x=x: np.abs(p[:, 0] - x) - .6, .1) for x in (-4.4, 4.4)]), (-9, 20, -18), (9, 37, -7), 900, .25)
roll2 = both(cap((-9.4, 32.6, -11.8), (9.4, 32.6, -11.8), 2.5), lambda p: np.abs(p[:, 0]) - 8.6, .35)
curl_ = lambda p: np.sin(np.hypot(p[:, 1] - 32.6, p[:, 2] + 11.8) * 5.2 - np.arctan2(p[:, 1] - 32.6, p[:, 2] + 11.8)) * (np.abs(p[:, 0]) > 8.2)
pack('roll', lambda p: roll2(p) + .15 * curl_(p), (-10, 29, -16), (10, 36, -8), 1300, .27, lambda p: .5 + .5 * np.sin(p[:, 0] * 2.4))
pack('brass', union(*[box((x, 22.6, -15.75), (.85, .6, .25), .2) for x in (-3.9, 3.9)], hoop((0, 0, 0), .1, .05, 1), cap((8.2, 34.2, -14.6), (9.4, 39.8, -14.8), 1.5), cap((8.05, 33.4, -14.6), (8.2, 34.2, -14.6), 1.75)), (-6, 21, -18), (12, 43, -10), 600, .22, lambda p: S(34, 40, p[:, 1]))
pack('tube', cap((6.6, 26.0, -14.4), (8.0, 33.4, -14.6), 1.35), (4, 23, -18), (11, 36, -11), 320, .24, lambda p: .5 + .5 * np.sin(p[:, 1] * 2))
pack('glass', ell((9.65, 41.1, -14.85), (1.25, .5, 1.25)), (7, 39, -18), (12, 43, -12), 120, .18)
coil = union(*[turn(hoop((0, 0, 0), 2.7, .5, 1), (0, 20.9 + d, -17.1 - abs(d) * .2), 0, np.pi / 2 - .12 * i) for i, d in enumerate((-.25, .25))], box((0, 23.6, -17.2), (.55, 1.0, .7), .25))
pack('rope', coil, (-5, 16, -20), (5, 26, -15), 900, .2, lambda p: .5 + .5 * np.sin(np.arctan2(p[:, 1] - 20.9, p[:, 0]) * 14))
L_ = (-8.6, 21.0, -13.4)
pack('glow', cap((L_[0], L_[1] - .9, L_[2]), (L_[0], L_[1] + .9, L_[2]), 1.15), (-11, 18, -16), (-6, 24, -11), 160, .2)
pack('iron', union(tub((L_[0], L_[1] - 2.3, L_[2]), .55, 1.75, 1.6, 1, .2), tub((L_[0], L_[1] + 2.3, L_[2]), .6, 1.7, .8, 1, .2), *[cap((L_[0] + 1.35 * np.cos(a), L_[1] - 2.2, L_[2] + 1.35 * np.sin(a)), (L_[0] + 1.35 * np.cos(a), L_[1] + 2.2, L_[2] + 1.35 * np.sin(a)), .2) for a in np.linspace(0, 2 * np.pi, 4, endpoint=False) + .8], path([(L_[0], L_[1] + 2.8, L_[2]), (L_[0] + .5, L_[1] + 4.6, L_[2] + .2), (L_[0] + 1.6, L_[1] + 5.6, L_[2] + .6)], [.25, .25, .25], .1)), (-11, 17, -16), (-5, 28, -11), 520, .17)

item('hat-straw', dict(straw=['#d19a32', '#f7dd8c'], ribbon=['#a92a26', '#e0584a'], ear=['#c98512', '#ffd873'], stalk=['#a98a35', '#e0c670'], petal=['#cf2f28', '#f2664f'], eye=['#2b2430', '#2b2430']))
shade_y = lambda p: 48.9 - .012 * np.maximum(np.hypot(p[:, 0], p[:, 2] + .3) - 9, 0) ** 2 + .22 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 5 + .6) * S(9, 17, np.hypot(p[:, 0], p[:, 2])) + .04 * p[:, 2]
top2 = tub((0, 52.4, -.5), 4.6, 10.2, 8.8, 1.02, 3.0)
weave2 = lambda p: np.sin(np.arctan2(p[:, 2] + .5, p[:, 0]) * 32) * np.sin(np.where(p[:, 1] > 50.2, p[:, 1] * 3.6, np.hypot(p[:, 0], p[:, 2]) * 3.0))
def brim2(p): a, b = np.abs(p[:, 1] - shade_y(p)) * .9, np.hypot(p[:, 0] / 1.02, p[:, 2] + .3) - 17.2 - .25 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 40); return np.hypot(a, np.maximum(b, 0)) - .6
part('straw', lambda p: smin(.5, top2, brim2)(p) - .1 * weave2(p), (-20, 44, -20), (20, 59, 20), 4200, .3, lambda p: .5 + .5 * weave2(p))
part('ribbon', both(off(top2, .32), lambda p: np.abs(p[:, 1] - 50.9) - 1.15, .15), HL, HH, 700, .29, wave)
ears = [((9.4, 50.6, 4.2), .5, -.25), ((10.2, 50.6, 2.4), .15, -.42), ((10.4, 50.6, .4), -.2, -.6)]
part('stalk', union(*[turn(cap((0, -1, 0), (0, 5, 0), .24), o, 0, t, r) for o, t, r in ears]), (6, 47, -6), (18, 60, 10), 260, .17)
part('ear', union(*[turn(union(*[turn(ell((0, .7, 0), (.42, .95, .42)), (.42 * np.cos(k * 2.1), 4.4 + k * .62, .42 * np.sin(k * 2.1)), 0, .25 * np.sin(k * 2.1), -.25 * np.cos(k * 2.1)) for k in range(7)]), o, 0, t, r) for o, t, r in ears]), (6, 50, -8), (20, 64, 12), 1300, .17, lambda p: S(54, 60, p[:, 1]))
part('petal', turn(union(*[ell((1.25 * np.cos(a), 1.25 * np.sin(a), .1), (1.25, 1.25, .45)) for a in np.linspace(0, 2 * np.pi, 4, endpoint=False) + .5]), (8.2, 51.0, 6.6), .85, -.1), (4, 47, 2), (13, 55, 11), 500, .2, lambda p: wave(p) * .8); part('eye', turn(ell((0, 0, .5), (.7, .7, .5)), (8.2, 51.0, 6.6), .85, -.1), (6, 49, 5), (11, 53, 9), 120, .14)

item('hat-knight', dict(steel=['#7f8d9b', '#dde6ed'], edge=['#d99a2b', '#ffe08a'], slot=['#23262b', '#23262b'], plume=['#a51f2a', '#f0604f']), True)
bowl2 = smin(1.6, off(skull, 1.9), ell((0, 52.6, -.8), (6.6, 5.4, 7.0)), tub((0, 38.6, -2.0), 5.2, 8.6, 9.0, .95, 1.4))
gap_ = smin(.8, ell((0, 42.6, 9), (6.9, 6.4, 8.6)), box((0, 36, 8), (5.0, 7, 8), 1.2))
shell_ = cut(cut(bowl2, off(head, .5), .3), gap_, .3)
part('steel', shell_, (-13, 31, -13), (13, 60, 12), 2300, .33, lambda p: np.clip(S(38, 57, p[:, 1]) * .8 + .2 * wave(p), 0, 1))
part('edge', union(both(off(bowl2, .45), lambda p: np.abs(gap_(p) - .45) - .6, .15), both(off(bowl2, .4), lambda p: np.maximum(np.abs(p[:, 0]) - .8, 49.5 - p[:, 1]), .15), both(off(bowl2, .4), lambda p: np.abs(p[:, 1] - 34.3) - .7, .15)), (-13, 31, -13), (13, 60, 13), 2000, .27, lambda p: S(36, 56, p[:, 1]))
vis_ = both(cut(off(bowl2, 1.5), off(bowl2, .5), .15), lambda p: np.maximum(np.maximum(49.2 + .1 * np.abs(p[:, 0]) - p[:, 1], p[:, 1] - 54.4), 1.0 - p[:, 2]), .3)
part('steel', vis_, (-13, 46, -2), (13, 58, 14), 1100, .26, lambda p: S(49, 54, p[:, 1]))
part('slot', both(off(bowl2, 1.62), lambda p: np.maximum(np.maximum(np.abs(p[:, 1] - 51.9) - .42, 2 - p[:, 2]), np.maximum(np.abs(p[:, 0]) - 6.4, .7 - np.abs(p[:, 0]))), .08), (-9, 50, 0), (9, 54, 14), 420, .19)
part('edge', sides(ball_((10.6, 49.6, .9), 1.25)), (-13, 47, -2), (13, 52, 4), 220, .22)
plm = lambda p: smin(1.0, path([(0, 57.6, -.6), (0, 61.8, -1.6), (0, 64.6, -5.0), (0, 63.4, -9.6), (0, 58.6, -13.2), (0, 53.4, -14.6)], [1.1, 1.9, 2.5, 2.7, 2.2, .7], 1.2))(p) - .22 * np.sin(p[:, 2] * 3.2 + p[:, 1] * 2.4 + np.abs(p[:, 0]) * 1.5)
part('plume', plm, (-5, 50, -19), (5, 69, 3), 1900, .28, lambda p: .5 + .5 * np.sin(p[:, 2] * 3.2 + p[:, 1] * 2.4))
part('edge', tub((0, 57.9, -.7), .9, 1.6, 1.2, 1, .3), (-3, 56, -4), (3, 60, 2), 160, .2)

item('hat-leaf', dict(vine=['#6b4a28', '#a8784a'], leaf=['#3f7a2c', '#a5d46a'], leaf2=['#6a9a2f', '#d4e27c'], gold=['#d98a1c', '#ffd873'], berry=['#c8322b', '#ff8a70']))
ringy = lambda p, a: line(p) + 1.4
part('vine', union(*[path([(np.sin(a) * 10.7, 48.7 + .17 * np.cos(a) * 10.4 + s * .55 * np.sin(a * 6), np.cos(a) * 10.4 - .3) for a in np.linspace(0, 2 * np.pi, 25)], [.55] * 25, .2) for s in (-1, 1)]), HL, HH, 1500, .26, wave)
def lf(a, up, lean, z): # one leaf on the ring, a round from the front
    b_ = V(np.sin(a) * 10.9, 48.7 + .17 * np.cos(a) * 10.6, np.cos(a) * 10.6 - .3)
    one = smin(.3, ell((0, 2.3 * z, 0), (1.35 * z, 2.5 * z, .34)), cap((0, 3.4 * z, 0), (0, 5.0 * z, .1), .7 * z, .12))
    vein = lambda p: one(p) + .13 * np.exp(-(p[:, 0] / .16) ** 2)
    return turn(vein, tuple(b_), a, up, lean)
big = np.linspace(0, 2 * np.pi, 14, endpoint=False)
part('leaf', union(*[lf(a, .32, .5 * (-1) ** i, 1.35 - .2 * (np.cos(a) < 0)) for i, a in enumerate(big)]), (-17, 43, -17), (17, 61, 17), 3400, .24, lambda p: S(48, 56, p[:, 1]))
part('leaf2', union(*[lf(a + .22, .75, .9 * (-1) ** (i + 1), 1.0) for i, a in enumerate(big)]), (-18, 43, -18), (18, 59, 18), 2600, .23, lambda p: S(48, 54, p[:, 1]))
part('gold', union(turn(ell((0, -.7, 0), (1.15, 1.6, 1.15)), (0, 50.6, 11.6), 0, -.2)), (-3, 47, 9), (3, 54, 15), 220, .18, wave)
part('vine', turn(both(ell((0, .3, 0), (1.45, 1.1, 1.45)), lambda p: -p[:, 1] - .1, .1), (0, 50.7, 11.6), 0, -.2), (-3, 49, 9), (3, 54, 15), 180, .18)
part('berry', union(*[ball_((np.sin(a) * 11.7, 49.6 + .17 * np.cos(a) * 11, np.cos(a) * 11.3 - .3), .85) for a in (.32, .46, -.32, -.46, 1.6, -1.6, 2.6, -2.6)]), (-15, 44, -14), (15, 54, 14), 420, .2, wave)

item('hat-ringmaster', dict(silk=['#23232e', '#5b5b74'], band=['#a31f2c', '#e0494a'], gold=['#e0951a', '#ffe48a'], card=['#fff6df', '#ffffff']))
tall = tub((0, 57.6, -.6), 9.2, 9.6, 10.9, 1.02, 1.0)
tall = cut(tall, lambda p: np.hypot(np.hypot(p[:, 0], (p[:, 2] + .6)) / 1, 0) * 0 + np.maximum(np.hypot(p[:, 0], (p[:, 2] + .6) / 1.02) - 9.2, 66.2 - p[:, 1]), .3)
curl2 = lambda p: 48.9 + .055 * np.maximum(np.abs(p[:, 0]) - 8.5, 0) ** 2 - .006 * p[:, 2] ** 2 + .05 * p[:, 2]
def brim3(p): a, b = np.abs(p[:, 1] - curl2(p)) * .85, np.hypot(p[:, 0] / 1.02, p[:, 2] + .3) - 14.8; return np.hypot(a, np.maximum(b, 0)) - .65
part('silk', smin(.6, tall, brim3), (-18, 44, -18), (18, 69, 18), 3600, .32, lambda p: np.clip(S(.55, 1, np.cos(np.arctan2(p[:, 0], p[:, 2]) - .7)) * .8 + S(13, 15.5, np.hypot(p[:, 0], p[:, 2])) * .5, 0, 1))
part('band', both(off(tall, .32), lambda p: np.abs(p[:, 1] - 51.9) - 1.9, .15), HL, HH, 700, .3, wave)
part('gold', union(both(off(tall, .5), lambda p: np.abs(np.abs(p[:, 1] - 51.9) - 2.0) - .3, .1), lambda p: np.hypot(np.hypot(p[:, 0] / 1.02, p[:, 2] + .3) - 15.0, p[:, 1] - curl2(p)) - .75), (-18, 44, -18), (18, 56, 18), 2200, .26, wave)
star6 = both(union(*[cap((0, 0, 0), (2.5 * np.sin(a), 2.5 * np.cos(a), 0), 1.15, .15) for a in np.linspace(0, 2 * np.pi, 5, endpoint=False)]), lambda p: np.abs(p[:, 2]) - .5, .15)
part('gold', turn(star6, (0, 52.2, 10.0), 0, .03), (-4, 48, 8), (4, 57, 12), 320, .17, wave)
part('card', turn(box((0, 2.6, 0), (1.9, 2.9, .22), .2), (8.6, 52.2, 5.6), 1.0, -.1, -.22), (4, 49, 1), (14, 61, 11), 180, .2)

# ---------- seasons (js/seasons.js) ----------
item('hat-bobble', dict(knit=['#2f6fa8', '#6fb4e0'], cuff=['#e9f1f7', '#ffffff'], band=['#dcebf5', '#ffffff'], fluff=['#dbe7f0', '#ffffff']))
beanie = smin(1.4, off(both(off(skull, 1.3), lambda p: 49.4 - p[:, 1] + .05 * p[:, 2], .3), .1), tub((0, 55.4, -1.0), 4.4, 10.0, 6.4, 1.0, 3.6))
ribs = lambda p, n=30: np.sin(np.arctan2(p[:, 2] + .8, p[:, 0]) * n)
part('knit', lambda p: beanie(p) - .16 * ribs(p), (-15, 45, -15), (15, 66, 14), 2800, .3, lambda p: .5 + .5 * ribs(p))
part('band', both(off(beanie, .28), lambda p: np.abs(p[:, 1] - 55.2 - .7 * np.abs(((np.arctan2(p[:, 0], p[:, 2]) / (2 * np.pi) * 12) % 1) - .5) * 4 + .7) - .6, .15), (-15, 50, -15), (15, 60, 14), 900, .26, wave)
part('cuff', lambda p: both(off(beanie, 1.25), lambda q: np.abs(q[:, 1] - 50.6 + .04 * q[:, 2]) - 1.7, .8)(p) - .2 * ribs(p, 26), (-16, 45, -16), (16, 56, 15), 2200, .3, lambda p: .5 + .5 * ribs(p, 26))
part('fluff', lambda p: ball_((0, 63.2, -1.2), 3.5)(p) - .32 * np.sin(p[:, 0] * 3.1) * np.sin(p[:, 1] * 3.3) * np.sin(p[:, 2] * 3.2), (-6, 57, -7), (6, 70, 5), 1300, .27, lambda p: S(60, 66, p[:, 1]))

# ---------- write them out ----------
os.makedirs(os.path.join(HERE, '..', 'assets', 'chars', 'gear'), exist_ok=True)
for name, it in ITEMS.items():
    if only and name not in only: continue
    out.clear(); buf = bytearray(); fs = union(*[q['f'] for q in it['parts']]); all_ = lambda p: np.minimum(fs(p), person(p))
    for q in it['parts']:
        v, n, t, mx = q['raw'] if 'raw' in q else (*mesh(q), None)      # a stone keeps its flat faces
        emit(q['name'], q['slot'], v, n, t, np.maximum(shade(v, n, all_), .8) if 'raw' in q else shade(v, n, all_), mx if mx is not None else np.clip(q['mix'](v), 0, 1) if q['mix'] else np.zeros(len(v)), rigid('head') if name.startswith('hat') else body, None)
    def put(a):
        while len(buf) % 4: buf.append(0)
        at = len(buf); buf.extend(a.tobytes()); return at
    meta = dict(scale=400, paint=it['paint'], **({'covers': 1} if it['covers'] else {}), parts=[dict(name=q['name'], slot=q['slot'], n=len(q['v']), t=len(q['t']) * 3,
        at=[put(np.round(q['v'] * 400).astype('<i2')), put(np.round(q['n'] * 127).astype('i1')), put(np.round(q['sh'].clip(0, 1) * 255).astype('u1')), put(np.round(q['mix'] * 255).astype('u1')), put(q['I'].astype('u1')), put(np.round(q['w'] * 255).astype('u1')), put(q['t'].astype('<u2'))]) for q in out])
    h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
    with open(os.path.join(HERE, '..', 'assets', 'chars', 'gear', name + pick('', '_f') + '.bin'), 'wb') as fh: fh.write(len(h).to_bytes(4, 'little') + h + buf)
    print(name, 'triangles', sum(len(q['t']) for q in out), 'KB', (len(h) + len(buf)) // 1024, flush=True)
