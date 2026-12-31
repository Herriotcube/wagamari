/* Waga Mari — scroll effects, animated logo, enquiry and sign-up. No dependencies. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Phones and tablets get a calmer version: no scroll-linked photo parallax, no clip reveals,
  // and a header that stays put. These repaint on every scroll frame and flicker on mobile GPUs.
  var lite = window.matchMedia("(pointer: coarse), (max-width: 860px)").matches;
  var WA = "6596406311";
  var EMAIL = "contact@yachtcharters.sg";

  /* ---------- Photos: show the sea gradient if a photo can't load ---------- */
  document.querySelectorAll(".ph img").forEach(function (img) {
    var mark = function () { img.closest(".ph").classList.add("no-img"); };
    img.addEventListener("error", mark);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) mark();
  });

  /* ---------- Animated logo ----------
     The mark is two catamaran hulls (the waves) reflected in the water (the line).
     It draws itself in: horizon first, then the hulls, then the reflection.
     Afterwards the hulls sway on a gentle swell and the reflection ripples a beat behind. */
  var logos = [];
  var X0 = 14, W = 172, AMP = 20;
  function wavePath(cy, dir, phase, ripple, t) {
    var d = "", n = 64;
    for (var i = 0; i <= n; i++) {
      var u = i / n, x = X0 + W * u;
      var y = cy - dir * AMP * Math.cos(4 * Math.PI * u + phase);
      if (ripple) y += ripple * Math.sin(u * 22 - t * 3.2) * Math.sin(Math.PI * u);
      d += (i ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
    }
    return d;
  }
  document.querySelectorAll("svg[data-logo][data-intro]").forEach(function (svg) {
    var top = svg.querySelector(".lg-top"), bot = svg.querySelector(".lg-bot"), line = svg.querySelector(".lg-line");
    if (!top || !bot) return;
    var entry = { svg: svg, top: top, bot: bot, line: line, intro: svg.hasAttribute("data-intro"), visible: true, energy: 0 };
    logos.push(entry);
    if (entry.intro && !reduce) {
      // The footer mark repaints itself every time it comes into view: white wave, pink line, turquoise wave.
      var replay = svg.hasAttribute("data-intro-replay");
      var order = replay ? [top, line, bot] : [line, top, bot];
      var timing = replay ? [[1.1, 0.1], [0.7, 0.95], [1.1, 1.4]] : [[1.0, 0.15], [1.5, 0.85], [1.5, 1.35]];
      var settle = null;
      var reset = function () {
        clearTimeout(settle);
        order.forEach(function (p, i) {
          p.setAttribute("pathLength", "1");
          p.style.transition = "none";
          p.style.strokeDasharray = "1 1";
          p.style.strokeDashoffset = "1";
          void p.getBoundingClientRect();
          p.style.transition = "stroke-dashoffset " + timing[i][0] + "s cubic-bezier(.6,0,.2,1) " + timing[i][1] + "s";
        });
      };
      reset();
      var draw = function () {
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          order.forEach(function (p) { p.style.strokeDashoffset = "0"; });
        }); });
        // Remove the dash once drawn so the swell can reshape the path freely.
        settle = setTimeout(function () { order.forEach(function (p) { p.style.strokeDasharray = "none"; p.style.transition = "none"; }); }, 3100);
      };
      // A watermark further down the page draws itself in when it scrolls into view.
      if (svg.hasAttribute("data-intro-on-slide")) {
        svg.addEventListener("slide-shown", draw, { once: true });
      } else if (svg.hasAttribute("data-intro-on-view") && "IntersectionObserver" in window) {
        var shown = false;
        var io = new IntersectionObserver(function (es) {
          var e = es[0];
          if (!shown && e.intersectionRatio > 0.35) { shown = true; if (!replay) io.disconnect(); draw(); }
          else if (shown && replay && !e.isIntersecting) { shown = false; reset(); }
        }, { threshold: [0, 0.35] });
        io.observe(svg);
      } else draw();
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { entry.visible = es[0].isIntersecting; }).observe(svg);
    }
  });


  /* ---------- Hero video: still poster for reduced motion, pause when off screen ---------- */
  (function () {
    var v = document.querySelector(".hero__video");
    if (!v) return;
    if (reduce) { v.removeAttribute("autoplay"); v.pause(); return; }
    var play = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) play(); else v.pause(); }); }).observe(v);
    }
  })();

  /* ---------- Hero carousel ---------- */
  (function () {
    var root = document.querySelector(".hero[aria-roledescription=carousel]");
    if (!root) return;
    var slides = [].slice.call(root.querySelectorAll(".slide"));
    var dots = [].slice.call(root.querySelectorAll(".hero__dots button"));
    var cur = 0, timer = null, paused = false, DELAY = 5000;
    function show(n) {
      n = (n + slides.length) % slides.length;
      if (n === cur) return;
      slides[cur].classList.remove("is-active"); slides[cur].setAttribute("inert", "");
      dots[cur].classList.remove("is-active"); dots[cur].setAttribute("aria-selected", "false");
      cur = n;
      var s = slides[cur];
      s.classList.add("is-active"); s.removeAttribute("inert");
      dots[cur].classList.add("is-active"); dots[cur].setAttribute("aria-selected", "true");
      root.classList.toggle("is-light", s.classList.contains("slide--light"));
      var hd = document.querySelector(".site-header"); if (hd) hd.classList.toggle("on-light", s.classList.contains("slide--light"));
      var logo = s.querySelector("svg[data-intro-on-slide]");
      if (logo) logo.dispatchEvent(new Event("slide-shown"));
      if (vid && s === vidSlide && !reduce) { lastT = 0; try { vid.currentTime = 0; } catch (x) {} var pp = vid.play(); if (pp && pp.catch) pp.catch(function () {}); }
      s.querySelectorAll(".own__item, .own__bg, .own__bg img, .own-tags span").forEach(function (el) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; });
    }
    /* A slide with the hero video stays up until the video has played through once,
       then moves on (detected by the loop wrapping back to the start). A long fallback
       timer covers a video that never loads or plays. */
    var vid = root.querySelector(".hero__video"), vidSlide = vid && vid.closest(".slide"), lastT = 0;
    function onVideoSlide() { return vid && slides[cur] === vidSlide && !reduce; }
    if (vid) vid.addEventListener("timeupdate", function () {
      var t = vid.currentTime;
      /* Start the crossfade 2s before the video ends, so it is still moving underneath
         rather than freezing or jumping back to its first frame mid-fade. */
      var ending = vid.duration && t > 2 && vid.duration - t < 2;
      if (onVideoSlide() && !paused && (ending || t + 1 < lastT)) { lastT = 0; show(cur + 1); schedule(); return; }
      lastT = t;
    });
    function schedule() {
      clearTimeout(timer);
      if (reduce || paused) return;
      if (onVideoSlide()) { timer = setTimeout(function () { show(cur + 1); schedule(); }, 40000); return; }
      timer = setTimeout(function () { show(cur + 1); schedule(); }, +slides[cur].getAttribute("data-delay") || DELAY);
    }
    dots.forEach(function (d, i) { d.addEventListener("click", function () { show(i); schedule(); }); });
    root.addEventListener("focusin", function (e) { var kb = false; try { kb = e.target.matches(":focus-visible"); } catch (x) {} if (kb) { paused = true; clearTimeout(timer); } });
    root.addEventListener("focusout", function () { paused = false; schedule(); });
    var x0 = null;
    root.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) { show(cur + (dx < 0 ? 1 : -1)); schedule(); }
    });
    document.addEventListener("visibilitychange", function () { if (document.hidden) clearTimeout(timer); else schedule(); });
    schedule();
  })();


  /* ---------- Water toys stay put while the food section slides over them ---------- */
  var toysSec = document.getElementById("toys"), foodSec = document.getElementById("food");
  function setStick() { if (toysSec) toysSec.style.setProperty("--stick", Math.min(0, window.innerHeight - toysSec.offsetHeight) + "px"); }
  setStick(); window.addEventListener("resize", setStick); window.addEventListener("load", setStick);

  /* ---------- Scroll state ---------- */
  var vh = window.innerHeight, sy = window.scrollY, lastSy = sy, velocity = 0;
  var header = document.querySelector(".site-header");
  var hero = document.querySelector(".hero");
  var heroMedia = hero && hero.querySelector(".hero__media img, .hero__media video");
  var heroInner = hero && hero.querySelector(".hero__inner");
  var parallax = lite ? [] : [].slice.call(document.querySelectorAll("[data-speed]"));
  var marquees = [].slice.call(document.querySelectorAll(".marquee:not(.marquee--ticker)"));
  var drifts = [].slice.call(document.querySelectorAll("[data-drift]"));
  var statement = document.querySelector(".statement");
  var words = [];

  // Split the statement into words that light up as you read down the page.
  if (statement) {
    var big = statement.querySelector(".big");
    var walk = function (node) {
      [].slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          var frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement("span");
            s.className = "w" + (node.classList && node.classList.contains("turq") ? " hl" : "") + (node.classList && node.classList.contains("pink") ? " hp" : "");
            s.textContent = part;
            frag.appendChild(s);
          });
          ch.parentNode.replaceChild(frag, ch);
        } else if (ch.nodeType === 1) walk(ch);
      });
    };
    if (big && !reduce) { walk(big); words = [].slice.call(big.querySelectorAll(".w")); }
  }

  // Islands: pin the section and slide the cards sideways.
  var islands = document.querySelector(".islands");
  var track = islands && islands.querySelector(".islands__track");
  var bar = islands && islands.querySelector(".islands__progress i");
  var pinDist = 0;
  function layoutIslands() {
    if (!islands) return;
    if (reduce) { doc.classList.add("no-pin"); return; }
    pinDist = Math.max(0, track.scrollWidth - window.innerWidth);
    islands.style.height = (window.innerHeight + pinDist) + "px";
  }


  /* Page position that brings an island card into view while the track is pinned (null when it isn't). */
  function isleY(card) {
    if (!islands || !(pinDist > 0) || !track.contains(card)) return null;
    var pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    var p = Math.min(1, Math.max(0, (card.offsetLeft - pad) / pinDist));
    return islands.getBoundingClientRect().top + window.scrollY + p * pinDist + 2;
  }
  window.wmIsleY = isleY; // also used when arriving from another page with #isle-... in the link

  /* ---------- Island ticker links scroll the pinned islands track to that card ---------- */
  document.querySelectorAll('a[href^="#isle-"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var card = document.getElementById(a.getAttribute("href").slice(1));
      if (!card || !islands) return;
      e.preventDefault();
      var y = isleY(card);
      if (y === null) {
        y = card.getBoundingClientRect().top + window.scrollY - 90;
        card.parentNode.scrollTo && card.parentNode.scrollTo({ left: card.offsetLeft - 20, behavior: "smooth" });
      }
      window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    });
  });

  function onScroll() {
    sy = window.scrollY;
    // Header
    if (header) {
      header.classList.toggle("is-solid", sy > 40);
      var max = document.documentElement.scrollHeight - window.innerHeight;
      header.style.setProperty("--p", max > 0 ? Math.min(1, sy / max).toFixed(4) : 0);
    }
    if (toysSec && foodSec) { var ft = foodSec.getBoundingClientRect().top; toysSec.style.setProperty("--cover", Math.min(1, Math.max(0, 1 - ft / window.innerHeight)).toFixed(3)); }
    velocity = Math.min(1, Math.abs(sy - lastSy) / 60);
    lastSy = sy;
    if (reduce) return;

    // Hero parallax
    if (hero && sy < vh * 1.2) {
      if (heroMedia) heroMedia.style.transform = "translate3d(0," + (sy * 0.35).toFixed(1) + "px,0) scale(1.08)";
      if (heroInner) {
        heroInner.style.transform = "translate3d(0," + (sy * 0.18).toFixed(1) + "px,0)";
        heroInner.style.opacity = String(Math.max(0, 1 - sy / (vh * 0.85)));
      }
    }
    // Generic parallax
    parallax.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var speed = parseFloat(el.getAttribute("data-speed")) || 0.1;
      var off = (r.top + r.height / 2 - vh / 2) * speed;
      var target = el.classList.contains("ph") ? el.querySelector("img") : el;
      if (target) target.style.transform = "translate3d(0," + off.toFixed(1) + "px,0)";
    });
    // Marquees move with the scroll, alternating direction
    marquees.forEach(function (m, i) {
      var r = m.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var t = m.querySelector(".marquee__track");
      var dir = m.hasAttribute("data-reverse") ? 1 : -1;
      var x = ((vh - r.top) * 0.45 * dir) % (t.scrollWidth / 2);
      if (dir > 0) x -= t.scrollWidth / 2;
      t.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
    });
    // Oversized words that drift sideways
    drifts.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (vh - r.top) / (vh + r.height);
      var amt = parseFloat(el.getAttribute("data-drift")) || 30;
      el.style.transform = "translate3d(" + ((0.5 - p) * amt).toFixed(2) + "%,0,0)";
    });
    // Statement word fill
    if (words.length) {
      var sr = statement.getBoundingClientRect();
      var p2 = Math.min(1, Math.max(0, (vh * 0.85 - sr.top) / (sr.height * 0.75)));
      var lit = Math.round(p2 * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle("lit", i < lit);
    }
    // Islands pin
    if (islands && pinDist > 0) {
      var ir = islands.getBoundingClientRect();
      var p3 = Math.min(1, Math.max(0, -ir.top / pinDist));
      track.style.transform = "translate3d(" + (-p3 * pinDist).toFixed(1) + "px,0,0)";
      if (bar) bar.style.transform = "scaleX(" + p3.toFixed(3) + ")";
    }
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
  }, { passive: true });
  var lastW = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth !== lastW) { lastW = window.innerWidth; vh = window.innerHeight; layoutIslands(); }
    onScroll();
  });
  window.addEventListener("load", function () { layoutIslands(); onScroll(); });
  layoutIslands();
  onScroll();

  /* ---------- Logo swell loop ---------- */
  var t0 = performance.now();
  function frame(now) {
    var t = (now - t0) / 1000;
    logos.forEach(function (L) {
      if (!L.visible) return;
      if (L.intro && t < 3.1) return; // let the draw-in finish first
      L.energy += (velocity - L.energy) * 0.06;
      var sway = Math.sin(t * 0.9) * (0.22 + L.energy * 0.5);
      L.top.setAttribute("d", wavePath(32, 1, sway, 0, t));
      L.bot.setAttribute("d", wavePath(108, -1, Math.sin(t * 0.9 - 0.6) * (0.22 + L.energy * 0.5), 1.6 + L.energy * 2.4, t));
    });
    requestAnimationFrame(frame);
  }
  if (!reduce && logos.length) requestAnimationFrame(frame);

  /* ---------- Reveal on scroll (elements are visible at rest; this only adds lift) ---------- */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".motif").forEach(function (el) { io.observe(el); });
    document.querySelectorAll(".rv, .clip").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh) { el.classList.add("in"); return; } // already on screen: leave it be
      if (el.classList.contains("clip") && !lite) el.classList.add("pre");
      io.observe(el);
    });
  } else {
    document.querySelectorAll(".rv, .motif").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Active nav link ---------- */
  var links = [].slice.call(document.querySelectorAll(".nav a[href^='#']"));
  if ("IntersectionObserver" in window && links.length) {
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute("href")); if (s) nio.observe(s); });
  }

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = doc.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () { doc.classList.remove("menu-open"); toggle.setAttribute("aria-expanded", "false"); });
    });
  }

  /* Web3Forms access key. With a key, "Send by email" posts the enquiry straight to the inbox the key was made for.
     Left empty, it falls back to opening the visitor email app. */
  var W3F_KEY = "bd2d9ee9-fc77-4b9f-a568-3cc030022b07";

  /* Contacts sheet: every enquiry, buffet menu download and news sign-up is also added as a row to the
     "Waga Mari website contacts" Google Sheet, through the Apps Script web app in tools/contacts-sheet.gs.
     Fields are matched to the sheet's column headers by name. Left empty, nothing is logged. */
  var SHEET_URL = "https://script.google.com/macros/s/AKfycby1ZTQlUh2sKu-evs3pgZnb-0MSBcUg2_gWYGv_9IKm5HkVgPQu3mbUAuIGODlv-jOP/exec";
  window.WMLog = function (source, fields) {
    /* Google Analytics: the same submissions as GA4 events. Enquiries are the recommended
       "generate_lead" event, so they can be marked as a key event (conversion) in GA. */
    try {
      if (window.gtag) {
        var ev = /^Enquiry/.test(source) ? "generate_lead" : /^News/.test(source) ? "sign_up" : /^Buffet/.test(source) ? "buffet_menu_download" : /^Price/.test(source) ? "price_estimate_download" : "form_submit";
        var how = (/\(([^)]+)\)/.exec(source) || [])[1];
        gtag("event", ev, { form_source: source, method: how || undefined, charter_type: (fields && fields["Charter"]) || undefined });
      }
    } catch (e) {}
    if (!SHEET_URL) return;
    var d = new URLSearchParams();
    d.append("Source", source);
    Object.keys(fields || {}).forEach(function (k) { if (fields[k] != null && fields[k] !== "") d.append(k, String(fields[k])); });
    d.append("Page", location.pathname);
    /* no cookies: a visitor signed in to Google (often with several accounts) can otherwise be refused by Apps Script */
    try { fetch(SHEET_URL, { method: "POST", mode: "no-cors", credentials: "omit", keepalive: true, body: d }); } catch (e) {}
  };

  /* ---------- Email and phone checks ----------
     The browser's own email check lets "a@b" through, and a tel field takes anything, so both get a stricter check.
     Phones: 7 to 15 digits (the international maximum), with an optional leading +, and spaces, dashes, dots or
     brackets between, so "+65 9640 6311", "(+44) 7700-900123" and "96406311" all pass; "abc" does not.
     Used by the enquiry form here and the buffet PDF form (buffet-pick.js). */
  var EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i;
  var PHONE_RE = /^\(?\+?[0-9 ()\-.]+$/;
  function okEmail(v) { return EMAIL_RE.test(v) && v.indexOf("..") < 0; }
  function okPhone(v) { var d = v.replace(/\D/g, "").length; return PHONE_RE.test(v) && d >= 7 && d <= 15; }
  function checkFields(f) {
    var e = f.querySelector("input[type=email]"), p = f.querySelector("input[type=tel]");
    if (e) e.setCustomValidity(e.value.trim() && !okEmail(e.value.trim()) ? "Please check your email address, for example name@example.com." : "");
    if (p) p.setCustomValidity(p.value.trim() && !okPhone(p.value.trim()) ? "Please enter a valid phone number, for example +65 9123 4567." : "");
  }
  window.WMCheck = function (f) {
    /* clear the message as soon as the visitor edits the field, and check again when they leave it */
    f.querySelectorAll("input[type=email], input[type=tel]").forEach(function (i) {
      i.addEventListener("input", function () { i.setCustomValidity(""); });
      i.addEventListener("change", function () { checkFields(f); });
    });
  };
  window.WMCheck.run = checkFields;

  /* ---------- Helpers ---------- */
  function openLink(href) {
    var a = document.createElement("a");
    a.href = href; a.target = "_blank"; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
  }
  function post(endpoint, data) {
    return fetch(endpoint, { method: "POST", headers: { "Accept": "application/json", "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r; });
  }

  /* ---------- Enquiry form ----------
     If the form has a data-endpoint (for example a Formspree or Netlify Forms URL) it posts there.
     Otherwise it opens WhatsApp (or email) with the enquiry written out, ready to send. */
  var form = document.getElementById("enquiry-form");
  if (form) {
    var msg = form.querySelector(".form__msg");
    var collect = function () {
      var fd = new FormData(form), o = {};
      fd.forEach(function (v, k) { if (k === "botcheck") return; o[k] = o[k] ? o[k] + ", " + v : v; });
      /* choices from the estimate box (price-calc.js) */
      if (o.food && o.bbqfor) o.food = o.food.replace("Signature BBQ", "Signature BBQ for " + o.bbqfor);
      if (o.food && o.bufmenu) o.food = o.food.replace("Buffet (halal)", "Buffet (halal) " + o.bufmenu);
      if (o.food && o.freeflow) o.food = o.food.replace("Drinks package", (o.freeflow === "free" ? "Free flow: prosecco, wine & beer" : "Free flow: soft drinks") + (o.drinksfor ? " for " + o.drinksfor : ""));
      if (o.guests && o.infants) o.guests += " (" + o.infants + " aged 2 or under)";
      return o;
    };
    var compose = function (o, via) {
      return [
        via === "email" ? "WAGA MARI WEBSITE ENQUIRY\n" : "*WAGA MARI WEBSITE ENQUIRY*\n",
        "Hi Waga Mari, I'd like to enquire about a charter.\n",
        "Name: " + (o.name || ""),
        o.email ? "Email: " + o.email : "",
        o.phone ? "Phone: " + o.phone : "",
        o.date ? "Preferred date: " + o.date : "",
        o.start ? "Start time: " + o.start : "",
        o.length ? "Length: " + o.length : "",
        o.guests ? "Guests: " + o.guests : "",
        o.charter ? "Charter: " + o.charter : "",
        o.food ? "Food & drinks: " + o.food : "",
        o.estimate ? "Quote shown on the website: " + o.estimate : "",
        o.quotation ? "Quotation: " + o.quotation : "",
        o.buffet ? "\n" + (via === "email" ? "BUFFET MENU:" : "*Buffet menu:*") + "\n" + o.buffet : "",
        o.message ? "\n" + (via === "email" ? "MESSAGE:" : "*Message:*") + "\n" + o.message : ""
      ].filter(Boolean).join("\n");
    };
    /* Guests: Waga Mari takes at most 28 guests, or 6 on an overnight charter; larger groups (two or more yachts) go up to 300. Anything higher is
       brought back to the limit as you type, with a note. */
    var guestsIn = form.querySelector("#f-guests"), charterSel = form.querySelector("#f-charter");
    if (guestsIn) {
      var gNote = document.createElement("small");
      gNote.className = "field__note"; gNote.setAttribute("aria-live", "polite");
      guestsIn.insertAdjacentElement("afterend", gNote);
      var gTimer;
      var overnight = function () { return !!charterSel && /overnight/i.test(charterSel.value); };
      var groups = function () { return !!charterSel && /larger/i.test(charterSel.value); };
      var maxG = function () { return overnight() ? 6 : groups() ? 300 : 28; };
      var maxMsg = function () { return overnight() ? "Overnight charters take up to 6 guests." : groups() ? "For more than 300 guests, please message us." : "Waga Mari takes up to 28 guests. For more, choose Larger groups."; };
      var clamp = function () {
        var n = parseInt(guestsIn.value, 10), m = maxG();
        guestsIn.max = m;
        guestsIn.placeholder = groups() ? "Your group size" : "Up to " + m;
        if (n > m) {
          guestsIn.value = m;
          gNote.textContent = maxMsg();
          clearTimeout(gTimer); gTimer = setTimeout(function () { gNote.textContent = ""; }, 4000);
        } else if (n < 1) guestsIn.value = 1;
        guestsIn.setCustomValidity("");
      };
      guestsIn.addEventListener("input", clamp);
      if (charterSel) charterSel.addEventListener("change", clamp);
      guestsIn.addEventListener("invalid", function () {
        guestsIn.setCustomValidity(parseInt(guestsIn.value, 10) > maxG() ? maxMsg() : "");
      });
    }
    WMCheck(form);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      checkFields(form);
      if (!form.reportValidity()) return;
      var o = collect();
      var endpoint = form.getAttribute("data-endpoint");
      var via = (e.submitter && e.submitter.value) || "whatsapp";
      if (endpoint) {
        msg.textContent = "Sending…";
        post(endpoint, o).then(function () {
          msg.textContent = "Thank you. Captain Martijn will be in touch shortly."; msg.className = "form__msg full ok"; form.reset();
        }).catch(function () {
          msg.textContent = "That didn't send. Please WhatsApp us on +65 9640 6311 instead.";
        });
        return;
      }
      var text = compose(o, via);
      var hp0 = form.querySelector("[name=botcheck]");
      if (!(hp0 && hp0.checked)) WMLog(via === "email" ? (W3F_KEY ? "Enquiry (email)" : "Enquiry (email app)") : "Enquiry (WhatsApp)", {
        "Name": o.name, "Email": o.email, "Phone / WhatsApp": o.phone, "Charter date": o.date, "Start time": o.start,
        "Guests": o.guests, "Charter": o.charter, "Food & drinks": o.food, "Buffet menu": o.buffet, "Message": o.message,
        "Length": o.length, "Estimate": o.estimate, "Quotation": o.quotation
      });
      if (via === "email" && W3F_KEY) {
        var btns = form.querySelectorAll("button[type=submit]");
        btns.forEach(function (b) { b.disabled = true; });
        msg.className = "form__msg full"; msg.textContent = "Sending…";
        var hp = form.querySelector("[name=botcheck]");
        var data = {
          access_key: W3F_KEY,
          subject: "Waga Mari website enquiry" + (o.date ? ": " + o.date : "") + " (" + (o.name || "") + ")",
          from_name: "Waga Mari website",
          replyto: o.email || "",
          botcheck: hp && hp.checked ? "on" : "",
          "Name": o.name || "", "Email": o.email || "", "Phone / WhatsApp": o.phone || "",
          "Preferred date": o.date || "", "Start time": o.start || "", "Guests": o.guests || "", "Charter": o.charter || "",
          "Food & drinks": o.food || "", "Buffet menu": o.buffet || "", "Length": o.length || "", "Quote shown on the website": o.estimate || "", "Quotation": o.quotation || "", "Message": o.message || ""
        };
        post("https://api.web3forms.com/submit", data).then(function (r) { return r.json(); }).then(function (j) {
          if (!j.success) throw new Error(j.message || "failed");
          msg.textContent = ""; msg.className = "form__msg full"; showDone(o); form.reset();
        }).catch(function () {
          msg.textContent = "Sorry, that didn't send. Please try WhatsApp, or email us at " + EMAIL + "."; msg.className = "form__msg full";
        }).then(function () { btns.forEach(function (b) { b.disabled = false; }); });
        return;
      }
      if (via === "email") openLink("mailto:" + EMAIL + "?subject=" + encodeURIComponent("Charter enquiry: " + (o.date || "")) + "&body=" + encodeURIComponent(text));
      else openLink("https://wa.me/" + WA + "?text=" + encodeURIComponent(text));
      msg.textContent = via === "email"
        ? "We've opened your email app with the enquiry written out. If nothing opened, email us at " + EMAIL + "."
        : "We have opened WhatsApp with your enquiry details written out. Just press send there and we will reply as soon as possible.";
      msg.className = "form__msg full ok";
    });
    var done = form.querySelector(".form-done");
    var esc = function (t) { var d = document.createElement("div"); d.textContent = t; return d.innerHTML; };
    var showDone = function (o) {
      if (!done) return;
      var first = (o.name || "").trim().split(/\s+/)[0];
      done.querySelector(".fd-name").textContent = first ? ", " + first : "";
      done.querySelector(".fd-email").innerHTML = o.email ? ' at <b>' + esc(o.email) + '</b>' : "";
      var rows = [["Charter", o.charter], ["Date", o.date ? new Date(o.date + "T00:00").toLocaleDateString("en-SG", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : ""], ["Guests", o.guests], ["Length", o.length], ["Food & drinks", o.food], ["Quote", o.estimate]];
      done.querySelector(".form-done__sum").innerHTML = rows.filter(function (r) { return r[1]; }).map(function (r) { return "<li><span>" + r[0] + "</span><b>" + esc(r[1]) + "</b></li>"; }).join("");
      done.hidden = false; form.classList.add("is-done");
      var card = done.querySelector(".form-done__card"); if (card.scrollIntoView) card.scrollIntoView({ behavior: "smooth", block: card.offsetHeight > window.innerHeight - 110 ? "start" : "center" });
      requestAnimationFrame(function () { done.classList.add("is-on"); done.focus(); });
    };
    var hideDone = function () { done.classList.remove("is-on"); form.classList.remove("is-done"); setTimeout(function () { done.hidden = true; }, 300); };
    if (done) {
      done.querySelector(".fd-close").addEventListener("click", hideDone);
      done.addEventListener("keydown", function (e) { if (e.key === "Escape") hideDone(); });
    }
    var dateIn = form.querySelector("input[type=date]");
    if (dateIn) { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); dateIn.min = d.toISOString().slice(0, 10); }
  }

  /* ---------- Sign-up: WhatsApp or email ---------- */
  var su = document.getElementById("signup-form");
  if (su) {
    var input = su.querySelector("input[name='contact']");
    var note = document.getElementById("signup-note");
    var setVia = function (v) {
      su.setAttribute("data-via", v);
      if (v === "whatsapp") { input.type = "tel"; input.placeholder = "Your WhatsApp number"; input.autocomplete = "tel"; }
      else { input.type = "email"; input.placeholder = "Your email address"; input.autocomplete = "email"; }
    };
    document.querySelectorAll("input[name='signup-via']").forEach(function (r) {
      r.addEventListener("change", function () { setVia(r.value); });
      if (r.checked) setVia(r.value);
    });
    su.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!su.reportValidity()) return;
      var v = su.getAttribute("data-via"), val = input.value.trim();
      var endpoint = su.getAttribute("data-endpoint");
      if (endpoint) {
        post(endpoint, { via: v, contact: val }).then(function () { note.textContent = "You're on the list. Welcome aboard."; su.reset(); })
          .catch(function () { note.textContent = "That didn't go through. Please try again, or WhatsApp us."; });
        return;
      }
      WMLog("News sign-up (" + (v === "whatsapp" ? "WhatsApp" : "email") + ")", v === "whatsapp" ? { "Phone / WhatsApp": val } : { "Email": val });
      if (v === "whatsapp") openLink("https://wa.me/" + WA + "?text=" + encodeURIComponent("Hi Waga Mari! Please add me to your news list for new charters, sunset sails and camp dates. My number: " + val));
      else openLink("mailto:" + EMAIL + "?subject=" + encodeURIComponent("Add me to the Waga Mari news list") + "&body=" + encodeURIComponent("Please add " + val + " to the Waga Mari news list."));
      note.textContent = "Nearly there: press send in " + (v === "whatsapp" ? "WhatsApp" : "your email app") + " and you're on the list.";
    });
  }

  /* ---------- Branded dropdowns ----------
     Native select menus are drawn by the phone or browser and can't be styled, so each
     select.wm-select gets a button and option list in the site's colours. The real select stays
     in the form (hidden) and holds the value. Keyboard: arrows, Home/End, Enter/Space, Escape, type-ahead. */
  document.querySelectorAll("select.wm-select").forEach(function (sel, n) {
    var wrap = document.createElement("div"); wrap.className = "dd";
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "dd__btn";
    var listId = "dd-list-" + n;
    btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", listId);
    var lab = document.querySelector("label[for='" + sel.id + "']");
    if (lab) { lab.id = lab.id || sel.id + "-label"; btn.setAttribute("aria-labelledby", lab.id + " " + sel.id + "-btn"); lab.setAttribute("for", sel.id + "-btn"); }
    btn.id = sel.id + "-btn";
    var val = document.createElement("span"); val.className = "dd__val";
    btn.appendChild(val);
    btn.insertAdjacentHTML("beforeend", '<svg class="dd__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');
    var list = document.createElement("ul"); list.className = "dd__list"; list.id = listId; list.setAttribute("role", "listbox"); list.tabIndex = -1; list.hidden = true;
    var opts = [].slice.call(sel.options).map(function (o, i) {
      var li = document.createElement("li"); li.setAttribute("role", "option"); li.id = listId + "-" + i; li.textContent = o.text;
      li.addEventListener("click", function () { choose(i); close(true); });
      li.addEventListener("mousemove", function () { setActive(i); });
      list.appendChild(li); return li;
    });
    var active = sel.selectedIndex;
    function render() {
      val.textContent = sel.options[sel.selectedIndex].text;
      opts.forEach(function (li, i) { li.setAttribute("aria-selected", String(i === sel.selectedIndex)); });
    }
    function setActive(i) {
      active = Math.max(0, Math.min(opts.length - 1, i));
      opts.forEach(function (li, j) { li.classList.toggle("is-active", j === active); });
      list.setAttribute("aria-activedescendant", opts[active].id);
      var li = opts[active]; if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop; else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight;
    }
    function choose(i) { sel.selectedIndex = i; sel.dispatchEvent(new Event("change", { bubbles: true })); render(); }
    function open() { list.hidden = false; wrap.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); setActive(sel.selectedIndex); list.focus({ preventScroll: true }); }
    function close(focusBtn) { list.hidden = true; wrap.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); if (focusBtn) btn.focus({ preventScroll: true }); }
    btn.addEventListener("click", function () { list.hidden ? open() : close(true); });
    btn.addEventListener("keydown", function (e) { if (["ArrowDown", "ArrowUp", "Enter", " "].indexOf(e.key) > -1) { e.preventDefault(); open(); } });
    var typed = "", typedT;
    list.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
      else if (e.key === "Home") { e.preventDefault(); setActive(0); }
      else if (e.key === "End") { e.preventDefault(); setActive(opts.length - 1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(active); close(true); }
      else if (e.key === "Escape") { e.preventDefault(); close(true); }
      else if (e.key === "Tab") { close(false); }
      else if (e.key.length === 1) {
        typed += e.key.toLowerCase(); clearTimeout(typedT); typedT = setTimeout(function () { typed = ""; }, 600);
        for (var i = 0; i < opts.length; i++) if (opts[i].textContent.toLowerCase().indexOf(typed) === 0) { setActive(i); break; }
      }
    });
    document.addEventListener("click", function (e) { if (!wrap.contains(e.target) && !list.hidden) close(false); });
    sel.addEventListener("change", render);
    sel.closest("form") && sel.closest("form").addEventListener("reset", function () { setTimeout(render, 0); });
    sel.classList.add("dd__native"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(btn); wrap.appendChild(list); wrap.appendChild(sel);
    render();
  });

  /* ---------- Copy buttons (PayNow UEN) ---------- */
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var text = b.getAttribute("data-copy"), label = b.textContent;
      var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = label; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { selectText(b.previousElementSibling); });
      else selectText(b.previousElementSibling);
    });
  });
  function selectText(el) { if (!el) return; var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }

  /* ---------- Elfsight widgets ----------
     Show the friendly note only if Elfsight's script itself fails to load (e.g. a blocked preview),
     never as a timer, so it can't pop in and then be pushed away when the widget arrives. */
  var elfScript = document.querySelector("script[src*='elfsight.com']");
  if (elfScript) {
    elfScript.addEventListener("error", function () {
      document.querySelectorAll(".widget-fallback").forEach(function (fb) { fb.classList.add("show"); });
      document.querySelectorAll(".widget").forEach(function (w) { w.classList.add("is-empty"); });
    });
  }
  // Once a widget has drawn itself, let it size naturally.
  if ("ResizeObserver" in window) {
    document.querySelectorAll(".widget").forEach(function (w) {
      var app = w.querySelector("[class^='elfsight-app-']");
      if (!app) return;
      new ResizeObserver(function () {
        if (app.offsetHeight > 120) { w.classList.add("is-ready"); }
      }).observe(app);
    });
  }

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();

