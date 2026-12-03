/* Choi Consulting - site behaviour: mobile menu, smooth scroll, legal dialogs */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var scrollBehaviour = reduceMotion ? 'auto' : 'smooth';

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function isMenuOpen() {
    return !!toggle && toggle.getAttribute('aria-expanded') === 'true';
  }

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    var label = toggle.querySelector('[data-menu-label]');
    if (label) label.textContent = open ? 'Close menu' : 'Open menu';
    menu.classList.toggle('hidden', !open);
    var iconOpen = toggle.querySelector('[data-icon="open"]');
    var iconClose = toggle.querySelector('[data-icon="close"]');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(!isMenuOpen());
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isMenuOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768 && isMenuOpen()) setMenu(false);
    });
  }

  /* ---------- Smooth scroll for in-page links ---------- */
  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;

    var id = link.getAttribute('href').slice(1);
    if (!id) return;

    var target = id === 'top' ? document.body : document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    setMenu(false);

    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: scrollBehaviour });
    } else {
      target.scrollIntoView({ behavior: scrollBehaviour, block: 'start' });
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      try {
        target.focus({ preventScroll: true });
      } catch (err) {
        target.focus();
      }
    }

    if (window.history && window.history.pushState) {
      window.history.pushState(null, '', '#' + id);
    }
  });

  /* ---------- Legal dialogs (Privacy Policy, Terms of Service) ---------- */
  var lastTrigger = null;
  var root = document.documentElement;

  function afterClose() {
    root.classList.remove('modal-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    lastTrigger = null;
  }

  function openModal(id, trigger) {
    var dlg = document.getElementById(id);
    if (!dlg) return;
    lastTrigger = trigger || document.activeElement;
    setMenu(false);
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
    root.classList.add('modal-open');
    var closeBtn = dlg.querySelector('[data-modal-close]');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(dlg) {
    if (typeof dlg.close === 'function') {
      dlg.close();
    } else {
      dlg.removeAttribute('open');
      afterClose();
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-modal-open]'), function (btn) {
    btn.addEventListener('click', function () {
      openModal(btn.getAttribute('data-modal-open'), btn);
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('dialog'), function (dlg) {
    dlg.addEventListener('close', afterClose);

    // Clicking the dimmed backdrop closes the dialog
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) closeModal(dlg);
    });

    Array.prototype.forEach.call(dlg.querySelectorAll('[data-modal-close]'), function (btn) {
      btn.addEventListener('click', function () {
        closeModal(dlg);
      });
    });
  });

  // Fallback Esc handling for browsers without native <dialog>
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    Array.prototype.forEach.call(document.querySelectorAll('dialog[open]'), function (dlg) {
      if (typeof dlg.close !== 'function') closeModal(dlg);
    });
  });

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
