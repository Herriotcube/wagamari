/* Quick availability check.
   One "Check your dates" pill sits over the hero on every slide; once the hero has scrolled away a
   "Check dates" tab under the header opens the same check in a band; the footer has one too.
   Picking a date reads the bookings Google Calendar (same free/busy lookup and half-day slots as the
   enquiry form in site.js) and shows the available 4-hour slots. Tapping a slot fills in the enquiry
   form (Half-day, the date, that start time). A fully booked day goes straight to the form, which shows
   its own "don't give up" message. Dates are picked with the themed calendar in date-picker.js. */
(function () {
  var GCAL_KEY = "AIzaSyBFr9I7Sb2sWLpUfaDmbtRoZH-VS3OMwSA"; // same key and calendar as site.js
  var GCAL_ID = "c_blcr7jkkvlam2olfhe9p3jm88g@group.calendar.google.com";
  var STARTS = [9, 10, 11, 15, 16], HOURS = 4; // half-day plan, as in site.js
  var LABEL = "Check your dates";
  var hero = document.querySelector(".hero"), form = document.getElementById("enquiry-form");
  if (!window.fetch || !window.WMCal) return;
  // Pages without the enquiry form (e.g. the menu page) send the picked date and time to the home page's
  // form, named in <body data-qc-enquire="...">; the home page fills it in from ?qd=&qh= on arrival.
  var away = form ? "" : document.body.getAttribute("data-qc-enquire");
  if (!form && !away) return;
  var CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
  function label(h) { return (h > 12 ? h - 12 : h) + (h >= 12 ? " pm" : " am"); }
  function sgt(d, h) { return new Date(d + "T" + (h < 10 ? "0" : "") + h + ":00:00+08:00"); }
  function short(d) { return new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }); }
  var drop, btns = [];

  function closeDrop() { if (drop) drop.hidden = true; btns.forEach(function (b) { b.classList.remove("is-open"); }); }

  function build(cls) {
    var el = document.createElement("div");
    el.className = "qc " + cls;
    el.innerHTML = '<span class="qc__dwrap"><button type="button" class="qc__date" aria-haspopup="dialog" aria-expanded="false">' + CAL + '<span class="qc__dv">' + LABEL + '</span></button>' +
      '<button type="button" class="qc__clear" aria-label="Clear date" hidden>\u00d7</button></span><div class="qc__out" aria-live="polite"></div>';
    var btn = el.querySelector(".qc__date"), out = el.querySelector(".qc__out"), dv = el.querySelector(".qc__dv"), seq = 0, value = "";
    var clr = el.querySelector(".qc__clear");
    btn.addEventListener("click", function () { window.WMCal.open(btn, { value: value, onPick: el.setDate }); });
    clr.addEventListener("click", function () { el.setDate(""); if (el.closest(".qc-drop")) closeDrop(); else btn.focus(); }); // back to the plain pill
    el.setDate = function (d) {
      value = d; var my = ++seq;
      btn.classList.toggle("is-set", !!d); clr.hidden = !d;
      dv.textContent = d ? short(d) : LABEL;
      el.classList.remove("has-out"); out.innerHTML = "";
      if (!d) return;
      var soon = new Date(Date.now() + 36e5), cands = STARTS.filter(function (h) { return sgt(d, h) > soon; }); // 1 hour's notice: hide times starting within the hour
      if (!cands.length) { prefill(d, null); return; }
      el.classList.add("has-out"); out.innerHTML = '<p class="qc__msg qc__wait">Checking the calendar…</p>';
      fetch("https://www.googleapis.com/calendar/v3/freeBusy?key=" + encodeURIComponent(GCAL_KEY), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeMin: sgt(d, cands[0]).toISOString(), timeMax: sgt(d, Math.max.apply(null, cands) + HOURS).toISOString(), timeZone: "Asia/Singapore", items: [{ id: GCAL_ID }] })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (my !== seq) return;
        var cal = res.calendars && res.calendars[GCAL_ID];
        if (!cal || cal.errors) { prefill(d, null); return; } // can't tell: let the form handle it
        var busy = cal.busy.map(function (b) { return [new Date(b.start), new Date(b.end)]; });
        var free = cands.filter(function (h) { var a = sgt(d, h), z = sgt(d, h + HOURS); return !busy.some(function (b) { return b[0] < z && b[1] > a; }); });
        if (!free.length) { el.classList.remove("has-out"); out.innerHTML = ""; prefill(d, null); return; }
        out.innerHTML = '<p class="qc__msg">✓ <b>' + free.length + ' of ' + STARTS.length + ' departure times</b> available! Tap to enquire:</p><div class="qc__pills">' +
          free.map(function (h) { return '<button type="button" class="qc__pill" data-date="' + d + '" data-h="' + h + '">' + label(h) + ' – ' + label(h + HOURS) + '</button>'; }).join("") + '</div>';
      }).catch(function () { if (my === seq) { el.classList.remove("has-out"); out.innerHTML = ""; prefill(d, null); } });
    };
    out.addEventListener("click", function (e) {
      var t = e.target.closest(".qc__pill"); if (t) prefill(t.getAttribute("data-date"), t.getAttribute("data-h"));
    });
    return el;
  }

  /* Fill in the enquiry form and jump to it. The form's own date check (site.js) then draws its
     start-time pills; we tick the one that was tapped. */
  function prefill(d, h) {
    closeDrop();
    if (!form) { location.href = away + "?qd=" + encodeURIComponent(d) + (h ? "&qh=" + encodeURIComponent(h) : "") + "#enquire"; return; }
    var ch = document.getElementById("f-charter"), di = document.getElementById("f-date");
    if (ch && ch.selectedIndex !== 0) { ch.selectedIndex = 0; ch.dispatchEvent(new Event("change", { bubbles: true })); }
    di.value = d; di.dispatchEvent(new Event("change", { bubbles: true }));
    // Scroll to the top of the form (Name, Email, Phone are required), clear of the sticky header
    var hdr = document.querySelector(".site-header"), off = (hdr ? hdr.offsetHeight : 76) + 16;
    window.scrollTo({ top: form.getBoundingClientRect().top + window.pageYOffset - off, behavior: "smooth" });
    var name = document.getElementById("f-name");
    if (name && !name.value && window.matchMedia("(pointer: fine)").matches) setTimeout(function () { name.focus({ preventScroll: true }); }, 700); // not on phones: it would pop the keyboard up mid-scroll
    if (!h) return;
    var tries = 0, iv = setInterval(function () {
      var box = document.getElementById("f-start-" + h);
      if (box || ++tries > 40) {
        clearInterval(iv);
        if (box && !box.checked) { box.checked = true; box.dispatchEvent(new Event("change", { bubbles: true })); }
      }
    }, 150);
  }

  // 0. Inside page text (the "How last-minute can I book?" answer on the FAQs page): replaces the plain link
  // in any [data-qc-inline] box. <body data-qc-inline-only> = no hero, header tab or footer check on that page.
  document.querySelectorAll("[data-qc-inline]").forEach(function (box) { box.innerHTML = ""; box.appendChild(build("qc--inline")); });
  if (document.body.hasAttribute("data-qc-inline-only")) return;

  document.documentElement.classList.add("qc-on");

  // 1. Over the hero, on every slide (it sits on the hero itself, outside the slides).
  // Pages with no carousel hero (menu page): the tab appears once their page heading has scrolled away.
  var hw = null;
  if (hero) { hw = document.createElement("div"); hw.className = "qc-hero"; hw.innerHTML = '<div class="wrap"></div>';
    hw.firstChild.appendChild(build("qc--hero")); hero.appendChild(hw); }
  var watch = hw || document.querySelector(".page-hero");
  if (!watch) document.documentElement.classList.add("qc-past-hero");

  // 2. Header: "Check dates" button (in the nav on desktop, beside the menu button on phones) + a band
  var hdr = document.querySelector(".site-header"), nav = document.getElementById("site-nav"), tog = hdr && hdr.querySelector(".nav-toggle");
  if (hdr && nav) {
    drop = document.createElement("div"); drop.className = "qc-drop"; drop.hidden = true; drop.innerHTML = '<div class="wrap"></div>';
    drop.firstChild.appendChild(build("qc--drop"));
    var prog = hdr.querySelector(".hdr-progress"); if (prog) hdr.insertBefore(drop, prog); else hdr.appendChild(drop);
    // A "Check dates" tab hangs under the header, below the logo. Tapping it opens the calendar (date-picker.js);
    // picking a date expands the band with that date's departure times; the tab hides while the band is open
    // (the × on the gold date pill closes it).
    var dropQc = drop.querySelector(".qc");
    var tab = document.createElement("button"); tab.type = "button"; tab.className = "qc-tab"; tab.setAttribute("aria-haspopup", "dialog"); tab.setAttribute("aria-expanded", "false");
    tab.innerHTML = CAL + '<span class="qc-tab__t">Check dates</span>';
    hdr.appendChild(tab); btns = [tab];
    tab.addEventListener("click", function () {
      if (!drop.hidden) { closeDrop(); return; }
      if (tog && document.documentElement.classList.contains("menu-open")) tog.click();
      window.WMCal.open(tab, { value: freeSat, onPick: function (d) {
        drop.hidden = false; tab.classList.add("is-open");
        dropQc.setDate(d); // a fully booked day jumps to the form (and closes the band)
      } });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrop(); });
    // The tab names the next Saturday with at least one half-day departure time free ("Free Saturday / 2 Jan") and
    // the calendar opens on it. It stays "Check dates" if the calendar can't be read or no Saturday is free for 8 weeks.
    var freeSat = "", now = Date.now(), sats = [];
    for (var i = 0; i < 56; i++) {
      var day = new Date(now + 8 * 36e5 + i * 864e5); // Singapore date
      if (day.getUTCDay() === 6) sats.push(day.toISOString().slice(0, 10));
    }
    fetch("https://www.googleapis.com/calendar/v3/freeBusy?key=" + encodeURIComponent(GCAL_KEY), {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timeMin: sgt(sats[0], 0).toISOString(), timeMax: sgt(sats[sats.length - 1], 23).toISOString(), timeZone: "Asia/Singapore", items: [{ id: GCAL_ID }] })
    }).then(function (r) { return r.json(); }).then(function (res) {
      var cal = res.calendars && res.calendars[GCAL_ID];
      if (!cal || cal.errors) return;
      var soon = Date.now() + 36e5; // 1 hour's notice, as above
      freeSat = sats.filter(function (d) {
        return STARTS.some(function (h) {
          var a = sgt(d, h), z = sgt(d, h + HOURS);
          return a > soon && !cal.busy.some(function (b) { return new Date(b.start) < z && new Date(b.end) > a; });
        });
      })[0] || "";
      if (!freeSat) return;
      var dm = new Date(freeSat + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
      tab.classList.add("has-date"); tab.setAttribute("aria-label", "Free Saturday " + dm + ": check dates");
      tab.querySelector(".qc-tab__t").innerHTML = '<span class="qc-tab__l">Free Saturday</span><b>' + dm + "</b>";
    }).catch(function () {});
    // Drops in with a small bounce the first time it appears in a visit
    var seen; try { seen = sessionStorage.getItem("qcTabSeen"); } catch (e) {}
    if (!seen) {
      tab.classList.add("is-first");
      tab.addEventListener("animationend", function () { tab.classList.remove("is-first"); try { sessionStorage.setItem("qcTabSeen", "1"); } catch (e) {} });
    }
    if (watch && "IntersectionObserver" in window) new IntersectionObserver(function (es) {
      var past = !es[0].isIntersecting;
      document.documentElement.classList.toggle("qc-past-hero", past);
      if (!past) closeDrop();
    }, { rootMargin: "-80px 0px 0px 0px" }).observe(watch);
    // Hide the tab from the enquiry form down (form has its own date check; footer has its own quick check)
    var stop = document.getElementById("enquire") || document.getElementById("signup") || document.querySelector(".site-footer"), qcT = 0;
    if (stop) {
      var offChk = function () {
        qcT = 0;
        var off = stop.getBoundingClientRect().top < window.innerHeight * 0.5;
        if (off !== document.documentElement.classList.contains("qc-tab-off")) {
          document.documentElement.classList.toggle("qc-tab-off", off);
          if (off) { closeDrop(); if (window.WMCal.isOpen()) window.WMCal.close(); }
        }
      };
      window.addEventListener("scroll", function () { if (!qcT) qcT = requestAnimationFrame(offChk); }, { passive: true });
      window.addEventListener("resize", offChk); offChk();
    }
  }

  // 3. Footer: same bar at the top of the footer
  var fw = document.querySelector(".site-footer .wrap");
  if (fw) {
    var fb = document.createElement("div"); fb.className = "qc-foot";
    fb.innerHTML = '<h3 class="qc-foot__h">Still deciding?</h3>'; fb.appendChild(build("qc--foot"));
    fw.insertBefore(fb, fw.firstChild);
  }

  // 4. Arriving from another page's quick check (?qd=date&qh=hour): fill in the form
  if (form) {
    var qs = new URLSearchParams(location.search), qd = qs.get("qd"), qh = qs.get("qh");
    if (qd && /^\d{4}-\d{2}-\d{2}$/.test(qd)) {
      history.replaceState(null, "", location.pathname + location.hash);
      setTimeout(function () { prefill(qd, /^\d{1,2}$/.test(qh || "") ? qh : null); }, 300);
    }
  }
})();
