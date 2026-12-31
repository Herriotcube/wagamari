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
          '<button type="submit" class="btn btn--pink full bdl__go"><img class="pdfi" src="assets/img/pdf-icon.png?v=2" alt="" width="26" height="26"> Download my menu <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12M6 11l6 6 6-6M5 20h14"/></svg></button>' +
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

  /* ---- The menu as a one-page PDF, drawn with pdf-kit.js ---- */
  function pdf(m, who) {
    var K = WMPdf(), H = K.H, L = K.L, R = K.R, ops = K.ops, navy = K.C.navy, ocean = K.C.ocean, sky = K.C.sky, aqua = K.C.aqua, foam = K.C.foam, muted = K.C.muted, rule = K.C.rule;
    var tw = K.tw, wrap = K.wrap, fit = K.fit, rgb = K.rgb, rrect = K.rrect, text = K.text, textR = K.textR, disp = K.disp, link = K.link, wave = K.wave, logo = K.logo, circ = K.circ;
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

    return K.save("Waga Mari buffet menu " + m.menu + " for " + who.name);
  }
})();
