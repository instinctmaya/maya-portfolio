/* Maya Mohamed — portfolio interactions
   Everything here is progressive: with JS off the page still reads fine. */

(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = false;   /* motion always runs: she asked for it three times */
  var isStatic = /[?&](static|shot)\b/.test(location.search);

  if (isStatic) {
    root.classList.add('no-motion');
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- 1. scroll reveals ----
     One rule: anything in the viewport is shown. The observer is the fast path,
     a geometry sweep on scroll and two timers are the guarantee, so no section
     can ever sit at opacity 0 waiting for an animation that never arrives. */
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  function show(el) {
    el.classList.add('in');
    el.style.removeProperty('opacity');
    el.style.removeProperty('transform');
  }
  function sweepReveals() {
    var vh = window.innerHeight || 800;
    for (var i = 0; i < reveals.length; i++) {
      var el = reveals[i];
      if (el.classList.contains('in')) continue;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > -40) show(el);
    }
  }
  function revealWatchdog() {
    var vh = window.innerHeight || 800;
    document.querySelectorAll('.reveal').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0 && getComputedStyle(el).opacity === '0') show(el);
    });
  }
  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          show(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  }
  window.addEventListener('scroll', sweepReveals, { passive: true });
  window.addEventListener('resize', sweepReveals);
  window.addEventListener('load', sweepReveals);
  setTimeout(sweepReveals, 500);
  setTimeout(sweepReveals, 1800);
  setTimeout(revealWatchdog, 3000);
  setTimeout(revealWatchdog, 7000);

  /* ---- 1b. opening: the name arrives, scales and settles ---- */
  /* the opening runs on every load from CSS alone (see style.css); JS only marks it done */
  document.querySelectorAll('.hero__title .line').forEach(function (el) { el.classList.add('in'); });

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
    document.querySelectorAll('.slot .shot, .strip img, .card--cinema > .widefilm, .cert img, .portrait img, .slot, .liveimg, .card .film, .ooh__box, .cert a, .workgroup__title, .section__title').forEach(function (el) {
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
      var y = Math.max(-1, Math.min(1, p)) * -16;      /* gentle, 16px */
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


  /* ---- 11. motion replays every time a block comes back into view ---- */
  if ('IntersectionObserver' in window && !reduce && !isStatic) {
    var replay = document.querySelectorAll('.section__title, .workgroup__title, .certs, .skills__grid');
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) e.target.classList.add('is-live');
        else e.target.classList.remove('is-live');
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    replay.forEach(function (el) { rio.observe(el); });
  }

  /* ---- 12. the little companion: follows the pointer, hops on a click ---- */
  var buddy = document.getElementById('buddy');
  if (buddy) {
    var bx = window.innerWidth * 0.5, by = window.innerHeight * 0.7, tx = bx, ty = by, first = false;
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX + 26; ty = e.clientY + 20;
      var el = e.target.closest ? e.target : null;
      var overThing = el && el.closest('.card, .cert, a, button, .ooh, .skill');
      var overText = el && el.closest('p, li, dd, dt, .card__body, .about__copy, .section__head, .hero__bottom, .hero__lede');
      buddy.classList.toggle('is-point', !!overThing);
      if (overText) { buddy.classList.remove('is-on'); return; }
      if (!first) { first = true; bx = tx; by = ty; }
      buddy.classList.add('is-on');
    }, { passive: true });
    (function follow() {
      bx += (tx - bx) * 0.12; by += (ty - by) * 0.12;
      var maxX = window.innerWidth - 70;
      var bar = document.querySelector('.workflow');
      var maxY = window.innerHeight - (bar && !bar.hidden ? bar.getBoundingClientRect().height + 78 : 90);
      var cx = Math.max(10, Math.min(bx, maxX));
      var cy = Math.max(10, Math.min(by, maxY));
      buddy.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      requestAnimationFrame(follow);
    })();
    function hop() {
      buddy.classList.remove('is-click');
      void buddy.offsetWidth;
      buddy.classList.add('is-click');
    }
    document.addEventListener('pointerdown', function (e) {
      var t = e.target.closest('.card, .cert, a, button, .ooh');
      if (t) {
        var r = t.getBoundingClientRect();
        tx = Math.min(Math.max(r.left + r.width * 0.5, 40), window.innerWidth - 60);
        ty = Math.min(Math.max(r.top + 30, 40), window.innerHeight - 80);
      }
      hop();
    }, { passive: true });
    document.addEventListener('pointerleave', function () { buddy.classList.remove('is-on'); });
  }

  /* ---- 13. she travels with the page, down and back up ---- */
  var heroFig = document.querySelector('.hero__maya');
  if (heroFig) {
    var ticking2 = false;
    function travel() {
      var y = window.scrollY || window.pageYOffset;
      heroFig.classList.toggle('is-travelling', y > window.innerHeight * 0.62);
      ticking2 = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking2) { ticking2 = true; requestAnimationFrame(travel); }
    }, { passive: true });
    travel();
  }

  /* ---- 14. the hero word rides the scroll: continuous parallax, not a one-off ---- */
  var heroTitle = document.querySelector('.hero__title');
  if (heroTitle) {
    var hTick = false;
    function heroRide() {
      var y = window.scrollY || window.pageYOffset;
      var p = Math.min(y / (window.innerHeight || 800), 1.8);
      var x = -p * 120;
      heroTitle.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (p * 170).toFixed(1) + 'px,0) scale(' + (1 + p * 0.05).toFixed(3) + ')';
      hTick = false;
    }
    window.addEventListener('scroll', function () {
      if (!hTick) { hTick = true; requestAnimationFrame(heroRide); }
    }, { passive: true });
    heroRide();
  }

  /* ---- 15. vertical films get a device frame so they read as phone video, not cropped web video ---- */
  Array.prototype.forEach.call(document.querySelectorAll('.widefilm video, .film video'), function (v) {
    function mark() {
      var fig = v.closest('.widefilm, .film');
      if (!fig) return;
      if (v.videoWidth && v.videoHeight && v.videoHeight > v.videoWidth * 1.15) fig.classList.add('is-portrait');
    }
    if (v.readyState >= 1) mark();
    v.addEventListener('loadedmetadata', mark);
  });

  /* ---- 16. stepped flow: one section at a time, advanced with Next ---- */
  (function () {
    var work = document.getElementById('work');
    if (!work) return;
    var steps = Array.prototype.slice.call(work.querySelectorAll('.workgroup, .certs-sec'));
    if (steps.length < 2) return;
    var bar = document.getElementById('workflow');
    var count = document.getElementById('wfCount');
    var next = bar && bar.querySelector('[data-step-next]');
    var prev = bar && bar.querySelector('[data-step-prev]');
    var i = 0;

    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function show(n, scroll) {
      i = Math.max(0, Math.min(steps.length - 1, n));
      steps.forEach(function (el, k) {
        var on = k === i;
        el.classList.toggle('step-off', !on);
        el.classList.toggle('step-in', on);
        if (on) { el.classList.add('in'); el.querySelectorAll('.reveal').forEach(function (r) { r.classList.add('in'); }); }
      });
      try { document.dispatchEvent(new CustomEvent('stepchange', { detail: { el: steps[i], index: i } })); } catch (e) {}
      if (count) count.textContent = pad(i + 1) + ' / ' + pad(steps.length);
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === steps.length - 1;
      if (bar) bar.hidden = false;
      try { history.replaceState(null, '', '#step-' + (i + 1)); } catch (e) {}
      if (scroll !== false) {
        var top = work.getBoundingClientRect().top + window.pageYOffset - 88;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    }
    if (next) next.addEventListener('click', function () { show(i + 1); });
    document.addEventListener('stepadvance', function (e) { var d = (e.detail && e.detail.dir) || 0; if (d) show(i + d); });
    if (prev) prev.addEventListener('click', function () { show(i - 1); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') show(i + 1);
      if (e.key === 'ArrowLeft') show(i - 1);
    });
    show(0, false);
    /* jump links (used by the motion category) land on the right step */
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-jump]') : null;
      if (!a) return;
      var target = document.getElementById(a.getAttribute('data-jump'));
      var idx = steps.indexOf(target);
      if (idx > -1) { e.preventDefault(); show(idx, true); }
    });
    var m = (location.hash || '').match(/^#step-(\d+)$/);
    if (m) show(parseInt(m[1], 10) - 1, false);
  })();
})();