/* Deck tour: numbered spots on the boat plan swap the card beside it.
   While the yacht section is pinned, scrolling the runway below it steps through spots 1-11 (1-2 on the flybridge plan, 10-11 below deck),
   then the water toys section slides over it. */
(function () {
  var tour = document.querySelector("[data-tour]");
  if (!tour) return;
  var yacht = document.getElementById("yacht"), runway = document.querySelector(".tour-runway"), toys = document.getElementById("toys");
  var spots = tour.querySelectorAll(".tour__spot"), cards = tour.querySelectorAll(".tour__card"), bars = tour.querySelectorAll(".tour__progress i");
  var map = tour.querySelector(".tour__map"), tabs = tour.querySelectorAll(".tour__tab");
  var cur = 0, lastScrollStep = -1;
  function pick(n) {
    cur = n;
    spots.forEach(function (b, i) { b.setAttribute("aria-pressed", i === n ? "true" : "false"); });
    cards.forEach(function (c, i) { c.classList.toggle("is-on", i === n); });
    bars.forEach(function (b, i) { b.classList.toggle("on", i <= n); });
    var plan = spots[n] ? spots[n].getAttribute("data-plan") : "1";
    if (map) map.setAttribute("data-plan", plan);
    tabs.forEach(function (t) { t.setAttribute("aria-pressed", spots[+t.getAttribute("data-goto")].getAttribute("data-plan") === plan ? "true" : "false"); });
  }
  spots.forEach(function (b, i) { b.addEventListener("click", function () { pick(i); }); });
  tabs.forEach(function (t) { t.addEventListener("click", function () { pick(+t.getAttribute("data-goto")); }); });

  function setStick() { if (yacht) yacht.style.setProperty("--ystick", Math.min(0, window.innerHeight - yacht.offsetHeight) + "px"); }
  setStick(); window.addEventListener("resize", setStick); window.addEventListener("load", setStick);

  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    if (runway && runway.offsetHeight) {
      var r = runway.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh - r.top) / r.height));
      var step = Math.min(spots.length - 1, Math.floor(p * spots.length));
      if (step !== lastScrollStep) { lastScrollStep = step; if (step !== cur) pick(step); }
    }
    if (toys && yacht) { var tt = toys.getBoundingClientRect().top; yacht.style.setProperty("--cover", Math.min(1, Math.max(0, 1 - tt / vh)).toFixed(3)); }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  /* ---------- Catamaran sailing left to right along the Feast wave crest ---------- */
  (function () {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var boat = document.querySelector(".food__boat"), crest = document.querySelector(".food__wave-f"), wave = document.querySelector(".food__wave");
    if (!boat || !crest || !wave || !crest.getTotalLength) return;
    // Sample the crest once in viewBox units (x 0..1440, y 0..120), stopping where it turns down into the fill.
    var pts = [], len = crest.getTotalLength();
    for (var l = 0; l <= len; l += 4) { var p = crest.getPointAtLength(l); if (pts.length && p.x < pts[pts.length - 1].x) break; pts.push(p); }
    function crestY(x) { // x in viewBox units
      if (x <= pts[0].x) return pts[0].y;
      for (var i = 1; i < pts.length; i++) if (pts[i].x >= x) { var a = pts[i - 1], b = pts[i]; return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x || 1); }
      return pts[pts.length - 1].y;
    }
    var W = 0, H = 0, bw = 0, bh = 0, DUR = 14000, START = .1, f = START, last = null, lastY = 0, running = false;
    function measure() { W = wave.clientWidth; H = wave.clientHeight - 2; bw = boat.clientWidth; bh = boat.clientHeight; }
    function place(f, t) { // f: 0..1 progress across the page
      var cx = -bw + f * (W + bw * 2), vx = cx / (W || 1) * 1440;
      var y = crestY(vx) / 120 * H, y2 = crestY(vx + 12) / 120 * H;
      var ang = Math.max(-12, Math.min(12, Math.atan2(y2 - y, 12 / 1440 * W) * 180 / Math.PI));
      var bob = reduce ? 0 : Math.sin(t / 650) * 1.6, rock = reduce ? 0 : Math.sin(t / 900) * 2;
      boat.style.transform = "translate(" + (cx - bw / 2).toFixed(1) + "px," + (y - bh * .86 + bob).toFixed(1) + "px) rotate(" + (ang + rock).toFixed(2) + "deg)";
    }
    function frame(t) {
      if (!running) return;
      // Sails on its own in about 14 seconds, and scrolling down gives it an extra push so it is seen in passing.
      var dt = last === null ? 0 : Math.min(64, t - last), sy = window.scrollY, push = Math.max(0, sy - lastY) / (window.innerHeight * 1.6);
      last = t; lastY = sy; f += dt / DUR + Math.min(.05, push);
      if (f > 1) f -= 1;
      place(f, t);
      requestAnimationFrame(frame);
    }
    measure();
    window.addEventListener("resize", function () { measure(); if (reduce) place(.24, 0); });
    if (reduce) { place(.24, 0); boat.classList.add("is-on"); return; }
    place(START, 0); boat.classList.add("is-on");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { var on = es[0].isIntersecting; if (on && !running) { running = true; last = null; lastY = window.scrollY; if (f > .85) f = START; requestAnimationFrame(frame); } else if (!on) running = false; }, { rootMargin: "120px 0px" }).observe(wave);
    } else { running = true; requestAnimationFrame(frame); }
  })();
})();

