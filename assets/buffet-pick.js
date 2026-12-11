/* Buffet menus: guests pick one dish per category, download their menu as a PDF,
   and carry the picks to the enquiry form (stored in localStorage "wm-buffet", read by site.js). */
(function () {
  var panels = [].slice.call(document.querySelectorAll(".mbuf .bpanel"));
  var bar = document.querySelector(".bpick");
  if (!panels.length || !bar) return;
  var KEY = "wm-buffet";
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY + "-all") || "{}") || {}; } catch (e) {}

  function menuOf(p) {
    var id = p.id.replace("bp-", "");
    var price = (p.querySelector(".bpanel__price").firstChild.textContent || "").trim();
    var cats = [].slice.call(p.querySelectorAll(".bcat")).map(function (c) {
      var h = c.querySelector("h4"), em = h.querySelector("em");
      var name = h.textContent.replace(em ? em.textContent : "", "").trim();
      var r = c.querySelector("input.pick:checked");
      return { n: em ? em.textContent : "", cat: name, dish: r ? r.value : "" };
    });
    return { menu: id, price: price, cats: cats };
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
        [].forEach.call(ul.children, function (li) { li.classList.toggle("is-picked", li.querySelector("input.pick").checked); });
        var r = ul.querySelector("input.pick:checked");
        saved[id] = saved[id] || {};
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
    b.type = "button"; b.className = "bstart"; b.textContent = "Start my selection";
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
  function navH() { if (mnavEl) document.documentElement.style.setProperty("--mnav-h", mnavEl.offsetHeight + "px"); }
  navH(); addEventListener("resize", navH);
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
    [].forEach.call(sec.querySelectorAll("li.is-picked"), function (li) { li.classList.remove("is-picked"); });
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
    countEl.textContent = got + " of " + all + " dishes chosen";
    fill.style.width = (100 * got / all) + "%";
    bar.classList.toggle("is-done", got === all);
    if (picking) addLabel.innerHTML = 'Add <span class="bpk-lg">Menu ' + m.menu + ' </span>to<span class="bpk-lg"> my</span> enquiry'; else addLabel.textContent = "Add a buffet to my enquiry";
    pdfBtn.disabled = got === 0;
  }
  document.querySelector(".btabs").addEventListener("click", function () { setTimeout(update, 0); });
  document.querySelector(".btabs").addEventListener("keydown", function () { setTimeout(update, 0); });
  addBtn.addEventListener("click", function () {
    if (!picking) return;
    var m = menuOf(active());
    try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {}
  });
  pdfBtn.addEventListener("click", function () {
    var m = menuOf(active());
    var a = document.createElement("a");
    a.href = URL.createObjectURL(pdf(m));
    a.download = "waga-mari-buffet-menu-" + m.menu.toLowerCase() + ".pdf";
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  });
  setPicking(Object.keys(saved).some(function (k) { return saved[k] && Object.keys(saved[k]).length; }));

  /* ---- Tiny one-page PDF writer (built-in Helvetica, WinAnsi text) ---- */
  var WIN = { "’": 146, "‘": 145, "“": 147, "”": 148, "–": 150, "—": 151, "•": 149, "€": 128 };
  function enc(t) {
    var o = "";
    for (var i = 0; i < t.length; i++) {
      var ch = t[i], c = t.charCodeAt(i);
      if (WIN[ch]) c = WIN[ch]; else if (c > 255) c = 63;
      var s = String.fromCharCode(c);
      o += (s === "(" || s === ")" || s === "\\") ? "\\" + s : s;
    }
    return o;
  }
  function wrap(t, size, width) {
    var max = Math.floor(width / (size * 0.52)), out = [], line = "";
    t.split(" ").forEach(function (w) {
      if ((line + " " + w).trim().length > max) { out.push(line); line = w; } else line = (line + " " + w).trim();
    });
    if (line) out.push(line);
    return out;
  }
  function pdf(m) {
    var W = 595, H = 842, L = 56, ops = [];
    function rgb(hex) { return [1, 3, 5].map(function (i) { return (parseInt(hex.substr(i, 2), 16) / 255).toFixed(3); }).join(" "); }
    function rect(x, y, w, h, col) { ops.push(rgb(col) + " rg " + x + " " + y + " " + w + " " + h + " re f"); }
    function text(x, y, t, size, bold, col, spacing) {
      ops.push("BT /" + (bold ? "F2" : "F1") + " " + size + " Tf " + rgb(col) + " rg " + (spacing ? spacing + " Tc " : "0 Tc ") + x + " " + y + " Td (" + enc(t) + ") Tj ET");
    }
    var navy = "#14233a", gold = "#2e4f6b", muted = "#5e6877", line = "#d9dee6";
    rect(0, H - 150, W, 150, navy);
    text(L, H - 62, "WAGA MARI", 22, true, "#ffffff", 3);
    text(L, H - 82, "Catamaran charters, Singapore", 10, false, "#d3d8dd");
    text(L, H - 122, "My buffet menu", 26, true, "#ffffff");
    var y = H - 190;
    text(L, y, "Menu " + m.menu, 20, true, navy);
    text(L + 120, y, m.price + " nett  ·  10 guests  ·  " + m.cats.length + " dishes", 11, false, muted);
    y -= 18;
    text(L, y, "Halal-certified, served hot in self-heating boxes. One dish from each category.", 10, false, muted);
    y -= 30;
    m.cats.forEach(function (c) {
      ops.push(rgb(line) + " RG 0.6 w " + L + " " + (y + 16) + " m " + (W - L) + " " + (y + 16) + " l S");
      text(L, y, c.n, 9, true, gold);
      text(L + 26, y, c.cat.toUpperCase(), 9, true, navy, 0.6);
      var lines = c.dish ? wrap(c.dish, 12, W - L * 2 - 190) : ["Not chosen yet"];
      lines.forEach(function (ln, i) { text(L + 190, y - i * 15, ln, 12, false, c.dish ? "#14233a" : "#9aa6b6"); });
      y -= Math.max(1, lines.length) * 15 + 21;
    });
    y -= 6;
    text(L, y, "Please order the buffet at least 3 days before your charter.", 10, false, muted);
    rect(0, 0, W, 70, "#f2f4f7");
    text(L, 40, "Send us your picks: WhatsApp +65 9640 6311  ·  contact@yachtcharters.sg", 10, true, navy);
    var d = new Date();
    text(L, 24, "Saved from " + (location.host + location.pathname.replace(/\/[^\/]*$/, "")) + " on " + d.toLocaleDateString("en-SG", { day: "numeric", month: "long", year: "numeric" }), 8, false, muted);
    var stream = ops.join("\n");
    var objs = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + W + " " + H + "] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
      "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream",
      "<< /Title (" + enc("Waga Mari buffet menu " + m.menu) + ") /Producer (Waga Mari website) >>"
    ];
    var out = "%PDF-1.4\n%âãÏÓ\n", offs = [];
    objs.forEach(function (o, i) { offs.push(out.length); out += (i + 1) + " 0 obj\n" + o + "\nendobj\n"; });
    var x = out.length;
    out += "xref\n0 " + (objs.length + 1) + "\n0000000000 65535 f \n";
    offs.forEach(function (o) { out += ("0000000000" + o).slice(-10) + " 00000 n \n"; });
    out += "trailer\n<< /Size " + (objs.length + 1) + " /Root 1 0 R /Info 7 0 R >>\nstartxref\n" + x + "\n%%EOF";
    var bytes = new Uint8Array(out.length);
    for (var i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
    return new Blob([bytes], { type: "application/pdf" });
  }
})();
