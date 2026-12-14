(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  root.classList.add('js');

  var t = (window.i18n && window.i18n.t) || function (key, fallback) { return fallback; };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  var i18nHandlers = [];
  var motionHandlers = [];

  doc.addEventListener('i18n:change', function (e) {
    for (var i = 0; i < i18nHandlers.length; i++) i18nHandlers[i](e);
  });

  reduceMotion.addEventListener('change', function (e) {
    for (var i = 0; i < motionHandlers.length; i++) motionHandlers[i](e);
  });

  function onI18nChange(handler) {
    i18nHandlers.push(handler);
  }

  function onReducedMotionChange(handler) {
    motionHandlers.push(handler);
  }

  function readCssDurationMs(varName, fallback) {
    var raw = getComputedStyle(root).getPropertyValue(varName).trim();
    if (!raw) return fallback;
    var val = parseFloat(raw);
    if (!Number.isFinite(val) || val <= 0) return fallback;
    return raw.slice(-2) === 'ms' ? val : (raw.slice(-1) === 's' ? val * 1000 : val);
  }

  function setSpotlightOrigin(container, target) {
    var box = container.getBoundingClientRect();
    var item = target.getBoundingClientRect();
    if (!box.width || !box.height) return;
    container.style.setProperty('--hx', (((item.left + item.width / 2 - box.left) / box.width) * 100).toFixed(1) + '%');
    container.style.setProperty('--hy', (((item.top + item.height / 2 - box.top) / box.height) * 100).toFixed(1) + '%');
  }

  function initYear() {
    var yearEl = doc.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Navigation & glass pointer sheen ---------- */
  function initNavigation() {
    var menuBtn = doc.getElementById('menuBtn');
    var nav = doc.getElementById('navlinks');
    var navShell = doc.querySelector('.nav');

    if (menuBtn && nav) {
      var setMenu = function (open) {
        nav.classList.toggle('open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? t('nav.menuClose', 'Tutup menu navigasi') : t('nav.menuOpen', 'Buka menu navigasi'));
      };

      onI18nChange(function () { setMenu(nav.classList.contains('open')); });
      menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
      nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
      doc.addEventListener('click', function (e) { if (!e.target.closest('.topbar')) setMenu(false); });
      doc.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav.classList.contains('open')) {
          setMenu(false);
          menuBtn.focus();
        }
      });
      window.matchMedia('(min-width:801px)').addEventListener('change', function (e) {
        if (e.matches) setMenu(false);
      });
    }

    if (navShell && window.matchMedia('(hover:hover)').matches) {
      navShell.addEventListener('pointermove', function (e) {
        var r = navShell.getBoundingClientRect();
        navShell.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
        navShell.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
      });
    }
  }

  /* ---------- Text scramble on manual language switch ---------- */
  function initLanguageScramble() {
    var SCR_UPPER = 'ABCDEFGHKLMNPRSTUVXYZ';
    var SCR_LOWER = 'abcdefghkmnoprstuvxyz';
    var SCR_STEP_MS = 52;
    var MIN_DUR = 490;
    var MAX_DUR = 680;

    var scrambleNodes = Array.prototype.slice.call(
      doc.querySelectorAll('.hero [data-i18n="hero.eyebrow"], .hero [data-i18n="hero.greet"], main .kicker[data-i18n], main h2[data-i18n]')
    );
    var leadEl = doc.querySelector('.hero [data-i18n="hero.lead"]');
    var leadAnim = null;
    var activeJobs = [];
    var rafId = 0;

    function isWordChar(ch) {
      return (ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9');
    }

    function pickGlyph(refChar, upperOnly) {
      var pool = (upperOnly || (refChar >= 'A' && refChar <= 'Z')) ? SCR_UPPER : SCR_LOWER;
      return pool.charAt(Math.floor(Math.random() * pool.length));
    }

    function finishJob(job, commit) {
      var el = job.el;
      if (job.lockHeight) el.style.minHeight = '';
      if (job.lockInline) {
        el.style.display = '';
        el.style.width = '';
        el.style.whiteSpace = '';
      }
      if (job.addedAria) el.removeAttribute('aria-label');
      if (commit) el.textContent = job.toText;
    }

    function cancelScrambles(commit) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      for (var i = 0; i < activeJobs.length; i++) finishJob(activeJobs[i], commit);
      activeJobs.length = 0;
      if (leadAnim) {
        leadAnim.cancel();
        leadAnim = null;
      }
    }

    function stepScrambles(now) {
      rafId = 0;
      var i = activeJobs.length;
      while (i--) {
        var job = activeJobs[i];
        var raw = (now - job.start) / job.dur;
        if (raw >= 1) {
          finishJob(job, true);
          activeJobs.splice(i, 1);
          continue;
        }
        var eased = 1 - Math.pow(1 - raw, 2.65);
        var toSeg = job.toSeg;
        var locked = Math.floor(eased * toSeg.length);
        if (locked === job.lastLocked && now - job.lastTick < SCR_STEP_MS) continue;
        job.lastLocked = locked;
        job.lastTick = now;

        var visLen = Math.round(job.fromLen + (toSeg.length - job.fromLen) * eased);
        var trailEnd = Math.min(visLen, locked + job.trail);
        var frontier = '';
        for (var j = locked; j < trailEnd; j++) {
          var ch = toSeg.charAt(j) || job.fromSeg.charAt(j);
          frontier += isWordChar(ch) ? pickGlyph(ch, job.upperOnly) : ch;
        }
        job.settledNode.nodeValue = job.prefix + toSeg.slice(0, locked);
        job.glyphNode.nodeValue = frontier;
      }
      if (activeJobs.length) rafId = requestAnimationFrame(stepScrambles);
    }

    function collectVisibleTargets(dicts, prevLang, nextLang, vh) {
      var list = [];
      for (var i = 0; i < scrambleNodes.length; i++) {
        var el = scrambleNodes[i];
        var key = el.getAttribute('data-i18n');
        var fromText = dicts[prevLang][key];
        var toText = dicts[nextLang][key];
        if (!fromText || !toText || fromText === toText) continue;

        var rect = el.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= vh || rect.height <= 0) continue;

        var isEyebrow = key === 'hero.eyebrow';
        list.push({
          el: el,
          fromText: fromText,
          toText: toText,
          rect: rect,
          isEyebrow: isEyebrow,
          upperOnly: isEyebrow || el.classList.contains('kicker')
        });
      }
      return list;
    }

    function createScrambleJob(target, startTime) {
      var minLen = Math.min(target.fromText.length, target.toText.length);
      var diffAt = 0;
      while (diffAt < minLen && target.fromText.charAt(diffAt) === target.toText.charAt(diffAt)) diffAt++;

      var prefixEnd = diffAt > 0 ? target.fromText.lastIndexOf(' ', diffAt - 1) + 1 : 0;
      var prefix = target.toText.slice(0, prefixEnd);
      var fromSeg = target.fromText.slice(prefixEnd);
      var toSeg = target.toText.slice(prefixEnd);

      var lockHeight = !target.isEyebrow;
      var lockInline = target.isEyebrow && target.rect.height < 28;
      if (lockHeight) target.el.style.minHeight = target.rect.height.toFixed(1) + 'px';
      if (lockInline) {
        target.el.style.display = 'inline-block';
        target.el.style.width = Math.ceil(target.rect.width) + 'px';
        target.el.style.whiteSpace = 'nowrap';
      }

      var addedAria = target.el.getAttribute('aria-hidden') !== 'true' && !target.el.hasAttribute('aria-label');
      if (addedAria) target.el.setAttribute('aria-label', target.toText);

      var settledNode = doc.createTextNode(prefix);
      var glyphSpan = doc.createElement('span');
      glyphSpan.className = 'scr-glyph';
      glyphSpan.setAttribute('aria-hidden', 'true');
      var glyphNode = doc.createTextNode('');
      glyphSpan.appendChild(glyphNode);

      target.el.textContent = '';
      target.el.appendChild(settledNode);
      target.el.appendChild(glyphSpan);

      return {
        el: target.el,
        toText: target.toText,
        prefix: prefix,
        fromSeg: fromSeg,
        fromLen: fromSeg.length,
        toSeg: toSeg,
        upperOnly: target.upperOnly,
        trail: Math.min(4, Math.max(2, Math.ceil(toSeg.length * 0.35))),
        dur: Math.min(MAX_DUR, Math.max(MIN_DUR, 400 + toSeg.length * 15)),
        start: startTime,
        lastTick: -SCR_STEP_MS,
        lastLocked: -1,
        lockHeight: lockHeight,
        lockInline: lockInline,
        addedAria: addedAria,
        settledNode: settledNode,
        glyphNode: glyphNode
      };
    }

    onI18nChange(function (e) {
      var detail = e.detail;
      if (!detail || !detail.prev || detail.prev === detail.lang) return;
      cancelScrambles(false);
      if (!detail.user || reduceMotion.matches) return;

      var dicts = window.i18n && window.i18n.dictionaries;
      if (!dicts || !dicts[detail.prev] || !dicts[detail.lang]) return;

      var vh = window.innerHeight || root.clientHeight;
      var targets = collectVisibleTargets(dicts, detail.prev, detail.lang, vh);
      var leadRect = (leadEl && typeof leadEl.animate === 'function') ? leadEl.getBoundingClientRect() : null;

      var startTime = performance.now();
      for (var i = 0; i < targets.length; i++) activeJobs.push(createScrambleJob(targets[i], startTime));
      if (activeJobs.length) stepScrambles(startTime);

      if (leadRect && leadRect.bottom > 0 && leadRect.top < vh) {
        leadAnim = leadEl.animate([{ opacity: 0.38 }, { opacity: 1 }], { duration: 400, easing: 'cubic-bezier(.19,1,.22,1)' });
        leadAnim.onfinish = leadAnim.oncancel = function () { leadAnim = null; };
      }
    });

    onReducedMotionChange(function (e) {
      if (e.matches) cancelScrambles(true);
    });
  }

  /* ---------- Theme manager: 3-phase Hybrid Liquid Ink + Radial Reveal ---------- */
  function initThemeManager() {
    var themeBtn = doc.getElementById('themeBtn');
    if (!themeBtn) return;

    var revealDuration = readCssDurationMs('--theme-dur', 960);
    var FALLBACK_TIMEOUT_PAD = 150;
    var LIQUID_MASK = [
      'radial-gradient(closest-side, #000 66%, rgba(0,0,0,0.82) 79%, rgba(0,0,0,0.34) 91%, transparent 100%)',
      'radial-gradient(closest-side, #000 52%, rgba(0,0,0,0.62) 74%, rgba(0,0,0,0.20) 90%, transparent 100%)',
      'radial-gradient(closest-side, #000 50%, rgba(0,0,0,0.58) 73%, rgba(0,0,0,0.18) 90%, transparent 100%)',
      'radial-gradient(closest-side, #000 48%, rgba(0,0,0,0.56) 72%, rgba(0,0,0,0.16) 89%, transparent 100%)',
      'radial-gradient(closest-side, #000 44%, rgba(0,0,0,0.50) 70%, rgba(0,0,0,0.14) 88%, transparent 100%)',
      'radial-gradient(closest-side, #000 42%, rgba(0,0,0,0.46) 68%, rgba(0,0,0,0.12) 88%, transparent 100%)'
    ].join(', ');

    /* Timeline: Phase A Initial Expansion (~288ms), Phase B Liquid Diffusion (~403ms), Phase C Final Reveal (~269ms) */
    var REVEAL_PHASES = [
      {
        offset: 0,
        easing: 'cubic-bezier(0.38, 0.04, 0.54, 1)',
        clip: 0,
        core: 0,
        reach: 0,
        lobes: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]]
      },
      {
        offset: 0.30,
        easing: 'cubic-bezier(0.34, 0.16, 0.24, 1)',
        clip: 0.36,
        core: 0.20,
        reach: 0.06,
        lobes: [[0.27, 0.18], [0.19, 0.29], [0.25, 0.17], [0.20, 0.24], [0.23, 0.20]]
      },
      {
        offset: 0.72,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        clip: 1.18,
        core: 0.68,
        reach: 0.22,
        lobes: [[0.88, 0.56], [0.58, 0.90], [0.82, 0.54], [0.64, 0.78], [0.76, 0.66]]
      },
      {
        offset: 1,
        clip: 1.70,
        core: 1.66,
        reach: 0.22,
        lobes: [[1.62, 1.48], [1.46, 1.62], [1.58, 1.44], [1.48, 1.56], [1.56, 1.52]]
      }
    ];

    var LOBE_ANGLES = [
      { delta: 0, reachMul: 0.92 },
      { delta: -0.78, reachMul: 1.00 },
      { delta: 0.70, reachMul: 0.96 },
      { delta: -1.18, reachMul: 0.84 },
      { delta: 0.28, reachMul: 1.12 }
    ];

    var themeMeta = doc.querySelector('meta[name="theme-color"]');
    var currentTheme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    var paperCache = {};
    var isTransitioning = false;
    var activeVt = null;
    var revealAnim = null;
    var fadeEndHandler = null;
    var fadeSafetyTimer = 0;
    var pendingSystemTheme = null;
    var revealSeq = 0;

    function getSavedTheme() {
      try { return localStorage.getItem('theme'); } catch (e) { return null; }
    }

    function syncThemeControls() {
      var isDark = currentTheme === 'dark';
      themeBtn.setAttribute('aria-pressed', String(isDark));
      themeBtn.setAttribute(
        'aria-label',
        isDark ? t('nav.themeToLight', 'Aktifkan Light Mode') : t('nav.themeToDark', 'Aktifkan Dark Mode')
      );
      if (!themeMeta) return;
      if (!paperCache[currentTheme]) {
        var paper = getComputedStyle(root).getPropertyValue('--paper').trim();
        if (paper) paperCache[currentTheme] = paper;
      }
      if (paperCache[currentTheme]) themeMeta.setAttribute('content', paperCache[currentTheme]);
    }

    function commitTheme(targetTheme, persist) {
      currentTheme = targetTheme;
      root.setAttribute('data-theme', targetTheme);
      syncThemeControls();
      if (persist) {
        try { localStorage.setItem('theme', targetTheme); } catch (e) {}
      }
    }

    function clearFallbackListeners() {
      if (fadeEndHandler) {
        doc.body.removeEventListener('transitionend', fadeEndHandler);
        fadeEndHandler = null;
      }
      if (fadeSafetyTimer) {
        clearTimeout(fadeSafetyTimer);
        fadeSafetyTimer = 0;
      }
    }

    function cleanupTransition() {
      if (revealAnim) {
        try { revealAnim.cancel(); } catch (e) {}
        revealAnim = null;
      }
      clearFallbackListeners();
      activeVt = null;
      root.classList.remove('theme-vt', 'theme-vt-light', 'theme-fade');
      themeBtn.removeAttribute('data-transitioning');
      isTransitioning = false;

      if (pendingSystemTheme && pendingSystemTheme !== currentTheme && !getSavedTheme()) {
        var queued = pendingSystemTheme;
        pendingSystemTheme = null;
        requestThemeChange(queued, false);
      } else {
        pendingSystemTheme = null;
      }
    }

    function getToggleOrigin() {
      var vw = Math.max(window.innerWidth || 0, root.clientWidth || 0);
      var vh = Math.max(window.innerHeight || 0, root.clientHeight || 0);
      var r = themeBtn.getBoundingClientRect();
      var visible = r.width > 0 && r.height > 0;
      var x = visible ? r.left + r.width / 2 : vw / 2;
      var y = visible ? r.top + r.height / 2 : vh / 2;
      return {
        x: x,
        y: y,
        maxR: Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)),
        angle: Math.atan2(vh * 0.5 - y, vw * 0.5 - x)
      };
    }

    function buildRevealKeyframes(origin, toDark) {
      var ox = origin.x.toFixed(1) + 'px';
      var oy = origin.y.toFixed(1) + 'px';
      var dir = toDark ? 1 : -1;
      var R = origin.maxR;

      return REVEAL_PHASES.map(function (phase) {
        var coreR = R * phase.core;
        var pos = [(origin.x - coreR).toFixed(1) + 'px ' + (origin.y - coreR).toFixed(1) + 'px'];
        var size = [(coreR * 2).toFixed(1) + 'px ' + (coreR * 2).toFixed(1) + 'px'];

        for (var i = 0; i < LOBE_ANGLES.length; i++) {
          var cfg = LOBE_ANGLES[i];
          var theta = origin.angle + dir * cfg.delta;
          var dist = R * phase.reach * cfg.reachMul;
          var cx = origin.x + Math.cos(theta) * dist;
          var cy = origin.y + Math.sin(theta) * dist;
          var rx = R * phase.lobes[i][0];
          var ry = R * phase.lobes[i][1];
          pos.push((cx - rx).toFixed(1) + 'px ' + (cy - ry).toFixed(1) + 'px');
          size.push((rx * 2).toFixed(1) + 'px ' + (ry * 2).toFixed(1) + 'px');
        }

        var frame = {
          offset: phase.offset,
          clipPath: 'circle(' + (R * phase.clip).toFixed(1) + 'px at ' + ox + ' ' + oy + ')',
          webkitMaskImage: LIQUID_MASK,
          maskImage: LIQUID_MASK,
          webkitMaskPosition: pos.join(', '),
          maskPosition: pos.join(', '),
          webkitMaskSize: size.join(', '),
          maskSize: size.join(', ')
        };
        if (phase.easing) frame.easing = phase.easing;
        return frame;
      });
    }

    function runFallbackFade(targetTheme, persist, seq) {
      root.classList.add('theme-fade');
      commitTheme(targetTheme, persist);

      var done = function () {
        if (seq === revealSeq) cleanupTransition();
      };

      fadeEndHandler = function (e) {
        if (e.target === doc.body && e.propertyName === 'background-color') done();
      };
      doc.body.addEventListener('transitionend', fadeEndHandler);
      fadeSafetyTimer = setTimeout(done, revealDuration + FALLBACK_TIMEOUT_PAD);
    }

    function requestThemeChange(targetTheme, persist) {
      if (isTransitioning || targetTheme === currentTheme) return;

      var seq = ++revealSeq;
      isTransitioning = true;
      themeBtn.setAttribute('data-transitioning', 'true');

      if (reduceMotion.matches || doc.hidden) {
        commitTheme(targetTheme, persist);
        cleanupTransition();
        return;
      }

      if (typeof doc.startViewTransition === 'function') {
        var origin = getToggleOrigin();
        root.classList.add('theme-vt');
        if (targetTheme === 'light') root.classList.add('theme-vt-light');

        var vt;
        try {
          vt = doc.startViewTransition(function () {
            commitTheme(targetTheme, persist);
          });
        } catch (err) {
          root.classList.remove('theme-vt', 'theme-vt-light');
          runFallbackFade(targetTheme, persist, seq);
          return;
        }
        activeVt = vt;

        vt.ready.then(function () {
          if (seq !== revealSeq) return;
          revealAnim = root.animate(
            buildRevealKeyframes(origin, targetTheme === 'dark'),
            {
              duration: revealDuration,
              fill: 'both',
              pseudoElement: '::view-transition-new(root)'
            }
          );
        }).catch(function () {
          if (currentTheme !== targetTheme) commitTheme(targetTheme, persist);
        });

        var finish = function () {
          if (seq !== revealSeq) return;
          if (currentTheme !== targetTheme) commitTheme(targetTheme, persist);
          cleanupTransition();
        };
        vt.finished.then(finish, finish);
        return;
      }

      runFallbackFade(targetTheme, persist, seq);
    }

    var portraitWarmed = false;
    function warmAltPortrait() {
      if (portraitWarmed) return;
      portraitWarmed = true;
      var altImg = doc.querySelector(currentTheme === 'dark' ? '.portrait-light img' : '.portrait-dark img');
      if (altImg && typeof altImg.decode === 'function') altImg.decode().catch(function () {});
    }

    themeBtn.addEventListener('pointerenter', warmAltPortrait, { once: true });
    themeBtn.addEventListener('focus', warmAltPortrait, { once: true });
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(warmAltPortrait, { timeout: 2500 });
    } else {
      setTimeout(warmAltPortrait, 1200);
    }

    themeBtn.addEventListener('click', function () {
      requestThemeChange(currentTheme === 'dark' ? 'light' : 'dark', true);
    });

    onReducedMotionChange(function (e) {
      if (e.matches && isTransitioning) {
        revealSeq++;
        if (activeVt) {
          try { activeVt.skipTransition(); } catch (err) {}
        }
        cleanupTransition();
      }
    });

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (getSavedTheme()) return;
      var sysTheme = e.matches ? 'dark' : 'light';
      if (isTransitioning) {
        pendingSystemTheme = sysTheme;
      } else {
        requestThemeChange(sysTheme, false);
      }
    });

    onI18nChange(syncThemeControls);
    syncThemeControls();
  }

  /* ---------- Scroll state, parallax, reveal & navigation spy ---------- */
  function initScrollEffects() {
    var topbar = doc.getElementById('topbar');
    var parallax = doc.querySelector('.portrait');
    var ticking = false;

    function updateScrollUI() {
      ticking = false;
      var y = window.scrollY || root.scrollTop;
      var max = root.scrollHeight - window.innerHeight;
      if (topbar) {
        topbar.classList.toggle('is-scrolled', y > 8);
        topbar.style.setProperty('--p', max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);
      }
      if (parallax && !reduceMotion.matches && y < window.innerHeight * 1.2) {
        parallax.style.setProperty('--py', Math.min(y * 0.06, 16).toFixed(1) + 'px');
      }
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateScrollUI);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateScrollUI();

    var ambientEls = [doc.querySelector('.hero'), doc.querySelector('.contact-box')].filter(Boolean);
    if (ambientEls.length && 'IntersectionObserver' in window) {
      var ambientIo = new IntersectionObserver(function (entries) {
        if (reduceMotion.matches) return;
        entries.forEach(function (entry) {
          entry.target.classList.toggle('is-paused', !entry.isIntersecting);
        });
      }, { threshold: 0, rootMargin: '80px 0px' });

      var observeAmbient = function () {
        ambientEls.forEach(function (el) { ambientIo.observe(el); });
      };

      if (!reduceMotion.matches) observeAmbient();
      onReducedMotionChange(function (e) {
        if (e.matches) {
          ambientIo.disconnect();
          ambientEls.forEach(function (el) { el.classList.remove('is-paused'); });
        } else {
          observeAmbient();
        }
      });
    }

    var revealItems = Array.prototype.slice.call(doc.querySelectorAll('[data-reveal]'));
    revealItems.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) {
        return c.hasAttribute('data-reveal');
      });
      el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 125 + 'ms');
    });

    if ('IntersectionObserver' in window && !reduceMotion.matches) {
      var revealIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      revealItems.forEach(function (el) { revealIo.observe(el); });
    } else {
      revealItems.forEach(function (el) { el.classList.add('is-visible'); });
    }

    var nav = doc.getElementById('navlinks');
    if (nav && 'IntersectionObserver' in window) {
      var links = {};
      Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
        links[a.getAttribute('href').slice(1)] = a;
      });
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
          var active = links[entry.target.id];
          if (active) active.setAttribute('aria-current', 'true');
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(links).concat('beranda').forEach(function (id) {
        var sec = doc.getElementById(id);
        if (sec) spy.observe(sec);
      });
    }
  }

  /* ---------- Interactive doodle spotlights (Contact & Skills) ---------- */
  function initHoverSpotlights() {
    var cbox = doc.querySelector('.contact-box');
    if (cbox) {
      Array.prototype.forEach.call(cbox.querySelectorAll('[data-fx]'), function (btn) {
        var show = function () {
          setSpotlightOrigin(cbox, btn);
          cbox.setAttribute('data-hover', btn.getAttribute('data-fx'));
        };
        var hide = function () { cbox.removeAttribute('data-hover'); };
        btn.addEventListener('pointerenter', show);
        btn.addEventListener('pointerleave', hide);
        btn.addEventListener('focus', show);
        btn.addEventListener('blur', hide);
      });
    }

    var skillsSec = doc.getElementById('keahlian');
    if (skillsSec) {
      var showSkill = function (chip) {
        setSpotlightOrigin(skillsSec, chip);
        skillsSec.setAttribute('data-hover', chip.getAttribute('data-sk'));
      };
      var hideSkill = function () { skillsSec.removeAttribute('data-hover'); };
      Array.prototype.forEach.call(skillsSec.querySelectorAll('[data-sk]'), function (chip) {
        chip.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') showSkill(chip); });
        chip.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') hideSkill(); });
        chip.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') showSkill(chip); });
      });
      doc.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch' && !e.target.closest('[data-sk]')) hideSkill();
      });
    }
  }

  /* ---------- Certificate PDF preview dialog ---------- */
  function initCertificateDialog() {
    var CERT_PDF_URL = 'assets/documents/sertifikat-kompetensi.pdf';
    var dlg = doc.getElementById('certDialog');
    var certBody = doc.getElementById('certBody');
    var certClose = doc.getElementById('certClose');
    var certOpeners = doc.querySelectorAll('[data-cert-open]');
    if (!dlg || !certBody || !certClose || typeof dlg.showModal !== 'function') return;

    var lastFocused = null;
    var previewNodes = null;

    function canEmbed() {
      return window.matchMedia('(min-width:801px)').matches && !window.matchMedia('(pointer:coarse)').matches;
    }

    function ensurePreview() {
      if (!previewNodes) {
        var obj = doc.createElement('object');
        obj.setAttribute('data', CERT_PDF_URL + '#view=FitH');
        obj.setAttribute('type', 'application/pdf');

        var fallback = doc.createElement('div');
        fallback.className = 'cert-fallback';

        var msg = doc.createElement('p');
        var openLink = doc.createElement('a');
        openLink.className = 'btn btn-primary';
        openLink.href = CERT_PDF_URL;
        openLink.target = '_blank';
        openLink.rel = 'noopener';

        fallback.append(msg, openLink);
        obj.appendChild(fallback);
        previewNodes = { obj: obj, msg: msg, openLink: openLink };
      }

      previewNodes.obj.setAttribute('aria-label', t('cert.previewLabel', 'Pratinjau sertifikat (PDF)'));
      previewNodes.msg.textContent = t('cert.noPreview', 'Pratinjau PDF tidak didukung di browser ini.');
      previewNodes.openLink.textContent = t('cert.open', 'Buka sertifikat ↗');

      if (!certBody.firstChild) certBody.replaceChildren(previewNodes.obj);
    }

    function closeCert() {
      if (dlg.open) dlg.close();
    }

    Array.prototype.forEach.call(certOpeners, function (link) {
      link.addEventListener('click', function (e) {
        if (!canEmbed()) return;
        e.preventDefault();
        lastFocused = doc.activeElement instanceof HTMLElement ? doc.activeElement : link;
        ensurePreview();
        dlg.showModal();
        doc.body.classList.add('modal-open');
        certClose.focus({ preventScroll: true });
      });
    });

    certClose.addEventListener('click', closeCert);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeCert(); });
    dlg.addEventListener('close', function () {
      doc.body.classList.remove('modal-open');
      if (lastFocused && typeof lastFocused.focus === 'function' && doc.contains(lastFocused)) {
        lastFocused.focus({ preventScroll: true });
      }
      lastFocused = null;
    });
    onI18nChange(function () {
      if (dlg.open) {
        ensurePreview();
      } else {
        certBody.replaceChildren();
      }
    });
  }

  initYear();
  initNavigation();
  initLanguageScramble();
  initThemeManager();
  initScrollEffects();
  initHoverSpotlights();
  initCertificateDialog();
})();
