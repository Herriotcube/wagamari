"""Render the 1200x630 sharing (og:image) cards for secondary pages.

Same look as the homepage card (og-share-navy-gold.jpg): full-bleed photo,
navy fade from the left, logo, two-line Unbounded headline (second line
outlined), short rule, subline and a caps footer, in the current light blue.

Run from the repo root:  python3 tools/make-og-images.py
Needs Playwright + Chromium and Google Fonts access. Writes assets/img/og-*.jpg.
After changing a card, bump its ?v= in the page's og:image tags.
"""
import pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent

# Headline sizes match og-getting-here.jpg (78px); "|" in line 1 breaks the line.
# file, photo, object-position (optionally "|width" for a narrower photo or "|flip" to mirror it), line 1, outlined line 2, subline, footer
CARDS = [
    ("og-faq.jpg", "lagoon-hero.jpg", "70% 50%", "Questions", "&amp; answers.",
     "Prices, what's included, boarding,<br>food, weather and payment", "Waga Mari · FAQs"),
    ("og-availability.jpg", "island-stjohns.jpg", "50% 66%|flip", "Check", "your dates.",
     "See which charter times are still free,<br>then send us an enquiry", "Waga Mari · Availability"),
    ("og-half-day.jpg", "half-day-jump.jpg", "50% 38%", "Half-day", "escape.",
     "Four hours on your own catamaran:<br>sail, anchor, swim and BBQ", "Waga Mari · Private charters"),
    ("og-sunset.jpg", "charter-sunset.jpg", "62% 50%", "Sunset &amp;", "skyline.",
     "Sunset at anchor, then the city<br>lights across the water", "Waga Mari · Private charters"),
    ("og-full-day.jpg", "charter-fullday.jpg", "50% 50%", "Full-day|island", "hopping.",
     "Lazarus, St John's and Kusu,<br>with a long lunch at anchor", "Waga Mari · Private charters"),
    ("og-overnight.jpg", "charter-overnight.jpg", "50% 62%", "Overnight", "at anchor.",
     "BBQ at sunset, a night in St John's Bay<br>and three ensuite cabins", "Waga Mari · Private charters"),
    ("og-romantic.jpg", "romantic-proposal.jpg", "40% 50%", "Romantic", "voyages.",
     "Proposals, weddings and anniversaries<br>on your own private catamaran", "Waga Mari · Private charters"),
    ("og-celebrations.jpg", "celebrations-night.jpg", "50% 50%", "Yacht", "parties.",
     "Birthdays, reunions and themed parties<br>for up to 28 guests on deck", "Waga Mari · Private charters"),
    ("og-corporate.jpg", "bd-team-sundowners.jpg", "50% 50%", "Corporate", "charters.",
     "Team days, client hosting and company<br>celebrations for up to 28 guests", "Waga Mari · Private charters"),
    ("og-larger-groups.jpg", "larger-groups-aerial.jpg", "50% 50%", "Larger", "groups.",
     "Two or more yachts joined at anchor,<br>with catering for everyone", "Waga Mari · Private charters"),
    ("og-teens-camps.jpg", "camps-helm.jpg", "50% 40%", "Charters 4|Teens", "camps.",
     "School holiday camps of sailing, kayaking<br>and island adventures, ages 9 to 15", "Waga Mari · Holiday camps"),
    ("og-safe-hands.jpg", "captain-helm.jpg", "0% 40%", "You're in", "safe hands.",
     "Licensed and insured in Singapore<br>with a fully qualified captain", "Waga Mari · Yacht charters · Singapore"),
]

