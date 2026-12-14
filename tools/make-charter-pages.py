#!/usr/bin/env python3
"""Builds the charter package pages (charter-*.html) and the Google Merchant
Center product feed (google-shopping-feed.xml).

Each package gets its own page with one fixed price, because Google Shopping
needs the landing page price to match the feed. Header and footer are copied
from paynow.html so the pages stay in step with the rest of the site.

Edit PACKAGES below, then run from the repo root:
    python3 tools/make-charter-pages.py
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://wagamari.com"

INCLUDED = [
    "Captain and crew, fuel and the whole boat to yourselves",
    "Two stand-up paddleboards, one kayak and a giant floating mat",
    "Fishing rods (bait on request)",
    "10 or 18 kg of ice, bottled water, cups, glasses and plates",
    "Air-conditioned saloon and ensuite cabins",
    "Two JBL PartyBox speakers, free wifi and free corkage",
]

# price: the fixed price Google shows (SGD). None = no page yet.
# Full day S$1,900 and overnight S$3,600 set by Herriot 2026-12-13.
PACKAGES = [
    {
        "id": "WM-HALF-DAY",
        "slug": "charter-half-day",
        "og": "assets/img/og-half-day.jpg?v=2",
        "enquiry": "Half-day (4 hours)",
        "name": "Half-day Private Catamaran Charter, Singapore",
        "h1": 'Half-day <span class="turq">escape</span>',
        "lead": "Your own sailing catamaran for four hours: sail out to Singapore's Southern Islands, drop anchor in a quiet lagoon, swim, paddle and feast before heading home.",
        "desc": "Private 4-hour charter on Waga Mari, a sailing catamaran with captain and crew, from One Degree 15 Marina, Sentosa Cove. Sail to the Southern Islands, anchor, swim, paddleboard, kayak and BBQ. Price is for Monday to Friday and includes 5 guests; extra guests S$80 each, up to 28.",
        "image": "assets/img/half-day-jump.jpg",
        "alt": "Two guests leaping off Waga Mari into the sea at anchor",
        "pos": "50% 50%",
        "price": 1059,
        "facts": [("Length", "4 hours"), ("Guests included", "5 (Mon to Fri)"), ("Extra guests", "S$80 each, up to 28"), ("Extra hours", "S$211.80 each")],
        "weekend": "Weekends and public holidays: S$1,819, including 10 guests.",
    },
    {
        "id": "WM-SUNSET",
        "slug": "charter-sunset",
        "og": "assets/img/og-sunset.jpg?v=2",
        "enquiry": "Sunset & skyline",
        "name": "Sunset & Skyline Private Yacht Charter, Singapore",
        "h1": 'Sunset &amp; <span class="turq">skyline</span>',
        "lead": "Cocktails as the sun drops behind the islands, then the city lights coming on across the water. Four hours on your own private catamaran.",
        "desc": "Private 4-hour evening charter on Waga Mari, a sailing catamaran with captain and crew, from One Degree 15 Marina, Sentosa Cove. Sunset at anchor off the Southern Islands, then the Marina Bay skyline at night. Price is for Monday to Friday and includes 5 guests; extra guests S$80 each, up to 28.",
        "image": "assets/img/charter-sunset.jpg",
        "alt": "Waga Mari at sunset",
        "pos": "62% 50%",
        "price": 1059,
        "facts": [("Length", "4 hours, evening"), ("Guests included", "5 (Mon to Fri)"), ("Extra guests", "S$80 each, up to 28"), ("After 10 pm", "S$150 per hour")],
        "weekend": "Weekends and public holidays: S$1,819, including 10 guests.",
    },
    {
        "id": "WM-FULL-DAY",
        "slug": "charter-full-day",
        "og": "assets/img/og-full-day.jpg?v=2",
        "enquiry": "Full day",
        "name": "Full-day Island Hopping Private Catamaran Charter, Singapore",
        "h1": 'Full-day <span class="turq">island hopping</span>',
        "lead": "Hop between Lazarus, St John's and Kusu. Long lunch at anchor, the water toys out all afternoon, and a slow sail back as the light turns gold.",
        "desc": "Private 8-hour charter on Waga Mari, a sailing catamaran with captain and crew, from One Degree 15 Marina, Sentosa Cove. Island hopping around Lazarus, St John's and Kusu with swimming, paddleboards, kayak and lunch at anchor. Price is for Monday to Friday and includes 5 guests; extra guests S$80 each, up to 28.",
        "image": "assets/img/charter-fullday.jpg",
        "alt": "Drone view of Waga Mari at anchor, guests relaxing on deck",
        "pos": "50% 50%",
        "price": 1900,
        "facts": [("Length", "8 hours"), ("Guests included", "5 (Mon to Fri)"), ("Extra guests", "S$80 each, up to 28")],
        "weekend": "",
    },
    {
        "id": "WM-OVERNIGHT",
        "slug": "charter-overnight",
        "og": "assets/img/og-overnight.jpg?v=2",
        "enquiry": "Overnight",
        "name": "Overnight Private Catamaran Charter, Singapore",
        "h1": 'Overnight <span class="turq">at anchor</span>',
        "lead": "Sail the islands, BBQ at sunset with the city skyline, then anchor in St John's Bay. Four ensuite cabins, two crew on board and a big breakfast.",
        "desc": "Private overnight charter on Waga Mari, a sailing catamaran with two crew, 4 pm to 10 am from One Degree 15 Marina, Sentosa Cove. Southern Islands sail, BBQ at sunset, a night at anchor in St John's Bay and a big breakfast. Four ensuite double cabins, up to 8 guests.",
        "image": "assets/img/charter-overnight.jpg",
        "alt": "A double cabin with a made-up bed, hull windows and an opening hatch overhead",
        "pos": "50% 62%",
        "price": 3600,
        "label": "Private charter · overnight",
        "facts": [("Times", "4 pm – 10 am"), ("Guests", "Up to 8"), ("Cabins", "4 ensuite doubles"), ("Crew", "Two on board overnight")],
        "weekend": "",
    },
]


def money(p):
    return f"S${p:,.2f}".replace(".00", "")


def page(pkg, head, foot, waves):
    url = f"{SITE}/{pkg['slug']}.html"
    img = f"{SITE}/{pkg['image']}"
    price = money(pkg["price"])
    title = f"{pkg['name']} · Waga Mari"
    ld = {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": url + "#product",
        "sku": pkg["id"],
        "name": pkg["name"],
        "description": pkg["desc"],
        "image": [img],
        "url": url,
        "brand": {"@type": "Brand", "name": "Waga Mari"},
        "offers": {
            "@type": "Offer",
            "url": url,
            "price": f"{pkg['price']:.2f}",
            "priceCurrency": "SGD",
            "availability": "https://schema.org/InStock",
            "itemCondition": "https://schema.org/NewCondition",
            "seller": {"@type": "Organization", "name": "Waga Mari Yacht Charters Pte Ltd"},
        },
    }
    meta = (
        f'<title>{html.escape(title)}</title>\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        '<meta name="claude:viewport-fit-sides" content="cover">\n'
        f'<meta name="description" content="{html.escape(pkg["desc"])}">\n'
        '<meta property="og:type" content="product">\n'
        '<meta property="og:site_name" content="Waga Mari Yacht Charters">\n'
        f'<meta property="og:title" content="{html.escape(title)}">\n'
        f'<meta property="og:description" content="{html.escape(pkg["lead"])}">\n'
        f'<meta property="og:url" content="{url}">\n'
        f'<link rel="canonical" href="{url}">\n'
        f'<meta property="og:image" content="{SITE}/{pkg["og"]}">\n'
        f'<meta property="og:image:secure_url" content="{SITE}/{pkg["og"]}">\n'
        '<meta property="og:image:type" content="image/jpeg">\n'
        '<meta property="og:image:width" content="1200">\n'
        '<meta property="og:image:height" content="630">\n'
        f'<meta property="og:image:alt" content="{html.escape(pkg["alt"])}">\n'
        f'<meta property="product:price:amount" content="{pkg["price"]:.2f}">\n'
        '<meta property="product:price:currency" content="SGD">\n'
        '<meta name="twitter:card" content="summary_large_image">\n'
    )
    h = re.sub(r"<title>.*?<meta name=\"twitter:card\"[^>]*>\n", lambda m: meta, head, flags=re.S)
    h = h.replace("</head>", '<link rel="stylesheet" href="assets/charter.css?v=1">\n</head>')
    h = h.replace("</head>", '<script type="application/ld+json">\n'
                  + json.dumps(ld, indent=2, ensure_ascii=False) + "\n</script>\n</head>")
    facts = "".join(f"<li><span>{k}</span><strong>{v}</strong></li>" for k, v in pkg["facts"])
    incl = "".join(f"<li>{html.escape(i)}</li>" for i in INCLUDED)
    book = "index.html?charter=" + pkg["enquiry"].replace(" ", "%20").replace("&", "%26").replace("(", "%28").replace(")", "%29") + "#enquire"
    weekend = f'<p class="pkg__small">{pkg["weekend"]}</p>' if pkg["weekend"] else ""
    body = f"""<main>
