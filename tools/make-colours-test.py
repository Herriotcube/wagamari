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
sub(r'(<link rel="stylesheet" href="assets/site\.css\?v=\d+">)', rf'\1\n<link rel="stylesheet" href="assets/colours-test.css?v={ver("colours-test.css")}">\n<script src="assets/colours-test.js?v={ver("colours-test.js")}"></script>\n<link rel="stylesheet" href="assets/quick-check.css?v={ver("quick-check.css")}">\n<link rel="stylesheet" href="assets/date-picker.css?v={ver("date-picker.css")}">\n<link rel="stylesheet" href="assets/jump-in.css?v={ver("jump-in.css")}">', regex=True)
# Quick availability check (trial): hero pill on every slide, header "Check dates" band, footer bar
sub(r'(<script src="assets/site\.js\?v=\d+"></script>)', rf'\1\n<script src="assets/date-picker.js?v={ver("date-picker.js")}"></script>\n<script src="assets/quick-check.js?v={ver("quick-check.js")}"></script>\n<script src="assets/jump-in.js?v={ver("jump-in.js")}"></script>', regex=True)
sub('      <a class="btn btn--pink" href="#enquire">Contact us</a>\n    </nav>',
    '      <a href="getting-here.html">Getting here</a>\n      <a href="faq.html">FAQ<span class="lc">s</span></a>\n      <a class="btn btn--pink" href="#enquire">Contact us</a>\n    </nav>')
sub(r'assets/img/hero-sail-m\.mp4\?v=\d+', 'assets/img/hero-sail-m-clean.mp4?v=6', regex=True)
sub(r'assets/img/hero-sail\.mp4\?v=\d+', 'assets/img/hero-sail-clean.mp4?v=6', regex=True)
sub('<li><a href="getting-here.html">Getting here</a></li>', '<li><a href="getting-here.html">Getting here</a></li><li><a href="faq.html">FAQs</a></li>')
# Full-day island hopping card: looping drone clip instead of the photo (test page trial)
sub('<div class="ph"><img loading="lazy" src="assets/img/lagoon-hero.jpg" alt="Waga Mari at anchor seen from above"></div>\n          <span class="charter__tag">Island hopping</span>',
    '<div class="ph"><video class="charter__video" poster="assets/img/charter-fullday.jpg" muted loop playsinline autoplay preload="none" aria-label="Drone circling Waga Mari at anchor, guests relaxing on deck"><source src="assets/img/charter-fullday-m.mp4" type="video/mp4" media="(max-width: 640px)"><source src="assets/img/charter-fullday.mp4" type="video/mp4"></video></div>\n          <span class="charter__tag">Island hopping</span>')
# Share preview: navy & gold card and this page's own URL (so WhatsApp doesn't fall back to the home page card)
sub('<meta property="og:url" content="https://herriotcube.github.io/wagamari/">', '<meta property="og:url" content="https://herriotcube.github.io/wagamari/colours-test.html">')
sub(r'assets/img/og-share\.jpg\?v=\d+', 'assets/img/og-share-navy-gold.jpg?v=1', count=0, regex=True)
sub('content="Waga Mari catamaran at anchor: Two hulls. One horizon."', 'content="Waga Mari sailing off the Singapore skyline: Two hulls. One horizon."')
# Food menu links go to the navy & gold copy of the menu page
sub('href="menu.html', 'href="menu-test.html', count=-1)
(root / 'colours-test.html').write_text(s)
print('colours-test.html rebuilt from index.html')
