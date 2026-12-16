/* site.js — Supabase wiring for the public site: live content, admin login and the contact form.
   Reads window.SUPABASE_URL / window.SUPABASE_ANON_KEY from supabase-config.js.
   Data comes from table `portfolio_content` (row id = 'main'); messages go to table `messages`. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var LOGIN_DOMAIN = '@nafisrahman.example.com';   /* admin "username" is turned into username@this-domain */
  var ADMIN_PAGE = 'admin.html';

  var db = null;
  try {
    if (window.supabase && window.SUPABASE_URL && window.SUPABASE_ANON_KEY) {
      db = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
    }
  } catch (err) { console.warn('Supabase unavailable', err); }

  /* ---------------- admin login modal ---------------- */
  var modal = $('admin-modal'), loginForm = $('admin-login-form'), loginStatus = $('admin-login-status');
  function openModal() { if (!modal) return; modal.classList.remove('hidden'); var u = loginForm && loginForm.elements.admin_email; if (u) setTimeout(function () { u.focus(); }, 30); }
  function closeModal() { if (modal) modal.classList.add('hidden'); }
  document.querySelectorAll('[data-open-admin]').forEach(function (b) { b.addEventListener('click', openModal); });
  if ($('admin-modal-close')) $('admin-modal-close').addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  function say(el, msg) { if (!el) return; el.classList.remove('hidden'); el.textContent = msg; }
  if (loginForm) loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!db) return say(loginStatus, 'Login is unavailable right now. Please try again later.');
    say(loginStatus, 'Signing in…');
    db.auth.signInWithPassword({
      email: loginForm.elements.admin_email.value.trim().toLowerCase() + LOGIN_DOMAIN,
      password: loginForm.elements.admin_password.value
    }).then(function (res) {
      if (res.error) return say(loginStatus, 'Login failed: ' + res.error.message);
      say(loginStatus, 'Signed in. Opening dashboard…');
      loginForm.querySelectorAll('input,button').forEach(function (x) { x.disabled = true; });
      location.href = ADMIN_PAGE;
    }).catch(function (err) { say(loginStatus, 'Login failed: ' + err.message); });
  });

  /* ---------------- contact form -> messages table ---------------- */
  var cf = $('contact-form'), ok = $('form-success');
  if (cf) {
    var okDefault = ok ? ok.textContent : '';
    var trap = document.createElement('input');          /* honeypot: bots fill it, people never see it */
    trap.type = 'text'; trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off';
    trap.setAttribute('aria-hidden', 'true');
    trap.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
    cf.appendChild(trap);
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = cf.elements, btn = cf.querySelector('[type=submit]');
      if (btn) btn.disabled = true;
      var send = trap.value || !db ? Promise.resolve({ error: trap.value ? null : { message: 'offline' } })
        : db.from('messages').insert({ name: f.name.value.trim(), email: f.email.value.trim(), subject: f.subject.value.trim(), message: f.message.value.trim() });
      send.then(function (res) { return !!(res && res.error); }, function () { return true; }).then(function (failed) {
        if (btn) btn.disabled = false;
        if (ok) {
          ok.textContent = failed ? 'Sorry, your message could not be sent. Please try again or email me directly.' : okDefault;
          ok.classList.remove('hidden');
          if (window.PortfolioNav) window.PortfolioNav.fit();
        }
        if (!failed) cf.reset();
      });
    });
  }

  /* ---------------- live content ---------------- */
  var BADGE = {
    Competition: 'bg-primary-container text-on-primary-container',
    Volunteering: 'bg-accent-container text-on-accent-container',
    other: 'bg-surface-container text-on-surface'
  };
  var BADGE_ALL = (BADGE.Competition + ' ' + BADGE.Volunteering + ' ' + BADGE.other).split(' ');

  function safeUrl(v) { v = String(v == null ? '' : v); return /^\s*(javascript|vbscript|data):/i.test(v) ? '#' : v; }
  function tpl(s, ctx) {
    var tokens = 0, blanks = 0;
    var out = s.replace(/\{(\w+)\}/g, function (_, k) {
      tokens++; var v = ctx[k];
      if (v == null || v === '') { blanks++; return ''; }
      return String(v);
    });
    return { text: out, empty: tokens > 0 && blanks === tokens };
  }
  function each(root, sel, fn) {
    if (root.matches && root.matches(sel)) fn(root);
    root.querySelectorAll(sel).forEach(fn);
  }
  function chips(el, arr) {
    if (!el.firstElementChild && !el.__tpl) return;
    var t = el.__tpl || (el.__tpl = el.firstElementChild.cloneNode(true));
    el.replaceChildren.apply(el, arr.map(function (v) { var n = t.cloneNode(true); n.textContent = v; return n; }));
  }
  /* scoped=true: binding one list item (empty values hide their element); false: page-level, skips list contents */
  function bind(root, ctx, scoped) {
    var skip = function (el) { return !scoped && el.closest('[data-list]'); };
    each(root, '[data-f],[data-ft],[data-p]', function (el) {
      if (skip(el)) return;
      var r = el.hasAttribute('data-ft') ? tpl(el.getAttribute('data-ft'), ctx) : tpl('{' + (el.getAttribute('data-f') || el.getAttribute('data-p')) + '}', ctx);
      if (!(r.empty && !scoped)) el.textContent = r.text;
      if (scoped) el.hidden = r.empty;
    });
    ['href', 'src', 'alt'].forEach(function (a) {
      each(root, '[data-' + a + ']', function (el) {
        if (skip(el)) return;
        var r = tpl(el.getAttribute('data-' + a), ctx);
        if (a === 'alt') { el.setAttribute('alt', r.text); return; }
        if (r.empty) { if (scoped) el.hidden = true; return; }
        el.setAttribute(a, safeUrl(r.text));
      });
    });
    each(root, '[data-needs]', function (el) { if (!skip(el)) el.hidden = !ctx[el.getAttribute('data-needs')]; });
    each(root, '[data-chips]', function (el) {
      if (skip(el)) return;
      var arr = ctx[el.getAttribute('data-chips')]; if (Array.isArray(arr)) chips(el, arr);
    });
  }
  function renderList(el, items, base) {
    var sl = (el.getAttribute('data-slice') || '').split(':');
    if (sl.length === 2) items = items.slice(sl[0] === '' ? 0 : +sl[0], sl[1] === '' ? undefined : +sl[1]);
    var t = el.__tpl || (el.__tpl = el.firstElementChild && el.firstElementChild.cloneNode(true));
    if (!t) return;
    var catKey = el.getAttribute('data-cat');
    el.replaceChildren.apply(el, items.map(function (it, i) {
      var node = t.cloneNode(true), ctx = Object.assign({}, base, it, { index: i + 1 });
      node.hidden = false; node.classList.remove('hidden');
      bind(node, ctx, true);
      if (catKey) node.setAttribute('data-exp-cat', it[catKey] || '');
      each(node, '[data-badge]', function (b) {
        BADGE_ALL.forEach(function (c) { b.classList.remove(c); });
        (BADGE[it.type] || BADGE.other).split(' ').forEach(function (c) { b.classList.add(c); });
      });
      return node;
    }));
  }
  function renderSkills(skills) {
    var grid = $('skills-grid'); if (!grid) return;
    var cards = Array.prototype.slice.call(grid.children);
    if (!cards.length) return;
    while (cards.length < skills.length) { var c = cards[cards.length - 1].cloneNode(true); grid.appendChild(c); cards.push(c); }
    cards.forEach(function (card, i) {
      var s = skills[i];
      if (!s) { card.hidden = true; return; }
      card.hidden = false;
      bind(card, { category: s.category, items: s.items || [] }, true);
    });
  }
  function applyTextMap(map) {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) { var n = w.currentNode; if (!n.parentElement.closest('script,style,#admin-modal')) nodes.push(n); }
    nodes.forEach(function (n) {
      var k = n.nodeValue.trim();
      if (k && Object.prototype.hasOwnProperty.call(map, k) && map[k] !== k) n.nodeValue = n.nodeValue.replace(k, function () { return map[k]; });
    });
    document.querySelectorAll('a[href],img[src]').forEach(function (el) {
      var a = el.tagName === 'A' ? 'href' : 'src', k = el.getAttribute(a);
      if (Object.prototype.hasOwnProperty.call(map, k) && map[k] !== k) el.setAttribute(a, safeUrl(map[k]));
    });
  }
  var isExp = function (x) { return x.section ? x.section === 'experience' : /experience|competition|volunteer|work|practice/i.test(x.type || ''); };

  function render(d) {
    var person = d.person || {}, edu = d.education || [], ach = d.achievements || [], sem = d.seminars || [], proj = d.projects || [];
    var base = Object.assign({}, person, {
      phoneDigits: String(person.phone || '').replace(/\D/g, ''),
      projectsCount: proj.length,
      eduYears: edu[0] ? edu[0].duration : '',
      topAchievement: ach[0] ? ach[0].title : ''
    });
    bind(document.body, base, false);
    document.querySelectorAll('[data-list]').forEach(function (el) {
      var key = el.getAttribute('data-list'), items;
      if (key === 'education') items = edu;
      else if (key === 'achievements') items = ach;
      else if (key === 'projects') items = proj;
      else if (key === 'experience') items = sem.filter(isExp);
      else if (key === 'seminars') items = sem.filter(function (x) { return !isExp(x); });
      else return;
      renderList(el, items, base);
    });
    renderSkills(d.skills || []);
    if (d.text) applyTextMap(d.text);              /* "Site text & links" tab in the dashboard */
    if (person.name) document.title = person.name + (person.title ? ' — ' + person.title : '');
    if (window.PortfolioNav) window.PortfolioNav.refresh();
  }

  if (db) {
    db.from('portfolio_content').select('data').eq('id', 'main').single().then(function (res) {
      var d = res && res.data && res.data.data;
      if (d && d.person) render(d);
    }, function (err) { console.warn('Could not load portfolio content', err); });
  }
  window.__renderPortfolio = render;   /* handy for testing */
})();
