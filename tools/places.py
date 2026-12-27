#!/usr/bin/env python3
"""Makes the game's own copy of the real places that can be outposts, so phones don't have to ask the free map servers.

1. Download an OpenStreetMap extract, such as https://download.geofabrik.de/europe/united-kingdom-latest.osm.pbf
2. Install osmium-tool, then pick out what's needed (about 3 minutes):
   osmium tags-filter -o small.pbf united-kingdom-latest.osm.pbf nwr/leisure=park,playground,nature_reserve,common,bird_hide,marina \\
     nwr/landuse=allotments,village_green,recreation_ground,forest,orchard \\
     nwr/amenity=place_of_worship,fountain,library,pub,clock,community_centre,post_box,bench,townhall,theatre,arts_centre,marketplace,public_bookcase \\
     nwr/man_made=windmill,water_well,cross,survey_point,tower,water_tower,lighthouse,windpump,watermill,obelisk \\
     nwr/natural=wood,beach,peak,spring,cave_entrance nwr/water=pond nwr/waterway=lock_gate,weir,waterfall nwr/railway=station,halt \\
     nwr/historic nwr/megalith_type nwr/tourism n/booth n/memorial nwr/tower:type=clock n/natural=tree n/place n/highway n/barrier n/ford \\
     wr/wikipedia w/admin_level=2
   osmium tags-filter -o paths.pbf united-kingdom-latest.osm.pbf \\
     w/highway=footway,path,bridleway,cycleway,pedestrian,steps,track,living_street,residential,unclassified,tertiary,secondary,primary,road
   osmium tags-filter -o keepout.pbf united-kingdom-latest.osm.pbf wr/amenity=school,kindergarten,college,grave_yard,prison,crematorium \\
     wr/landuse=cemetery,military,quarry,education wr/aeroway=aerodrome wr/military
3. pip install osmium, then: python3 tools/places.py small.pbf paths.pbf keepout.pbf   (several minutes)

It writes places/index.json (which squares are covered, and which of those have nothing in), places/towns.json (cities, towns and villages) and places/<y>_<x>.json, one for each square of SQ_LAT by SQ_LNG degrees.
Each place is [kind of record and number, lat, lng, tags]. js/places.js turns those into outposts in just the same way as an answer
from the map servers, so what counts as a place here (wanted) must match the question in lookUp there.
Places with a fifth thing, how they look, are extra kinds that only our own copy has (extra). A sixth, 1, marks one that only fills a gap
where there would otherwise be a wild spot. All of those are picked here, once, so that every phone has the same ones.
Map data (c) OpenStreetMap contributors, ODbL.
"""
import collections, hashlib, json, math, os, re, shutil, sys
from concurrent import futures
import osmium

SQ_LAT, SQ_LNG = 0.1, 0.15
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'places')
# The tags the game looks at. Everything else is left out.
KEEP = ['leisure', 'landuse', 'natural', 'water', 'amenity', 'historic', 'tourism', 'artwork_type', 'man_made', 'memorial', 'booth', 'information',
        'tower:type', 'building', 'religion', 'name', 'wikimedia_commons', 'wikidata', 'wikipedia', 'image']
LOOK = ['leisure', 'landuse', 'amenity', 'historic', 'tourism', 'man_made', 'natural', 'booth', 'memorial', 'tower:type', 'building']


def wanted(kind, t):
    g = t.get
    if (g('leisure') in ('park', 'playground') or g('landuse') == 'allotments' or g('man_made') in ('windmill', 'water_well') or g('tower:type') == 'clock'
            or g('amenity') in ('place_of_worship', 'fountain', 'library', 'pub', 'clock', 'community_centre')
            or (g('natural') == 'water' and g('water') == 'pond') or g('tourism') in ('museum', 'gallery', 'attraction')):
        return True
    if kind != 'n':
        return bool(g('building') and g('wikipedia'))
    return bool(re.search('memorial|monument', g('historic', '')) or g('historic') in ('wayside_cross', 'market_cross', 'well')
                or g('tourism') in ('artwork', 'viewpoint') or (g('tourism') == 'information' and g('information') == 'board')
                or (g('amenity') == 'bench' and g('memorial')) or g('amenity') == 'post_box' or re.match('K[0-9]', g('booth', ''))
                or g('memorial') in ('plaque', 'blue_plaque') or g('man_made') == 'cross'
                or (g('natural') == 'tree' and (g('name') or re.search('natural_monument|landmark', g('denotation', '')))))


