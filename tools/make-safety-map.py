"""Draws the two "Safety first" swim-area maps for teens-camps.html:
assets/img/camps-safety-map.svg (wide) and camps-safety-map-phone.svg (tall)."""
import math
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent / "assets/img"
SKY, NAVY, JACKET, MAT = "#84acd9", "#14233a", "#ff8a3d", "#f3c34a"

# Catamaran from above, bow at the left, 300 x 170, stern edge at x=300
BOAT = f"""<g id="boat">
<path d="M4 26C40 8 90 4 140 4H292Q300 4 300 12V40Q300 48 292 48H140C90 48 40 44 4 26Z" fill="#fff"/>
<path d="M4 144C40 126 90 122 140 122H292Q300 122 300 130V158Q300 166 292 166H140C90 166 40 162 4 144Z" fill="#fff"/>
<path d="M52 46H112V124H52Z" fill="#fff" opacity=".28"/>
<path d="M52 59H112M52 72H112M52 85H112M52 98H112M52 111H112M67 46V124M82 46V124M97 46V124" stroke="#fff" stroke-width="1" opacity=".6"/>
<path d="M50 40V130" stroke="#fff" stroke-width="5"/>
<rect x="110" y="32" width="168" height="106" rx="16" fill="#f4f6f9"/>
<path d="M136 48Q122 85 136 122L152 116Q144 85 152 54Z" fill="{NAVY}" opacity=".85"/>
<rect x="158" y="46" width="66" height="78" rx="10" fill="#dfe6ef"/>
<path d="M118 85H250" stroke="{SKY}" stroke-width="7" stroke-linecap="round"/><circle cx="118" cy="85" r="5" fill="{NAVY}"/>
<rect x="234" y="44" width="40" height="82" rx="6" fill="#c9a77a"/><path d="M244 44V126M254 44V126M264 44V126" stroke="#a98658" stroke-width="1"/>
<path d="M282 10V42M289 10V42M282 128V160M289 128V160" stroke="{NAVY}" stroke-width="1.5" opacity=".35"/>
</g>"""
# Tender, pointing left, about 74 x 38
TENDER = f"""<g id="tender"><path d="M0 19C10 4 22 0 36 0H66Q72 0 72 6V32Q72 38 66 38H36C22 38 10 34 0 19Z" fill="#cfd8e4"/>
<path d="M14 19C20 11 28 9 38 9H64V29H38C28 29 20 27 14 19Z" fill="{NAVY}"/><rect x="71" y="13" width="9" height="12" rx="3" fill="#fff"/>
<circle cx="50" cy="19" r="7" fill="#f2c9a0"/></g>"""
# Passing motorboat, pointing up, with its wake
PASSING = """<g id="passing" opacity=".5"><path d="M20 0C32 14 36 28 36 44V72Q36 78 30 78H10Q4 78 4 72V44C4 28 8 14 20 0Z" fill="#fff"/>
<path d="M11 40H29V56H11Z" fill="#14233a" opacity=".6"/><path d="M8 88C4 110 -4 128 -14 146M32 88C36 110 44 128 54 146" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/></g>"""

def swimmer(x, y, a=0, hair="#3a2a20"):
    return (f'<g transform="translate({x} {y}) rotate({a})"><circle r="19" fill="none" stroke="#fff" stroke-width="1.5" opacity=".35"/>'
            f'<path d="M-6 -8L-15 -13M-6 8L-15 13" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="-9" y="-10" width="20" height="20" rx="6" fill="{JACKET}"/><path d="M2 -10V10" stroke="{NAVY}" stroke-width="2"/><circle cx="-10" r="7" fill="{hair}"/></g>')

def bez(p, n):  # n evenly spaced points on a chain of cubics
    pts = []
    for s in p:
        for i in range(200):
            t = i / 200; u = 1 - t
            pts.append(tuple(u**3*s[0][k] + 3*u*u*t*s[1][k] + 3*u*t*t*s[2][k] + t**3*s[3][k] for k in (0, 1)))
    pts.append(p[-1][3])
    d = [0]
    for a, b in zip(pts, pts[1:]): d.append(d[-1] + math.dist(a, b))
    return [pts[min(range(len(d)), key=lambda j: abs(d[j] - d[-1]*i/(n+1)))] for i in range(1, n+1)]

