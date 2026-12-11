#!/usr/bin/env python3
"""Rebuild menu-test.html (navy & gold colour test version) from menu.html.

menu.html matches the live home page. menu-test.html is the same page dressed in
the colours-test styling and linked from colours-test.html and faq.html.
Run after any change to menu.html:
    python3 tools/make-menu-test.py
"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
s = (root / 'menu.html').read_text()
ct = (root / 'colours-test.html').read_text()
def ver(name):
    m = re.search(rf'assets/{name}\?v=(\d+)', ct)
    return m.group(1) if m else '1'

def sub(old, new, count=1, regex=False):
    global s
    n = len(re.findall(old, s)) if regex else s.count(old)
    if n < 1: raise SystemExit(f'not found: {old[:70]}')
    s = re.sub(old, new, s, count=count) if regex else s.replace(old, new, count)

sub(r'<title>([^<]*)</title>', r'<title>\1</title>\n<meta name="robots" content="noindex, nofollow">', regex=True)
sub(r'(<link rel="stylesheet" href="assets/site\.css\?v=\d+">)', rf'\1\n<link rel="stylesheet" href="assets/colours-test.css?v={ver("colours-test.css")}">\n<script src="assets/colours-test.js?v={ver("colours-test.js")}"></script>', regex=True)
sub('wagamari/menu.html">', 'wagamari/menu-test.html">')
# Share card: food & drinks card in navy & gold (source: project files menu-page/share-card/og.html)
sub(r'assets/img/og-share\.jpg\?v=\d+', 'assets/img/og-menu-navy-gold.jpg?v=1', count=0, regex=True)
sub('content="Waga Mari catamaran at anchor: Two hulls. One horizon."', 'content="Feast at anchor: charcuterie board and BBQ on board Waga Mari"')
# Every link back to the home page goes to the colour test copy instead
sub('href="index.html', 'href="colours-test.html', count=-1)
sub('href="menu.html', 'href="menu-test.html', count=-1)
sub('      <a class="btn btn--pink" href="colours-test.html#enquire">Contact us</a>\n    </nav>',
    '      <a href="getting-here.html">Getting here</a>\n      <a href="faq.html">FAQ<span class="lc">s</span></a>\n      <a class="btn btn--pink" href="colours-test.html#enquire">Contact us</a>\n    </nav>')
sub('<li><a href="getting-here.html">Getting here</a></li>', '<li><a href="getting-here.html">Getting here</a></li><li><a href="faq.html">FAQs</a></li>')
# Quick availability check: the "Check dates" tab under the header and the footer check (quick-check.js);
# picking a time sends the guest to the colour test home page's enquiry form
sub(r'(<script src="assets/colours-test\.js\?v=\d+"></script>)', rf'\1\n<link rel="stylesheet" href="assets/quick-check.css?v={ver("quick-check.css")}">\n<link rel="stylesheet" href="assets/date-picker.css?v={ver("date-picker.css")}">', regex=True)
sub(r'(<script src="assets/site\.js\?v=\d+"></script>)', rf'\1\n<script src="assets/date-picker.js?v={ver("date-picker.js")}"></script>\n<script src="assets/quick-check.js?v={ver("quick-check.js")}"></script>', regex=True)
sub('<body>', '<body data-qc-enquire="colours-test.html">')
(root / 'menu-test.html').write_text(s)
print('menu-test.html rebuilt from menu.html')