// Playlist scroll hold: centre the pinned band below the header (or just below the header if it is taller than the screen).
(function () {
  var band = document.querySelector(".playlist-band"); if (!band) return;
  function place() {
    var hd = document.querySelector(".site-header"), hh = hd ? hd.offsetHeight : 0;
    var tab = document.querySelector(".qc-tab"); if (tab) hh += 48; /* the Check dates tab hangs under the header */
    var vh = window.innerHeight, h = band.offsetHeight, room = vh - hh;
    var top = h <= room - 32 ? hh + (room - h) / 2 : Math.min(hh + 12, vh - h - 16); /* taller than the screen: hold it with its bottom (the player) in view */
    band.style.setProperty("--hold-top", Math.round(top) + "px");
  }
  place(); window.addEventListener("resize", place); window.addEventListener("load", place);
})();

/* Arriving from the menu page's "Add to my enquiry" (?food=bbq): tick that food on the enquiry form */
(function () {
  var f = new URLSearchParams(location.search).get("food");
  if (!f || !/^[a-z]+$/.test(f)) return;
  var box = document.getElementById("fd-" + f);
  if (box && !box.checked) { box.checked = true; box.dispatchEvent(new Event("change", { bubbles: true })); }
  history.replaceState(null, "", location.pathname + location.hash);
})();