def rope(p, n):
    path = f"M{p[0][0][0]} {p[0][0][1]}" + "".join(f"C{s[1][0]} {s[1][1]} {s[2][0]} {s[2][1]} {s[3][0]} {s[3][1]}" for s in p)
    return (f'<path d="{path}Z" fill="{SKY}" opacity=".22"/><path d="{path}" fill="none" stroke="#fff" stroke-width="3"/>'
            + "".join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="8.5" fill="{JACKET}" stroke="#fff" stroke-width="2.5"/>' for x, y in bez(p, n)))

def view(p, cone, fill):  # what the lookout sees, kept inside the rope
    path = f"M{p[0][0][0]} {p[0][0][1]}" + "".join(f"C{s[1][0]} {s[1][1]} {s[2][0]} {s[2][1]} {s[3][0]} {s[3][1]}" for s in p)
    return f'<clipPath id="c"><path d="{path}Z"/></clipPath><path d="{cone}" fill="{fill}" clip-path="url(#c)"/>'

def num(n, x, y):
    return (f'<circle cx="{x}" cy="{y}" r="18" fill="#fff" stroke="{NAVY}" stroke-width="3"/><text x="{x}" y="{y+6.5}" text-anchor="middle" '
            f'font-family="Figtree,Arial,Helvetica,sans-serif" font-weight="800" font-size="19" fill="{NAVY}">{n}</text>')

def lookout(x, y):
    return f'<circle cx="{x}" cy="{y}" r="11" fill="{SKY}" stroke="{NAVY}" stroke-width="2.5"/><circle cx="{x}" cy="{y}" r="5.5" fill="{NAVY}"/>'

def ripples(pts):
    return "".join(f'<path d="M{x} {y}q9 -8 18 0t18 0t18 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".16"/>' for x, y in pts)

def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{BOAT}{TENDER}{PASSING}'
            f'<linearGradient id="v" x1="0" x2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
            f'<linearGradient id="vd" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
            f'<rect width="{w}" height="{h}" fill="#33507f"/>{body}</svg>\n')

wide = [[(420, 92), (520, 20), (800, 10), (800, 170)], [(800, 170), (800, 330), (520, 320), (420, 248)]]
(OUT / "camps-safety-map.svg").write_text(svg(1120, 340,
    ripples([(40, 50), (30, 290), (250, 40), (330, 312), (860, 60), (850, 300), (1000, 290), (930, 200)])
    + '<path d="M170 170H28" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>'
    + rope(wide, 11) + view(wide, "M402 170L760 -150H900V490H760Z", "url(#v)")
    + '<use href="#boat" x="120" y="85"/>' + lookout(400, 170)
    + f'<rect x="560" y="196" width="130" height="50" rx="12" fill="{MAT}" transform="rotate(-7 625 221)"/>'
    + swimmer(590, 221, 170) + swimmer(655, 214, 20, "#c79a55") + swimmer(545, 110, 10) + swimmer(590, 124, -14, "#7a4a28") + swimmer(690, 120, 30, "#c79a55") + swimmer(722, 156, 60)
    + '<use href="#tender" x="868" y="151"/><use href="#passing" x="1040" y="70"/>'
    + num(1, 372, 138) + num(2, 446, 206) + num(3, 908, 122) + num(4, 800, 170)))

tall = [[(102, 176), (0, 240), (20, 400), (170, 400)], [(170, 400), (320, 400), (340, 240), (258, 176)]]
(OUT / "camps-safety-map-phone.svg").write_text(svg(360, 480,
    ripples([(14, 60), (290, 90), (20, 440), (200, 456)])
    + rope(tall, 9) + view(tall, "M180 158L-100 330V420H460V330Z", "url(#vd)")
    + '<use href="#boat" transform="translate(265 -122) rotate(90)"/>' + lookout(180, 158)
    + f'<rect x="150" y="296" width="116" height="48" rx="12" fill="{MAT}" transform="rotate(-6 208 320)"/>'
    + swimmer(180, 322, 170) + swimmer(238, 314, 20, "#c79a55") + swimmer(88, 268, 10) + swimmer(120, 296, -14, "#7a4a28") + swimmer(222, 232, 60) + swimmer(258, 256, 30, "#c79a55")
    + '<use href="#tender" x="262" y="418"/>'
    + num(1, 148, 140) + num(2, 180, 206) + num(3, 240, 437) + num(4, 62, 350)))
