(function () {
  var doc = document, root = doc.documentElement;
  root.classList.add('js');

  /* Translations come from i18n.js (loaded first); the second argument is the Indonesian fallback */
  var t = (window.i18n && window.i18n.t) || function (key, fallback) { return fallback; };

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Mobile menu ---------- */
  var menuBtn = doc.getElementById('menuBtn');
  var nav = doc.getElementById('navlinks');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? t('nav.menuClose', 'Tutup menu navigasi') : t('nav.menuOpen', 'Buka menu navigasi'));
  }
  doc.addEventListener('i18n:change', function () { setMenu(nav.classList.contains('open')); });

  /* ---------- Text scramble on manual language change (visible headlines only) ---------- */
  var SCR_UPPER = 'ABCDEFGHKLMNPRSTUVXYZ';
  var SCR_LOWER = 'abcdefghkmnoprstuvxyz';
  var SCR_STEP_MS = 52;
  var scrambleNodes = Array.prototype.slice.call(
    doc.querySelectorAll('.hero [data-i18n="hero.eyebrow"], .hero [data-i18n="hero.greet"], main .kicker[data-i18n], main h2[data-i18n]')
  );
  var leadEl = doc.querySelector('.hero [data-i18n="hero.lead"]');
  var leadAnim = null;
  var activeScrambles = [];
  var scrambleRaf = 0;

  function pickGlyph(refChar, upperOnly) {
    var pool = (upperOnly || (refChar >= 'A' && refChar <= 'Z')) ? SCR_UPPER : SCR_LOWER;
    return pool.charAt(Math.floor(Math.random() * pool.length));
  }

  function isWordChar(ch) {
    return (ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9');
  }

  function finishScramble(item, commit) {
    var el = item.el;
    if (item.lockHeight) el.style.minHeight = '';
    if (item.lockInline) {
      el.style.display = '';
      el.style.width = '';
      el.style.whiteSpace = '';
    }
    if (item.addedAria) el.removeAttribute('aria-label');
    if (commit) el.textContent = item.toText;
  }

  function cancelScrambles(commit) {
    if (scrambleRaf) { cancelAnimationFrame(scrambleRaf); scrambleRaf = 0; }
    for (var i = 0; i < activeScrambles.length; i++) finishScramble(activeScrambles[i], commit);
    activeScrambles.length = 0;
    if (leadAnim) { leadAnim.cancel(); leadAnim = null; }
  }

  function stepScrambles(now) {
    scrambleRaf = 0;
    var i = activeScrambles.length;
    while (i--) {
      var item = activeScrambles[i];
      var raw = (now - item.start) / item.dur;
      if (raw >= 1) {
        finishScramble(item, true);
        activeScrambles.splice(i, 1);
        continue;
      }
      var eased = 1 - Math.pow(1 - raw, 2.65);
      var toSeg = item.toSeg;
      var locked = Math.floor(eased * toSeg.length);
      if (locked === item.lastLocked && now - item.lastTick < SCR_STEP_MS) continue;
      item.lastLocked = locked;
      item.lastTick = now;

      var visLen = Math.round(item.fromLen + (toSeg.length - item.fromLen) * eased);
      var trailEnd = Math.min(visLen, locked + item.trail);
      var frontier = '';
      for (var j = locked; j < trailEnd; j++) {
        var ch = toSeg.charAt(j) || item.fromSeg.charAt(j);
        frontier += isWordChar(ch) ? pickGlyph(ch, item.upperOnly) : ch;
      }
      item.settledNode.nodeValue = item.prefix + toSeg.slice(0, locked);
      item.glyphNode.nodeValue = frontier;
    }
    if (activeScrambles.length) scrambleRaf = requestAnimationFrame(stepScrambles);
  }

  doc.addEventListener('i18n:change', function (e) {
    var d = e.detail;
    if (!d || !d.prev || d.prev === d.lang) return;
    cancelScrambles(false);
    if (!d.user || reduce.matches) return;
    var dicts = window.i18n && window.i18n.dictionaries;
    if (!dicts || !dicts[d.prev] || !dicts[d.lang]) return;

    var vh = window.innerHeight || root.clientHeight;
    var pending = [];
    var i;
    /* Batch all layout reads before mutating the DOM to prevent forced reflows */
    for (i = 0; i < scrambleNodes.length; i++) {
      var el = scrambleNodes[i];
      var key = el.getAttribute('data-i18n');
      var fromText = dicts[d.prev][key];
      var toText = dicts[d.lang][key];
      if (!fromText || !toText || fromText === toText) continue;
      var rect = el.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= vh || rect.height <= 0) continue;
      var isEyebrow = key === 'hero.eyebrow';
      pending.push({
        el: el,
        fromText: fromText,
        toText: toText,
        rect: rect,
        isEyebrow: isEyebrow,
        upperOnly: isEyebrow || el.classList.contains('kicker')
      });
    }
    var leadRect = (leadEl && typeof leadEl.animate === 'function') ? leadEl.getBoundingClientRect() : null;

    var start = performance.now();
    for (i = 0; i < pending.length; i++) {
      var p = pending[i];
      var minLen = Math.min(p.fromText.length, p.toText.length);
      var diffAt = 0;
      while (diffAt < minLen && p.fromText.charAt(diffAt) === p.toText.charAt(diffAt)) diffAt++;
      var prefixEnd = diffAt > 0 ? p.fromText.lastIndexOf(' ', diffAt - 1) + 1 : 0;
      var prefix = p.toText.slice(0, prefixEnd);
      var fromSeg = p.fromText.slice(prefixEnd);
      var toSeg = p.toText.slice(prefixEnd);

      var lockHeight = !p.isEyebrow;
      var lockInline = p.isEyebrow && p.rect.height < 28;
      if (lockHeight) p.el.style.minHeight = p.rect.height.toFixed(1) + 'px';
      if (lockInline) {
        p.el.style.display = 'inline-block';
        p.el.style.width = Math.ceil(p.rect.width) + 'px';
        p.el.style.whiteSpace = 'nowrap';
      }
      var addedAria = p.el.getAttribute('aria-hidden') !== 'true' && !p.el.hasAttribute('aria-label');
      if (addedAria) p.el.setAttribute('aria-label', p.toText);

      var settledNode = doc.createTextNode(prefix);
      var glyphSpan = doc.createElement('span');
      glyphSpan.className = 'scr-glyph';
      glyphSpan.setAttribute('aria-hidden', 'true');
      var glyphNode = doc.createTextNode('');
      glyphSpan.appendChild(glyphNode);

      p.el.textContent = '';
      p.el.appendChild(settledNode);
      p.el.appendChild(glyphSpan);

      var dur = Math.min(680, Math.max(490, 400 + toSeg.length * 15));
      activeScrambles.push({
        el: p.el,
        toText: p.toText,
        prefix: prefix,
        fromSeg: fromSeg,
        fromLen: fromSeg.length,
        toSeg: toSeg,
        upperOnly: p.upperOnly,
        trail: Math.min(4, Math.max(2, Math.ceil(toSeg.length * 0.35))),
        dur: dur,
        start: start,
        lastTick: -SCR_STEP_MS,
        lastLocked: -1,
        lockHeight: lockHeight,
        lockInline: lockInline,
        addedAria: addedAria,
        settledNode: settledNode,
        glyphNode: glyphNode
      });
    }

    if (activeScrambles.length) {
      stepScrambles(start);
    }

    if (leadRect && leadRect.bottom > 0 && leadRect.top < vh) {
      leadAnim = leadEl.animate([{ opacity: 0.38 }, { opacity: 1 }], { duration: 400, easing: 'cubic-bezier(.19,1,.22,1)' });
      leadAnim.onfinish = leadAnim.oncancel = function () { leadAnim = null; };
    }
  });
  reduce.addEventListener('change', function (e) { if (e.matches) cancelScrambles(true); });
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  doc.addEventListener('click', function (e) { if (!e.target.closest('.topbar')) setMenu(false); });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  window.matchMedia('(min-width:801px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });

  /* ---------- Theme toggle: direct live Ink-in-Water reveal (no blocking curtain) ---------- */
  var themeBtn = doc.getElementById('themeBtn');
  if (themeBtn) {
    var INK_DUR = 1880;
    var SVG_NS = 'http://www.w3.org/2000/svg';
    var themeMeta = doc.querySelector('meta[name="theme-color"]');
    var savedTheme = function () { try { return localStorage.getItem('theme'); } catch (e) { return null; } };
    var current = root.getAttribute('data-theme');
    var activeVt = null;
    var holdAnim = null;
    var inkRaf = 0;
    var fadeTimer = 0;
    var maskSvg = null;
    var inkSeq = 0;
    var inkSeed = 2;

    var svgEl = function (tag, attrs) {
      var el = doc.createElementNS(SVG_NS, tag);
      for (var k in attrs) el.setAttribute(k, attrs[k]);
      return el;
    };
    var syncTheme = function () {
      themeBtn.setAttribute('aria-pressed', String(current === 'dark'));
      if (themeMeta) themeMeta.setAttribute('content', getComputedStyle(root).getPropertyValue('--paper').trim());
    };
    var clearInkMask = function () {
      if (inkRaf) { cancelAnimationFrame(inkRaf); inkRaf = 0; }
      if (holdAnim) { holdAnim.cancel(); holdAnim = null; }
      clearTimeout(fadeTimer);
      if (maskSvg && maskSvg.parentNode) maskSvg.parentNode.removeChild(maskSvg);
      maskSvg = null;
      root.classList.remove('theme-vt', 'theme-vt-light', 'theme-fade');
    };
    var stopActiveTransition = function () {
      if (activeVt) {
        var prev = activeVt;
        activeVt = null;
        try { prev.skipTransition(); } catch (e) {}
      }
      clearInkMask();
    };
    var getToggleOrigin = function () {
      var vw = Math.max(window.innerWidth || 0, root.clientWidth || 0);
      var vh = Math.max(window.innerHeight || 0, root.clientHeight || 0);
      var r = themeBtn.getBoundingClientRect();
      var visible = r.width > 0 && r.height > 0;
      var x = visible ? r.left + r.width / 2 : vw / 2;
      var y = visible ? r.top + r.height / 2 : vh / 2;
      var farX = x > vw / 2 ? 0 : vw;
      var farY = y > vh / 2 ? 0 : vh;
      var angle = Math.atan2(farY - y, farX - x) * (180 / Math.PI);
      var maxR = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));
      return { x: x, y: y, vw: vw, vh: vh, maxR: maxR, angle: angle };
    };
    var buildInkMask = function (o, seed) {
      var maxDim = Math.max(o.vw, o.vh, 320);
      var pad = Math.round(maxDim * 0.34);
      var bf = (5.4 / maxDim).toFixed(5);
      var svg = svgEl('svg', { class: 'ink-mask-defs', width: '0', height: '0', 'aria-hidden': 'true' });
      var defs = svgEl('defs', {});

      var filter = svgEl('filter', {
        id: 'inkRevealFilter',
        filterUnits: 'userSpaceOnUse',
        x: String(-pad),
        y: String(-pad),
        width: String(o.vw + pad * 2),
        height: String(o.vh + pad * 2),
        'color-interpolation-filters': 'sRGB'
      });
      filter.appendChild(svgEl('feTurbulence', {
        type: 'fractalNoise',
        baseFrequency: bf + ' ' + (Number(bf) * 1.12).toFixed(5),
        numOctaves: '3',
        seed: String(seed),
        result: 'noise'
      }));
      var disp = svgEl('feDisplacementMap', {
        in: 'SourceGraphic',
        in2: 'noise',
        scale: '0',
        xChannelSelector: 'R',
        yChannelSelector: 'G'
      });
      filter.appendChild(disp);
      defs.appendChild(filter);

      var makeGrad = function (id, stops) {
        var g = svgEl('radialGradient', { id: id });
        for (var i = 0; i < stops.length; i++) {
          g.appendChild(svgEl('stop', { offset: stops[i][0], 'stop-color': '#ffffff', 'stop-opacity': stops[i][1] }));
        }
        return g;
      };
      /* Overlapping transparent-white radial gradients diffuse smoothly without hard dark banding seams */
      defs.appendChild(makeGrad('inkGradVeil', [['0%', '0.88'], ['48%', '0.54'], ['78%', '0.18'], ['100%', '0']]));
      defs.appendChild(makeGrad('inkGradPlume', [['0%', '1'], ['52%', '0.86'], ['80%', '0.32'], ['100%', '0']]));
      defs.appendChild(makeGrad('inkGradCore', [['0%', '1'], ['72%', '1'], ['90%', '0.52'], ['100%', '0']]));

      var mask = svgEl('mask', {
        id: 'inkRevealMask',
        maskUnits: 'userSpaceOnUse',
        maskContentUnits: 'userSpaceOnUse',
        x: '0',
        y: '0',
        width: String(o.vw),
        height: String(o.vh),
        style: 'mask-type:luminance'
      });
      mask.appendChild(svgEl('rect', { width: String(o.vw), height: String(o.vh), fill: '#000000' }));

      var group = svgEl('g', { filter: 'url(#inkRevealFilter)' });
      var ox = o.x.toFixed(1);
      var oy = o.y.toFixed(1);
      /* Two cross-angled eccentric ellipses + outer feathered veil break circular symmetry naturally */
      var veil = svgEl('circle', { cx: ox, cy: oy, r: '0', fill: 'url(#inkGradVeil)' });
      var plumeA = svgEl('ellipse', {
        cx: ox, cy: oy, rx: '0', ry: '0',
        fill: 'url(#inkGradPlume)',
        transform: 'rotate(' + (o.angle + (seed % 2 ? 16 : -14)).toFixed(1) + ' ' + ox + ' ' + oy + ')'
      });
      var plumeB = svgEl('ellipse', {
        cx: ox, cy: oy, rx: '0', ry: '0',
        fill: 'url(#inkGradPlume)',
        transform: 'rotate(' + (o.angle + (seed % 2 ? -38 : 34)).toFixed(1) + ' ' + ox + ' ' + oy + ')'
      });
      var core = svgEl('circle', { cx: ox, cy: oy, r: '0', fill: 'url(#inkGradCore)' });
      group.appendChild(veil);
      group.appendChild(plumeA);
      group.appendChild(plumeB);
      group.appendChild(core);
      mask.appendChild(group);
      defs.appendChild(mask);
      svg.appendChild(defs);
      return { svg: svg, disp: disp, veil: veil, plumeA: plumeA, plumeB: plumeB, core: core, maxDim: maxDim };
    };

    var applyTheme = function (theme) {
      if (theme === current) return;
      var seq = ++inkSeq;
      stopActiveTransition();
      current = theme;
      var swap = function () { root.setAttribute('data-theme', theme); syncTheme(); };
      if (reduce.matches || doc.hidden) { swap(); return; }

      if (typeof doc.startViewTransition === 'function') {
        var o = getToggleOrigin();
        inkSeed = (inkSeed + 3) % 23 + 1;
        var rig = buildInkMask(o, inkSeed);
        maskSvg = rig.svg;
        doc.body.appendChild(rig.svg);
        root.classList.add('theme-vt');
        if (theme === 'light') root.classList.add('theme-vt-light');

        var vt = doc.startViewTransition(swap);
        activeVt = vt;
        var peakDisp = rig.maxDim * 0.34;

        var paintMask = function (p) {
          /* Organic bloom ease: unhurried release, broad fluid glide across the viewport, imperceptible settle */
          var smoother = p * p * p * (p * (p * 6 - 15) + 10);
          var out = 1 - Math.pow(1 - p, 2.05);
          var eVeil = Math.min(1, out * 0.56 + smoother * 0.44);
          var ePlume = out * 0.44 + smoother * 0.56;
          var eCore = out * 0.34 + smoother * 0.66;
          var rVeil = o.maxR * 1.62 * eVeil;
          var rPlume = o.maxR * 1.48 * ePlume;
          var rCore = o.maxR * 1.46 * eCore;
          /* Ramp turbulence up smoothly as ink drifts off the toggle, then relax gently so all 4 corners seal */
          var rampIn = Math.min(1, p / 0.22);
          var smoothIn = rampIn * rampIn * (3 - 2 * rampIn);
          var rampOut = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;
          var smoothOut = rampOut * rampOut * (3 - 2 * rampOut);
          var dispScale = peakDisp * (0.14 + 0.86 * smoothIn) * smoothOut;

          rig.disp.setAttribute('scale', dispScale.toFixed(1));
          rig.veil.setAttribute('r', rVeil.toFixed(1));
          rig.plumeA.setAttribute('rx', (rPlume * 1.18).toFixed(1));
          rig.plumeA.setAttribute('ry', (rPlume * 0.82).toFixed(1));
          rig.plumeB.setAttribute('rx', (rPlume * 0.84).toFixed(1));
          rig.plumeB.setAttribute('ry', (rPlume * 1.12).toFixed(1));
          rig.core.setAttribute('r', rCore.toFixed(1));
        };

        vt.ready.then(function () {
          if (seq !== inkSeq) return;
          holdAnim = root.animate(
            { opacity: [1, 1] },
            { duration: INK_DUR + 160, fill: 'both', pseudoElement: '::view-transition-new(root)' }
          );
          var start = performance.now();
          var step = function (now) {
            if (seq !== inkSeq) return;
            var p = Math.min(1, (now - start) / INK_DUR);
            paintMask(p);
            if (p < 1) {
              inkRaf = requestAnimationFrame(step);
            } else {
              inkRaf = 0;
              try { vt.skipTransition(); } catch (e) {}
            }
          };
          step(start);
        }).catch(function () {});

        var finish = function () {
          if (seq !== inkSeq) return;
          activeVt = null;
          clearInkMask();
        };
        vt.finished.then(finish, finish);
        return;
      }

      /* Non-blocking cross-fade fallback for browsers without View Transitions API */
      root.classList.add('theme-fade');
      swap();
      fadeTimer = setTimeout(clearInkMask, 560);
    };

    var portraitWarmed = false;
    var warmAltPortrait = function () {
      if (portraitWarmed) return;
      portraitWarmed = true;
      var altImg = doc.querySelector(current === 'dark' ? '.portrait-light img' : '.portrait-dark img');
      if (altImg && typeof altImg.decode === 'function') altImg.decode().catch(function () {});
    };
    themeBtn.addEventListener('pointerenter', warmAltPortrait, { once: true });
    themeBtn.addEventListener('focus', warmAltPortrait, { once: true });
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(warmAltPortrait, { timeout: 2500 });
    } else {
      setTimeout(warmAltPortrait, 1200);
    }

    themeBtn.addEventListener('click', function () {
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
    reduce.addEventListener('change', function (e) { if (e.matches) { inkSeq++; stopActiveTransition(); } });
    /* with no saved choice, keep following the device setting */
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (!savedTheme()) applyTheme(e.matches ? 'dark' : 'light');
    });
    syncTheme();
  }

  /* ---------- Scroll: header state, progress bar, subtle parallax ---------- */
  var topbar = doc.getElementById('topbar');
  var parallax = doc.querySelector('.portrait');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || root.scrollTop;
      var max = root.scrollHeight - window.innerHeight;
      topbar.classList.toggle('is-scrolled', y > 8);
      topbar.style.setProperty('--p', max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);
      if (parallax && !reduce.matches && y < window.innerHeight * 1.2) {
        parallax.style.setProperty('--py', Math.min(y * 0.06, 16).toFixed(1) + 'px');
      }
      ticking = false;
    });
  }
  var navEl = doc.querySelector('.nav');
  if (navEl && window.matchMedia('(hover:hover)').matches) {
    navEl.addEventListener('pointermove', function (e) {
      var r = navEl.getBoundingClientRect();
      navEl.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
      navEl.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Hero glow/drift: pause infinite animations outside viewport ---------- */
  var heroSec = doc.querySelector('.hero');
  if (heroSec && 'IntersectionObserver' in window) {
    var heroIo = new IntersectionObserver(function (entries) {
      if (reduce.matches) return;
      heroSec.classList.toggle('is-paused', !entries[0].isIntersecting);
    }, { threshold: 0 });
    if (!reduce.matches) heroIo.observe(heroSec);
    reduce.addEventListener('change', function (e) {
      if (e.matches) { heroIo.disconnect(); heroSec.classList.remove('is-paused'); }
      else { heroIo.observe(heroSec); }
    });
  }

  /* ---------- Reveal on scroll with staggered delay ---------- */
  var items = Array.prototype.slice.call(doc.querySelectorAll('[data-reveal]'));
  items.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.hasAttribute('data-reveal'); });
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 125 + 'ms');
  });
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Active section in navigation ---------- */
  var links = {};
  Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
        var active = links[entry.target.id];
        if (active) active.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).concat('beranda').forEach(function (id) {
      var s = doc.getElementById(id);
      if (s) spy.observe(s);
    });
  }

  /* ---------- Contact box: tint + doodles on button hover/focus ---------- */
  var cbox = doc.querySelector('.contact-box');
  if (cbox) {
    Array.prototype.forEach.call(cbox.querySelectorAll('[data-fx]'), function (btn) {
      var on = function () {
        var r = cbox.getBoundingClientRect(), b = btn.getBoundingClientRect();
        cbox.style.setProperty('--hx', ((b.left + b.width / 2 - r.left) / r.width * 100).toFixed(1) + '%');
        cbox.style.setProperty('--hy', ((b.top + b.height / 2 - r.top) / r.height * 100).toFixed(1) + '%');
        cbox.setAttribute('data-hover', btn.getAttribute('data-fx'));
      };
      var off = function () { cbox.removeAttribute('data-hover'); };
      btn.addEventListener('pointerenter', on);
      btn.addEventListener('pointerleave', off);
      btn.addEventListener('focus', on);
      btn.addEventListener('blur', off);
    });
  }

  /* ---------- Keahlian: doodles follow the hovered skill ---------- */
  var skillsSec = doc.getElementById('keahlian');
  if (skillsSec) {
    var showSk = function (chip) {
      var r = skillsSec.getBoundingClientRect(), b = chip.getBoundingClientRect();
      skillsSec.style.setProperty('--hx', ((b.left + b.width / 2 - r.left) / r.width * 100).toFixed(1) + '%');
      skillsSec.style.setProperty('--hy', ((b.top + b.height / 2 - r.top) / r.height * 100).toFixed(1) + '%');
      skillsSec.setAttribute('data-hover', chip.getAttribute('data-sk'));
    };
    var hideSk = function () { skillsSec.removeAttribute('data-hover'); };
    Array.prototype.forEach.call(skillsSec.querySelectorAll('[data-sk]'), function (chip) {
      chip.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') showSk(chip); });
      chip.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') hideSk(); });
      chip.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') showSk(chip); });
    });
    doc.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' && !e.target.closest('[data-sk]')) hideSk();
    });
  }

  /* ---------- Certificate viewer (desktop: pop-up, mobile/no-JS: new tab) ---------- */
  var dlg = doc.getElementById('certDialog');
  var certBody = doc.getElementById('certBody');
  var certOpeners = doc.querySelectorAll('[data-cert-open]');
  if (dlg && typeof dlg.showModal === 'function') {
    var canEmbed = function () {
      return window.matchMedia('(min-width:801px)').matches && !window.matchMedia('(pointer:coarse)').matches;
    };
    var closeCert = function () { if (dlg.open) dlg.close(); };
    Array.prototype.forEach.call(certOpeners, function (a) {
      a.addEventListener('click', function (e) {
        if (!canEmbed()) return; /* let the link open the PDF in a new tab */
        e.preventDefault();
        if (!certBody.firstChild) {
          certBody.innerHTML =
            '<object data="assets/documents/sertifikat-kompetensi.pdf#view=FitH" type="application/pdf" aria-label="' + t('cert.previewLabel', 'Pratinjau sertifikat (PDF)') + '">' +
            '<div class="cert-fallback"><p>' + t('cert.noPreview', 'Pratinjau PDF tidak didukung di browser ini.') + '</p>' +
            '<a class="btn btn-primary" href="assets/documents/sertifikat-kompetensi.pdf" target="_blank" rel="noopener">' + t('cert.open', 'Buka sertifikat ↗') + '</a></div></object>';
        }
        dlg.showModal();
        doc.body.classList.add('modal-open');
      });
    });
    doc.getElementById('certClose').addEventListener('click', closeCert);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeCert(); });
    dlg.addEventListener('close', function () { doc.body.classList.remove('modal-open'); });
    /* the preview is built lazily with translated text: rebuild it in the new language on next open */
    doc.addEventListener('i18n:change', function () { certBody.innerHTML = ''; });
  }
})();