LOGO = ('<svg viewBox="0 0 200 140" width="148" fill="none" stroke-linecap="round">'
        '<path stroke="#fff" stroke-width="14" d="M14 12C29.66 12 41.34 52 57 52C72.66 52 84.34 12 100 12C115.66 12 127.34 52 143 52C158.66 52 170.34 12 186 12"/>'
        '<path stroke="#fff" stroke-width="9" d="M6 70H194"/>'
        '<path stroke="#fff" stroke-width="14" d="M14 128C29.66 128 41.34 88 57 88C72.66 88 84.34 128 100 128C115.66 128 127.34 88 143 88C158.66 88 170.34 128 186 128"/></svg>')

TPL = """<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@500;800&family=Unbounded:wght@900&display=swap">
<style>
@font-face{{font-family:'Unbounded Outline';src:url({root}/assets/unbounded-outline.woff2) format('woff2');font-weight:900}}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;position:relative;overflow:hidden;background:#0b1626;font-family:Figtree,sans-serif;color:#fff}}
.ph{{position:absolute;top:0;right:0;width:{pw}px;height:630px;object-fit:cover;object-position:{pos}}}
.ph.flip{{transform:scaleX(-1)}}
.ph.narrow{{-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 260px)}}
.fade{{position:absolute;inset:0;background:linear-gradient(90deg,#0b1626 0,#0b1626 420px,rgba(11,22,38,.93) 480px,rgba(11,22,38,.72) 560px,rgba(11,22,38,.4) 660px,rgba(11,22,38,.14) 780px,rgba(11,22,38,0) 880px)}}
.l{{position:absolute;left:72px;top:64px;bottom:56px;display:flex;flex-direction:column;width:760px}}
h1{{margin-top:44px;font:900 {fs}px/.94 Unbounded,sans-serif;letter-spacing:-.03em;text-transform:uppercase;white-space:nowrap;width:max-content}}
h1 em{{display:block;font-style:normal;font-family:'Unbounded Outline';font-size:{fs}px;color:transparent;-webkit-text-stroke:2.5px #fff}}
.rule{{width:62px;height:2px;background:#84acd9;margin:30px 0 26px}}
p.sub{{margin-top:26px;font-size:26px;font-weight:500;line-height:1.3;color:rgba(255,255,255,.92)}}
p.foot{{margin-top:auto;font:800 20px/1 Figtree;letter-spacing:.14em;color:#84acd9;text-transform:uppercase}}
</style></head><body>
<img class="ph{narrow}" src="{root}/assets/img/{photo}"><div class="fade"></div>
<div class="l"><div>{logo}</div><h1>{a}<em>{b}</em></h1>
<p class="sub">{sub}</p><p class="foot">{foot}</p></div>
<script>document.fonts.ready.then(()=>{{const h=document.querySelector('h1');let f={fs};while(h.scrollWidth>740&&f>40){{f-=2;h.style.fontSize=f+'px';h.querySelector('em').style.fontSize=f+'px'}}document.body.dataset.ready=1}})</script>
</body></html>"""

only = set(sys.argv[1:])
with sync_playwright() as p:
    import os
    exe = os.environ.get("CHROMIUM", "/opt/pw-browsers/chromium")
    b = p.chromium.launch(executable_path=exe) if os.path.exists(exe) else p.chromium.launch()
    pg = b.new_page(viewport={"width": 1200, "height": 630})
    for fn, photo, pos, a, bb, sub, foot in CARDS:
        if only and fn not in only:
            continue
        pos, _, pw = pos.partition("|")
        html = TPL.format(root=ROOT.as_uri(), photo=photo, pos=pos, pw=780 if pw in ("", "flip") else pw, narrow=" flip" if pw == "flip" else (" narrow" if pw else ""), a=a.replace("|", "<br>"), b=bb, sub=sub, foot=foot, logo=LOGO, fs=78)
        tmp = ROOT / "tools" / ".og-tmp.html"
        tmp.write_text(html)
        pg.goto(tmp.as_uri())
        pg.wait_for_selector("body[data-ready]")
        pg.screenshot(path=str(ROOT / "assets/img" / fn), type="jpeg", quality=86)
        tmp.unlink()
        print("wrote", fn)
    b.close()