/* ---- v78: story videos, three then View all ---- */
(function () {
  var btn = document.querySelector('[data-more-videos]');
  if (!btn) return;
  var extras = document.querySelectorAll('.card--cinema.is-extra');
  btn.addEventListener('click', function () {
    var open = btn.getAttribute('data-open') === '1';
    extras.forEach(function (el) {
      if (open) { el.classList.add('is-extra'); el.removeAttribute('data-shown'); }
      else { el.classList.remove('is-extra'); el.setAttribute('data-shown', '1'); el.classList.add('in'); }
    });
    btn.setAttribute('data-open', open ? '0' : '1');
    btn.textContent = open ? 'View all 8 films' : 'Show fewer';
    if (open) btn.scrollIntoView({ block: 'center' });
  });
})();

/* ---- v89: posters load only when their film is actually near the screen ---- */
(function () {
  var vids = document.querySelectorAll('video[data-poster]');
  if (!vids.length) return;
  if (!('IntersectionObserver' in window)) {
    vids.forEach(function (v) { v.setAttribute('poster', v.getAttribute('data-poster')); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var v = e.target;
      if (!v.getAttribute('poster')) v.setAttribute('poster', v.getAttribute('data-poster'));
      io.unobserve(v);
    });
  }, { rootMargin: '250px 0px' });
  vids.forEach(function (v) { io.observe(v); });
})();

