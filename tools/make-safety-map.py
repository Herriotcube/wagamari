"""Draws the two "Safety first" swim maps for teens-camps.html:
assets/img/camps-safety-map.svg (wide) and camps-safety-map-phone.svg (tall)."""
import base64, io
from pathlib import Path
from PIL import Image
OUT = Path(__file__).resolve().parent.parent / "assets/img"
SKY, NAVY, MAT, SAND = "#84acd9", "#14233a", "#f3c34a", "#ead7ae"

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
def swimmer(x, y, a=0, hair="#3a2a20", mat=False, shorts="#2b6cb0", top="#e4572e"):  # legs show faintly through the water, fully on the mat
    ring = "" if mat else '<circle r="19" fill="none" stroke="#fff" stroke-width="1.5" opacity=".35"/>'
    legs = (f'<g opacity="{1 if mat else .5}" stroke-linecap="round" fill="none"><path d="M12 -5L25 -8M12 5L25 7" stroke="#f2c9a0" stroke-width="4.5"/>'
            f'<path d="M9 -4.5L15 -6M9 4.5L15 5.5" stroke="{shorts}" stroke-width="7.5"/></g>')
    return (f'<g transform="translate({x} {y}) rotate({a})">{ring}{legs}'
            f'<path d="M-6 -8L-15 -13M-6 8L-15 13" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="-9" y="-10" width="20" height="20" rx="6" fill="{top}"/><circle cx="-10" r="7" fill="{hair}"/></g>')

def view(cone, fill):  # what the lookout sees
    return f'<path d="{cone}" fill="{fill}"/>'

def palm(x, y, r=13):
    leaves = "".join(f'<path d="M0 0Q{r*.55:.1f} {-r*.42:.1f} {r} 0Q{r*.55:.1f} {r*.2:.1f} 0 0Z" transform="rotate({k*51})"/>' for k in range(7))
    return f'<g transform="translate({x} {y})" fill="#3f7d5a">{leaves}<circle r="2.5" fill="#2c5c41"/></g>'

def paddler(x, y, turn=0):  # paddleboarder kneeling, life jacket on
    return (f'<g transform="translate({x} {y}) rotate({turn})"><path d="M-40 0C-38 -11 -20 -12 4 -12C26 -12 38 -8 44 0C38 8 26 12 4 12C-20 12 -38 11 -40 0Z" fill="#fff"/>'
            f'<path d="M-30 0H34" stroke="{SKY}" stroke-width="3"/><path d="M12 -30L6 24" stroke="{NAVY}" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="5.500" cy="26" rx="4" ry="7" fill="{NAVY}"/>'
            f'<path d="M-2 -8L10 -14M-2 8L8 11" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/><rect x="-14" y="-11" width="18" height="22" rx="6" fill="#ff8a3d" stroke="{NAVY}" stroke-width="1"/>'
            f'<path d="M-9 -11V11" stroke="{NAVY}" stroke-width="2"/><circle cx="1" r="7" fill="#3a2a20"/></g>')

def route(d, head):  # group swim to the beach
    return f'<path d="{d}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/><path d="{head}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'

def num(n, x, y):
    return (f'<circle cx="{x}" cy="{y}" r="18" fill="#fff" stroke="{NAVY}" stroke-width="3"/><text x="{x}" y="{y+6.5}" text-anchor="middle" '
            f'font-family="Figtree,Arial,Helvetica,sans-serif" font-weight="800" font-size="19" fill="{NAVY}">{n}</text>')

def lookout(x, y, turn=0):  # crew member from above, facing the swimmers, binoculars up
    return (f'<g transform="translate({x} {y}) rotate({turn}) scale(1.15)"><ellipse cx="-1" cy="1.5" rx="10" ry="16" fill="{NAVY}" opacity=".25"/>'
            f'<path d="M0 -12L11 -5M0 12L11 5" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="-7" y="-15" width="13" height="30" rx="6.5" fill="{SKY}" stroke="{NAVY}" stroke-width="1.5"/>'
            f'<rect x="7" y="-5.5" width="9" height="4.5" rx="1.5" fill="{NAVY}"/><rect x="7" y="1" width="9" height="4.5" rx="1.5" fill="{NAVY}"/>'
            f'<circle r="8" fill="#fff" stroke="{NAVY}" stroke-width="1.5"/><path d="M5 -6Q12 0 5 6Z" fill="#fff" stroke="{NAVY}" stroke-width="1.5"/></g>')

def crew(x, y, turn=0, water=False, arms="M0 -12L12 -14M0 12L12 14"):  # the rest of the team: same cap and top as the lookout, no binoculars
    under = ('<circle cx="3" r="21" fill="none" stroke="#fff" stroke-width="1.5" opacity=".35"/><path d="M-8 -5L-22 -8M-8 5L-22 7" stroke="#f2c9a0" stroke-width="4.5" stroke-linecap="round" opacity=".5"/>' if water
             else f'<ellipse cx="-1" cy="1.5" rx="10" ry="16" fill="{NAVY}" opacity=".25"/>')
    return (f'<g transform="translate({x} {y}) rotate({turn}) scale(1.15)">{under}<path d="{arms}" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="-7" y="-15" width="13" height="30" rx="6.5" fill="{SKY}" stroke="{NAVY}" stroke-width="1.5"/>'
            f'<circle r="8" fill="#fff" stroke="{NAVY}" stroke-width="1.5"/><path d="M5 -6Q12 0 5 6Z" fill="#fff" stroke="{NAVY}" stroke-width="1.5"/></g>')

SIDES = "M0 -14L-3 -18M0 14L-3 18"  # arms by the side

