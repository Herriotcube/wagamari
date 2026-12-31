/* Homepage: as the page scrolls, a lemon, a lime and an orange run up the island strip while the "Build your quote" triangle comes down on them. They end up in
   three drinks on the logo boat below. Scrolling back up plays it backwards. Purely decorative: opened, or with reduced motion,
   the triangle sits on the strip and the drinks are already served. Styles in quote-land.css; the triangle's shape is in price-calc. */
(function () {
  var strip = document.querySelector("#charters + .ticker-tilt"), root = document.documentElement;
  if (!strip || !document.querySelector("#charters > .pc")) return;
  function box() { return document.querySelector("#charters > .pc"); } /* price-calc.js swaps it when the charter changes */
  function add(html) { var d = document.createElement("div"); d.innerHTML = html; d.firstChild.setAttribute("aria-hidden", "true"); return strip.appendChild(d.firstChild); }
  /* z = size against the gap, skin/edge/shine = the fruit, juice = its drink, slice and splashes. In running order, last one leads. */
  var LIME = "M7 48 Q4 44 9 40 Q18 12 50 12 Q82 12 91 40 Q97 44 93 48 Q97 53 91 57 Q82 84 50 84 Q18 84 9 57 Q3 53 7 48Z", FRUIT = [
    { z: .78, skin: "#f7d934", edge: "#d9a814", shine: "#fdf3ae", juice: "#fbe45c", body: "M2 48 Q0 42 9 39 Q20 13 50 13 Q80 13 91 39 Q100 42 98 48 Q100 54 91 58 Q80 83 50 83 Q20 83 9 58 Q0 54 2 48Z" },
    { z: .66, skin: "#9bcb3c", edge: "#6fa52a", shine: "#d9efa0", juice: "#b5dc4e", body: LIME },
    { z: .84, skin: "#f5922f", edge: "#cf6c12", shine: "#fdd3a0", juice: "#fbab4b", body: "M50 10 A38 37 0 1 1 49.9 10Z", leaf: '<path d="M50 11 Q52 -3 69 -4 Q67 10 50 11Z" fill="#6fa52a"/><path d="M50 12 Q49 6 46 3" stroke="#5a4326" stroke-width="3.5" stroke-linecap="round" fill="none"/>' }];
  function wheel(f) { return '<circle r="21" fill="' + f.edge + '"/><circle r="18.5" fill="#fdf8e3"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<path transform="rotate(' + a + ')" d="M0 -3 L5.2 -13.5 Q0 -17.5 -5.2 -13.5Z" fill="' + f.juice + '"/>'; }).join(""); }

  function glass(x, n) {
    return '<g class="q-glass" transform="translate(' + x + ' 48.5) scale(.36)"><path d="M8 -50 L19 -74 L28 -76" fill="none" stroke="#edb84f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g clip-path="url(#q-gl)"><rect x="-22" y="-54" width="44" height="56" fill="#33435c"/><g class="q-drink"><rect x="-22" y="-42" width="44" height="46" fill="' + FRUIT[n].juice + '"/><rect x="-12" y="-38" width="12" height="12" rx="2" fill="#fff" opacity=".55" transform="rotate(-14 -6 -32)"/><rect x="0" y="-26" width="12" height="12" rx="2" fill="#fff" opacity=".45" transform="rotate(18 6 -20)"/></g></g>' +
      '<path d="M-17 -52 L-13 -3 Q-12.5 0 -10 0 H10 Q12.5 0 13 -3 L17 -52" fill="none" stroke="#fafbfc" stroke-width="2.8" stroke-linecap="round"/><g class="q-rim" transform="translate(-15 -54) scale(.7)">' + wheel(FRUIT[n]) + "</g></g>";
  }

  /* The logo boat, the same drawing that rides the wave above "Feast at anchor" (.food__boat in index.html), with drinks on deck */
  add('<svg class="q-boat" viewBox="-2 -20 104 116"><clipPath id="q-gl"><path d="M-17 -52 H17 L13 -3 Q12.5 0 10 0 H-10 Q-12.5 0 -13 -3Z"/></clipPath><g class="q-boat__in">' +
    '<path class="sail" d="M47,-12 L47,45 L14,45 Z"/><path class="sail" d="M51,-6 L51,45 L88,45 Z"/><path d="M49,-16 L49,50"/><path class="flag" d="M49,-16 L59,-12.5 L49,-9 Z"/>' +
    '<g class="q-bar">' + [62, 74.5, 87].map(glass).join("") + '</g><path class="deck" d="M8,50 H94"/>' +
    '<path class="logo" d="M10 50C17.5 50 23 66 30.5 66C38 66 43.6 50 51 50C58.5 50 64.1 66 71.5 66C79 66 84.6 50 92 50"/></g>' +
    '<path class="line" d="M6,70 H94"/><path class="logo refl" d="M10 90C17.5 90 23 74 30.5 74C38 74 43.6 90 51 90C58.5 90 64.1 74 71.5 74C79 74 84.6 90 92 90"/></svg>');
  var glasses = [].slice.call(strip.querySelectorAll(".q-glass"));
  function serve(on) { glasses.forEach(function (g) { g.classList.toggle("is-full", on); }); }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { serve(true); return; }

  var track = add('<div class="q-track">' + FRUIT.map(function (f) { return '<svg class="q-fruit" style="--z:' + f.z + '" viewBox="0 0 100 110">' +
    '<g class="sweat" fill="#84acd9"><path d="M4 26 q-7 7 -1 11 q6 -2 1 -11Z"/><path d="M-6 46 q-7 7 -1 11 q6 -2 1 -11Z"/></g>' +
    '<path class="arm"/><path class="leg"/><path class="shoe"/>' +
    '<g class="bod">' + (f.leaf || "") + '<path d="' + f.body + '" fill="' + f.skin + '" stroke="' + f.edge + '" stroke-width="3"/><path d="M22 34 Q30 21 44 20" fill="none" stroke="' + f.shine + '" stroke-width="5" stroke-linecap="round"/>' +
    '<g class="eyes"><circle cx="54" cy="40" r="11" fill="#fff"/><circle cx="77" cy="40" r="10" fill="#fff"/><circle class="pu" cx="53" cy="35" r="4.6" fill="#14233a"/><circle class="pu" cx="76" cy="35" r="4.4" fill="#14233a"/></g>' +
    '<path d="M50 24 L60 21 M71 21 L81 25" stroke="#14233a" stroke-width="3.4" stroke-linecap="round"/><ellipse class="mouth" cx="66" cy="63" rx="9" ry="7" fill="#14233a"/></g>' +
    '<path class="arm"/><path class="leg"/><path class="shoe"/></svg>'; }).join("") + "</div>");
  var drops = [], fruits = [].map.call(track.children, function (e, i) {
    for (var n = 0; n < 9; n++) drops.push(add('<i class="q-juice" style="background:' + FRUIT[i].juice + '"></i>'));
    return { e: e, legs: e.querySelectorAll(".leg"), shoes: e.querySelectorAll(".shoe"), arms: e.querySelectorAll(".arm"), eyes: e.querySelector(".eyes"), slice: add('<svg class="q-wheel" viewBox="-22 -22 44 44">' + wheel(FRUIT[i]) + "</svg>") };
  });

  var at = null, run = 0, busy = false, still, up, wide, tilt, flights = [];
  function measure() {
    var css = getComputedStyle(box());
    wide = track.offsetWidth; up = parseFloat(css.marginTop) - Math.min(48, Math.max(30, innerWidth * .03)); tilt = Math.atan(parseFloat(getComputedStyle(root).getPropertyValue("--q-r")) / innerWidth) || 0;
    fruits.forEach(function (l, i) { l.size = up * FRUIT[i].z; });
  }
  function pose() {
    var gap = up * (1 - at * at) * Math.cos(tilt), room = Math.min(up * 1.02, wide * .2), far = Math.min(wide * .5, wide * .9 - room * 3);
    fruits.forEach(function (l, n) {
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
    fruits.forEach(function (l, n) {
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
    busy = at !== to || run !== go; if (busy) requestAnimationFrame(step); else rest();
  }
  /* Page standing still: they glance left and right (q-still in quote-land.css) until it moves again */
  function rest() { clearTimeout(still); still = setTimeout(function () { track.classList.add("q-still"); }, 250); }
  function kick() { clearTimeout(still); track.classList.remove("q-still"); if (!busy) { busy = true; requestAnimationFrame(step); } }
  measure(); step();
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", function () { measure(); pose(); kick(); });
  document.addEventListener("click", function () { setTimeout(kick, 0); });
  if (document.fonts) document.fonts.ready.then(function () { measure(); pose(); });
})();
