/* Colour test page only (colours-test.html, faq.html draft): a panel to try site colours live.
   Choices are kept in this browser and can be shared as a link (?pink=a3804a&navy=...). */
(function () {
  var COLOURS = [
    ['navy',   'Dark blue',          'Headings, body text, navy sections'],
    ['deep',   'Deepest blue',       'Hero, islands, footer, header bar'],
    ['ocean',  'Steel blue',         'Button hover, photo placeholder'],
    ['pink',   'Main accent',        'Buttons, stars, prices, highlights'],
    ['onpink', 'Text on accent',     'Words on accent buttons and badges'],
    ['cta',    'Button colour',      'Contact us, Check dates, Add to enquiry'],
    ['oncta',  'Text on buttons',    'Words on those buttons'],
    ['turq',   'Second accent',      'Labels, links, ticks, form choices'],
    ['aqua',   'Light accent',       'Small labels on dark areas'],
    ['foam',   'Page background',    'The tinted background bands'],
    ['white',  'Off-white',          'Light sections, text on dark'],
    ['muted',  'Soft text',          'Intro paragraphs, captions']
  ];
  var PRESETS = [
    { id: 'gold',   name: 'Navy & gold',            metal: true,  c: { navy: '#14233a', deep: '#0b1626', ocean: '#3f5873', pink: '#a3804a', onpink: '#ffffff', cta: '#a3804a', oncta: '#ffffff', turq: '#6e7c8b', aqua: '#c5cbd2', foam: '#efe9df', white: '#fbf9f5', muted: '#5e6877' } },
    { id: 'silver', name: 'Navy & silver',          metal: true,  c: { navy: '#14233a', deep: '#0b1626', ocean: '#3f5873', pink: '#b9c0c8', onpink: '#14233a', cta: '#4fa39e', oncta: '#14233a', turq: '#6e7c8b', aqua: '#d3d8dd', foam: '#eef0f2', white: '#fafbfc', muted: '#5e6877' } },
    { id: 'sand',   name: 'Sand, navy & champagne', metal: true,  c: { navy: '#1a2b45', deep: '#101c30', ocean: '#4a6380', pink: '#b8975e', onpink: '#101c30', cta: '#b8975e', oncta: '#101c30', turq: '#7a8794', aqua: '#d9c7a5', foam: '#e8dfcf', white: '#f8f5ef', muted: '#665f55' } },
    { id: 'orig',   name: 'Original Waga Mari',     metal: false, c: { navy: '#0d2a57', deep: '#071a38', ocean: '#1462b0', pink: '#ff4f8b', onpink: '#ffffff', cta: '#ff4f8b', oncta: '#ffffff', turq: '#19c6c1', aqua: '#a6f2ec', foam: '#f2fbfc', white: '#ffffff', muted: '#4b6283' } }
  ];
  var DEF = PRESETS[0], ORIG = PRESETS[3];
  var KEY = 'wm-colour-test-2';
  var root = document.documentElement;
  var meta = document.querySelector('meta[name="theme-color"]');
  var norm = function (v) { v = String(v || '').trim().replace(/^#/, '').toLowerCase(); if (/^[0-9a-f]{3}$/.test(v)) v = v.replace(/./g, '$&$&'); return /^[0-9a-f]{6}$/.test(v) ? '#' + v : null; };
  var byId = function (id) { return PRESETS.filter(function (p) { return p.id === id; })[0]; };

  var st = null;
  try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!st || !st.c) st = { c: Object.assign({}, DEF.c), metal: DEF.metal };
  var qs = new URLSearchParams(location.search), fromLink = false;
  if (qs.get('preset') && byId(qs.get('preset'))) { var pp = byId(qs.get('preset')); st = { c: Object.assign({}, pp.c), metal: pp.metal }; fromLink = true; }
  COLOURS.forEach(function (c) { var v = norm(qs.get(c[0])); if (v) { st.c[c[0]] = v; fromLink = true; } });
  if (qs.has('metal')) { st.metal = qs.get('metal') !== '0'; fromLink = true; }
  if (!st.c.cta) {
    var old = PRESETS.filter(function (p) { return COLOURS.every(function (c) { return c[0] === 'cta' || c[0] === 'oncta' || p.c[c[0]] === st.c[c[0]]; }); })[0];
    st.c.cta = old ? old.c.cta : st.c.pink; st.c.oncta = old ? old.c.oncta : st.c.onpink;
  }
  COLOURS.forEach(function (c) { if (!st.c[c[0]]) st.c[c[0]] = DEF.c[c[0]]; });

  function matchPreset() { return PRESETS.filter(function (p) { return p.metal === !!st.metal && COLOURS.every(function (c) { return p.c[c[0]] === st.c[c[0]]; }); })[0]; }
  function apply() {
    COLOURS.forEach(function (c) { root.style.setProperty('--' + ({ onpink: 'on-pink', oncta: 'on-cta' }[c[0]] || c[0]), st.c[c[0]]); });
    root.classList.toggle('ct-cta-own', st.c.cta !== st.c.pink); /* buttons have their own colour: fill the hero date button too */
    root.style.setProperty('--ink', st.c.navy);
    root.style.setProperty('--line', 'color-mix(in srgb, ' + st.c.navy + ' 14%, transparent)');
    root.classList.toggle('ct-metal', !!st.metal);
    if (meta) meta.setAttribute('content', st.c.deep);
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }
  apply();

  function ready(fn) { if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var dots = function (c) { return '<b style="background:' + c.navy + '"></b><b style="background:' + c.foam + '"></b><b style="background:' + c.turq + '"></b><b style="background:' + c.pink + '"></b>'; };
    var panel = document.createElement('div');
    panel.className = 'ct-panel'; panel.id = 'ct-panel';
    panel.innerHTML = '<h3>Colour test</h3><p>Test copy of the site, not the live one. Start from a palette, then fine-tune any colour. Your choices stay in this browser.</p>' +
      '<div class="ct-presets">' + PRESETS.map(function (p) { return '<button type="button" data-preset="' + p.id + '"><span>' + dots(p.c) + '</span>' + p.name + '</button>'; }).join('') + '</div>' +
      '<label class="ct-check"><input type="checkbox" data-metal> Brushed metal band under the video</label>' +
      COLOURS.map(function (c) {
        return '<div class="ct-row" data-k="' + c[0] + '"><input type="color" aria-label="' + c[1] + '"><label>' + c[1] + '<small>' + c[2] + '</small></label><input type="text" maxlength="7" spellcheck="false" aria-label="' + c[1] + ' code"></div>';
      }).join('') +
      '<div class="ct-btns"><button type="button" class="ct-main" data-act="link">Copy a link to these colours</button><button type="button" data-act="codes">Copy colour codes</button><button type="button" data-act="orig">Back to original</button></div><p class="ct-msg" aria-live="polite"></p>';
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'ct-toggle'; btn.setAttribute('aria-controls', 'ct-panel'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<i><b style="background:var(--navy)"></b><b style="background:var(--turq)"></b><b style="background:var(--pink)"></b></i> Colours';
    document.body.appendChild(panel); document.body.appendChild(btn);
    var msg = panel.querySelector('.ct-msg');
    function say(t) { msg.textContent = t; clearTimeout(say.t); say.t = setTimeout(function () { msg.textContent = ''; }, 3500); }

    function sync() {
      panel.querySelectorAll('.ct-row').forEach(function (row) {
        var k = row.dataset.k;
        row.querySelector('[type=color]').value = st.c[k];
        var t = row.querySelector('[type=text]'); if (document.activeElement !== t) t.value = st.c[k].toUpperCase();
      });
      panel.querySelector('[data-metal]').checked = !!st.metal;
      var m = matchPreset();
      panel.querySelectorAll('[data-preset]').forEach(function (b) { b.classList.toggle('is-on', !!m && b.dataset.preset === m.id); });
    }
    sync();
    function usePreset(p) { st = { c: Object.assign({}, p.c), metal: p.metal }; apply(); sync(); }

    panel.addEventListener('input', function (e) {
      if (e.target.matches('[data-metal]')) { st.metal = e.target.checked; apply(); sync(); return; }
      var row = e.target.closest('.ct-row'); if (!row) return;
      var v = norm(e.target.value); if (!v) return;
      st.c[row.dataset.k] = v; apply(); sync();
    });
    panel.addEventListener('focusout', function () { sync(); });

    function copy(text, done) {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { say(done); }, function () { window.prompt('Copy this:', text); });
      else window.prompt('Copy this:', text);
    }
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.preset) { usePreset(byId(b.dataset.preset)); history.replaceState(null, '', location.pathname + location.hash); say(byId(b.dataset.preset).name + ' palette.'); return; }
      var act = b.dataset.act;
      if (act === 'orig') { usePreset(ORIG); history.replaceState(null, '', location.pathname + location.hash); say('Original Waga Mari colours.'); }
      if (act === 'link') {
        var m = matchPreset(), p = new URLSearchParams();
        if (m) p.set('preset', m.id);
        else { COLOURS.forEach(function (c) { p.set(c[0], st.c[c[0]].slice(1)); }); p.set('metal', st.metal ? '1' : '0'); }
        copy(location.origin + location.pathname + '?' + p, 'Link copied. Anyone who opens it sees these colours.');
      }
      if (act === 'codes') {
        var m2 = matchPreset();
        copy((m2 ? 'Palette: ' + m2.name + '\n' : '') + COLOURS.map(function (c) { return c[1] + ': ' + st.c[c[0]].toUpperCase(); }).join('\n'), 'Colour codes copied.');
      }
    });

    btn.addEventListener('click', function () {
      var open = panel.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    if (fromLink) say('Showing colours from a shared link.');
  });
})();

/* Phones: fade the floating WhatsApp and Colours buttons while the hero's bottom controls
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
