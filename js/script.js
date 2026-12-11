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

  /* ---------- Theme toggle: composited organic Ink Reveal ---------- */
  var themeBtn = doc.getElementById('themeBtn');
  if (themeBtn) {
    var themeMeta = doc.querySelector('meta[name="theme-color"]');
    var savedTheme = function () { try { return localStorage.getItem('theme'); } catch (e) { return null; } };
    var current = root.getAttribute('data-theme') || 'light';
    var activeVt = null;
    var transitionSeq = 0;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    var syncTheme = function () {
      themeBtn.setAttribute('aria-pressed', String(current === 'dark'));
      if (themeMeta) themeMeta.setAttribute('content', getComputedStyle(root).getPropertyValue('--paper').trim());
    };
    var clearTransition = function () {
      root.classList.remove('theme-vt', 'theme-vt-light', 'theme-fade');
      root.style.removeProperty('--ink-origin-x');
      root.style.removeProperty('--ink-origin-y');
    };
    var stopTransition = function () {
      transitionSeq++;
      if (activeVt) {
        var previous = activeVt;
        activeVt = null;
        try { previous.skipTransition(); } catch (e) {}
      }
      clearTransition();
    };
    var applyTheme = function (theme) {
      if (theme === current) return;
      stopTransition();
      var seq = transitionSeq;
      var swap = function () {
        current = theme;
        root.setAttribute('data-theme', theme);
        syncTheme();
      };

      if (reduceMotion.matches || doc.hidden) {
        swap();
        return;
      }

      if (typeof doc.startViewTransition === 'function') {
        var bounds = themeBtn.getBoundingClientRect();
        var x = bounds.width && bounds.height ? bounds.left + bounds.width / 2 : window.innerWidth / 2;
        var y = bounds.width && bounds.height ? bounds.top + bounds.height / 2 : window.innerHeight / 2;
        root.style.setProperty('--ink-origin-x', x + 'px');
        root.style.setProperty('--ink-origin-y', y + 'px');
        root.classList.add('theme-vt');
        if (theme === 'light') root.classList.add('theme-vt-light');

        var vt;
        try {
          vt = doc.startViewTransition(swap);
          activeVt = vt;
        } catch (e) {
          clearTransition();
          swap();
          return;
        }
        var finish = function () {
          if (seq !== transitionSeq) return;
          if (activeVt === vt) activeVt = null;
          clearTransition();
        };
        vt.finished.then(finish, finish);
        return;
      }

      root.classList.add('theme-fade');
      swap();
      window.setTimeout(function () {
        if (seq === transitionSeq) clearTransition();
      }, 520);
    };

    themeBtn.addEventListener('click', function () {
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });

    reduceMotion.addEventListener('change', function (e) {
      if (e.matches) {
        stopTransition();
        var preference = savedTheme();
        if (preference === 'light' || preference === 'dark') {
          current = preference;
          root.setAttribute('data-theme', current);
          syncTheme();
        }
      }
    });
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden && activeVt) {
        stopTransition();
        current = root.getAttribute('data-theme') || current;
        syncTheme();
      }
    });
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
