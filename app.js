// Oven & Oak Bakery — own code. Lenis + GSAP/ScrollTrigger motion engine.
// Reference mechanism (Made Good): blueprint resolves to photo on scroll,
// pinned rebuild, word-fill, pinned walk, areas crossfade, horizontal rail.
// No reference code or assets copied.
(function () {
"use strict";
var $ = function (s, c) { return (c || document).querySelector(s); };
var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var hasGsap = !!(window.gsap && window.ScrollTrigger);
if (hasGsap) gsap.registerPlugin(ScrollTrigger);

/* ---------- Loader: always exits ---------- */
function doneLoading() { var p = $('.preloader'); if (p) p.classList.add('is-done'); }
window.addEventListener('load', function () { setTimeout(doneLoading, 400); });
setTimeout(doneLoading, 2500);

/* ---------- Page-transition wipe (Taxi-style, own code) ---------- */
var wipe = $('.page-wipe');
function wipeOut() {
  if (!wipe) return;
  if (hasGsap && !reduced) {
    gsap.set(wipe, { yPercent: 0, visibility: 'visible' });
    gsap.to(wipe, { yPercent: -100, duration: .7, ease: 'power3.inOut', delay: .15,
      onComplete: function () { gsap.set(wipe, { visibility: 'hidden' }); } });
  } else if (wipe) { wipe.style.display = 'none'; }
}
function wipeInThen(url) {
  if (!wipe || reduced || !hasGsap) { window.location.href = url; return; }
  gsap.set(wipe, { yPercent: 100, visibility: 'visible' });
  gsap.to(wipe, { yPercent: 0, duration: .55, ease: 'power3.inOut',
    onComplete: function () { window.location.href = url; } });
}
$$('a[href$=".html"], a[href*=".html?"]').forEach(function (a) {
  a.addEventListener('click', function (ev) {
    var href = a.getAttribute('href');
    if (!href || href.indexOf('http') === 0 || ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault(); wipeInThen(href);
  });
});
wipeOut();

/* ---------- Lenis smooth scroll: desktop AND touch ---------- */
var lenis = null;
window.__oo = { lenis: false, walk: 0, chapter: 0, rail: 0 };
try {
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: true, syncTouchLerp: 0.09, touchMultiplier: 1.4 });
    window.__oo.lenis = true;
    window.__oo.smoothTouch = !!(lenis.options && lenis.options.syncTouch);
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
} catch (e) { lenis = null; }
function scrollToEl(el) {
  if (lenis) lenis.scrollTo(el, { offset: -64 });
  else if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
}

/* ---------- Header solid after scroll + clock ---------- */
var header = $('.site-header'), hero = $('.hero');
function onScroll() {
  var y = window.scrollY || 0;
  if (header && !hero) header.classList.add('is-solid');
  if (header && hero) header.classList.toggle('is-solid', y > window.innerHeight * 0.85);
}
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
var clock = $('[data-clock]');
function tick() {
  if (!clock) return;
  try { clock.textContent = new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }) + ' IST'; } catch (e) {}
}
tick(); setInterval(tick, 20000);

/* ---------- Hero video: play the loop, muted ---------- */
var heroVideo = $('.hero__photo video');
if (heroVideo) {
  heroVideo.muted = true; heroVideo.playsInline = true;
  var playIt = function () { var p = heroVideo.play(); if (p && p.catch) p.catch(function () {}); };
  heroVideo.addEventListener('canplay', playIt); playIt();
}

/* ---------- HERO: wireframe -> photo/video resolve ON LOAD, then scroll parallax ----------
   Round-2 visibility fix: the old scrub-only timeline kept the hero stuck at
   progress 0 (video opacity 0, heading blur(8px)/opacity .2, caption + search
   invisible) until the user scrolled, and re-blurred on return to top. The
   .hero__photo container is opacity:0 in CSS until .is-resolved, a class the
   GSAP branch never added, so photo AND video were invisible at any scroll.
   Now the hero auto-resolves ~1.5-2s after load with no scrolling; the scroll
   scrub afterwards controls scale/parallax ONLY and can never hide or blur it. */
if (hero && hasGsap && !reduced) {
  var h1 = $('.hero h1'), cap = $('.hero__caption'), hbot = $('.hero__bottom');
  gsap.set('.hero__wire', { opacity: 1 });
  gsap.set(heroVideo, { opacity: 0, scale: 1.18 });
  gsap.set('.hero__photo img', { opacity: 1, scale: 1.08 });
  gsap.set([cap, hbot], { y: 30, opacity: 0 });
  var heroDone = false;
  function heroIntro() {
    if (heroDone) return; heroDone = true;
    hero.classList.add('is-resolved'); // CSS: .hero__photo opacity -> 1, h1 blur -> 0
    gsap.to('.hero__wire', { opacity: 0, duration: 1.4, ease: 'power2.out', delay: 0.1 });
    gsap.to(heroVideo, { opacity: 1, duration: 1.6, ease: 'power2.out', delay: 0.15 });
    gsap.to([cap, hbot], { y: 0, opacity: 1, duration: 0.9, ease: 'power2.out', delay: 0.35 });
  }
  window.addEventListener('load', function () { setTimeout(heroIntro, 350); });
  setTimeout(heroIntro, 1800); // fallback if load is slow
  gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=90%', scrub: 0.6, pin: true, anticipatePin: 1 }
  })
  .to('.hero__wire', { scale: 1.04, duration: 1, ease: 'none' }, 0)
  .to(heroVideo, { scale: 1, duration: 1, ease: 'none' }, 0)
  .to('.hero__photo img', { scale: 1, duration: 1, ease: 'none' }, 0);
} else if (hero) {
  // No GSAP / reduced motion: old timed resolve so the hero is never stuck on wireframe.
  setTimeout(function () { hero.classList.add('is-resolved'); }, 900);
  if (heroVideo) heroVideo.style.opacity = '1';
}

