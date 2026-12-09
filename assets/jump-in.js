/* "Jump in" band (water toys): the top edge is a living sea surface. When the band rises into view,
   three children jump in (middle, left, right), each with a splash; they pop back up, bob, wave and
   throw a beach ball to each other. Colour test page only for now. Needs #toys and .toys__big. */
(function () {
  var toys = document.getElementById('toys'); if (!toys || !window.matchMedia || !toys.animate) return;
  toys.classList.add('ji');
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vis = true; // pause the surface and the ball game while the band is off screen
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { rootMargin: '200px 0px' }).observe(toys);

  // Crown geometry (viewBox 0 0 600 260, waterline at y=260, centre x=300)
  var W = 260, C = 300;
  var T = [ // x, height, base width, lean, rest scale
    [300, 92, 26, 0, .12], [178, 74, 22, -58, .08], [422, 76, 22, 58, .08],
    [214, 124, 26, -40, .1], [386, 120, 26, 40, .1], [256, 156, 28, -16, .14], [344, 150, 28, 16, .14]
  ];
  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }

  function build(cx, wpx) {
    var wrap = document.createElement('div'); wrap.className = 'ji-sp'; wrap.style.left = cx; if (wpx) wrap.style.width = wpx + 'px';
    var svg = el('svg', { viewBox: '0 0 600 260', 'aria-hidden': 'true' });
    var defs = el('defs', {});
    var g = el('linearGradient', { id: 'jig', x1: 0, y1: 1, x2: 0, y2: 0 });
    g.appendChild(el('stop', { offset: 0, style: 'stop-color: color-mix(in srgb, var(--ocean) 78%, var(--aqua))' }));
    g.appendChild(el('stop', { offset: .6, style: 'stop-color: color-mix(in srgb, var(--ocean) 70%, var(--aqua))' }));
    g.appendChild(el('stop', { offset: 1, style: 'stop-color: color-mix(in srgb, var(--ocean) 60%, var(--aqua))' }));
    defs.appendChild(g);
    var cp = el('clipPath', { id: 'jic' }); cp.appendChild(el('rect', { x: -600, y: -800, width: 1800, height: 1061 })); defs.appendChild(cp);
    svg.appendChild(defs);
    var layer = el('g', { 'clip-path': 'url(#jic)' }); svg.appendChild(layer);
    var mound = el('path', { class: 'mound', fill: 'url(#jig)', d: 'M90 261 C190 258 220 226 300 226 C380 226 410 258 510 261 Z' });
    layer.appendChild(mound);
    var tns = [], drs = [];
    T.forEach(function (t) {
      var x = t[0], h = t[1], w = t[2], l = t[3], top = W - h, r = w * .22;
      var d = 'M' + (x - w / 2) + ' 261 C' + (x - w * .3 + l * .1) + ' ' + (W - h * .45) + ' ' + (x + l * .8 - r) + ' ' + (top + h * .25) + ' ' + (x + l - r) + ' ' + (top + r) +
              ' A' + r + ' ' + r + ' 0 0 1 ' + (x + l + r) + ' ' + (top + r) +
              ' C' + (x + l * .8 + r) + ' ' + (top + h * .25) + ' ' + (x + w * .3 + l * .1) + ' ' + (W - h * .45) + ' ' + (x + w / 2) + ' 261 Z';
      var p = el('path', { class: 'tn', fill: 'url(#jig)', d: d }); layer.appendChild(p); tns.push({ el: p, t: t });
      var c = el('circle', { class: 'dr', cx: x + l * 1.06, cy: top - w * .45, r: w * .3, fill: 'url(#jig)' }); layer.appendChild(c); drs.push({ el: c, t: t });
    });
    // central jet that rises as the crown falls back, throwing one big drop
    var jet = el('path', { class: 'tn', fill: 'url(#jig)', d: 'M284 261 C290 200 294 120 294 64 A6 6 0 0 1 306 64 C306 120 310 200 316 261 Z' }); layer.appendChild(jet);
    var jdrop = el('circle', { class: 'dr', cx: 300, cy: 44, r: 11, fill: 'url(#jig)' }); layer.appendChild(jdrop);
    // fine spray
    for (var i = 0; i < 18; i++) {
      var a = -Math.PI / 2 + (i / 17 - .5) * 2.4, r = 2.2 + (i * 7 % 5) * .7;
      var c2 = el('circle', { class: 'dr', cx: C, cy: 228, r: r, fill: 'url(#jig)' }); layer.appendChild(c2);
      drs.push({ el: c2, spray: a, sp: 220 + (i * 37 % 140) });
    }
    wrap.appendChild(svg); toys.appendChild(wrap);
    var rip = document.createElement('div'); rip.className = 'ji-rip'; rip.style.left = cx; if (wpx) rip.style.width = wpx + 'px'; rip.innerHTML = '<i></i><i></i><i></i>'; toys.appendChild(rip);
    return { mound: mound, tns: tns, drs: drs, rip: rip, jet: jet, jdrop: jdrop };
  }

  function play(s) {
    var E = 'cubic-bezier(.15,.85,.35,1)';
    s.mound.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.15)', offset: .25 }, { transform: 'scaleY(.6)' }], { duration: 2400, easing: 'ease-out', fill: 'forwards' });
    s.tns.forEach(function (o) {
      var t = o.t, delay = Math.abs(t[0] - C) * .9;
      o.el.animate([
        { transform: 'scale(.5, 0)' },
        { transform: 'scale(1, 1)', offset: .26, easing: 'cubic-bezier(.4,0,.6,1)' },
        { transform: 'scale(1.08, .55)', offset: .55, easing: 'ease-out' },
        { transform: 'scale(1.15, ' + t[4] + ')' }
      ], { duration: 2200, delay: delay, easing: E, fill: 'forwards' });
    });
    s.drs.forEach(function (o) {
      var frames = [], n = 14, dur, delay;
      if (o.spray !== undefined) {
        var vx = Math.cos(o.spray) * o.sp, vy = Math.sin(o.spray) * o.sp * 1.3;
        for (var k = 0; k <= n; k++) { var tt = k / n * 1.6; frames.push({ transform: 'translate(' + (vx * tt) + 'px,' + (vy * tt + 300 * tt * tt) + 'px)', opacity: k === 0 ? 0 : 1 }); }
        dur = 1400; delay = 80;
      } else {
        var t = o.t, up = 40 + t[1] * .35, side = t[3] * 2.2;
        for (var j = 0; j <= n; j++) { var q = j / n; frames.push({ transform: 'translate(' + (side * q) + 'px,' + (-up * 4 * q * (1 - q) + (t[1] + 40) * q * q) + 'px)', opacity: j === 0 ? 0 : 1 }); }
        frames[1].opacity = 1; dur = 1300; delay = 480 + Math.abs(t[0] - C) * .9;
      }
      o.el.animate(frames, { duration: dur, delay: delay, easing: 'linear', fill: 'forwards' });
    });
    s.jet.animate([
      { transform: 'scale(1, 0)' }, { transform: 'scale(1, 1)', offset: .35, easing: 'cubic-bezier(.3,0,.7,1)' }, { transform: 'scale(1.3, 0)' }
    ], { duration: 1500, delay: 750, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    var jf = []; for (var m = 0; m <= 16; m++) { var u = m / 16; jf.push({ transform: 'translate(0,' + (-70 * 4 * u * (1 - u) * (u < .5 ? 1 : 1) + 300 * Math.max(0, u - .5) * Math.max(0, u - .5) * 4) + 'px)', opacity: m === 0 ? 0 : 1 }); }
    s.jdrop.animate(jf, { duration: 1500, delay: 1230, easing: 'linear', fill: 'forwards' });
    [].forEach.call(s.rip.children, function (r, i) {
      r.animate([{ transform: 'scale(.25)', opacity: .9 }, { transform: 'scale(' + (1.2 + i * .35) + ')', opacity: 0 }], { duration: 2200, delay: 150 + i * 380, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    });
  }

  function settle(s) { // reduced motion: show the resting crown only
    s.mound.style.transform = 'scaleY(.6)';
    s.tns.forEach(function (o) { o.el.style.transform = 'scale(1.1,' + o.t[4] + ')'; });
  }

  // Living sea surface: a gentle ripple along the top edge, lighter at the surface and fading to navy
  function surface() {
    var A = Math.max(3, Math.min(7, toys.clientWidth * .0045)), H = Math.max(120, Math.min(230, toys.clientWidth * .15));
    toys.style.setProperty('--wl', A + 'px'); toys.classList.add('ji-sea');
    var svg = el('svg', { class: 'ji-surf', 'aria-hidden': 'true', preserveAspectRatio: 'none' });
    var defs = el('defs', {}), g = el('linearGradient', { id: 'jis', x1: 0, y1: 0, x2: 0, y2: 1 });
    g.appendChild(el('stop', { offset: 0, style: 'stop-color: color-mix(in srgb, var(--ocean) 78%, var(--aqua))' }));
    g.appendChild(el('stop', { offset: .45, style: 'stop-color: color-mix(in srgb, var(--deep) 35%, var(--ocean))' }));
    g.appendChild(el('stop', { offset: 1, style: 'stop-color: var(--deep)' }));
    defs.appendChild(g); svg.appendChild(defs);
    var path = el('path', { fill: 'url(#jis)' }); svg.appendChild(path);
    var hl = el('path', { fill: 'none', stroke: 'color-mix(in srgb, var(--aqua) 30%, transparent)', 'stroke-width': 1.2 }); svg.appendChild(hl);
    toys.insertBefore(svg, toys.firstChild);
    var w = 0;
    function size() { w = toys.clientWidth; var big = toys.querySelector('.toys__big'); if (big) H = Math.round(big.offsetTop + big.offsetHeight / 2); svg.setAttribute('viewBox', '0 0 ' + w + ' ' + H); svg.style.height = H + 'px'; }
    size(); addEventListener('resize', size);
    function frame(t) {
      if (!reduce) requestAnimationFrame(frame);
      if (!vis && t) return;
      t = reduce ? 0 : t / 1000;
      var pts = [], n = Math.ceil(w / 12);
      for (var i = 0; i <= n; i++) {
        var x = i / n * w;
        var y = A + A * (.55 * Math.sin(x * .011 + t * 1.3) + .3 * Math.sin(x * .027 - t * 1.9) + .15 * Math.sin(x * .053 + t * 2.7));
        pts.push(x.toFixed(1) + ' ' + y.toFixed(2));
      }
      var line = 'M' + pts.join(' L');
      path.setAttribute('d', line + ' L' + w + ' ' + (H + 1) + ' L0 ' + (H + 1) + ' Z');
      hl.setAttribute('d', line);
    }
    requestAnimationFrame(frame);
  }
  surface();

  var done = false;
  function check() {
    if (done) return;
    var top = toys.getBoundingClientRect().top;
    if (top > innerHeight * .75 || top < 0) return;
    done = true; kids();
  }

  // Three gold children jump in: middle (pencil jump), left (running leap), right (star jump)
  var KIDS = {
    pencil: '<circle cx="30" cy="21" r="8.5" fill="currentColor" stroke="none"/><path stroke-width="12" d="M30 39 V60"/><path stroke-width="7" d="M26 39 L12 36 L9 12 M34 39 L48 36 L51 12 M27 62 L25 87 M33 62 L35 87"/>',
    leap: '<circle cx="35" cy="17" r="8.5" fill="currentColor" stroke="none"/><path stroke-width="4.5" d="M28 13 C23 13 20 17 18 23"/><path stroke-width="12" d="M32 33 L27 55"/><path stroke-width="7" d="M33 35 L50 25 M30 36 L15 47 M27 57 L41 66 L39 86 M26 57 L17 72 L6 77"/>',
    star: '<circle cx="30" cy="18" r="8.5" fill="currentColor" stroke="none"/><path stroke-width="12" d="M30 34 V55"/><path stroke-width="7" d="M26 36 L8 21 M34 36 L52 21 M28 57 L14 85 M32 57 L46 85"/>'
  };
  // Swimmers: head and shoulders above the water, one arm free to wave, throw and catch (viewBox 0 0 60 60, waterline at y=40)
  var SWIM = {
    pencil: '<circle cx="30" cy="17" r="8.5" fill="currentColor" stroke="none"/>',
    leap: '<circle cx="30" cy="17" r="8.5" fill="currentColor" stroke="none"/><path stroke-width="4.5" d="M23 13 C18 13 15 17 13 23"/>',
    star: '<circle cx="30" cy="17" r="8.5" fill="currentColor" stroke="none"/>'
  };
  function kids() {
    var w = toys.clientWidth, vh = innerHeight;
    var h = Math.max(70, Math.min(130, w * .09)), kw = h * .6, sw = Math.max(220, Math.min(400, w * .26));
    var order = [['pencil', .5, 0, -6, 6], ['leap', .2, 750, -8, 10], ['star', .8, 1500, 10, -8]];
    var swimmers = [];
    order.forEach(function (k, idx) {
      var frac = w < 600 ? (k[1] === .5 ? .5 : k[1] < .5 ? .22 : .78) : k[1], x = frac * 100 + '%';
      var s = build(x, w < 600 ? sw * .75 : sw);
      var sz = kw * 1.7; // swimmer box (square)
      // swimmer, clipped just below the waterline
      var b = document.createElement('div'); b.className = 'ji-swim'; b.style.left = x; b.style.width = sz + 'px'; b.style.height = sz + 'px';
      var flip = k[1] > .5 ? ' transform="translate(60 0) scale(-1 1)"' : '';
      b.innerHTML = '<div class="ji-swim__in"><svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><g' + flip + '>' +
        SWIM[k[0]] + '<path stroke-width="12" d="M30 33 V60"/><path d="M26 35 L15 50"/><g class="arm"><path d="M34 35 L46 27 L50 10"/></g></g></svg></div>';
      toys.appendChild(b);
      var rg = document.createElement('i'); rg.className = 'ji-swim__ring'; rg.style.left = x; rg.style.width = sz * 1.2 + 'px'; rg.style.height = sz * .22 + 'px'; toys.appendChild(rg);
      var inner = b.firstChild, arm = b.querySelector('.arm'), ring = rg;
      arm.style.transformOrigin = (flip ? 26 : 34) + 'px 35px'; arm.style.transformBox = 'view-box';
      arm.style.transform = 'rotate(' + (flip ? -1 : 1) * 150 + 'deg)';
      var sw0 = { el: b, inner: inner, arm: arm, dir: flip ? -1 : 1, size: sz, ring: ring };
      swimmers.push(sw0);
      if (reduce) { settle(s); inner.style.transform = 'translateY(0)'; ring.style.opacity = 1; armTo(sw0, 0, 0); return; }
      var d = document.createElement('div'); d.className = 'ji-fall ji-kid'; d.style.left = x; d.style.width = kw * 1.4 + 'px';
      d.innerHTML = '<svg viewBox="0 0 60 90" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">' + KIDS[k[0]] + '</svg>';
      toys.appendChild(d);
      var svg = d.firstChild, dur = 1150, sh = kw * 1.4 * 90 / 60;
      svg.animate([
        { transform: 'translateY(-' + (vh * .6) + 'px) rotate(' + k[3] + 'deg)', easing: 'cubic-bezier(.5,0,1,1)' },
        { transform: 'translateY(0px) rotate(' + (k[3] + k[4]) * .5 + 'deg)', offset: .7, easing: 'linear' },
        { transform: 'translateY(' + (sh * 1.15) + 'px) rotate(' + k[4] + 'deg)' }
      ], { duration: dur, delay: k[2], fill: 'both' });
      var hit = k[2] + dur * .7;
      setTimeout(function () { play(s); }, hit);
      // pop back up ~1.3 s after going in, then bob and wave
      var up = hit + 1300;
      setTimeout(function () {
        inner.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(-14%)', offset: .55 }, { transform: 'translateY(0)' }],
          { duration: 900, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).onfinish = function () {
          inner.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(6%)' }],
            { duration: 1300 + idx * 170, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
        };
        spray(b.offsetLeft, 10);
        ring.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.4)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 900, fill: 'forwards' });
        setTimeout(function () { wave(sw0, 4); }, 700);
      }, up);
    });
    if (reduce) return;
    // beach ball game once everyone has waved: middle -> left -> middle -> right -> ...
    var ball = document.createElement('div'); ball.className = 'ji-ball'; ball.style.width = ball.style.height = Math.round(h * .32) + 'px'; toys.appendChild(ball);
    var seq = [0, 1, 0, 2], step = 0;
    setTimeout(function () { armTo(swimmers[0], 0, 300); ball.style.opacity = 1; place(swimmers[0], 0); setTimeout(next, 700); }, 1500 + 1150 * .7 + 1300 + 3400);
    function hand(sw) { var r = sw.size; return { x: sw.el.offsetLeft + sw.dir * r * .33, y: -r * .62 }; }
    function place(sw, t) { var p = hand(sw); ball.style.transform = 'translate(' + (p.x - ball.offsetWidth / 2) + 'px,' + (p.y - ball.offsetHeight / 2) + 'px)'; }
    function next() {
      if (!vis) { setTimeout(next, 800); return; }
      var a = swimmers[seq[step % 4]], bb = swimmers[seq[(step + 1) % 4]]; step++;
      var pa = hand(a), pb = hand(bb), peak = Math.min(vh * .28, Math.abs(pb.x - pa.x) * .45 + 40), T = 1200, t0 = performance.now(), bs = ball.offsetWidth;
      setTimeout(function () { armTo(bb, 0, 300); }, T - 450);
      setTimeout(function () { armTo(a, 150, 500); }, 250);
      (function fly(now) {
        var u = Math.min(1, (now - t0) / T), x = pa.x + (pb.x - pa.x) * u, y = pa.y + (pb.y - pa.y) * u - peak * 4 * u * (1 - u);
        ball.style.transform = 'translate(' + (x - bs / 2) + 'px,' + (y - bs / 2) + 'px) rotate(' + (u * 540 * Math.sign(pb.x - pa.x)) + 'deg)';
        if (u < 1) requestAnimationFrame(fly); else { spray(bb.el.offsetLeft, 7); setTimeout(next, 650); }
      })(t0);
    }
  }
  // a little burst of droplets at the waterline (resurfacing, catching the ball)
  function spray(x, n) {
    for (var i = 0; i < n; i++) {
      var d = document.createElement('i'); d.className = 'ji-drop'; var r = 3 + (i * 7 % 4); d.style.width = d.style.height = r + 'px'; d.style.left = x + 'px'; toys.appendChild(d);
      var a = -Math.PI / 2 + (i / (n - 1) - .5) * 2.2, v = 40 + (i * 13 % 30), f = [];
      for (var k = 0; k <= 10; k++) { var t = k / 10; f.push({ transform: 'translate(' + (Math.cos(a) * v * t * 1.4) + 'px,' + (Math.sin(a) * v * 1.6 * t + 90 * t * t) + 'px)', opacity: k > 8 ? 0 : 1 }); }
      d.animate(f, { duration: 650, easing: 'linear', fill: 'forwards' }).onfinish = function () { this.effect.target.remove(); };
    }
  }
  function armTo(sw, deg, ms) { sw.arm.animate([{}, { transform: 'rotate(' + sw.dir * deg + 'deg)' }], { duration: ms || 1, easing: 'ease-in-out', fill: 'forwards' }); }
  function wave(sw, n) {
    var d = sw.dir, f = [{ transform: 'rotate(' + d * 150 + 'deg)' }, { transform: 'rotate(' + d * -5 + 'deg)', offset: .15 }];
    for (var i = 0; i < n; i++) { f.push({ transform: 'rotate(' + d * 22 + 'deg)', offset: .15 + (i + .5) / n * .7 }); f.push({ transform: 'rotate(' + d * -12 + 'deg)', offset: .15 + (i + 1) / n * .7 }); }
    f.push({ transform: 'rotate(' + d * 150 + 'deg)' });
    sw.arm.animate(f, { duration: 700 + n * 420, easing: 'ease-in-out', fill: 'forwards' });
  }
  addEventListener('scroll', check, { passive: true }); check();
})();
