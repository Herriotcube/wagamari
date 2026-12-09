/* Quick availability check — MOCKUP ONLY. ?place=strip | card | float */
(function () {
  var GCAL_KEY = "AIzaSyBFr9I7Sb2sWLpUfaDmbtRoZH-VS3OMwSA";
  var GCAL_ID = "c_blcr7jkkvlam2olfhe9p3jm88g@group.calendar.google.com";
  var STARTS = [9, 10, 11, 15, 16], HOURS = 4;
  var place = new URLSearchParams(location.search).get("place") || "strip";
  var CAL = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
  function label(h) { return (h > 12 ? h - 12 : h) + (h >= 12 ? " pm" : " am"); }
  function sgt(d, h) { return new Date(d + "T" + (h < 10 ? "0" : "") + h + ":00:00+08:00"); }
  function nice(d, long) { return new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: long ? "long" : "short", day: "numeric", month: long ? "long" : "short", timeZone: "UTC" }); }
  var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  var min = today.toISOString().slice(0, 10);

  function build(kind) {
    var el = document.createElement("div");
    el.className = "qa qa--" + kind;
    var hd = {
      strip: '<div class="qa__hd"><small>Quick check</small><strong>Is your date free?</strong></div>',
      drop: '',
      glass: '',
      card: '<div class="qa__t"><span class="qa__ic">' + CAL + '</span><span><strong>Is your date free?</strong><small>See open 4-hour slots in seconds</small></span></div>',
      pop: '<div class="qa__hd"><small>Quick check</small><strong>Is your date free?</strong><p>Pick a day to see the open 4-hour slots.</p></div>'
    }[kind];
    el.innerHTML = hd + '<label class="qa__date">' + CAL + '<span class="qa__dv">' + (kind === "glass" || kind === "drop" ? "Check your dates" : "Pick a date") + '</span><input type="date" min="' + min + '" aria-label="Pick a date"></label><div class="qa__out" aria-live="polite">' + (kind === "strip" ? '<p class="qa__msg qa__hint">See the open 4-hour slots before you enquire.</p>' : "") + '</div>';
    var input = el.querySelector("input"), out = el.querySelector(".qa__out"), dv = el.querySelector(".qa__dv"), seq = 0;
    input.addEventListener("change", function () {
      var d = input.value, my = ++seq;
      input.parentNode.classList.toggle("is-set", !!d);
      dv.textContent = d ? nice(d, false) : (kind === "glass" || kind === "drop" ? "Check your dates" : "Pick a date");
      if (!d) { out.innerHTML = ""; return; }
      var now = new Date(), cands = STARTS.filter(function (h) { return sgt(d, h) > now; });
      if (!cands.length) { out.innerHTML = '<p class="qa__msg qa__busy">That day has passed. Try another date.</p>'; return; }
      out.innerHTML = '<p class="qa__msg qa__wait">Checking the calendar…</p>';
      fetch("https://www.googleapis.com/calendar/v3/freeBusy?key=" + encodeURIComponent(GCAL_KEY), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeMin: sgt(d, cands[0]).toISOString(), timeMax: sgt(d, Math.max.apply(null, cands) + HOURS).toISOString(), timeZone: "Asia/Singapore", items: [{ id: GCAL_ID }] })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (my !== seq) return;
        var cal = res.calendars && res.calendars[GCAL_ID];
        if (!cal || cal.errors) { out.innerHTML = ""; return; }
        var busy = cal.busy.map(function (b) { return [new Date(b.start), new Date(b.end)]; });
        var free = cands.filter(function (h) { var a = sgt(d, h), z = sgt(d, h + HOURS); return !busy.some(function (b) { return b[0] < z && b[1] > a; }); });
        if (!free.length) { // busy: go straight to the enquiry form, which shows its own "don't give up" message
          out.innerHTML = ""; prefill(d, null);
          var pop0 = document.querySelector(".qa-pop"); if (pop0) pop0.hidden = true; var dr0 = document.querySelector(".qa-drop"); if (dr0) dr0.hidden = true;
          return;
        }
        out.innerHTML = '<p class="qa__msg qa__ok">✓ <b>' + free.length + ' slot' + (free.length > 1 ? "s" : "") + '</b> available. Tap one to enquire:</p><div class="qa__pills">' +
          free.map(function (h) { return '<button type="button" class="qa__pill" data-date="' + d + '" data-h="' + h + '">' + label(h) + ' – ' + label(h + HOURS) + '</button>'; }).join("") + '</div>';
      }).catch(function () { if (my === seq) out.innerHTML = ""; });
    });
    out.addEventListener("click", function (e) {
      var t = e.target.closest("[data-date]"); if (!t) return;
      e.preventDefault(); prefill(t.getAttribute("data-date"), t.getAttribute("data-h"));
      var pop = document.querySelector(".qa-pop"); if (pop) pop.hidden = true; var dr = document.querySelector(".qa-drop"); if (dr) dr.hidden = true;
    });
    return el;
  }

  /* Pill tap: jump to the enquiry form with Half-day, the date and the start time filled in */
  function prefill(d, h) {
    var form = document.getElementById("enquiry-form"), ch = document.getElementById("f-charter"), di = document.getElementById("f-date");
    if (!form || !di) return;
    if (ch) { ch.selectedIndex = 0; ch.dispatchEvent(new Event("change", { bubbles: true })); }
    di.value = d; di.dispatchEvent(new Event("change", { bubbles: true }));
    document.getElementById("enquire").scrollIntoView({ behavior: "smooth" });
    if (!h) return;
    var tries = 0, iv = setInterval(function () { // wait for the form's own date check to draw its start-time pills
      var box = document.getElementById("f-start-" + h);
      if (box || ++tries > 40) {
        clearInterval(iv);
        if (box) { box.checked = true; box.dispatchEvent(new Event("change", { bubbles: true })); var n = box.closest(".avail-note"); n.classList.remove("qa-flash"); void n.offsetWidth; n.classList.add("qa-flash"); }
      }
    }, 150);
  }

  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }
  ready(function () {
    if (place === "strip") {
      var s = build("strip"), w = document.createElement("div"); w.className = "wrap";
      while (s.firstChild) w.appendChild(s.firstChild); s.appendChild(w);
      document.querySelector(".hero").insertAdjacentElement("afterend", s);
    } else if (place === "hero") {
      document.documentElement.classList.add("qa-on-hero");
      var hero = document.querySelector(".hero");
      var hw = document.createElement("div"); hw.className = "qa-hero-wrap"; hw.innerHTML = '<div class="wrap"></div>';
      hw.firstChild.appendChild(build("glass")); hero.appendChild(hw);
      // footer version
      var ft = build("glass"); ft.classList.add("qa--foot");
      var fw = document.querySelector(".site-footer .wrap"); fw.insertBefore(ft, fw.firstChild);
      // header version
      var hdr = document.querySelector(".site-header"), nav = document.getElementById("site-nav"), tog = hdr.querySelector(".nav-toggle");
      var drop = document.createElement("div"); drop.className = "qa-drop"; drop.hidden = true; drop.innerHTML = '<div class="wrap"></div>';
      drop.firstChild.appendChild(build("drop"));
      hdr.querySelector(".hdr-progress").insertAdjacentElement("beforebegin", drop);
      var mk = function (cls) { var b = document.createElement("button"); b.type = "button"; b.className = "qa-hdr-btn " + cls; b.setAttribute("aria-expanded", "false"); b.innerHTML = CAL + "<span>" + (cls ? "Dates" : "Check dates") + "</span>"; b.setAttribute("aria-label", "Check dates"); return b; };
      var b1 = mk(""), b2 = mk("qa-hdr-ic");
      nav.insertBefore(b1, nav.querySelector(".btn--pink")); tog.insertAdjacentElement("beforebegin", b2);
      [b1, b2].forEach(function (b) { b.addEventListener("click", function () { drop.hidden = !drop.hidden; b1.setAttribute("aria-expanded", String(!drop.hidden)); b2.setAttribute("aria-expanded", String(!drop.hidden)); }); });
      new IntersectionObserver(function (es) {
        var past = !es[0].isIntersecting;
        document.documentElement.classList.toggle("qa-past-hero", past);
        if (!past) { drop.hidden = true; b1.setAttribute("aria-expanded", "false"); b2.setAttribute("aria-expanded", "false"); }
      }, { rootMargin: "-80px 0px 0px 0px" }).observe(hw);
    } else if (place === "card") {
      document.querySelector("#charters .head").insertAdjacentElement("afterend", build("card"));
    } else {
      var fab = document.createElement("button"); fab.type = "button"; fab.className = "qa-fab"; fab.innerHTML = CAL + "Check dates";
      var pop = document.createElement("div"); pop.className = "qa-pop"; pop.hidden = true; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Check dates");
      pop.innerHTML = '<button type="button" class="qa-pop__x" aria-label="Close">×</button>'; pop.appendChild(build("pop"));
      document.body.appendChild(fab); document.body.appendChild(pop);
      fab.addEventListener("click", function () { pop.hidden = !pop.hidden; });
      pop.querySelector(".qa-pop__x").addEventListener("click", function () { pop.hidden = true; });
    }
  });
})();