/* ---------- BUILD / rebuild chapters: scrubbed layer stack ---------- */
var chapters = $$('.chapter'), layers = $$('[data-layer]'),
    insetImg = $('#build-inset'), progress = $$('.build__progress i');
function setChapterFloat(p) {
  // p: 0..1 across the whole build section. Continuous, scrubbed.
  var idx = clamp(Math.floor(p * chapters.length), 0, chapters.length - 1);
  window.__oo.chapter = idx;
  chapters.forEach(function (c, j) { c.classList.toggle('is-active', j === idx); });
  layers.forEach(function (l, j) {
    var amt = clamp(p * chapters.length - j, 0, 1); // 0 = not yet built, 1 = in place
    l.style.opacity = String(amt);
    l.style.transform = 'translateY(' + ((1 - amt) * 46) + 'px) scale(' + (0.94 + 0.06 * amt) + ')';
  });
  if (insetImg && chapters[idx]) {
    var src = chapters[idx].getAttribute('data-photo');
    if (src && insetImg.getAttribute('src') !== src) insetImg.setAttribute('src', src);
  }
  progress.forEach(function (el, j) { el.classList.toggle('on', j <= Math.round(p * (progress.length - 1))); });
}
if (chapters.length) {
  if (hasGsap && !reduced) {
    // Lenis already lerps the scroll itself, so scrub:true (no extra smoothing)
    // keeps state exact: the final layer reaches 1.0, not 0.95.
    ScrollTrigger.create({ trigger: '.build', start: 'top 70%', end: 'bottom 55%', scrub: true,
      onUpdate: function (self) { window.__oo.buildP = self.progress; setChapterFloat(self.progress); } });
    setChapterFloat(0);
    // Sticky model gets a slow rotate-in as the section arrives.
    gsap.from('.build__model', { y: 60, opacity: 0.4, ease: 'none',
      scrollTrigger: { trigger: '.build', start: 'top 85%', end: 'top 30%', scrub: true } });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setChapterFloat(chapters.indexOf(e.target) / chapters.length); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    chapters.forEach(function (c) { io.observe(c); });
    setChapterFloat(0);
  }
}

/* ---------- WORK statement: word-by-word ink fill, scrubbed ---------- */
var workText = $('.work__text');
if (workText) {
  var words = $$('.w', workText);
  if (hasGsap && !reduced) {
    gsap.to(words, { color: '#1e2529', opacity: 1, stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: '.work', start: 'top 75%', end: 'bottom 55%', scrub: 0.5 } });
    gsap.from('.work__text img', { scale: 0.6, opacity: 0, stagger: 0.2, ease: 'none',
      scrollTrigger: { trigger: '.work', start: 'top 75%', end: 'bottom 55%', scrub: 0.5 } });
  } else {
    var wio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('lit'); });
    }, { threshold: .6 });
    words.forEach(function (w) { wio.observe(w); });
  }
}

/* ---------- WALK: pinned, scroll-scrubbed crossfade (fixes stacked-IO bug) ---------- */
var screens = $$('.walk__screen'), dots = $$('.walk__dots button');
function showWalk(i) {
  window.__oo.walk = i;
  screens.forEach(function (s, j) { s.classList.toggle('is-on', j === i); });
  dots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
  var n = $('#walk-num'); if (n) n.textContent = '0' + (i + 1) + ' / 06';
}
var walkST = null;
if (screens.length) {
  if (hasGsap && !reduced) {
    walkST = ScrollTrigger.create({
      trigger: '.walk__stage', start: 'top top', end: '+=260%', pin: true, anticipatePin: 1, scrub: true,
      onUpdate: function (self) {
        var idx = clamp(Math.floor(self.progress * screens.length), 0, screens.length - 1);
        showWalk(idx);
        // Slow Ken Burns on the active screen, scrubbed with the same progress.
        var frac = self.progress * screens.length - idx;
        var img = screens[idx] && screens[idx].querySelector('img');
        if (img) img.style.transform = 'scale(' + (1.12 - 0.12 * frac) + ')';
      }
    });
    showWalk(0);
  } else {
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { showWalk(i); var st = $('.walk__stage'); if (st) scrollToEl(st); });
    });
    showWalk(0);
  }
  // Dot click while pinned: jump the scrub position instead of a native scroll.
  dots.forEach(function (d, i) {
    d.addEventListener('click', function () {
      if (walkST) {
        var y = walkST.start + (i + 0.01) / screens.length * (walkST.end - walkST.start);
        if (lenis) lenis.scrollTo(y, { immediate: false });
        else window.scrollTo(0, y);
      }
    });
  });
}

