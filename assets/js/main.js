/* Maya Mohamed — portfolio interactions
   Everything here is progressive: with JS off the page still reads fine. */

(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isStatic = /[?&](static|shot)\b/.test(location.search);

  if (isStatic) {
    root.classList.add('no-motion');
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- 1. scroll reveals ---- */
  var reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---- 1b. opening: the name arrives, scales and settles ---- */
  if (!reduce && !isStatic) {
    root.classList.add('intro');
    var lines = document.querySelectorAll('.hero__title .line');
    lines.forEach(function (el) { el.classList.add('in'); });
    window.setTimeout(function () { root.classList.remove('intro'); }, 2200);
  }

  /* ---- 1c. each section draws its own rule when it arrives ---- */
  var groups = document.querySelectorAll('.workgroup, .section');
  if (!('IntersectionObserver' in window) || reduce || isStatic) {
    groups.forEach(function (el) { el.classList.add('in'); });
  } else {
    var gio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); gio.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    groups.forEach(function (el) { gio.observe(el); });
  }

  /* ---- 1d. stills drift against the scroll, one transform per frame ---- */
  var drifts = [];
  if (!reduce && !isStatic) {
    document.querySelectorAll('.slot .shot, .strip img, .card--cinema > .widefilm, .cert img, .portrait img').forEach(function (el) {
      el.setAttribute('data-drift', '');
      drifts.push(el);
    });
  }
  var driftTicking = false;
  function drift() {
    var vh = window.innerHeight;
    for (var i = 0; i < drifts.length; i++) {
      var r = drifts[i].getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) continue;
      var p = (r.top + r.height / 2 - vh / 2) / vh;   /* -1 .. 1 */
      var y = Math.max(-1, Math.min(1, p)) * -14;      /* gentle, 14px */
      drifts[i].style.transform = 'translate3d(0,' + y.toFixed(2) + 'px,0) scale(1.015)';
    }
    driftTicking = false;
  }
  if (drifts.length) {
    window.addEventListener('scroll', function () {
      if (!driftTicking) { driftTicking = true; window.requestAnimationFrame(drift); }
    }, { passive: true });
    window.addEventListener('resize', drift, { passive: true });
    drift();
  }

  /* ---- 2. marquee: duplicate the content once so the loop is seamless ---- */
  var track = document.querySelector('.band__track');
  if (track) track.innerHTML += track.innerHTML;

  /* ---- 3. nav background + scroll progress ---- */
  var nav = document.getElementById('nav');
  var bar = document.querySelector('.progress span');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('is-stuck', y > 24);
    /* safety net: a section that is on screen always gets its entrance */
    for (var gi = 0; gi < groups.length; gi++) {
      var g = groups[gi];
      if (!g.classList.contains('in') && g.getBoundingClientRect().top < window.innerHeight * 0.88) {
        g.classList.add('in');
      }
    }
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---- 4. hero glow parallax on pointer move (desktop, no reduced motion) ---- */
  var glows = document.querySelectorAll('[data-parallax]');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce && glows.length) {
    var px = 0, py = 0, raf = null;
    window.addEventListener('pointermove', function (e) {
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        glows.forEach(function (g) {
          var s = parseFloat(g.dataset.parallax) || 0;
          g.style.transform = 'translate3d(' + (px * s * 100).toFixed(1) + 'px,' + (py * s * 100).toFixed(1) + 'px,0)';
        });
        raf = null;
      });
    }, { passive: true });
  }

  /* ---- 5. current section in the nav ---- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + e.target.id;
          a.style.color = on ? 'var(--lime)' : '';
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { so.observe(s); });
  }

  /* ---- 6. film strip: play on hover or tap, never autoplay ---- */
  document.querySelectorAll('.film').forEach(function (fig) {
    var v = fig.querySelector('video');
    if (!v) return;
    function play() {
      v.muted = false;
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
      fig.classList.add('is-playing');
    }
    function stop() { v.pause(); fig.classList.remove('is-playing'); }
    fig.addEventListener('click', function (e) {
      if (e.target.closest('video[controls]') && !fig.classList.contains('is-playing')) { play(); return; }
      if (v.paused) play(); else stop();
    });
  });

  /* ---- 7. slot helper: if an image loads, mark the figure filled ---- */
  document.querySelectorAll('.slot .shot').forEach(function (img) {
    if (img.complete && img.naturalWidth > 0) img.closest('.slot').classList.add('is-filled');
  });

  /* ---- 8. cinema card: poster until clicked, then plays ---- */
  document.querySelectorAll('.widefilm').forEach(function (fig) {
    var v = fig.querySelector('video');
    if (!v) return;
    fig.addEventListener('click', function () {
      if (v.paused) {
        v.muted = false;
        v.play().catch(function () {});
        fig.classList.add('is-playing');
      } else {
        v.pause();
        fig.classList.remove('is-playing');
      }
    });
  });

  /* ---- 9. sound on whenever a video starts, and the poster button steps aside ---- */
  document.querySelectorAll('video').forEach(function (v) {
    v.addEventListener('play', function () {
      v.muted = false;
      var fig = v.closest('.widefilm, .film');
      if (fig) fig.classList.add('is-playing');
    });
  });

})();