def square(y, x):
    return math.floor(y / SQ_LAT), math.floor(x / SQ_LNG)


def tags_of(o):
    return {t.k: t.v for t in o.tags}


PHOTO = ['name', 'wikimedia_commons', 'wikidata', 'wikipedia', 'image']
# Extra kinds of place, the first ones winning where two are too close: how far apart two of the same kind must be, in metres.
EXTRA = {'castle': 150, 'lighthouse': 60, 'ancient': 200, 'ruin': 120, 'theatre': 60, 'townhall': 60, 'station': 300, 'windmill': 60, 'mill': 60, 'monument': 60,
         'tower': 60, 'cave': 100, 'waterfall': 100, 'hide': 100, 'reserve': 400, 'trig': 60, 'hill': 300, 'books': 60, 'marina': 200, 'beach': 400, 'lock': 250,
         'weir': 250, 'ford': 150, 'milestone': 60, 'picnic': 100, 'spring': 100, 'green': 200, 'wood': 400, 'orchard': 200, 'sign': 150}
FILL = ['stile', 'gate', 'bench', 'orchard', 'wood']  # for gaps, best first
EDGE = {'wood', 'orchard', 'reserve', 'green', 'beach'}  # big things: put where a public path or road meets them, if there is one
GAP = 300  # what a wild spot keeps from a real place (generated in js/places.js)


def extra(kind, t):
    """The look of an extra kind of place, and whether it's only for gaps. None if it isn't one. Graves are left out on purpose."""
    g = t.get
    if g('access') in ('private', 'no') or g('disused') == 'yes' or g('abandoned') == 'yes': return None
    named, h, m, n = bool(g('name')), g('historic'), g('man_made'), g('natural')
    if g('landuse') == 'cemetery' or g('amenity') == 'grave_yard' or h == 'tomb': return None
    if g('leisure') == 'bird_hide': return 'hide', 0
    if g('megalith_type') or (h in ('archaeological_site', 'stone_circle', 'standing_stone') and named): return 'ancient', 0
    if h in ('castle', 'fort', 'city_gate') and named: return 'castle', 0
    if h in ('ruins', 'monastery', 'abbey') and named: return 'ruin', 0
    if h in ('milestone', 'boundary_stone') or g('highway') == 'milestone': return 'milestone', 0
    if m == 'survey_point': return 'trig', 0
    if m == 'lighthouse': return 'lighthouse', 0
    if m == 'windpump': return 'windmill', 0
    if m == 'watermill': return 'mill', 0
    if m == 'obelisk': return 'monument', 0
    if m == 'water_tower' or (m == 'tower' and (named or g('tower:type') == 'observation') and g('tower:type', 'observation') in ('observation', 'watchtower', 'defensive', 'bell_tower')): return 'tower', 0
    if n == 'peak' and named: return 'hill', 0
    if n == 'spring': return 'spring', 0
    if n == 'cave_entrance': return 'cave', 0
    if n == 'beach' and named: return 'beach', 0
    if g('waterway') == 'waterfall' : return 'waterfall', 0
    if g('waterway') == 'weir': return 'weir', 0
    if g('waterway') == 'lock_gate': return 'lock', 0
    if g('ford') == 'yes' and kind == 'n': return 'ford', 0
    if g('leisure') == 'marina': return 'marina', 0
    if g('railway') in ('station', 'halt'): return 'station', 0
    if g('amenity') == 'townhall': return 'townhall', 0
    if g('amenity') in ('theatre', 'arts_centre') and named: return 'theatre', 0
    if g('amenity') == 'public_bookcase': return 'books', 0
    if g('tourism') == 'picnic_site': return 'picnic', 0
    if g('tourism') == 'information' and g('information') == 'guidepost': return 'sign', 0
    if g('leisure') == 'nature_reserve' and named: return 'reserve', 0
    if g('leisure') == 'common' or g('landuse') in ('village_green', 'recreation_ground'): return 'green', 0
    if n == 'wood' or g('landuse') == 'forest': return 'wood', int(not named)
    if g('landuse') == 'orchard': return 'orchard', int(not named)
    if g('barrier') == 'stile': return 'stile', 1
    if g('barrier') == 'kissing_gate': return 'gate', 1
    if g('amenity') == 'bench': return 'bench', 1
    return None