def towline(d, x, y):  # thin line from the back of the boat to the mat
    return f'<path d="{d}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="{x}" cy="{y}" r="3" fill="{NAVY}"/>'

def anchor(line, x, y):  # anchor symbol with its ring at x, y, and the dotted line from the bow
    return (f'<path d="{line}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>'
            f'<g transform="translate({x} {y})" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">'
            f'<circle r="5.5" stroke-width="4"/><path d="M0 7V44M-10 15H10M-20 26C-18 38 -10 44 0 44C10 44 18 38 20 26M-25 31L-20 24L-14 30M25 31L20 24L14 30"/></g>')

def ripples(pts):
    return "".join(f'<path d="M{x} {y}q9 -8 18 0t18 0t18 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".16"/>' for x, y in pts)

def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{BOAT}{TENDER}'
            f'<linearGradient id="v" x1="0" x2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
            f'<linearGradient id="vd" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
            f'<rect width="{w}" height="{h}" fill="#33507f"/>{body}</svg>\n')

(OUT / "camps-safety-map.svg").write_text(svg(1120, 340,
    ripples([(70, 50), (30, 290), (250, 40), (330, 312), (820, 50), (470, 300)])
    + '<path d="M1030 0C985 50 1010 110 990 170C970 230 1000 290 975 340H1120V0Z" fill="#fff" opacity=".14"/>'
    + f'<path d="M1050 0C1008 55 1030 110 1012 170C994 235 1022 285 1000 340H1120V0Z" fill="{SAND}"/>'
    + palm(1082, 48, 24) + palm(1058, 92, 19) + palm(1090, 262, 26) + palm(1060, 304, 20)
    + view("M389 170L780 -146H880V486H780Z", "url(#v)")
    + route("M762 160C830 130 910 140 984 160", "M977 149L989 161L974 169")
    + anchor("M108 170C84 170 66 144 48 146", 38, 146)
    + boat(420, 170) + lookout(386, 170)
    + f'<rect x="560" y="196" width="130" height="50" rx="12" fill="{MAT}" transform="rotate(-7 625 221)"/>'
    + towline("M393 198C440 200 505 232 567 228", 567, 228)
    + swimmer(601, 220, 170, mat=True, top="#3b82c4", shorts="#1c3b6b") + swimmer(655, 213, 14, "#c79a55", True, "#1f8a7a", "#e4572e")
    + swimmer(528, 104, 10, top="#e4572e") + swimmer(588, 146, -24, "#7a4a28", top="#2fa38f") + swimmer(646, 86, 30, "#c79a55", top="#8b5fbf") + swimmer(712, 138, 60, top="#3b82c4")
    + '<use href="#tender" transform="translate(912 178) scale(-1.25 1.25)"/>'
    + paddler(800, 282, -8)
    + crew(652, 142, 180, True) + crew(636, 286, -97, True)  # two in the water
    + swimmer(131, 143, 4, mat=True, top="#8b5fbf", shorts="#1c3b6b") + swimmer(131, 199, -4, "#c79a55", True, "#e4572e", "#2fa38f") + crew(181, 171, 180, arms=SIDES)  # front deck
    + num(1, 38, 112) + num(2, 356, 170) + num(2, 936, 202) + num(3, 596, 92) + num(4, 734, 290) + num(5, 868, 138) + num(6, 444, 234)))

# phone: turned upright, whole boat so the anchor shows
(OUT / "camps-safety-map-phone.svg").write_text(svg(360, 656,
    '<g transform="translate(0 128)">'
    + ripples([(16, 20), (290, 60), (278, -90), (14, 200)])
    + '<path d="M0 470C60 450 120 474 180 462C250 448 300 472 360 454V536H0Z" fill="#fff" opacity=".14"/>'
    + f'<path d="M0 488C60 468 120 492 180 480C250 466 300 490 360 472V536H0Z" fill="{SAND}"/>'
    + palm(28, 510, 19) + palm(326, 502, 21) + palm(290, 518, 15)
    + view("M180 156L-150 330V420H510V330Z", "url(#vd)")
    + route("M88 326C66 360 76 426 94 462", "M81 457L95 466L101 450")
    + anchor("M180 -50C180 -92 152 -118 114 -109", 104, -108)
    + boat(180, 178, 90, .3) + lookout(180, 153, 90)
    + f'<rect x="170" y="288" width="116" height="48" rx="12" fill="{MAT}" transform="rotate(-6 228 312)"/>'
    + towline("M203 158C196 190 206 250 224 294", 224, 294)
    + swimmer(205, 314, 170, mat=True, top="#3b82c4", shorts="#1c3b6b") + swimmer(255, 307, 14, "#c79a55", True, "#1f8a7a", "#e4572e")
    + swimmer(62, 238, 10, top="#e4572e") + swimmer(124, 262, -24, "#7a4a28", top="#2fa38f") + swimmer(270, 226, 60, top="#3b82c4") + swimmer(84, 300, 30, "#c79a55", top="#8b5fbf")
    + '<use href="#tender" transform="translate(150 398) scale(1.2)"/>'
    + paddler(294, 374, -6)
    + crew(164, 228, 150, True) + crew(152, 366, -50, True)
    + swimmer(159, -27, 92, mat=True, top="#8b5fbf", shorts="#1c3b6b") + swimmer(201, -27, 88, "#c79a55", True, "#e4572e", "#2fa38f") + crew(180, 15, -90, arms=SIDES)
    + num(1, 54, -90) + num(2, 180, 121) + num(2, 276, 422) + num(3, 32, 284) + num(4, 230, 372) + num(5, 72, 394) + num(6, 122, 204) + "</g>"))