/* Details given for the buffet PDF on the menu page (localStorage "wm-contact", buffet-pick.js) fill the enquiry form's empty fields */
(function () {
  var form = document.getElementById("enquiry-form"), c;
  if (!form) return;
  try { c = JSON.parse(localStorage.getItem("wm-contact") || "null"); } catch (e) {}
  if (!c) return;
  [["name", "f-name"], ["email", "f-email"], ["phone", "f-phone"], ["date", "f-date"], ["guests", "f-guests"]].forEach(function (k) {
    var el = document.getElementById(k[1]);
    if (el && !el.value && c[k[0]] && !(k[0] === "date" && c.date < new Date().toISOString().slice(0, 10))) el.value = c[k[0]];
  });
})();

/* Buffet picks made on the menu page (localStorage "wm-buffet", written by buffet-pick.js) travel with the enquiry */
(function () {
  var form = document.getElementById("enquiry-form"), sel;
  if (!form) return;
  try { sel = JSON.parse(localStorage.getItem("wm-buffet") || "null"); } catch (e) {}
  if (!sel || !sel.cats || !sel.cats.length) return;
  var box = document.getElementById("fd-halal"), pills = form.querySelector(".pills");
  if (!box || !pills) return;
  var got = sel.cats.filter(function (c) { return c.dish; }).length;
  var text = "Menu " + sel.menu + " (" + sel.price + " nett, 10 guests)\n" + sel.cats.map(function (c) {
    return c.n + " " + c.cat + ": " + (c.dish || "not chosen yet");
  }).join("\n") + (sel.notes ? "\nDietary notes: " + sel.notes : "");
  var menuPage = "menu.html";
  var esc = function (t) { var d = document.createElement("div"); d.textContent = t; return d.innerHTML; };
  var wrap = document.createElement("div");
  wrap.className = "fbuf";
  wrap.innerHTML = '<input type="hidden" name="buffet">' +
    '<div class="fbuf__head"><b>Your buffet: Menu ' + esc(sel.menu) + '</b><span>' + esc(sel.price) + ' · ' + got + ' of ' + sel.cats.length + ' dishes chosen</span></div>' +
    '<ul>' + sel.cats.map(function (c) { return '<li><em>' + esc(c.cat) + '</em><span' + (c.dish ? '' : ' class="no"') + '>' + esc(c.dish || "Not chosen yet") + '</span></li>'; }).join("") + (sel.notes ? '<li><em>Dietary notes</em><span>' + esc(sel.notes) + '</span></li>' : '') + '</ul>' +
    '<div class="fbuf__act"><a href="' + menuPage + '#buffet">Change my picks</a><button type="button">Remove</button></div>';
  var hidden = wrap.querySelector("input");
  hidden.value = text;
  pills.parentNode.insertBefore(wrap, pills.nextSibling);
  function sync() { wrap.hidden = !box.checked; hidden.disabled = !box.checked; }
  function clear() { try { localStorage.removeItem("wm-buffet"); } catch (e) {} wrap.remove(); }
  if (!box.checked) { box.checked = true; box.dispatchEvent(new Event("change", { bubbles: true })); }
  box.addEventListener("change", sync); sync();
  wrap.querySelector("button").addEventListener("click", clear);
  /* the form resets only after a successful email send */
  form.addEventListener("reset", function () { setTimeout(clear, 0); });
})();

