"""Draws the two "Safety first" swim maps for teens-camps.html:
assets/img/camps-safety-map.svg (wide) and camps-safety-map-phone.svg (tall), plus a -still.svg of each.
The swimmers play behind the boat, swim to the beach together with a team member and the tender, and swim back.
The still pictures (reduced motion) show the group on its way to the beach."""
import base64, io, math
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
    ring = "" if mat else '<circle class="ring" r="19" fill="none" stroke="#fff" stroke-width="1.5" opacity=".35"/>'
    legs = (f'<g class="{"" if mat else "legs"}" opacity="{1 if mat else .5}" stroke-linecap="round" fill="none"><g class="{"" if mat else "kick"}"><path d="M12 -5L25 -8M12 5L25 7" stroke="#f2c9a0" stroke-width="4.5"/>'
            f'<path d="M9 -4.5L15 -6M9 4.5L15 5.5" stroke="{shorts}" stroke-width="7.5"/></g></g>')
    return (f'<g transform="translate({x} {y}) rotate({a})">{ring}{legs}'
            f'<path class="{"" if mat else "arms"}" d="M-6 -8L-15 -13M-6 8L-15 13" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="-9" y="-10" width="20" height="20" rx="6" fill="{top}"/><circle cx="-10" r="7" fill="{hair}"/></g>')

def view(cone, fill):  # what the lookout sees
    return f'<path d="{cone}" fill="{fill}"/>'

def palm(x, y, r=13):
    leaves = "".join(f'<path d="M0 0Q{r*.55:.1f} {-r*.42:.1f} {r} 0Q{r*.55:.1f} {r*.2:.1f} 0 0Z" transform="rotate({k*51})"/>' for k in range(7))
    return f'<g transform="translate({x} {y})" fill="#3f7d5a">{leaves}<circle r="2.5" fill="#2c5c41"/></g>'

def paddler(x, y, turn=0):  # paddleboarder kneeling, life jacket on
    return (f'<g transform="translate({x} {y}) rotate({turn})"><path d="M-40 0C-38 -11 -20 -12 4 -12C26 -12 38 -8 44 0C38 8 26 12 4 12C-20 12 -38 11 -40 0Z" fill="#fff"/><path d="M-30 0H34" stroke="{SKY}" stroke-width="3"/>'
            f'<g class="stroke"><path d="M12 -30L6 24" stroke="{NAVY}" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="5.500" cy="26" rx="4" ry="7" fill="{NAVY}"/>'
            '<path d="M-2 -8L10 -14M-2 8L8 11" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/></g>'
            f'<rect x="-14" y="-11" width="18" height="22" rx="6" fill="#ff8a3d" stroke="{NAVY}" stroke-width="1"/>'
            f'<path d="M-9 -11V11" stroke="{NAVY}" stroke-width="2"/><circle cx="1" r="7" fill="#3a2a20"/></g>')

# Animation. A track is a list of (second, x, y, heading) stops; heading 0 = right, 90 = down. Between stops people move
# evenly, smoothed so that starts, stops and turns are gentle. Everything loops after LOOP seconds.
LOOP, STEP, STILL_AT = 34, .5, 16.4

def pose(track, t):  # smoothed position at second t
    first, last = track[0], (LOOP,) + tuple(track[0][1:])
    wind = 360 * round((track[-1][3] - first[3]) / 360)  # a full turn over the loop is fine
    stops = track + [last[:3] + (first[3] + wind,)]
    def at(u):
        laps, u = divmod(u, LOOP)
        k = max(n for n, p in enumerate(stops) if p[0] <= u)
        a, b = stops[k], stops[min(k + 1, len(stops) - 1)]
        f = (u - a[0]) / (b[0] - a[0]) if b[0] > a[0] else 0
        return [a[n] + f * (b[n] - a[n]) + (laps * wind if n == 3 else 0) for n in (1, 2, 3)]
    w = [(d / 6, math.exp(-.5 * (d / 6 / .5) ** 2)) for d in range(-9, 10)]
    total = sum(g for _, g in w)
    return [sum(g * at(t + d)[n] for d, g in w) / total for n in range(3)]

