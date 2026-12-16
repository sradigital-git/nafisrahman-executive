/* fit.js — one-screen page router, carousels and auto-fit. Shared by all 8 themes. */
(function () {
  var main = document.querySelector('main'), header = document.querySelector('header');
  if (!main || !header) return;
  var html = document.documentElement;
  var ORDER = ['home', 'education', 'skills', 'experience', 'achievements', 'projects', 'seminars', 'contact'];
  var LABEL = { home: 'Home', education: 'Education', skills: 'Skills', experience: 'Experience', achievements: 'Achievements', projects: 'Projects', seminars: 'Seminars', contact: 'Contact' };
  var NOUN = { achievements: 'Achievement', projects: 'Project', seminars: 'Seminar' };
  var CAROUSELS = { achievements: 1, projects: 1, seminars: 1 };
  var pages = {}, cur = null, car = {};

  ORDER.forEach(function (id) {
    var s = document.getElementById(id);
    if (s && s.parentElement === main) { s.setAttribute('data-page', id); pages[id] = [s]; }
  });
  var qf = main.querySelector(':scope>section[aria-label="Quick Facts"]');
  if (qf && pages.home) { qf.setAttribute('data-page', 'home'); pages.home.push(qf); }
  var ids = ORDER.filter(function (i) { return pages[i]; });
  if (ids.length < 2) return;
  html.classList.add('fit');

  var ARR_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
  var ARR_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';

  /* ---------- theme colours, read from each theme's own tokens ---------- */
  function theme() {
    var cv = document.querySelector('header a[href*="cv" i].bg-primary, header a.bg-primary, a.bg-primary, button.bg-primary');
    var bg = getComputedStyle(document.body).backgroundColor;
    var acc = cv ? getComputedStyle(cv).backgroundColor : null;
    if (acc && !/rgba\(0, 0, 0, 0\)/.test(acc)) {
      html.style.setProperty('--fit-accent', acc);
      html.style.setProperty('--fit-on-accent', getComputedStyle(cv).color);
    }
    var hb = getComputedStyle(header).backgroundColor;
    html.style.setProperty('--fit-bar-bg', /rgba\(0, 0, 0, 0\)|transparent/.test(hb) ? bg : hb);
  }

  /* ---------- tag page structure (idempotent: site.js may re-render content later) ---------- */
  function tag() {
    ids.forEach(function (id) {
      pages[id].forEach(function (s) {
        var wrap = s.querySelector(':scope>div:not([aria-hidden])');
        if (!wrap) return;
        wrap.classList.add('fit-wrap');
        if (id === 'home' && s === qf) wrap.classList.remove('fit-wrap');
        var head = wrap.firstElementChild;
        if (id !== 'home' && id !== 'contact' && head) head.classList.add('fit-head');
        if (id === 'contact') { var h = wrap.firstElementChild; if (h) { h.classList.add('fit-info'); var hh = h.firstElementChild; if (hh) hh.classList.add('fit-head'); } }
        if (CAROUSELS[id]) tagCarousel(id, s, wrap);
      });
    });
  }

  function common(a, b) { while (a && !a.contains(b)) a = a.parentElement; return a; }

  function tagCarousel(id, s, wrap) {
    var items;
    if (id === 'achievements') {
      items = [];
      [].forEach.call(wrap.querySelectorAll('h3'), function (h3) {
        if (h3.closest('.fit-head') || h3.closest('.fit-ctl')) return;
        var rows = h3.nextElementSibling, col = h3.parentElement; if (!rows || !col) return;
        var group = h3.textContent.trim(); h3.classList.add('fit-group-h');
        col.classList.add('fit-contents'); rows.classList.add('fit-contents');
        [].forEach.call(rows.children, function (r) { r.setAttribute('data-group', group); items.push(r); });
      });
    } else {
      items = [].slice.call(wrap.querySelectorAll('article'));
    }
    if (!items.length) { s.classList.remove('fit-car'); return; }
    s.classList.add('fit-car');
    var track = items.length > 1 ? common(items[0], items[items.length - 1]) : items[0].parentElement;
    if (id === 'achievements') { track = items[0].parentElement; while (track && track.classList.contains('fit-contents')) track = track.parentElement; }
    if (!track || track === wrap) { track = items[0].parentElement; }
    track.classList.add('fit-track');
    items.forEach(function (it) {
      it.classList.add('fit-slide');
      if (id !== 'achievements') {
        var kids = [].slice.call(it.children);
        kids.forEach(function (k) { if (k.querySelector('img') || k.tagName === 'IMG') k.classList.add('fit-media'); else k.classList.add('fit-body'); });
      }
    });
    /* ancestors between wrap and track fill the height */
    for (var p = track.parentElement; p && p !== wrap; p = p.parentElement) if (!p.classList.contains('fit-contents')) p.classList.add('fit-chain');
    if (!car[id]) buildControls(id, wrap);
    car[id].track = track;
    if (wrap.lastElementChild !== car[id].ctl) wrap.appendChild(car[id].ctl); /* keep controls last */
    car[id].track.removeEventListener('scroll', car[id].onscroll);
    car[id].track.addEventListener('scroll', car[id].onscroll, { passive: true });
    updateCarousel(id);
  }

  function slidesOf(id) { return [].slice.call(car[id].track.querySelectorAll('.fit-slide')); }

  function buildControls(id, wrap) {
    var ctl = document.createElement('div');
    ctl.className = 'fit-ctl';
    ctl.setAttribute('role', 'group'); ctl.setAttribute('aria-label', LABEL[id] + ' navigation');
    ctl.innerHTML = '<button type="button" data-d="-1" aria-label="Previous ' + NOUN[id].toLowerCase() + '">' + ARR_L + '</button>' +
      '<div class="fit-prog"><div class="fit-count" aria-live="polite"></div><div class="fit-dots"></div><div class="fit-now"></div></div>' +
      '<button type="button" data-d="1" aria-label="Next ' + NOUN[id].toLowerCase() + '">' + ARR_R + '</button>';
    var c = car[id] = { ctl: ctl, idx: 0, raf: 0 };
    c.onscroll = function () { if (!c.raf) c.raf = requestAnimationFrame(function () { c.raf = 0; updateCarousel(id); }); };
    ctl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-d')) go(id, c.idx + (+b.getAttribute('data-d')));
      else if (b.hasAttribute('data-i')) go(id, +b.getAttribute('data-i'));
    });
  }

  function go(id, i) {
    var sl = slidesOf(id); if (!sl.length) return;
    i = Math.max(0, Math.min(sl.length - 1, i));
    var t = car[id].track, el = sl[i];
    t.scrollTo({ left: el.offsetLeft - (t.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
  }

  function updateCarousel(id) {
    var c = car[id]; if (!c) return;
    var sl = slidesOf(id), t = c.track; if (!sl.length) return;
    var mid = t.scrollLeft + t.clientWidth / 2, best = 0, bd = 1e9;
    sl.forEach(function (el, i) { var d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
    c.idx = best;
    sl.forEach(function (el, i) { el.classList.toggle('is-active', i === best); el.setAttribute('aria-hidden', i === best ? 'false' : 'true'); el.inert = i !== best && false; });
    var n = sl.length, pad = function (x) { return (x < 10 ? '0' : '') + x; };
    c.ctl.querySelector('.fit-count').innerHTML = pad(best + 1) + ' <small>/ ' + pad(n) + '</small>';
    var dots = c.ctl.querySelector('.fit-dots');
    if (dots.children.length !== n) {
      dots.innerHTML = sl.map(function (_, i) { return '<button type="button" data-i="' + i + '" aria-label="Go to ' + NOUN[id].toLowerCase() + ' ' + (i + 1) + '"><i></i></button>'; }).join('');
    }
    [].forEach.call(dots.children, function (d, i) { if (i === best) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    var title = sl[best].querySelector('h3'); if (!title) { var tt = sl[best].querySelector('p span, span'); title = tt; }
    c.ctl.querySelector('.fit-now').textContent = title ? title.textContent.trim() : '';
    c.ctl.querySelector('[data-d="-1"]').disabled = best === 0;
    c.ctl.querySelector('[data-d="1"]').disabled = best === n - 1;
  }

  /* ---------- bottom bar: prev page · dots · next page ---------- */
  var bar = document.createElement('nav');
  bar.id = 'fit-bar'; bar.setAttribute('aria-label', 'Pages');
  bar.innerHTML = '<a href="#" data-dir="-1"></a><div id="fit-dots"></div><a href="#" data-dir="1"></a>';
  main.after(bar);
  /* permanent labelled menu for screens narrower than the header nav (<1280px) */
  var tabs = document.createElement('nav');
  tabs.id = 'fit-tabs'; tabs.setAttribute('aria-label', 'Main menu');
  tabs.innerHTML = ids.map(function (id) { return '<a href="#' + id + '" data-p="' + id + '">' + LABEL[id] + '</a>'; }).join('');
  header.appendChild(tabs); /* menu sits at the top, inside the header */
  var dotsEl = bar.querySelector('#fit-dots');
  dotsEl.innerHTML = ids.map(function (id) { return '<a href="#' + id + '" data-p="' + id + '" aria-label="' + LABEL[id] + '"><i></i></a>'; }).join('');

  /* ---------- show a page ---------- */
  function show(id, inner) {
    if (!pages[id]) id = 'home';
    cur = id;
    ids.forEach(function (k) { pages[k].forEach(function (s) { s.classList.toggle('fit-current', k === id); }); });
    var i = ids.indexOf(id), pv = bar.children[0], nx = bar.children[2];
    function set(a, tid, left) {
      if (!tid) { a.className = 'pl-empty'; a.innerHTML = '&nbsp;'; a.removeAttribute('href'); return; }
      a.className = ''; a.href = '#' + tid;
      a.innerHTML = left ? '<span aria-hidden="true">←</span><span class="lbl">' + LABEL[tid] + '</span>' : '<span class="lbl">' + LABEL[tid] + '</span><span aria-hidden="true">→</span>';
    }
    set(pv, ids[i - 1], true); set(nx, ids[i + 1], false);
    [].forEach.call(document.querySelectorAll('.nav-link,#fit-dots a,#fit-tabs a'), function (a) {
      var h = a.getAttribute('href'); if (!h || h.charAt(0) !== '#') return;
      var on = h === '#' + id; a.setAttribute('data-active', on ? 'true' : 'false');
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var ta = tabs.querySelector('[aria-current="page"]');
    if (ta && tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: ta.offsetLeft - (tabs.clientWidth - ta.offsetWidth) / 2, behavior: 'auto' });
    var base = document.title.split(' | ').pop();
    document.title = id === 'home' ? base : LABEL[id] + ' | ' + base;
    main.style.backgroundColor = getComputedStyle(pages[id][0]).backgroundColor;
    window.scrollTo(0, 0);
    layout();
    if (CAROUSELS[id] && car[id]) { var c = car[id]; c.track.style.scrollBehavior = 'auto'; go(id, inner ? slidesOf(id).indexOf(inner.closest('.fit-slide')) : 0); requestAnimationFrame(function () { c.track.style.scrollBehavior = ''; updateCarousel(id); }); }
  }
  function route() {
    var h = decodeURIComponent((location.hash || '').slice(1)), inner = null, id = h;
    if (h && !pages[h]) { var el = document.getElementById(h); if (el) { var sec = el.closest('main>section[data-page]'); if (sec) { id = sec.getAttribute('data-page'); inner = el; } } }
    show(pages[id] ? id : 'home', inner);
  }

  /* ---------- guarantee: nothing scrolls. Shrink the page content until it fits ---------- */
  var busy = false;
  function layout() {
    if (busy || !cur) return; busy = true;
    try {
      if (!CAROUSELS[cur]) {
        pages[cur].forEach(function (s) {
          var w = s.querySelector('.fit-wrap') || s.firstElementChild; if (!w) return;
          /* decorative shapes must not count as overflow */
          var deco = [].slice.call(s.querySelectorAll('.absolute[aria-hidden],:scope>[aria-hidden]'));
          deco.forEach(function (d) { d.style.display = 'none'; });
          w.style.zoom = ''; var z = 1;
          while (z > 0.5 && (s.scrollHeight > s.clientHeight + 2 || s.scrollWidth > s.clientWidth + 2)) { z -= 0.03; w.style.zoom = z.toFixed(2); }
          deco.forEach(function (d) { d.style.display = ''; });
        });
      } else updateCarousel(cur);
    } finally { busy = false; }
  }
  var t0; function later() { clearTimeout(t0); t0 = setTimeout(function () { tag(); layout(); }, 60); }
  window.addEventListener('resize', later);
  window.addEventListener('orientationchange', later);
  window.addEventListener('load', function () { theme(); tag(); layout(); setTimeout(later, 400); });
  main.addEventListener('load', later, true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  new MutationObserver(function (m) {
    if (m.some(function (r) {
      var el = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      if (el && el.closest && el.closest('.fit-ctl')) return false;
      if (r.type === 'childList' && [].every.call(r.addedNodes, function (n) { return n.classList && n.classList.contains('fit-ctl'); }) && [].every.call(r.removedNodes, function (n) { return n.classList && n.classList.contains('fit-ctl'); })) return false;
      return r.type === 'childList' || r.type === 'characterData';
    })) later();
  }).observe(main, { childList: true, subtree: true, characterData: true });

  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '')) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var d = e.key === 'ArrowRight' ? 1 : -1, i = ids.indexOf(cur);
    if (CAROUSELS[cur] && car[cur]) {
      var c = car[cur], n = slidesOf(cur).length, j = c.idx + d;
      if (j >= 0 && j < n) { go(cur, j); return; }
    }
    if (ids[i + d]) location.hash = ids[i + d];
  });
  theme(); tag(); route();
})();