/* Feast at anchor panels: hover or focus opens one panel; on touch, the first tap on a closed panel opens it instead of following the link */
(function () {
  var wrap = document.querySelector('.ftiles'); if (!wrap) return;
  var tiles = [].slice.call(wrap.querySelectorAll('.ftile'));
  var wide = window.matchMedia('(min-width: 861px)');
  function open(t) { tiles.forEach(function (x) { x.classList.toggle('is-open', x === t); }); }
  tiles.forEach(function (t) {
    t.addEventListener('mouseenter', function () { if (wide.matches) open(t); });
    t.addEventListener('focus', function () { open(t); });
    t.addEventListener('click', function (e) { if (wide.matches && !t.classList.contains('is-open')) { e.preventDefault(); open(t); } });
  });
  /* Scroll-driven: while the panels are pinned, scrolling opens them in order */
  var run = wrap.parentElement, last = -1, still = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (run && run.classList.contains('ftiles-run')) {
    var tick = function () {
      if (!wide.matches || still.matches) return;
      var travel = run.offsetHeight - wrap.offsetHeight; if (travel < 50) return;
      var top = parseFloat(getComputedStyle(wrap).top) || 0;
      var p = Math.min(1, Math.max(0, (top - run.getBoundingClientRect().top) / travel));
      var i = Math.min(tiles.length - 1, Math.floor(p * tiles.length));
      if (i !== last) { last = i; open(tiles[i]); }
    };
    window.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', tick);
    tick();

    /* Phones and small tablets: pin the row and slide the panels sideways as you scroll down, like the islands */
    /* Sizes are measured only on load and resize; each scroll frame just reads the row's position and moves the
       panels with a GPU transform, so scrolling stays smooth (writing height or scrollLeft per frame made it judder) */
    var travel = 0, stickTop = 0, swOn = false, swQueued = false;
    var measure = function () {
      swOn = !wide.matches && !still.matches;
      document.documentElement.classList.toggle('ft-pin', swOn);
      tiles.forEach(function (t) { t.style.transform = ''; });
      if (!swOn) { run.style.height = ''; return; }
      travel = Math.max(0, wrap.scrollWidth - wrap.clientWidth);
      run.style.height = (wrap.offsetHeight + travel) + 'px';
      stickTop = parseFloat(getComputedStyle(wrap).top) || 0;
      slide();
    };
    var slide = function () {
      swQueued = false;
      if (!swOn || !travel) return;
      var p = Math.min(1, Math.max(0, (stickTop - run.getBoundingClientRect().top) / travel));
      var x = 'translate3d(' + (-p * travel).toFixed(1) + 'px,0,0)';
      for (var k = 0; k < tiles.length; k++) tiles[k].style.transform = x;
    };
    var swW = 0;
    window.addEventListener('scroll', function () { if (swOn && !swQueued) { swQueued = true; requestAnimationFrame(slide); } }, { passive: true });
    window.addEventListener('resize', function () { if (window.innerWidth !== swW) { swW = window.innerWidth; measure(); } });
    window.addEventListener('load', measure);
    measure();
  }
})();

