"""Build web/src/data/plates.json from Peter Bird's PB2002 plate model (via github.com/fraxen/tectonicplates, ODC-BY 1.0).

Usage: python3 -I tools/build-plates.py <path to tectonicplates/GeoJSON> <output json>
Plates: code, name, outline (rounded to 0.1 degree). Boundaries: consecutive PB2002 steps merged when they share
the plate pair and boundary class, with the mean relative speed (mm/yr) and the share of motion that is opening.
"""
import json, sys

src, out = sys.argv[1], sys.argv[2]
r = lambda v: round(v, 2)


def unwrap(pts):
    """Keep longitudes continuous across the date line (179 then 181, not -179) so maps draw no streaks."""
    out = []
    for lon, lat in pts:
        if out:
            prev = out[-1][0]
            while lon - prev > 180:
                lon -= 360
            while lon - prev < -180:
                lon += 360
        out.append([lon, lat])
    return out

plates = []
for f in json.load(open(f'{src}/PB2002_plates.json'))['features']:
    g = f['geometry']
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    rings = []
    for poly in polys:
        ring = poly[0]
        pts, last = [], None
        for lon, lat in ring:
            p = [round(lon, 1), round(lat, 1)]
            if p != last:
                pts.append(p)
                last = p
        if len(pts) >= 4:
            rings.append(pts)
    plates.append({'code': f['properties']['Code'], 'name': f['properties']['PlateName'], 'rings': rings})

steps = json.load(open(f'{src}/PB2002_steps.json'))['features']
steps.sort(key=lambda f: f['properties']['SEQNUM'])
segs = []
cur = None
for f in steps:
    p = f['properties']
    a = [r(p['STARTLONG']), r(p['STARTLAT'])]
    b = [r(p['FINALLONG']), r(p['FINALLAT'])]
    key = (p['PLATEBOUND'], p['STEPCLASS'])
    joined = cur and cur['key'] == key and cur['pts'][-1] == a and len(cur['pts']) < 60
    if joined:
        cur['pts'].append(b)
        cur['v'].append(p['VELOCITYLE'])
        cur['div'].append(p['VELOCITYDI'])
    else:
        if cur:
            segs.append(cur)
        cur = {'key': key, 'pts': [a, b], 'v': [p['VELOCITYLE']], 'div': [p['VELOCITYDI']]}
if cur:
    segs.append(cur)

bounds = []
for s in segs:
    pair, cls = s['key']
    v = sum(s['v']) / len(s['v'])
    div = sum(s['div']) / len(s['div'])
    bounds.append({'pair': pair, 'cls': cls, 'mm': round(v, 1), 'open': round(div, 1), 'pts': [[r(x), y] for x, y in unwrap(s['pts'])]})

json.dump({'source': 'Bird (2003) PB2002, via fraxen/tectonicplates (ODC-BY 1.0)', 'plates': plates, 'bounds': bounds},
          open(out, 'w'), separators=(',', ':'))
print(len(plates), 'plates,', len(bounds), 'boundary lines')
