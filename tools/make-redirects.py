#!/usr/bin/env python3
"""Builds small forwarding pages for the old Shopify addresses.

GitHub Pages can't send real 301 redirects. Google treats an instant
<meta refresh> on a normal page as a permanent redirect, which is stronger than
the JavaScript forwarding in 404.html (404.html still catches every other old
address). GitHub Pages serves pages/pricing.html at /pages/pricing.

Edit REDIRECTS below, then run from the repo root:
    python3 tools/make-redirects.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://wagamari.com"

REDIRECTS = {
    # seen in search results or links to the old site
    "pages/reviews": "/#reviews",
    "pages/media-feature": "/#captain",
    "pages/holiday-camps": "/teens-camps.html",
    "pages/pricing": "/#rates",
    "pages/packages": "/#charters",
    "pages/the-boat": "/#yacht",
    "pages/waga-mari-summer-camp-sign-up": "/teens-camps.html",
    "collections/sea-spirits-sunset-cocktail-cruises": "/charter-sunset.html",
    "collections/all/yacht-charter-singapore": "/#charters",
    "pages/waga-mari-food-menu": "/menu.html",
    "pages/availability": "/#enquire",
    "products/sunset-charter": "/charter-sunset.html",
    # standard Shopify addresses
    "pages/contact": "/#enquire",
    "pages/contact-us": "/#enquire",
    "pages/faq": "/faq.html",
    "pages/faqs": "/faq.html",
    "collections/all/index": "/#charters",
    "collections/index": "/#charters",
    "policies/refund-policy": "/terms.html#t6",
    "policies/shipping-policy": "/terms.html",
    "policies/terms-of-service": "/terms.html",
    "policies/privacy-policy": "/privacy.html",
}

PAGE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Waga Mari Yacht Charters</title>
<meta http-equiv="refresh" content="0; url={target}">
<link rel="canonical" href="{canonical}">
<meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body><p>This page has moved. <a href="{target}">Continue to Waga Mari</a>.</p></body>
</html>
"""


def main():
    for old, target in REDIRECTS.items():
        dest = target.split("#")[0]
        if dest != "/" and not (ROOT / dest.lstrip("/")).exists():
            raise SystemExit(f"{old}: {dest} does not exist")
        out = ROOT / f"{old}.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(PAGE.format(target=target, canonical=SITE + dest))
    print("wrote", len(REDIRECTS), "forwarding pages")


if __name__ == "__main__":
    main()