/* Big headings: shrink to fit when a word is wider than its box (narrow phones, enlarged text size) */
(function () {
  var hs = [].slice.call(document.querySelectorAll("main h1, main h2, main h3, .ig-handle"));
  if (!hs.length) return;
  var lastW = 0;
  function fitOne(h) {
    h.style.fontSize = "";
    // Grid/flex parents can stretch to fit a long word, so take the tightest ancestor's content box
    var r0 = h.getBoundingClientRect(), L = -Infinity, R = Infinity;
    for (var a = h.parentElement; a && a !== document.body; a = a.parentElement) {
      var cs = getComputedStyle(a), r = a.getBoundingClientRect();
      if (r.width) {
        L = Math.max(L, r.left + a.clientLeft + parseFloat(cs.paddingLeft));
        R = Math.min(R, r.left + a.clientLeft + a.clientWidth - parseFloat(cs.paddingRight));
      }
      if (cs.overflowX !== "visible") break;
    }
    var room = Math.min(h.clientWidth, R - L), need = Math.max(h.scrollWidth, r0.width);
    if (!room || need <= room + 1) return;
    /* Enlarged phone text can scale the size we set too, so measure again and shrink until it fits */
    var fs = parseFloat(getComputedStyle(h).fontSize), set = fs;
    for (var k = 0; k < 4 && need > room + 1; k++) {
      set = set * room / need * 0.97;
      h.style.fontSize = set.toFixed(2) + "px";
      need = Math.max(h.scrollWidth, h.getBoundingClientRect().width);
    }
  }
  function fit(force) {
    var w = document.documentElement.clientWidth;
    if (!force && w === lastW) return;
    lastW = w;
    // Phones and small tablets only: on desktop the big headings are meant to run wide
    if (w > 860) { hs.forEach(function (h) { h.style.fontSize = ""; }); return; }
    hs.forEach(fitOne);
  }
  fit(true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(true); });
  window.addEventListener("load", function () { fit(true); });
  window.addEventListener("resize", function () { fit(false); });
})();

