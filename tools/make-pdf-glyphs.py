# Prints Unbounded ExtraBold (800) glyph outlines as PDF path operators (font units, y up) for assets/buffet-pick.js.
# Usage: python3 tools/make-pdf-glyphs.py Unbounded-800.woff2 "CHARS" > glyphs.json  (needs fonttools + brotli)
import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
f = TTFont(sys.argv[1]); gs = f.getGlyphSet(); cmap = f.getBestCmap(); hm = f['hmtx']
class P(BasePen):
    def __init__(s, gs): super().__init__(gs); s.o=[]; s.cur=(0,0)
    def r(s,v): return str(round(v))
    def _moveTo(s,p): s.o.append(f"{s.r(p[0])} {s.r(p[1])} m"); s.cur=p
    def _lineTo(s,p): s.o.append(f"{s.r(p[0])} {s.r(p[1])} l"); s.cur=p
    def _curveToOne(s,a,b,c): s.o.append(" ".join(s.r(v) for v in (*a,*b,*c))+" c"); s.cur=c
    def _qCurveToOne(s,a,b):
        p0=s.cur; c1=(p0[0]+2/3*(a[0]-p0[0]),p0[1]+2/3*(a[1]-p0[1])); c2=(b[0]+2/3*(a[0]-b[0]),b[1]+2/3*(a[1]-b[1]))
        s._curveToOne(c1,c2,b)
    def _closePath(s): s.o.append("h")
out={}
for ch in sys.argv[2]:
    n=cmap[ord(ch)]; p=P(gs); gs[n].draw(p); out[ch]=[hm[n][0]," ".join(p.o)]
print(json.dumps(out,separators=(',',':')))
