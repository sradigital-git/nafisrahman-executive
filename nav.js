/* nav.js — one-screen linear stepper, carousels (mobile) and auto-fit. Used by index.html (desktop) and mobile.html. */
(function () {
  'use strict';
  var ORDER = ['home', 'education', 'skills', 'experience', 'achievements', 'projects', 'seminars', 'contact'];
  var LABEL = { home: 'Home', education: 'Education', skills: 'Skills', experience: 'Experience', achievements: 'Achievements', projects: 'Projects', seminars: 'Seminars', contact: 'Contact' };
  var view = document.documentElement.getAttribute('data-view');
  var isMobile = view === 'mobile';
  var $ = function (id) { return document.getElementById(id); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* keep the visitor on the layout that suits their screen */
  if (window.matchMedia) {
    var mq = window.matchMedia('(min-width:1024px)');
    var onMq = function () {
      if (view === 'desktop' && !mq.matches) location.replace('mobile.html' + location.hash);
      if (view === 'mobile' && mq.matches) location.replace('index.html' + location.hash);
    };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  var panels = ORDER.map($);
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link, .phone-nav-link'));
  var prevBtn = $('prev-page-btn'), nextBtn = $('next-page-btn');
  var prevLabel = $('prev-page-label'), nextLabel = $('next-page-label');
  var counter = $('page-counter'), dotsWrap = $('linear-dots'), phoneNav = $('phone-nav');
  var cur = 0;

  dotsWrap.innerHTML = ORDER.map(function (id, i) {
    return '<button type="button" role="tab" data-idx="' + i + '" aria-label="Go to ' + LABEL[id] + '"></button>';
  }).join('');
  var dots = Array.prototype.slice.call(dotsWrap.querySelectorAll('button'));

  /* ---------- fit: shrink the page content until nothing needs scrolling ---------- */
  var fitRaf = 0;
  function fit() {
    cancelAnimationFrame(fitRaf);
    fitRaf = requestAnimationFrame(function () {
      var p = panels[cur], w = p && p.firstElementChild;
      if (!w) return;
      w.style.zoom = '';
      var z = 1;
      while (z > 0.58 && p.scrollHeight > p.clientHeight + 1) { z -= 0.03; w.style.zoom = z.toFixed(2); }
    });
  }

  function showPage(idx, silent) {
    cur = Math.max(0, Math.min(ORDER.length - 1, idx));
    var id = ORDER[cur];
    panels.forEach(function (p, i) { p.classList.toggle('hidden', i !== cur); });
    navLinks.forEach(function (a) {
      var on = a.getAttribute('data-go') === id;
      a.setAttribute('data-active', on ? 'true' : 'false');
      if (on) {
        a.setAttribute('aria-current', 'page');
        if (phoneNav) phoneNav.scrollTo({ left: a.offsetLeft - (phoneNav.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
      } else a.removeAttribute('aria-current');
    });
    dots.forEach(function (d, i) {
      var on = i === cur;
      d.className = 'h-2 rounded-full transition-all duration-state-change ' + (on ? 'w-6 bg-primary' : 'w-2 bg-outline hover:bg-secondary');
      d.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    counter.textContent = pad(cur + 1) + ' / ' + pad(ORDER.length);
    prevBtn.disabled = cur === 0;
    nextBtn.disabled = cur === ORDER.length - 1;
    if (prevLabel) prevLabel.textContent = cur > 0 ? LABEL[ORDER[cur - 1]] : 'Start';
    if (nextLabel) nextLabel.textContent = cur < ORDER.length - 1 ? LABEL[ORDER[cur + 1]] : 'End';
    if (!silent && window.history && history.replaceState) history.replaceState(null, '', '#' + id);
    panels[cur].scrollTop = 0;
    fit();
  }

  document.querySelectorAll('[data-go]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      var i = ORDER.indexOf(el.getAttribute('data-go'));
      if (i !== -1) { e.preventDefault(); showPage(i); }
    });
  });
  dotsWrap.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-idx]');
    if (b) showPage(+b.getAttribute('data-idx'));
  });
  prevBtn.addEventListener('click', function () { showPage(cur - 1); });
  nextBtn.addEventListener('click', function () { showPage(cur + 1); });
  document.addEventListener('keydown', function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return;
    var modal = $('admin-modal');
    if (modal && !modal.classList.contains('hidden')) return;
    if (e.key === 'ArrowRight') showPage(cur + 1);
    if (e.key === 'ArrowLeft') showPage(cur - 1);
  });
  window.addEventListener('hashchange', function () {
    var i = ORDER.indexOf(location.hash.slice(1));
    if (i !== -1 && i !== cur) showPage(i, true);
  });

  /* ---------- experience filter (desktop) ---------- */
  var filterWrap = $('exp-filters'), activeCat = 'all';
  var BTN_ON = 'bg-primary text-on-primary border-primary', BTN_OFF = 'bg-surface text-on-surface border-outline';
  function applyFilter() {
    var cats = [];
    document.querySelectorAll('.exp-item').forEach(function (it) {
      var c = it.getAttribute('data-exp-cat'); if (c && cats.indexOf(c) === -1) cats.push(c);
    });
    if (activeCat !== 'all' && cats.indexOf(activeCat) === -1) activeCat = 'all';
    document.querySelectorAll('.exp-item').forEach(function (it) {
      it.classList.toggle('hidden', !(activeCat === 'all' || it.getAttribute('data-exp-cat') === activeCat));
    });
    if (!filterWrap) return;
    var list = ['all'].concat(cats);
    filterWrap.innerHTML = '';
    list.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('data-exp-filter', c); b.setAttribute('aria-pressed', c === activeCat ? 'true' : 'false');
      b.className = 'px-3.5 py-1.5 rounded-full border font-label text-label-sm ' + (c === activeCat ? BTN_ON : BTN_OFF);
      b.textContent = c === 'all' ? 'All' : (c === 'Work / Practice' ? 'Work' : c);
      filterWrap.appendChild(b);
    });
  }
  if (filterWrap) filterWrap.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-exp-filter]'); if (!b) return;
    activeCat = b.getAttribute('data-exp-filter'); applyFilter(); fit();
  });

  /* ---------- carousels (mobile projects / seminars) ---------- */
  var carIdx = { proj: 0, sem: 0 };
  function updateCar(name) {
    var slides = Array.prototype.slice.call(document.querySelectorAll('.' + name + '-slide'));
    if (!slides.length) return;
    carIdx[name] = Math.max(0, Math.min(slides.length - 1, carIdx[name]));
    slides.forEach(function (s, i) { s.classList.toggle('hidden', i !== carIdx[name]); });
    var c = $(name + '-counter');
    if (c) c.textContent = pad(carIdx[name] + 1) + ' / ' + pad(slides.length);
  }
  function stepCar(name, dir) {
    var n = document.querySelectorAll('.' + name + '-slide').length; if (!n) return;
    carIdx[name] = (carIdx[name] + dir + n) % n; updateCar(name); fit();
  }
  document.querySelectorAll('[data-car]').forEach(function (b) {
    b.addEventListener('click', function () { stepCar(b.getAttribute('data-car'), +b.getAttribute('data-dir')); });
  });
  [['proj', 'proj-track'], ['sem', 'sem-track']].forEach(function (pair) {
    var el = $(pair[1]); if (!el) return;
    var x0 = null, y0 = null;
    el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) stepCar(pair[0], dx < 0 ? 1 : -1);
    }, { passive: true });
  });

  function refresh() { applyFilter(); updateCar('proj'); updateCar('sem'); fit(); }
  window.PortfolioNav = { refresh: refresh, fit: fit };

  var t0;
  window.addEventListener('resize', function () { clearTimeout(t0); t0 = setTimeout(fit, 80); });
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });
  window.addEventListener('load', function () { fit(); setTimeout(fit, 400); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  document.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'IMG') fit(); }, true);

  applyFilter(); updateCar('proj'); updateCar('sem');
  var start = ORDER.indexOf(decodeURIComponent((location.hash || '').slice(1)));
  showPage(start === -1 ? 0 : start, true);
})();
