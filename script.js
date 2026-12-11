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
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  doc.addEventListener('click', function (e) { if (!e.target.closest('.topbar')) setMenu(false); });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  window.matchMedia('(min-width:801px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });

  /* ---------- Theme toggle (first paint is handled by the inline script in <head>) ---------- */
  var themeBtn = doc.getElementById('themeBtn');
  if (themeBtn) {
    var themeMeta = doc.querySelector('meta[name="theme-color"]');
    var savedTheme = function () { try { return localStorage.getItem('theme'); } catch (e) { return null; } };
    var current = root.getAttribute('data-theme');
    var syncTheme = function () {
      themeBtn.setAttribute('aria-pressed', String(current === 'dark'));
      if (themeMeta) themeMeta.setAttribute('content', getComputedStyle(root).getPropertyValue('--paper').trim());
    };
    var applyTheme = function (theme) {
      current = theme;
      var swap = function () { root.setAttribute('data-theme', theme); syncTheme(); };
      if (reduce.matches) { swap(); }
      else if (doc.startViewTransition) { doc.startViewTransition(swap); } /* one snapshot cross-fade, animated off the main thread */
      else {
        root.classList.add('theme-anim');
        clearTimeout(applyTheme.timer);
        applyTheme.timer = setTimeout(function () { root.classList.remove('theme-anim'); }, 260);
        swap();
      }
    };
    themeBtn.addEventListener('click', function () {
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
    /* with no saved choice, keep following the device setting */
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (!savedTheme()) applyTheme(e.matches ? 'dark' : 'light');
    });
    syncTheme();
  }

  /* ---------- Scroll: header state, progress bar, subtle parallax ---------- */
  var topbar = doc.getElementById('topbar');
  var parallax = doc.querySelector('.portrait picture');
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
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 80 + 'ms');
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
            '<object data="sertifikat.pdf#view=FitH" type="application/pdf" aria-label="' + t('cert.previewLabel', 'Pratinjau sertifikat (PDF)') + '">' +
            '<div class="cert-fallback"><p>' + t('cert.noPreview', 'Pratinjau PDF tidak didukung di browser ini.') + '</p>' +
            '<a class="btn btn-primary" href="sertifikat.pdf" target="_blank" rel="noopener">' + t('cert.open', 'Buka sertifikat ↗') + '</a></div></object>';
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
