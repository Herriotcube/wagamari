"""Draws the two "Safety first" swim-area maps for teens-camps.html:
assets/img/camps-safety-map.svg (wide) and camps-safety-map-phone.svg (tall)."""
import base64, io, math
from pathlib import Path
from PIL import Image
OUT = Path(__file__).resolve().parent.parent / "assets/img"
SKY, NAVY, JACKET, MAT = "#84acd9", "#14233a", "#ff8a3d", "#f3c34a"

# Waga Mari from above: the deck tour's flybridge plan, turned so the bow is at the left and cut out
# along the hull (the plan has a white background). BOAT_* is in the turned plan's 830 x 506 pixels.
SCALE, STERN, MID = .42, 816, 270.5
HULL = ("M17 116Q20 110 35 105Q66 94 100 84.5Q150 72 200 64Q250 57 300 53Q360 48 420 46.5Q470 45 510 45Q560 46 610 48.5L680 53Q715 56 750 59.5"
        "Q775 63 790 68Q806 73 812 77.5Q817 95 816.5 115Q816 135 812 153L795 157L765 168L751 172V364L765 371L795 382L813 386Q817 403 816 420Q816 445 813 463"
        "Q808 467 800 470Q776 477 750 481Q715 486 680 489Q640 493 600 494Q555 496 510 496H420Q360 493 300 487.5Q250 482 200 474Q150 465 100 453Q66 444 35 433Q20 428 17 424"
        "Q22 415 36 411V406L51 405L100 389.5Q145 380 193 373.5Q199 372 199 367V290L195 287V255L199 251V172Q199 168 193 167Q145 160 100 149.5L51 136L36 135V130.5Q22 124 17 116Z")
_buf = io.BytesIO()
Image.open(OUT / "deck-plan-flybridge.jpg").rotate(180).save(_buf, "JPEG", quality=88)
BOAT = f"""<clipPath id="hull"><path d="{HULL}"/></clipPath>
<pattern id="net" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V12M0 0H12" stroke="#fff" stroke-width="1.8" opacity=".75"/></pattern>
<g id="boat"><path d="{HULL}" fill="{NAVY}" opacity=".3" transform="translate(5 9)"/>
<path d="M200 170L70 143V406L200 374Z" fill="#fff" opacity=".22"/><path d="M200 170L70 143V406L200 374Z" fill="url(#net)"/>
<path d="M70 140V409" stroke="#fff" stroke-width="7"/><path d="M70 271H200" stroke="#fff" stroke-width="9"/>
<image href="data:image/jpeg;base64,{base64.b64encode(_buf.getvalue()).decode()}" width="830" height="506" clip-path="url(#hull)"/></g>"""

def boat(x, y, turn=0, scale=SCALE):  # middle of the stern at x, y
    return f'<use href="#boat" transform="translate({x} {y}) rotate({turn}) scale({scale}) translate({-STERN} {-MID})"/>'
# Tender, pointing left, about 74 x 38
TENDER = f"""<g id="tender"><path d="M0 19C10 4 22 0 36 0H66Q72 0 72 6V32Q72 38 66 38H36C22 38 10 34 0 19Z" fill="#cfd8e4"/>
<path d="M14 19C20 11 28 9 38 9H64V29H38C28 29 20 27 14 19Z" fill="{NAVY}"/><rect x="71" y="13" width="9" height="12" rx="3" fill="#fff"/>
<g transform="translate(50 19) rotate(180) scale(.86)"><path d="M0 -12L13 -6M0 12L-22 3" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>
<rect x="-7" y="-15" width="13" height="30" rx="6.5" fill="{SKY}" stroke="{NAVY}" stroke-width="1.5"/>
<circle r="8" fill="#fff" stroke="{NAVY}" stroke-width="1.5"/><path d="M5 -6Q12 0 5 6Z" fill="#fff" stroke="{NAVY}" stroke-width="1.5"/></g></g>"""
# Passing motorboat, pointing up, with its wake
PASSING = """<g id="passing" opacity=".5"><path d="M20 0C32 14 36 28 36 44V72Q36 78 30 78H10Q4 78 4 72V44C4 28 8 14 20 0Z" fill="#fff"/>
<path d="M11 40H29V56H11Z" fill="#14233a" opacity=".6"/><path d="M8 88C4 110 -4 128 -14 146M32 88C36 110 44 128 54 146" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/></g>"""

