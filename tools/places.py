#!/usr/bin/env python3
"""Makes the game's own copy of the real places that can be outposts, so phones don't have to ask the free map servers.

1. Download an OpenStreetMap extract, such as https://download.geofabrik.de/europe/united-kingdom-latest.osm.pbf
2. Shrink it to what's needed (about 2 minutes; without this, step 3 takes far longer). Install osmium-tool, then:
   osmium tags-filter -o small.pbf united-kingdom-latest.osm.pbf nwr/leisure=park,playground nwr/landuse=allotments \\
     nwr/amenity=place_of_worship,fountain,library,pub,clock,community_centre,post_box,bench nwr/man_made=windmill,water_well,cross \\
     nwr/water=pond nwr/historic nwr/tourism n/booth n/memorial nwr/tower:type=clock n/natural=tree n/place n/highway n/barrier \\
     wr/wikipedia w/admin_level=2
3. pip install osmium, then: python3 tools/places.py small.pbf

It writes places/index.json (which squares are covered, and which of those have nothing in), places/towns.json (cities, towns and villages) and places/<y>_<x>.json, one for each square of SQ_LAT by SQ_LNG degrees.
Each place is [kind of record and number, lat, lng, tags]. js/places.js turns those into outposts in just the same way as an answer
from the map servers, so what counts as a place here (wanted) must match the question in lookUp there.
Map data (c) OpenStreetMap contributors, ODbL.
"""
import json, math, os, re, shutil, sys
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


class Box:
    """The middle of the box round a shape, which is what the map servers give as its centre."""
    def __init__(self): self.a = self.b = 1e9; self.c = self.d = -1e9
    def add(self, y, x): self.a = min(self.a, y); self.b = min(self.b, x); self.c = max(self.c, y); self.d = max(self.d, x)
    def mid(self): return ((self.a + self.c) / 2, (self.b + self.d) / 2) if self.c > -1e9 else None


def main(src):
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

    squares = {}
    for i, y, x, t in places:
        k = square(y, x)
        if k in half: continue
        covered.add(k)
        squares.setdefault('%d_%d' % k, []).append([i, round(y, 7), round(x, 7), {a: t[a] for a in KEEP if a in t}])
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
    with open(os.path.join(OUT, 'index.json'), 'w') as f:
        json.dump({'lat': SQ_LAT, 'lng': SQ_LNG, 'date': date, 'from': 'OpenStreetMap contributors, ODbL', 'squares': sorted(squares), 'none': none}, f, separators=(',', ':'))
    print(f'{len(places)} places in {len(squares)} squares, {len(none)} empty ones, {len(half)} left out by a border, {len(towns)} towns, map from {date}')


main(sys.argv[1])