# Names that give away a school, a burial ground or somewhere shut, when the map's other details don't.
SHUT = re.compile(r"school|academy|college|kindergarten|\bnursery\b|cemeter|graveyard|churchyard|burial ground|crematori|prison|hospital|air traffic|shooting", re.I)


class Grounds:
    """Grounds that no extra place may be in: schools, cemeteries, prisons, military land, quarries and airfields."""
    def __init__(self): self.sq = {}
    def read(self, src):
        for a in osmium.FileProcessor(src).with_areas():
            if not a.is_area(): continue
            t = a.tags
            if not (t.get('amenity') in ('school', 'kindergarten', 'college', 'grave_yard', 'prison', 'crematorium') or t.get('landuse') in ('cemetery', 'military', 'quarry', 'education')
                    or t.get('aeroway') == 'aerodrome' or t.get('military')): continue
            for ring in a.outer_rings():
                c = [(n.lat, n.lon) for n in ring]; ys, xs = [q[0] for q in c], [q[1] for q in c]; b = (min(ys), min(xs), max(ys), max(xs))
                for i in range(int(b[0] // .01), int(b[2] // .01) + 1):
                    for j in range(int(b[1] // .01), int(b[3] // .01) + 1): self.sq.setdefault((i, j), []).append((b, c))
        return self
    def has(self, y, x):
        for b, c in self.sq.get((int(y // .01), int(x // .01)), ()):
            if b[0] <= y <= b[2] and b[1] <= x <= b[3]:
                inside = False
                for (p, q), (u, v) in zip(c, c[1:]):
                    if (p > y) != (u > y) and x < (v - q) * (y - p) / (u - p) + q: inside = not inside
                if inside: return True
        return False


class Paths:
    """Where the public can walk, as a grid of about 40 m, so anything in a marked bit is within reach of a path or road."""
    H, W = 278, 260  # bits across a square
    def __init__(self): self.sq = {}
    def at(self, y, x):
        a, b = y / SQ_LAT, x / SQ_LNG; i, j = math.floor(a), math.floor(b)
        return (i, j), int((a - i) * self.H) * self.W + int((b - j) * self.W)
    def add(self, y, x):
        k, n = self.at(y, x); q = self.sq.get(k)
        if q is None: q = self.sq[k] = bytearray(self.H * self.W)
        q[n] = 1
    def has(self, y, x): k, n = self.at(y, x); return k in self.sq and self.sq[k][n]
    def read(self, src):
        for w in osmium.FileProcessor(src, osmium.osm.NODE | osmium.osm.WAY).with_locations().with_filter(osmium.filter.KeyFilter('highway')):
            if not w.is_way(): continue
            t = w.tags
            if t.get('access') in ('private', 'no') and t.get('foot') not in ('yes', 'designated', 'permissive'): continue
            if t.get('foot') in ('no', 'private'): continue
            if t['highway'] == 'track' and t.get('foot') not in ('yes', 'designated', 'permissive') and not t.get('designation', '').startswith(('public', 'restricted', 'byway')): continue
            a = None
            for n in w.nodes:
                if not n.location.valid(): a = None; continue
                y, x = n.location.lat, n.location.lon
                if a:
                    k = int(max(abs(y - a[0]) / 0.0003, abs(x - a[1]) / 0.0005))
                    for i in range(1, k + 1): self.add(a[0] + (y - a[0]) * i / (k + 1), a[1] + (x - a[1]) * i / (k + 1))
                self.add(y, x); a = (y, x)
        return self


class Near:
    """What's been put on the map so far, for keeping things apart."""
    def __init__(self): self.m = {}
    def add(self, y, x, v=None): self.m.setdefault((int(y // .004), int(x // .006)), []).append((y, x, v))
    def within(self, y, x, r):
        a, b = int(y // .004), int(x // .006); ky, kx = 110540, 111320 * math.cos(math.radians(y)); i, j = math.ceil(r / (.004 * ky)), math.ceil(r / (.006 * kx))
        return [v for p in range(a - i, a + i + 1) for q in range(b - j, b + j + 1) for (c, d, v) in self.m.get((p, q), ()) if math.hypot((c - y) * ky, (d - x) * kx) < r]


def extras(src, paths, shut, places, half, before):
    """before: what filled gaps last time, which goes first, so an update moves as little as it can."""
    paths, shut = paths.result(), shut.result(); print('paths and grounds read', flush=True)
    rels, need, found = {}, {}, []
    keys = osmium.filter.KeyFilter(*LOOK, 'waterway', 'railway', 'barrier', 'ford', 'highway', 'megalith_type')
    for r in osmium.FileProcessor(src, osmium.osm.RELATION).with_filter(keys):
        t = tags_of(r); e = extra('r', t)
        if not e or wanted('r', t): continue
        rels[r.id] = (t, e, Box(), [])
        for m in r.members:
            if m.type == 'w' and m.role != 'inner': need.setdefault(m.ref, []).append(r.id)
    def spot(e, box, corners):
        """The middle, or for big things the corner nearest it that a path reaches. For gaps, nothing at all if none does."""
        y, x = box.mid()
        if e[0] not in EDGE or paths.has(y, x): return y, x
        c = [q for q in corners if paths.has(*q)]
        return min(c, key=lambda q: ((q[0] - y) ** 2 + ((q[1] - x) * .6) ** 2, q)) if c else None if e[1] else (y, x)
    for o in osmium.FileProcessor(src, osmium.osm.NODE | osmium.osm.WAY).with_locations().with_filter(osmium.filter.EmptyTagFilter().enable_for(osmium.osm.NODE)):
        if o.is_node():
            t = tags_of(o); e = extra('n', t)
            if e and not wanted('n', t): found.append((e, f'n{o.id}', o.location.lat, o.location.lon, t, 0))
            continue
        t = tags_of(o); e = extra('w', t); mine = need.get(o.id, ())
        if wanted('w', t): e = None
        if not e and not mine: continue
        box, c = Box(), []
        for n in o.nodes:
            if n.location.valid(): c.append((n.location.lat, n.location.lon)); box.add(*c[-1])
        if not c: continue
        for r in mine: rels[r][3].extend(c); rels[r][2].add(box.a, box.b); rels[r][2].add(box.c, box.d)
        if e: q = spot(e, box, c); q and found.append((e, f'w{o.id}', *q, t, box.size()))
    for i, (t, e, box, c) in rels.items():
        if box.mid(): q = spot(e, box, c); q and found.append((e, f'r{i}', *q, t, box.size()))
    n = len(found); found = [f for f in found if not (f[0][0] != 'hill' and SHUT.search(f[4].get('name', ''))) and not shut.has(f[2], f[3])]
    for f in found:
        if f[0][0] in ('stile', 'gate'): f[4].pop('name', None)  # mappers' own notes, mostly
    print(f'{n} found, {n - len(found)} left out for being in or named after a school, cemetery and so on', flush=True)
    order, near, same, out = list(EXTRA), Near(), {}, []
    for _, y, x, _ in places: near.add(y, x)
    num = lambda i: ('nwr'.index(i[0]), int(i[1:]))
    for (look, _), i, y, x, t, _ in sorted((f for f in found if not f[0][1]), key=lambda f: (order.index(f[0][0]), num(f[1]))):
        s = same.setdefault(look, Near())
        if square(y, x) in half or near.within(y, x, 80) or s.within(y, x, EXTRA[look]) or (t.get('name') and t['name'] in s.within(y, x, 1500)): continue
        near.add(y, x); s.add(y, x, t.get('name')); out.append([i, y, x, t, look])
    n = len(out)
    for (look, _), i, y, x, t, size in sorted((f for f in found if f[0][1]), key=lambda f: (f[1] not in before, FILL.index(f[0][0]), -min(f[5], 20000), num(f[1]))):
        if (look == 'wood' and size < 1200) or square(y, x) in half or near.within(y, x, GAP): continue
        near.add(y, x); out.append([i, y, x, t, look, 1])
    print(f'{n} extra places and {len(out) - n} to fill gaps', dict(collections.Counter(o[4] + ('*' if len(o) > 5 else '') for o in out)))
    return out


class Box:
    """The middle of the box round a shape, which is what the map servers give as its centre."""
    def __init__(self): self.a = self.b = 1e9; self.c = self.d = -1e9
    def add(self, y, x): self.a = min(self.a, y); self.b = min(self.b, x); self.c = max(self.c, y); self.d = max(self.d, x)
    def size(self): return (self.c - self.a) * 110540 * (self.d - self.b) * 111320 * math.cos(math.radians(self.a))
    def mid(self): return ((self.a + self.c) / 2, (self.b + self.d) / 2) if self.c > -1e9 else None


def main(src, paths, shut):
    pool = futures.ProcessPoolExecutor(2); paths, shut = pool.submit(Paths().read, paths), pool.submit(Grounds().read, shut)
    places, rels, need_ways, need_nodes = [], {}, {}, {}
    keys = osmium.filter.KeyFilter(*LOOK)
    # 1: relations, and which ways and nodes they're made of
    for r in osmium.FileProcessor(src, osmium.osm.RELATION).with_filter(keys):
        t = tags_of(r)
        if not wanted('r', t): continue
        rels[r.id] = (t, Box())
        for m in r.members:
            if m.type == 'w': need_ways.setdefault(m.ref, []).append(r.id)
            elif m.type == 'n': need_nodes.setdefault(m.ref, []).append(r.id)
    # 2: ways, and which nodes they're made of
    ways = {}
    def take(w, t):
        ways[w.id] = (t, Box())
        for n in w.nodes: need_nodes.setdefault(n.ref, []).append(-w.id)
    for w in osmium.FileProcessor(src, osmium.osm.WAY).with_filter(keys):
        t = tags_of(w)
        if wanted('w', t): take(w, t)
    left = [i for i in need_ways if i not in ways]
    if left:
        for w in osmium.FileProcessor(src, osmium.osm.WAY).with_filter(osmium.filter.IdFilter(left)): take(w, None)
    # A land border: squares by it are only half on this map, so they're left out and phones ask the map servers there.
    border = {}
    for w in osmium.FileProcessor(src, osmium.osm.WAY).with_filter(osmium.filter.TagFilter(('admin_level', '2'))):
        if w.tags.get('boundary') == 'administrative' and w.tags.get('maritime') != 'yes' and w.tags.get('natural') != 'coastline':
            border.update((n.ref, 1) for n in w.nodes)
    # 3: nodes: places themselves, towns, and corners of the shapes above
    covered, half, towns = set(), set(), []
    for n in osmium.FileProcessor(src, osmium.osm.NODE).with_filter(osmium.filter.EmptyTagFilter()):
        covered.add(square(n.location.lat, n.location.lon))
        t = tags_of(n)
        if t.get('place') in ('city', 'town', 'village') and t.get('name'):
            towns.append([t.get('name:en') or t['name'], round(n.location.lat, 5), round(n.location.lon, 5), int(t['place'] == 'village')])
        if wanted('n', t): places.append((f'n{n.id}', n.location.lat, n.location.lon, t))
    for n in osmium.FileProcessor(src, osmium.osm.NODE).with_filter(osmium.filter.IdFilter(need_nodes.keys())):
        for i in need_nodes[n.id]: (rels[i] if i > 0 else ways[-i])[1].add(n.location.lat, n.location.lon)
    if border:
        for n in osmium.FileProcessor(src, osmium.osm.NODE).with_filter(osmium.filter.IdFilter(border.keys())):
            y, x = square(n.location.lat, n.location.lon)
            half.update((y + i, x + j) for i in (-1, 0, 1) for j in (-1, 0, 1))
    for i, rs in need_ways.items():
        if i in ways and ways[i][1].mid():
            b = ways[i][1]
            for r in rs: rels[r][1].add(b.a, b.b); rels[r][1].add(b.c, b.d)
    for k, group in (('w', ways), ('r', rels)):
        for i, (t, b) in group.items():
            if t and b.mid(): places.append((f'{k}{i}', *b.mid(), t))

    before = set()
    for f in os.listdir(OUT) if os.path.isdir(OUT) else []:
        if f not in ('index.json', 'towns.json'): before.update(p[0] for p in json.load(open(os.path.join(OUT, f))) if len(p) > 5)
    print(len(places), 'places', flush=True)
    more = extras(src, paths, shut, places, half, before)
    squares = {}
    for i, y, x, t, *look in [*places, *more]:
        k = square(y, x)
        if k in half: continue
        covered.add(k)
        squares.setdefault('%d_%d' % k, []).append([i, round(y, 7), round(x, 7), {a: t[a] for a in (PHOTO if look else KEEP) if a in t}, *look])
    if os.path.isdir(OUT): shutil.rmtree(OUT)
    os.makedirs(OUT)
    for k, l in squares.items():
        l.sort(key=lambda p: (p[0][0], int(p[0][1:])))  # always the same order, so an update only changes what's new
        with open(os.path.join(OUT, k + '.json'), 'w') as f:
            f.write('[\n' + ',\n'.join(json.dumps(p, ensure_ascii=False, separators=(',', ':')) for p in l) + '\n]\n')
    # Empty squares only count next to one with something in: others are at sea, or a bit of the next country's coast.
    near = {(y + i, x + j) for y, x in (map(int, k.split('_')) for k in squares) for i in (-1, 0, 1) for j in (-1, 0, 1)}
    none = sorted('%d_%d' % c for c in (covered - half) & near if '%d_%d' % c not in squares)
    towns.sort()
    with open(os.path.join(OUT, 'towns.json'), 'w') as f:
        f.write('[\n' + ',\n'.join(json.dumps(t, ensure_ascii=False, separators=(',', ':')) for t in towns) + '\n]\n')
    with osmium.io.Reader(src) as rd: date = rd.header().get('osmosis_replication_timestamp', '')[:10]
    sums = hashlib.md5()  # changes whenever anything does, so phones don't keep old squares
    for f in sorted(os.listdir(OUT)): sums.update(open(os.path.join(OUT, f), 'rb').read())
    with open(os.path.join(OUT, 'index.json'), 'w') as f:
        json.dump({'v': sums.hexdigest()[:8], 'lat': SQ_LAT, 'lng': SQ_LNG, 'date': date, 'from': 'OpenStreetMap contributors, ODbL', 'squares': sorted(squares), 'none': none}, f, separators=(',', ':'))
    print(f'{len(places) + len(more)} places in {len(squares)} squares, {len(none)} empty ones, {len(half)} left out by a border, {len(towns)} towns, map from {date}')


if __name__ == '__main__': main(*sys.argv[1:4])