/* ---- v89: AI ad films, five up front, the rest behind View all ---- */
(function () {
  var btn = document.querySelector('[data-more-films]');
  if (!btn) return;
  var extras = document.querySelectorAll('.films .film.is-extra');
  btn.addEventListener('click', function () {
    var open = btn.getAttribute('data-open') === '1';
    extras.forEach(function (el) { el.classList.toggle('is-extra', open); });
    btn.setAttribute('data-open', open ? '0' : '1');
    btn.textContent = open ? 'View all the ads' : 'Show fewer';
  });
})();

/* ---- v99: project covers open into galleries (certificates use the same viewer) ---- */
(function () {
  var lb = document.getElementById('lightbox');
  if (!lb) return;
  var img = lb.querySelector('.lb__img');
  var cap = lb.querySelector('.lb__cap');
  var cnt = lb.querySelector('.lb__count');
  var prev = lb.querySelector('.lb__prev');
  var next = lb.querySelector('.lb__next');
  var close = lb.querySelector('.lb__close');
  var items = [], at = 0;

  function render() {
    var it = items[at];
    if (!it) return;
    img.src = it.src;
    img.alt = it.alt || '';
    if (cap) { cap.textContent = it.cap || ''; cap.hidden = !it.cap; }
    if (cnt) cnt.textContent = (at + 1) + ' / ' + items.length;
    var multi = items.length > 1;
    if (prev) prev.hidden = !multi;
    if (next) next.hidden = !multi;
    if (cnt) cnt.hidden = !multi;
    [items[(at - 1 + items.length) % items.length], items[(at + 1) % items.length]].forEach(function (o) {
      if (o) { var i = new Image(); i.src = o.src; }
    });
  }
  function open(list, startAt) {
    items = list;
    at = startAt || 0;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    render();
  }
  function shut() {
    lb.hidden = true;
    img.removeAttribute('src');
    document.body.style.overflow = '';
    items = [];
  }
  function step(d) {
    if (items.length < 2) return;
    at = (at + d + items.length) % items.length;
    render();
  }

  /* certificates: a one-image gallery */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.cert a') : null;
    if (a && a.getAttribute('href')) {
      var i = a.querySelector('img');
      e.preventDefault();
      var all = [].slice.call(document.querySelectorAll('.cert a')).filter(function (x) { return x.getAttribute('href'); });
      var list = all.map(function (x) {
        var im = x.querySelector('img');
        var fig = x.closest('figure');
        var fc = fig && fig.querySelector('figcaption');
        var label = fc ? fc.textContent.replace(/\s+/g, ' ').replace(/Open\s*[↗\u2197]?/i, '').trim() : '';
        return { src: x.getAttribute('href'), alt: im ? im.alt : '', cap: label || (im ? im.alt : '') };
      });
      var start = Math.max(0, all.indexOf(a));
      open(list.length ? list : [{ src: a.getAttribute('href'), alt: i ? i.alt : '', cap: i ? i.alt : '' }], start);
      return;
    }
    if (lb && !lb.hidden && (e.target === lb || e.target === close)) shut();
  });

  /* every project image, grouped per project, cover first */
  ['beyti-case', 'edita-case', 'renewed-case', 'yly-case', 'agarly-case'].forEach(function (id) {
    var sec = document.getElementById(id);
    if (!sec) return;
    var imgs = [].slice.call(sec.querySelectorAll('figure img')).filter(function (i) {
      return !i.closest('a') && !i.closest('.logos') && !i.classList.contains('case__mark') && i.getAttribute('src');
    });
    if (!imgs.length) return;
    var list = imgs.map(function (i) {
      var fig = i.closest('figure');
      var c = fig && fig.querySelector('figcaption');
      return {
        src: i.currentSrc || i.getAttribute('src'),
        alt: i.alt || '',
        cap: (c ? c.textContent : i.alt || '').replace(/\s+/g, ' ').trim()
      };
    });
    imgs.forEach(function (i, k) {
      var fig = i.closest('figure');
      fig.classList.add('is-gallery');
      fig.setAttribute('role', 'button');
      fig.setAttribute('tabindex', '0');
      fig.setAttribute('aria-label', 'Open image ' + (k + 1) + ' of ' + list.length);
      fig.addEventListener('click', function () { open(list, k); });
      fig.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(list, k); }
      });
    });
    var cover = sec.querySelector('.case__hero') || sec.querySelector('.case__grid figure') || sec.querySelector('.agarlygrid figure');
    if (cover && list.length > 1 && !cover.querySelector('.cover__cue')) {
      var cue = document.createElement('span');
      cue.className = 'cover__cue';
      cue.innerHTML = 'Gallery <b>' + list.length + '</b> <span aria-hidden="true">&#8599;</span>';
      cover.appendChild(cue);
    }
  });

  if (prev) prev.addEventListener('click', function (e) { e.stopPropagation(); step(-1); });
  if (next) next.addEventListener('click', function (e) { e.stopPropagation(); step(1); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) { if (e.key === 'Escape') shut(); return; }
    if (e.key === 'Escape') shut();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  });
  /* swipe on a phone */
  var tx = 0, ty = 0;
  lb.addEventListener('touchstart', function (e) {
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - tx;
    var dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  var cvs = document.querySelectorAll('[data-cv]');
  if (cvs.length) {
    fetch('assets/maya-mohamed-cv.pdf', { method: 'HEAD' }).then(function (r) {
      if (!r.ok) cvs.forEach(function (el) { el.hidden = true; });
    }).catch(function () { cvs.forEach(function (el) { el.hidden = true; }); });
  }
})();

