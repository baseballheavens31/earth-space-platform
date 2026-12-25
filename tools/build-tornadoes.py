"""Split NOAA SPC's tornado record (1950 onward, public domain) into 2-degree map squares for the tornado history tool.

Usage: python3 tools/build-tornadoes.py <path to 1950-YYYY_actual_tornadoes.csv>
Source: https://www.spc.noaa.gov/wcm/data/ (Storm Prediction Center, Severe Weather Database). Writes web/public/data/tornadoes/<lat>_<lon>.json
Each row: [yyyymmdd, magnitude (-9 unknown), injuries, deaths, start lat, start lon, end lat, end lon, length miles, width yards, state].
Only whole-track rows (sn = 1) are kept, so a tornado that crossed states is counted once.
"""
import csv, json, math, os, sys
from collections import defaultdict

src = sys.argv[1]
out = os.path.join(os.path.dirname(__file__), '..', 'web', 'public', 'data', 'tornadoes')
os.makedirs(out, exist_ok=True)
for f in os.listdir(out):
    os.remove(os.path.join(out, f))
cells = defaultdict(list)
years = set()
n = 0
with open(src, newline='') as fh:
    for r in csv.DictReader(fh):
        if r['sn'] != '1':
            continue
        slat, slon = float(r['slat']), float(r['slon'])
        elat, elon = float(r['elat']), float(r['elon'])
        if slat == 0 or slon == 0:
            continue
        if elat == 0 or elon == 0:
            elat, elon = slat, slon
        row = [int(r['date'].replace('-', '')), int(r['mag']), int(r['inj']), int(r['fat']), round(slat, 3), round(slon, 3), round(elat, 3), round(elon, 3), round(float(r['len']), 1), int(float(r['wid'])), r['st']]
        years.add(int(r['yr']))
        n += 1
        for la in range(math.floor(min(slat, elat) / 2) * 2, math.floor(max(slat, elat) / 2) * 2 + 1, 2):
            for lo in range(math.floor(min(slon, elon) / 2) * 2, math.floor(max(slon, elon) / 2) * 2 + 1, 2):
                cells[f'{la}_{lo}'].append(row)
for k, rows in cells.items():
    rows.sort(key=lambda x: x[0])
    with open(os.path.join(out, f'{k}.json'), 'w') as fh:
        json.dump(rows, fh, separators=(',', ':'))
with open(os.path.join(out, 'index.json'), 'w') as fh:
    json.dump({'first': min(years), 'last': max(years), 'tornadoes': n, 'cells': sorted(cells)}, fh, separators=(',', ':'))
print(n, 'tornadoes', len(cells), 'cells', min(years), max(years))
