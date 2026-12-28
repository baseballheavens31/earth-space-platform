"""Writes docs/internal-links-review.csv from web/src/data/page-links/*.json (rule 7: review before going live)."""
import csv, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'docs/internal-links-review.csv'
with out.open('w', newline='', encoding='utf-8-sig') as f:
    w = csv.writer(f, quoting=csv.QUOTE_ALL)
    w.writerow(['language', 'page', 'parent link goes to', 'parent sentence (link words in [brackets])', 'homepage sentence (link words in [brackets])'])
    n = 0
    for lang in ['en', 'es', 'pt', 'de', 'fr']:
        data = json.loads((root / f'web/src/data/page-links/{lang}.json').read_text())
        for page in sorted(data):
            l = data[page]
            p = l.get('p')
            h = l['h']
            w.writerow([lang, page, p[0] if p else '', f'{p[1]}[{p[2]}]{p[3]}' if p else '', f'{h[1]}[{h[2]}]{h[3]}'])
            n += 1
print(n, 'rows')
