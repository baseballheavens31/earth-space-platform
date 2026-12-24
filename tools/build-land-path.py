"""Build web/src/data/land-path.json: Natural Earth 1:110m land (public domain) as one SVG path in an
equirectangular 360 x 180 box (x = lon + 180, y = 90 - lat), rounded to 0.1 degree.

Usage: python3 -I tools/build-land-path.py <ne_110m_land.geojson>
"""
import json, sys, os

d = json.load(open(sys.argv[1]))
parts = []
for f in d['features']:
    g = f['geometry']
    polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    for poly in polys:
        for ring in poly[:1]:
            pts = []
            last = None
            for lon, lat in ring:
                p = (round(lon + 180, 1), round(90 - lat, 1))
                if p != last:
                    pts.append(p)
                    last = p
            if len(pts) >= 3:
                parts.append('M' + 'L'.join(f'{x:g},{y:g}' for x, y in pts) + 'Z')
out = os.path.join(os.path.dirname(__file__), '..', 'web', 'src', 'data', 'land-path.json')
json.dump({'source': 'Natural Earth 1:110m land (public domain)', 'd': ''.join(parts)}, open(out, 'w'))
print('rings', len(parts), 'bytes', os.path.getsize(out))
