/* Waga Mari price calculator: one price list and one quote function, used by the calculator on the charter pages
   ([data-price-calc], written by tools/make-charter-pages.py) and the live estimate in the enquiry form.
   Changing a price: change it in P below AND in the page text, then run tools/check-prices.py, which compares the two.
   Once a year: add the next year's public holidays (mom.gov.sg) to PH.
   Links from the charter pages: index.html?charter=<option>&pg=guests&ph=hours&pf=food&pl=late&pd=date#enquire */
(function () {
  var P = {
    wd: { base: 1059, full: 1900, incl: 5 }, we: { base: 1819, full: 3274, incl: 10 },
    guest4: 80, guest8: 144, hourPct: 20, late: 150, overnight: 3600, camp: 875,
    bbq: 50, grill: 150, slushy: 350, soft: 15, free: 65,
    buffet: { A: 469, B: 519, C: 569, D: 669, E: 769 }, max: 28, maxOvernight: 6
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
  /* q: { type: "hours"|"full"|"overnight"|"camp"|"groups"|"", day: "wd"|"we"|"quote", guests, hours, late, food: { bbq, grill, slushy, drinks, buffet } } */
  function quote(q) {
    var L = [], from = false, g = q.guests, f = q.food || {}, r = P[q.day], h = q.type === "full" ? 8 : q.hours || 4;
    function add(t, n, sub) { L.push([t, n, sub || ""]); }
    if (!q.type || !g) return null;
    if (q.type === "camp") add(s(g, "child").replace("childs", "children") + " × " + money(P.camp), P.camp * g, "five-day camp with food and drinks");
    else if (q.type === "groups" || q.day === "quote") return { quote: true };
    else if (q.type === "overnight") add("Overnight charter", P.overnight, "BBQ dinner, breakfast and soft drinks included");
    else {
      if (!r) return null;
      var x = Math.max(0, g - r.incl), base = h >= 8 ? r.full : r.base, pg = h >= 8 ? P.guest8 : P.guest4;
      add((h >= 8 ? "Full day, 8 hours" : "4-hour charter"), base, (q.day === "wd" ? "Mon to Fri" : "weekend or public holiday") + ", includes " + r.incl + " guests");
      if (x) add(s(x, "extra guest") + " × " + money(pg), x * pg);
      if (h > 4 && h < 8) add(s(h - 4, "extra hour"), (base + x * pg) * P.hourPct * (h - 4) / 100, P.hourPct + "% of the 4-hour total each");
      if (q.late) add("Back at 11 pm", P.late, "one hour after 10 pm");
    }
    var charter = L.reduce(function (a, l) { return a + l[1]; }, 0);
    if (q.type !== "camp") {
      if (f.bbq && q.type !== "overnight") add("Signature BBQ", P.bbq * g, s(g, "guest") + " × " + money(P.bbq));
      if (f.grill && q.type !== "overnight") add("Grill service", P.grill, "you bring it, we grill it");
      if (f.buffet) { var sets = Math.ceil(g / 10), any = f.buffet === true, m = any ? "A" : f.buffet; from = from || any; add((any ? "Buffet, from" : "Buffet menu " + m), P.buffet[m] * sets, s(sets, "set") + " × " + money(P.buffet[m]) + ", each feeds 10"); }
      if (f.drinks) { var dAny = f.drinks === true, dp = f.drinks === "free" ? P.free : P.soft; from = from || dAny; add(dAny ? "Free-flow drinks, from" : f.drinks === "free" ? "Free-flow prosecco, wine and beer" : "Free-flow soft drinks", dp * g, s(g, "guest") + " × " + money(dp) + ", 4 hours"); }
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

  /* ---------- Charter pages: <section class="pc" data-type data-guests data-charter> ---------- */
  function mount(box) {
    var type = box.getAttribute("data-type"), max = type === "overnight" ? 6 : 28, ch = box.getAttribute("data-charter"), hrs = type === "hours", date = "";
    box.innerHTML =
      '<div class="pc__in"><h2>Your <span class="turq">price</span></h2>' +
      (type === "overnight" ? "" : '<fieldset><legend>Which day?</legend><div class="pc-row">' + chip("pc-day", "wd", "Mon to Fri", 1) + chip("pc-day", "we", "Weekend or public holiday") + '</div><button type="button" class="pc-date">or pick your date</button></fieldset>') +
      '<div class="pc-f"><label for="pc-g">How many guests?</label><div class="pc-g"><button type="button" data-s="-1" aria-label="One guest fewer">−</button><output for="pc-g"></output><button type="button" data-s="1" aria-label="One guest more">+</button><input id="pc-g" type="range" min="1" max="' + max + '" value="' + box.getAttribute("data-guests") + '"></div></div>' +
      (hrs ? '<fieldset><legend>How long?</legend><div class="pc-row">' + [4, 5, 6, 7, 8].map(function (h) { return chip("pc-h", h, h + " hours", h === 4); }).join("") + "</div>" + (box.getAttribute("data-late") ? '<label class="pc-late"><input type="checkbox" name="pc-late"><span>Finish at 11 pm (S$150)</span></label>' : "") + "</fieldset>" : "") +
      '<fieldset><legend>Food &amp; drinks <small>optional</small></legend><div class="pc-row">' +
      (type === "overnight" ? "" : chip("pc-food", "bbq", "Signature BBQ", 0, "checkbox")) + chip("pc-food", "buffet", "Buffet", 0, "checkbox") + chip("pc-food", "drinks", "Free-flow drinks", 0, "checkbox") + chip("pc-food", "slushy", "Slushy cocktails", 0, "checkbox") + (type === "overnight" ? "" : chip("pc-food", "grill", "Grill service", 0, "checkbox")) + "</div>" +
      '<div class="pc-sub" data-for="buffet" hidden><b>Menu</b>' + "ABCDE".split("").map(function (m) { return chip("pc-buffet", m, m, m === "A"); }).join("") + "</div>" +
      '<div class="pc-sub" data-for="drinks" hidden><b>Drinks</b>' + chip("pc-drinks", "soft", "Soft drinks", 1) + chip("pc-drinks", "free", "Prosecco, wine and beer") + "</div></fieldset>" +
      '</div><a class="pc__bar" href="#pc-out"><span>Your estimate</span><b></b></a><div class="pc__out" id="pc-out"></div><p class="pc-live" role="status"></p>';
    var out = box.querySelector(".pc__out"), rng = box.querySelector("#pc-g"), db = box.querySelector(".pc-date");
    function val(n) { var e = box.querySelector('[name="' + n + '"]:checked'); return e ? e.value : ""; }
    function has(v) { var e = box.querySelector('[name="pc-food"][value="' + v + '"]'); return !!(e && e.checked); }
    function draw() {
      var g = +rng.value, day = date ? dayType(date) : val("pc-day") || "wd";
      rng.style.setProperty("--p", (g - 1) / (max - 1) * 100 + "%");
      box.querySelector("output").textContent = g;
      box.querySelectorAll(".pc-sub").forEach(function (x) { x.hidden = !has(x.getAttribute("data-for")); });
      var st = { type: type, day: day, guests: g, hours: +val("pc-h") || 4, late: !!val("pc-late"), food: { bbq: has("bbq"), grill: has("grill"), slushy: has("slushy"), buffet: has("buffet") && val("pc-buffet"), drinks: has("drinks") && val("pc-drinks") } };
      var q = quote(st), pr = { charter: ch, pg: g, ph: st.hours }; if (date) pr.pd = date;
      var fd = Object.keys(st.food).filter(function (k) { return st.food[k]; }).map(function (k) { return st.food[k] === true ? k : k + "-" + st.food[k]; }); if (fd.length) pr.pf = fd.join(",");
      if (st.late) pr.pl = 1;
      var btn = '<a class="btn btn--pink btn--dates" href="index.html?' + new URLSearchParams(pr) + '#enquire">' + (date ? "Enquire with this price" : "Check dates and enquire") + "</a>";
      box.querySelector(".pc__bar b").textContent = q.quote ? "On request" : money(q.total);
      say(box.querySelector(".pc-live"), q.quote ? "Price on request" : "Estimate " + money(q.total));
      if (q.quote) { out.innerHTML = '<p class="pc-k">Your estimate</p><p class="pc-t pc-t--w">On request</p><p class="pc-n">New Year\'s Eve and National Day are priced individually. Send us your plans and Captain Martijn will come back with a quote.</p>' + btn; return; }
      var other = type !== "overnight" && day === "we" ? q.total - quote(Object.assign({}, st, { day: "wd" })).total : 0;
      out.innerHTML = '<p class="pc-k">Your estimate</p><p class="pc-t">' + money(q.total) + '</p><p class="pc-pp">' + (g > 1 ? "That's " + money(Math.round(q.total / g)) + " per guest" : "&nbsp;") + '</p><ul class="pc-l">' + rows(q) + "</ul>" +
        (q.spare ? '<p class="pc-tip">You can bring ' + s(q.spare, "more guest") + " at no extra charter cost.</p>" : other > 0 ? '<p class="pc-tip">Go Monday to Friday and save ' + money(other) + ".</p>" : g === max && type !== "overnight" ? '<p class="pc-tip">More than 28? <a href="larger-groups-charters.html">We can sail with two or more yachts</a>.</p>' : "") +
        btn + '<p class="pc-n">Nett, with no GST or service charge. Captain Martijn confirms the final price when you book.</p>';
    }
    box.addEventListener("input", function (e) { if (e.target.name === "pc-day") { date = ""; db.textContent = "or pick your date"; db.classList.remove("on"); } draw(); });
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (b) { rng.value = +rng.value + +b.getAttribute("data-s"); draw(); } });
    function setDate(d) { date = d; var t = dayType(d); db.textContent = niceDate(d) + (PH.indexOf(d) > -1 && t !== "quote" ? " (public holiday)" : ""); db.classList.add("on"); box.querySelectorAll('[name="pc-day"]').forEach(function (r) { r.checked = r.value === t; }); draw(); }
    if (db) db.addEventListener("click", function () { if (window.WMCal) WMCal.open(db, { value: date, plan: WMCal.planFor(type, +val("pc-h") || 4), onPick: setDate }); });
    draw();
  }
  document.querySelectorAll("[data-price-calc]").forEach(mount);

  /* ---------- Enquiry form: an estimate box that reads the form's own fields ----------
     Hidden fields carry the result to site.js, which adds them to the message: length, estimate, bufmenu, freeflow. */
  var form = document.getElementById("enquiry-form");
  if (!form) return;
  var F = function (q) { return form.querySelector(q); };
  var est = document.createElement("div"); est.className = "pe full";
  est.innerHTML = '<div class="pe__opts"></div><div class="pe__out"></div><p class="pc-live" role="status"></p>';
  F(".form__actions").insertAdjacentElement("beforebegin", est);
  ["length", "estimate", "bufmenu", "freeflow"].forEach(function (n) { var h = document.createElement("input"); h.type = "hidden"; h.name = n; form.appendChild(h); });
  var st, last = "", opts = est.querySelector(".pe__opts"), eo = est.querySelector(".pe__out");
  function fresh() { st = { hours: 4, buffet: "", drinks: "", late: false }; last = ""; }
  function typeOf(v) { return /full/i.test(v) ? "full" : /overnight/i.test(v) ? "overnight" : /camp/i.test(v) ? "camp" : /larger/i.test(v) ? "groups" : "hours"; }
  function type() { return typeOf(F("#f-charter").value); }
  /* Dishes picked on the menu page (site.js .fbuf box) already say which menu */
  function picked() { var b = F(".fbuf:not([hidden]) .fbuf__head b"), m = b && /Menu ([A-E])/.exec(b.textContent); return m ? m[1] : ""; }
  /* Charter length for the calendar check in site.js and date-picker.js */
  window.WMPrice.hours = function () { return type() === "hours" ? st.hours : 4; };
  function upd() {
    var t = type(), g = +F("#f-guests").value || 0, day = dayType(F("#f-date").value), food = t !== "camp" && t !== "groups";
    var half = /half/i.test(F("#f-charter").value), start = F('[name="start"]:checked');
    var bf = F("#fd-halal").checked, dr = F("#fd-drinks").checked, menu = picked();
    var late = t === "hours" && (start ? /to 11 pm$/.test(start.value) : !half && st.late), askLate = t === "hours" && !half;
    var key = [t, half, bf, dr, menu, st.hours, st.buffet, st.drinks, st.late].join();
    if (key !== last) { last = key;
      var focus = document.activeElement, back = focus && opts.contains(focus) ? '[name="' + focus.name + '"][value="' + focus.value + '"]' : "";
      opts.innerHTML = (t === "hours" ? '<div class="pc-sub" role="group" aria-label="Length"><b>How long?</b>' + [4, 5, 6, 7, 8].map(function (h) { return chip("pe-h", h, h + (h === 4 ? " hours" : " h"), h === st.hours); }).join("") + "</div>" : "") +
        (askLate ? '<label class="pc-late"><input type="checkbox" name="pe-late" value="1"' + (st.late ? " checked" : "") + "><span>Finish at 11 pm (S$" + P.late + ")</span></label>" : "") +
        (bf && food && !menu ? '<div class="pc-sub" role="group" aria-label="Buffet menu"><b>Which buffet menu?</b>' + "ABCDE".split("").map(function (m) { return chip("pe-b", m, m, m === st.buffet); }).join("") + "</div>" : "") +
        (dr && food ? '<div class="pc-sub" role="group" aria-label="Free-flow drinks"><b>Which free flow?</b>' + chip("pe-d", "soft", "Soft drinks", st.drinks === "soft") + chip("pe-d", "free", "Prosecco, wine and beer", st.drinks === "free") + "</div>" : "");
      if (back) { var el = opts.querySelector(back); if (el) el.focus({ preventScroll: true }); }
    }
    var q = { type: t, guests: g, hours: st.hours, late: late, food: { bbq: F("#fd-bbq").checked, grill: F("#fd-grill").checked, slushy: F("#fd-slushy").checked, buffet: bf && (menu || st.buffet || true), drinks: dr && (st.drinks || true) } };
    function at(d) { q.day = d; return quote(q); }
    function amt(z) { return (z.from ? "from " : "") + money(z.total); }
    var h, txt = "", top = function (v) { return '<div class="pe__top"><span>Your estimate</span>' + (v ? "<strong>" + v + "</strong>" : "") + "</div>"; };
    if (t === "groups" || (day === "quote" && t !== "camp")) {
      txt = "On request";
      h = top(txt) + "<p>" + (t === "groups" ? "Every multi-yacht charter is quoted for your group." : "New Year's Eve and National Day are priced individually.") + "</p>";
    } else if (!g) h = top() + "<p>" + (t === "camp" ? "Add the number of children" : t === "overnight" ? "Add your guests" : "Add your guests and date") + " to see your price.</p>";
    else if (!day && t !== "overnight" && t !== "camp") {
      var a = at("wd"), b = at("we"); txt = amt(a) + " Mon to Fri or " + amt(b) + " weekend/public holiday";
      h = top() + '<div class="pe__two"><p>Mon to Fri<strong>' + amt(a) + "</strong></p><p>Weekend or public holiday<strong>" + amt(b) + "</strong></p></div><p>Pick a date to see the full breakdown.</p>";
    } else {
      var z = at(day || "wd"); txt = amt(z);
      h = top((z.from ? "<small>from</small> " : "") + money(z.total)) + '<ul class="pc-l">' + rows(z) + "</ul><p>Nett, with no GST or service charge. Captain Martijn confirms the final price when you book.</p>";
    }
    eo.innerHTML = h;
    say(est.querySelector(".pc-live"), txt ? "Estimate " + txt : "");
    F('[name="estimate"]').value = txt;
    F('[name="length"]').value = t === "hours" ? st.hours + " hours" + (late ? ", finishing at 11 pm" : "") : "";
    F('[name="bufmenu"]').value = bf && food ? menu || st.buffet : "";
    F('[name="freeflow"]').value = dr && food ? st.drinks : "";
  }
  form.addEventListener("input", function (e) {
    var n = e.target.name, v = e.target.value;
    if (n === "pe-h") st.hours = +v; else if (n === "pe-b") st.buffet = v; else if (n === "pe-d") st.drinks = v; else if (n === "pe-late") st.late = e.target.checked;
    upd();
    if (n === "pe-h" && F("#f-date").value) F("#f-date").dispatchEvent(new Event("change", { bubbles: true })); // the calendar check follows the length
  });
  form.addEventListener("change", upd);
  form.addEventListener("click", function (e) { if (e.target.closest(".fbuf button")) setTimeout(upd, 0); });
  form.addEventListener("reset", function () { setTimeout(function () { fresh(); upd(); }, 0); });
  fresh();

  /* Choices made in a charter page's calculator (site.js has already picked the charter) */
  var u = new URLSearchParams(location.search), g0 = parseInt(u.get("pg"), 10);
  if (g0 > 0) {
    F("#f-guests").value = Math.min(g0, type() === "overnight" ? P.maxOvernight : P.max);
    st.hours = Math.min(8, Math.max(4, parseInt(u.get("ph"), 10) || 4)); st.late = u.get("pl") === "1";
    var ids = { bbq: "#fd-bbq", grill: "#fd-grill", slushy: "#fd-slushy", buffet: "#fd-halal", drinks: "#fd-drinks" };
    (u.get("pf") || "").split(",").forEach(function (x) {
      var k = x.split("-"); if (!ids.hasOwnProperty(k[0])) return;
      var c = F(ids[k[0]]); if (!c.checked) { c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); }
      if (k[0] === "buffet" && /^[A-E]$/.test(k[1])) st.buffet = k[1];
      if (k[0] === "drinks" && /^(soft|free)$/.test(k[1])) st.drinks = k[1];
    });
    if (/^\d{4}-\d{2}-\d{2}$/.test(u.get("pd") || "")) { F("#f-date").value = u.get("pd"); F("#f-date").dispatchEvent(new Event("change", { bubbles: true })); }
  }
  upd();
})();
