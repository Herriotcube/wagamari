#!/usr/bin/env python3
"""Rebuild colours-test.html from index.html.

The colour test page is a copy of the home page plus a few test-only changes.
Run this after any change to index.html so the test page keeps up:
    python3 tools/make-colours-test.py
"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
s = (root / 'index.html').read_text()

# keep the test-asset cache-bust numbers already in the test page
old = (root / 'colours-test.html').read_text() if (root / 'colours-test.html').exists() else ''
def ver(name):
    m = re.search(rf'assets/{name}\?v=(\d+)', old)
    return m.group(1) if m else '2'

def sub(old, new, count=1, regex=False):
    global s
    n = len(re.findall(old, s)) if regex else s.count(old)
    if n < 1: raise SystemExit(f'not found: {old[:70]}')
    s = re.sub(old, new, s, count=count) if regex else s.replace(old, new, count)

sub(r'<title>[^<]*</title>', '<title>Colour test · Waga Mari</title>\n<meta name="robots" content="noindex, nofollow">', regex=True)
sub(r'(<link rel="stylesheet" href="assets/site\.css\?v=\d+">)', rf'\1\n<link rel="stylesheet" href="assets/colours-test.css?v={ver("colours-test.css")}">\n<script src="assets/colours-test.js?v={ver("colours-test.js")}"></script>', regex=True)
sub('      <a class="btn btn--pink" href="#enquire">Contact us</a>\n    </nav>',
    '      <a href="getting-here.html">Getting here</a>\n      <a href="faq.html">FAQ<span class="lc">s</span></a>\n      <a class="btn btn--pink" href="#enquire">Contact us</a>\n    </nav>')
sub(r'assets/img/hero-sail-m\.mp4\?v=\d+', 'assets/img/hero-sail-m-clean.mp4?v=4', regex=True)
sub(r'assets/img/hero-sail\.mp4\?v=\d+', 'assets/img/hero-sail-clean.mp4?v=4', regex=True)
sub('<li><a href="getting-here.html">Getting here</a></li>', '<li><a href="getting-here.html">Getting here</a></li><li><a href="faq.html">FAQs</a></li>')
(root / 'colours-test.html').write_text(s)
print('colours-test.html rebuilt from index.html')