/* Photo viewer: Getting here photos, the charter page galleries and the menu page's grill carousel */
(function () {
  var imgs = [].slice.call(document.querySelectorAll(".gh-photos img, .pkg__ph img, .pkg__gallery img, .bd img, .gcar__slide img"));
  if (!imgs.length) return;
  var lb = document.createElement("div");
  lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Photo"); lb.hidden = true;
  lb.innerHTML = '<button class="lb__close" type="button" aria-label="Close">&times;</button>' +
    '<button class="lb__nav lb__prev" type="button" aria-label="Previous photo">&#8249;</button>' +
    '<figure class="lb__fig"><img class="lb__img" alt=""><figcaption class="lb__cap"></figcaption></figure>' +
    '<button class="lb__nav lb__next" type="button" aria-label="Next photo">&#8250;</button>';
  document.body.appendChild(lb);
  var big = lb.querySelector(".lb__img"), cap = lb.querySelector(".lb__cap"), at = 0, opener = null;
  function show(i) {
    at = (i + imgs.length) % imgs.length;
    var im = imgs[at], f = im.closest("figure"), fc = f && f.querySelector("figcaption");
    big.src = im.currentSrc || im.src; big.alt = im.alt;
    cap.textContent = fc ? fc.textContent : "";
  }
  function open(i) { opener = document.activeElement; show(i); lb.hidden = false; document.documentElement.classList.add("lb-open"); requestAnimationFrame(function () { lb.classList.add("is-on"); }); lb.querySelector(".lb__close").focus(); }
  function close() { lb.classList.remove("is-on"); document.documentElement.classList.remove("lb-open"); setTimeout(function () { lb.hidden = true; }, 200); if (opener && opener.focus) opener.focus(); }
  imgs.forEach(function (im, i) {
    var fig = im.closest("figure") || im;
    fig.classList.add("is-zoomable"); fig.tabIndex = 0; fig.setAttribute("role", "button"); fig.setAttribute("aria-label", "Enlarge photo: " + (im.alt || ""));
    fig.addEventListener("click", function () { open(i); });
    fig.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } });
  });
  lb.querySelector(".lb__close").addEventListener("click", close);
  lb.querySelector(".lb__prev").addEventListener("click", function (e) { e.stopPropagation(); show(at - 1); });
  lb.querySelector(".lb__next").addEventListener("click", function (e) { e.stopPropagation(); show(at + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb__fig")) close(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(at - 1);
    else if (e.key === "ArrowRight") show(at + 1);
  });
  var x0 = null;
  lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
  });
})();

/* Enquiry form: check the chosen date against the bookings Google Calendar (public free/busy only, see tools/google-calendar-setup.md).
   Half-day = 4 h starting 9, 10 or 11 am or 3 or 4 pm; Full day = 8 h starting 9, 10 or 11 am (shown as start-time buttons).
   Any other charter type: just says whether the date has free time (any half-day slot free), no buttons. */