/* ---------- AREAS: scrubbed crossfade through the 8 areas ---------- */
var areaItems = $$('.areas__list li'), areaImg = $('#area-photo'), areaCap = $('#area-cap');
function setArea(i) {
  areaItems.forEach(function (li, j) { li.classList.toggle('on', j === i); });
  var li = areaItems[i]; if (!li) return;
  var src = li.getAttribute('data-photo');
  if (areaImg && src && areaImg.getAttribute('src') !== src) {
    if (hasGsap && !reduced) {
      gsap.fromTo(areaImg, { opacity: 0.25, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out' });
    }
    areaImg.setAttribute('src', src);
  }
  if (areaCap) areaCap.textContent = li.getAttribute('data-cap') || '';
  var n = $('#area-num'); if (n) n.textContent = '0' + (i + 1) + ' / 08';
}
if (areaItems.length) {
  if (hasGsap && !reduced) {
    ScrollTrigger.create({ trigger: '.areas', start: 'top 70%', end: 'bottom 60%', scrub: true,
      onUpdate: function (self) { setArea(clamp(Math.floor(self.progress * areaItems.length), 0, areaItems.length - 1)); } });
  }
  areaItems.forEach(function (li, i) {
    li.addEventListener('click', function () { setArea(i); });
    li.addEventListener('mouseenter', function () { setArea(i); });
  });
  setArea(0);
}

/* ---------- RECENT rail: pinned horizontal scrub ---------- */
var rail = $('.recent__rail');
if (rail && hasGsap && !reduced) {
  var viewport = $('.recent__viewport');
  var getDist = function () { return Math.max(0, rail.scrollWidth - (viewport ? viewport.clientWidth : window.innerWidth)); };
  gsap.to(rail, { x: function () { return -getDist(); }, ease: 'none',
    scrollTrigger: {
      trigger: '.recent', start: 'top top', end: function () { return '+=' + (getDist() + window.innerHeight * 0.4); },
      pin: true, anticipatePin: 1, scrub: 0.6, invalidateOnRefresh: true,
      onUpdate: function (self) {
        window.__oo.rail = self.progress;
        var n = $('#rail-num'); if (n) n.textContent = String(clamp(Math.floor(self.progress * 10) + 1, 1, 10)).padStart(2, '0') + ' / 10';
      }
    } });
} else if (rail) {
  // Fallback: native horizontal scroll rail (old behaviour), still usable.
  rail.style.overflowX = 'auto';
}

/* ---------- Marquee + library banner ---------- */
if (hasGsap && !reduced) {
  var track = $('.marquee__track');
  if (track) gsap.to(track, { xPercent: -50, duration: 26, repeat: -1, ease: 'none' });
  var banner = $('.library-banner');
  if (banner) gsap.from(banner, { y: 50, opacity: 0, ease: 'power2.out',
    scrollTrigger: { trigger: banner, start: 'top 88%' } });
  $$('.chapter, .stage, .grid figure').forEach(function (el) {
    gsap.from(el, { y: 36, opacity: 0, duration: 0.8, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
}

/* ---------- Search / library filters / contact form (unchanged behaviour) ---------- */
$$('form[data-search]').forEach(function (f) {
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var q = f.querySelector('input').value || '';
    window.location.href = 'library.html?q=' + encodeURIComponent(q);
  });
});
$$('.search__chips a').forEach(function (a) {
  a.addEventListener('click', function (ev) {
    ev.preventDefault();
    window.location.href = 'library.html?q=' + encodeURIComponent(a.textContent.trim());
  });
});
var grid = $$('.grid figure');
$$('.filters button').forEach(function (b) {
  b.addEventListener('click', function () {
    $$('.filters button').forEach(function (x) { x.classList.remove('on'); });
    b.classList.add('on');
    var f = b.getAttribute('data-filter');
    grid.forEach(function (g) { g.style.display = (!f || f === 'all' || g.getAttribute('data-cat') === f) ? '' : 'none'; });
    var q = new URLSearchParams(location.search).get('q');
    if (q) grid.forEach(function (g) { if (g.style.display !== 'none' && g.textContent.toLowerCase().indexOf(q.toLowerCase()) === -1) g.style.display = 'none'; });
  });
});
(function () {
  var q = new URLSearchParams(location.search).get('q');
  if (q && grid.length) {
    var inp = $('#library-search'); if (inp) inp.value = q;
    grid.forEach(function (g) { if (g.textContent.toLowerCase().indexOf(q.toLowerCase()) === -1) g.style.display = 'none'; });
  }
})();
var cf = $('#contact-form');
if (cf) cf.addEventListener('submit', function (ev) {
  ev.preventDefault();
  var n = $('.note', cf.parentNode);
  if (n) n.textContent = 'Thank you — this is a demo enquiry for the imaginary Oven & Oak Bakery. Nothing was sent or kept.';
});
if (hasGsap) window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
