(async () => {
const O = {"activeTheme": "tech-enthusiast", "person": {"name": "Nafis Rahman", "title": "Full Stack Developer", "department": "Department of Computer Science & Engineering", "university": "University of Dhaka", "availability": "Open to Full Stack Roles & Internships", "location": "Dhaka, Bangladesh", "email": "nafis.rahman.demo@example.com", "phone": "+880 1700 123456", "cvUrl": "https://example.com/files/nafis-rahman-cv.pdf", "motto": "Learn continuously. Build thoughtfully. Create impact.", "portrait": "images/portrait.jpg", "heroStack": ["React", "Node.js", "Python", "JavaScript", "MySQL", "Git", "Figma", "Visual Studio Code"]}, "projects": [{"title": "CampusConnect", "category": "Web Application", "role": "Full Stack & UI Developer", "description": "A student-focused platform bringing campus announcements, resources, and event schedules into one clean workspace.", "stack": ["React", "Node.js", "CSS"], "image": "images/campusconnect.jpg", "liveDemo": "https://example.com/campusconnect", "sourceCode": "https://github.com/nafis-rahman-demo/campusconnect"}, {"title": "GreenSteps", "category": "Sustainability / Social Impact", "role": "Full Stack Concept & Interface", "description": "An interactive sustainability tracker encouraging students to build eco-friendly daily habits through challenges.", "stack": ["HTML", "CSS", "JavaScript"], "image": "images/greensteps.jpg", "liveDemo": "https://example.com/greensteps", "sourceCode": "https://github.com/nafis-rahman-demo/greensteps"}, {"title": "StudyMate", "category": "Productivity Tool", "role": "Front-End & UX Developer", "description": "A streamlined weekly study planner helping students organise coursework, goals, and revision sprints.", "stack": ["JavaScript", "HTML", "CSS"], "image": "images/studymate.jpg", "liveDemo": "https://example.com/studymate", "sourceCode": "https://github.com/nafis-rahman-demo/studymate"}], "seminars": [{"title": "Contestant — University Programming Contest", "type": "Competition", "organisation": "University of Dhaka", "duration": "2025", "description": "Solved algorithmic and data-structure problems under timed contest conditions, placing as a Top 20 Finalist.", "image": ""}, {"title": "Student Volunteer", "type": "Volunteering", "organisation": "University Tech Community", "duration": "2025–Present", "description": "Organise beginner-friendly coding sessions, coordinate tech events, and mentor peers in collaborative builds.", "image": ""}, {"title": "Project Presenter — Science & Technology Fair", "type": "Competition", "organisation": "Inter-College Technology Fair", "duration": "2023", "description": "Built and pitched a student web prototype before technical judges, earning Project Presentation Recognition.", "image": ""}, {"title": "Full Stack Practice & Open-Source Builds", "type": "Work / Practice", "organisation": "Independent Development", "duration": "2023–Present", "description": "Building responsive web applications with React, Node.js, Python, and MySQL while refining UI/UX craft.", "image": ""}, {"title": "BUNMUN", "type": "Model UN", "organisation": "Bangladesh University National Model United Nations", "duration": "", "description": "", "image": "images/seminar-bunmun.webp"}, {"title": "BUPF", "type": "Policy Forum", "organisation": "Bangladesh University Policy Forum", "duration": "", "description": "", "image": "images/seminar-bupf.webp"}, {"title": "BUYS", "type": "Youth Summit", "organisation": "Bangladesh University Youth Summit", "duration": "", "description": "", "image": "images/seminar-buys.webp"}], "education": [{"institution": "University of Dhaka", "degree": "Bachelor of Science (BSc) in Computer Science and Engineering (CSE)", "duration": "2024–2028", "result": "Currently studying"}, {"institution": "Dhaka College", "degree": "Higher Secondary Certificate (HSC) • Science Group", "duration": "2023", "result": "GPA 5.00"}, {"institution": "Government Laboratory High School", "degree": "Secondary School Certificate (SSC) • Science Group", "duration": "2021", "result": "GPA 5.00"}], "skills": [{"category": "Programming", "items": ["Python", "JavaScript", "C", "C++"]}, {"category": "Web Development", "items": ["React", "Node.js", "HTML", "CSS", "Responsive Web Design"]}, {"category": "Software & Tools", "items": ["Visual Studio Code", "Git", "GitHub", "Figma", "MySQL"]}, {"category": "Professional Skills", "items": ["Problem-solving", "Teamwork", "Communication", "Time management", "Critical thinking"]}], "achievements": [{"title": "University Programming Contest — Top 20 Finalist", "year": "2025"}, {"title": "Inter-College Science & Technology Fair — Project Presentation Award", "year": "2023"}, {"title": "HSC Academic Result — GPA 5.00 (Science)", "year": "2023"}, {"title": "SSC Academic Result — GPA 5.00 (Science)", "year": "2021"}]};
const db = supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
const $ = id => document.getElementById(id);
const st = document.createElement('style');
st.textContent = '#admin-modal:not(.hidden){position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.6);overflow:auto}';
document.head.append(st);
document.querySelectorAll('[data-open-admin]').forEach(b => b.addEventListener('click', () => $('admin-modal').classList.remove('hidden')));
const old = $('admin-login-form'), form = old.cloneNode(true);
old.replaceWith(form);
const user = form.elements.admin_email, pass = form.elements.admin_password, status = $('admin-login-status');
user.type = 'text'; user.placeholder = 'Username';
user.closest('label').querySelector('span').textContent = 'Username';
const hint = document.createElement('p');
hint.textContent = 'Demo login: username admin, password admin';
form.prepend(hint);
form.addEventListener('submit', async e => {
  e.preventDefault();
  status.classList.remove('hidden'); status.textContent = 'Signing in…';
  const { error } = await db.auth.signInWithPassword({ email: user.value.trim().toLowerCase() + '@nafisrahman.example.com', password: pass.value });
  if (error) status.textContent = 'Login failed: ' + error.message; else { status.textContent = 'Signed in. Opening dashboard…'; form.querySelectorAll('input,button').forEach(x => x.disabled = true); location.href = 'admin.html'; }
});

const cf0 = $('contact-form');
if (cf0) {
  const cf = cf0.cloneNode(true); cf0.replaceWith(cf);
  const ok = $('form-success'); let okPrev = null;
  const trap = document.createElement('input');
  trap.type = 'text'; trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off';
  trap.setAttribute('aria-hidden', 'true'); trap.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
  cf.append(trap);
  cf.addEventListener('submit', async e => {
    e.preventDefault();
    const f = cf.elements, btn = cf.querySelector('[type=submit]');
    if (btn) btn.disabled = true;
    let failed = false;
    if (!trap.value) {
      const { error } = await db.from('messages').insert({ name: f.name.value.trim(), email: f.email.value.trim(), subject: f.subject.value.trim(), message: f.message.value.trim() });
      failed = !!error;
    }
    if (btn) btn.disabled = false;
    if (ok) { if (failed) { if (okPrev === null) okPrev = ok.innerHTML; ok.textContent = 'Sorry, your message could not be sent. Please try again or email me directly.'; } else if (okPrev !== null) { ok.innerHTML = okPrev; okPrev = null; } ok.classList.remove('hidden'); }
    if (!failed) cf.reset();
  });
}

const { data: row } = await db.from('portfolio_content').select('data').eq('id', 'main').single();
if (!row || !row.data.text) return;
const d = row.data;
const OLD = { 'Thank you! Your message preview has been recorded in this interactive prototype.': 'Thank you! Your message has been sent.', 'Prototype form (demo preview only)': 'Your message goes straight to my inbox.' };
for (const k in OLD) if (d.text[k] === k) d.text[k] = OLD[k];
const texts = root => { const w = document.createTreeWalker(root, 4), a = []; while (w.nextNode()) if (!w.currentNode.parentElement.closest('script,style,#admin-modal')) a.push(w.currentNode); return a; };
const safe = v => /^\s*(javascript|data|vbscript):/i.test(v) ? '#' : v;
function fill(root, map) {
  const keys = Object.keys(map).filter(k => k && map[k] !== undefined && map[k] !== k).sort((a, b) => b.length - a.length);
  if (!keys.length) return;
  const re = new RegExp(keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  const swap = s => s.replace(re, m => map[m]);
  texts(root).forEach(t => t.nodeValue = swap(t.nodeValue));
  [root, ...root.querySelectorAll('[src],[href],[alt]')].forEach(el => ['src', 'href', 'alt'].forEach(a => {
    const v = el.getAttribute(a);
    if (v && swap(v) !== v) el.setAttribute(a, safe(swap(v)));
  }));
}
function chips(root, from, to) {
  let c = texts(root).find(t => t.nodeValue.trim() === from[0])?.parentElement;
  if (!c) return false;
  while (c.parentElement !== root && c.parentElement.textContent.trim() === from[0]) c = c.parentElement;
  c.parentElement.replaceChildren(...to.map(v => { const n = c.cloneNode(true); fill(n, { [from[0]]: v }); return n; }));
}
function list(root, o, n, key) {
  const els = o.map((item, i) => {
    const other = (o[i + 1] || o[i - 1])[key];
    let el = texts(root).find(t => t.nodeValue.includes(item[key]))?.parentElement;
    while (el && !el.parentElement.textContent.includes(other)) el = el.parentElement;
    return el;
  });
  if (els.some(e => !e)) return;
  const tpl = els[els.length - 1].cloneNode(true);
  for (let i = els.length; i < n.length; i++) { const c = tpl.cloneNode(true); els[i - 1].after(c); els.push(c); }
  els.forEach((el, i) => {
    const x = n[i], was = o[Math.min(i, o.length - 1)];
    if (!x) return el.remove();
    const map = {};
    for (const k in was) if (typeof was[k] === 'string') map[was[k]] = x[k] ?? '';
    if (was.stack && chips(el, was.stack, x.stack) === false) [', ', ' • '].forEach(s => map[was.stack.join(s)] = x.stack.join(s));
    fill(el, map);
  });
}
const exp = x => x.section ? x.section === 'experience' : /experience|competition|volunteer|work|practice/i.test(x.type);
list($('education'), O.education, d.education, 'institution');
list($('experience'), O.seminars.filter(exp), d.seminars.filter(exp), 'title');
list($('seminars'), O.seminars.filter(x => !exp(x)), d.seminars.filter(x => !exp(x)), 'title');
list($('projects'), O.projects, d.projects, 'title');
list($('achievements'), O.achievements, d.achievements, 'title');
[...$('skills').querySelectorAll('h3')].map(h => { let c = h; while (c.parentElement.querySelectorAll('h3').length === 1) c = c.parentElement; return c; })
  .forEach((card, i) => { if (O.skills[i] && d.skills[i]) chips(card, O.skills[i].items, d.skills[i].items); });
chips($('home'), O.person.heroStack, d.person.heroStack);
const map = {}, digits = v => v.replace(/\D/g, '');
for (const k in O.person) if (typeof O.person[k] === 'string') map[O.person[k]] = d.person[k];
map[digits(O.person.phone)] = digits(d.person.phone);
fill(document.body, map);
document.title = document.title.replace(O.person.name, d.person.name);
texts(document.body).forEach(n => { const k = n.nodeValue.trim(); if (Object.hasOwn(d.text, k) && d.text[k] !== k) n.nodeValue = n.nodeValue.replace(k, () => d.text[k]); });
document.querySelectorAll('a[href],img[src]').forEach(el => { const a = el.tagName === 'A' ? 'href' : 'src', k = el.getAttribute(a); if (Object.hasOwn(d.text, k) && d.text[k] !== k) el.setAttribute(a, safe(d.text[k])); });
})();
