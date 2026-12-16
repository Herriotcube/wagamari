/* Buffet menus: guests pick one dish per category, download their menu as a PDF,
   and carry the picks to the enquiry form (stored in localStorage "wm-buffet", read by site.js). */
(function () {
  var panels = [].slice.call(document.querySelectorAll(".mbuf .bpanel"));
  var bar = document.querySelector(".bpick");
  if (!panels.length || !bar) return;
  var KEY = "wm-buffet";
  /* Leaf-icon dishes are vegetarian already, so they only offer "vegan" in the "Check your menu" step,
     except these, which usually contain meat, seafood or oyster sauce and offer "vegetarian" too (Herriot) */
  var NOT_VEG = ["yang chow fried rice", "caesar salad", "kimchi fried rice", "nasi briyani", "kai lan", "nai bai"];
  function vegOpts(dish) { dish = dish.toLowerCase(); return NOT_VEG.some(function (k) { return dish.indexOf(k) > -1; }) ? ["vegetarian", "vegan"] : ["vegan"]; }
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY + "-all") || "{}") || {}; } catch (e) {}

  function menuOf(p) {
    var id = p.id.replace("bp-", "");
    var price = (p.querySelector(".bpanel__price").firstChild.textContent || "").trim();
    var cats = [].slice.call(p.querySelectorAll(".bcat")).map(function (c) {
      var h = c.querySelector("h4"), em = h.querySelector("em");
      var name = h.textContent.replace(em ? em.textContent : "", "").trim();
      var r = c.querySelector("input.pick:checked");
      var v = r && r.closest("li").getAttribute("data-veg");
      return { n: em ? em.textContent : "", cat: name, dish: r ? r.value + (v ? " (" + v + ")" : "") : "" };
    });
    return { menu: id, price: price, cats: cats, notes: ((saved[id] || {}).notes || "").trim() };
  }

  panels.forEach(function (p) {
    var id = p.id.replace("bp-", ""), mine = saved[id] || {};
    [].forEach.call(p.querySelectorAll(".bcat"), function (c, ci) {
      var ul = c.querySelector("ul"), h = c.querySelector("h4");
      h.id = h.id || "bh-" + id + "-" + ci;
      ul.setAttribute("role", "radiogroup"); ul.setAttribute("aria-labelledby", h.id);
      [].forEach.call(ul.children, function (li, di) {
        var dish = li.querySelector("span").textContent.trim();
        var r = document.createElement("input");
        r.type = "radio"; r.className = "pick"; r.name = "pk-" + id + "-" + ci; r.value = dish;
        r.id = r.name + "-" + di; r.setAttribute("aria-label", dish);
        if (mine[ci] === dish) { r.checked = true; li.classList.add("is-picked"); }
        li.insertBefore(r, li.firstChild);
        li.classList.add("is-pickable");
        /* leaf-icon dishes: "Make it vegetarian / vegan" is asked in the "Check your menu" step (data-veg) */
        if (li.querySelector(".tg--v")) {
          li._setVeg = function (v) { if (v) li.setAttribute("data-veg", v); else li.removeAttribute("data-veg"); };
          if (r.checked && mine["v" + ci]) li._setVeg(mine["v" + ci]);
        }
        /* tap anywhere on the row; tapping the picked dish again clears it */
        li.addEventListener("click", function (e) {
          if (!picking || e.target === r) return;
          if (r.checked) { r.checked = false; } else { r.checked = true; }
          r.dispatchEvent(new Event("change", { bubbles: true }));
        });
        r.addEventListener("click", function () { if (r.dataset.was === "1") { r.checked = false; r.dispatchEvent(new Event("change", { bubbles: true })); } });
        r.addEventListener("pointerdown", function () { r.dataset.was = r.checked ? "1" : "0"; });
        r.addEventListener("keydown", function () { r.dataset.was = "0"; });
      });
      ul.addEventListener("change", function () {
        [].forEach.call(ul.children, function (li) {
          var on = li.querySelector("input.pick").checked;
          li.classList.toggle("is-picked", on);
          if (!on && li._setVeg) li._setVeg("");
        });
        var r = ul.querySelector("input.pick:checked");
        saved[id] = saved[id] || {};
        if (!r || !r.closest("li").getAttribute("data-veg")) delete saved[id]["v" + ci];
        if (r) saved[id][ci] = r.value; else delete saved[id][ci];
        try { localStorage.setItem(KEY + "-all", JSON.stringify(saved)); } catch (e) {}
        update();
      });
    });
  });

  /* nothing is pickable until the guest presses "Start my selection"; the bar's × clears every pick and closes it */
  var sec = document.querySelector(".mbuf"), picking = false;
  var xBtn = document.createElement("button");
  xBtn.type = "button"; xBtn.className = "bpick__x"; xBtn.setAttribute("aria-label", "Clear all picks and close"); xBtn.innerHTML = "&times;";
  bar.querySelector(".bpick__info").insertBefore(xBtn, bar.querySelector(".bpick__bar"));
  var starts = panels.map(function (p) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "bstart";
    b.innerHTML = '<span class="bstart__i" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 15h18M5 15a7 7 0 0 1 14 0M12 8V6.5M10.5 6.5h3M2.5 18h19"/></svg></span><span>Create your own buffet now!</span><svg class="bstart__arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    (p.querySelector(".bkey") || p.querySelector(".bpanel__head")).appendChild(b);
    b.addEventListener("click", function () {
      setPicking(true);
      var first = p.querySelector(".bcat");
      if (first) first.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      var r = p.querySelector("input.pick"); if (r) setTimeout(function () { r.focus({ preventScroll: true }); }, 400);
    });
    return b;
  });
  /* while picking, the bar moves up under the buffet tabs and sticks under the section tabs bar at the top */
  var home = document.createComment("bpick"), tabsEl = sec.querySelector(".btabs"), mnavEl = document.querySelector(".mnav");
  bar.parentNode.insertBefore(home, bar);
  function navH() {
    if (!mnavEl) return;
    var ds = document.documentElement.style, top = parseFloat(getComputedStyle(mnavEl).top);
    ds.setProperty("--mnav-h", mnavEl.offsetHeight + "px");
    /* the picks bar sticks right under the section tabs, wherever those stick (lower on phones) */
    if (!isNaN(top)) ds.setProperty("--bpick-top", (top + mnavEl.offsetHeight - 1) + "px");
  }
  navH(); addEventListener("resize", navH);
  if (window.MutationObserver) new MutationObserver(function () { navH(); setTimeout(navH, 450); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  function setPicking(on) {
    picking = on;
    if (on && tabsEl) tabsEl.parentNode.insertBefore(bar, tabsEl.nextSibling);
    else home.parentNode.insertBefore(bar, home.nextSibling);
    sec.classList.toggle("is-picking", on);
    bar.classList.toggle("is-on", on);
    panels.forEach(function (p) { [].forEach.call(p.querySelectorAll("input.pick"), function (r) { r.disabled = !on; }); });
    update();
  }
  xBtn.addEventListener("click", function () {
    [].forEach.call(sec.querySelectorAll("input.pick"), function (r) { r.checked = false; });
    [].forEach.call(sec.querySelectorAll("li.is-picked"), function (li) { li.classList.remove("is-picked"); if (li._setVeg) li._setVeg(""); });
    saved = {};
    try { localStorage.removeItem(KEY + "-all"); } catch (e) {}
    setPicking(false);
  });

  var countEl = bar.querySelector(".bpick__count"), menuEl = bar.querySelector(".bpick__menu");
  var fill = bar.querySelector(".bpick__fill"), addBtn = bar.querySelector(".bpick__add"), pdfBtn = bar.querySelector(".bpick__pdf");
  var addLabel = addBtn.querySelector("span");
  function active() { return panels.filter(function (p) { return !p.hidden; })[0] || panels[0]; }
  function update() {
    var m = menuOf(active()), got = m.cats.filter(function (c) { return c.dish; }).length, all = m.cats.length;
    menuEl.textContent = "Menu " + m.menu;
    countEl.textContent = got === all ? "All " + all + " dishes chosen" : got + " of " + all + " dishes chosen";
    fill.style.width = (100 * got / all) + "%";
    bar.classList.toggle("is-done", got === all);
    if (picking) addLabel.innerHTML = 'Add <span class="bpk-lg">Menu ' + m.menu + ' </span>to<span class="bpk-lg"> my</span> enquiry'; else addLabel.textContent = "Add a buffet to my enquiry";
    pdfBtn.disabled = got === 0;
  }
  document.querySelector(".btabs").addEventListener("click", function () { setTimeout(update, 0); });
  document.querySelector(".btabs").addEventListener("keydown", function () { setTimeout(update, 0); });
  addBtn.addEventListener("click", function (e) {
    if (!picking) return;
    e.preventDefault();
    openRev("enq");
  });
  /* ---- "Download my menu" asks for the guest's details first (popup .bdl), puts them on the PDF and
     emails the picks + details to the Web3Forms inbox (same key as the enquiry form in site.js) ---- */
  var W3F_KEY = "bd2d9ee9-fc77-4b9f-a568-3cc030022b07", CKEY = "wm-contact";
  var dl = document.createElement("div");
  dl.className = "bdl"; dl.hidden = true;
  dl.innerHTML =
    '<div class="bdl__scrim"></div>' +
    '<div class="bdl__card" role="dialog" aria-modal="true" aria-labelledby="bdl-t" tabindex="-1">' +
      '<button type="button" class="bdl__x" aria-label="Close">&times;</button>' +
      '<div class="bdl__rev">' +
        '<p class="bdl__eye bdl__eye--rev"></p>' +
        '<h2 id="bdl-rt">Check your <em>menu</em></h2>' +
        '<p class="bdl__lead bdl__rlead"></p>' +
        '<ol class="brev"></ol>' +
        '<div class="field brev__notes"><label for="bdl-notes">Allergies or other dietary needs <span class="bdl__opt">(optional)</span></label><textarea id="bdl-notes" maxlength="300" rows="2" placeholder="For example: one guest has a nut allergy"></textarea></div>' +
        '<div class="bdl__acts bdl__acts--rev"><button type="button" class="btn btn--pink bdl__next"></button><button type="button" class="bdl__back bdl__chg">Change my picks</button></div>' +
      '</div>' +
      '<div class="bdl__ask" hidden>' +
        '<p class="bdl__eye"></p>' +
        '<h2 id="bdl-t">Your menu is ready to <em>download</em></h2>' +
        '<p class="bdl__lead">Add your details and we will put them on your menu, so Captain Martijn can match it to your charter.</p>' +
        '<form class="bdl__form" novalidate>' +
          '<div class="field full"><label for="bdl-name">Name<span class="req" aria-hidden="true">*</span></label><input id="bdl-name" name="name" required autocomplete="name" maxlength="80"></div>' +
          '<div class="field full"><label for="bdl-email">Email<span class="req" aria-hidden="true">*</span></label><input id="bdl-email" name="email" type="email" required autocomplete="email" maxlength="120"></div>' +
          '<div class="field full"><label for="bdl-phone">Phone / WhatsApp<span class="req" aria-hidden="true">*</span></label><input id="bdl-phone" name="phone" type="tel" required autocomplete="tel" maxlength="30" placeholder="+65"></div>' +
          '<div class="field"><label for="bdl-date">Charter date <span class="bdl__opt">(if confirmed)</span></label><input id="bdl-date" name="date" type="date"></div>' +
          '<div class="field"><label for="bdl-guests">Guests<span class="req" aria-hidden="true">*</span></label><input id="bdl-guests" name="guests" type="number" min="1" max="28" inputmode="numeric" required placeholder="Up to 28"></div>' +
          '<label class="bdl__hp" aria-hidden="true">Leave this empty <input type="checkbox" name="botcheck" tabindex="-1"></label>' +
          '<p class="bdl__err full" aria-live="polite"></p>' +
          '<button type="submit" class="btn btn--pink full bdl__go">Download my menu <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12M6 11l6 6 6-6M5 20h14"/></svg></button>' +
          '<p class="bdl__small full">Captain Martijn gets a copy of your picks to help plan your day. We never share your details. <a href="privacy.html">Privacy policy</a></p>' +
        '</form>' +
      '</div>' +
      '<div class="bdl__done" hidden>' +
        '<span class="bdl__tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>' +
        '<h2 tabindex="-1">Your menu is <em>downloading</em></h2>' +
        '<p class="bdl__lead bdl__msg"></p>' +
        '<div class="bdl__acts"><a class="btn btn--pink bdl__book" href="index.html?food=halal#enquire">Send a full enquiry</a><button type="button" class="bdl__back">Back to the menus</button></div>' +
        '<p class="bdl__small">Download did not start? <button type="button" class="bdl__again">Download it again</button></p>' +
      '</div>' +
    '</div>';
  document.body.appendChild(dl);
  var card = dl.querySelector(".bdl__card"), dForm = dl.querySelector("form"), ask = dl.querySelector(".bdl__ask"), done = dl.querySelector(".bdl__done");
  var dErr = dl.querySelector(".bdl__err"), dMsg = dl.querySelector(".bdl__msg"), dEye = dl.querySelector(".bdl__eye");
  var dDate = dl.querySelector("#bdl-date"), lastPdf = null, lastFocus = null;
  var rev = dl.querySelector(".bdl__rev"), revList = dl.querySelector(".brev"), revNext = dl.querySelector(".bdl__next"), notesIn = dl.querySelector("#bdl-notes"), revMode = "pdf";
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
  /* Step 1 (both buttons): every chosen dish, a "Make it" choice on leaf-icon dishes, and a dietary note */
  function renderRev() {
    var p = active(), id = p.id.replace("bp-", ""), leaf = 0;
    revList.innerHTML = "";
    [].forEach.call(p.querySelectorAll(".bcat"), function (c, ci) {
      var h = c.querySelector("h4"), em = h.querySelector("em"), r = c.querySelector("input.pick:checked");
      if (!r) return;
      var li = r.closest("li"), row = document.createElement("li");
      row.innerHTML = '<em>' + esc(em ? em.textContent : "") + '</em><div><small>' + esc(h.textContent.replace(em ? em.textContent : "", "").trim()) + '</small><b>' + esc(r.value) + '</b></div>';
      if (li._setVeg) {
        leaf++;
        var g = document.createElement("div");
        g.className = "brev__veg"; g.setAttribute("role", "group"); g.setAttribute("aria-label", "Make " + r.value + " vegetarian or vegan");
        g.innerHTML = '<span><i class="tg tg--v" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15M5 19l7-7"/></svg></i>Make it</span>' + vegOpts(r.value).map(function (v) {
          return '<button type="button" data-v="' + v + '" aria-pressed="' + (li.getAttribute("data-veg") === v) + '">' + cap(v) + '</button>';
        }).join("");
        g.addEventListener("click", function (e) {
          var b = e.target.closest("button"); if (!b) return;
          var v = li.getAttribute("data-veg") === b.getAttribute("data-v") ? "" : b.getAttribute("data-v");
          li._setVeg(v);
          saved[id] = saved[id] || {};
          if (v) saved[id]["v" + ci] = v; else delete saved[id]["v" + ci];
          try { localStorage.setItem(KEY + "-all", JSON.stringify(saved)); } catch (e2) {}
          [].forEach.call(g.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-v") === v)); });
        });
        row.querySelector("div").appendChild(g);
      }
      revList.appendChild(row);
    });
    dl.querySelector(".bdl__rlead").textContent = leaf
      ? "Need any dishes meat-free or plant-based? Choose below and our caterer will adapt them. All our buffets are halal."
      : "All our buffets are halal. Let us know about any allergies or other dietary needs below.";
    notesIn.value = (saved[id] || {}).notes || "";
    dl.querySelector(".bdl__eye--rev").textContent = "Menu " + id + " · " + (revMode === "pdf" ? "step 1 of 2" : "nearly there");
    revNext.innerHTML = revMode === "pdf" ? 'Continue <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' : 'Add Menu ' + id + ' to my enquiry';
  }
  function saveNotes() {
    var id = active().id.replace("bp-", "");
    saved[id] = saved[id] || {};
    if (notesIn.value.trim()) saved[id].notes = notesIn.value.trim(); else delete saved[id].notes;
    try { localStorage.setItem(KEY + "-all", JSON.stringify(saved)); } catch (e) {}
  }
  notesIn.addEventListener("input", saveNotes);
  function showDl() {
    lastFocus = document.activeElement;
    dl.hidden = false; document.documentElement.classList.add("bdl-open");
    card.setAttribute("aria-labelledby", rev.hidden ? "bdl-t" : "bdl-rt");
    requestAnimationFrame(function () { dl.classList.add("is-in"); });
  }
  function openRev(mode) {
    revMode = mode; renderRev();
    rev.hidden = false; ask.hidden = true; done.hidden = true;
    showDl();
    setTimeout(function () { var b = revList.querySelector("button") || revNext; b.focus({ preventScroll: true }); }, 60);
  }
  revNext.addEventListener("click", function () {
    saveNotes();
    if (revMode === "enq") {
      try { localStorage.setItem(KEY, JSON.stringify(menuOf(active()))); } catch (e) {}
      location.href = addBtn.getAttribute("href");
      return;
    }
    openDl(true);
  });
  dl.querySelector(".bdl__chg").addEventListener("click", function () { closeDl(); });

  /* the charter date uses the site's own calendar when it is on the page (date-picker.js) */
  var dateBtn = null;
  if (window.WMCal) {
    dateBtn = document.createElement("button");
    dateBtn.type = "button"; dateBtn.className = "dd__btn wmcal-field"; dateBtn.id = "bdl-date-btn"; dateBtn.setAttribute("aria-haspopup", "dialog");
    dateBtn.innerHTML = '<span class="dd__val"></span><svg class="wmcal-field__i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
    dDate.insertAdjacentElement("afterend", dateBtn); dDate.type = "hidden";
    dl.querySelector('label[for="bdl-date"]').setAttribute("for", "bdl-date-btn");
    dateBtn.addEventListener("click", function () {
      WMCal.open(dateBtn, { value: dDate.value, plan: { starts: [9, 10, 11, 15, 16], hours: 4 }, onPick: function (d) { dDate.value = d; syncDate(); } });
    });
  }
  function niceDate(s, long) { return s ? new Date(s + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: long ? "long" : "short", year: "numeric", timeZone: "UTC" }) : ""; }
  function syncDate() { if (dateBtn) { dateBtn.querySelector(".dd__val").textContent = dDate.value ? niceDate(dDate.value) : "Pick a date"; dateBtn.classList.toggle("is-empty", !dDate.value); } }

  function field(n) { return dForm.elements[n]; }
  function openDl(fromRev) {
    var m = menuOf(active()), got = m.cats.filter(function (c) { return c.dish; }).length;
    dEye.textContent = "Menu " + m.menu + " · step 2 of 2";
    var c = {}; try { c = JSON.parse(localStorage.getItem(CKEY) || "{}") || {}; } catch (e) {}
    ["name", "email", "phone", "date", "guests"].forEach(function (k) { if (!field(k).value && c[k]) field(k).value = c[k]; });
    syncDate();
    rev.hidden = true; ask.hidden = false; done.hidden = true; dErr.textContent = "";
    if (fromRev) { card.setAttribute("aria-labelledby", "bdl-t"); card.scrollTop = 0; } else showDl();
    var first = ["name", "email", "phone"].map(field).filter(function (i) { return !i.value; })[0];
    setTimeout(function () { (first || dl.querySelector(".bdl__go")).focus({ preventScroll: true }); }, 60);
  }
  function closeDl() {
    if (window.WMCal && WMCal.isOpen()) WMCal.close();
    dl.classList.remove("is-in"); document.documentElement.classList.remove("bdl-open");
    setTimeout(function () { dl.hidden = true; }, 200);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  dl.querySelector(".bdl__x").addEventListener("click", closeDl);
  dl.querySelector(".bdl__scrim").addEventListener("click", closeDl);
  dl.querySelector(".bdl__back").addEventListener("click", closeDl);
  dl.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !(window.WMCal && WMCal.isOpen())) { e.preventDefault(); closeDl(); }
    if (e.key === "Tab") { /* keep Tab inside the popup */
      var f = [].filter.call(card.querySelectorAll("a[href], button, textarea, input:not([type=hidden]):not([tabindex='-1'])"), function (x) { return x.offsetParent !== null && !x.disabled; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  var guestsIn = field("guests");
  guestsIn.addEventListener("input", function () { var n = parseInt(guestsIn.value, 10); if (n > 28) guestsIn.value = 28; else if (n < 1) guestsIn.value = 1; });
  if (window.WMCheck) WMCheck(dForm);

  function save(blob, name) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  dForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var ph = field("phone");
    if (window.WMCheck) WMCheck.run(dForm);
    if (!dForm.reportValidity()) return;
    var c = { name: field("name").value.trim(), email: field("email").value.trim(), phone: ph.value.trim(), date: dDate.value, guests: guestsIn.value };
    try { localStorage.setItem(CKEY, JSON.stringify(c)); } catch (e2) {}
    var m = menuOf(active());
    lastPdf = { blob: pdf(m, c), name: "waga-mari-buffet-menu-" + m.menu.toLowerCase() + ".pdf" };
    save(lastPdf.blob, lastPdf.name);
    /* the buffet goes with the "Send a full enquiry" button too */
    try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e3) {}
    var first = c.name.split(/\s+/)[0];
    ask.hidden = true; done.hidden = false;
    dMsg.textContent = "Thanks, " + first + ". Your Menu " + m.menu + " picks are saved as a PDF with your details on it.";
    done.querySelector("h2").focus({ preventScroll: true });
    var bot = dForm.elements.botcheck.checked;
    var picks = "Menu " + m.menu + " (" + m.price + " nett, 10 guests)\n" + m.cats.map(function (x) { return x.n + " " + x.cat + ": " + (x.dish || "not chosen yet"); }).join("\n") + (m.notes ? "\nDietary notes: " + m.notes : "");
    if (!bot && window.WMLog) WMLog("Buffet menu PDF", {
      "Name": c.name, "Email": c.email, "Phone / WhatsApp": c.phone, "Charter date": c.date, "Guests": c.guests, "Buffet menu": picks
    });
    fetch("https://api.web3forms.com/submit", {
      method: "POST", headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        access_key: W3F_KEY,
        subject: "Buffet menu download: Menu " + m.menu + " (" + c.name + ")",
        from_name: "Waga Mari website",
        replyto: c.email,
        botcheck: bot ? "on" : "",
        "Name": c.name, "Email": c.email, "Phone / WhatsApp": c.phone,
        "Charter date": c.date ? niceDate(c.date, true) : "Not given", "Guests": c.guests || "Not given",
        "What happened": "Downloaded a buffet menu PDF from the menu page (no enquiry sent yet)",
        "Buffet menu": picks
      })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.success) throw new Error(j.message || "failed");
      dMsg.textContent += " Captain Martijn has a copy too and will be in touch.";
    }).catch(function () {
      dMsg.textContent += " To book, send it to us on WhatsApp +65 9640 6311 or with the enquiry form.";
    });
  });
  dl.querySelector(".bdl__again").addEventListener("click", function () { if (lastPdf) save(lastPdf.blob, lastPdf.name); });
  pdfBtn.addEventListener("click", function () { openRev("pdf"); });
  setPicking(Object.keys(saved).some(function (k) { return saved[k] && Object.keys(saved[k]).length; }));

  /* ---- Tiny one-page PDF writer: built-in Helvetica (WinAnsi), plus the Unbounded ExtraBold outlines
     for the few display words, made with tools/make-pdf-glyphs.py ---- */
  var HW = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,350,556,350,222,556,333,1000,556,556,333,1000,667,333,1000,350,611,350,350,222,222,333,333,350,556,1000,333,1000,500,333,944,350,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500], HB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,350,556,350,278,556,500,1000,556,556,333,1000,667,333,1000,350,611,350,350,278,278,500,500,350,556,1000,333,1000,556,333,944,350,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556];
  var UG = {"A":[977,"227 135 m 227 321 l 741 321 l 741 135 l h 642 750 m 978 0 l 729 0 l 457 649 l 520 649 l 247 0 l -1 0 l 334 750 l h"],"B":[895,"591 366 m 610 408 l 667 407 714 398 752 382 c 790 365 818 343 837 314 c 856 285 865 252 865 213 c 865 172 856 136 838 104 c 819 71 791 46 754 28 c 717 9 670 0 615 0 c 44 0 l 101 385 l 44 750 l 594 750 l 663 750 718 734 756 702 c 796 669 815 624 815 567 c 815 535 808 505 794 476 c 779 447 756 423 722 404 c 690 384 646 371 591 366 c h 272 52 m 183 158 l 546 158 l 572 158 592 164 607 178 c 622 190 629 209 629 232 c 629 254 621 272 606 286 c 591 301 568 308 539 308 c 237 308 l 237 462 l 506 462 l 527 462 544 468 558 481 c 572 494 579 510 579 531 c 579 548 573 563 560 574 c 548 586 531 592 508 592 c 184 592 l 272 698 l 323 385 l h"],"C":[942,"913 319 m 905 252 882 194 844 143 c 805 92 754 53 692 25 c 628 -3 556 -17 475 -17 c 387 -17 310 -1 244 32 c 178 65 127 110 90 169 c 53 228 35 296 35 375 c 35 454 53 522 90 581 c 127 640 178 685 244 718 c 310 751 387 767 475 767 c 556 767 628 753 692 725 c 754 697 805 658 844 608 c 882 557 905 498 913 431 c 679 431 l 672 460 660 484 642 504 c 625 525 602 540 574 552 c 546 562 513 568 475 568 c 432 568 396 560 365 545 c 334 530 311 508 294 478 c 277 450 269 415 269 375 c 269 335 277 301 294 272 c 311 243 334 221 365 206 c 396 190 432 182 475 182 c 513 182 546 187 574 198 c 602 208 625 223 642 244 c 660 265 672 290 679 319 c h"],"D":[936,"451 750 m 541 750 620 734 688 704 c 755 672 808 629 846 573 c 883 517 902 451 902 375 c 902 300 883 234 846 178 c 808 121 755 78 688 46 c 620 16 541 0 451 0 c 65 0 l 65 750 l h 296 101 m 189 207 l 469 207 l 510 207 545 214 574 228 c 604 241 627 261 643 286 c 659 311 667 341 667 375 c 667 410 659 440 643 464 c 627 490 604 509 574 522 c 545 536 510 543 469 543 c 189 543 l 296 649 l h"],"E":[803,"720 457 m 720 293 l 163 293 l 163 457 l h 322 375 m 275 85 l 184 186 l 755 186 l 755 0 l 44 0 l 100 375 l 44 750 l 750 750 l 750 564 l 184 564 l 275 665 l h"],"G":[970,"839 324 m 837 280 828 238 812 196 c 796 156 773 119 742 86 c 711 54 673 29 626 10 c 579 -8 525 -17 462 -17 c 403 -17 348 -8 297 8 c 246 26 200 50 161 84 c 122 116 91 157 68 206 c 46 255 35 311 35 375 c 35 439 46 495 68 544 c 91 593 122 634 162 666 c 203 700 250 724 302 742 c 356 758 413 767 474 767 c 559 767 632 754 692 729 c 754 704 803 669 840 624 c 877 579 901 528 912 470 c 678 470 l 672 492 660 511 640 526 c 622 542 598 554 570 562 c 542 571 511 575 476 575 c 433 575 396 568 366 553 c 334 538 311 516 294 487 c 277 458 269 420 269 375 c 269 330 278 292 296 261 c 315 230 341 207 376 192 c 410 177 450 169 497 169 c 542 169 582 175 618 187 c 652 199 681 217 702 240 c 723 263 736 292 740 327 c h 515 233 m 515 395 l 919 395 l 919 0 l 756 0 l 722 292 l 765 233 l h"],"I":[362,"65 750 m 298 750 l 298 0 l 65 0 l h"],"M":[1255,"1191 750 m 1191 0 l 969 0 l 969 664 l 1015 659 l 744 0 l 512 0 l 240 657 l 286 663 l 286 0 l 65 0 l 65 750 l 424 750 l 671 123 l 586 123 l 831 750 l h"],"R":[863,"226 426 m 488 426 l 517 426 540 433 556 446 c 573 459 581 479 581 504 c 581 529 573 549 556 562 c 540 575 517 582 488 582 c 193 582 l 298 690 l 298 0 l 65 0 l 65 750 l 523 750 l 581 750 632 740 676 719 c 720 698 754 670 779 633 c 804 596 816 553 816 504 c 816 456 804 414 779 376 c 754 340 720 311 676 290 c 632 270 581 260 523 260 c 226 260 l h 326 351 m 585 351 l 843 0 l 576 0 l h"],"W":[1375,"1018 101 m 948 100 l 1120 750 l 1366 750 l 1146 0 l 847 0 l 641 625 l 734 625 l 528 0 l 229 0 l 9 750 l 256 750 l 428 101 l 359 102 l 565 750 l 810 750 l h"],"a":[839,"563 0 m 536 204 l 564 286 l 536 367 l 563 573 l 801 573 l 763 287 l 801 0 l h 614 286 m 606 225 588 172 562 126 c 534 81 500 46 458 20 c 415 -4 367 -17 312 -17 c 257 -17 208 -4 165 21 c 122 46 89 82 66 128 c 42 173 30 226 30 286 c 30 347 42 401 66 446 c 89 492 122 528 165 552 c 208 578 257 590 312 590 c 367 590 415 578 458 553 c 500 528 535 493 562 448 c 589 402 607 348 614 286 c h 261 286 m 261 261 266 238 276 219 c 287 200 301 184 320 173 c 339 162 360 156 384 156 c 409 156 432 162 455 173 c 478 184 498 200 515 219 c 532 238 545 261 553 286 c 545 311 532 334 515 354 c 498 373 478 389 455 400 c 432 411 409 417 384 417 c 360 417 339 411 320 400 c 301 389 287 373 276 354 c 266 334 261 311 261 286 c h"],"d":[842,"568 0 m 540 214 l 577 284 l 540 377 l 590 770 l 828 770 l 767 305 l 806 0 l h 614 286 m 606 225 588 172 562 126 c 534 81 500 46 458 20 c 415 -4 367 -17 312 -17 c 257 -17 208 -4 165 21 c 122 46 89 82 66 128 c 42 173 30 226 30 286 c 30 347 42 401 66 446 c 89 492 122 528 165 552 c 208 578 257 590 312 590 c 367 590 415 578 458 553 c 500 528 535 493 562 448 c 589 402 607 348 614 286 c h 261 286 m 261 261 266 238 276 219 c 287 200 301 184 320 173 c 339 162 360 156 384 156 c 409 156 432 162 455 173 c 478 184 498 200 515 219 c 532 238 545 261 553 286 c 545 311 532 334 515 354 c 498 373 478 389 455 400 c 432 411 409 417 384 417 c 360 417 339 411 320 400 c 301 389 287 373 276 354 c 266 334 261 311 261 286 c h"],"e":[742,"395 -17 m 324 -17 261 -4 206 21 c 151 46 107 82 75 128 c 43 174 27 228 27 289 c 27 349 42 402 74 447 c 104 492 147 528 200 552 c 254 578 314 590 381 590 c 451 590 511 575 560 546 c 609 516 647 474 674 418 c 700 364 713 299 713 224 c 214 224 l 214 355 l 581 355 l 514 310 l 511 336 505 358 494 376 c 483 395 469 409 452 418 c 434 427 413 432 389 432 c 362 432 338 427 319 416 c 300 405 285 390 274 372 c 264 352 259 331 259 307 c 259 273 266 244 282 221 c 296 198 319 180 350 168 c 381 155 419 149 464 149 c 505 149 546 154 587 164 c 628 174 665 189 698 208 c 698 66 l 657 39 612 19 562 4 c 511 -10 456 -17 395 -17 c h"],"i":[334,"52 584 m 167 560 l 281 584 l 281 0 l 52 0 l h 167 622 m 128 622 97 632 73 651 c 49 670 37 696 37 729 c 37 762 49 789 73 808 c 97 827 128 837 167 837 c 207 837 239 827 262 808 c 286 789 298 762 298 729 c 298 696 286 670 262 651 c 239 632 207 622 167 622 c h"],"l":[334,"52 770 m 281 770 l 281 0 l 52 0 l h"],"n":[805,"25 573 m 254 573 l 293 336 l 293 0 l 64 0 l 64 371 l h 497 590 m 553 590 600 579 639 557 c 678 535 708 504 728 464 c 750 423 760 376 760 322 c 760 0 l 530 0 l 530 289 l 530 326 520 355 500 375 c 481 395 453 405 417 405 c 392 405 370 400 351 389 c 332 378 318 363 308 344 c 298 325 293 301 293 274 c 224 310 l 233 372 250 424 276 465 c 303 506 335 538 373 558 c 411 580 452 590 497 590 c h"],"o":[801,"400 -17 m 326 -17 261 -4 205 21 c 149 46 105 82 74 128 c 43 173 27 226 27 286 c 27 347 43 401 74 446 c 105 492 149 528 205 552 c 261 578 326 590 401 590 c 475 590 540 578 596 552 c 652 528 696 492 726 446 c 758 401 773 347 773 286 c 773 226 758 173 726 128 c 696 82 652 46 596 21 c 540 -4 475 -17 400 -17 c h 401 151 m 431 151 456 156 478 167 c 498 178 514 193 526 214 c 536 234 542 258 542 286 c 542 315 536 339 526 360 c 514 380 498 395 478 406 c 456 417 431 422 401 422 c 371 422 345 417 324 406 c 303 395 286 380 276 360 c 264 339 259 315 259 287 c 259 258 264 234 276 214 c 286 193 303 178 324 167 c 345 156 371 151 401 151 c h"],"r":[569,"25 573 m 259 573 l 293 370 l 293 0 l 64 0 l 64 377 l h 554 584 m 554 389 l 533 393 513 396 496 398 c 478 399 462 400 447 400 c 420 400 394 395 371 384 c 348 374 329 356 314 332 c 300 306 293 272 293 228 c 251 280 l 257 321 265 360 276 398 c 286 434 300 468 318 496 c 336 526 358 548 386 565 c 412 582 446 590 485 590 c 496 590 507 590 518 588 c 529 588 541 586 554 584 c h"],"s":[767,"739 191 m 739 145 725 106 696 76 c 668 44 628 21 576 6 c 525 -9 464 -17 393 -17 c 320 -17 257 -8 202 9 c 147 26 104 51 73 82 c 42 114 25 151 23 193 c 256 193 l 260 180 268 168 281 158 c 294 149 310 142 331 137 c 352 132 376 130 405 130 c 441 130 468 133 488 140 c 506 146 516 155 516 168 c 516 179 508 188 494 193 c 478 198 453 202 418 205 c 321 212 l 251 217 195 227 154 242 c 113 257 83 278 65 303 c 47 328 38 358 38 393 c 38 437 52 474 80 503 c 108 532 147 554 198 568 c 248 583 306 590 373 590 c 439 590 498 582 549 565 c 600 548 642 525 672 495 c 704 465 722 430 727 390 c 494 390 l 491 402 484 412 473 422 c 462 430 448 438 430 443 c 412 448 390 451 363 451 c 329 451 304 448 287 442 c 270 435 262 426 262 414 c 262 403 267 395 278 390 c 288 385 307 381 336 379 c 466 370 l 535 366 589 356 629 342 c 669 326 697 306 714 282 c 731 256 739 226 739 191 c h"],"t":[619,"6 405 m 6 504 l 120 556 l 220 728 l 350 728 l 350 573 l 582 573 l 582 405 l 350 405 l 350 262 l 350 223 358 196 372 180 c 388 164 417 156 461 156 c 488 156 513 158 534 162 c 555 167 575 172 592 179 c 592 10 l 571 3 544 -3 511 -8 c 478 -14 444 -17 408 -17 c 343 -17 289 -7 246 13 c 204 33 172 62 152 99 c 130 136 120 180 120 231 c 120 405 l h"],"u":[792,"300 -16 m 247 -16 201 -5 162 17 c 124 39 95 70 75 110 c 55 151 45 198 45 251 c 45 573 l 274 573 l 274 284 l 274 247 283 219 302 199 c 321 179 347 169 381 169 c 407 169 429 174 446 184 c 463 194 476 209 486 228 c 494 247 499 271 499 299 c 568 263 l 560 202 543 151 517 110 c 491 68 460 36 422 16 c 386 -6 345 -16 300 -16 c h 537 0 m 499 237 l 499 573 l 728 573 l 728 202 l 767 0 l h"],"y":[797,"257 -182 m 212 -182 172 -176 138 -166 c 103 -154 69 -137 36 -113 c 36 43 l 69 22 100 6 129 -3 c 158 -12 189 -17 223 -17 c 251 -17 276 -11 296 1 c 318 13 335 35 349 68 c 556 573 l 799 573 l 531 -2 l 510 -47 485 -82 456 -109 c 426 -136 394 -154 360 -166 c 326 -176 292 -182 257 -182 c h 244 65 m 8 573 l 260 573 l 464 65 l h"],"?":[722,"242 294 m 242 324 251 351 268 376 c 285 400 315 421 356 439 c 434 473 l 449 479 461 486 468 495 c 476 504 480 513 480 524 c 480 545 470 562 451 574 c 432 585 403 591 365 591 c 326 591 296 583 274 567 c 251 551 238 529 234 500 c 15 500 l 20 584 54 650 116 696 c 178 744 261 767 366 767 c 471 767 552 746 611 706 c 670 664 699 607 699 533 c 699 496 689 464 669 435 c 649 406 618 383 577 364 c 490 326 l 476 320 466 313 458 304 c 452 295 448 285 448 272 c 448 261 l 247 261 l 245 267 244 273 243 278 c 242 284 242 289 242 294 c h 345 -11 m 308 -11 278 0 255 21 c 232 42 221 70 221 104 c 221 139 232 167 255 188 c 278 209 308 220 345 220 c 382 220 412 209 435 188 c 458 167 469 139 469 104 c 469 70 458 42 435 21 c 412 0 382 -11 345 -11 c h"]," ":[242,""]};
  var WIN = { "’": 146, "‘": 145, "“": 147, "”": 148, "–": 150, "—": 151, "•": 149, "€": 128, "…": 133 };
  function code(ch) { var c = ch.charCodeAt(0); return WIN[ch] || (c > 255 ? 63 : c); }
  function enc(t) {
    var o = "";
    for (var i = 0; i < t.length; i++) {
      var s = String.fromCharCode(code(t[i]));
      o += (s === "(" || s === ")" || s === "\\") ? "\\" + s : (s === "\r" || s === "\n") ? " " : s;
    }
    return o;
  }
  function tw(t, size, bold, sp) {
    var w = 0, tb = bold ? HB : HW;
    for (var i = 0; i < t.length; i++) { var c = code(t[i]); w += (c >= 32 ? tb[c - 32] || 556 : 556); }
    return w * size / 1000 + (sp || 0) * t.length;
  }
  function wrap(t, size, width, bold) {
    var out = [], line = "";
    t.split(" ").forEach(function (w) {
      var tryL = line ? line + " " + w : w;
      if (line && tw(tryL, size, bold) > width) { out.push(line); line = w; } else line = tryL;
    });
    if (line) out.push(line);
    return out;
  }
  function fit(t, size, width, bold) {
    if (tw(t, size, bold) <= width) return t;
    while (t.length > 1 && tw(t + "…", size, bold) > width) t = t.slice(0, -1);
    return t + "…";
  }
  function pdf(m, who) {
    var W = 595, H = 842, L = 48, R = W - 48, ops = [], links = [];
    var navy = "#14233a", ocean = "#2e4f6b", sky = "#84acd9", aqua = "#d3d8dd", foam = "#eef0f2", muted = "#5e6877", rule = "#dde2e8";
    function rgb(hex) { return [1, 3, 5].map(function (i) { return +(parseInt(hex.substr(i, 2), 16) / 255).toFixed(3); }).join(" "); }
    function rect(x, y, w, h, col) { ops.push(rgb(col) + " rg " + x + " " + y + " " + w + " " + h + " re f"); }
    function rrect(x, y, w, h, r, col) {
      var k = r * 0.448;
      ops.push(rgb(col) + " rg " + [x + r, y, "m", x + w - r, y, "l", x + w - k, y, x + w, y + k, x + w, y + r, "c", x + w, y + h - r, "l", x + w, y + h - k, x + w - k, y + h, x + w - r, y + h, "c",
        x + r, y + h, "l", x + k, y + h, x, y + h - k, x, y + h - r, "c", x, y + r, "l", x, y + k, x + k, y, x + r, y, "c", "f"].join(" "));
    }
    function text(x, y, t, size, bold, col, sp) {
      ops.push("BT /" + (bold ? "F2" : "F1") + " " + size + " Tf " + rgb(col) + " rg " + (sp || 0) + " Tc " + x + " " + y + " Td (" + enc(t) + ") Tj ET");
      return tw(t, size, bold, sp);
    }
    function textR(x, y, t, size, bold, col, sp) { return text(x - tw(t, size, bold, sp) + (sp || 0), y, t, size, bold, col, sp); }
    function disp(x, y, t, size, col, track) { /* Unbounded ExtraBold, drawn as outlines */
      var s = size / 1000, cx = x;
      ops.push(rgb(col) + " rg");
      for (var i = 0; i < t.length; i++) {
        var g = UG[t[i]]; if (!g) continue;
        if (g[1]) ops.push("q " + s + " 0 0 " + s + " " + cx.toFixed(2) + " " + y + " cm " + g[1] + " f Q");
        cx += g[0] * s + (track || 0) * size;
      }
      return cx - x;
    }
    function dispW(t, size, track) { var w = 0; for (var i = 0; i < t.length; i++) w += ((UG[t[i]] || [0])[0] / 1000 + (track || 0)) * size; return w; }
    function link(x, y, w, h, uri) { links.push("<< /Type /Annot /Subtype /Link /Rect [" + [x, y - 3, x + w, y + h].map(function (v) { return v.toFixed(1); }).join(" ") + "] /Border [0 0 0] /A << /S /URI /URI (" + enc(uri) + ") >> >>"); }
    function wave(y0, amp, dir) { /* navy band whose open edge is a gentle wave (dir 1 = band above y0) */
      var p = [0, dir > 0 ? H : 0, "m", W, dir > 0 ? H : 0, "l", W, y0, "l"], n = 9, step = W / n;
      for (var i = n; i > 0; i--) {
        var xa = i * step, xb = (i - 1) * step, up = i % 2 ? amp : -amp;
        p.push(xa - step / 3, y0 + up, xb + step / 3, y0 + up, xb, y0, "c");
      }
      ops.push(rgb(navy) + " rg " + p.join(" ") + " h f");
    }
    function logo(x, yTop, w, col) { /* the waves logo, from assets/logo.svg (viewBox 200 x 140) */
      var s = w / 200;
      ops.push("q " + s + " 0 0 " + (-s) + " " + x + " " + yTop + " cm " + rgb(col) + " RG 1 J 1 j " +
        "13 w 14 12 m 29.66 12 41.34 52 57 52 c 72.66 52 84.34 12 100 12 c 115.66 12 127.34 52 143 52 c 158.66 52 170.34 12 186 12 c S " +
        "8 w 6 70 m 194 70 l S " +
        "13 w 14 128 m 29.66 128 41.34 88 57 88 c 72.66 88 84.34 128 100 128 c 115.66 128 127.34 88 143 88 c 158.66 88 170.34 128 186 128 c S Q");
    }
    var today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

    /* header */
    wave(H - 112, 5, 1);
    logo(L, H - 38, 50, "#ffffff");
    disp(L + 64, H - 64, "WAGA MARI", 17, "#ffffff", 0.06);
    textR(R, H - 55, "BUFFET MENU", 8.5, true, sky, 1.6);
    textR(R, H - 69, today, 9, false, aqua);

    /* menu title (no price on the PDF: Herriot) */
    var y = H - 168;
    disp(L, y, "Menu " + m.menu, 30, navy);
    textR(R, y + 6, "Feeds 10 guests", 13, true, navy);
    textR(R, y - 9, m.cats.length + " dishes", 9.5, false, muted);
    y -= 24;
    text(L, y, "Halal-certified, from our premier caterer, served hot in self-heating boxes. One dish from each category.", 9.5, false, muted);

    /* prepared for */
    var top = y - 16, bh = 78;
    rrect(L, top - bh, R - L, bh, 10, foam);
    ops.push(rgb(sky) + " rg " + L + " " + (top - bh) + " 4 " + bh + " re f");
    var c1 = L + 20, c2 = L + 214, c3 = L + 392;
    function lab(x, yy, t) { text(x, yy, t, 7, true, ocean, 1.1); }
    lab(c1, top - 22, "PREPARED FOR");
    var nm = wrap(who.name, 15, c2 - c1 - 14, true);
    if (nm.length > 2) nm = [nm[0], fit(nm.slice(1).join(" "), 15, c2 - c1 - 14, true)];
    nm.forEach(function (ln, i) { text(c1, top - 41 - i * 17, ln, 15, true, navy); });
    if (nm.length < 2) text(c1, top - 60, "Saved " + today, 8.5, false, muted);
    function val(x, yy, t, max, href) {
      var sz = 10; while (sz > 7.5 && tw(t, sz, false) > max) sz -= 0.5;
      t = fit(t, sz, max, false);
      var w = text(x, yy, t, sz, false, navy);
      if (href) link(x, yy, w, sz, href);
    }
    lab(c2, top - 22, "EMAIL"); val(c2, top - 35, who.email, c3 - c2 - 14, "mailto:" + who.email);
    lab(c2, top - 52, "PHONE / WHATSAPP"); val(c2, top - 65, who.phone, c3 - c2 - 14);
    lab(c3, top - 22, "CHARTER DATE"); val(c3, top - 35, who.date ? niceDate(who.date) : "To be confirmed", R - c3 - 12);
    lab(c3, top - 52, "GUESTS"); val(c3, top - 65, who.guests ? who.guests + (+who.guests === 1 ? " guest" : " guests") : "To be confirmed", R - c3 - 12);

    /* the picks */
    y = top - bh - 30;
    text(L, y, "YOUR SELECTION", 8, true, ocean, 1.4);
    var got = m.cats.filter(function (c) { return c.dish; }).length;
    textR(R, y, got + " of " + m.cats.length + " chosen", 8.5, false, muted);
    y -= 12;
    /* "(vegan)" / "(vegetarian)" on a dish becomes a teal pill after the name (Herriot) */
    function pillW(d) { return tw(cap(d), 8, true, 0.3) + 27; }
    var dx = L + 178, dw = R - dx, diets = [], pillOwn = [], rows = m.cats.map(function (c, i) {
      if (!c.dish) return ["Not chosen yet"];
      var mt = c.dish.match(/^(.*) \((vegan|vegetarian)\)$/), base = mt ? mt[1] : c.dish;
      diets[i] = mt ? mt[2] : "";
      var ls = wrap(base, 11.5, dw);
      if (diets[i] && tw(ls[ls.length - 1], 11.5, false) + 8 + pillW(diets[i]) > dw) { pillOwn[i] = true; ls.push(""); }
      return ls;
    });
    var notesL = m.notes ? wrap("Dietary notes: " + m.notes, 9, R - L, true).slice(0, 3) : [];
    var foot = 128, need = rows.reduce(function (a, r) { return a + r.length * 14; }, 0), room = y - foot - 34 - notesL.length * 12;
    var pad = Math.max(8, Math.min(22, (room - need) / m.cats.length));
    m.cats.forEach(function (c, i) {
      var lines = rows[i], rh = lines.length * 14 + pad - 4, mid = y - rh / 2 - 1;
      if (i) ops.push(rgb(rule) + " RG 0.6 w " + L + " " + y + " m " + R + " " + y + " l S");
      var fy = mid + (lines.length - 1) * 7 - 4;
      ops.push(rgb(c.dish ? sky : rule) + " rg " + circ(L + 10, mid, 9.5) + " f");
      text(L + 10 - tw(c.n, 7.5, true) / 2, mid - 2.6, c.n, 7.5, true, navy);
      text(L + 28, mid - 3, c.cat.toUpperCase(), 8, true, navy, 0.7);
      lines.forEach(function (ln, j) { if (ln) text(dx, fy - j * 14, ln, 11.5, false, c.dish ? navy : "#9aa6b6"); });
      if (diets[i]) {
        var li = lines.length - 1, by = fy - li * 14, bx = pillOwn[i] ? dx : dx + tw(lines[li], 11.5, false) + 8, pw = pillW(diets[i]);
        rrect(bx, by - 4, pw, 15, 7.5, "#14b3ae");
        ops.push("q 1 1 1 RG 1.4 w 1 J 1 j " + (bx + 8) + " " + (by + 3.3) + " m " + (bx + 10.5) + " " + (by + 0.8) + " l " + (bx + 15) + " " + (by + 6.3) + " l S Q");
        text(bx + 19, by, cap(diets[i]), 8, true, "#ffffff", 0.3);
      }
      y -= rh + 4;
    });
    function circ(x, yy, r) { var k = r * 0.5523; return [x + r, yy, "m", x + r, yy + k, x + k, yy + r, x, yy + r, "c", x - k, yy + r, x - r, yy + k, x - r, yy, "c", x - r, yy - k, x - k, yy - r, x, yy - r, "c", x + k, yy - r, x + r, yy - k, x + r, yy, "c"].join(" "); }
    ops.push(rgb(rule) + " RG 0.6 w " + L + " " + y + " m " + R + " " + y + " l S");
    y -= 18;
    notesL.forEach(function (ln) { text(L, y, ln, 9, true, navy); y -= 12; });
    if (notesL.length) y -= 4;
    text(L, y, "Please order at least 3 days before your charter. Halal-certified. Dishes marked vegetarian or vegan are adapted by our caterer.", 8.5, false, muted);

    /* footer */
    wave(104, 5, -1);
    disp(L, 66, "Ready to set sail?", 15, "#ffffff");
    text(L, 49, "Send this menu with your enquiry, or message Captain Martijn directly.", 9, false, aqua);
    var x = L, items = [["WhatsApp +65 9640 6311", "https://wa.me/6596406311"], ["contact@yachtcharters.sg", "mailto:contact@yachtcharters.sg"], ["wagamari.com", "https://wagamari.com/"]];
    items.forEach(function (it, i) {
      if (i) x += text(x, 30, "   ·   ", 9.5, false, sky);
      var w = text(x, 30, it[0], 9.5, true, "#ffffff"); link(x, 30, w, 9.5, it[1]); x += w;
    });
    text(L, 14, "Waga Mari  ·  UEN 202039366R  ·  1003 Bukit Timah Road, Singapore 596288", 7, false, "#8d9bb0");
    logo(R - 34, 76, 34, sky);

    var stream = ops.join("\n");
    var objs = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + W + " " + H + "] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R /Annots [" + links.join(" ") + "] >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
      "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream",
      "<< /Title (" + enc("Waga Mari buffet menu " + m.menu + " for " + who.name) + ") /Author (Waga Mari) /Producer (wagamari.com) >>"
    ];
    var out = "%PDF-1.4\n%âãÏÓ\n", offs = [];
    objs.forEach(function (o, i) { offs.push(out.length); out += (i + 1) + " 0 obj\n" + o + "\nendobj\n"; });
    var xr = out.length;
    out += "xref\n0 " + (objs.length + 1) + "\n0000000000 65535 f \n";
    offs.forEach(function (o) { out += ("0000000000" + o).slice(-10) + " 00000 n \n"; });
    out += "trailer\n<< /Size " + (objs.length + 1) + " /Root 1 0 R /Info 7 0 R >>\nstartxref\n" + xr + "\n%%EOF";
    var bytes = new Uint8Array(out.length);
    for (var i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
    return new Blob([bytes], { type: "application/pdf" });
  }
})();
