/* Homepage: as the page scrolls, three limes run up the island strip while the "Build your quote" triangle comes down on them. They end up in
   three drinks on the Waga Mari catamaran below. Scrolling back up plays it backwards. Purely decorative: opened, or with reduced motion,
   the triangle sits on the strip and the drinks are already served. Styles in quote-land.css; the triangle's shape is in price-calc. */
(function () {
  var strip = document.querySelector("#charters + .ticker-tilt"), root = document.documentElement;
  if (!strip || !document.querySelector("#charters > .pc")) return;
  function box() { return document.querySelector("#charters > .pc"); } /* price-calc.js swaps it when the charter changes */
  function add(html) { var d = document.createElement("div"); d.innerHTML = html; d.firstChild.setAttribute("aria-hidden", "true"); return strip.appendChild(d.firstChild); }
  var slices = [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<path transform="rotate(' + a + ')" d="M0 -3 L5.2 -13.5 Q0 -17.5 -5.2 -13.5Z" fill="#b5dc4e"/>'; }).join("");
  var wheel = '<circle r="21" fill="#6fa52a"/><circle r="18.5" fill="#eef7cf"/>' + slices;

  function glass(x) {
    return '<g class="q-glass" transform="translate(' + x + ' 149) scale(.86)"><path d="M8 -50 L19 -74 L28 -76" fill="none" stroke="#edb84f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g clip-path="url(#q-gl)"><rect x="-22" y="-54" width="44" height="56" fill="#33435c"/><g class="q-drink"><rect x="-22" y="-42" width="44" height="46" fill="#b5dc4e"/><rect x="-12" y="-38" width="12" height="12" rx="2" fill="#fff" opacity=".55" transform="rotate(-14 -6 -32)"/><rect x="0" y="-26" width="12" height="12" rx="2" fill="#fff" opacity=".45" transform="rotate(18 6 -20)"/></g></g>' +
      '<path d="M-17 -52 L-13 -3 Q-12.5 0 -10 0 H10 Q12.5 0 13 -3 L17 -52" fill="none" stroke="#fafbfc" stroke-width="2.8" stroke-linecap="round"/><g class="q-rim" transform="translate(-15 -54) scale(.7)">' + wheel + "</g></g>";
  }

  add('<svg class="q-boat" viewBox="0 0 364 226"><clipPath id="q-gl"><path d="M-17 -52 H17 L13 -3 Q12.5 0 10 0 H-10 Q-12.5 0 -13 -3Z"/></clipPath><g class="q-boat__in">' +
    '<path d="M180 8 L341 147" stroke="#84acd9" stroke-width="1.5"/><path d="M180 8 L36 152" stroke="#84acd9" stroke-width="1.5"/>' +
    '<path d="M175 14 Q150 74 84 106 L175 112Z" fill="#84acd9"/><path d="M152 62 L175 64 M126 86 L175 89" stroke="#14233a" stroke-width="1.5" opacity=".35"/>' +
    '<path d="M180 6 V126" stroke="#fafbfc" stroke-width="5" stroke-linecap="round"/><path d="M80 111 L180 116" stroke="#fafbfc" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M58 124 H88 M62 124 V152" stroke="#fafbfc" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M80 154 L86 130 Q87 125 93 125 L196 123 Q206 123 213 131 L232 154Z" fill="#fafbfc"/><path d="M96 134 H112 V147 H93Z M117 134 H139 V147 H117Z M144 134 H166 V147 H144Z M171 134 H197 Q203 134 207 139 L213 147 H171Z" fill="#14233a"/>' +
    [250, 286, 322].map(glass).join("") +
    '<path d="M16 184 L18 172 H32 L36 161 H44 L48 150 L339 147 Q344 147 343 153 L337 194 Q336 200 328 200 H28 Q15 200 16 184Z" fill="#fafbfc"/><path d="M17 190 L338 187 L337 194 Q336 200 328 200 H28 Q18 200 17 190Z" fill="#84acd9"/>' +
    '<rect x="62" y="160" width="20" height="11" rx="3" fill="#14233a"/><rect x="290" y="159" width="20" height="11" rx="3" fill="#14233a"/><text x="186" y="176" text-anchor="middle">WAGA MARI</text></g>' +
    '<path d="M-14 203 q14 -9 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t14 0" fill="none" stroke="#84acd9" stroke-width="4" stroke-linecap="round"/><path d="M46 217 q14 -8 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0" fill="none" stroke="#84acd9" stroke-width="3" stroke-linecap="round" opacity=".5"/></svg>');
  var glasses = [].slice.call(strip.querySelectorAll(".q-glass"));
  function serve(on) { glasses.forEach(function (g) { g.classList.toggle("is-full", on); }); }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { serve(true); return; }

  var SIZE = [.78, .66, .84], track = add('<div class="q-track">' + SIZE.map(function (z) { return '<svg class="q-lime" style="--z:' + z + '" viewBox="0 0 100 110">' +
    '<g class="sweat" fill="#84acd9"><path d="M4 26 q-7 7 -1 11 q6 -2 1 -11Z"/><path d="M-6 46 q-7 7 -1 11 q6 -2 1 -11Z"/></g>' +
    '<path class="arm"/><path class="leg"/><path class="shoe"/>' +
    '<g class="bod"><path d="M7 48 Q4 44 9 40 Q18 12 50 12 Q82 12 91 40 Q97 44 93 48 Q97 53 91 57 Q82 84 50 84 Q18 84 9 57 Q3 53 7 48Z" fill="#9bcb3c" stroke="#6fa52a" stroke-width="3"/><path d="M22 34 Q30 21 44 20" fill="none" stroke="#d9efa0" stroke-width="5" stroke-linecap="round"/>' +
    '<g class="eyes"><circle cx="54" cy="40" r="11" fill="#fff"/><circle cx="77" cy="40" r="10" fill="#fff"/><circle class="pu" cx="53" cy="35" r="4.6" fill="#14233a"/><circle class="pu" cx="76" cy="35" r="4.4" fill="#14233a"/></g>' +
    '<path d="M50 24 L60 21 M71 21 L81 25" stroke="#14233a" stroke-width="3.4" stroke-linecap="round"/><ellipse class="mouth" cx="66" cy="63" rx="9" ry="7" fill="#14233a"/></g>' +
    '<path class="arm"/><path class="leg"/><path class="shoe"/></svg>'; }).join("") + "</div>");
  var drops = [], limes = [].map.call(track.children, function (e) {
    for (var n = 0; n < 9; n++) drops.push(add('<i class="q-juice"></i>'));
    return { e: e, legs: e.querySelectorAll(".leg"), shoes: e.querySelectorAll(".shoe"), arms: e.querySelectorAll(".arm"), eyes: e.querySelector(".eyes"), slice: add('<svg class="q-wheel" viewBox="-22 -22 44 44">' + wheel + "</svg>") };
  });

  var at = null, run = 0, busy = false, up, wide, tilt, flights = [];
  function measure() {
    var css = getComputedStyle(box());
    wide = track.offsetWidth; up = parseFloat(css.marginTop) - Math.min(48, Math.max(30, innerWidth * .03)); tilt = Math.atan(parseFloat(getComputedStyle(root).getPropertyValue("--q-r")) / innerWidth) || 0;
    limes.forEach(function (l, i) { l.size = up * SIZE[i]; });
  }
  function pose() {
    var gap = up * (1 - at * at) * Math.cos(tilt), room = Math.min(up * 1.02, wide * .2), far = Math.min(wide * .5, wide * .9 - room * 3);
    limes.forEach(function (l, n) {
      /* the small one in the middle falls behind, then catches up */
      var x = wide * .06 + room * n + far * run - (n === 1 ? room * .9 * run * (1 - run) : 0), size = l.size, y = Math.max(.02, Math.min(1, gap / (size * 1.1))), a = x / (size * .42) + n * 2;
      l.e.style.transform = "translateX(" + x.toFixed(1) + "px) scale(" + (1 + (1 - y) * .5).toFixed(3) + "," + y.toFixed(3) + ")";
      l.e.style.visibility = at === 1 ? "hidden" : "";
      [0, 1].forEach(function (i) {
        var p = a + i * Math.PI, hx = 44 + i * 12, fx = hx + 21 * Math.cos(p), fy = 105 - Math.max(0, 17 * Math.sin(p)), kx = (hx + fx) / 2 + 9, ky = (80 + fy) / 2 - 1, s = Math.cos(p + Math.PI) * 11;
        l.legs[i].setAttribute("d", "M" + hx + " 80 Q" + kx + " " + ky + " " + fx + " " + fy); l.shoes[i].setAttribute("d", "M" + (fx - 1) + " " + fy + " h8");
        l.arms[i].setAttribute("d", i ? "M22 58 Q" + (10 + s / 2) + " 52 " + (6 + s) + " " + (34 - s / 2) : "M88 56 Q" + (102 + s / 2) + " 50 " + (103 + s) + " " + (32 + s / 2));
      });
      l.eyes.setAttribute("transform", "translate(65 40) scale(1 " + (1 / Math.sqrt(Math.max(y, .3))).toFixed(2) + ") translate(-65 -40)");
    });
  }
  function mid(e) { var q = e.getBoundingClientRect(), s = strip.getBoundingClientRect(); return [q.left + q.width / 2 - s.left, q.top + q.height / 2 - s.top, q.width]; }
  function splat() {
    if (!drops[0].animate) { serve(true); return; }
    limes.forEach(function (l, n) {
      l.e.style.visibility = ""; var o = mid(l.e), t = mid(glasses[n].querySelector(".q-rim")), size = l.size; l.e.style.visibility = "hidden";
      drops.slice(n * 9, n * 9 + 9).forEach(function (d, i) {
        var side = i % 2 ? 1 : -1, v = size * (.3 + (i * 7 % 8) / 7), lift = size * (.3 + (i * 5 % 7) / 9), k = .55 + ((i + n) * 3 % 5) / 5, f = [];
        for (var j = 0; j <= 8; j++) { var u = j / 8, dx = side * (size * .3 + v * u), dy = -Math.tan(tilt) * dx - 4 * lift * u * (1 - u) + lift * .8 * u * u; f.push({ transform: "translate(" + (o[0] + dx) + "px," + (o[1] + dy) + "px) scale(" + k * (1 - u * .5) + ")", opacity: u < .7 ? 1 : (1 - u) / .3 }); }
        d.animate(f, { duration: 480 + (i * 11 % 6) * 60, easing: "cubic-bezier(.1,.6,.5,1)" });
      });
      var g = [], hi = Math.min(o[1], t[1]) - size * .8, k0 = size / 44 * .8, k1 = t[2] / 44, c = 2 * hi - (o[1] + t[1]) / 2;
      for (var j = 0; j <= 16; j++) { var u = j / 16, m = 1 - u; g.push({ transform: "translate(" + (m * o[0] + u * t[0]) + "px," + (m * m * o[1] + 2 * m * u * c + u * u * t[1]) + "px) rotate(" + u * 720 + "deg) scale(" + (m * k0 + u * k1) + ")", opacity: 1 }); }
      var fly = l.slice.animate(g, { duration: 900, delay: (2 - n) * 170, easing: "cubic-bezier(.3,.3,.7,.9)" }); flights.push(fly); /* the leader lands first, in the glass at the bow */
      fly.onfinish = function () { glasses[n].classList.add("is-full"); var hull = strip.querySelector(".q-boat__in"); hull.animate([{ transform: "none" }, { transform: "translateY(6px)" }, { transform: "translateY(-2px)" }, { transform: "none" }], { duration: 500, easing: "ease-out" }); };
    });
  }
  function step() {
    var b = box(), r = strip.getBoundingClientRect(), h = innerHeight, open = b.querySelector(".pc-tog").getAttribute("aria-expanded") === "true";
    var u = (h * .86 - (r.top + r.height / 2)) / (h * .34), to = open ? 1 : Math.max(0, Math.min(1, u)), go = open ? 1 : Math.max(0, Math.min(1, (u + .45) / 1.45)), was = at;
    function ease(a, z) { return Math.abs(z - a) < .003 ? z : a + (z - a) * .16; }
    if (at === null) { at = to; run = go; if (at === 1) serve(true); } else { at = ease(at, to); run = ease(run, go); }
    b.style.translate = at < 1 ? "0 calc(var(--q-up) * " + (at * at - 1).toFixed(4) + ")" : "";
    pose();
    if (at === 1 && was !== null && was < 1) { root.classList.add("q-land"); splat(); }
    else if (at < .9) { root.classList.remove("q-land"); serve(false); flights.forEach(function (f) { f.cancel(); }); flights = []; }
    busy = at !== to || run !== go; if (busy) requestAnimationFrame(step);
  }
  function kick() { if (!busy) { busy = true; requestAnimationFrame(step); } }
  measure(); step();
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", function () { measure(); pose(); kick(); });
  document.addEventListener("click", function () { setTimeout(kick, 0); });
  if (document.fonts) document.fonts.ready.then(function () { measure(); pose(); });
})();
