/* Colour test page only (colours-test.html): a panel to try new site colours live.
   Changes are kept in this browser and can be shared as a link (?navy=0d2a57&pink=...). */
(function () {
  var COLOURS = [
    ['navy',  'Navy',            'Logo navy, headings and body text', '#0d2a57'],
    ['deep',  'Deep navy',       'Hero, islands, footer, menu',        '#071a38'],
    ['ocean', 'Ocean blue',      'Button hover, photo placeholder',    '#1462b0'],
    ['turq',  'Turquoise',       'Logo bottom wave, labels, links',    '#19c6c1'],
    ['aqua',  'Aqua',            'Small labels on dark areas',         '#a6f2ec'],
    ['pink',  'Pink',            'Logo line, buttons, stars, prices',  '#ff4f8b'],
    ['foam',  'Foam',            'Pale page background',               '#f2fbfc'],
    ['white', 'White',           'Text on dark, white sections',       '#ffffff'],
    ['muted', 'Muted blue-grey', 'Secondary text, captions',           '#4b6283']
  ];
  var KEY = 'wm-colour-test';
  var root = document.documentElement;
  var meta = document.querySelector('meta[name="theme-color"]');
  var norm = function (v) { v = String(v || '').trim().replace(/^#/, '').toLowerCase(); if (/^[0-9a-f]{3}$/.test(v)) v = v.replace(/./g, '$&$&'); return /^[0-9a-f]{6}$/.test(v) ? '#' + v : null; };

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  var qs = new URLSearchParams(location.search), fromLink = false;
  COLOURS.forEach(function (c) { var v = norm(qs.get(c[0])); if (v) { saved[c[0]] = v; fromLink = true; } });
  var cur = {};
  COLOURS.forEach(function (c) { cur[c[0]] = saved[c[0]] || c[3]; });

  function apply() {
    COLOURS.forEach(function (c) { root.style.setProperty('--' + c[0], cur[c[0]]); });
    root.style.setProperty('--ink', cur.navy);
    if (meta) meta.setAttribute('content', cur.deep);
    var changed = {};
    COLOURS.forEach(function (c) { if (cur[c[0]] !== c[3]) changed[c[0]] = cur[c[0]]; });
    try { localStorage.setItem(KEY, JSON.stringify(changed)); } catch (e) {}
  }
  apply();

  var panel = document.createElement('div');
  panel.className = 'ct-panel'; panel.id = 'ct-panel';
  panel.innerHTML = '<h3>Colour test</h3><p>Test copy of the home page, not the live site. Pick colours to see them across the page. Your choices stay in this browser.</p>' +
    COLOURS.map(function (c) {
      return '<div class="ct-row" data-k="' + c[0] + '"><input type="color" aria-label="' + c[1] + '"><label>' + c[1] + '<small>' + c[2] + '</small></label><input type="text" maxlength="7" spellcheck="false" aria-label="' + c[1] + ' code"></div>';
    }).join('') +
    '<div class="ct-btns"><button type="button" class="ct-main" data-act="link">Copy a link to these colours</button><button type="button" data-act="codes">Copy colour codes</button><button type="button" data-act="reset">Reset to current site</button></div><p class="ct-msg" aria-live="polite"></p>';
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'ct-toggle'; btn.setAttribute('aria-controls', 'ct-panel'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<i><b style="background:var(--navy)"></b><b style="background:var(--turq)"></b><b style="background:var(--pink)"></b></i> Colours';
  document.body.appendChild(panel); document.body.appendChild(btn);
  var msg = panel.querySelector('.ct-msg');
  function say(t) { msg.textContent = t; clearTimeout(say.t); say.t = setTimeout(function () { msg.textContent = ''; }, 3500); }

  function sync() {
    panel.querySelectorAll('.ct-row').forEach(function (row) {
      var k = row.dataset.k, d = COLOURS.filter(function (c) { return c[0] === k; })[0][3];
      row.querySelector('[type=color]').value = cur[k];
      var t = row.querySelector('[type=text]'); if (document.activeElement !== t) t.value = cur[k].toUpperCase();
      row.classList.toggle('is-changed', cur[k] !== d);
    });
  }
  sync();

  panel.addEventListener('input', function (e) {
    var row = e.target.closest('.ct-row'); if (!row) return;
    var v = norm(e.target.value); if (!v) return;
    cur[row.dataset.k] = v; apply(); sync();
  });
  panel.addEventListener('focusout', function () { sync(); });

  function copy(text, done) {
    var ok = function () { say(done); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, function () { window.prompt('Copy this:', text); });
    else window.prompt('Copy this:', text);
  }
  panel.addEventListener('click', function (e) {
    var act = e.target.dataset && e.target.dataset.act; if (!act) return;
    if (act === 'reset') { COLOURS.forEach(function (c) { cur[c[0]] = c[3]; }); apply(); sync(); history.replaceState(null, '', location.pathname); say('Back to the current site colours.'); }
    if (act === 'link') {
      var p = new URLSearchParams();
      COLOURS.forEach(function (c) { if (cur[c[0]] !== c[3]) p.set(c[0], cur[c[0]].slice(1)); });
      var url = location.origin + location.pathname + (p.toString() ? '?' + p : '');
      copy(url, 'Link copied. Anyone who opens it sees these colours.');
    }
    if (act === 'codes') copy(COLOURS.map(function (c) { return c[1] + ': ' + cur[c[0]].toUpperCase() + (cur[c[0]] !== c[3] ? '  (was ' + c[3].toUpperCase() + ')' : ''); }).join('\n'), 'Colour codes copied.');
  });

  btn.addEventListener('click', function () {
    var open = panel.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  if (fromLink) say('Showing colours from a shared link.');
})();