/* =========================================================
   v91 — bold motion (GSAP + ScrollTrigger + SplitType)
   Libraries load after first paint so they never block it.
   Nothing here runs under prefers-reduced-motion, and if the
   CDN fails the site keeps its plain CSS behaviour.
   ========================================================= */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var CDN = [
    'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',
    'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js',
    'https://cdn.jsdelivr.net/npm/split-type@0.3.4/umd/index.min.js'
  ];

  function load(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  function start() {
    var chain = window.gsap ? Promise.resolve() : CDN.reduce(function (p, src) {
      return p.then(function () { return load(src); });
    }, Promise.resolve());
    chain.then(boot).catch(function () { /* CDN blocked: CSS behaviour stays */ });
  }

  function boot() {
    var gsap = window.gsap;
    if (!gsap) return;
    var ST = window.ScrollTrigger;
    if (ST) gsap.registerPlugin(ST);
    document.documentElement.classList.add('motion');

    var desktop = window.matchMedia('(min-width: 1024px)').matches;
    var fine = window.matchMedia('(pointer: fine)').matches;

    /* oversized floating name behind the hero */
    var heroEl = document.getElementById('hero');
    if (heroEl && !heroEl.querySelector('.hero__giant')) {
      var giant = document.createElement('div');
      giant.className = 'hero__giant';
      giant.setAttribute('aria-hidden', 'true');
      var gl = document.createElement('span');
      gl.textContent = 'MAYA MOHAMED \u00b7 PR \u00b7 ADVERTISING \u00b7 MAYA MOHAMED \u00b7 PR \u00b7 ADVERTISING \u00b7 ';
      giant.appendChild(gl);
      heroEl.appendChild(giant);
    }

    /* ---------- 1. hero: letters fly in from everywhere, then settle ---------- */
    var heroTitle = document.querySelector('.hero__big');
    if (window.SplitType && heroTitle) {
      try {
        new window.SplitType('.hero__big', { types: 'chars' });
        new window.SplitType('.hero__script', { types: 'chars' });
      } catch (e) {}
    }
    var chars = heroTitle ? heroTitle.querySelectorAll('.char') : [];
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    if (chars.length) {
      tl.from(chars, {
        duration: 1.35,
        x: function () { return gsap.utils.random(-380, 380); },
        y: function () { return gsap.utils.random(-260, 260); },
        rotation: function () { return gsap.utils.random(-55, 55); },
        scale: function () { return gsap.utils.random(.3, 1.8); },
        opacity: 0,
        ease: 'back.out(1.5)',
        stagger: { each: 0.045, from: 'random' }
      }, 0);
    }
    var scriptChars = document.querySelectorAll('.hero__script .char');
    if (scriptChars.length) {
      tl.from(scriptChars, { duration: .8, y: 40, opacity: 0, rotation: -12, stagger: 0.03 }, 0.05);
    }
    tl.from('.hero__giant', { opacity: 0, duration: .8 }, 0.15)
      .from('.hero__sub', { y: 34, opacity: 0, duration: .8 }, 0.55)
      .from('.hero__id', { y: 24, opacity: 0, duration: .7 }, 0.65)
      .from('.hero .cvbtn', { y: 26, opacity: 0, scale: .88, duration: .7 }, 0.72)
      .from('.hero__maya img', { y: 70, opacity: 0, scale: .92, duration: 1, stagger: .08 }, 0.35)
      .from('.badge', { scale: .6, opacity: 0, duration: .9 }, 0.6);

    gsap.to('.hero__giant span', { xPercent: -50, duration: 34, repeat: -1, ease: 'none' });

    /* ---------- 2. hero type reacts to the pointer ---------- */
    if (fine && chars.length) {
      var hero = document.getElementById('hero');
      var quick = [];
      chars.forEach(function (c) { quick.push({ el: c, x: gsap.quickTo(c, 'x', { duration: .6, ease: 'power3' }), y: gsap.quickTo(c, 'y', { duration: .6, ease: 'power3' }) }); });
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        var cx = e.clientX - r.left - r.width / 2;
        var cy = e.clientY - r.top - r.height / 2;
        quick.forEach(function (q) {
          var b = q.el.getBoundingClientRect();
          var dx = (b.left + b.width / 2) - (r.left + r.width / 2);
          var dy = (b.top + b.height / 2) - (r.top + r.height / 2);
          var d = Math.sqrt((dx - cx) * (dx - cx) + (dy - cy) * (dy - cy));
          var f = Math.max(0, 1 - d / 340);
          q.x(-cx * .07 * f); q.y(-cy * .07 * f);
        });
      }, { passive: true });
      hero.addEventListener('pointerleave', function () {
        quick.forEach(function (q) { q.x(0); q.y(0); });
      });
    }

    if (!ST) return;

    /* ---------- 3. content reveals stay with the CSS path ----------
       They are driven by the viewport sweep above. A scroll library that never
       fires must not be able to leave a section blank. */

    /* the work heading: the hero's kinetic letter treatment, fired by geometry */
    var workTitle = document.querySelector('.work .section__title');
    if (workTitle) {
      var workChars = [];
      if (window.SplitType) {
        try { new window.SplitType(workTitle, { types: 'chars' }); } catch (e) {}
        workChars = workTitle.querySelectorAll('.char');
      }
      var workFired = false;
      var fireWork = function () {
        if (workFired) return;
        workFired = true;
        if (!workChars.length) return;
        gsap.fromTo(workChars,
          { opacity: 0,
            x: function () { return gsap.utils.random(-300, 300); },
            y: function () { return gsap.utils.random(-200, 200); },
            rotation: function () { return gsap.utils.random(-50, 50); },
            scale: function () { return gsap.utils.random(.3, 1.7); } },
          { opacity: 1, x: 0, y: 0, rotation: 0, scale: 1, duration: 1.05, ease: 'back.out(1.4)',
            stagger: { each: .04, from: 'random' }, clearProps: 'transform,opacity' });
      };
      var checkWork = function () {
        var r = workTitle.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        if (r.top < vh * 0.94 && r.bottom > 0) fireWork();
      };
      window.addEventListener('scroll', checkWork, { passive: true });
      window.addEventListener('resize', checkWork);
      setTimeout(checkWork, 400);
      setTimeout(checkWork, 2000);
      /* a slow drift as the section comes up, so the size keeps moving */
      gsap.to(workTitle, {
        xPercent: 4, ease: 'none',
        scrollTrigger: { trigger: '.work', start: 'top bottom', end: 'top 40%', scrub: .6 }
      });
    }

    /* about portrait pins for a beat on desktop while the text passes it */
    if (desktop) {
      var portrait = document.querySelector('#about .about__portrait, #about .portrait, #about figure');
      if (portrait) {
        gsap.to(portrait, {
          yPercent: -8, ease: 'none',
          scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: .8 }
        });
      }
    }

    /* ---------- 4. each project lands hard, then its content staggers ---------- */
    function playStep(el) {
      if (!el) return;
      /* load this step's images the moment it is on screen, so no empty frames appear */
      el.querySelectorAll('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; });
      /* text blocks and figures are animated by separate tweens, and a figure is never
         in both sets: two tweens touching one node with overwrite made figures stick at
         opacity 0, which is what left whole blocks blank */
      var bits = el.querySelectorAll('.workgroup__title, .ooh, .case__four, .card, .cert, .certs .certgroup__title');
      var figs = el.querySelectorAll('.case__grid figure, .agarlygrid figure, .ooh__box');
      gsap.fromTo(el, { opacity: 0, y: 70, scale: .975, rotate: .6 },
        { opacity: 1, y: 0, scale: 1, rotate: 0, duration: .75, ease: 'power3.out', overwrite: 'auto',
          onComplete: function () { gsap.set(el, { clearProps: 'opacity,transform' }); } });
      if (bits.length) {
        gsap.fromTo(bits, { opacity: 0, y: 44 }, {
          opacity: 1, y: 0, duration: .7, ease: 'power3.out', stagger: { each: .045, from: 'start' },
          overwrite: 'auto',
          onComplete: function () { gsap.set(bits, { clearProps: 'opacity,transform' }); }
        });
      }
      if (figs.length) {
        /* clear any mask left over from a previous step, then reveal mask and fade in one tween */
        gsap.set(figs, { clearProps: 'clipPath' });
        gsap.fromTo(figs, { clipPath: 'inset(0 0 100% 0)', opacity: 0, y: 18 }, {
          clipPath: 'inset(0 0 0% 0)', opacity: 1, y: 0, duration: .9, ease: 'power3.inOut', stagger: .05,
          overwrite: 'auto',
          onComplete: function () { gsap.set(figs, { clearProps: 'clipPath,opacity,transform' }); }
        });
      }
      /* safety net: whatever interrupts an animation, no block in the open step stays
         invisible, masked or pushed down a second later */
      clearTimeout(playStep._t);
      playStep._t = setTimeout(function () {
        var guard = [el].concat([].slice.call(el.querySelectorAll('.workgroup__title, .case__grid figure, .agarlygrid figure, .ooh__box, .ooh, .case__four, .card, .cert')));
        guard.forEach(function (n) {
          var cs = getComputedStyle(n);
          if (parseFloat(cs.opacity) < 0.99) gsap.set(n, { opacity: 1, clearProps: 'opacity,transform' });
          if (cs.clipPath && cs.clipPath !== 'none') gsap.set(n, { clearProps: 'clipPath' });
        });
      }, 1400);
    }
    document.addEventListener('stepchange', function (e) {
      playStep(e.detail && e.detail.el);
      if (window.ScrollTrigger && window.ScrollTrigger.refresh) setTimeout(function () { window.ScrollTrigger.refresh(); }, 60);
    });
    playStep(document.querySelector('.panels .workgroup'));

    /* parallax inside the visible project */
    gsap.utils.toArray('.ooh__box img').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -4 }, {
        yPercent: 4, ease: 'none',
        scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: .8 }
      });
    });

    /* ---------- 5. cards tilt, buttons pull toward the cursor ---------- */
    if (fine) {
      document.querySelectorAll('.card, .case__grid figure, .agarlygrid figure').forEach(function (el) {
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - .5;
          var py = (e.clientY - r.top) / r.height - .5;
          gsap.to(el, { rotationY: px * 9, rotationX: -py * 9, y: -5, transformPerspective: 900, duration: .5, ease: 'power3' });
        });
        el.addEventListener('pointerleave', function () {
          gsap.to(el, { rotationY: 0, rotationX: 0, y: 0, duration: .7, ease: 'power3' });
        });
      });
      document.querySelectorAll('.btn, .nav__cta, .workflow__btn, .morebtn').forEach(function (el) {
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect();
          var dx = e.clientX - (r.left + r.width / 2);
          var dy = e.clientY - (r.top + r.height / 2);
          gsap.to(el, { x: dx * .22, y: dy * .32, duration: .4, ease: 'power3' });
        });
        el.addEventListener('pointerleave', function () {
          gsap.to(el, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1,0.5)' });
        });
      });
    }

    if (ST) ST.refresh();
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();