<section class="page-hero page-hero--slim">
  <div class="wrap">
    <h1>{pkg['h1']}</h1>
    <p>{pkg['lead']}</p>
  </div>
  {waves}
</section>
<section class="pkg">
  <div class="wrap pkg__grid">
    <div class="pkg__ph"><img src="{pkg['image']}" alt="{html.escape(pkg['alt'])}" style="object-position:{pkg['pos']}"></div>
    <div class="pkg__card">
      <p class="pkg__label">{pkg.get("label", "Private charter · Mon to Fri")}</p>
      <p class="pkg__price">{price}</p>
      <ul class="pkg__facts">{facts}</ul>
      {weekend}
      <a class="btn btn--pink" href="{book}">Check dates and enquire <svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
      <p class="pkg__small">Prices are nett, with no GST or service charge. Pay by <a href="paynow.html">PayNow</a> or bank transfer, or by card for an additional 3% fee. See all <a href="index.html#rates">rates</a> and our <a href="terms.html">terms</a>.</p>
    </div>
  </div>
  <div class="wrap pkg__incl">
    <h2>Always included</h2>
    <ul class="ticks">{incl}</ul>
    <p class="pkg__small">Boarding at <a href="getting-here.html">One Degree 15 Marina, Sentosa Cove</a>. Add food and drinks from our <a href="menu.html">menu</a>.</p>
  </div>
