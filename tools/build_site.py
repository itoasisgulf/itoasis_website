#!/usr/bin/env python3
"""Run this after editing any page:  python3 tools/build_site.py

It (1) writes the Arabic copy of every page into ar/, from the English page and the texts in assets/i18n.js,
(2) links the two languages to each other (hreflang), (3) rebuilds sitemap.xml, (4) refreshes the ?v= cache stamps.
Never edit files in ar/ by hand: they are overwritten. Arabic titles are in ar_meta.json, picture texts in ar_attrs.json.
"""
import re, json, os, glob, html, hashlib, datetime, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
SITE = 'https://itoasisgulf.com'
rd = lambda f: open(f, encoding='utf-8').read()
def wr(f, s):
    if not os.path.exists(f) or rd(f) != s: open(f, 'w', encoding='utf-8').write(s)
D = json.JSONDecoder()

src = rd('assets/i18n.js'); AR = {}
for m in re.finditer(r'window\.AR\s*=\s*|Object\.assign\(window\.AR\s*,\s*', src):
    AR.update(D.raw_decode(src[m.end():])[0])
META = json.load(open('tools/ar_meta.json', encoding='utf-8')); ATTR = json.load(open('tools/ar_attrs.json', encoding='utf-8'))
pages = [f[:-5] for f in sorted(glob.glob('*.html')) if f != '404.html' and 'Page moved' not in rd(f)]
path = lambda p: '/' if p == 'index' else '/' + p
arpath = lambda p: '/ar/' if p == 'index' else '/ar/' + p
stamp = lambda f: hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]
strip = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()

def translate(s, miss):
    """Replace the inside of every data-i18n element, and collect english -> arabic for the search data."""
    out, pos, pairs = [], 0, {}
    for m in re.finditer(r'<(\w+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>', s):
        if m.start() < pos: continue
        tag, key = m[1], m[2]; depth, i = 1, m.end()
        for t in re.finditer(rf'<(/?){tag}\b[^>]*>', s[m.end():]):
            depth += -1 if t[1] else 1
            if depth == 0: i = m.end() + t.start(); break
        if key not in AR: miss.add(key); continue
        pairs[strip(s[m.end():i])] = strip(AR[key])
        out += [s[pos:m.end()], AR[key]]; pos = i
    return ''.join(out) + s[pos:], pairs

def walk(n, pairs, p):
    if isinstance(n, dict): return {k: (v if k in ('@type',) else walk(v, pairs, p)) for k, v in n.items()}
    if isinstance(n, list): return [walk(v, pairs, p) for v in n]
    if isinstance(n, str):
        if n in pairs: return pairs[n]
        if n.startswith(SITE) and '#organization' not in n and '#website' not in n and '#software' not in n:
            u = n[len(SITE):]; base, h, frag = u.partition('#'); name = base.strip('/') or 'index'
            if name in pages: return SITE + arpath(name) + h + frag
    return n