(function () {
  var GCAL_KEY = "AIzaSyBFr9I7Sb2sWLpUfaDmbtRoZH-VS3OMwSA"; // Google API key, locked to wagamari.com, www.wagamari.com and herriotcube.github.io + Calendar API
  var GCAL_ID = "c_blcr7jkkvlam2olfhe9p3jm88g@group.calendar.google.com"; // bookings calendar
  var PLANS = {
    half: { starts: [9, 10, 11, 15, 16], hours: 4 },
    full: { starts: [9, 10, 11], hours: 8 },
    other: { starts: [9, 10, 11, 15, 16], hours: 4, noButtons: true }
  };
  var input = document.getElementById("f-date");
  var charter = document.getElementById("f-charter");
  if (!GCAL_KEY || !GCAL_ID || !input || !window.fetch) return;
  var note = document.createElement("div");
  note.className = "avail-note full";
  note.setAttribute("aria-live", "polite");
  var dateField = input.closest(".field"), guests = document.getElementById("f-guests");
  var after = guests && dateField.nextElementSibling === guests.closest(".field") ? guests.closest(".field") : dateField;
  after.insertAdjacentElement("afterend", note); // below the date + guests row
  var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  input.min = today.toISOString().slice(0, 10);
  var seq = 0;
  function plan() {
    var v = charter ? charter.value.toLowerCase() : "";
    if (/full/.test(v)) return PLANS.full;
    var pl = /half/.test(v) ? PLANS.half : PLANS.other, len = window.WMPrice && WMPrice.hours ? WMPrice.hours() : 4, fin = window.WMPrice && WMPrice.finish ? WMPrice.finish() : 0; // picked in the estimate box
    if (fin) return { starts: [fin - len], hours: len, noButtons: true }; // finishing at 11 pm or midnight
    if (len === 4) return pl;
    return { starts: pl.starts.filter(function (h) { return h + len <= 23; }), hours: len, noButtons: pl.noButtons }; // back by 11 pm
  }
  function label(h) { return (h > 12 ? h - 12 : h) + (h >= 12 ? " pm" : " am"); }
  function sgt(d, h) { return new Date(Date.parse(d + "T00:00:00+08:00") + h * 36e5); }
  function nice(d) { return new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }); }
  function show(cls, text, free, hours) {
    note.className = "avail-note full" + (cls ? " is-" + cls : "");
    note.innerHTML = "";
    if (!text) return;
    var p = document.createElement("p"); p.style.whiteSpace = "pre-line"; p.textContent = text; note.appendChild(p);
    if (!free || !free.length) return;
    var row = document.createElement("div"); row.className = "pills avail-slots";
    free.forEach(function (h) {
      var id = "f-start-" + h;
      row.insertAdjacentHTML("beforeend", '<input type="checkbox" name="start" id="' + id + '" value="' + label(h) + ' to ' + label(h + hours) + '"><label for="' + id + '">' + label(h) + ' \u2013 ' + label(h + hours) + '</label>');
    });
    note.appendChild(row);
    row.addEventListener("change", function (e) { // one start time at most; tap again to clear it
      if (e.target.checked) row.querySelectorAll("input").forEach(function (x) { if (x !== e.target) x.checked = false; });
    });
  }
  function check() {
    var d = input.value, my = ++seq, pl = plan();
    if (!d) { show("", ""); return; }
    var soon = new Date(Date.now() + 36e5); // 1 hour's notice: hide times starting within the hour
    var cands = pl.starts.filter(function (h) { return sgt(d, h) > soon; });
    if (!cands.length) { show("", ""); return; }
    var last = Math.max.apply(null, cands) + pl.hours;
    show("wait", "Checking the calendar\u2026");
    fetch("https://www.googleapis.com/calendar/v3/freeBusy?key=" + encodeURIComponent(GCAL_KEY), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timeMin: sgt(d, cands[0]).toISOString(), timeMax: sgt(d, last).toISOString(), timeZone: "Asia/Singapore", items: [{ id: GCAL_ID }] })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (my !== seq) return;
      var cal = res.calendars && res.calendars[GCAL_ID];
      if (!cal || cal.errors) { show("", ""); return; }
      var busy = cal.busy.map(function (b) { return [new Date(b.start), new Date(b.end)]; });
      var free = cands.filter(function (h) {
        var a = sgt(d, h), z = sgt(d, h + pl.hours);
        return !busy.some(function (b) { return b[0] < z && b[1] > a; });
      });
      if (free.length) show("ok", "Good news! We have availability on " + nice(d), pl.noButtons ? null : free, pl.hours);
      else show("no", "Looks like we're busy but don't give up on your preferred date just yet!\nSend us your enquiry and we'll do our best to find an available time that works for you!");
    }).catch(function () { if (my === seq) show("", ""); });
  }
  input.addEventListener("change", check);
  if (charter) charter.addEventListener("change", check);
})();

/* Phones: fade the floating WhatsApp button while the hero's bottom controls
   ("Check your dates" and the slide dots) are under them, so nothing sits on top */
(function floatsAside() {
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', floatsAside); return; }
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var mq = window.matchMedia('(max-width: 860px)'), root = document.documentElement, raf = 0;
  function check() {
    raf = 0;
    var b = hero.getBoundingClientRect().bottom, vh = window.innerHeight;
    var off = mq.matches && b - 150 < vh && b > vh - 90;
    root.classList.toggle('floats-off', off);
  }
  function queue() { if (!raf) raf = requestAnimationFrame(check); }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  check();
})();

/* Package pages link to index.html?charter=<option text>#enquire:
   preselect that charter in the enquiry form */
(function () {
  var want = new URLSearchParams(location.search).get("charter");
  var sel = document.getElementById("f-charter");
  if (!want || !sel) return;
  if (want === "Celebration or corporate") want = "Celebration"; // one option until 2026-12-31, still in saved quote PDFs
  for (var i = 0; i < sel.options.length; i++) {
    if (sel.options[i].text === want) {
      sel.selectedIndex = i;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      break;
    }
  }
})();

/* Arriving with a #section in the link (e.g. the charter pages' "Check dates and enquire" -> #enquire):
   the browser jumps there at once, but the Google reviews and Instagram widgets above load later and
   push the section down, leaving the visitor on the Instagram feed. Keep the target in view while the
   page settles, until the visitor scrolls or taps themselves. */
(function () {
  var id = decodeURIComponent(location.hash.slice(1));
  if (!id || !window.ResizeObserver) return;
  var el = document.getElementById(id), gap = null;
  if (!el) return;
  // With a date picked on another page (?qd=, quick-check.js) or a price worked out there (?pg=, price-calc.js) hold the form itself, not the section heading above it
  if (id === "enquire" && /[?&](qd|pg)=/.test(location.search)) {
    var f = document.getElementById("enquiry-form"), hdr = document.querySelector(".site-header");
    if (f) { el = f; gap = (hdr ? hdr.offsetHeight : 76) + 16; }
  }
  var done = false, ro, timer;
  function stop() {
    if (done) return; done = true;
    if (ro) ro.disconnect(); clearTimeout(timer);
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (t) { window.removeEventListener(t, stop, true); });
  }
  function pin() {
    if (done) return;
    var y = window.wmIsleY ? window.wmIsleY(el) : null;
    if (y === null) y = el.getBoundingClientRect().top + window.pageYOffset - (gap !== null ? gap : parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
    if (Math.abs(window.pageYOffset - y) > 2) window.scrollTo({ top: y, behavior: "instant" });
  }
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (t) { window.addEventListener(t, stop, { capture: true, passive: true }); });
  // Island cards: the browser jumps again once loaded and lands beside the card, so correct that too (and the form, arriving from a price calculator).
  if (/^isle-/.test(id) || /[?&]pg=/.test(location.search)) window.addEventListener("scroll", pin, { passive: true });
  ro = new ResizeObserver(pin);
  ro.observe(document.body);
  window.addEventListener("load", function () { pin(); clearTimeout(timer); timer = setTimeout(stop, 4000); });
  timer = setTimeout(stop, 12000);
})();

/* Celebrations page "Made for the big days": gentle parallax (main photo drifts inside its frame,
   second photo and text move at different speeds). Off for reduced motion. */
(function () {
  var bd = document.querySelector(".bd");
  if (!bd || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  var rows = [].slice.call(bd.querySelectorAll(".bd__row")), ticking = false;
  bd.classList.add("bd--px");
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    rows.forEach(function (r) {
      var b = r.getBoundingClientRect();
      if (b.bottom < -200 || b.top > vh + 200) return;
      var p = ((vh / 2) - (b.top + b.height / 2)) / ((vh + b.height) / 2);
      r.style.setProperty("--p", Math.max(-1, Math.min(1, p)).toFixed(3));
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", req);
  update();
})();
