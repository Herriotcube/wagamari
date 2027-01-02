/* Waga Mari price calculator: one price list and one quote function, used by the calculator on the charter pages
   ([data-price-calc], written by tools/make-charter-pages.py) and the live estimate in the enquiry form.
   Changing a price: change it in P below AND in the page text, then run tools/check-prices.py, which compares the two.
   Once a year: add the next year's public holidays (mom.gov.sg) to PH.
   Links from the charter pages: index.html?charter=<option>&pg=guests&ph=hours&pf=food (bbq-15 = for 15 people, buffet-AB20, drinks-free-12)&pl=23|24 (late finish)&pi=aged 2 or under&pd=date#enquire */
(function () {
  var P = {
    wd: { base: 1059, full: 1900, incl: 5 }, we: { base: 1819, full: 3274, incl: 10 },
    guest4: 80, guest8: 144, hourPct: 20, late: 150, overnight: 3600, camp: 875,
    bbq: 50, grill: 150, slushy: 350, soft: 15, free: 65,
    buffet: { A: 469, B: 519, C: 569, D: 669, E: 769 }, max: 28, maxOvernight: 6, infants: 10
  };
  /* Singapore public holidays for 2027 (mom.gov.sg), plus 1 Jan 2028 */
  var PH = ["2027-01-01", "2027-02-06", "2027-02-07", "2027-02-08", "2027-03-10", "2027-03-26", "2027-05-01", "2027-05-17", "2027-05-20", "2027-08-09", "2027-10-28", "2027-12-25", "2028-01-01"];
  function dayType(d) {
    if (!d) return "";
    if (/-(12-31|08-09)$/.test(d)) return "quote";
    var w = new Date(d + "T12:00:00Z").getUTCDay();
    return w === 0 || w === 6 || PH.indexOf(d) > -1 ? "we" : "wd";
  }
  function money(n) { var c = Math.round(n * 100) / 100; return "S$" + c.toLocaleString("en-US", c % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}); }
  function s(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  /* Buffets come for 10 guests plus steps of 5: one set for 10 or 15, two sets (a menu each) from 20 to 30 */
  var SIZES = [10, 15, 20, 25, 30];
  function sets(n) { return n <= 15 ? [n] : n === 20 ? [10, 10] : n === 25 ? [15, 10] : [15, 15]; }
  function suggest(g) { return Math.min(30, Math.max(10, Math.ceil(g / 5) * 5)); }
  /* The BBQ and free flow start at everyone who pays (g); a number the guest set themselves (n) never goes above that */
  function forN(n, g) { return n ? Math.min(n, g) : g; }
  /* What each buffet menu is, in a line (the dishes are on menu.html) */
  var MENUS = { A: ["The classic", "Local favourites, from coffee chicken to chilled cheng tng"], B: ["Classic with extras", "Menu A plus a fresh salad to start and a sweet treat to finish"],
    C: ["The wider spread", "Choose from chicken rendang, mala prawns and laksa goreng, with two desserts"], D: ["The hearty spread", "Menu C plus beef, lamb or duck and a richer dessert list"],
    E: ["The premium spread", "Choose from Angus beef cheek, baby lobster, scallops and salmon"] };
  /* q: { type: "hours"|"full"|"overnight"|"camp"|"groups"|"", day: "wd"|"we"|"quote", guests (everyone on board), infants (2 or under, free),
          hours, late: 0|23|24 (finish time after 10 pm), food: { bbq, grill, slushy, drinks: true|"soft"|"free", buffet: null|{ m, m2 } },
          np: { bbq, drinks, buffet } = how many people each is for, 0 or missing = everyone who pays (buffet: the size we suggest) } */
  function quote(q) {
    var L = [], from = false, g = Math.max(1, q.guests - Math.min(P.infants, q.infants || 0)), f = q.food || {}, np = q.np || {}, r = P[q.day], h = q.type === "full" ? 8 : q.hours || 4;
    var bb = forN(np.bbq, g), dg = forN(np.drinks, g);
    function add(t, n, sub) { L.push([t, n, sub || ""]); }
    if (!q.type || !q.guests) return null;
    if (q.type === "camp") add(s(g, "child").replace("childs", "children") + " × " + money(P.camp), P.camp * g, "five-day camp with food and drinks");
    else if (q.type === "groups" || q.day === "quote") return { quote: true };
    else if (q.type === "overnight") add("Overnight charter", P.overnight, "BBQ dinner, breakfast and soft drinks included");
    else {
      if (!r) return null;
      var x = Math.max(0, g - r.incl), base = h >= 8 ? r.full : r.base, pg = h >= 8 ? P.guest8 : P.guest4;
      add((h >= 8 ? "Full day, 8 hours" : "4-hour charter"), base, (q.day === "wd" ? "Mon to Fri" : "weekend or public holiday") + ", includes " + r.incl + " guests");
      if (x) add(s(x, "extra guest") + " × " + money(pg), x * pg);
      if (h > 4 && h < 8) add(s(h - 4, "extra hour"), (base + x * pg) * P.hourPct * (h - 4) / 100, P.hourPct + "% of the 4-hour total each");
      if (q.late) add("Finishing at " + (q.late === 24 ? "midnight" : "11 pm"), P.late * (q.late - 22), s(q.late - 22, "hour") + " after 10 pm" + (q.late > 23 ? " × " + money(P.late) : ""));
    }
    var charter = L.reduce(function (a, l) { return a + l[1]; }, 0);
    if (q.type !== "camp") {
      if (f.bbq && q.type !== "overnight") add("Signature BBQ", P.bbq * bb, s(bb, "guest") + " × " + money(P.bbq));
      if (f.grill && q.type !== "overnight") add("Grill service", P.grill, "you bring it, we grill it");
      if (f.buffet) {
        var b = f.buffet, any = !b.m, m1 = b.m || "A", m2 = b.m2 || m1, z = sets(np.buffet || suggest(g));
        from = from || any;
        if (z.length === 1 || m1 === m2) { var n = z[0] + (z[1] || 0); add(any ? "Buffet, from" : "Buffet menu " + m1, P.buffet[m1] * n / 10, "for " + n + " guests, " + money(P.buffet[m1]) + " per 10"); }
        else z.forEach(function (n, k) { var m = k ? m2 : m1; add("Buffet menu " + m, P.buffet[m] * n / 10, "for " + n + " guests, " + money(P.buffet[m]) + " per 10"); });
      }
      if (f.drinks) {
        var dAny = f.drinks === true, dh = q.type === "overnight" ? 4 : h, dp = (f.drinks === "free" || (dAny && q.type === "overnight") ? P.free : P.soft) * (100 + P.hourPct * (dh - 4)) / 100;
        from = from || (dAny && q.type !== "overnight");
        add(f.drinks === "free" || q.type === "overnight" ? "Free-flow prosecco, wine and beer" : dAny ? "Free-flow drinks, from" : "Free-flow soft drinks", dp * dg, s(dg, "guest") + " × " + money(dp) + ", " + dh + " hours");
      }
      if (f.slushy) add("Slushy cocktails", P.slushy, "5 litres");
    }
    var total = L.reduce(function (a, l) { return a + l[1]; }, 0);
    return { lines: L, total: total, charter: charter, from: from, spare: r && q.type !== "camp" && q.type !== "overnight" ? Math.max(0, r.incl - g) : 0 };
  }
  window.WMPrice = { P: P, quote: quote, dayType: dayType, money: money };

  /* Screen readers hear just the new total, once the visitor pauses */
  function say(el, t) { clearTimeout(el._t); if (el._was === undefined) { el._was = t; return; } el._t = setTimeout(function () { if (t !== el._was) { el._was = t; el.textContent = t; } }, 700); }
  function rows(q) { return q.lines.map(function (l) { return "<li><span>" + l[0] + (l[2] ? "<small>" + l[2] + "</small>" : "") + "</span><b>" + money(l[1]) + "</b></li>"; }).join(""); }
  function niceDate(d) { return new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }); }
  function chip(n, v, t, on, type) { return '<label class="pc-chip"><input type="' + (type || "radio") + '" name="' + n + '" value="' + v + '"' + (on ? " checked" : "") + "><span>" + t + "</span></label>"; }

  /* Redraw a block of choices only when they change, keeping the keyboard focus on the same choice */
  function paint(el, h) {
    if (el._h === h) return; el._h = h;
    var a = document.activeElement, q = a && el.contains(a) ? (a.name ? '[name="' + a.name + '"][value="' + a.value + '"]' : a.hasAttribute("data-i") ? '[data-i="' + a.getAttribute("data-i") + '"]' : a.hasAttribute("data-n") ? '[data-k="' + a.getAttribute("data-k") + '"][data-n="' + a.getAttribute("data-n") + '"]' : "") : "";
    el.innerHTML = h;
    if (q) { var b = el.querySelector(q); if (b) b.focus({ preventScroll: true }); }
  }
  function row(label, inner) { return '<div class="pc-sub" role="group" aria-label="' + label + '"><b>' + label + "</b>" + inner + "</div>"; }
  /* Light scale under the guest slider: every number for small charters, else 1, 10, 20 and the maximum with plain ticks between */
  function scale(max) {
    var t = "", v;
    for (v = 1; v <= max; v++) if (max < 11 || v === 1 || v === max || v % 5 === 0) t += '<i style="--v:' + (v - 1) / (max - 1) + '">' + (max < 11 || v === 1 || v === max || v % 10 === 0 ? v : "") + "</i>";
    return '<span class="pc-scale" aria-hidden="true">' + t + "</span>";
  }
  /* p = field name prefix, b = { m, m2 }, fixed = menu already picked on the menu page,
     size = the guest's own choice of buffet size, 0 = the size we suggest for the group (Martijn: people order more or less than the number on board) */
  function buffetRows(p, b, g, fixed, size) {
    var n = size || suggest(g), m = fixed || b.m, z = sets(n), m2 = z.length > 1 && m && b.m2 && b.m2 !== m ? b.m2 : "", n1 = m2 ? z[0] : n;
    return row("Buffet for how many?", SIZES.map(function (x) { return chip(p + "-bn", x, x, x === n); }).join("")) + '<p class="pc-hint">' + (g <= 10 ? "Our smallest buffet is for 10 guests." : "We suggest " + suggest(g) + " for your group. Pick more or less as you like.") + "</p>" +
      (fixed ? "" : '<div class="pc-menus" role="group" aria-label="Choose a menu"><p class="pc-mh"><b>' + (m2 ? "Menu for the first " + n1 : "Choose a menu") + '</b>' + (document.querySelector(".msec#buffet") ? '<a href="#buffet">' : '<a href="menu.html#buffet" target="_blank" rel="noopener">') + 'See every dish</a></p>' +
        Object.keys(MENUS).map(function (x) {
          return '<label class="pc-menu"><input type="radio" name="' + p + '-b" value="' + x + '"' + (x === m ? " checked" : "") + '><span class="pc-menu__in"><i>' + x + "</i><b>" + MENUS[x][0] + "</b><strong>" + money(P.buffet[x] * n1 / 10) + "</strong><small>" + MENUS[x][1] + "</small></span></label>";
        }).join("") + "</div>") +
      (z.length > 1 && m ? row("Mix in a second menu?", chip(p + "-b2", "", "No", !m2) + Object.keys(MENUS).filter(function (x) { return x !== m; }).map(function (x) { return chip(p + "-b2", x, x, x === m2); }).join("")) +
        (m2 ? '<p class="pc-hint">Menu ' + m + " for " + z[0] + " guests and menu " + m2 + " for " + z[1] + ".</p>" : "") : "");
  }
  function infantRow(n) { return '<div class="pc-inf"><span>Aged 2 or under <small>Free, but they count towards the total capacity (' + P.max + ' guests)</small></span><button type="button" data-i="-1" aria-label="One fewer aged 2 or under">−</button><output>' + n + '</output><button type="button" data-i="1"' + (n >= P.infants ? ' aria-disabled="true"' : "") + ' aria-label="One more aged 2 or under">+</button></div>'; }
  /* Guests included in the charter price and what one more costs, for the slider and the line under it. null: no set number (priced on request) */
  function allowance(type, day, h) {
    if (type === "overnight") return { n: P.maxOvernight, t: "Up to <b>" + P.maxOvernight + " guests included</b>, all at the same price." };
    var r = P[day]; if (!r) return null;
    h = type === "full" ? 8 : h;
    return { n: r.incl, t: "<b>" + r.incl + " guests included</b> " + (day === "wd" ? "Monday to Friday" : "on a weekend or public holiday") + ".<br>Then " + money(h >= 8 ? P.guest8 : P.guest4 * (100 + P.hourPct * (h - 4)) / 100) + " per extra guest" + (h >= 8 ? " for a full day (8 hours)" : h > 4 ? " for " + h + " hours" : "") + "." };
  }
  /* How many people the BBQ or free flow is for (Martijn: a part of the group is fine): k = "bbq" | "drinks", n = the guest's own number (0 = everyone), g = paying guests */
  function paxRow(k, n, g) {
    var v = forN(n, g), t = k === "bbq" ? "BBQ" : "Free flow";
    function b(d, off, l) { return '<button type="button" data-k="' + k + '" data-n="' + d + '"' + (off ? ' aria-disabled="true"' : "") + ' aria-label="' + t + " for one guest " + l + '">' + (d > 0 ? "+" : "−") + "</button>"; }
    return g < 2 ? "" : '<div class="pc-inf pc-np"><span>' + t + " for how many? <small>" + (v === g ? "all " + g + " guests" : v + " of " + g + " guests") + "</small></span>" + b(-1, v < 2, "fewer") + "<output>" + v + "</output>" + b(1, v >= g, "more") + "</div>" + (k === "drinks" ? '<p class="pc-hint">Not everyone joining? The rest can bring their own drinks. Free flow can\'t be mixed with bottles from our drinks list.</p>' : "");
  }
  /* A tap on one of those buttons, or a buffet size: back at the starting number it follows the group again */
  function setPax(np, b, g) { var k = b.getAttribute("data-k"), v = Math.max(1, forN(np[k], g) + +b.getAttribute("data-n")); np[k] = v >= g ? 0 : v; }
  function setSize(np, v, g) { np.buffet = +v === suggest(g) ? 0 : +v; }
  /* 8 hours is a full day, at the full-day rate (Herriot) */
  function hourName(h) { return h === 8 ? "Full day" : h + (h === 4 ? " hours" : "&nbsp;h"); }
  function longName(h) { return h === 8 ? "Full day, 8 hours" : h + " hours"; }
  function lateRow(p, v) { return row("Finish", [[0, "By 10 pm"], [23, "11 pm"], [24, "Midnight"]].map(function (x) { return chip(p + "-late", x[0], x[1], x[0] === v); }).join("")); }

  /* One button: the date itself decides weekday, weekend or public holiday price (Herriot). Until then the Monday to Friday price shows as "from" */
  var PICK = '<button type="button" class="pc-date" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><span>Pick your date</span></button>';
  function short(name) { return name.replace(/ \(.*/, "").replace("&", "&amp;"); }
  /* One appetising line per option: a bubble on hover or keyboard focus, or a line under the pills where there is no hover */
  function promo(v, night) {
    return { bbq: ["Ribeye, baby back ribs and burgers from Huber's Butchery, grilled on deck. Guests talk about it all the way home.", money(P.bbq) + " per guest"],
      buffet: ["Five halal-certified menus, from coffee chicken to seafood laksa goreng, served hot on board.", "From " + money(P.buffet.A) + " for 10 guests"],
      drinks: night ? ["Prosecco, wine and beer, chilled and poured for four hours.", money(P.free) + " per guest"] : ["Prosecco, wine and beer, or just soft drinks, chilled and poured for your whole charter.", "From " + money(P.soft) + " per guest for 4 hours"],
      slushy: ["Spritz, margarita, rum punch or Montegroni, frozen and straight from our slushy machine.", money(P.slushy) + " per 5 litres"],
      grill: ["You bring it, we grill it! Our crew does the cooking while you enjoy your day at sea.", money(P.grill)] }[v];
  }
  function foodChip(v, t, night) {
    var m = promo(v, night);
    return '<span class="pc-fd">' + chip("pc-food", v, t, 0, "checkbox").replace("<input ", '<input aria-describedby="pc-say-' + v + '" ') + '<span class="pc-bub" role="tooltip" id="pc-say-' + v + '">' + m[0] + " <b>" + m[1] + "</b></span></span>";
  }

  /* Homepage: the bar is a triangle whose sloping edge is the island strip (price-calc.css). Tilt the strip just enough to clear every
     word, whatever the screen width or the phone's text size, but never more than TILT: past that the right side keeps some height.
     x = how far across an item ends, v = how far down. */
  var TILT = Math.tan(10.5 * Math.PI / 180), WIDE = Math.tan(12.6 * Math.PI / 180); /* WIDE: computer screens, so the triangle still ends in a point beside the long button */
  var ASK = "LET'S GO!"; /* the closed bar's button, on every page */
  function refit() { var b = document.querySelector("#charters > .pc"); if (b) fit(b); }
  function fit(box) {
    var word = box.querySelector(".pc-tog__b i"), said = word.textContent; word.textContent = ASK; /* measure the closed bar, also while it is open */
    var t = box.querySelector(".pc-tog"), r = t.getBoundingClientRect(), w = document.createTreeWalker(t.querySelector(".pc-tog__t"), 4), left = 0, rise, spots = [], items = [t.querySelector(".pc-tog__i"), t.querySelector(".pc-tog__b")];
    while (w.nextNode()) { var rg = document.createRange(); rg.selectNodeContents(w.currentNode); items.push(rg); }
    items.forEach(function (it) { [].forEach.call(it.getClientRects(), function (q) { if (q.width) spots.push([Math.min((q.right - r.left + 8) / r.width, .95), q.bottom - r.top + 22]); }); });
    spots.forEach(function (s) { left = Math.max(left, s[1] / (1 - s[0])); });
    word.textContent = said;
    rise = Math.min(left, r.width * (r.width > 1000 ? WIDE : TILT));
    if (rise < left) { left = 0; spots.forEach(function (s) { left = Math.max(left, rise + s[1] - rise * (1 - s[0])); }); left = Math.max(left, rise); }
    var css = document.documentElement.style;
    css.setProperty("--q-l", Math.ceil(left) + "px"); css.setProperty("--q-r", rise.toFixed(1) + "px"); css.setProperty("--q-a", (Math.atan(rise / r.width) * 180 / Math.PI).toFixed(3) + "deg");
  }
  /* ---------- <div class="pc" data-charters> ----------
     data-charters holds every charter ({ charter, type, guests, late, incl, page }) and the guest picks one first. On a charter page
     data-own is that page's charter: it starts picked, and a line says so when the guest prices another one.
     Switching swaps in a fresh box; keep carries over what they had already chosen. */
  function mount(box, keep) {
    var all = JSON.parse(box.getAttribute("data-charters") || "null"), at = +box.getAttribute("data-at") || 0, one = all && all[at], own = all && box.hasAttribute("data-own") && all[box.getAttribute("data-own")];
    if (one) { ["charter", "type", "guests"].forEach(function (k) { box.setAttribute("data-" + k, one[k]); }); if (one.late) box.setAttribute("data-late", "1"); }
    var H = box.getAttribute("data-h") || "h2";
    var type = box.getAttribute("data-type"), max = type === "overnight" ? 6 : 28, ch = box.getAttribute("data-charter"), hrs = type === "hours", date = "";
    box.innerHTML =
      '<' + H + ' class="pc-h"><button type="button" class="pc-tog" aria-expanded="false" aria-controls="pc-body"><svg class="pc-tog__i" viewBox="3 1.5 18 21" aria-hidden="true"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M8 6.5h8v3H8zM8 13.5h.01M12 13.5h.01M16 13.5v4M8 17.5h.01M12 17.5h.01"/></svg><span class="pc-tog__t">Build <span class="turq">your quote</span><small>Your group, your extras, your total</small></span><span class="pc-tog__b"><i></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></button></' + H + '>' +
      '<div class="pc__body" id="pc-body" hidden><div class="pc__in">' +
      (one ? '<fieldset><legend>Which charter?</legend><div class="pc-row">' + all.map(function (c, i) { return chip("pc-charter", i, short(c.charter), i === at); }).join("") + "</div>" + (own && own !== one ? '<p class="pc-hint">Your quote is now for <b>' + short(ch) + "</b>. The rest of this page is about <b>" + short(own.charter) + '</b>. <a href="' + one.page + '" target="_blank" rel="noopener">See the ' + short(ch) + " page</a></p>" : "") + "</fieldset>"
        : "") +
      (type === "overnight" ? '<fieldset><legend>Which night?</legend>' + PICK + '</fieldset>' : '<fieldset><legend>Which date?</legend>' + PICK + '<p class="pc-hint pc-rate" role="status"></p></fieldset>') +
      '<div class="pc-f"><label for="pc-g">How many guests?</label><div class="pc-g"><button type="button" data-s="-1" aria-label="One guest fewer">−</button><output for="pc-g"></output><button type="button" data-s="1" aria-label="One guest more">+</button><div class="pc-sl"><input id="pc-g" type="range" aria-describedby="pc-inc" min="1" max="' + max + '" value="' + box.getAttribute("data-guests") + '">' + scale(max) + '<span class="pc-in" aria-hidden="true"></span></div><p class="pc-hint pc-inc" id="pc-inc"></p></div>' + (type === "overnight" ? "" : '<div class="pc-infs"></div>') + "</div>" +
      (hrs ? '<fieldset><legend>How long?</legend><div class="pc-row">' + [4, 5, 6, 7, 8].map(function (h) { return chip("pc-h", h, hourName(h), h === 4); }).join("") + "</div>" + (box.getAttribute("data-late") ? lateRow("pc", 0) : "") + "</fieldset>" : "") +
      '<fieldset><legend>Food &amp; drinks <small>optional</small></legend><div class="pc-row">' +
      [["bbq", "Signature BBQ"], ["buffet", "Buffet"], ["drinks", "Free-flow drinks"], ["slushy", "Slushy cocktails"], ["grill", "Grill service"]].filter(function (o) { return type !== "overnight" || (o[0] !== "bbq" && o[0] !== "grill"); }).map(function (o) { return foodChip(o[0], o[1], type === "overnight"); }).join("") + "</div>" +
      '<p class="pc-say" hidden></p><div class="pc-bbq"></div><div class="pc-buf"></div><div class="pc-dr" hidden>' + (type === "overnight" ? '<p class="pc-hint">Soft drinks are already included. This adds prosecco, wine and beer.</p>' : row("Drinks", chip("pc-drinks", "soft", "Soft drinks", 1) + chip("pc-drinks", "free", "Prosecco, wine and beer"))) + '<div class="pc-drn"></div></div></fieldset>' +
      '</div><a class="pc__bar" href="#pc-out"><span>Your <i>charter </i>quote</span><b></b></a><div class="pc__out" id="pc-out"></div></div><p class="pc-live" role="status"></p>';
    if (box.matches("#charters > .pc")) {
      /* the knife's handle: outline with a soft blue shading, the metal collar beside the blade (the rivets are in price-calc.css) */
      box.querySelector(".pc-tog").insertAdjacentHTML("beforeend", '<svg class="pc-knife" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><linearGradient id="pc-kn" x2="0" y2="1"><stop stop-color="#c3d5ea"/><stop offset=".2" stop-color="#f4f8fc"/><stop offset=".5" stop-color="#b4cae5"/><stop offset="1" stop-color="#6f97c6"/></linearGradient><linearGradient id="pc-kc" x2="0" y2="1"><stop stop-color="#8fa3bb"/><stop offset=".25" stop-color="#fff"/><stop offset="1" stop-color="#7f93ad"/></linearGradient><path fill="url(#pc-kn)" d="M100 0H10C3 0 0 8 0 22C0 46 1 70 3 86C4 98 9 102 15 97C27 87 38 76 58 75C78 74 86 82 92 94C94 98 97 100 100 100Z"/><path class="co" fill="url(#pc-kc)" d="M92 0V94C94 98 97 100 100 100V0Z"/></svg>');
      fit(box); if (!keep) { if (document.fonts) document.fonts.ready.then(refit); addEventListener("resize", refit); } }
    /* Closed until asked for: the bar itself, or any link to #price, opens it */
    var tog = box.querySelector(".pc-tog"), body = box.querySelector(".pc__body");
    function open(on) { body.hidden = !on; tog.setAttribute("aria-expanded", on); tog.querySelector("i").textContent = on ? "Close" : ASK; }
    function asked() { if (location.hash === "#price" || location.hash === "#pc-out") { open(true); var d = box.closest("details"); if (d && !d.open) { d.open = true; box.scrollIntoView(); } } }
    tog.addEventListener("click", function () { open(body.hidden); });
    document.addEventListener("click", function (e) { if (e.target.closest('a[href="#price"]')) { open(true); setTimeout(function () { tog.focus({ preventScroll: true }); }, 0); } });
    window.addEventListener("hashchange", asked); open(!!keep); if (keep) { body.style.animation = "none"; box.querySelector(".pc-live")._was = ""; } else asked();
    var out = box.querySelector(".pc__out"), rng = box.querySelector("#pc-g"), db = box.querySelector(".pc-date"), dt = db.querySelector("span"), inf = 0, est, buf = { m: "A", m2: "" }, np = { bbq: 0, drinks: 0, buffet: 0 }, want = 0; /* want: the guest's own number, kept when a smaller charter caps it */
    function val(n) { var e = box.querySelector('[name="' + n + '"]:checked'); return e ? e.value : ""; }
    function has(v) { var e = box.querySelector('[name="pc-food"][value="' + v + '"]'); return !!(e && e.checked); }
    function set(n, v) { var e = box.querySelector('[name="' + n + '"][value="' + v + '"]'); if (e) e.checked = true; }
    function swap(i) {
      var k = { want: want, inf: inf, buf: buf, np: np, date: date, h: val("pc-h") || (keep && keep.h), late: val("pc-late") || (keep && keep.late), drinks: val("pc-drinks") || (keep && keep.drinks),
        food: ["bbq", "buffet", "drinks", "slushy", "grill"].filter(function (v) { return box.querySelector('[name="pc-food"][value="' + v + '"]') ? has(v) : keep && keep.food.indexOf(v) > -1; }) };
      if (k.h === "8" && (/^Half-day/.test(ch) || /^Half-day/.test(all[i].charter))) k.h = ""; /* a half-day never stays on "Full day": it starts at 4 hours again */
      var c = box.cloneNode(false); c.classList.remove("pc-hush"); c.removeAttribute("data-late"); c.setAttribute("data-at", i);
      box.parentNode.replaceChild(c, box); mount(c, k); c.querySelector('[name="pc-charter"]:checked').focus({ preventScroll: true });
    }
    function draw() {
      var g = +rng.value, day = date ? dayType(date) : "wd", open = !date && type !== "overnight"; /* open: no date yet, so a "from" price */
      rng.style.setProperty("--p", (g - 1) / (max - 1));
      box.querySelector("output").textContent = g;
      inf = Math.min(inf, g - 1, P.infants); var pay = g - inf, ir = box.querySelector(".pc-infs"); if (ir) paint(ir, infantRow(inf));
      paint(box.querySelector(".pc-buf"), has("buffet") ? buffetRows("pc", buf, pay, "", np.buffet) : "");
      paint(box.querySelector(".pc-bbq"), has("bbq") ? paxRow("bbq", np.bbq, pay) : ""); paint(box.querySelector(".pc-drn"), has("drinks") ? paxRow("drinks", np.drinks, pay) : "");
      var al = allowance(type, day, +val("pc-h") || 4), ic = box.querySelector(".pc-in"), edge = al ? Math.min(max, al.n + inf) : 0; /* little ones are free, so they stretch the included part */
      rng.style.setProperty("--i", al ? (edge - 1) / (max - 1) : 1); ic.style.setProperty("--i", al ? (edge - 1) / (max - 1) : 1); ic.hidden = !al;
      ic.innerHTML = al ? "<b>" + al.n + " included" + (inf && type !== "overnight" ? " + " + inf + " free" : "") + "</b>" : "";
      paint(box.querySelector(".pc-inc"), al ? al.t : "Priced individually on this date, whatever your group size.");
      var rt = box.querySelector(".pc-rate"); if (rt) paint(rt, open ? "" : day === "wd" ? "The Monday to Friday price applies." : day === "quote" ? "This date is priced individually." : (PH.indexOf(date) > -1 ? "It's a public holiday, so the" : "The") + " weekend price applies.");
      box.querySelector(".pc-dr").hidden = !has("drinks");
      var st = { type: type, day: day, guests: g, infants: inf, hours: +val("pc-h") || 4, late: +val("pc-late") || 0, np: np, food: { bbq: has("bbq"), grill: has("grill"), slushy: has("slushy"), buffet: has("buffet") && buf, drinks: has("drinks") && (type === "overnight" ? "free" : val("pc-drinks")) } };
      var q = quote(st), pr = { charter: ch, pg: g, ph: st.hours }; if (date) pr.pd = date;
      var fd = Object.keys(st.food).filter(function (k) { return st.food[k]; }).map(function (k) { return (st.food[k] === true ? k : k + "-" + (k === "buffet" ? buf.m + (buf.m2 || "") + (np.buffet || "") : st.food[k])) + (k !== "buffet" && forN(np[k], pay) < pay ? "-" + np[k] : ""); }); if (fd.length) pr.pf = fd.join(",");
      if (st.late) pr.pl = st.late; if (inf) pr.pi = inf;
      /* No date yet: the gold button opens the calendar right here. With a date it goes to the enquiry form, choices filled in */
      var href = "index.html?" + new URLSearchParams(pr) + "#enquire", cal = '<svg class="cal" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>Check dates and enquire';
      var btn = date || !window.WMCal ? '<a class="btn btn--pink btn--dates" href="' + href + '">' + (date ? (q.quote ? "Enquire about this date" : "Enquire with this price") : cal) + "</a>" + (date ? '<p class="pc-when"><b>' + niceDate(date) + '</b><button type="button" class="pc-cal" aria-haspopup="dialog">Change date</button></p>' : "")
        : '<button type="button" class="btn btn--pink btn--dates pc-cal" aria-haspopup="dialog">' + cal + "</button>";
      box.querySelector(".pc__bar b").innerHTML = q.quote ? "On request" : (open ? "<small>from</small> " : "") + money(q.total);
      say(box.querySelector(".pc-live"), q.quote ? "Price on request" : "Quote " + (open ? "from " : "") + money(q.total));
      if (q.quote) { out.innerHTML = '<p class="pc-k">Your charter quote<b>' + short(ch) + '</b></p><p class="pc-t pc-t--w">On request</p><p class="pc-n">New Year\'s Eve and National Day are priced individually. Send us your plans and Captain Martijn will come back with a quote.</p>' + btn; return; }
      var bn = np.buffet || suggest(pay), fs = []; /* for the PDF (price-pdf.js) */
      if (st.food.bbq) fs.push("Signature BBQ for " + s(forN(np.bbq, pay), "guest")); if (st.food.buffet) fs.push("Buffet menu " + buf.m + (bn > 15 && buf.m2 && buf.m2 !== buf.m ? " and " + buf.m2 : "") + " for " + bn + " guests"); if (st.food.drinks) fs.push((st.food.drinks === "free" ? "Free flow: prosecco, wine & beer" : "Free flow: soft drinks") + " for " + s(forN(np.drinks, pay), "guest")); if (st.food.slushy) fs.push("Slushy cocktails"); if (st.food.grill) fs.push("Grill service");
      est = { charter: ch, date: date, day: date ? niceDate(date) + " " + date.slice(0, 4) : type === "overnight" ? "Date to be confirmed" : day === "we" ? "Weekend or public holiday" : "Monday to Friday price", guests: g, infants: inf, food: fs.join(", "),
        length: type === "overnight" ? "Overnight" : type === "full" ? longName(8) : longName(st.hours) + (st.late ? ", until " + (st.late === 24 ? "midnight" : "11 pm") : ""), lines: q.lines, total: q.total, each: pay > 1 ? Math.round(q.total / pay) : 0, url: href, incl: one && one.incl };
      var other = type !== "overnight" && day === "we" ? q.total - quote(Object.assign({}, st, { day: "wd" })).total : 0;
      out.innerHTML = '<p class="pc-k">Your charter quote<b>' + short(ch) + '</b></p><p class="pc-t">' + (open ? "<small>from</small> " : "") + money(q.total) + '</p><ul class="pc-l">' + rows(q) + "</ul>" +
        (open ? '<p class="pc-tip">Weekends and public holidays: ' + money(quote(Object.assign({}, st, { day: "we" })).total) + ".</p>" : "") +
        (q.spare ? '<p class="pc-tip">You can bring ' + s(q.spare, "more guest") + " at no extra charter cost.</p>" : other > 0 ? '<p class="pc-tip">Go Monday to Friday and save ' + money(other) + ".</p>" : g === max && type !== "overnight" ? '<p class="pc-tip">More than 28? <a href="larger-groups-charters.html">We can sail with two or more yachts</a>.</p>' : "") +
        (pay > 1 ? '<p class="pc-pp">' + money(Math.round(q.total / pay)) + " per guest" + (inf ? "<small>not counting little ones</small>" : "") + "</p>" : "") +
        btn + '<button type="button" class="pc-pdf"><img class="pdfi" src="assets/img/pdf-icon.png?v=2" alt="" width="26" height="26">Save as PDF</button><p class="pc-n">Nett, with no GST or service charge.<br>The Captain will confirm the final price with you directly.</p>';
    }
    box.addEventListener("input", function (e) { if (e.target.name === "pc-charter") return swap(+e.target.value); if (e.target === rng) want = +rng.value;
      if (e.target.name === "pc-h" && e.target.value === "8" && /^Half-day/.test(ch) && one) return swap(all.map(function (c) { return c.type; }).indexOf("full")); /* a half-day for the full day is the Full day charter */
      var n = e.target.name, v = e.target.value; if (n === "pc-food") { var sy = box.querySelector(".pc-say"); sy.hidden = !e.target.checked; sy.innerHTML = e.target.checked ? box.querySelector("#pc-say-" + v).innerHTML : ""; } if (n === "pc-b") buf.m = v; if (n === "pc-b2") buf.m2 = v; if (n === "pc-bn") setSize(np, v, rng.value - inf); draw(); });
    /* Keep an open bubble inside the white panel; Escape hides it until the pointer or focus moves on */
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") box.classList.add("pc-hush"); });
    ["pointerover", "focusin"].forEach(function (t) { box.addEventListener(t, function (e) {
      var f = e.target.closest(".pc-fd"), bub = f && f.querySelector(".pc-bub"); if (!f) return;
      box.classList.remove("pc-hush");
      f.style.setProperty("--dx", Math.min(0, box.querySelector(".pc__in").getBoundingClientRect().right - 16 - f.getBoundingClientRect().left - bub.offsetWidth) + "px");
    }); });
    box.addEventListener("click", function (e) { if (e.target.closest(".pc-pdf") && window.WMPricePdf) WMPricePdf.open(est); var b = e.target.closest("[data-s]"); if (b) { rng.value = want = +rng.value + +b.getAttribute("data-s"); draw(); }
      b = e.target.closest("[data-i]"); if (b) { inf = Math.max(0, inf + +b.getAttribute("data-i")); draw(); }
      b = e.target.closest("[data-n]"); if (b) { setPax(np, b, rng.value - inf); draw(); } });
    function setDate(d) { date = d; dt.textContent = niceDate(d); db.classList.add("on"); draw(); }
    function pick(b, then) { if (window.WMCal) WMCal.open(b, { value: date, plan: WMCal.planFor(type, +val("pc-h") || 4, +val("pc-late") || 0), onPick: function (d) { setDate(d); if (then) then(); } }); }
    if (db) db.addEventListener("click", function () { pick(db); });
    /* From the estimate side: the redraw replaces the button, so the focus moves to the enquire button that took its place */
    out.addEventListener("click", function (e) { var b = e.target.closest(".pc-cal"); if (b) pick(b, function () { out.querySelector("a.btn--dates").focus({ preventScroll: true }); }); });
    if (keep) {
      if (keep.want) { want = keep.want; rng.value = Math.min(want, max); }
      inf = type === "overnight" ? 0 : keep.inf; buf = keep.buf; np = keep.np;
      set("pc-h", keep.h); set("pc-late", keep.late); set("pc-drinks", keep.drinks); keep.food.forEach(function (v) { set("pc-food", v); });
      if (keep.date) return setDate(keep.date);
    }
    draw();
  }
  document.querySelectorAll("[data-price-calc]").forEach(function (b) { mount(b); });

  /* ---------- Enquiry form: an estimate box that reads the form's own fields ----------
     Hidden fields carry the result to site.js, which adds them to the message: length, estimate, bufmenu, freeflow, infants. */
  var form = document.getElementById("enquiry-form");
  if (!form) return;
  var F = function (q) { return form.querySelector(q); };
  var est = document.createElement("div"); est.className = "pe full";
  est.innerHTML = '<div class="pe__opts"></div><div class="pe__out"></div><p class="pc-live" role="status"></p>';
  F(".form__actions").insertAdjacentElement("beforebegin", est);
  ["length", "estimate", "bufmenu", "bbqfor", "freeflow", "drinksfor", "infants", "quotation"].forEach(function (n) { var h = document.createElement("input"); h.type = "hidden"; h.name = n; form.appendChild(h); });
  var st, opts = est.querySelector(".pe__opts"), eo = est.querySelector(".pe__out");
  function fresh() { st = { hours: 4, buf: { m: "", m2: "" }, drinks: "", late: 0, inf: 0, np: { bbq: 0, drinks: 0, buffet: 0 } }; }
  function typeOf(v) { return /full/i.test(v) ? "full" : /overnight/i.test(v) ? "overnight" : /camp/i.test(v) ? "camp" : /larger/i.test(v) ? "groups" : "hours"; }
  function type() { return typeOf(F("#f-charter").value); }
  /* Dishes picked on the menu page (site.js .fbuf box) already say which menu */
  function picked() { var b = F(".fbuf:not([hidden]) .fbuf__head b"), m = b && /Menu ([A-E])/.exec(b.textContent); return m ? m[1] : ""; }
  /* Charter length for the calendar check in site.js and date-picker.js */
  function half() { return /half/i.test(F("#f-charter").value); }
  window.WMPrice.hours = function () { return type() === "hours" ? st.hours : 4; };
  window.WMPrice.finish = function () { return type() === "hours" && !half() ? st.late : 0; };
  /* A half-day for 8 hours is the Full day charter, so the enquiry says so */
  function fullDay() { var c = F("#f-charter"); if (st.hours !== 8 || !half()) return; st.hours = 4; c.value = [].filter.call(c.options, function (o) { return /^Full day/.test(o.text); })[0].value; c.dispatchEvent(new Event("change", { bubbles: true })); }
  function paying() { return Math.max(1, (+F("#f-guests").value || 0) - (type() === "overnight" ? 0 : st.inf)); }
  function upd() {
    var t = type(), g = +F("#f-guests").value || 0, day = dayType(F("#f-date").value), food = t !== "camp" && t !== "groups";
    var start = F('[name="start"]:checked'), bf = F("#fd-halal").checked && food, dr = F("#fd-drinks").checked && food, bq = F("#fd-bbq").checked && food && t !== "overnight", menu = picked();
    var late = t !== "hours" ? 0 : start ? (/to 11 pm$/.test(start.value) ? 23 : 0) : window.WMPrice.finish(), babies = food && t !== "overnight";
    st.inf = Math.max(0, Math.min(st.inf, g - 1, P.infants)); var inf = babies ? st.inf : 0, pay = Math.max(1, g - inf);
    paint(opts, (t === "hours" ? row("How long?", [4, 5, 6, 7, 8].map(function (h) { return chip("pe-h", h, hourName(h), h === st.hours); }).join("")) : "") +
      (t === "hours" && !half() ? lateRow("pe", st.late) : "") +
      (babies && g > 1 ? infantRow(inf) : "") +
      (bq ? paxRow("bbq", st.np.bbq, pay) : "") +
      (bf ? buffetRows("pe", st.buf, pay, menu, st.np.buffet) : "") +
      (dr && t !== "overnight" ? row("Which free flow?", chip("pe-d", "soft", "Soft drinks", st.drinks === "soft") + chip("pe-d", "free", "Prosecco, wine and beer", st.drinks === "free")) : "") +
      (dr ? paxRow("drinks", st.np.drinks, pay) : ""));
    var bu = { m: menu || st.buf.m, m2: st.buf.m2 }, drink = t === "overnight" ? "free" : st.drinks;
    var q = { type: t, guests: g, infants: inf, hours: st.hours, late: late, np: st.np, food: { bbq: F("#fd-bbq").checked, grill: F("#fd-grill").checked, slushy: F("#fd-slushy").checked, buffet: bf && bu, drinks: dr && (drink || true) } };
    function at(d) { q.day = d; return quote(q); }
    function amt(z) { return (z.from ? "from " : "") + money(z.total); }
    var h, txt = "", top = function (v) { return '<div class="pe__top"><span>Your charter quote</span>' + (v ? "<strong>" + v + "</strong>" : "") + "</div>"; };
    if (t === "groups" || (day === "quote" && t !== "camp")) {
      txt = "On request";
      h = top(txt) + "<p>" + (t === "groups" ? "Every multi-yacht charter is quoted for your group." : "New Year's Eve and National Day are priced individually.") + "</p>";
    } else if (!g) h = top() + "<p>" + (t === "camp" ? "Add the number of children" : t === "overnight" ? "Add your guests" : "Add your guests and date") + " to see your price.</p>";
    else if (!day && t !== "overnight" && t !== "camp") {
      var a = at("wd"), b = at("we"); txt = amt(a) + " Mon to Fri or " + amt(b) + " weekend/public holiday";
      h = top() + '<div class="pe__two"><p>Mon to Fri<strong>' + amt(a) + "</strong></p><p>Weekend or public holiday<strong>" + amt(b) + "</strong></p></div><p>Pick a date to see the full breakdown.</p>";
    } else {
      var z = at(day || "wd"); txt = amt(z);
      h = top((z.from ? "<small>from</small> " : "") + money(z.total)) + '<ul class="pc-l">' + rows(z) + "</ul><p>Nett, with no GST or service charge.<br>The Captain will confirm the final price with you directly.</p>";
    }
    eo.innerHTML = h;
    say(est.querySelector(".pc-live"), txt ? "Quote " + txt : "");
    F('[name="estimate"]').value = txt;
    F('[name="length"]').value = t === "hours" ? longName(st.hours) + (late ? ", finishing at " + (late === 24 ? "midnight" : "11 pm") : "") : "";
    var z2 = sets(st.np.buffet || suggest(pay)), mm = bu.m2 || bu.m;
    F('[name="bufmenu"]').value = !bf || !g ? "" : z2.length === 1 || !bu.m || mm === bu.m ? (bu.m ? "menu " + bu.m + " " : "") + "for " + (z2[0] + (z2[1] || 0)) + " guests" : "menu " + bu.m + " for " + z2[0] + " + menu " + mm + " for " + z2[1] + " guests";
    F('[name="infants"]').value = inf || "";
    F('[name="freeflow"]').value = dr ? drink : "";
    F('[name="bbqfor"]').value = bq && g ? s(forN(st.np.bbq, pay), "guest") : "";
    F('[name="drinksfor"]').value = dr && g ? s(forN(st.np.drinks, pay), "guest") : "";
  }
  form.addEventListener("input", function (e) {
    var n = e.target.name, v = e.target.value;
    if (n === "pe-h") { st.hours = +v; fullDay(); } else if (n === "pe-b") st.buf.m = v; else if (n === "pe-b2") st.buf.m2 = v; else if (n === "pe-bn") setSize(st.np, v, paying()); else if (n === "pe-d") st.drinks = v; else if (n === "pe-late") st.late = +v;
    upd();
    if ((n === "pe-h" || n === "pe-late") && F("#f-date").value) F("#f-date").dispatchEvent(new Event("change", { bubbles: true })); // the calendar check follows the length
  });
  form.addEventListener("change", upd);
  form.addEventListener("click", function (e) { if (e.target.closest(".fbuf button")) setTimeout(upd, 0); var b = e.target.closest("[data-i]"); if (b) { st.inf = Math.max(0, st.inf + +b.getAttribute("data-i")); upd(); }
    b = e.target.closest("[data-n]"); if (b) { setPax(st.np, b, paying()); upd(); } });
  form.addEventListener("reset", function () { setTimeout(function () { fresh(); upd(); }, 0); });
  fresh();

  /* Choices made in a charter page's calculator (site.js has already picked the charter) */
  var u = new URLSearchParams(location.search), pq = u.get("pq") || ""; if (/^\d{11}$/.test(pq)) F('[name="quotation"]').value = pq; /* from a saved estimate PDF */
  var g0 = parseInt(u.get("pg"), 10);
  if (g0 > 0) {
    F("#f-guests").value = Math.min(g0, type() === "overnight" ? P.maxOvernight : P.max);
    st.hours = Math.min(8, Math.max(4, parseInt(u.get("ph"), 10) || 4)); st.late = { 23: 23, 24: 24 }[u.get("pl")] || 0; st.inf = Math.max(0, parseInt(u.get("pi"), 10) || 0);
    var ids = { bbq: "#fd-bbq", grill: "#fd-grill", slushy: "#fd-slushy", buffet: "#fd-halal", drinks: "#fd-drinks" };
    (u.get("pf") || "").split(",").forEach(function (x) {
      var k = x.split("-"); if (!ids.hasOwnProperty(k[0])) return;
      var c = F(ids[k[0]]); if (!c.checked) { c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); }
      var bm = k[0] === "buffet" && /^([A-E])([A-E]?)(10|15|20|25|30)?$/.exec(k[1] || ""); if (bm) { st.buf = { m: bm[1], m2: bm[2] }; st.np.buffet = +bm[3] || 0; }
      if (k[0] === "bbq" || k[0] === "drinks") st.np[k[0]] = Math.max(0, parseInt(k[k[0] === "bbq" ? 1 : 2], 10) || 0);
      if (k[0] === "drinks" && /^(soft|free)$/.test(k[1])) st.drinks = k[1];
    });
    if (/^\d{4}-\d{2}-\d{2}$/.test(u.get("pd") || "")) { F("#f-date").value = u.get("pd"); F("#f-date").dispatchEvent(new Event("change", { bubbles: true })); }
  }
  fullDay(); upd();
})();
