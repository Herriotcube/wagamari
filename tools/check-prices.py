"""Checks that the price list in assets/price-calc.js matches the prices written on the pages.
Run from anywhere after changing a price: python3 tools/check-prices.py"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
js = (ROOT / "assets/price-calc.js").read_text()
raw = re.search(r"var P = (\{.*?\n  \});", js, re.S).group(1)
P = json.loads(re.sub(r"(\w+):", r'"\1":', raw))


def usd(n):
    return f"S${n:,}"


def text(f):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", (ROOT / f).read_text()).replace("&amp;", "&"))


B = P["buffet"]
rows = [P["wd"]["base"], P["we"]["base"], P["wd"]["full"], P["we"]["full"], P["guest4"], P["guest8"], P["overnight"]]
want = {
    "index.html": [usd(n) for n in rows + [P["late"], P["bbq"], P["grill"], P["slushy"], P["soft"], B["A"], P["camp"]]]
    + [f"+{P['hourPct']}%", f"Maximum {P['max']} guests", f"up to {P['maxOvernight']} guests"],
    "faq.html": [usd(P["wd"]["base"]), usd(P["we"]["base"]), f"extra guest is {usd(P['guest4'])}", f"{P['hourPct']}% of your 4-hour total", f"add {usd(P['late'])} per hour"],
    "charter-half-day.html": [usd(P["wd"]["base"]), usd(P["we"]["base"]), f"{usd(P['guest4'])} each"],
    "charter-sunset.html": [usd(P["wd"]["base"]), usd(P["we"]["base"]), f"{usd(P['guest4'])} each", f"{usd(P['late'])} per hour"],
    "charter-full-day.html": [usd(P["wd"]["full"]), usd(P["we"]["full"]), f"{usd(P['guest8'])} each"],
    "charter-overnight.html": [usd(P["overnight"])],
    "teens-camps.html": [usd(P["camp"])],
    "menu.html": [f"{usd(P[k])}" for k in ("bbq", "grill", "slushy", "soft", "free")] + [f"Menu {m} {usd(v)}" for m, v in B.items()],
}
bad = 0
for f, items in want.items():
    t = text(f)
    for i in items:
        if not re.search(re.escape(i) + r"(?![\d,]*\d)", t):
            bad += 1
            print(f"{f}: '{i}' is in price-calc.js but not on the page")
for k in ("wd", "we"):
    if f"includes {P[k]['incl']} guests" not in text("index.html"):
        bad += 1
        print(f"index.html: 'includes {P[k]['incl']} guests' not found")
print("Prices match on every page." if not bad else f"{bad} mismatch(es).")
sys.exit(bool(bad))