class Moves:
    """Collects the keyframes of one drawing."""
    def __init__(self):
        self.css, self.n = [], 0
    def __call__(self, track, body, turn=0, spin=True):  # turn: degrees between the way the body is drawn and heading 0
        self.n += 1
        def tf(t, unit):
            x, y, a = pose(track, t)
            px, deg = ("px", "deg") if unit else ("", "")
            return f"translate({x:.1f}{px},{y:.1f}{px})" + (f" rotate({round(a + turn, 1):g}{deg})" if spin else "")
        frames = "".join(f"{100 * k * STEP / LOOP:.2f}%{{transform:{tf(k * STEP, True)}}}" for k in range(int(LOOP / STEP) + 1))
        self.css.append(f"@keyframes m{self.n}{{{frames}}}.m{self.n}{{animation:m{self.n} {LOOP}s linear infinite}}")
        return f'<g class="m{self.n}" transform="{tf(STILL_AT, False)}">{body}</g>'
    def style(self):
        def at(*t):
            return ",".join(f"{100 * x / LOOP:.1f}%" for x in t)
        def ashore(water, sand):  # one look in the water, another on the beach
            return f"0%,{at(LAND - .4)}{{{water}}}{at(LAND + .6, LEAVE)}{{{sand}}}{at(LEAVE + 1)},100%{{{water}}}"
        legs, ring = ashore("opacity:.5;transform:none", "opacity:1;transform:scaleX(.45)"), ashore("opacity:.35", "opacity:0")
        return ("<style>" + "".join(self.css)
                + f"@keyframes legs{{{legs}}}@keyframes ring{{{ring}}}"
                + "@keyframes kick{from{transform:scaleX(.86)}to{transform:scaleX(1.06)}}@keyframes arms{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}"
                + f".swim .legs{{animation:legs {LOOP}s linear infinite}}.swim .ring{{animation:ring {LOOP}s linear infinite}}"
                + ".kick{animation:kick .7s ease-in-out infinite alternate}.arms{animation:arms 1.1s ease-in-out infinite alternate}"
                + ".stroke{animation:stroke 1.2s ease-in-out infinite alternate}@keyframes stroke{from{transform:translate(5px,0) rotate(7deg)}to{transform:translate(-5px,0) rotate(-9deg)}}"
                + "@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>")

def sway(x, y, low, high, rounds, shift=0):  # swing gently around x, y: from low to high degrees and back
    return [(t, x, y, (low + high) / 2 - (high - low) / 2 * math.cos(2 * math.pi * (rounds * t / LOOP + shift))) for t in range(LOOP)]

def afloat(mv, boat_end, knot, swing, turn, line, mat):
    """The mat drifts on its line: line and mat swing around the back of the boat, and the mat turns a little around its knot."""
    def around(x, y, body):
        return f'<g transform="translate({-x} {-y})">{body}</g>'
    return mv(sway(*boat_end, *swing), around(*boat_end, mv(sway(*knot, *turn), around(*knot, mat)) + line))

GATHER, GO, SHORE, LAND, LEAVE, BACK, NEAR = 8, 11, 17.5, 19, 23.5, 25.5, 31  # seconds