</section>
</main>
"""
    return h + body + foot


def feed(pkgs):
    items = []
    for p in pkgs:
        url = f"{SITE}/{p['slug']}.html"
        e = html.escape
        items.append(f"""    <item>
      <g:id>{p['id']}</g:id>
      <g:title>{e(p['name'])}</g:title>
      <g:description>{e(p['desc'])}</g:description>
      <g:link>{url}</g:link>
      <g:image_link>{SITE}/{p['image']}</g:image_link>
      <g:availability>in_stock</g:availability>
      <g:price>{p['price']:.2f} SGD</g:price>
      <g:condition>new</g:condition>
      <g:brand>Waga Mari</g:brand>
      <g:identifier_exists>no</g:identifier_exists>
      <g:product_type>Experiences &gt; Yacht charters &gt; Singapore</g:product_type>
      <g:shipping>
        <g:country>SG</g:country>
        <g:service>No shipping, board at Sentosa Cove</g:service>
        <g:price>0.00 SGD</g:price>
      </g:shipping>
    </item>""")
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n  <channel>\n'
            '    <title>Waga Mari Yacht Charters</title>\n'
            f'    <link>{SITE}/</link>\n'
            '    <description>Private catamaran charters in Singapore</description>\n'
            + "\n".join(items) + "\n  </channel>\n</rss>\n")


def main():
    src = (ROOT / "paynow.html").read_text()
    head = src[: src.index("<main>")]
    # faint animated logo in the hero banner, same as paynow/faq/getting-here
    waves = re.search(r'<svg class="waves waves--anim".*?</svg>', src, re.S).group(0)
    foot = src[src.index("</main>") + len("</main>\n"):]
    live = [p for p in PACKAGES if p["price"]]
    for p in live:
        (ROOT / f"{p['slug']}.html").write_text(page(p, head, foot, waves))
        print("wrote", p["slug"] + ".html")
    (ROOT / "google-shopping-feed.xml").write_text(feed(live))
    print("wrote google-shopping-feed.xml with", len(live), "items")


if __name__ == "__main__":
    main()
