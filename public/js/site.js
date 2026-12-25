(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  var usd = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  if (G) { G.registerPlugin(ST); ST.config({ ignoreMobileResize: true }); }

  // smooth wheel scrolling, desktop only
  var lenis = null;
  if (G && window.Lenis && fine && !calm) {
    lenis = new Lenis({ lerp: 0.11 });
    lenis.on('scroll', ST.update);
    G.ticker.add(function (t) { lenis.raf(t * 1000); });
    G.ticker.lagSmoothing(0);
  }
  $$('a[href*="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (a.pathname !== location.pathname || !a.hash) return;
      var t = document.getElementById(a.hash.slice(1));
      if (!t || !lenis) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: -70, duration: 1.6 });
    });
  });

  /* ---------------------------------------------------------- header */
  var top = $('.top'), burger = $('.burger'), lastY = 0, stage = $('.stage');
  var head = function () {
    var y = scrollY, box = $('.haul'), limit = box ? box.offsetHeight - innerHeight * 0.9 : 60;
    top.classList.toggle('solid', y > limit);
    top.classList.toggle('away', y > limit + 300 && y > lastY + 4 && !top.classList.contains('open'));
    if (Math.abs(y - lastY) > 4) lastY = y;
  };
  addEventListener('scroll', head, { passive: true }); head();
  var menu = function (o) {
    top.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    $('use', burger).setAttribute('href', o ? '#i-close' : '#i-menu'); document.body.style.overflow = o ? 'hidden' : '';
  };
  burger.addEventListener('click', function () { menu(!top.classList.contains('open')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  /* ---------------------------------------------------------- lettering */
  var split = function (el, byWord) {
    if (el.dataset.done) return $$('.ch', el);
    el.dataset.done = 1;
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) return walk(n);
        if (n.nodeType !== 3 || !n.data.trim()) return;
        var f = document.createDocumentFragment();
        n.data.split(/(\s+)/).forEach(function (w) {
          if (!w.trim()) { if (w) f.appendChild(document.createTextNode(' ')); return; }
          var box = document.createElement('span'); box.className = 'wd'; box.setAttribute('aria-hidden', 'true');
          (byWord ? [w] : Array.from(w)).forEach(function (c) { var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; box.appendChild(s); });
          f.appendChild(box);
        });
        node.replaceChild(f, n);
      });
    };
    var label = el.textContent.replace(/\s+/g, ' ').trim();
    walk(el); el.setAttribute('aria-label', label); if (!/^H\d$/.test(el.tagName)) el.setAttribute('role', 'text');
    return $$('.ch', el);
  };

  /* ---------------------------------------------------------- the scene */
  var K = function (p, at, v) {
    if (p <= at[0]) return v[0];
    for (var i = 1; i < at.length; i++) if (p <= at[i]) return v[i - 1] + (v[i] - v[i - 1]) * (p - at[i - 1]) / (at[i] - at[i - 1]);
    return v[v.length - 1];
  };
  if (stage) (function () {
    var q = function (s) { return $(s, stage); }, qa = function (s) { return $$(s, stage); };
    var set = function (els, o) { (els.length === undefined ? [els] : els).forEach(function (e) { if (e) { e.style.opacity = o; } }); };
    var L = {
      day: q('.s-day'), dusk: q('.s-dusk'), night: q('.s-night'), stars: q('.stars'), red: q('.sun.red'), pale: q('.sun.pale'),
      rdk: q('.range .dk'), rwm: q('.range .wm'), hdk: q('.hills .dk'), ha: q('.haze .a'), hb: q('.haze .b'), hc: q('.haze .c'),
      shade: q('.shade'), fdk: q('.front .dk'), rig: q('.rig.dk'), wb: q('.rig.dk .brand'), wdk: qa('.wh.dk'), beam: q('.beam'), lamp: q('.lamp'), mk: qa('.mk')
    };
    var paint = function (p) {
      set(L.day, K(p, [.12, .3], [0, 1])); set(L.dusk, K(p, [.44, .62], [0, 1])); set(L.night, K(p, [.7, .86], [0, 1]));
      set(L.stars, K(p, [0, .12, .74, .9], [.5, 0, 0, 1]));
      var dayless = K(p, [0, .1, .28, .46, .62, .74, .88], [.82, .74, 0, 0, .18, .5, .93]);
      set(L.rdk, dayless); set(L.hdk, Math.min(1, dayless + .06)); set(L.rwm, K(p, [0, .24, .44, .62, .74, .86], [.75, 0, 0, .95, .8, 0]));
      set(L.ha, K(p, [0, .24, .44, .62, .84], [.95, .1, 0, .9, 0])); set(L.hb, K(p, [.12, .32, .46, .6], [0, .95, .8, 0])); set(L.hc, K(p, [.7, .88], [0, .9]));
      set(L.shade, K(p, [0, .28, .46, .66, .88], [.5, 0, 0, .3, .8])); set(L.fdk, K(p, [0, .28, .46, .66, .88], [.62, 0, 0, .3, .96]));
      var dim = K(p, [0, .26, .46, .64, .88], [.36, 0, 0, .14, .92]);
      set(L.rig, dim); set(L.wb, K(dim, [.5, .9], [0, .9])); set(L.wdk, dim * .55);
      var on = K(p, [0, .16, .28, .56, .72, .86], [.75, .5, 0, 0, .7, 1]);
      set(L.beam, on * .9); set(L.lamp, on); set(L.mk, on);
      // the red sun climbs, bleaches, comes down red again
var n = innerWidth <= 900, x = K(p, [0, .24, .46, .64, .82], n ? [0, innerWidth < 621 ? -16 : -12, innerWidth < 621 ? -16 : -12, 18, 26] : [0, 8, 8, 20, 26]), y = K(p, [0, .24, .46, .66, .8], [-9, -46, -46, -7, 46]), s = K(p, [0, .22, .46, .64], n ? [1, .25, .25, .92] : [1, .32, .32, .92]);
      var tr = 'translate(' + x + 'vw,' + y + 'vh) scale(' + s + ')';
      L.red.style.transform = tr; L.pale.style.transform = tr; set(L.pale, K(p, [.12, .28, .46, .58], [0, 1, 1, 0]));
    };

    var movers = [], truck = q('.truck'), wheels = qa('.wh:not(.dk)'), wr = 1;
    var measure = function () {
      movers = qa('.run').map(function (r) {
        var im = r.querySelectorAll('img');
        // enough copies to cover a full loop on any screen
        if (im.length && im[0].offsetWidth) for (var guard = 0; r.children.length * im[0].offsetWidth < im[0].offsetWidth * 2 + innerWidth + 40 && guard < 12; guard++) { r.appendChild(im[0].cloneNode()); r.appendChild(im[1].cloneNode()); }
        return { r: r, k: +r.parentNode.dataset.k || +r.dataset.k, w: im.length ? im[2].offsetLeft - im[0].offsetLeft : +r.dataset.w };
      });
      wr = wheels[0] ? wheels[0].offsetWidth / 2 : 40;
    };
    measure(); addEventListener('load', measure); addEventListener('resize', measure);

    var dist = 0, v = 0, extra = 0, seen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(stage);
    var frame = function (dt) {
      if (!seen) return;
      var vh = innerHeight / 100;
      v += (62 * vh + extra - v) * Math.min(1, dt * 4); dist += v * dt; extra *= Math.pow(.04, dt);
      movers.forEach(function (m) { if (m.w) m.r.style.transform = 'translate3d(' + -((dist * m.k) % m.w) + 'px,0,0)'; });
      var a = dist / wr * 57.3;
      wheels.forEach(function (w) { w.style.transform = 'rotate(' + a % 360 + 'deg)'; });
      q('.body').style.transform = 'translateY(' + Math.sin(dist / 61) * .05 * vh * 1.6 + 'px)';
    };

    var fixed = stage.dataset.p;
    if (G && !calm) stage.classList.add('live');
    if (!G || calm) { paint(fixed === undefined ? .04 : +fixed); return; }
    G.ticker.add(function (t, ms) { frame(Math.min(ms, 60) / 1000); });

    // the truck pulls in
    G.set(truck, { x: -innerWidth * 1.25 });
    G.to(truck, { x: 0, duration: 2.5, ease: 'power3.out', delay: .15 });

    var letters = function (el) { return split(el); };
    if (fixed !== undefined) {
      paint(+fixed);
      G.from(letters($('h1', stage)), { yPercent: 115, fontStretch: '62%', duration: 1.1, stagger: .028, ease: 'power4.out', delay: .15 });
      G.from($$('.copy > *', stage), { y: 40, opacity: 0, duration: .9, stagger: .12, delay: .8, ease: 'power3.out' });
      ST.create({ trigger: stage, start: 'top top', end: 'bottom top', onUpdate: function (s) { extra = Math.abs(s.getVelocity()) * .5; } });
      return;
    }

    var slides = $$('.words > *', stage), copies = $$('.copy', stage), at = [[0, .15], [.24, .43], [.51, .68], [.79, 1]];
    var clk = $('#clk'), odo = $('#odo'), cash = $('#cash'), hud = $('.hud');
    var intro = { p: 0 }, prog = 0;
    paint(0);
    var tl = G.timeline({ defaults: { ease: 'none' } });
    slides.forEach(function (s, i) {
      var c = letters(s), a = at[i][0], b = at[i][1];
      if (i) {
        tl.fromTo(c, { yPercent: 120, fontStretch: '62%' }, { yPercent: 0, fontStretch: '125%', duration: .055, stagger: .0022, ease: 'power3.out' }, a);
        tl.fromTo(copies[i], { autoAlpha: 0, x: 90 }, { autoAlpha: 1, x: 0, duration: .05, ease: 'power2.out' }, a + .035);
      }
      if (i < slides.length - 1) {
        tl.to(c, { yPercent: -120, duration: .05, stagger: .0016, ease: 'power2.in' }, b);
        tl.to(copies[i], { autoAlpha: 0, x: -90, duration: .04 }, b);
      }
    });
    tl.to({}, { duration: .001 }, 1);
    // first headline arrives by time, not by scroll
    G.from(letters(slides[0]), { yPercent: 120, fontStretch: '62%', duration: 1.25, stagger: .035, ease: 'power4.out', delay: .1, immediateRender: true });
    G.from(copies[0].children, { y: 46, opacity: 0, duration: 1, stagger: .14, delay: 1, ease: 'power3.out' });
    G.from(L.red.parentNode, { y: '34vh', duration: 2.6, ease: 'power3.out' });

    var show = function (p) {
      paint(p);
      var m = Math.round(p * 550), min = 340 + p * 780, h = Math.floor(min / 60), mm = Math.floor(min % 60 / 5) * 5;
      clk.textContent = ((h + 11) % 12 + 1) + ':' + String(mm).padStart(2, '0') + (h < 12 ? ' AM' : ' PM');
      odo.textContent = m; cash.textContent = usd(m * .7) + '–' + usd(m * .8);
      hud.style.setProperty('--p', p * 100 + '%');
    };
    ST.create({
      trigger: '.haul', start: 'top top', end: 'bottom bottom', scrub: .6, animation: tl,
      onUpdate: function (s) { extra = clamp(s.getVelocity() * .9, -innerHeight * .5, innerHeight * 4); }
    });
    G.ticker.add(function () { var p = tl.progress(); if (p !== prog) { prog = p; show(p); } });
    G.to(truck, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: '.haul', start: 'top top', end: 'bottom bottom', scrub: 1.2 } });
    show(0);
  })();

  /* ---------------------------------------------------------- bands */
  $$('.band').forEach(function (b, i) {
    if (!G || calm) return;
    var dir = i % 2 ? 1 : -1, x = 0, w = b.scrollWidth / 2, boost = 0;
    addEventListener('resize', function () { w = b.scrollWidth / 2; });
    ST.create({ trigger: b, start: 'top bottom', end: 'bottom top', onUpdate: function (s) { boost = clamp(s.getVelocity() / 9, -500, 500); } });
    G.ticker.add(function (t, ms) {
      x = (x + (110 + Math.abs(boost)) * ms / 1000) % w; boost *= .95;
      b.style.transform = 'translate3d(' + (dir < 0 ? -x : x - w) + 'px,0,0)';
    });
  });

  /* ---------------------------------------------------------- headings and blocks */
  if (G && !calm) {
    $$('[data-type]').forEach(function (h) {
      G.from(split(h), { yPercent: 118, fontStretch: '62%', duration: 1, stagger: .02, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 86%' } });
    });
    $$('[data-up]').forEach(function (g) {
      var kids = g.dataset.up === 'kids' ? Array.prototype.slice.call(g.children) : [g];
      G.from(kids, { y: 70, opacity: 0, duration: .9, stagger: .09, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 88%' } });
    });
    $$('.steps li').forEach(function (l, i) { G.from(l, { x: 120, opacity: 0, duration: .9, delay: i * .08, ease: 'power3.out', scrollTrigger: { trigger: l.parentNode, start: 'top 84%' } }); });
    $$('.duo .pic img').forEach(function (im) { G.fromTo(im, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    $$('.say p').forEach(function (p) {
      split(p, true).forEach(function (w) { w.classList.add('w'); });
      G.to($$('.w', p), { opacity: 1, stagger: .5, ease: 'none', scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 52%', scrub: .4 } });
    });
    var end = $('.end');
    if (end) {
      G.fromTo('.end .sun', { yPercent: 74, scale: .7 }, { yPercent: -30, scale: 1.05, ease: 'none', scrollTrigger: { trigger: end, start: 'top 80%', end: 'bottom bottom', scrub: .8 } });
      G.fromTo('.end .range', { yPercent: 34 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: end, start: 'top bottom', end: 'bottom bottom', scrub: true } });
      G.fromTo('.end .pines', { yPercent: 80 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: end, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    }
  } else $$('.say p').forEach(function (p) { p.style.opacity = 1; });

  /* ---------------------------------------------------------- pay dial */
  var roll = function (el, text) {
    if (el.dataset.t && el.dataset.t.length === text.length) {
      Array.from(text).forEach(function (c, i) { var s = el.children[i].firstChild; if (/\d/.test(c)) s.style.transform = 'translateY(' + -c + 'em)'; });
    } else {
      el.textContent = '';
      Array.from(text).forEach(function (c) {
        var b = document.createElement('span'), s = document.createElement('span'); b.className = 'roll'; b.setAttribute('aria-hidden', 'true');
        if (/\d/.test(c)) { for (var d = 0; d < 10; d++) { var e = document.createElement('em'); e.textContent = d; s.appendChild(e); } s.style.transform = 'translateY(' + -c + 'em)'; } else s.textContent = c;
        b.appendChild(s); el.appendChild(b);
      });
    }
    el.dataset.t = text; el.setAttribute('aria-label', text);
  };
  var miles = $('#miles');
  if (miles) (function () {
    var needle = $('.needle'), arc = $('.sweep'), dial = $('.dial'), len = arc.getTotalLength(), n = { v: +miles.value };
    arc.style.strokeDasharray = len;
    var draw = function () { var f = n.v / 3500; needle.style.transform = 'rotate(' + (-120 + f * 240) + 'deg)'; arc.style.strokeDashoffset = len * (1 - f); };
    var calc = function () {
      var m = +miles.value; miles.style.setProperty('--p', m / 35 + '%'); $('#miles-out').textContent = m.toLocaleString('en-US');
      roll($('#low'), usd(m * .7)); roll($('#high'), usd(m * .8));
      miles.setAttribute('aria-valuetext', m.toLocaleString('en-US') + ' miles, ' + usd(m * .7) + ' to ' + usd(m * .8));
      if (G && !calm) G.to(n, { v: m, duration: .6, ease: 'back.out(1.6)', onUpdate: draw, overwrite: true }); else { n.v = m; draw(); }
    };
    miles.addEventListener('input', calc); calc();
    var aim = function (e) {
      var r = dial.getBoundingClientRect(), a = Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height * .5 - e.clientY) * 57.3;
      miles.value = clamp((a + 120) / 240, 0, 1) * 3500; calc();
    };
    dial.addEventListener('pointerdown', function (e) { dial.setPointerCapture(e.pointerId); aim(e); });
    dial.addEventListener('pointermove', function (e) { if (e.buttons) aim(e); });
    if (G && !calm) ST.create({ trigger: dial, start: 'top 72%', once: true, onEnter: function () { G.timeline({ onUpdate: draw }).fromTo(n, { v: 0 }, { v: 3500, duration: .9, ease: 'power2.inOut' }).to(n, { v: +miles.value, duration: 1.1, ease: 'elastic.out(1,.6)' }); } });
  })();

  /* ---------------------------------------------------------- lanes */
  var map = $('.map');
  if (map) (function () {
    var cs = $$('.c', map), bs = $$('.towns button'), hot = $('.hot', map), dot = $('.rolling', map), nx = $('.nx'), i = -1, timer, anim;
    var go = function (k, by) {
      i = k; var c = cs[k], d = $('.arc[data-i="' + k + '"]', map).getAttribute('d'), m = +c.dataset.m;
      cs.forEach(function (e, j) { e.classList.toggle('on', j === k); }); bs.forEach(function (e, j) { e.setAttribute('aria-pressed', j === k); });
      hot.setAttribute('d', d); var len = hot.getTotalLength();
      roll($('#lm'), m.toLocaleString('en-US')); roll($('#ll'), usd(m * .7)); roll($('#lh'), usd(m * .8));
      nx.textContent = c.dataset.n.split(',')[0]; delete nx.dataset.done;
      if (!G || calm) { hot.style.strokeDasharray = 'none'; return; }
      G.from(split(nx), { yPercent: 115, fontStretch: '62%', duration: .7, stagger: .03, ease: 'power4.out' });
      if (anim) anim.kill(); var o = { f: 0 };
      hot.style.strokeDasharray = len; anim = G.to(o, { f: 1, duration: 1.7, ease: 'power2.inOut', onUpdate: function () { hot.style.strokeDashoffset = len * (1 - o.f); var p = hot.getPointAtLength(len * o.f); dot.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ')'); } });
      clearTimeout(timer); timer = setTimeout(function () { go((i + 1) % cs.length); }, by ? 9000 : 3600);
    };
    cs.forEach(function (c, k) { c.addEventListener('click', function () { go(k, 1); }); });
    bs.forEach(function (b, k) { b.addEventListener('click', function () { go(k, 1); }); });
    if (!G || calm) { go(0, 1); return; }
    ST.create({ trigger: map, start: 'top 75%', once: true, onEnter: function () { G.from('.map .arc', { strokeDasharray: 1200, strokeDashoffset: 1200, duration: 1.6, stagger: .06, ease: 'power2.out' }); go(0); } });
    nx.textContent = cs[0].dataset.n.split(',')[0];
  })();

  /* ---------------------------------------------------------- plate */
  var plate = $('.plate');
  if (plate && fine && !calm && G) {
    var box = plate.parentNode;
    box.addEventListener('pointermove', function (e) {
      var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      G.to(plate, { rotateY: x * 22, rotateX: -y * 16, duration: .6, '--sx': x * 130 + '%' });
    });
    box.addEventListener('pointerleave', function () { G.to(plate, { rotateY: 0, rotateX: 0, duration: 1, ease: 'elastic.out(1,.5)', '--sx': '-60%' }); });
  }
  if (plate && G && !calm) G.fromTo(plate, { '--sx': '-70%' }, { '--sx': '70%', duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: plate, start: 'top 70%' } });
  $$('.copyb').forEach(function (b) {
    b.addEventListener('click', function () {
      var u = $('use', b), ok = function () { u.setAttribute('href', '#i-check'); b.setAttribute('aria-label', 'Copied'); setTimeout(function () { u.setAttribute('href', '#i-copy'); b.setAttribute('aria-label', b.dataset.label); }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(ok, function () {});
    });
  });

  /* ---------------------------------------------------------- forms */
  var MAIL = 'admin@mbhlogisticsllc.com';
  $$('form.sheet').forEach(function (f) {
    var role = /role=owner/.test(location.search) && $('[name=role][value="Owner-operator"]', f);
    if (role) role.checked = true;
    var sync = function () {
      var o = $('[name=role]:checked', f);
      $$('[data-owner]', f).forEach(function (c) {
        c.hidden = !(o && o.value === 'Owner-operator');
        $$('input,select', c).forEach(function (i) { i.disabled = c.hidden; });
      });
    };
    f.addEventListener('change', sync);
    sync();
    $$('input[type=date]', f).forEach(function (i) {
      var d = new Date();
      i.min = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    });

    var problem = function (i) {
      var v = i.value.trim();
      if (i.required && !v) return i.dataset.need || 'Fill this in';
      if (v && i.type === 'tel' && v.replace(/\D/g, '').length < 10) return 'Use a 10-digit phone number';
      if (v && i.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) return 'Check the email address';
      return '';
    };
    var mark = function (i) {
      var c = i.closest('.cell'), msg = problem(i), e = $('.err', c);
      c.classList.toggle('bad', !!msg);
      i.setAttribute('aria-invalid', !!msg);
      if (!e && msg) { e = document.createElement('p'); e.className = 'err'; e.id = i.id + '-err'; c.appendChild(e); i.setAttribute('aria-describedby', e.id); }
      if (e) { e.textContent = msg; e.hidden = !msg; }
      return !msg;
    };
    var fields = function () { return $$('input:not([type=radio]),select,textarea', f).filter(function (i) { return !i.disabled && i.name !== 'website'; }); };
    f.addEventListener('focusout', function (e) { if (e.target.closest('.cell') && e.target.type !== 'radio' && e.target.value) mark(e.target); });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = fields().filter(function (i) { return !mark(i); });
      if (bad.length) { bad[0].focus(); return; }
      var data = {};
      new FormData(f).forEach(function (v, k) { if (String(v).trim()) data[k] = String(v).trim(); });
      var btn = $('[type=submit]', f), label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Sending';
      var finish = function (ok) {
        btn.disabled = false; btn.textContent = label;
        var box = $('.done', f);
        $$('.cells,.end-row', f).forEach(function (n) { n.hidden = true; });
        box.hidden = false;
        if (ok) {
          $('.ok', box).hidden = false;
        } else {
          var body = Object.keys(data).filter(function (k) { return k !== 'website'; }).map(function (k) { return k + ': ' + data[k]; }).join('\n');
          $('.no', box).hidden = false;
          $('.no .btn', box).href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(f.dataset.subject) + '&body=' + encodeURIComponent(body);
        }
        box.focus();
      };
      if (location.protocol === 'file:') return finish(false);
      fetch('api/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ form: f.dataset.subject, data: data }) })
        .then(function (r) { finish(r.ok); }, function () { finish(false); });
    });
    var again = $('.again', f);
    if (again) again.addEventListener('click', function () {
      $$('.cells,.end-row', f).forEach(function (n) { n.hidden = false; });
      $$('.done,.done .ok,.done .no', f).forEach(function (n) { n.hidden = true; });
    });
  });
  addEventListener('load', function () { if (ST) ST.refresh(); });
})();