def swimmer(x, y, a=0, hair="#3a2a20", mat=False, shorts="#2b6cb0"):  # legs show faintly through the water, fully on the mat
    ring = "" if mat else '<circle r="19" fill="none" stroke="#fff" stroke-width="1.5" opacity=".35"/>'
    legs = (f'<g opacity="{1 if mat else .5}" stroke-linecap="round" fill="none"><path d="M12 -5L25 -8M12 5L25 7" stroke="#f2c9a0" stroke-width="4.5"/>'
            f'<path d="M9 -4.5L15 -6M9 4.5L15 5.5" stroke="{shorts}" stroke-width="7.5"/></g>')
    return (f'<g transform="translate({x} {y}) rotate({a})">{ring}{legs}'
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

def rope(p, n, seen=""):
    path = f"M{p[0][0][0]} {p[0][0][1]}" + "".join(f"C{s[1][0]} {s[1][1]} {s[2][0]} {s[2][1]} {s[3][0]} {s[3][1]}" for s in p)
    return (f'<path d="{path}Z" fill="{SKY}" opacity=".22"/>{seen}<path d="{path}" fill="none" stroke="#fff" stroke-width="3"/>'
            + "".join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="8.5" fill="{JACKET}" stroke="#fff" stroke-width="2.5"/>' for x, y in bez(p, n)))

def view(p, cone, fill):  # what the lookout sees, kept inside the rope
    path = f"M{p[0][0][0]} {p[0][0][1]}" + "".join(f"C{s[1][0]} {s[1][1]} {s[2][0]} {s[2][1]} {s[3][0]} {s[3][1]}" for s in p)
    return f'<clipPath id="c"><path d="{path}Z"/></clipPath><path d="{cone}" fill="{fill}" clip-path="url(#c)"/>'

def num(n, x, y):
    return (f'<circle cx="{x}" cy="{y}" r="18" fill="#fff" stroke="{NAVY}" stroke-width="3"/><text x="{x}" y="{y+6.5}" text-anchor="middle" '
            f'font-family="Figtree,Arial,Helvetica,sans-serif" font-weight="800" font-size="19" fill="{NAVY}">{n}</text>')

def lookout(x, y, turn=0):  # crew member from above, facing the swimmers, binoculars up
    return (f'<g transform="translate({x} {y}) rotate({turn}) scale(1.15)"><ellipse cx="-1" cy="1.5" rx="10" ry="16" fill="{NAVY}" opacity=".25"/>'
            f'<path d="M0 -12L11 -5M0 12L11 5" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="-7" y="-15" width="13" height="30" rx="6.5" fill="{SKY}" stroke="{NAVY}" stroke-width="1.5"/>'
            f'<rect x="7" y="-5.5" width="9" height="4.5" rx="1.5" fill="{NAVY}"/><rect x="7" y="1" width="9" height="4.5" rx="1.5" fill="{NAVY}"/>'
            f'<circle r="8" fill="#fff" stroke="{NAVY}" stroke-width="1.5"/><path d="M5 -6Q12 0 5 6Z" fill="#fff" stroke="{NAVY}" stroke-width="1.5"/></g>')

def towline(d, x, y):  # thin line from the back of the boat to the mat
    return f'<path d="{d}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="{x}" cy="{y}" r="3" fill="{NAVY}"/>'

def anchor(line, x, y):  # anchor symbol with its ring at x, y, and the dotted line from the bow
    return (f'<path d="{line}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>'
            f'<g transform="translate({x} {y})" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">'
            f'<circle r="5.5" stroke-width="4"/><path d="M0 7V44M-10 15H10M-20 26C-18 38 -10 44 0 44C10 44 18 38 20 26M-25 31L-20 24L-14 30M25 31L20 24L14 30"/></g>')

def ripples(pts):
    return "".join(f'<path d="M{x} {y}q9 -8 18 0t18 0t18 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".16"/>' for x, y in pts)

def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{BOAT}{TENDER}{PASSING}'
            f'<linearGradient id="v" x1="0" x2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
            f'<linearGradient id="vd" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
            f'<rect width="{w}" height="{h}" fill="#33507f"/>{body}</svg>\n')

wide = [[(417, 91), (520, 20), (800, 10), (800, 170)], [(800, 170), (800, 330), (520, 320), (417, 249)]]
(OUT / "camps-safety-map.svg").write_text(svg(1120, 340,
    ripples([(70, 50), (30, 290), (250, 40), (330, 312), (860, 60), (850, 300), (1000, 290), (930, 200)])
    + anchor("M108 170C84 170 66 144 48 146", 38, 146)
    + rope(wide, 11, view(wide, "M389 170L760 -150H900V490H760Z", "url(#v)"))
    + boat(420, 170) + lookout(386, 170)
    + f'<rect x="560" y="196" width="130" height="50" rx="12" fill="{MAT}" transform="rotate(-7 625 221)"/>'
    + towline("M393 198C440 200 505 232 567 228", 567, 228)
    + swimmer(601, 220, 170, mat=True) + swimmer(655, 213, 14, "#c79a55", True, "#1f8a7a") + swimmer(545, 110, 10) + swimmer(590, 124, -14, "#7a4a28") + swimmer(690, 120, 30, "#c79a55") + swimmer(722, 156, 60)
    + '<use href="#tender" transform="translate(864 146) scale(1.25)"/><use href="#passing" x="1040" y="70"/>'
    + num(1, 38, 112) + num(2, 800, 170) + num(3, 356, 170) + num(3, 908, 116) + num(4, 444, 234)))

tall = [[(123, 175), (0, 240), (20, 400), (170, 400)], [(170, 400), (320, 400), (340, 240), (237, 175)]]
(OUT / "camps-safety-map-phone.svg").write_text(svg(360, 594,
    '<g transform="translate(0 128)">'
    + ripples([(16, 20), (290, 60), (278, -90), (20, 440)])
    + anchor("M180 -50C180 -92 152 -118 114 -109", 104, -108)
    + rope(tall, 9, view(tall, "M180 156L-100 330V420H460V330Z", "url(#vd)"))
    + boat(180, 178, 90, .3) + lookout(180, 153, 90)
    + f'<rect x="150" y="296" width="116" height="48" rx="12" fill="{MAT}" transform="rotate(-6 208 320)"/>'
    + towline("M203 158C196 190 184 255 204 302", 204, 302)
    + swimmer(185, 322, 170, mat=True) + swimmer(235, 315, 14, "#c79a55", True, "#1f8a7a") + swimmer(88, 268, 10) + swimmer(120, 296, -14, "#7a4a28") + swimmer(222, 232, 60) + swimmer(258, 256, 30, "#c79a55")
    + '<use href="#tender" transform="translate(254 413) scale(1.2)"/>'
    + num(1, 54, -90) + num(2, 55, 341) + num(3, 180, 121) + num(3, 230, 436) + num(4, 124, 200) + "</g>"))
