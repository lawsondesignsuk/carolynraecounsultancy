(function () {
  var body = document.body;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Current page highlight in the nav ---- */
  function normalise(path) {
    return (path || '').split('#')[0].split('/').pop().replace(/\.html$/, '') || 'index';
  }
  var here = normalise(window.location.pathname);

  document.querySelectorAll('.nav-list a, .mobile-menu a:not(.btn)').forEach(function (link) {
    if (normalise(link.getAttribute('href')) === here) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    }
  });

  /* ---- Mobile menu ---- */
  var hamburger = document.getElementById('hamburger');
  var mobileMenu = document.getElementById('mobileMenu');
  var closeMenu = document.getElementById('closeMenu');

  function setMenu(open) {
    if (!mobileMenu || !hamburger) return;
    mobileMenu.classList.toggle('open', open);
    body.classList.toggle('menu-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    (open ? closeMenu : hamburger).focus();
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () { setMenu(true); });
    if (closeMenu) closeMenu.addEventListener('click', function () { setMenu(false); });
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.classList.remove('open');
        body.classList.remove('menu-open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) setMenu(false);
    });
  }

  /* ---- Free-assessment pop-up: home page only, once per visit, after 12s ---- */
  var popup = document.getElementById('ctaPopup');
  if (popup && here === 'index') {
    var seen = false;
    try { seen = sessionStorage.getItem('ctaSeen') === '1'; } catch (e) {}

    var hide = function () { popup.classList.remove('show'); };

    if (!seen) {
      window.setTimeout(function () {
        popup.classList.add('show');
        try { sessionStorage.setItem('ctaSeen', '1'); } catch (e) {}
      }, 12000);
    }

    ['closePopup', 'dismissPopup'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', hide);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') hide();
    });
  }

  /* ---- Swipe cards on mobile (dots + active card) ---- */
  document.querySelectorAll('[data-swipe]').forEach(function (track) {
    var slides = Array.prototype.slice.call(track.children);
    if (slides.length < 2) return;

    var dots = document.createElement('div');
    dots.className = 'swipe-dots';

    var buttons = slides.map(function (slide, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Show card ' + (i + 1) + ' of ' + slides.length);
      b.addEventListener('click', function () { goTo(i); });
      dots.appendChild(b);
      return b;
    });
    track.insertAdjacentElement('afterend', dots);

    var active = -1;

    function setActive(index) {
      if (index === active) return;
      active = index;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === index); });
      buttons.forEach(function (b, k) {
        if (k === index) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
    }

    function padding() {
      return parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
    }

    function update() {
      var left = track.scrollLeft;
      var pad = padding();
      var best = 0;
      var smallest = Infinity;
      slides.forEach(function (s, k) {
        var d = Math.abs(s.offsetLeft - pad - left);
        if (d < smallest) { smallest = d; best = k; }
      });
      if (left + track.clientWidth >= track.scrollWidth - 4) best = slides.length - 1;
      setActive(best);
    }

    function goTo(i) {
      track.scrollTo({ left: slides[i].offsetLeft - padding(), behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });

    window.addEventListener('resize', update);
    update();
  });
})();
