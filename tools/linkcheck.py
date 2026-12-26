import os, re, sys, collections
dist = sys.argv[1]
pages = {}
for root, _, files in os.walk(dist):
    for f in files:
        if f.endswith('.html') and f != '404.html':
            rel = os.path.relpath(os.path.join(root, f), dist)
            path = '/' + rel[:-5]
            if path.endswith('/index'): path = path[:-6] or '/'
            pages[path] = open(os.path.join(root, f), encoding='utf-8').read()
known = set(pages)
static_ok = re.compile(r'^/(assets|share|sw\.js|manifest|favicon|icon|apple-touch|robots|sitemap)')
# Routes rendered only in the browser (dynamic ids) are fine if their prefix is a real route family.
dynamic = [re.compile(p) for p in [r'^/earthquakes/[^/]+$', r'^/embed/(aurora|moon|earthquakes)$']]
bad = collections.defaultdict(set)
for path, html in pages.items():
    for href in re.findall(r'href="([^"#]+)', html):
        if not href.startswith('/') or href.startswith('//'): continue
        target = href.split('?')[0].rstrip('/') or '/'
        if target in known or static_ok.match(target) or any(d.match(target) for d in dynamic): continue
        bad[target].add(path)
print(f'{len(pages)} pages checked')
for t, srcs in sorted(bad.items()):
    print(f'BROKEN {t}  <- {len(srcs)} page(s), e.g. {sorted(srcs)[:3]}')
