"""Split NOAA SPC's hail reports (1955 onward, public domain) into 1-degree map squares for the hail history tool.

Usage: python3 tools/build-hail.py <csv> [<csv> ...]
Inputs are SPC's period files from https://www.spc.noaa.gov/wcm/ (55-59_hail.csv ... 2025_hail.csv; columns by
position: date 5th, size in inches 11th, lat 16th, lon 17th) or a trimmed file with the header date,size,lat,lon.
Writes web/public/data/hail/<lat>_<lon>.json, each row [yyyymmdd, size in hundredths of an inch, hundredths of a
degree north of the square's south edge, hundredths east of its west edge], plus index.json.
"""
import csv, json, math, os, sys
from collections import defaultdict

out = os.path.join(os.path.dirname(__file__), '..', 'web', 'public', 'data', 'hail')
os.makedirs(out, exist_ok=True)
for f in os.listdir(out):
    os.remove(os.path.join(out, f))
cells = defaultdict(list)
years = set()
n = 0
seen = set()
for path in sys.argv[1:]:
    with open(path, newline='') as fh:
        for r in csv.reader(fh):
            if not r or r[0] in ('om', 'date'):
                continue
            date, size, lat, lon = (r[0], r[1], r[2], r[3]) if len(r) == 4 else (r[4], r[10], r[15], r[16])
            try:
                s, la, lo = float(size), float(lat), float(lon)
            except ValueError:
                continue
            if s <= 0 or la == 0 or lo == 0 or not (15 < la < 72) or not (-180 < lo < -60):
                continue
            key = (date, size, round(la, 2), round(lo, 2))
            if key in seen:
                continue
            seen.add(key)
            cla, clo = math.floor(la), math.floor(lo)
            cells[f'{cla}_{clo}'].append([int(date.replace('-', '')), round(s * 100), round((la - cla) * 100), round((lo - clo) * 100)])
            years.add(int(date[:4]))
            n += 1
for k, rows in cells.items():
    rows.sort(key=lambda x: x[0])
    with open(os.path.join(out, f'{k}.json'), 'w') as fh:
        json.dump(rows, fh, separators=(',', ':'))
with open(os.path.join(out, 'index.json'), 'w') as fh:
    json.dump({'first': min(years), 'last': max(years), 'reports': n, 'cells': sorted(cells)}, fh, separators=(',', ':'))
print(n, 'reports', len(cells), 'cells', min(years), max(years))
