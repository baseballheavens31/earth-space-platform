"""Build web/src/data/messier.json (the 110 Messier objects) from OpenNGC (CC BY-SA 4.0, Mattia Verga).

Usage: python3 -I tools/build-messier.py <dir with NGC.csv and addendum.csv>
"""
import csv, json, sys, os

src = sys.argv[1]
TYPES = {
    'G': 'Galaxy', 'GPair': 'Galaxy pair', 'GTrpl': 'Galaxy triplet', 'GGroup': 'Galaxy group',
    'OCl': 'Open cluster', 'GCl': 'Globular cluster', 'Cl+N': 'Cluster with nebula', '*Ass': 'Star cloud',
    'PN': 'Planetary nebula', 'HII': 'Emission nebula', 'EmN': 'Emission nebula', 'RfN': 'Reflection nebula',
    'Neb': 'Nebula', 'SNR': 'Supernova remnant', '**': 'Double star', '*': 'Star', 'Other': 'Other', 'Dup': 'Duplicate',
}

def deg_ra(s):
    h, m, sec = (float(x) for x in s.split(':'))
    return round((h + m / 60 + sec / 3600) * 15, 4)

def deg_dec(s):
    sign = -1 if s.startswith('-') else 1
    d, m, sec = (float(x) for x in s.lstrip('+-').split(':'))
    return round(sign * (d + m / 60 + sec / 3600), 4)

rows = []
for f in ('NGC.csv', 'addendum.csv'):
    with open(os.path.join(src, f), newline='', encoding='utf-8') as fh:
        rows += list(csv.DictReader(fh, delimiter=';'))

out = {}
for r in rows:
    m = (r.get('M') or '').strip()
    if not m or r.get('Type') == 'Dup' or not r.get('RA') or not r.get('Dec'):
        continue
    n = int(m)
    mag = r.get('V-Mag') or r.get('B-Mag') or ''
    common = (r.get('Common names') or '').split(',')[0].strip()
    rec = {
        'm': n,
        'ngc': r['Name'] if r['Name'].startswith(('NGC', 'IC')) else None,
        'name': common or None,
        'type': TYPES.get(r['Type'], r['Type']),
        'ra': deg_ra(r['RA']),
        'dec': deg_dec(r['Dec']),
        'mag': round(float(mag), 1) if mag else None,
        'const': r.get('Const') or None,
        'sizeArcmin': round(float(r['MajAx']), 1) if r.get('MajAx') else None,
    }
    if n not in out:
        out[n] = rec

# M102 is disputed; OpenNGC leaves it unassigned. Most catalogues use NGC 5866, the Spindle Galaxy.
if 102 not in out:
    r = next(x for x in rows if x['Name'] == 'NGC5866')
    out[102] = {'m': 102, 'ngc': 'NGC5866', 'name': 'Spindle Galaxy (M102 is disputed)', 'type': 'Galaxy', 'ra': deg_ra(r['RA']), 'dec': deg_dec(r['Dec']),
                'mag': round(float(r['V-Mag']), 1), 'const': r['Const'], 'sizeArcmin': round(float(r['MajAx']), 1)}
missing = [n for n in range(1, 111) if n not in out]
print('objects', len(out), 'missing', missing)
dst = os.path.join(os.path.dirname(__file__), '..', 'web', 'src', 'data', 'messier.json')
with open(dst, 'w') as fh:
    json.dump({'source': 'OpenNGC by Mattia Verga, CC BY-SA 4.0', 'objects': [out[k] for k in sorted(out)]}, fh, separators=(',', ':'))