today = datetime.date.today().isoformat()
hp = 'tools/page_dates.json'; dates = json.load(open(hp)) if os.path.exists(hp) else {}
miss, nometa = {}, []
shutil.os.makedirs('ar', exist_ok=True)
css, js, bk, su, hm, st, dm = (stamp(f) for f in ('styles.css', 'app.js', 'assets/book.js', 'assets/suite.js', 'assets/home.js', 'assets/setup.js', 'assets/demo.js'))
for p in pages:
    s = rd(p + '.html')
    for f, v in (('/styles.css', css), ('/app.js', js), ('/assets/book.js', bk), ('/assets/suite.js', su), ('/assets/home.js', hm), ('/assets/setup.js', st), ('/assets/demo.js', dm)):
        s = re.sub(re.escape(f) + r'(?:\?v=[0-9a-f]+)?"', f'{f}?v={v}"', s)
    s = re.sub(r'<link rel="alternate" hreflang[^>]*>\n', '', s); s = re.sub(r'<meta property="og:locale:alternate"[^>]*>\n', '', s)
    alt = f'<link rel="alternate" hreflang="en" href="{SITE}{path(p)}">\n<link rel="alternate" hreflang="ar" href="{SITE}{arpath(p)}">\n<link rel="alternate" hreflang="x-default" href="{SITE}{path(p)}">\n'
    s = re.sub(r'(<link rel="canonical"[^>]*>\n)', lambda m: m[1] + alt, s, count=1)
    s = re.sub(r'(<meta property="og:locale"[^>]*>\n)', lambda m: m[1] + '<meta property="og:locale:alternate" content="ar_AE">\n', s, count=1)
    s = re.sub(r'<span class="footer__lang">.*?</span>', '', s)
    s = s.replace('<span class="footer__legal">', f'<span class="footer__lang"> · <a href="{arpath(p)}" lang="ar" hreflang="ar">العربية</a></span><span class="footer__legal">', 1)
    wr(p + '.html', s)
    body = re.sub(r'\?v=[0-9a-f]+', '', s[s.find('<main'):s.find('</main>')] + re.search(r'<title>.*?</title>', s, re.S)[0]); h = hashlib.sha1(body.encode()).hexdigest()[:12]
    if dates.get(p, {}).get('hash') != h: dates[p] = {'hash': h, 'date': today}

    # ---- Arabic copy
    mm = set(); a, pairs = translate(s, mm)
    if mm: miss[p] = sorted(mm)
    if p not in META: nometa.append(p)
    t = META.get(p, {}).get('title') or strip(re.search(r'<title>(.*?)</title>', s, re.S)[1]); d = META.get(p, {}).get('desc') or strip(re.search(r'name="description" content="(.*?)"', s)[1])
    pairs[strip(re.search(r'<title>(.*?)</title>', s, re.S)[1])] = t; pairs[html.unescape(re.search(r'name="description" content="(.*?)"', s)[1])] = d
    E = lambda x: html.escape(x, quote=True)
    a = re.sub(r'<html lang="en" dir="ltr"', '<html lang="ar" dir="rtl"', a, count=1)
    a = re.sub(r'<title>.*?</title>', lambda m: f'<title>{E(t)}</title>', a, count=1, flags=re.S)
    for attr in ('property="og:title"', 'name="twitter:title"'): a = re.sub(rf'(<meta {attr} content=")[^"]*', lambda m: m[1] + E(t), a)
    for attr in ('name="description"', 'property="og:description"', 'name="twitter:description"'): a = re.sub(rf'(<meta {attr} content=")[^"]*', lambda m: m[1] + E(d), a)
    a = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m[1] + SITE + arpath(p), a); a = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m[1] + SITE + arpath(p), a)
    a = a.replace('property="og:locale" content="en_AE"', 'property="og:locale" content="ar_AE"').replace('property="og:locale:alternate" content="ar_AE"', 'property="og:locale:alternate" content="en_AE"')
    a = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', lambda m: m[1] + json.dumps(walk(json.loads(m[2]), pairs, p), ensure_ascii=False, separators=(',', ':')).replace('"inLanguage":"en"', '"inLanguage":"ar"') + m[3], a, flags=re.S)
    # links stay inside the Arabic site
    def link(m):
        u = m[1]; base = re.split(r'[?#]', u)[0]; name = base.strip('/') or 'index'
        return f'href="{arpath(name)}{u[len(base):]}"' if name in pages else m[0]
    a = re.sub(r'href="(/[^"/]*)"', link, a)
    a = re.sub(r'<span class="footer__lang">.*?</span>', lambda m: f'<span class="footer__lang"> · <a href="{path(p)}" lang="en" hreflang="en">English</a></span>', a)
    a = re.sub(r'((?:alt|aria-label|placeholder)=")([^"]+)"', lambda m: m[1] + E(ATTR.get(html.unescape(m[2]), pairs.get(html.unescape(m[2]), html.unescape(m[2])))) + '"', a)
    a = re.sub(r'(<optgroup )label="[^"]*"( data-i18n-label="([^"]+)")', lambda m: f'{m[1]}label="{E(AR.get(m[3], ""))}"{m[2]}', a)
    a = a.replace('/assets/fonts/bricolage-latin.woff2', '/assets/fonts/plex-arabic-arabic-400.woff2').replace('/assets/fonts/inter-latin.woff2', '/assets/fonts/plex-arabic-arabic-700.woff2')
    a = a.replace('id="rotator">AI solutions<', 'id="rotator">حلول الذكاء الاصطناعي<')
    wr('ar/' + p + '.html', a)
for f in glob.glob('ar/*.html'):
    if os.path.basename(f)[:-5] not in pages: print('stale Arabic page, delete by hand:', f)
json.dump(dates, open(hp, 'w'), indent=1, sort_keys=True)

# ar/lp links: Arabic pages open the Arabic ad page
for f in glob.glob('ar/*.html'):
    s = rd(f); n = s.replace('href="/lp/', 'href="/ar/lp/')
    if n != s: wr(f, n)

# ad pages in lp/ and ar/lp/ (built by build_lp.py) only get fresh cache stamps; they are noindex and not in the sitemap
for f in glob.glob('lp/*.html') + glob.glob('ar/lp/*.html'):
    s = rd(f)
    for a in ('styles.css', 'assets/lp.css', 'assets/lp.js', 'assets/setup.js'): s = re.sub(re.escape('/' + a) + r'\?v=[0-9a-f]+', f'/{a}?v={stamp(a)}', s)
    wr(f, s)

PRI = {'index': '1.0', 'privacy': '0.2'}; top = {'ai', 'services', 'oasis-business-suite', 'software-company-dubai', 'contact'}
x = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
for p in sorted(pages, key=lambda p: (p != 'index', p not in top, p)):
    for u in (path(p), arpath(p)):
        x.append(f'  <url><loc>{SITE}{u}</loc><lastmod>{dates[p]["date"]}</lastmod><priority>{PRI.get(p, "0.9" if p in top else "0.7")}</priority>'
                 f'<xhtml:link rel="alternate" hreflang="en" href="{SITE}{path(p)}"/><xhtml:link rel="alternate" hreflang="ar" href="{SITE}{arpath(p)}"/><xhtml:link rel="alternate" hreflang="x-default" href="{SITE}{path(p)}"/></url>')
wr('sitemap.xml', '\n'.join(x + ['</urlset>', '']))
print(f'{len(pages)} pages x 2 languages. Missing Arabic texts: {miss or "none"}. No Arabic title: {nometa or "none"}')