/* =========================================================
   v97 — the character presses the real Next / Prev button.
   Her back-view point pose, cut from her own artwork, moved
   as a whole so the fingertip lands on the button; the slide
   changes on the contact frame, then she settles out.
   ========================================================= */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var bar = document.getElementById('workflow');
  if (!bar) return;

  /* fingertip as a fraction of the artwork box (measured from maya-press.png) */
  var CX = 0.9084, CY = 0.2957;

  var fig = document.createElement('div');
  fig.className = 'press-figure';
  fig.setAttribute('aria-hidden', 'true');
  var flip = document.createElement('div');
  flip.className = 'press-figure__flip';
  var img = document.createElement('img');
  img.src = 'assets/work/maya-press.webp';
  img.alt = '';
  img.width = 546; img.height = 575;
  flip.appendChild(img);
  fig.appendChild(flip);
  document.body.appendChild(fig);

  var busy = false;

  function contactTransform(btn, dir) {
    var r = btn.getBoundingClientRect();
    var s = window.innerWidth < 520 ? 1.15 : 1.28;
    var w = fig.offsetWidth, h = fig.offsetHeight;
    var baseTop = window.innerHeight - h;          /* the figure stands on the bottom edge */
    var tip = dir < 0 ? 1 - CX : CX;               /* mirrored, she points the other way */
    return {
      scale: s,
      x: (r.left + r.width / 2) - s * w * tip,
      y: (r.top + r.height / 2) - baseTop - s * h * CY
    };
  }

  function press(btn, dir, done) {
    if (busy) return;
    busy = true;
    var gsap = window.gsap;
    if (!gsap) { done(); busy = false; return; }
    var target = contactTransform(btn, dir);
    var w = fig.offsetWidth;
    var inX = dir < 0 ? w * 0.55 : -w * 0.55;      /* steps in from her side of the button */

    flip.classList.toggle('is-mirrored', dir < 0);
    setTimeout(function () { busy = false; }, 2400);

    var tl = gsap.timeline({
      onComplete: function () { busy = false; gsap.set(fig, { opacity: 0 }); }
    });
    tl.set(fig, { opacity: 1, scale: 0.94, x: inX, y: 40, rotate: dir < 0 ? -5 : 5 })
      /* anticipation: she pulls back a little */
      .to(fig, { x: inX * 0.62, y: 52, rotate: dir < 0 ? -7 : 7, scale: 0.92, duration: 0.16, ease: 'power2.out' })
      /* the lunge: fingertip lands on the pill */
      .to(fig, { x: target.x, y: target.y, scale: target.scale, rotate: 0, duration: 0.32, ease: 'power3.in' })
      /* contact: the slide changes here */
      .add(function () {
        gsap.fromTo(btn, { scale: 0.94 }, { scale: 1, duration: 0.28, ease: 'back.out(3)' });
        done();
      })
      .to(fig, { y: target.y + 8, duration: 0.12, yoyo: true, repeat: 1, ease: 'sine.inOut' })
      /* she settles back out of frame */
      .to(fig, { x: inX * 1.05, y: 56, rotate: dir < 0 ? -6 : 6, scale: 0.92, opacity: 0, duration: 0.46, ease: 'power3.out' }, '+=0.06');
  }

  bar.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-step-next], [data-step-prev]');
    if (!btn || btn.disabled) return;
    e.preventDefault();
    e.stopPropagation();
    var dir = btn.hasAttribute('data-step-next') ? 1 : -1;
    press(btn, dir, function () {
      /* the real slide change, on the contact frame */
      document.dispatchEvent(new CustomEvent('stepadvance', { detail: { dir: dir } }));
    });
  }, true);
})();