def trip(home, near, far, sand, h0, out, back):
    """Play around home, line up, swim across, stand on the sand, swim back. out / back: headings of the swim; h0: heading at home."""
    x, y = home
    return [(0, x, y, h0), (2, x + 9, y - 6, h0 + 25), (4, x + 3, y + 7, h0 - 15), (6, x - 8, y + 2, h0 + 12), (GATHER, x, y, h0),
            (GO, *near, out), (SHORE, *far, out), (LAND, *sand, out), (LAND + 1.2, *sand, out + (back - out) * .92), (LEAVE, *sand, back),
            (BACK, *far, back), (NEAR, *near, back), (LOOP - .8, x, y, h0 + 360 * round((back - h0) / 360))]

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
    under = ('<circle class="ring" cx="3" r="21" fill="none" stroke="#fff" stroke-width="1.5" opacity=".35"/><g class="legs" opacity=".5"><path class="kick" d="M-8 -5L-22 -8M-8 5L-22 7" stroke="#f2c9a0" stroke-width="4.5" stroke-linecap="round"/></g>' if water
             else f'<ellipse cx="-1" cy="1.5" rx="10" ry="16" fill="{NAVY}" opacity=".25"/>')
    return (f'<g transform="translate({x} {y}) rotate({turn}) scale(1.15)">{under}<path class="{"arms" if water else ""}" d="{arms}" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>'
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

def svg(w, h, body, style=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{style}<defs>{BOAT}{TENDER}'
            f'<linearGradient id="v" x1="0" x2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
            f'<linearGradient id="vd" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
            f'<rect width="{w}" height="{h}" fill="#33507f"/>{body}</svg>\n')

TEAM_BOAT = '<g transform="scale(-1.25 1.25) translate(-37 -19)"><use href="#tender"/></g>'  # tender around its middle, bow at heading 0

def save(name, w, h, body, moves):
    (OUT / f"{name}.svg").write_text(svg(w, h, body, moves.style()))
    (OUT / f"{name}-still.svg").write_text(svg(w, h, body))

def wide():
    mv = Moves()
    # two rounds near the boat; on the other side whenever the tender turns
    PADDLE = [(0, 904, 298, 0), (2, 930, 298, 0), (4, 930, 297, -180), (8.5, 784, 300, -180), (10.5, 784, 298, -360), (15, 928, 299, -360), (17, 926, 299, -540),
              (20.5, 790, 300, -540), (23, 788, 298, -720), (29, 890, 299, -720)]
    BESIDE = [(t + n * 17, x, y, a) for n in (0, 1) for t, x, y, a in  # up and down beside the mat, facing it at each end
              [(0, 660, 280, -97), (2, 660, 281, -97), (3.2, 652, 286, -187), (6.8, 594, 292, -187), (8, 588, 288, -97), (10.5, 588, 287, -97), (11.7, 596, 292, -7), (15.3, 652, 285, -7)]]
    def kid(home, row, sand, h0, **look):
        x, y = row
        return mv(trip(home, (650 + x, 112 + y), (945 + x, 118 + y), sand, h0, 360, 180), swimmer(0, 0, 0, **look), 180)
    body = (ripples([(70, 50), (30, 290), (250, 40), (330, 312), (470, 300)])
        + '<path d="M1030 0C985 50 1010 110 990 170C970 230 1000 290 975 340H1120V0Z" fill="#fff" opacity=".14"/>'
        + f'<path d="M1050 0C1008 55 1030 110 1012 170C994 235 1022 285 1000 340H1120V0Z" fill="{SAND}"/>'
        + palm(1082, 44, 24) + palm(1056, 84, 18) + palm(1090, 270, 25) + palm(1058, 308, 19)
        + view("M389 170L780 -146H880V486H780Z", "url(#v)")
        + anchor("M108 170C84 170 66 144 48 146", 38, 146)
        + boat(420, 170) + lookout(386, 170)
        + afloat(mv, (393, 198), (567, 228), (0, 4, 3), (-2, 4, 4, .3), towline("M393 198C440 200 505 232 567 228", 567, 228),
            f'<rect x="560" y="196" width="130" height="50" rx="12" fill="{MAT}" transform="rotate(-7 625 221)"/>'
            + swimmer(601, 220, 170, mat=True, top="#3b82c4", shorts="#1c3b6b") + swimmer(655, 213, 14, "#c79a55", True, "#1f8a7a", "#e4572e")
            + mv(BESIDE, crew(0, 0, 0, True)))  # swims along with the children on the mat
        + swimmer(131, 143, 4, mat=True, top="#8b5fbf", shorts="#1c3b6b") + swimmer(131, 199, -4, "#c79a55", True, "#e4572e", "#2fa38f") + crew(181, 171, 180, arms=SIDES)  # front deck
        + mv(PADDLE, paddler(0, 0)) + mv([(t, x - 66, min(y + 8, 316), 0) for t, x, y, _ in PADDLE], num(4, 0, 0), spin=False)
        + '<g class="swim">'
        + kid((582, 54), (-4, -22), (1044, 119), 190, top="#e4572e") + kid((630, 154), (0, 22), (1044, 188), 156, hair="#7a4a28", top="#2fa38f")
        + kid((658, 54), (48, -22), (1076, 121), 210, hair="#c79a55", top="#8b5fbf") + kid((702, 154), (52, 22), (1076, 186), 240, top="#3b82c4")
        # the team member swims last both ways: walks up the beach past the children, follows them back and swims through the group to the boat side
        + mv([(0, 746, 102, 180), (7, 594, 102, 180), (9.5, 584, 110, 290), (GO, 588, 112, 360), (SHORE, 884, 118, 360), (LAND, 1008, 153, 360), (LAND + 1.2, 1016, 153, 360),
              (22, 1104, 153, 360), (23, 1104, 153, 540), (LEAVE + .4, 1104, 153, 540), (BACK, 1054, 122, 540), (NEAR, 764, 112, 540), (LOOP - .8, 750, 103, 540)], crew(0, 0, 0, True)) + "</g>"
        + mv([(0, 776, 230, 0), (GO, 776, 230, 0), (SHORE, 908, 232, 0), (LAND + 1, 910, 232, 0), (LEAVE, 910, 232, 180), (BACK, 908, 232, 180), (NEAR, 776, 230, 180), (LOOP - .5, 776, 230, 360)], TEAM_BOAT)
        + mv([(0, 846, 230, 0), (GO, 846, 230, 0), (SHORE, 976, 232, 0), (BACK, 976, 232, 0), (NEAR, 846, 230, 0)], num(2, 0, 0), spin=False)
        + mv([(0, 728, 46, 0), (GATHER, 728, 46, 0), (GO, 716, 44, 0), (SHORE, 924, 48, 0), (BACK, 924, 48, 0), (NEAR, 716, 44, 0), (LOOP - .8, 728, 46, 0)], num(3, 0, 0), spin=False)
        + num(1, 38, 112) + num(2, 356, 170) + num(5, 976, 52) + num(6, 444, 234))
    save("camps-safety-map", 1120, 340, body, mv)

def tall():  # phone: turned upright, whole boat so the anchor shows
    mv = Moves()
    LAP = LOOP / 28  # two rounds in the lane beside the mat, number 4 behind the board
    PADDLE = [((t + n * 14) * LAP, x, y, a - n * 360) for n in (0, 1) for t, x, y, a in
              [(0, 316, 368, -90), (5, 321, 244, -90), (6, 315, 232, -180), (7, 319, 242, -270), (12, 318, 362, -270), (13, 310, 372, -360)]]
    FOUR = [((t + n * 14) * LAP, x, y, 0) for n in (0, 1) for t, x, y in
            [(0, 246, 376), (1.5, 288, 388), (3, 319, 366), (5, 319, 304), (5.7, 288, 256), (6.6, 250, 230), (8.3, 296, 200), (10, 321, 238), (11.5, 320, 282), (12.5, 280, 338), (13.3, 246, 372)]]
    BESIDE = [(t + n * 17, x, y, a) for n in (0, 1) for t, x, y, a in  # to the right only while the paddler is up beside the mat
              [(0, 178, 366, -75), (3, 178, 366, -75), (4, 184, 368, -5), (6.8, 236, 363, -5), (7.8, 240, 361, -92), (9.5, 240, 361, -92), (10.5, 234, 363, -182), (13.3, 186, 368, -182), (14.3, 178, 366, -75)]]
    def kid(home, row, sand, h0, **look):
        x, y = row
        return mv(trip(home, (84 + x, 318 + y), (84 + x, 452 + y), sand, h0, 90, 270), swimmer(0, 0, 0, **look), 180)
    body = ('<g transform="translate(0 128)">'
        + ripples([(16, 20), (290, 60), (278, -90), (14, 180)])
        + '<path d="M0 500C60 480 120 504 180 492C250 478 300 502 360 484V590H0Z" fill="#fff" opacity=".14"/>'
        + f'<path d="M0 518C60 498 120 522 180 510C250 496 300 520 360 502V590H0Z" fill="{SAND}"/>'
        + palm(326, 532, 21) + palm(290, 548, 15)
        + view("M180 156L-150 330V420H510V330Z", "url(#vd)")
        + anchor("M180 -50C180 -92 152 -118 114 -109", 104, -108)
        + boat(180, 178, 90, .3) + lookout(180, 153, 90)
        + afloat(mv, (203, 158), (224, 294), (0, 4, 3), (-4, 4, 4, .3), towline("M203 158C196 190 206 250 224 294", 224, 294),
            f'<rect x="170" y="288" width="116" height="48" rx="12" fill="{MAT}" transform="rotate(-6 228 312)"/>'
            + swimmer(205, 314, 170, mat=True, top="#3b82c4", shorts="#1c3b6b") + swimmer(255, 307, 14, "#c79a55", True, "#1f8a7a", "#e4572e")
            + mv(BESIDE, crew(0, 0, 0, True)))
        + swimmer(159, -27, 92, mat=True, top="#8b5fbf", shorts="#1c3b6b") + swimmer(201, -27, 88, "#c79a55", True, "#e4572e", "#2fa38f") + crew(180, 15, -90, arms=SIDES)
        + mv(PADDLE, paddler(0, 0)) + mv(FOUR, num(4, 0, 0), spin=False)
        + '<g class="swim">'
        + kid((40, 236), (-22, 26), (66, 546), 190, top="#e4572e") + kid((132, 258), (22, 22), (168, 546), 156, hair="#7a4a28", top="#2fa38f")
        + kid((40, 306), (-22, 72), (100, 548), 210, hair="#c79a55", top="#8b5fbf") + kid((130, 324), (22, 68), (134, 545), 240, top="#3b82c4")
        + mv([(0, 85, 420, 270), (7, 86, 244, 270), (9.5, 86, 250, 380), (GO, 84, 288, 450), (SHORE, 84, 414, 450), (LAND, 114, 504, 450), (LAND + 1.2, 118, 508, 450),
              (21, 176, 506, 420), (21.9, 212, 524, 470), (22.8, 212, 556, 560), (23.3, 212, 558, 630), (LEAVE + .4, 210, 560, 630), (BACK, 100, 572, 630), (NEAR, 84, 438, 630), (LOOP - .8, 85, 426, 630)], crew(0, 0, 0, True)) + "</g>"
        + mv([(0, 196, 428, 180), (GO, 196, 428, 180), (SHORE, 208, 450, 100), (LEAVE, 208, 450, 100), (BACK, 208, 450, 100), (NEAR, 196, 428, 180)], TEAM_BOAT)
        + mv([(0, 268, 428, 0), (GO, 268, 428, 0), (SHORE, 254, 460, 0), (BACK, 254, 460, 0), (NEAR, 268, 428, 0)], num(2, 0, 0), spin=False)
        + mv([(0, 22, 374, 0), (GATHER, 22, 374, 0), (GO, 21, 366, 0), (SHORE, 21, 476, 0), (BACK, 21, 476, 0), (NEAR, 21, 366, 0), (LOOP - .8, 22, 374, 0)], num(3, 0, 0), spin=False)
        + num(1, 54, -90) + num(2, 180, 121) + num(5, 28, 540) + num(6, 122, 204) + "</g>")
    save("camps-safety-map-phone", 360, 718, body, mv)

wide()
tall()
