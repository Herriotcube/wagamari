/* Waga Mari date picker. Replaces the browser's own calendar with a themed one.
   WMCal.open(anchor, { value: "YYYY-MM-DD", plan: { starts: [...], hours: N }, onPick: fn(d) })
   - Desktop: a card under (or above) the anchor. Phone (<= 860px): a sheet from the bottom.
   - Past days greyed out, today ringed, picked day filled. Reads the bookings calendar's free/busy for the
     month shown: a dot = some departure times taken, struck through = fully booked (still pickable: the
     enquiry form then shows its "don't give up" message).
   - The month and year heading is a button: it swaps the days for a year row and a month grid, to jump
     straight to any month in range.
   - Keyboard: arrows move a day/week, PageUp/PageDown change month, Home/End go to week start/end,
     Enter/Space pick, Escape closes (or leaves the month grid) and returns focus to the button that opened it.
   Also turns the enquiry form's date field (#f-date) into a button that opens this picker; the real input
   stays in the form (hidden) so the form's own date check and sending work as before. */
(function () {
  var GCAL_KEY = "AIzaSyBFr9I7Sb2sWLpUfaDmbtRoZH-VS3OMwSA"; // same key and calendar as site.js
  var GCAL_ID = "c_blcr7jkkvlam2olfhe9p3jm88g@group.calendar.google.com";
  var HALF = { starts: [9, 10, 11, 15, 16], hours: 4 };
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DOW = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  var CHEV = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var cache = {}; // "YYYY-MM" -> Promise of busy [[start,end],...]
  var el, scrim, opts, anchor, view, jumpY, focusD, todayS, maxS, onScroll;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(y, m, d) { return y + "-" + pad(m + 1) + "-" + pad(d); }
  function sgtToday() { var n = new Date(Date.now() + 8 * 3600e3); return iso(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()); }
  function parts(s) { return { y: +s.slice(0, 4), m: +s.slice(5, 7) - 1, d: +s.slice(8, 10) }; }
  function addDays(s, n) { var p = parts(s), t = new Date(Date.UTC(p.y, p.m, p.d + n)); return iso(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()); }
  function at(d, h) { return new Date(Date.parse(d + "T00:00:00+08:00") + h * 36e5); }
  function longName(s) { return new Date(s + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); }
  function phone() { return window.matchMedia("(max-width: 860px)").matches; }

  function monthBusy(y, m) {
    var k = y + "-" + pad(m + 1);
    if (!cache[k]) {
      var a = at(iso(y, m, 1), 0), z = new Date(Date.UTC(y, m + 1, 1) - 8 * 3600e3);
      if (z < new Date()) { cache[k] = Promise.resolve(null); return cache[k]; }
      cache[k] = fetch("https://www.googleapis.com/calendar/v3/freeBusy?key=" + encodeURIComponent(GCAL_KEY), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeMin: a.toISOString(), timeMax: z.toISOString(), timeZone: "Asia/Singapore", items: [{ id: GCAL_ID }] })
      }).then(function (r) { return r.json(); }).then(function (res) {
        var c = res.calendars && res.calendars[GCAL_ID];
        if (!c || c.errors) return null;
        return c.busy.map(function (b) { return [new Date(b.start), new Date(b.end)]; });
      }).catch(function () { delete cache[k]; return null; });
    }
    return cache[k];
  }
  // "full" (no departure time free), "some" (some taken) or "" for a day
  function dayState(d, busy, plan) {
    var soon = new Date(Date.now() + 36e5), cands = plan.starts.filter(function (h) { return at(d, h) > soon; }); // 1 hour's notice
    if (!cands.length) return "";
    var free = cands.filter(function (h) { var a = at(d, h), z = at(d, h + plan.hours); return !busy.some(function (b) { return b[0] < z && b[1] > a; }); });
    if (!free.length) return "full";
    return free.length < cands.length ? "some" : ""; // only the departure times count (a late-evening booking alone doesn't)
  }

  function inRange(y, m) { return iso(y, m, 31) >= todayS && iso(y, m, 1) <= maxS; }
  // Show a month, keeping the focused day of the month where possible
  function goTo(y, m) {
    var n = new Date(Date.UTC(y, m, 1)); y = n.getUTCFullYear(); m = n.getUTCMonth();
    var dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    view = { y: y, m: m }; jumpY = 0; focusD = iso(y, m, Math.min(parts(focusD).d, dim));
    if (focusD < todayS) focusD = todayS; if (focusD > maxS) focusD = maxS;
    render(); place();
  }
  // Year row + month grid, in place of the days (jumpY = the year being shown)
  function renderJump() {
    var body = el.querySelector(".wmcal__body"), hh = body.offsetHeight, h = '<div class="wmcal__years" role="group" aria-label="Year">';
    for (var y = parts(todayS).y; y <= parts(maxS).y; y++) h += '<button type="button" class="wmcal__yr" data-y="' + y + '" aria-pressed="' + (y === jumpY) + '">' + y + '</button>';
    h += '</div><div class="wmcal__months" role="group" aria-label="Month">';
    for (var m = 0; m < 12; m++) h += '<button type="button" class="wmcal__mo" data-m="' + m + '" aria-label="' + MONTHS[m] + " " + jumpY + '"' +
      (jumpY === view.y && m === view.m ? ' aria-pressed="true"' : "") + (inRange(jumpY, m) ? "" : " disabled") + '>' + MONTHS[m].slice(0, 3) + '</button>';
    body.style.minHeight = hh + "px"; // same height as the days, so the card doesn't jump
    body.innerHTML = h + '</div>';
    el.classList.add("is-jump");
    el.querySelector(".wmcal__m").setAttribute("aria-expanded", "true");
  }

  function render() {
    el.classList.remove("is-jump");
    var y = view.y, m = view.m, first = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    var t = parts(todayS), mx = parts(maxS);
    var prevOk = y > t.y || (y === t.y && m > t.m), nextOk = y < mx.y || (y === mx.y && m < mx.m);
    var h = '<div class="wmcal__title"><span id="wmcal-t">Pick a date</span><button type="button" class="wmcal__x" aria-label="Close">×</button></div>' +
      '<div class="wmcal__head"><button type="button" class="wmcal__nav" data-step="-1" aria-label="Previous month"' + (prevOk ? "" : " disabled") + '>' + CHEV("M15 18l-6-6 6-6") + '</button>' +
      '<span class="wmcal__mw" aria-live="polite"><button type="button" class="wmcal__m" aria-expanded="false" title="Choose month and year">' + MONTHS[m] + " " + y + CHEV("M6 9l6 6 6-6") + '</button></span>' +
      '<button type="button" class="wmcal__nav" data-step="1" aria-label="Next month"' + (nextOk ? "" : " disabled") + '>' + CHEV("M9 6l6 6-6 6") + '</button></div>' +
      '<div class="wmcal__body"><div class="wmcal__grid" role="grid" aria-labelledby="wmcal-t">' + DOW.map(function (d) { return '<span class="wmcal__dow" aria-hidden="true">' + d + '</span>'; }).join("");
    for (var i = 0; i < first; i++) h += '<span class="wmcal__d wmcal__d--out" aria-hidden="true"></span>';
    for (var d = 1; d <= days; d++) {
      var s = iso(y, m, d), past = s < todayS || s > maxS, c = "wmcal__d";
      if (past) c += " wmcal__d--past"; if (s === todayS) c += " wmcal__d--today"; if (s === opts.value) c += " wmcal__d--sel";
      h += '<button type="button" class="' + c + '" data-d="' + s + '" tabindex="' + (s === focusD ? 0 : -1) + '"' + (past ? " disabled" : "") +
        ' aria-label="' + longName(s) + (s === todayS ? ", today" : "") + '"' + (s === opts.value ? ' aria-pressed="true"' : "") + '>' + d + '</button>';
    }
    h += '</div><div class="wmcal__foot"><span><i class="wmcal__k-some"></i>Some times booked</span><span><b class="wmcal__k-full">24</b>Fully booked</span></div></div>';
    el.innerHTML = h;
    var plan = opts.plan || HALF, vy = y, vm = m;
    monthBusy(y, m).then(function (busy) {
      if (!el || !el.isConnected || view.y !== vy || view.m !== vm || !busy) return;
      el.querySelectorAll(".wmcal__d[data-d]:not([disabled])").forEach(function (b) {
        var st = dayState(b.getAttribute("data-d"), busy, plan);
        if (st) { b.classList.add("wmcal__d--" + st); b.setAttribute("aria-label", b.getAttribute("aria-label") + (st === "full" ? ", fully booked" : ", some times booked")); }
      });
    });
  }
  function place() {
    if (!el || phone()) { if (el) { el.style.left = el.style.top = ""; } return; }
    var r = anchor.getBoundingClientRect(), w = el.offsetWidth, hh = el.offsetHeight;
    var left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2));
    var top = window.innerHeight - r.bottom >= hh + 22 || r.top < hh + 22 ? r.bottom + 10 : r.top - hh - 10;
    el.style.left = left + "px"; el.style.top = top + "px";
  }
  function focusDay(s, keep) {
    if (s < todayS) s = todayS; if (s > maxS) s = maxS;
    focusD = s; var p = parts(s);
    if (p.y !== view.y || p.m !== view.m) { view = { y: p.y, m: p.m }; render(); place(); }
    else el.querySelectorAll(".wmcal__d[data-d]").forEach(function (b) { b.tabIndex = b.getAttribute("data-d") === s ? 0 : -1; });
    if (!keep) { var b = el.querySelector('[data-d="' + s + '"]'); if (b) b.focus(); }
  }
  function closeJump() { jumpY = 0; render(); place(); el.querySelector(".wmcal__m").focus(); }
  function close(back) {
    if (!el) return;
    el.remove(); if (scrim) scrim.remove(); el = scrim = null;
    window.removeEventListener("scroll", onScroll, true); window.removeEventListener("resize", onScroll);
    document.removeEventListener("pointerdown", outside, true);
    document.documentElement.classList.remove("wmcal-open");
    if (anchor) anchor.setAttribute("aria-expanded", "false");
    if (back && anchor) anchor.focus({ preventScroll: true });
  }
  function outside(e) { if (el && !el.contains(e.target) && !anchor.contains(e.target)) close(false); }

  function open(a, o) {
    if (el && anchor === a) { close(true); return; }
    close(false);
    anchor = a; opts = o || {}; todayS = sgtToday(); maxS = addDays(todayS, 365);
    focusD = opts.value && opts.value >= todayS ? opts.value : todayS;
    var p = parts(focusD); view = { y: p.y, m: p.m }; jumpY = 0;
    el = document.createElement("div"); el.className = "wmcal"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", phone() ? "true" : "false"); el.setAttribute("aria-label", "Pick a date");
    if (phone()) { scrim = document.createElement("div"); scrim.className = "wmcal__scrim"; scrim.addEventListener("click", function () { close(true); }); document.body.appendChild(scrim); document.documentElement.classList.add("wmcal-open"); }
    document.body.appendChild(el); render(); place();
    a.setAttribute("aria-expanded", "true");
    el.addEventListener("click", function (e) {
      var nav = e.target.closest(".wmcal__nav"), day = e.target.closest(".wmcal__d[data-d]");
      if (e.target.closest(".wmcal__x")) { close(true); return; }
      if (nav && !nav.disabled) { var st = +nav.getAttribute("data-step"); goTo(view.y, view.m + st);
        var nb = el.querySelector('.wmcal__nav[data-step="' + st + '"]'); (nb && !nb.disabled ? nb : el.querySelector('[tabindex="0"]')).focus(); return; }
      if (e.target.closest(".wmcal__m")) { if (jumpY) { closeJump(); } else { jumpY = view.y; renderJump(); } return; }
      var yr = e.target.closest(".wmcal__yr"), mo = e.target.closest(".wmcal__mo");
      if (yr) { jumpY = +yr.getAttribute("data-y"); renderJump(); el.querySelector('.wmcal__yr[data-y="' + jumpY + '"]').focus(); return; }
      if (mo && !mo.disabled) { goTo(jumpY, +mo.getAttribute("data-m")); el.querySelector('[tabindex="0"]').focus(); return; }
      if (day && !day.disabled) { var d = day.getAttribute("data-d"), cb = opts.onPick; close(true); if (cb) cb(d); }
    });
    el.addEventListener("keydown", function (e) {
      var k = e.key, mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[k];
      if (k === "Escape") { e.preventDefault(); e.stopPropagation(); if (jumpY) closeJump(); else close(true); return; }
      var mo = e.target.closest(".wmcal__mo");
      if (mo && mv) { e.preventDefault(); var to = el.querySelector('.wmcal__mo[data-m="' + (+mo.getAttribute("data-m") + (Math.abs(mv) === 7 ? mv / 7 * 3 : mv)) + '"]:not([disabled])'); if (to) to.focus(); return; }
      if (!e.target.closest(".wmcal__d[data-d]")) return;
      if (mv) { e.preventDefault(); focusDay(addDays(focusD, mv)); }
      else if (k === "PageUp" || k === "PageDown") { e.preventDefault(); var f = parts(focusD), n = new Date(Date.UTC(f.y, f.m + (k === "PageUp" ? -1 : 1), 1)), dim = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + 1, 0)).getUTCDate(); focusDay(iso(n.getUTCFullYear(), n.getUTCMonth(), Math.min(f.d, dim))); }
      else if (k === "Home" || k === "End") { e.preventDefault(); var dow = (new Date(focusD + "T12:00:00Z").getUTCDay() + 6) % 7; focusDay(addDays(focusD, k === "Home" ? -dow : 6 - dow)); }
    });
    onScroll = function () { if (!phone()) requestAnimationFrame(place); };
    window.addEventListener("scroll", onScroll, true); window.addEventListener("resize", onScroll);
    setTimeout(function () { document.addEventListener("pointerdown", outside, true); }, 0);
    var fb = el.querySelector('[tabindex="0"]'); if (fb) fb.focus({ preventScroll: true });
  }
  // Departure times for a full day, or for a charter of 4 to 8 hours that is back by 11 pm, or finishes at fin (23 or 24)
  function planFor(type, len, fin) { return fin ? { starts: [fin - len], hours: len } : type === "full" ? { starts: [9, 10, 11], hours: 8 } : { starts: HALF.starts.filter(function (h) { return h + len <= 23; }), hours: len }; }
  window.WMCal = { planFor: planFor, open: open, close: function () { close(false); }, isOpen: function () { return !!el; } };

  // Enquiry form: swap the native date field for a button that opens the picker
  var input = document.getElementById("f-date"), charter = document.getElementById("f-charter");
  if (input) {
    var PH = "Pick a date", btn = document.createElement("button");
    btn.type = "button"; btn.className = "dd__btn wmcal-field"; btn.id = "f-date-btn"; btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '<span class="dd__val">' + PH + '</span><svg class="wmcal-field__i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
    input.insertAdjacentElement("afterend", btn);
    input.type = "hidden";
    var lab = document.querySelector('label[for="f-date"]'); if (lab) lab.setAttribute("for", "f-date-btn");
    var val = btn.querySelector(".dd__val");
    var sync = function () { val.textContent = input.value ? new Date(input.value + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : PH; btn.classList.toggle("is-empty", !input.value); };
    input.addEventListener("change", sync); sync();
    if (input.form) input.form.addEventListener("reset", function () { setTimeout(sync, 0); });
    btn.addEventListener("click", function () {
      var v = charter ? charter.value.toLowerCase() : "";
      open(btn, { value: input.value, plan: planFor(/full/.test(v) ? "full" : "", window.WMPrice && WMPrice.hours ? WMPrice.hours() : 4, window.WMPrice && WMPrice.finish ? WMPrice.finish() : 0),
        onPick: function (d) { input.value = d; input.dispatchEvent(new Event("change", { bubbles: true })); } });
    });
  }
})();
