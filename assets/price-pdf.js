/* Price estimate PDF: "Save as PDF" in the calculator (price-calc.js) asks for the guest's details first, saves the estimate
   as a one-page PDF (pdf-kit.js) and passes the lead on: Web3Forms email + contacts sheet, as the buffet menu PDF does.
   WMPricePdf.open(est) with est: { charter, day, date, guests, infants, length, food, lines, total, each, url } */
(function () {
  if (!window.WMPdf) return;
  var W3F_KEY = "bd2d9ee9-fc77-4b9f-a568-3cc030022b07", CKEY = "wm-contact"; /* same key and saved details as buffet-pick.js */
  var est, last, back, money = WMPrice.money;
  var dl = document.createElement("div");
  dl.className = "bdl"; dl.hidden = true;
  dl.innerHTML =
    '<div class="bdl__scrim"></div>' +
    '<div class="bdl__card" role="dialog" aria-modal="true" aria-labelledby="ppd-t" tabindex="-1">' +
      '<button type="button" class="bdl__x" aria-label="Close">&times;</button>' +
      '<div class="bdl__ask">' +
        '<p class="bdl__eye"></p>' +
        '<h2 id="ppd-t">Save your <em>quote</em></h2>' +
        '<p class="bdl__lead">Add your details and we\'ll put them on your PDF, ready to share with your group.</p>' +
        '<form class="bdl__form" novalidate>' +
          '<div class="field full"><label for="ppd-name">Name<span class="req" aria-hidden="true">*</span></label><input id="ppd-name" name="name" required autocomplete="name" maxlength="80"></div>' +
          '<div class="field full"><label for="ppd-email">Email<span class="req" aria-hidden="true">*</span></label><input id="ppd-email" name="email" type="email" required autocomplete="email" maxlength="120"></div>' +
          '<div class="field full"><label for="ppd-phone">Phone / WhatsApp<span class="req" aria-hidden="true">*</span></label><input id="ppd-phone" name="phone" type="tel" required autocomplete="tel" maxlength="30" placeholder="+65"></div>' +
          '<label class="bdl__hp" aria-hidden="true">Leave this empty <input type="checkbox" name="botcheck" tabindex="-1"></label>' +
          '<button type="submit" class="btn btn--pink full bdl__go"><img class="pdfi" src="assets/img/pdf-icon.png?v=2" alt="" width="26" height="26"> Save as PDF <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12M6 11l6 6 6-6M5 20h14"/></svg></button>' +
          '<p class="bdl__small full">The Captain gets a copy of your quote to help plan your day. We never share your details. <a href="privacy.html">Privacy policy</a></p>' +
        '</form>' +
      '</div>' +
      '<div class="bdl__done" hidden>' +
        '<span class="bdl__tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>' +
        '<h2 tabindex="-1">Your quote is <em>downloading</em></h2>' +
        '<p class="bdl__lead" aria-live="polite"></p>' +
        '<div class="bdl__acts"><a class="btn btn--pink btn--dates" href="#"><svg class="cal" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>Check dates and enquire</a><button type="button" class="bdl__back">Back to the calculator</button></div>' +
        '<p class="bdl__small">Download did not start? <button type="button" class="bdl__again">Download it again</button></p>' +
      '</div>' +
    '</div>';
  document.body.appendChild(dl);
  function $(q) { return dl.querySelector(q); }
  var card = $(".bdl__card"), form = $("form"), ask = $(".bdl__ask"), done = $(".bdl__done"), msg = $(".bdl__done .bdl__lead");
  function saved() { try { return JSON.parse(localStorage.getItem(CKEY) || "{}") || {}; } catch (e) { return {}; } }

  function open(e) {
    est = e; back = document.activeElement;
    getPhoto(e);
    /* no-break spaces keep each part whole when the line wraps on a phone */
    $(".bdl__eye").textContent = [e.charter, e.date || e.length !== "Overnight" ? { "Monday to Friday price": "Mon to Fri price", "Weekend or public holiday": "Weekend or holiday" }[e.day] || e.day : "", e.guests + (e.guests > 1 ? " guests" : " guest"), money(e.total)].filter(Boolean).map(function (x) { return x.replace(/ /g, "\u00a0"); }).join("\u00a0· ");
    $(".bdl__acts a").href = e.url;
    var c = saved(), f = form.elements;
    ["name", "email", "phone"].forEach(function (k) { if (!f[k].value && c[k]) f[k].value = c[k]; });
    ask.hidden = false; done.hidden = true; dl.hidden = false; card.scrollTop = 0; card.setAttribute("aria-labelledby", "ppd-t");
    document.documentElement.classList.add("bdl-open");
    requestAnimationFrame(function () { dl.classList.add("is-in"); });
    setTimeout(function () { (["name", "email", "phone"].map(function (k) { return f[k]; }).filter(function (i) { return !i.value; })[0] || $(".bdl__go")).focus({ preventScroll: true }); }, 60);
  }
  function close() {
    dl.classList.remove("is-in"); document.documentElement.classList.remove("bdl-open");
    setTimeout(function () { dl.hidden = true; }, 200);
    var b = back && back.isConnected ? back : document.querySelector(".pc-pdf"); if (b) b.focus({ preventScroll: true });
  }
  [".bdl__x", ".bdl__scrim", ".bdl__back"].forEach(function (q) { $(q).addEventListener("click", close); });
  dl.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    if (e.key === "Tab") { /* keep Tab inside the popup */
      var f = [].filter.call(card.querySelectorAll("a[href], button, input:not([tabindex='-1'])"), function (x) { return x.offsetParent !== null; }), a = document.activeElement;
      if (e.shiftKey && (a === f[0] || !card.contains(a) || a === card)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  if (window.WMCheck) WMCheck(form);

  function download() {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(last.blob); a.download = last.name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  $(".bdl__again").addEventListener("click", function () { if (last) download(); });
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (window.WMCheck) WMCheck.run(form);
    if (!form.reportValidity()) return;
    var f = form.elements, c = { name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim() }, bot = f.botcheck.checked;
    var keep = Object.assign(saved(), c, { guests: String(est.guests) }); if (est.date) keep.date = est.date;
    try { localStorage.setItem(CKEY, JSON.stringify(keep)); } catch (e) {}
    est.no = quoteNo(); est.link = est.url.replace("#", "&pq=" + est.no + "#"); $(".bdl__acts a").href = est.link;
    function make() { last = { blob: pdf(est, c), name: fileName(est, c.name) }; download(); }
    if (photo.bin || !photo.wait) make(); else Promise.race([photo.wait, new Promise(function (r) { setTimeout(r, 1500); })]).then(make); /* slow line: go without the photo */
    ask.hidden = true; done.hidden = false; card.scrollTop = 0; $(".bdl__done h2").id = "ppd-d"; card.setAttribute("aria-labelledby", "ppd-d");
    msg.textContent = "Thanks, " + c.name.split(/\s+/)[0] + ". Your quote is saved as a PDF, ready to share with your group.";
    $(".bdl__done h2").focus({ preventScroll: true });
    if (bot) return;
    var guests = est.guests + (est.infants ? " (" + est.infants + " aged 2 or under)" : ""), total = money(est.total),
      rows = est.lines.map(function (l) { return l[0] + (l[2] ? " (" + l[2] + ")" : "") + ": " + money(l[1]); }).join("\n");
    if (window.WMLog) WMLog("Price estimate PDF", {
      "Name": c.name, "Email": c.email, "Phone / WhatsApp": c.phone, "Charter date": est.date, "Guests": guests, "Charter": est.charter, "Food & drinks": est.food, "Length": est.length, "Estimate": total, "Quotation": est.no,
      "Price breakdown": (est.date ? "" : est.day + "\n") + rows
    });
    fetch("https://api.web3forms.com/submit", {
      method: "POST", headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        access_key: W3F_KEY, subject: "Price quote download " + est.no + ": " + est.charter + ", " + total + " (" + c.name + ")", from_name: "Waga Mari website", replyto: c.email, botcheck: "",
        "Quotation": est.no, "Name": c.name, "Email": c.email, "Phone / WhatsApp": c.phone, "Charter": est.charter, "Day": est.day, "Length": est.length, "Guests": guests,
        "What happened": "Saved a price quote PDF from the calculator (no enquiry sent yet)",
        "Quote": rows + "\nTotal: " + total
      })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.success) throw new Error("failed");
      msg.textContent += " The Captain has a copy too.";
    }).catch(function () { msg.textContent += " To book, message us on WhatsApp +65 9640 6311 or send an enquiry."; });
  });

  /* Waga-Mari-quote-Herriot-Stobo-16-jan-2027-8-guests.pdf (Herriot's format): name in capital initials, the rest lower case.
     accents and symbols come out, other alphabets stay */
  function fileName(e, name) {
    var odd = { "ß": "ss", "ø": "o", "ł": "l", "đ": "d", "æ": "ae", "œ": "oe", "ı": "i" };
    var who = name.toLowerCase().replace(/[ßøłđæœı]/g, function (c) { return odd[c]; }).normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "")
      .normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").replace(/^(.{40}).*/u, "$1").replace(/-+$/, "").replace(/(^|-)[a-z]/g, function (c) { return c.toUpperCase(); });
    var d = e.date && e.date.split("-"), day = d ? [+d[2], "jan feb mar apr may jun jul aug sep oct nov dec".split(" ")[d[1] - 1], d[0]].join("-") :
      e.length === "Overnight" ? "overnight" : e.day === "Monday to Friday price" ? "mon-to-fri" : "weekend-or-holiday";
    return ["Waga-Mari-quote", who, day, e.guests + (e.guests > 1 ? "-guests" : "-guest")].filter(Boolean).join("-") + ".pdf";
  }
  /* Quotation number, Herriot's format YYYYMMDD###: today's date in Singapore, then 001 to 999. The site has no server to count
     1, 2, 3, so the three digits follow the time of day (later is higher), and the same device never repeats one */
  function quoteNo() {
    var sg = new Date(Date.now() + 288e5).toISOString(), day = sg.slice(0, 10).replace(/-/g, ""), n = 1 + Math.floor((Date.now() + 288e5) % 864e5 / 864e5 * 999), old = "";
    try { old = localStorage.getItem("wm-quote") || ""; } catch (e) {}
    if (old.slice(0, 8) === day && +old.slice(8) >= n) n = +old.slice(8) % 999 + 1;
    var no = day + ("00" + n).slice(-3);
    try { localStorage.setItem("wm-quote", no); } catch (e) {}
    return no;
  }
  /* the photo on the PDF, fetched when the popup opens */
  var photo = {};
  function getPhoto(e) {
    var n = e.length === "Overnight" ? "overnight" : /sunset|romantic/i.test(e.charter) ? "sunset" : "day";
    if (photo.n === n && (photo.bin || photo.wait)) return;
    var p = photo = { n: n, w: 720, h: 600 };
    p.wait = fetch("assets/img/pdf-" + n + ".jpg").then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) {
      var u = new Uint8Array(b), s = ""; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
      p.bin = s;
    }).catch(function () { p.wait = null; });
  }
  /* what every charter includes, read from the page's own "Always included" list (or passed in, on the FAQ page) */
  function included(K, top, bottom, list) {
    var C = K.C, L = K.L, R = K.R, h = Math.min(top - bottom, 208), pic = photo.bin && h >= 88,
      items = list || [].map.call(document.querySelectorAll(".pkg__incl .ticks li"), function (li) { return li.textContent.trim(); });
    if (!items.length || h < 66) return;
    var pw = pic ? (h > 150 ? 218 : h > 115 ? 180 : 156) : 0, x = L + (pic ? pw + 22 : 0), cols = pic ? 1 : 2, cw = (R - x - (cols - 1) * 20) / cols, per = Math.ceil(items.length / cols), z = 10.5, rows, need;
    do { z -= 0.5; rows = items.map(function (t) { return K.wrap(t, z, cw - 17, false); });
      need = 0; for (var c = 0; c < cols; c++) need = Math.max(need, rows.slice(c * per, (c + 1) * per).reduce(function (n, r) { return n + r.length * z * 1.22; }, 0));
    } while (z > 7 && need + (per - 1) * 3 > h - 18);
    if (pic) K.photo(photo, L, top - h, pw, h, 12);
    K.text(x, top - 8, "ALWAYS INCLUDED", 8, true, C.ocean, 1.4);
    var gap = Math.min(9, (h - 18 - need) / Math.max(1, per - 1));
    for (var k = 0; k < cols; k++) { var yy = top - 18 - z, xx = x + k * (cw + 20);
      rows.slice(k * per, (k + 1) * per).forEach(function (r) {
        K.ops.push(K.rgb(C.ocean) + " RG 1.5 w 1 J 1 j " + [xx + 1, yy + z * 0.32, "m", xx + 3.6, yy + 0.4, "l", xx + 9, yy + z * 0.68, "l S"].join(" "));
        r.forEach(function (t) { K.text(xx + 17, yy, t, z, false, C.navy); yy -= z * 1.22; }); yy -= gap;
      });
    }
  }

  function pdf(e, who) {
    var K = WMPdf(), C = K.C, L = K.L, R = K.R, H = K.H, n = e.lines.length, snug = n > 4, up = n > 7 ? 26 : 0, y = H - 150 + up; /* snug: long lists sit closer, so the photo always fits */
    var today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Singapore" });
    /* header */
    K.wave(H - 112 + up, 5, 1); K.logo(L, H - 38 + up / 2, 50, "#ffffff"); K.disp(L + 64, H - 64 + up / 2, "WAGA MARI", 17, "#ffffff", 0.06);
    K.textR(R, H - 48 + up / 2, "PRICE QUOTE", 8.5, true, C.sky, 1.6); K.textR(R, H - 63 + up / 2, "Quotation no. " + e.no, 10.5, true, "#ffffff"); K.textR(R, H - 77 + up / 2, today, 9, false, C.aqua);
    /* charter and total */
    K.text(L, y, K.fit(e.charter.replace(/ \(.*\)/, "") + (e.length === "Overnight" ? " charter" : "") + "  ·  " + e.day, 13, R - L, true), 13, true, C.navy);
    K.disp(L, y - 44, money(e.total), 36, C.navy, -0.01);
    y -= 60;
    /* prepared for */
    var bh = 78, c1 = L + 20, c2 = L + 214, c3 = L + 392;
    K.rrect(L, y - bh, R - L, bh, 10, C.foam);
    function lab(x, yy, t) { K.text(x, yy, t, 7, true, C.ocean, 1.1); }
    function val(x, yy, t, max) { var z = 10; while (z > 7.5 && K.tw(t, z, false) > max) z -= 0.5; K.text(x, yy, K.fit(t, z, max, false), z, false, C.navy); }
    lab(c1, y - 22, "PREPARED FOR");
    var nm = K.wrap(who.name, 14, c2 - c1 - 14, true); if (nm.length > 2) nm = [nm[0], nm.slice(1).join(" ")];
    nm.forEach(function (n, i) { K.text(c1, y - 40 - i * 16, K.fit(n, 14, c2 - c1 - 14, true), 14, true, C.navy); });
    lab(c2, y - 22, "EMAIL"); val(c2, y - 35, who.email, c3 - c2 - 14); lab(c2, y - 52, "PHONE / WHATSAPP"); val(c2, y - 65, who.phone, c3 - c2 - 14);
    lab(c3, y - 22, "LENGTH"); val(c3, y - 35, e.length, R - c3 - 12); lab(c3, y - 52, "GUESTS"); val(c3, y - 65, e.guests + (e.infants ? " (" + e.infants + " aged 2 or under)" : ""), R - c3 - 12);
    y -= bh + (snug ? 24 : 30);
    /* the breakdown */
    K.text(L, y, "YOUR QUOTE", 8, true, C.ocean, 1.4); y -= 12;
    function line(yy) { K.ops.push(K.rgb(C.rule) + " RG 0.6 w " + L + " " + yy + " m " + R + " " + yy + " l S"); }
    var row = snug ? Math.min(25, (y - 334) / n) : n < 3 ? 38 : 27, tight = row < 34; /* long lists: the small print goes beside the item, not under it */
    e.lines.forEach(function (l) {
      line(y); var m = y - row / 2, w = K.text(L, m + (l[2] && !tight ? 2 : -4), l[0], 11.5, true, C.navy);
      if (l[2]) K.text(tight ? L + w + 10 : L, m - (tight ? 4 : 11), l[2], 9, false, C.muted);
      K.textR(R, m - 4, money(l[1]), 11.5, true, C.navy); y -= row;
    });
    line(y); K.text(L, y - 22, "Total", 13, true, C.navy); K.textR(R, y - 22, money(e.total), 13, true, C.navy); y -= snug ? 34 : 40;
    /* per guest, enquire button and small print: stacked, or side by side when space is short */
    var gh = snug ? 44 : 48, half = (R - L - 14) / 2, gw = snug ? half : R - L, gz = snug ? 15.5 : 20;
    function mid(x, w, tw) { return x + (w - tw) / 2; }
    if (e.each) {
      var t = money(e.each) + " PER GUEST";
      K.rrect(L, y - gh, gw, gh, 12, C.sky); K.disp(mid(L, gw, K.dispW(t, gz, -0.01)), y - gh / 2 - (e.infants ? 2 : gz * 0.36), t, gz, C.navy, -0.01);
      if (e.infants) { var s = "not counting little ones"; K.text(mid(L, gw, K.tw(s, 9, false)), y - gh / 2 - 15, s, 9, false, C.navy); }
      if (!snug) y -= gh;
    }
    var b = "BOOK THIS CHARTER", btw = K.tw(b, 10.5, true, 0.6), bw = snug ? half : btw + 56, bx = snug && e.each ? L + half + 14 : L, bh2 = snug ? gh : 36, href = new URL(e.link, location.href).href,
      n1 = "Nett, with no GST or service charge.", n2 = "The Captain will confirm the final price with you directly.";
    if (!snug) y -= 14;
    K.rrect(bx, y - bh2, bw, bh2, bh2 / 2, "#edb84f"); K.text(mid(bx, bw, btw), y - bh2 / 2 - 4, b, 10.5, true, C.navy, 0.6); K.link(bx, y - bh2 + 3, bw, bh2 - 3, href);
    if (snug) { K.text(L, y - gh - 16, n1 + " " + n2, 9, false, C.muted); y -= gh + 34; }
    else { K.text(L + bw + 18, y - 14, n1, 9, false, C.muted); K.text(L + bw + 18, y - 27, n2, 9, false, C.muted); y -= 58; }
    included(K, y, snug ? 122 : 126, e.incl);
    /* footer */
    K.wave(104, 5, -1); K.disp(L, 66, "Ready to set sail?", 15, "#ffffff");
    K.text(L, 49, "Tap the gold button to book, or message the Captain directly.", 9, false, C.aqua);
    var x = L;
    [["WhatsApp +65 9640 6311", "https://wa.me/6596406311"], ["contact@yachtcharters.sg", "mailto:contact@yachtcharters.sg"], ["wagamari.com", "https://wagamari.com/"]].forEach(function (it, i) {
      if (i) x += K.text(x, 30, "   ·   ", 9.5, false, C.sky);
      var w = K.text(x, 30, it[0], 9.5, true, "#ffffff"); K.link(x, 30, w, 9.5, it[1]); x += w;
    });
    K.text(L, 14, "Waga Mari  ·  UEN 202039366R  ·  1003 Bukit Timah Road, Singapore 596288", 7, false, "#8d9bb0"); K.logo(R - 34, 76, 34, C.sky);
    return K.save("Waga Mari price quote for " + who.name);
  }
  window.WMPricePdf = { open: open };
})();