/* =========================================================
   v100 — every project opens as a presentation: summary and
   role on the card, the full brief inside the sheet.
   ========================================================= */
(function () {
  var sheet = document.getElementById('projectSheet');
  if (!sheet) return;
  var titleEl = sheet.querySelector('.sheet__title');
  var catEl = sheet.querySelector('.sheet__cat');
  var sumEl = sheet.querySelector('.sheet__summary');
  var skillsEl = sheet.querySelector('.sheet__skills');
  var coverEl = sheet.querySelector('.sheet__cover img');
  var bodyEl = sheet.querySelector('.sheet__body');
  var galEl = sheet.querySelector('.sheet__gallery');
  var closeEl = sheet.querySelector('.sheet__close');
  var doneEl = sheet.querySelector('.sheet__done');

  var COPY = {
    'beyti-case': {
      summary: 'Coursework: a four-week launch for a new energy drink in a category that already has its leader: teaser, reveal, the AI ads, out-of-home and an activation programme.',
      role: 'Concept, campaign direction, the AI ads, the campaign site',
      skills: ['Campaign strategy', 'Brand positioning', 'Creative concepts', 'AI video', 'Out-of-home']
    },
    'edita-case': {
      summary: 'Coursework: the activation half of the Beyti Energy launch: the Edita partnership, campus and supermarket activations, a booth and the highway boards.',
      role: 'The partnership idea, the activation plan, the boards, the activation video',
      skills: ['Brand collaboration', 'BTL activation', 'Sampling stations', 'Youth engagement']
    },
    'renewed-case': {
      summary: 'Coursework: a national tourism campaign that defines Egypt to Egyptians first, built on \u00ab\u0639\u0631\u0641\u0647\u0645 \u0628\u0644\u062f\u0643\u00bb as the Grand Egyptian Museum opens.',
      role: 'The campaign idea, the ad ideas, the deck and the designs, in a group of eight',
      skills: ['Campaign planning', 'Tourism promotion', 'Creative communication', 'Team collaboration']
    },
    'yly-case': {
      summary: 'PR and community work for a national youth initiative: press invitations, sponsor outreach and delegation logistics on the day.',
      role: 'PR team, organising side',
      skills: ['Media relations', 'Sponsor & partner outreach', 'Event coordination', 'Delegation logistics']
    },
    'agarly-case': {
      summary: 'Coursework: an identity built from nothing: one shield that has to hold clothes, cars, homes, groceries and rides, and still read as a logo.',
      role: 'The idea, the identity, the icons, the applications, the deck, the motion',
      skills: ['Branding', 'Visual identity', 'Creative direction', 'Motion']
    }
  };

  document.documentElement.classList.add('js-sheet');

  function row(label, html) {
    var d = document.createElement('div');
    d.className = 'sheet__row';
    var dt = document.createElement('h4');
    dt.textContent = label;
    var dd = document.createElement('div');
    dd.innerHTML = html;
    d.appendChild(dt); d.appendChild(dd);
    return d;
  }
  function head(text) {
    var h = document.createElement('h3');
    h.className = 'sheet__sub';
    h.textContent = text;
    return h;
  }

  Object.keys(COPY).forEach(function (id) {
    var coverImg = document.querySelector('#' + id + ' .case__hero img, #' + id + ' .case__grid img, #' + id + ' .agarlygrid img');
    if (coverImg) { coverImg.setAttribute('loading', 'eager'); coverImg.setAttribute('fetchpriority', 'high'); }
    var sec = document.getElementById(id);
    if (!sec) return;
    var title = sec.querySelector('.workgroup__title');
    var chip = title && title.querySelector('.chip');
    var cover = sec.querySelector('.case__hero img') || sec.querySelector('.case__grid img') || sec.querySelector('.agarlygrid img');

    var intro = document.createElement('div');
    intro.className = 'case__intro reveal in';
    intro.innerHTML =
      '<p class="case__summary">' + COPY[id].summary + '</p>' +
      '<p class="case__role"><b>My role</b> ' + COPY[id].role + '</p>' +
      '<ul class="case__skills">' + COPY[id].skills.map(function (k) { return '<li>' + k + '</li>'; }).join('') + '</ul>' +
      '<button class="case__open" type="button" data-open-project="' + id + '">View project <span aria-hidden="true">&#8594;</span></button>';
    if (title && title.parentNode) title.parentNode.insertBefore(intro, title.nextSibling);

    intro.querySelector('[data-open-project]').addEventListener('click', function () { openSheet(id, sec, title, chip, cover); });
  });

  function openSheet(id, sec, title, chip, cover) {
    var copy = COPY[id] || {};
    titleEl.textContent = title ? title.childNodes[0].textContent.trim() : '';
    catEl.textContent = chip ? chip.textContent.trim() : '';
    catEl.hidden = !chip;
    sumEl.textContent = copy.summary || '';
    skillsEl.innerHTML = (copy.skills || []).map(function (k) { return '<li>' + k + '</li>'; }).join('');
    if (cover) { coverEl.src = cover.currentSrc || cover.getAttribute('src'); coverEl.alt = cover.alt || ''; sheet.querySelector('.sheet__cover').hidden = false; }
    else { sheet.querySelector('.sheet__cover').hidden = true; }

    bodyEl.innerHTML = '';
    [].slice.call(sec.children).forEach(function (k) {
      if (k.classList.contains('workgroup__title') || k.classList.contains('case__intro')) return;
      if (k.classList.contains('case__grid') || k.classList.contains('agarlygrid') || k.classList.contains('logos')) return;
      if (k.classList.contains('case__blocks')) {
        [].slice.call(k.querySelectorAll('.case__four')).forEach(function (f) {
          var lab = f.querySelector('.case__label'), pp = f.querySelector('p, ul');
          if (lab && pp) bodyEl.appendChild(row(lab.textContent.trim(), pp.innerHTML));
        });
        return;
      }
      if (k.classList.contains('case__block')) {
        var sub = k.querySelector('.case__sub');
        if (sub) bodyEl.appendChild(head(sub.textContent.trim()));
        [].slice.call(k.querySelectorAll('.case__four')).forEach(function (f) {
          var lab = f.querySelector('.case__label'), pp = f.querySelector('p, ul');
          if (lab && pp) bodyEl.appendChild(row(lab.textContent.trim(), pp.innerHTML));
        });
        [].slice.call(k.children).forEach(function (c) {
          if (c.tagName === 'P') {
            var pEl = document.createElement('p');
            pEl.className = 'sheet__p';
            pEl.innerHTML = c.innerHTML;
            bodyEl.appendChild(pEl);
          }
        });
        return;
      }
      if (k.classList.contains('case__line')) {
        var link = document.createElement('p');
        link.className = 'sheet__link';
        link.innerHTML = k.innerHTML;
        bodyEl.appendChild(link);
      }
    });

    /* the full presentation, when the project has one */
    var oldCta = sheet.querySelector('.sheet__cta');
    if (oldCta) oldCta.remove();
    var deck = sec.querySelector('.case__line a');
    if (deck) {
      var cta = document.createElement('a');
      cta.className = 'sheet__cta';
      cta.href = deck.getAttribute('href');
      cta.target = '_blank';
      cta.rel = 'noopener';
      cta.innerHTML = 'View full campaign presentation <span aria-hidden="true">&#8599;</span>';
      skillsEl.parentNode.insertBefore(cta, skillsEl.nextSibling);
    }

    galEl.innerHTML = '';
    var figs = [].slice.call(sec.querySelectorAll('figure')).filter(function (f) {
      return f.querySelector('img') && !f.closest('.logos');
    });
    figs.forEach(function (f) {
      var im = f.querySelector('img');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sheet__thumb';
      b.innerHTML = '<img alt="" loading="lazy" />';
      b.querySelector('img').src = im.currentSrc || im.getAttribute('src');
      b.querySelector('img').alt = im.alt || '';
      b.addEventListener('click', function () {
        shutSheet();
        setTimeout(function () { f.click(); }, 60);
      });
      galEl.appendChild(b);
    });
    var galTitle = sheet.querySelector('.sheet__galtitle');
    var showGal = figs.length > 1;
    galEl.hidden = !showGal;
    if (galTitle) galTitle.hidden = !showGal;

    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    sheet.querySelector('.sheet__scroll').scrollTop = 0;
    if (closeEl) closeEl.focus({ preventScroll: true });
  }

  function shutSheet() {
    sheet.hidden = true;
    document.body.style.overflow = '';
  }
  if (closeEl) closeEl.addEventListener('click', shutSheet);
  if (doneEl) doneEl.addEventListener('click', shutSheet);
  sheet.addEventListener('click', function (e) { if (e.target === sheet) shutSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) shutSheet(); });
})();
