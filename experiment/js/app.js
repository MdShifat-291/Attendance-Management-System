'use strict';
/* Attendance Management System — front-end demo.
   All data lives in the browser (localStorage). Replace the Store functions
   (data / persist / getUsers / saveUsers) with API calls (PHP/MySQL, Flask, Node...)
   to make it multi-user. */

/* ================= Helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const fmtDate = (s) => { const d = parseIso(s); return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`; };
const OFF_DAYS = [5, 6]; // Friday & Saturday (weekly holiday in Bangladesh)
const isOff = (d) => OFF_DAYS.includes(d.getDay());
const uid = () => Math.random().toString(36).slice(2, 10);
const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const fullName = (s) => `${s.first} ${s.last}`.trim();
const ordinal = (n) => { n = +n; const s = ['th', 'st', 'nd', 'rd']; const v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const ageFrom = (dob) => { const d = new Date(dob); if (isNaN(d)) return ''; const now = new Date(); let a = now.getFullYear() - d.getFullYear(); if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) a--; return String(a); };

/* ---- Study systems: Semester (polytechnic, 6-month term) and Trimester (university, 4-month term) ---- */
const TERMS = { semester: 7, trimester: 12 };
const SYS_LABEL = { semester: 'Semester', trimester: 'Trimester' };
const SYS_NOTE = { semester: '6-month term · 7 semesters', trimester: '4-month term · 12 trimesters' };
const termLabel = (sys, t) => `${ordinal(t)} ${SYS_LABEL[sys]}`;
function termOptions(sys, selected) {
  return Array.from({ length: TERMS[sys] }, (_, i) => String(i + 1))
    .map((t) => `<option value="${t}"${String(selected) === t ? ' selected' : ''}>${termLabel(sys, t)}</option>`).join('');
}

const DEPTS = ['Computer Science', 'Mathematics', 'Physics', 'English', 'Chemistry', 'Electrical', 'Civil'];
const DESIGS = ['Chief Instructor', 'Instructor', 'Junior Instructor', 'Lecturer', 'Craft Instructor'];
const CITIES = ['Chattogram', 'Dhaka', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal', 'Rangpur', 'Mymensingh', 'Cumilla', "Cox's Bazar", 'Noakhali', 'Feni'];
const DIVISIONS = ['Chattogram', 'Dhaka', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal', 'Rangpur', 'Mymensingh'];
const CITY_DIV = { Cumilla: 'Chattogram', "Cox's Bazar": 'Chattogram', Noakhali: 'Chattogram', Feni: 'Chattogram' };
const TYPES = ['Class Test', 'Quiz Test', 'Presentation'];

/* Bangladeshi names used for the sample students */
const MALE_FIRST = ['Md Rakib', 'Hasan', 'Rahim', 'Karim', 'Imran', 'Sabbir', 'Tanvir', 'Mehedi', 'Arif', 'Shakil', 'Jahid', 'Rubel', 'Sohel', 'Nayeem', 'Fahim', 'Shihab', 'Tamim', 'Riyad', 'Anik', 'Sakib', 'Rafi', 'Nahid', 'Mostafa', 'Zubayer', 'Ashraful', 'Masud', 'Foysal', 'Siam', 'Rony', 'Jibon', 'Shuvo', 'Emon', 'Rasel', 'Tuhin', 'Kawsar', 'Shohag', 'Ibrahim', 'Mizanur', 'Abdullah', 'Habib'];
const FEMALE_FIRST = ['Nusrat', 'Farhana', 'Tasnim', 'Sumaiya', 'Mim', 'Jannat', 'Sadia', 'Rima', 'Nabila', 'Afsana', 'Mahmuda', 'Ayesha', 'Sharmin', 'Tania', 'Lamia', 'Maliha', 'Fatema', 'Rabeya', 'Puja', 'Shapla', 'Nazia', 'Ritu', 'Sonia', 'Shirin', 'Mousumi', 'Aklima', 'Tahmina', 'Israt', 'Jesmin', 'Marzia', 'Humaira', 'Kaniz', 'Rubina', 'Salma', 'Shahnaz', 'Laboni', 'Bithi', 'Moni', 'Nipa', 'Riya'];
const MALE_LAST = ['Hossain', 'Islam', 'Rahman', 'Ahmed', 'Khan', 'Chowdhury', 'Uddin', 'Hasan', 'Sarker', 'Mia', 'Talukder', 'Sheikh', 'Mondal', 'Alam', 'Bhuiyan', 'Majumder', 'Ali', 'Siddique', 'Haque', 'Das'];
const FEMALE_LAST = ['Akter', 'Begum', 'Khatun', 'Sultana', 'Jahan', 'Parvin', 'Islam', 'Rahman', 'Chowdhury', 'Haque', 'Ferdous', 'Nahar'];
const OCCUPATIONS = ['Farmer', 'Business', 'Teacher', 'Service holder', 'Shopkeeper', 'Driver', 'Fisherman', 'Government job'];

/* Trimester subjects. Semester (BTEB) subjects come from booklist.js */
const SUBJECTS = {
  trimester: [
    ['Introduction to Computing', 'English Composition', 'Calculus I', 'Physics I', 'Bangladesh Studies'],
    ['Programming Fundamentals', 'English Communication', 'Calculus II', 'Physics II', 'Discrete Mathematics'],
    ['Object Oriented Programming', 'Digital Logic Design', 'Linear Algebra', 'Statistics', 'Electrical Circuits'],
    ['Data Structures', 'Electronics', 'Numerical Methods', 'Computer Ethics', 'Programming Lab'],
    ['Algorithms', 'Database Systems', 'Computer Architecture', 'Economics', 'Database Lab'],
    ['Operating Systems', 'Data Communication', 'Theory of Computation', 'Software Engineering', 'OS Lab'],
    ['Computer Networks', 'Web Technologies', 'Microprocessors', 'Technical Writing', 'Networks Lab'],
    ['Artificial Intelligence', 'Compiler Design', 'Mobile Application Development', 'Management', 'AI Lab'],
    ['Machine Learning', 'Computer Graphics', 'Information Security', 'Elective I', 'Project I'],
    ['Cloud Computing', 'Data Mining', 'Embedded Systems', 'Elective II', 'Project II'],
    ['Big Data Analytics', 'Human Computer Interaction', 'Elective III', 'Entrepreneurship', 'Thesis I'],
    ['Software Project Management', 'Professional Practice', 'Elective IV', 'Seminar', 'Thesis II'],
  ],
};
// Subjects of a class: [{ code, name }]
function subjectList(sys, dept, term) {
  if (sys === 'trimester') return (SUBJECTS.trimester[term - 1] || []).map((name) => ({ code: '', name }));
  return ((BOOKLIST[dept] || [])[term - 1] || []).map(([code, name]) => ({ code, name }));
}
const MAX = { mid: 30, ct: 20, fin: 50 }; // Mid Exam / Class Test / Final Exam (total 100)
function gradeOf(t) {
  if (t >= 80) return ['A+', 4]; if (t >= 75) return ['A', 3.75]; if (t >= 70) return ['A-', 3.5]; if (t >= 65) return ['B+', 3.25];
  if (t >= 60) return ['B', 3]; if (t >= 55) return ['B-', 2.75]; if (t >= 50) return ['C+', 2.5]; if (t >= 45) return ['C', 2.25];
  if (t >= 40) return ['D', 2]; return ['F', 0];
}
const gClass = (g, p) => (g === 'F' ? 'bad' : p >= 3 ? 'good' : 'mid');

/* ================= Storage ================= */
const STORE_KEY = 'ams_data_v3';
const SESSION_KEY = 'ams_session_v2';
const USERS_KEY = 'ams_users_v2';
let DB = null;
let memSession = null;
let memUsers = null;

function readJSON(storage, key) {
  try { const v = storage.getItem(key); return v ? JSON.parse(v) : null; } catch (e) { return null; }
}
function writeJSON(storage, key, value) {
  try { storage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
}
function data() {
  if (!DB) {
    DB = readJSON(localStorage, STORE_KEY);
    if (!DB || !DB.results) { DB = seed(); writeJSON(localStorage, STORE_KEY, DB); }
  }
  return DB;
}
function persist() {
  if (!writeJSON(localStorage, STORE_KEY, DB)) toast('Could not save in this browser. Changes stay until you reload.');
}
function getUsers() { return memUsers || readJSON(localStorage, USERS_KEY) || []; }
function saveUsers(list) { memUsers = list; writeJSON(localStorage, USERS_KEY, list); }
function getSession() { return memSession || readJSON(sessionStorage, SESSION_KEY) || readJSON(localStorage, SESSION_KEY); }
function setSession(s, remember) { memSession = s; writeJSON(remember ? localStorage : sessionStorage, SESSION_KEY, s); }
function clearSession() {
  memSession = null;
  try { sessionStorage.removeItem(SESSION_KEY); localStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
}
async function hashPass(kind, key, pass) {
  const text = `${key}::${pass}`;
  if (kind === 'sha') {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381; for (const ch of text) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;
  return h.toString(16);
}

/* ================= Sample data ================= */
function rng(seedValue) {
  let s = seedValue;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
function seed() {
  const r = rng(2026);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const used = new Set();
  const today = new Date();
  const year = today.getFullYear();
  const students = [];
  const results = {};
  const habit = {};
  const clamp = (x) => Math.max(0.15, Math.min(1, x));

  const build = (sys, dept, term, count) => {
    const subs = subjectList(sys, dept, term);
    for (let i = 1; i <= count; i++) {
      const female = r() < 0.45;
      let first, last;
      do {
        first = pick(female ? FEMALE_FIRST : MALE_FIRST);
        last = pick(female ? FEMALE_LAST : MALE_LAST);
      } while (used.has(`${first} ${last}`));
      used.add(`${first} ${last}`);
      const id = `${sys[0]}-${dept}-${term}-${i}`;
      const roll = (sys === 'trimester' ? 'T' : '') + (term * 100 + i);
      const startAge = sys === 'semester' ? 16 + Math.floor((term - 1) / 2) : 18 + Math.floor((term - 1) / 3);
      const dob = `${year - startAge}-${pad(1 + Math.floor(r() * 12))}-${pad(1 + Math.floor(r() * 28))}`;
      const batch = year - Math.floor((term - 1) / (sys === 'semester' ? 2 : 3));
      const city = pick(CITIES);
      const gFirst = pick(MALE_FIRST);
      students.push({
        id, sys, roll, admission: `${dept}/${batch}/${String(term * 100 + i).padStart(4, '0')}`,
        first, last, dob, age: ageFrom(dob), gender: female ? 'Female' : 'Male', nationality: 'Bangladeshi',
        contact: '1' + pick(['3', '4', '5', '6', '7', '8', '9']) + String(Math.floor(r() * 1e8)).padStart(8, '0'),
        email: `${first.toLowerCase().replace(/[^a-z]/g, '')}${term * 100 + i}@mail.com`,
        dept, semester: String(term), photo: '',
        guardian: {
          first: gFirst, last: female ? pick(MALE_LAST) : last, email: '', occupation: pick(OCCUPATIONS),
          address: `${city} Sadar`, city, state: CITY_DIV[city] || city, postal: String(1000 + Math.floor(r() * 8000)), country: 'Bangladesh',
        },
      });
      habit[id] = 0.6 + r() * 0.37;
      const ability = 0.4 + Math.pow(r(), 0.8) * 0.55;
      results[id] = subs.map(() => [
        Math.round(MAX.mid * clamp(ability + (r() - 0.5) * 0.3)),
        Math.round(MAX.ct * clamp(ability + (r() - 0.5) * 0.3)),
        Math.round(MAX.fin * clamp(ability + (r() - 0.5) * 0.35)),
      ]);
    }
  };
  Object.keys(DEPARTMENTS).forEach((d) => { for (let t = 1; t <= TERMS.semester; t++) build('semester', d, t, 6); });
  for (let t = 1; t <= TERMS.trimester; t++) build('trimester', 'CSE', t, 6);

  const teachers = [
    ['Md. Rahim', 'Computer Science', 'rahim@edu.com', 'Chief Instructor'],
    ['Farhana Akter', 'Mathematics', 'farhana@edu.com', 'Instructor'],
    ['Hasan Ahmed', 'Physics', 'hasan@edu.com', 'Instructor'],
    ['Nusrat Jahan', 'English', 'nusrat@edu.com', 'Junior Instructor'],
    ['Tanvir Hasan', 'Chemistry', 'tanvir@edu.com', 'Junior Instructor'],
    ['Asma Sultana', 'Computer Science', 'asma@edu.com', 'Instructor'],
  ].map(([name, dept, email, desig], i) => ({ id: uid(), name, dept, email, desig, phone: `0181${pad(i)}55${pad(i * 7)}0`, qual: 'B.Sc. Engineering', photo: '' }));

  const attendance = {};
  for (let i = 110; i >= 0; i--) {
    const d = addDays(today, -i);
    if (isOff(d)) continue;
    const day = {};
    students.forEach((s) => { const x = r(); const p = habit[s.id]; day[s.id] = x < p * 0.85 ? 'P' : x < p ? 'L' : 'A'; });
    attendance[iso(d)] = day;
  }
  const scores = { 'Class Test': [80, 85, 88, 90], 'Quiz Test': [90, 95, 92, 94], Presentation: [85, 88, 90, 93] };
  const topics = { 'Class Test': ['Fundamentals', 'HTML & CSS', 'JavaScript', 'Database'], 'Quiz Test': ['Variables', 'Loops', 'Functions', 'Arrays'], Presentation: ['Project Overview', 'UI Design', 'System Flow', 'Final Demo'] };
  const assessments = [];
  TYPES.forEach((t, ti) => scores[t].forEach((pct, k) => {
    const marks = t === 'Class Test' ? 100 : 20;
    assessments.push({ id: uid(), type: t, topic: topics[t][k], test: `Test ${k + 1}`, marks, obtained: Math.round((pct / 100) * marks * 10) / 10, date: iso(addDays(today, -(4 - k) * 14 - ti * 3)) });
  }));
  return { students, teachers, attendance, assessments, qrSessions: [], results };
}

/* ================= Class helpers ================= */
const DEPT_CODES = Object.keys(DEPARTMENTS);
const deptName = (sys, dept) => (sys === 'trimester' ? 'Computer Science & Engineering' : (DEPARTMENTS[dept] || {}).name || dept);
function deptOptions(sys, selected) {
  if (sys === 'trimester') return '<option value="CSE">CSE – Computer Science &amp; Engineering</option>';
  return DEPT_CODES.map((d) => `<option value="${d}"${d === selected ? ' selected' : ''}>${d} – ${esc(DEPARTMENTS[d].name)}</option>`).join('');
}
// "CST · 3rd Semester" or "7th Trimester"
function classLabel(st) { return st.sys === 'semester' ? `${st.dept} · ${termLabel('semester', st.term)}` : termLabel('trimester', st.term); }
const SEL = { sys: 'semester', dept: 'CST', term: '3' }; // class chosen on most pages
const rollNum = (s) => parseInt(String(s.roll).replace(/\D/g, ''), 10) || 0;
function classStudents(sys, term, dept = SEL.dept) {
  return data().students.filter((s) => s.sys === sys && s.semester === String(term) && (sys === 'trimester' || s.dept === dept)).sort((a, b) => rollNum(a) - rollNum(b));
}
function nextRoll(sys, term, dept) {
  const idx = classStudents(sys, term, dept).reduce((m, s) => Math.max(m, rollNum(s) % 100), 0) + 1;
  return (sys === 'trimester' ? 'T' : '') + (Number(term) * 100 + idx);
}
let selectedStudent = null;
function openStudent(id) {
  const st = data().students.find((x) => x.id === id);
  if (!st) return;
  selectedStudent = id; SEL.sys = st.sys; SEL.term = st.semester; if (st.sys === 'semester') SEL.dept = st.dept;
}
function pickerHtml(id, st, mode) {
  const terms = Array.from({ length: TERMS[st.sys] }, (_, i) => String(i + 1));
  const seg = ['semester', 'trimester'].map((k) => `<button type="button" class="seg-btn${st.sys === k ? ' on' : ''}" data-sys="${k}">${SYS_LABEL[k]}</button>`).join('');
  const dept = st.sys === 'semester'
    ? `<select class="input" data-dept-select aria-label="Choose department">${mode === 'select-all' ? `<option value=""${st.dept === '' ? ' selected' : ''}>All departments</option>` : ''}${deptOptions('semester', st.dept)}</select>` : '';
  let body;
  if (mode === 'chips') {
    body = `<div class="chips">${terms.map((t) => `<button type="button" class="chip${st.term === t ? ' on' : ''}" data-term="${t}">${ordinal(t)}<small>${classStudents(st.sys, t, st.dept).length}</small></button>`).join('')}</div>`;
  } else {
    body = `<select class="input" data-term-select aria-label="Choose ${SYS_LABEL[st.sys]}">${mode === 'select-all' ? `<option value=""${st.term === '' ? ' selected' : ''}>All ${SYS_LABEL[st.sys].toLowerCase()}s</option>` : ''}${termOptions(st.sys, st.term)}</select>`;
  }
  return `<div class="picker" id="${id}"><div class="seg" role="group" aria-label="Study system">${seg}</div>${dept}${body}<span class="muted picker-note">${SYS_NOTE[st.sys]}</span></div>`;
}
function bindPicker(id, st, cb) {
  const root = document.getElementById(id);
  $$('[data-sys]', root).forEach((b) => b.addEventListener('click', () => { st.sys = b.dataset.sys; if (st.term !== '' && +st.term > TERMS[st.sys]) st.term = '1'; cb(); }));
  $$('[data-term]', root).forEach((b) => b.addEventListener('click', () => { st.term = b.dataset.term; cb(); }));
  const sel = $('[data-term-select]', root);
  if (sel) sel.addEventListener('change', () => { st.term = sel.value; cb(); });
  const ds = $('[data-dept-select]', root);
  if (ds) ds.addEventListener('change', () => { st.dept = ds.value; cb(); });
}
function bookListHtml(sys, dept, term) {
  const list = subjectList(sys, dept, term);
  return `<div class="section-title">${ICON.book} Book List · ${esc(classLabel({ sys, dept, term }))}</div>
    <p class="muted" style="margin:0">${esc(deptName(sys, dept))}${sys === 'semester' ? ' · BTEB regulation 2022' : ''} · ${list.length} subjects</p>
    <ol class="book-list">${list.map((b) => `<li>${b.code ? `<span class="code">${esc(b.code)}</span>` : ''}<span>${esc(b.name)}</span></li>`).join('')}</ol>`;
}

/* ================= Shared UI ================= */
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 3600);
}
function avatar(name, photo, cls = 'avatar') {
  return photo ? `<img class="${cls}" src="${photo}" alt="">` : `<span class="${cls}">${esc(initials(name))}</span>`;
}
// Two-step confirm (browser confirm() is not used so it works everywhere)
function confirmClick(btn, action) {
  if (btn.dataset.armed === '1') { action(); return; }
  btn.dataset.armed = '1';
  const old = btn.innerHTML;
  btn.innerHTML = 'Sure?';
  setTimeout(() => { if (btn.isConnected) { btn.dataset.armed = ''; btn.innerHTML = old; } }, 3000);
}
function options(list, selected, placeholder) {
  return (placeholder ? `<option value="">${esc(placeholder)}</option>` : '') +
    list.map((v) => `<option value="${esc(v)}"${String(v) === String(selected) ? ' selected' : ''}>${esc(v)}</option>`).join('');
}
// Read an image file, shrink it to 160px and return a JPEG data URL
function readPhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve('');
    if (!/image\/(png|jpe?g)/.test(file.type)) return reject(new Error('Only JPG or PNG images are allowed.'));
    if (file.size > 2 * 1024 * 1024) return reject(new Error('Photo must be 2MB or smaller.'));
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160, c = document.createElement('canvas');
        const scale = Math.max(size / img.width, size / img.height);
        c.width = c.height = size;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, (size - img.width * scale) / 2, (size - img.height * scale) / 2, img.width * scale, img.height * scale);
        resolve(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('This image could not be read.'));
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
const ICON = {
  users: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.6c3 .2 6 1.8 6 5.4"/></svg>',
  clock: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  x: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l5 5 9-10"/></svg>',
  cal: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>',
  userPlus: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="8" r="4"/><path d="M2 21c0-4 4-6 8-6 2 0 3.5.4 4.8 1.1M19 14v6M16 17h6"/></svg>',
  edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  upload: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8M12 12v9M8.5 15.5L12 12l3.5 3.5"/></svg>',
  trophy: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 21h8M9 17h6"/></svg>',
  alert: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>',
  chart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 20V12M12 20V5M19 20v-9"/></svg>',
  star: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/></svg>',
  book: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13"/></svg>',
};
function stat(label, value, note, color, icon) {
  return `<div class="stat ${color}"><div><div class="label">${esc(label)}</div><div class="value num">${esc(value)}</div><div class="stat-note">${esc(note)}</div></div><div class="ico">${icon}</div></div>`;
}
function tile(label, value, color, icon) {
  return `<div class="card tile"><div class="ico" style="background:color-mix(in srgb, ${color} 16%, transparent);color:${color}">${icon}</div><div><div class="label">${esc(label)}</div><div class="value num">${esc(value)}</div></div></div>`;
}

/* ================= Attendance logic ================= */
function latestDay() {
  const D = data();
  let d = new Date();
  for (let i = 0; i < 60; i++) { const k = iso(d); if (D.attendance[k] && Object.keys(D.attendance[k]).length) return k; d = addDays(d, -1); }
  return iso(new Date());
}
function lastClassDays(n) {
  const D = data(); const out = []; let d = parseIso(latestDay());
  for (let i = 0; i < 90 && out.length < n; i++) { const k = iso(d); if (D.attendance[k]) out.unshift(k); d = addDays(d, -1); }
  return out;
}
function mark(date, studentId) { const day = data().attendance[date]; return day ? day[studentId] || '' : ''; }
function setMark(date, studentId, value) {
  const D = data();
  if (!D.attendance[date]) D.attendance[date] = {};
  if (value) D.attendance[date][studentId] = value; else delete D.attendance[date][studentId];
}

/* ================= Results logic ================= */
const subjectsOf = (s) => subjectList(s.sys, s.dept, s.semester);
const subHead = (b) => esc(b.name) + (b.code ? `<br><small class="code">${esc(b.code)}</small>` : '');
function summarize(s) {
  const res = data().results[s.id]; const subs = subjectsOf(s);
  if (!res || !subs.length) return null;
  const rows = subs.map((sub, i) => {
    const [m = 0, c = 0, f = 0] = res[i] || [];
    const total = m + c + f; const [g, p] = gradeOf(total);
    return { name: sub.name, code: sub.code, m, c, f, total, g, p };
  });
  const failed = rows.filter((x) => x.g === 'F').length;
  return {
    rows, failed, pass: !failed,
    gpa: failed ? 0 : rows.reduce((a, x) => a + x.p, 0) / rows.length,
    total: rows.reduce((a, x) => a + x.total, 0),
    mid: rows.reduce((a, x) => a + x.m, 0), midMax: rows.length * MAX.mid,
  };
}
function marksheetHtml(s, editable) {
  const subs = subjectsOf(s); const res = data().results[s.id]; const sum = summarize(s);
  const v = (i, k) => (res && res[i] ? res[i][k] : '');
  const cell = (i, k, max, label) => (editable
    ? `<input class="input marks-input" type="number" inputmode="numeric" min="0" max="${max}" step="1" id="mk-${i}-${k}" value="${v(i, k)}" aria-label="${esc(subs[i].name)} ${label}">`
    : (res && res[i] ? v(i, k) : '—'));
  const rows = subs.map((sub, i) => {
    const r = sum ? sum.rows[i] : null;
    return `<tr><td class="num">${esc(sub.code || '—')}</td><td class="name">${esc(sub.name)}</td><td>${cell(i, 0, MAX.mid, 'mid exam')}</td><td>${cell(i, 1, MAX.ct, 'class test')}</td><td>${cell(i, 2, MAX.fin, 'final exam')}</td>
      <td><b>${r ? r.total : '—'}</b></td><td>${r ? `<span class="g g-${gClass(r.g, r.p)}">${r.g}</span>` : '—'}</td><td>${r ? r.p.toFixed(2) : '—'}</td></tr>`;
  }).join('');
  return `<div class="card-head"><div><h2>Marksheet · ${esc(fullName(s))}</h2><span class="muted">Roll ${esc(s.roll)} · ${esc(classLabel({ sys: s.sys, dept: s.dept, term: s.semester }))} · ${esc(s.admission)}</span></div>
      ${sum ? `<span class="pill ${sum.pass ? 'good' : 'bad'}">${sum.pass ? 'GPA ' + sum.gpa.toFixed(2) : 'Failed in ' + sum.failed + ' subject' + (sum.failed > 1 ? 's' : '')}</span>` : '<span class="pill warn">Marks not entered</span>'}</div>
    <div class="table-wrap"><table class="res-table"><thead><tr><th>Code</th><th class="name">Subject</th><th>Mid Exam<br><small>(${MAX.mid})</small></th><th>Class Test<br><small>(${MAX.ct})</small></th><th>Final Exam<br><small>(${MAX.fin})</small></th><th>Total<br><small>(100)</small></th><th>Grade</th><th>Point</th></tr></thead>
    <tbody>${rows}</tbody>
    ${sum ? `<tfoot><tr class="sum"><td></td><td class="name">Total</td><td>${sum.mid}</td><td>${sum.rows.reduce((a, x) => a + x.c, 0)}</td><td>${sum.rows.reduce((a, x) => a + x.f, 0)}</td><td>${sum.total}</td><td colspan="2">${sum.pass ? 'GPA ' + sum.gpa.toFixed(2) : 'Failed'}</td></tr></tfoot>` : ''}</table></div>
    ${editable ? `<div class="actions"><button class="btn btn-primary" id="mk-save" type="button">Save marks</button><span class="muted">Pass mark is 40 out of 100 in every subject.</span></div>` : ''}`;
}
function bindMarksheet(s) {
  const btn = $('#mk-save'); if (!btn) return;
  btn.onclick = () => {
    const subs = subjectsOf(s); const maxes = [MAX.mid, MAX.ct, MAX.fin]; const out = [];
    for (let i = 0; i < subs.length; i++) {
      const row = [];
      for (let k = 0; k < 3; k++) {
        const raw = $(`#mk-${i}-${k}`).value.trim(); const n = raw === '' ? 0 : Number(raw);
        if (!Number.isFinite(n) || n < 0 || n > maxes[k]) { toast(`${subs[i].name}: marks must be between 0 and ${maxes[k]}.`); return; }
        row.push(Math.round(n));
      }
      out.push(row);
    }
    data().results[s.id] = out; persist(); toast('Marks saved.'); route();
  };
}

/* ================= Charts ================= */
const charts = [];
function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
function destroyCharts() { while (charts.length) charts.pop().destroy(); }
function makeChart(canvasId, config) {
  const el = document.getElementById(canvasId);
  if (!el) return;
  if (typeof Chart === 'undefined') { el.parentElement.innerHTML = '<div class="chart-fallback">Chart library could not load. Check your internet connection.</div>'; return; }
  Chart.defaults.color = cssVar('--muted');
  Chart.defaults.borderColor = cssVar('--line');
  Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
  charts.push(new Chart(el, config));
}

/* ================= Views ================= */

/* ---------- Dashboard (slide 13) ---------- */
const dashSel = { sys: 'semester', dept: '', term: '' };
function renderDashboard(el) {
  const D = data(); const day = latestDay(); const rec = D.attendance[day] || {};
  const list = D.students.filter((s) => s.sys === dashSel.sys && (dashSel.sys === 'trimester' || dashSel.dept === '' || s.dept === dashSel.dept) && (dashSel.term === '' || s.semester === dashSel.term));
  const n = list.length;
  let p = 0, l = 0, a = 0;
  list.forEach((s) => { const v = rec[s.id]; if (v === 'P') p++; else if (v === 'L') l++; else if (v === 'A') a++; });
  const days = lastClassDays(7);
  const series = days.map((k) => list.filter((s) => ['P', 'L'].includes(mark(k, s.id))).length);
  const scope = (dashSel.sys === 'semester' ? (dashSel.dept === '' ? 'all departments' : dashSel.dept) + ' · ' : '') + (dashSel.term === '' ? `all ${SYS_LABEL[dashSel.sys].toLowerCase()}s` : termLabel(dashSel.sys, dashSel.term));

  el.innerHTML = `
  <div class="page-head"><div><h1>Attendance Dashboard</h1><p class="sub">Real-time insights · ${esc(scope)} · last class day: <b>${fmtDate(day)}</b></p></div>
    <a class="btn btn-primary" href="#attendance">Mark attendance</a></div>
  <section class="card">${pickerHtml('pk-dash', dashSel, 'select-all')}</section>
  <div class="stats">
    ${stat('Total Present', p + l, `of ${n} students`, 'blue', ICON.users)}
    ${stat('On Time', p, 'arrived before late mark', 'green', ICON.clock)}
    ${stat('Late', l, 'came after late mark', 'orange', ICON.clock)}
    ${stat('Absent', a, 'not in class', 'purple', ICON.x)}
  </div>
  <div class="grid-3">
    <section class="card"><div class="card-head"><h2>7-Day Attendance Overview</h2><span class="muted">last 7 class days</span></div><div class="chart-box"><canvas id="ch-line"></canvas></div></section>
    <section class="card"><div class="card-head"><h2>Class Distribution</h2><span class="muted" id="pie-note"></span></div><div class="chart-box"><canvas id="ch-pie"></canvas></div></section>
    <section class="card"><div class="card-head"><h2>Punctuality</h2><span class="muted">${fmtDate(day)}</span></div><div class="chart-box"><canvas id="ch-donut"></canvas></div></section>
  </div>`;
  bindPicker('pk-dash', dashSel, route);
  const accent = cssVar('--accent');
  makeChart('ch-line', {
    type: 'line',
    data: { labels: days.map((k) => fmtDate(k).slice(0, 6)), datasets: [{ label: 'Present', data: series, borderColor: accent, backgroundColor: accent + '33', fill: true, tension: .35, pointRadius: 4 }] },
    options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, suggestedMax: n, ticks: { precision: 0 } } } },
  });
  const pal = ['#12b5e5', '#22c55e', '#f59e0b', '#8b5cf6', '#ef4444', '#1f5eff', '#14b8a6', '#ec4899', '#64748b', '#a16207', '#0ea5e9', '#84cc16'];
  let labels, values;
  if (dashSel.term === '') {
    const terms = Array.from({ length: TERMS[dashSel.sys] }, (_, i) => String(i + 1));
    labels = terms.map((t) => ordinal(t)); values = terms.map((t) => list.filter((s) => s.semester === t).length);
    $('#pie-note').textContent = `students by ${SYS_LABEL[dashSel.sys].toLowerCase()}`;
  } else {
    labels = ['Boys', 'Girls']; values = [list.filter((s) => s.gender === 'Male').length, list.filter((s) => s.gender === 'Female').length];
    $('#pie-note').textContent = 'boys and girls';
  }
  makeChart('ch-pie', {
    type: 'pie',
    data: { labels, datasets: [{ data: values, backgroundColor: pal, borderColor: cssVar('--surface') }] },
    options: { maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } },
  });
  makeChart('ch-donut', {
    type: 'doughnut',
    data: { labels: ['On Time', 'Late', 'Absent'], datasets: [{ data: [p, l, a], backgroundColor: ['#22c55e', '#f59e0b', '#ef4444'], borderColor: cssVar('--surface') }] },
    options: { maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom' } } },
  });
}

/* ---------- Student Management (slide 06) ---------- */
let studentPhoto = '';
let studentSearch = '';
function renderStudents(el) {
  studentPhoto = '';
  el.innerHTML = `
  <div class="warm-head"><span class="badge-ico">${ICON.userPlus}</span><h1>Add Student</h1></div>
  <form class="card form" id="student-form" novalidate>
    <div class="grid-2">
      <div class="form">
        <div class="section-title">${ICON.users} Student Details</div>
        <div class="form-grid">
          <div class="field full"><span>Name <b class="req">*</b></span><div class="form-grid"><input class="input" id="s-first" placeholder="First Name" aria-label="Student first name"><input class="input" id="s-last" placeholder="Last Name" aria-label="Student last name"></div></div>
          <label class="field"><span>Date of Birth <b class="req">*</b></span><input class="input" id="s-dob" type="date"></label>
          <label class="field"><span>Age</span><input class="input" id="s-age" type="number" min="10" max="60" placeholder="Enter Age"></label>
          <div class="field"><span>Gender <b class="req">*</b></span><div class="radio-row"><label><input type="radio" name="s-gender" value="Male" checked> Male</label><label><input type="radio" name="s-gender" value="Female"> Female</label></div></div>
          <label class="field"><span>Nationality</span><input class="input" id="s-nat" placeholder="Enter Nationality" value="Bangladeshi"></label>
          <label class="field"><span>Contact No <b class="req">*</b></span><div class="phone"><span>+880</span><input class="input" id="s-contact" inputmode="numeric" placeholder="01XXXXXXXXX"></div></label>
          <label class="field"><span>Email</span><input class="input" id="s-email" type="email" placeholder="Enter Email"></label>
          <div class="field"><span>Study System <b class="req">*</b></span><div class="radio-row"><label><input type="radio" name="s-sys" value="semester"${SEL.sys === 'semester' ? ' checked' : ''}> Semester</label><label><input type="radio" name="s-sys" value="trimester"${SEL.sys === 'trimester' ? ' checked' : ''}> Trimester</label></div></div>
          <label class="field"><span>Department <b class="req">*</b></span><select class="input" id="s-dept">${deptOptions(SEL.sys, SEL.dept)}</select></label>
          <label class="field"><span id="s-term-label">${SYS_LABEL[SEL.sys]} <b class="req">*</b></span><select class="input" id="s-term">${termOptions(SEL.sys, SEL.term)}</select></label>
          <div class="field full"><span>Photo</span>
            <label class="upload" for="s-photo"><span id="s-photo-preview" style="color:var(--warm)">${ICON.upload}</span><span><b>Click to upload photo</b><small>JPG, PNG · max 2MB</small></span></label>
            <input id="s-photo" type="file" accept="image/png,image/jpeg" hidden>
          </div>
        </div>
      </div>
      <div class="form">
        <div class="section-title">${ICON.users} Parent/Guardian Details</div>
        <div class="form-grid">
          <div class="field full"><span>Name <b class="req">*</b></span><div class="form-grid"><input class="input" id="g-first" placeholder="First Name" aria-label="Guardian first name"><input class="input" id="g-last" placeholder="Last Name" aria-label="Guardian last name"></div></div>
          <label class="field"><span>Email</span><input class="input" id="g-email" type="email" placeholder="Enter Email"></label>
          <label class="field"><span>Occupation</span><input class="input" id="g-occ" placeholder="Enter Occupation"></label>
          <label class="field full"><span>Address <b class="req">*</b></span><textarea class="input" id="g-address" placeholder="Enter Address"></textarea></label>
          <label class="field"><span>City / District</span><select class="input" id="g-city">${options(CITIES, '', 'Select City')}</select></label>
          <label class="field"><span>State Province</span><select class="input" id="g-state">${options(DIVISIONS, '', 'Select State')}</select></label>
          <label class="field"><span>Postal Code</span><input class="input" id="g-postal" inputmode="numeric" placeholder="Enter Postal Code"></label>
          <label class="field"><span>Country</span><select class="input" id="g-country">${options(['Bangladesh', 'India', 'Other'], 'Bangladesh')}</select></label>
        </div>
      </div>
    </div>
    <div class="form" id="s-booklist"></div>
    <p class="login-error" id="s-error" style="color:var(--bad)" role="alert"></p>
    <div class="actions" style="justify-content:center"><button class="btn btn-warm" type="submit">+ Add Student</button><button class="btn btn-ghost" type="reset">Reset</button></div>
  </form>
  <section class="card" id="student-list">
    <div class="card-head"><div><h2 id="sl-title">Students</h2><span class="muted" id="student-count"></span></div><input class="input" id="s-search" style="max-width:260px" placeholder="Search by name or roll" value="${esc(studentSearch)}"></div>
    <div id="student-picker"></div>
    <div id="student-table"></div>
  </section>`;

  $('#s-dob').addEventListener('change', (e) => { $('#s-age').value = ageFrom(e.target.value); });
  const refreshBook = (sysChanged) => {
    const sys = $('input[name="s-sys"]:checked').value;
    if (sysChanged) {
      $('#s-dept').innerHTML = deptOptions(sys, SEL.dept);
      $('#s-term-label').innerHTML = `${SYS_LABEL[sys]} <b class="req">*</b>`;
      $('#s-term').innerHTML = termOptions(sys, '1');
    }
    $('#s-booklist').innerHTML = bookListHtml(sys, $('#s-dept').value, $('#s-term').value);
  };
  $$('input[name="s-sys"]').forEach((r) => r.addEventListener('change', () => refreshBook(true)));
  $('#s-dept').addEventListener('change', () => refreshBook(false));
  $('#s-term').addEventListener('change', () => refreshBook(false));
  refreshBook(false);
  $('#s-photo').addEventListener('change', async (e) => {
    try {
      studentPhoto = await readPhoto(e.target.files[0]);
      $('#s-photo-preview').innerHTML = studentPhoto ? `<img src="${studentPhoto}" alt="Selected photo">` : ICON.upload;
    } catch (err) { toast(err.message); e.target.value = ''; }
  });
  $('#student-form').addEventListener('reset', () => { studentPhoto = ''; $('#s-photo-preview').innerHTML = ICON.upload; $('#s-error').textContent = ''; setTimeout(() => refreshBook(false), 0); });
  $('#student-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (id) => $(id).value.trim();
    const required = [['#s-first', 'student first name'], ['#s-dob', 'date of birth'], ['#s-contact', 'contact number'], ['#g-first', 'guardian first name'], ['#g-address', 'guardian address']];
    const missing = required.filter(([id]) => !v(id)).map(([, n]) => n);
    if (missing.length) { $('#s-error').textContent = `Please fill in: ${missing.join(', ')}.`; return; }
    const phone = v('#s-contact').replace(/[\s-]/g, '').replace(/^(\+?880)/, '').replace(/^0/, '');
    if (!/^1\d{9}$/.test(phone)) { $('#s-error').textContent = 'Enter a valid mobile number, like 01712345678.'; return; }
    const D = data();
    const sys = $('input[name="s-sys"]:checked').value; const term = v('#s-term'); const dept = v('#s-dept');
    const roll = nextRoll(sys, term, dept);
    D.students.push({
      id: uid(), sys, roll, admission: `${dept}/${new Date().getFullYear()}/${String(rollNum({ roll })).padStart(4, '0')}`,
      first: v('#s-first'), last: v('#s-last'), dob: v('#s-dob'), age: v('#s-age') || ageFrom(v('#s-dob')), gender: $('input[name="s-gender"]:checked').value,
      nationality: v('#s-nat'), contact: phone, email: v('#s-email'), dept, semester: term, photo: studentPhoto,
      guardian: { first: v('#g-first'), last: v('#g-last'), email: v('#g-email'), occupation: v('#g-occ'), address: v('#g-address'), city: v('#g-city'), state: v('#g-state'), postal: v('#g-postal'), country: v('#g-country') },
    });
    persist();
    SEL.sys = sys; SEL.term = term; if (sys === 'semester') SEL.dept = dept;
    toast(`${v('#s-first')} ${v('#s-last')} added to ${classLabel({ sys, dept, term })} (Roll ${roll}).`);
    e.target.reset();
    drawStudentPicker(); drawStudentTable();
  });
  $('#s-search').addEventListener('input', (e) => { studentSearch = e.target.value; drawStudentTable(); });
  drawStudentPicker(); drawStudentTable();
}
function drawStudentPicker() {
  $('#sl-title').textContent = `Students by ${SYS_LABEL[SEL.sys]}`;
  $('#student-picker').innerHTML = pickerHtml('pk-stu', SEL, 'chips');
  bindPicker('pk-stu', SEL, () => { drawStudentPicker(); drawStudentTable(); });
}
function drawStudentTable() {
  const q = studentSearch.toLowerCase();
  const all = classStudents(SEL.sys, SEL.term);
  const list = all.filter((s) => !q || fullName(s).toLowerCase().includes(q) || s.roll.toLowerCase().includes(q));
  const boys = all.filter((s) => s.gender === 'Male').length;
  $('#student-count').textContent = `${classLabel(SEL)} · ${all.length} students (${boys} boys, ${all.length - boys} girls)`;
  $('#student-table').innerHTML = list.length ? `<div class="table-wrap"><table>
    <thead><tr><th>Roll</th><th>Student</th><th>Gender</th><th>Contact</th><th>Guardian</th><th>Actions</th></tr></thead>
    <tbody>${list.map((s) => `<tr><td class="num">${esc(s.roll)}</td><td><div class="who">${avatar(fullName(s), s.photo)}<div><b>${esc(fullName(s))}</b><div class="muted">${esc(s.admission)}</div></div></div></td>
      <td>${esc(s.gender)}</td><td class="num">+880 ${esc(s.contact)}</td><td>${esc(s.guardian.first + ' ' + s.guardian.last)}</td>
      <td><div class="actions"><a class="btn btn-sm btn-edit" href="#student-details" data-open="${s.id}">View</a><button class="btn btn-sm btn-danger" data-del="${s.id}">Delete</button></div></td></tr>`).join('')}</tbody></table></div>`
    : `<div class="empty">${all.length ? 'No students match your search.' : 'No students in this class yet. Add one above.'}</div>`;
  $$('#student-table [data-open]').forEach((a) => a.addEventListener('click', () => openStudent(a.dataset.open)));
  $$('#student-table [data-del]').forEach((b) => b.addEventListener('click', () => confirmClick(b, () => {
    const D = data(); const id = b.dataset.del;
    D.students = D.students.filter((s) => s.id !== id); delete D.results[id];
    Object.keys(D.attendance).forEach((k) => { delete D.attendance[k][id]; });
    persist(); toast('Student deleted.'); drawStudentPicker(); drawStudentTable();
  })));
}

/* ---------- Teacher Management (slide 07) ---------- */
let teacherPhoto = '', editingTeacher = null, teacherSearch = '', teacherPage = 1;
const PER_PAGE = 5;
function renderTeachers(el) {
  teacherPhoto = ''; editingTeacher = null;
  el.innerHTML = `
  <div class="warm-head"><span class="badge-ico">${ICON.users}</span><h1>Teacher Management</h1></div>
  <div class="grid-form">
    <form class="card form" id="teacher-form" novalidate>
      <div class="section-title">${ICON.userPlus} <span id="t-form-title">Add New Teacher</span></div>
      <div class="form-grid">
        <label class="field"><span>Name <b class="req">*</b></span><input class="input" id="t-name" placeholder="Enter Teacher Name"></label>
        <label class="field"><span>Email <b class="req">*</b></span><input class="input" id="t-email" type="email" placeholder="Enter Email Address"></label>
        <label class="field"><span>Department <b class="req">*</b></span><select class="input" id="t-dept">${options(DEPTS, '', 'Select Department')}</select></label>
        <label class="field"><span>Phone <b class="req">*</b></span><input class="input" id="t-phone" inputmode="tel" placeholder="Enter Phone Number"></label>
        <label class="field"><span>Qualification</span><input class="input" id="t-qual" placeholder="Enter Qualification"></label>
        <label class="field"><span>Designation</span><select class="input" id="t-desig">${options(DESIGS, '', 'Select Designation')}</select></label>
        <div class="field full"><span>Photo</span>
          <label class="upload" for="t-photo"><span id="t-photo-preview" style="color:var(--warm)">${ICON.upload}</span><span><b>Click to upload photo</b><small>JPG, PNG · max 2MB</small></span></label>
          <input id="t-photo" type="file" accept="image/png,image/jpeg" hidden>
        </div>
      </div>
      <p class="login-error" id="t-error" style="color:var(--bad)" role="alert"></p>
      <div class="actions"><button class="btn btn-warm" type="submit" id="t-submit">+ Add Teacher</button><button class="btn btn-ghost" type="reset">Reset</button></div>
    </form>
    <section class="card">
      <div class="card-head"><h2>Teacher List</h2>
        <div class="toolbar"><input class="input" id="t-search" style="max-width:220px" placeholder="Search teachers..." value="${esc(teacherSearch)}">
        <select class="input" id="t-filter" style="max-width:180px">${options(DEPTS, '', 'All departments')}</select></div></div>
      <div id="teacher-table"></div>
    </section>
  </div>`;
  const resetForm = () => {
    editingTeacher = null; teacherPhoto = '';
    $('#t-form-title').textContent = 'Add New Teacher'; $('#t-submit').textContent = '+ Add Teacher';
    $('#t-photo-preview').innerHTML = ICON.upload; $('#t-error').textContent = '';
  };
  $('#teacher-form').addEventListener('reset', resetForm);
  $('#t-photo').addEventListener('change', async (e) => {
    try { teacherPhoto = await readPhoto(e.target.files[0]); $('#t-photo-preview').innerHTML = teacherPhoto ? `<img src="${teacherPhoto}" alt="Selected photo">` : ICON.upload; }
    catch (err) { toast(err.message); e.target.value = ''; }
  });
  $('#teacher-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (id) => $(id).value.trim();
    if (!v('#t-name') || !v('#t-email') || !v('#t-dept') || !v('#t-phone')) { $('#t-error').textContent = 'Name, email, department and phone are required.'; return; }
    if (!/^\S+@\S+\.\S+$/.test(v('#t-email'))) { $('#t-error').textContent = 'Enter a valid email address, like name@edu.com.'; return; }
    const D = data();
    const rec = { name: v('#t-name'), email: v('#t-email'), dept: v('#t-dept'), phone: v('#t-phone'), qual: v('#t-qual'), desig: v('#t-desig') };
    if (editingTeacher) {
      const t = D.teachers.find((x) => x.id === editingTeacher);
      Object.assign(t, rec); if (teacherPhoto) t.photo = teacherPhoto;
      toast(`${rec.name} updated.`);
    } else {
      D.teachers.push({ id: uid(), ...rec, photo: teacherPhoto });
      toast(`${rec.name} added.`);
    }
    persist(); e.target.reset(); drawTeacherTable();
  });
  $('#t-search').addEventListener('input', (e) => { teacherSearch = e.target.value; teacherPage = 1; drawTeacherTable(); });
  $('#t-filter').addEventListener('change', () => { teacherPage = 1; drawTeacherTable(); });
  drawTeacherTable();
}
function drawTeacherTable() {
  const q = teacherSearch.toLowerCase(); const dept = $('#t-filter').value;
  const list = data().teachers.filter((t) => (!q || t.name.toLowerCase().includes(q) || t.email.toLowerCase().includes(q)) && (!dept || t.dept === dept));
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  teacherPage = Math.min(teacherPage, pages);
  const start = (teacherPage - 1) * PER_PAGE; const rows = list.slice(start, start + PER_PAGE);
  $('#teacher-table').innerHTML = (rows.length ? `<div class="table-wrap"><table>
    <thead><tr><th>#</th><th>Photo</th><th>Name</th><th>Department</th><th>Email</th><th>Actions</th></tr></thead>
    <tbody>${rows.map((t, i) => `<tr><td>${start + i + 1}</td><td>${avatar(t.name, t.photo)}</td><td><b>${esc(t.name)}</b><div class="muted">${esc(t.desig || '')}</div></td><td>${esc(t.dept)}</td><td>${esc(t.email)}</td>
      <td><div class="actions"><button class="btn btn-icon btn-edit" data-edit="${t.id}" aria-label="Edit ${esc(t.name)}">${ICON.edit}</button><button class="btn btn-icon btn-danger" data-del="${t.id}" aria-label="Delete ${esc(t.name)}">${ICON.trash}</button></div></td></tr>`).join('')}</tbody></table></div>`
    : '<div class="empty">No teachers found.</div>') +
    `<div class="pager"><span class="muted">Showing ${list.length ? start + 1 : 0} to ${start + rows.length} of ${list.length} entries</span>
     <div class="pages"><button class="btn btn-sm btn-ghost" id="t-prev" ${teacherPage === 1 ? 'disabled' : ''}>‹</button>
     ${Array.from({ length: pages }, (_, i) => `<button class="btn btn-sm ${i + 1 === teacherPage ? 'btn-warm' : 'btn-ghost'}" data-page="${i + 1}">${i + 1}</button>`).join('')}
     <button class="btn btn-sm btn-ghost" id="t-next" ${teacherPage === pages ? 'disabled' : ''}>›</button></div></div>`;
  $('#t-prev').onclick = () => { teacherPage--; drawTeacherTable(); };
  $('#t-next').onclick = () => { teacherPage++; drawTeacherTable(); };
  $$('#teacher-table [data-page]').forEach((b) => { b.onclick = () => { teacherPage = +b.dataset.page; drawTeacherTable(); }; });
  $$('#teacher-table [data-edit]').forEach((b) => b.addEventListener('click', () => {
    const t = data().teachers.find((x) => x.id === b.dataset.edit);
    editingTeacher = t.id; teacherPhoto = '';
    $('#t-name').value = t.name; $('#t-email').value = t.email; $('#t-dept').value = t.dept; $('#t-phone').value = t.phone;
    $('#t-qual').value = t.qual || ''; $('#t-desig').value = t.desig || '';
    $('#t-photo-preview').innerHTML = t.photo ? `<img src="${t.photo}" alt="">` : ICON.upload;
    $('#t-form-title').textContent = `Edit ${t.name}`; $('#t-submit').textContent = 'Update Teacher';
    $('#t-name').focus();
  }));
  $$('#teacher-table [data-del]').forEach((b) => b.addEventListener('click', () => confirmClick(b, () => {
    const D = data(); D.teachers = D.teachers.filter((t) => t.id !== b.dataset.del); persist(); toast('Teacher deleted.'); drawTeacherTable();
  })));
}

/* ---------- QR Attendance (slide 08) ---------- */
let qrTimer = null;
function activeQr() {
  const D = data(); const now = Date.now();
  return [...D.qrSessions].reverse().find((s) => now < s.start + s.duration * 60000) || null;
}
function renderQr(el) {
  const s = activeQr();
  el.innerHTML = `
  <div class="page-head"><div><h1>QR Attendance</h1><p class="sub">Smart · Easy · Reliable — teacher shows the QR, students check in with the class code</p></div></div>
  <div class="grid-2">
    <section class="card">
      ${s ? `<div class="qr-panel">
        <div class="qr-banner">Scan to Join Class</div>
        <div class="qr-frame" id="qr-box"></div>
        <div class="qr-code" aria-label="Class code">${esc(s.code)}</div>
        <div class="qr-meta"><b>Class: ${esc(s.className)}</b><br>Room: ${esc(s.room)} · ${esc(classLabel({ sys: s.sys || 'semester', dept: s.dept || 'CST', term: s.semester }))}</div>
        <div>Closes in <span class="countdown" id="qr-count">--:--</span> · late after ${s.lateAfter} min</div>
        <button class="btn btn-danger" id="qr-close" type="button">Close session</button>
      </div>` : `
      <form class="form" id="qr-form">
        <h2>Start a class session</h2>
        <div class="form-grid">
          <label class="field full"><span>Class / Subject</span><input class="input" id="q-class" value="Web Development" required></label>
          <label class="field"><span>Room</span><input class="input" id="q-room" value="101"></label>
          <label class="field"><span>Study System</span><select class="input" id="q-sys"><option value="semester"${SEL.sys === 'semester' ? ' selected' : ''}>Semester</option><option value="trimester"${SEL.sys === 'trimester' ? ' selected' : ''}>Trimester</option></select></label>
          <label class="field" id="q-dept-field"${SEL.sys === 'trimester' ? ' hidden' : ''}><span>Department</span><select class="input" id="q-dept">${deptOptions('semester', SEL.dept)}</select></label>
          <label class="field"><span id="q-sem-label">${SYS_LABEL[SEL.sys]}</span><select class="input" id="q-sem">${termOptions(SEL.sys, SEL.term)}</select></label>
          <label class="field"><span>Session open (minutes)</span><input class="input" id="q-dur" type="number" min="1" max="180" value="15"></label>
          <label class="field"><span>Mark late after (minutes)</span><input class="input" id="q-late" type="number" min="0" max="180" value="5"></label>
        </div>
        <button class="btn btn-primary" type="submit">Generate QR code</button>
      </form>`}
    </section>
    <section class="card form">
      <h2>Student check-in</h2>
      <p class="muted" style="margin:0">After scanning, the student enters their roll and the 6-letter class code.</p>
      <form class="form" id="checkin-form">
        <div class="form-grid">
          <label class="field"><span>Roll No</span><input class="input" id="c-roll" placeholder="e.g. 301" required></label>
          <label class="field"><span>Class code</span><input class="input" id="c-code" placeholder="ABC123" style="text-transform:uppercase" required></label>
        </div>
        <button class="btn btn-primary" type="submit">Check in</button>
      </form>
      <h2>Checked in ${s ? `(${s.checkins.length})` : ''}</h2>
      <div id="checkin-list">${s && s.checkins.length ? `<div class="table-wrap"><table><thead><tr><th>Roll</th><th>Name</th><th>Time</th><th>Status</th></tr></thead><tbody>
        ${s.checkins.map((c) => { const st = data().students.find((x) => x.id === c.studentId); return `<tr><td>${esc(st ? st.roll : '?')}</td><td>${esc(st ? fullName(st) : 'Removed')}</td><td class="num">${new Date(c.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td><td><span class="mark ${c.status}">${c.status}</span></td></tr>`; }).join('')}
        </tbody></table></div>` : '<div class="empty">No check-ins yet.</div>'}</div>
      <div class="note">This demo saves data in this browser only. For phones to check in from their own device, connect the site to a server database (see the setup guide).</div>
    </section>
  </div>`;

  if (s) {
    const box = $('#qr-box');
    const target = location.href.split('#')[0] + '#qr-attendance';
    if (typeof QRCode !== 'undefined') new QRCode(box, { text: `${target}\nCODE:${s.code}`, width: 220, height: 220, colorDark: '#0a1633', colorLight: '#ffffff' });
    else box.innerHTML = '<div class="chart-fallback">QR library could not load.</div>';
    const tick = () => {
      const left = s.start + s.duration * 60000 - Date.now();
      if (left <= 0) { clearInterval(qrTimer); route(); return; }
      const c = $('#qr-count'); if (c) c.textContent = `${pad(Math.floor(left / 60000))}:${pad(Math.floor(left / 1000) % 60)}`;
    };
    tick(); qrTimer = setInterval(tick, 1000);
    $('#qr-close').onclick = () => { s.duration = 0; persist(); toast('Session closed.'); route(); };
  } else {
    $('#q-sys').addEventListener('change', (e) => {
      $('#q-sem-label').textContent = SYS_LABEL[e.target.value];
      $('#q-dept-field').hidden = e.target.value === 'trimester';
      $('#q-sem').innerHTML = termOptions(e.target.value, '1');
    });
    $('#qr-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      data().qrSessions.push({ code, className: $('#q-class').value.trim() || 'Class', room: $('#q-room').value.trim(), sys: $('#q-sys').value, dept: $('#q-sys').value === 'semester' ? $('#q-dept').value : 'CSE', semester: $('#q-sem').value,
        duration: Math.max(1, +$('#q-dur').value || 15), lateAfter: Math.max(0, +$('#q-late').value || 0), start: Date.now(), checkins: [] });
      persist(); toast(`Session started. Code ${code}`); route();
    });
  }
  $('#checkin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const sess = activeQr();
    const code = $('#c-code').value.trim().toUpperCase(); const roll = $('#c-roll').value.trim().toLowerCase();
    if (!sess || sess.code !== code) { toast('This class code is wrong or the session has closed.'); return; }
    const ssys = sess.sys || 'semester'; const sdept = sess.dept || 'CST';
    const st = data().students.find((x) => x.roll.toLowerCase() === roll && x.sys === ssys && x.semester === sess.semester && (ssys === 'trimester' || x.dept === sdept));
    if (!st) { toast(`No student with roll ${$('#c-roll').value.trim()} in ${classLabel({ sys: ssys, dept: sdept, term: sess.semester })}.`); return; }
    if (sess.checkins.some((c) => c.studentId === st.id)) { toast(`${fullName(st)} is already checked in.`); return; }
    const status = (Date.now() - sess.start) / 60000 > sess.lateAfter ? 'L' : 'P';
    sess.checkins.push({ studentId: st.id, time: Date.now(), status });
    setMark(iso(new Date()), st.id, status);
    persist(); toast(`${fullName(st)} checked in — ${status === 'P' ? 'Present' : 'Late'}.`); route();
  });
}

/* ---------- Students Details & Report (slide 09) ---------- */
let detailYear = new Date().getFullYear(), detailTab = 'attendance';
function renderStudentDetails(el) {
  const D = data();
  const list = classStudents(SEL.sys, SEL.term);
  const head = `<div class="page-head"><div><div class="crumbs">Home › Attendance</div><h1>Students Details</h1></div>
    <a class="btn btn-primary" href="#students">+ Create New</a></div>
    <section class="card"><div class="toolbar">${pickerHtml('pk-det', SEL, 'select')}
    <select class="input" id="d-student" style="max-width:280px" aria-label="Student">${list.map((x) => `<option value="${x.id}"${x.id === selectedStudent ? ' selected' : ''}>${esc(x.roll)} · ${esc(fullName(x))}</option>`).join('')}</select></div></section>`;
  if (!list.length) { el.innerHTML = head + `<div class="card empty">No students in ${classLabel(SEL)} yet.</div>`; bindPicker('pk-det', SEL, route); return; }
  const s = list.find((x) => x.id === selectedStudent) || list[0];
  selectedStudent = s.id;
  const today = new Date();
  let P = 0, L = 0, A = 0, H = 0;
  const grid = [];
  const firstRecord = Object.keys(D.attendance).sort()[0] || iso(today);
  for (let d = 1; d <= 31; d++) {
    const row = [];
    for (let m = 0; m < 12; m++) {
      const date = new Date(detailYear, m, d);
      if (date.getMonth() !== m || date > today) { row.push(''); continue; }
      let v = mark(iso(date), s.id);
      if (!v && isOff(date) && iso(date) >= firstRecord) v = 'H';
      if (v === 'P') P++; else if (v === 'L') L++; else if (v === 'A') A++; else if (v === 'H') H++;
      row.push(v);
    }
    grid.push(row);
  }
  const years = [today.getFullYear(), today.getFullYear() - 1];
  const g = s.guardian || {};
  const worked = P + L + A;
  const tabs = [['profile', 'Profile'], ['attendance', 'Attendance'], ['result', 'Result']];
  const sum = summarize(s);
  el.innerHTML = head + `
  <div class="tabs" role="tablist">${tabs.map(([k, n]) => `<button class="tab${detailTab === k ? ' active' : ''}" data-tab="${k}" role="tab">${n}</button>`).join('')}</div>
  <section class="card form">
    <div class="profile">${s.photo ? `<img class="photo" src="${s.photo}" alt="">` : `<span class="photo">${esc(initials(fullName(s)))}</span>`}
      <div><h2>${esc(fullName(s))}</h2><div>Department: <b>${esc(s.dept)}</b> (${esc(deptName(s.sys, s.dept))}) · ${termLabel(s.sys, s.semester)}</div><div>Roll: <b class="num">${esc(s.roll)}</b> · ${esc(s.admission)}</div>
      <div class="muted">Attendance rate ${worked ? Math.round(((P + L) / worked) * 100) : 0}% in ${detailYear}${sum ? ` · GPA ${sum.pass ? sum.gpa.toFixed(2) : 'failed'}` : ''}</div></div></div>
    ${detailTab === 'profile' ? `
      <dl class="kv">
        <div><dt>Date of birth</dt><dd>${esc(s.dob || '—')}</dd></div><div><dt>Age</dt><dd>${esc(s.age || '—')}</dd></div>
        <div><dt>Gender</dt><dd>${esc(s.gender)}</dd></div><div><dt>Nationality</dt><dd>${esc(s.nationality || '—')}</dd></div>
        <div><dt>Department</dt><dd>${esc(s.dept)} – ${esc(deptName(s.sys, s.dept))}</dd></div><div><dt>Study system</dt><dd>${SYS_LABEL[s.sys]} (${SYS_NOTE[s.sys].split(' · ')[0]})</dd></div><div><dt>Current term</dt><dd>${termLabel(s.sys, s.semester)}</dd></div>
        <div><dt>Contact</dt><dd>+880 ${esc(s.contact)}</dd></div><div><dt>Email</dt><dd>${esc(s.email || '—')}</dd></div>
        <div><dt>Guardian</dt><dd>${esc((g.first || '') + ' ' + (g.last || ''))}</dd></div><div><dt>Occupation</dt><dd>${esc(g.occupation || '—')}</dd></div>
        <div><dt>Address</dt><dd>${esc([g.address, g.city, g.state, g.postal, g.country].filter(Boolean).join(', '))}</dd></div>
      </dl>` : detailTab === 'result' ? marksheetHtml(s, false) : `
      <div class="stats">
        ${tile('Total Present', P, 'var(--accent)', ICON.check)}${tile('Total Late', L, 'var(--warn)', ICON.clock)}
        ${tile('Total Absent', A, 'var(--bad)', ICON.x)}${tile('Total Holiday', H, 'var(--ok)', ICON.cal)}
      </div>
      <div class="toolbar" style="justify-content:space-between">
        <div class="legend"><span>Present: <b class="c-P">P</b></span><span>Late: <b class="c-L">L</b></span><span>Absent: <b class="c-A">A</b></span><span>Holiday: <b class="c-H">H</b></span></div>
        <select class="input" id="d-year" style="max-width:120px">${options(years, detailYear)}</select>
      </div>
      <div class="table-wrap"><table class="year-grid"><thead><tr><th>Date</th>${MONTHS.map((m) => `<th>${m}</th>`).join('')}</tr></thead>
        <tbody>${grid.map((row, i) => `<tr><td>${i + 1}</td>${row.map((v) => `<td class="c-${v}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
  </section>`;
  bindPicker('pk-det', SEL, route);
  $('#d-student').onchange = (e) => { selectedStudent = e.target.value; route(); };
  const y = $('#d-year'); if (y) y.onchange = (e) => { detailYear = +e.target.value; route(); };
  $$('.tab').forEach((t) => { t.onclick = () => { detailTab = t.dataset.tab; route(); }; });
}

/* ---------- Attendance Sheet (slide 10) ---------- */
let sheetWindow = 0;
function renderAttendance(el) {
  const today = new Date();
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  const windows = Array.from({ length: 8 }, (_, k) => { const start = addDays(monday, -7 - 14 * k); return { start, end: addDays(start, 13) }; });
  const w = windows[sheetWindow];
  const days = Array.from({ length: 14 }, (_, i) => addDays(w.start, i));
  const list = classStudents(SEL.sys, SEL.term);
  const sum = days.map((d) => {
    const k = iso(d); let p = 0, l = 0, a = 0;
    list.forEach((s) => { const v = mark(k, s.id); if (v === 'P') p++; else if (v === 'L') l++; else if (v === 'A') a++; });
    const tot = p + l + a; return { p: p + l, l, a, pct: tot ? Math.round(((p + l) / tot) * 100) : null, off: isOff(d) };
  });
  const cell = (x, key) => (x.off && x.pct === null ? '–' : x[key] ?? '–');
  const label = (d) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;

  el.innerHTML = `
  <div class="page-head"><div><h1>Attendance</h1><p class="sub">Click any cell to change it: P → L → A → H → blank</p></div></div>
  <section class="card">
    <div class="toolbar" style="margin-bottom:12px">
      <label for="a-window">Show 2 weeks:</label>
      <select class="input" id="a-window" style="max-width:200px">${windows.map((x, i) => `<option value="${i}"${i === sheetWindow ? ' selected' : ''}>${label(x.start)} – ${label(x.end)}</option>`).join('')}</select>
      <label>Select Students:</label>
      ${pickerHtml('pk-att', SEL, 'select')}
    </div>
    <form class="toolbar" id="bulk-form">
      <label for="a-date">Mark for a Date:</label>
      <input class="input" type="date" id="a-date" style="max-width:180px" value="${iso(today)}">
      <label for="a-as">Mark As:</label>
      <select class="input" id="a-as" style="max-width:140px"><option value="P">Present</option><option value="L">Late</option><option value="A">Absent</option><option value="H">Holiday</option></select>
      <button class="btn btn-primary" type="submit">✓ Mark Attendance</button>
    </form>
  </section>
  <section class="card">
    <div class="card-head"><h2>${classLabel(SEL)}</h2><span class="muted">${list.length} students</span></div>
    <div class="table-wrap"><table class="sheet">
      <thead><tr><th class="name">Admission No</th><th class="name">Student</th><th>Abs</th><th>Late</th>
        ${days.map((d) => `<th>${DAYS[d.getDay()][0]}<br>${pad(d.getDate())}</th>`).join('')}</tr></thead>
      <tbody>
        <tr class="sum"><td></td><td class="name">Total Present</td><td></td><td></td>${sum.map((x) => `<td>${cell(x, 'p')}</td>`).join('')}</tr>
        <tr class="sum"><td></td><td class="name">Total Late</td><td></td><td></td>${sum.map((x) => `<td>${cell(x, 'l')}</td>`).join('')}</tr>
        <tr class="sum"><td></td><td class="name">Total Absent</td><td></td><td></td>${sum.map((x) => `<td>${cell(x, 'a')}</td>`).join('')}</tr>
        <tr class="sum"><td></td><td class="name">Percentage %</td><td></td><td></td>${sum.map((x) => `<td>${cell(x, 'pct')}</td>`).join('')}</tr>
        ${list.map((s) => {
          const vals = days.map((d) => mark(iso(d), s.id));
          return `<tr><td class="name num">${esc(s.admission)}</td><td class="name"><a href="#student-details" data-open="${s.id}">${esc(fullName(s))}</a></td>
            <td>${vals.filter((v) => v === 'A').length}</td><td>${vals.filter((v) => v === 'L').length}</td>
            ${days.map((d, i) => { const v = vals[i]; const off = isOff(d) && !v; return `<td><button class="mark ${v}${off ? ' off' : ''}" data-s="${s.id}" data-d="${iso(d)}" aria-label="${esc(fullName(s))} ${iso(d)}">${off ? '–' : v || '·'}</button></td>`; }).join('')}</tr>`;
        }).join('') || `<tr><td colspan="${days.length + 4}" class="empty">No students in this class.</td></tr>`}
      </tbody></table></div>
  </section>`;

  bindPicker('pk-att', SEL, route);
  $('#a-window').onchange = (e) => { sheetWindow = +e.target.value; route(); };
  $('#bulk-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const date = $('#a-date').value; if (!date) return;
    list.forEach((s) => setMark(date, s.id, $('#a-as').value));
    persist(); toast(`Marked ${list.length} students of ${classLabel(SEL)} for ${fmtDate(date)}.`); route();
  });
  const order = ['P', 'L', 'A', 'H', ''];
  $$('.sheet .mark').forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('off') && !confirmOff(b)) return;
    const cur = mark(b.dataset.d, b.dataset.s);
    setMark(b.dataset.d, b.dataset.s, order[(order.indexOf(cur) + 1) % order.length]);
    persist(); route();
  }));
  $$('.sheet [data-open]').forEach((a) => a.addEventListener('click', () => openStudent(a.dataset.open)));
}
function confirmOff(b) {
  if (b.dataset.armed === '1') return true;
  b.dataset.armed = '1'; toast('This is a weekly holiday. Click again to mark it anyway.');
  setTimeout(() => { b.dataset.armed = ''; }, 3000);
  return false;
}

/* ---------- Class Performance (slide 11) ---------- */
function renderClassPerformance(el) {
  const D = data();
  const pct = (a) => (a.marks ? (a.obtained / a.marks) * 100 : 0);
  const avg = (arr) => (arr.length ? arr.reduce((x, y) => x + y, 0) / arr.length : 0);
  const byType = Object.fromEntries(TYPES.map((t) => [t, D.assessments.filter((a) => a.type === t)]));
  const typeAvg = TYPES.map((t) => avg(byType[t].map(pct)));
  const overall = avg(typeAvg.filter((x, i) => byType[TYPES[i]].length));
  const tests = [...new Set(D.assessments.map((a) => a.test))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const colors = ['#1f5eff', '#22c55e', '#f59e0b'];
  const recent = [...D.assessments].sort((a, b) => b.date.localeCompare(a.date));

  el.innerHTML = `
  <div class="page-head"><div><h1>Class Performance</h1><p class="sub">Track academic performance at a glance</p></div></div>
  <div class="stats">
    ${tile('Class Test', typeAvg[0].toFixed(0) + '%', '#1f5eff', ICON.check)}
    ${tile('Quiz Test', typeAvg[1].toFixed(0) + '%', '#16a34a', ICON.trophy)}
    ${tile('Presentation', typeAvg[2].toFixed(0) + '%', '#ea6a0c', ICON.chart)}
    ${tile('Overall Performance', overall.toFixed(0) + '%', '#7c3aed', ICON.star)}
  </div>
  <div class="grid-form" style="grid-template-columns:minmax(0,7fr) minmax(0,4fr)">
    <section class="card"><div class="card-head"><h2>Performance Overview</h2></div><div class="chart-box"><canvas id="ch-bars"></canvas></div></section>
    <section class="card"><div class="card-head"><h2>Assessment-wise Performance</h2></div><div class="chart-box"><canvas id="ch-type"></canvas></div></section>
  </div>
  <section class="card form">
    <div class="card-head" style="margin:0"><h2>Recent Assessments</h2></div>
    <form class="toolbar" id="as-form">
      <select class="input" id="as-type" style="max-width:150px">${options(TYPES, 'Class Test')}</select>
      <input class="input" id="as-topic" placeholder="Topic" style="max-width:180px" required>
      <input class="input" id="as-test" placeholder="Test 5" style="max-width:100px" required>
      <input class="input" id="as-marks" type="number" min="1" placeholder="Marks" style="max-width:100px" required>
      <input class="input" id="as-obt" type="number" min="0" step="0.5" placeholder="Obtained" style="max-width:110px" required>
      <input class="input" id="as-date" type="date" value="${iso(new Date())}" style="max-width:160px" required>
      <button class="btn btn-primary" type="submit">Add result</button>
    </form>
    <div class="table-wrap"><table><thead><tr><th>Type</th><th>Topic</th><th>Test</th><th>Marks</th><th>Obtained</th><th>Percentage</th><th>Date</th><th></th></tr></thead>
      <tbody>${recent.map((a) => `<tr><td>${esc(a.type)}</td><td>${esc(a.topic)}</td><td>${esc(a.test)}</td><td>${a.marks}</td><td>${a.obtained}</td><td><b>${pct(a).toFixed(0)}%</b></td><td>${fmtDate(a.date)}</td>
        <td><button class="btn btn-icon btn-danger" data-del="${a.id}" aria-label="Delete">${ICON.trash}</button></td></tr>`).join('') || '<tr><td colspan="8" class="empty">No results yet.</td></tr>'}</tbody></table></div>
  </section>`;

  makeChart('ch-bars', {
    type: 'bar',
    data: { labels: tests, datasets: TYPES.map((t, i) => ({ label: t, backgroundColor: colors[i], borderRadius: 6, data: tests.map((x) => { const r = byType[t].filter((a) => a.test === x); return r.length ? Math.round(avg(r.map(pct))) : null; }) })) },
    options: { maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100, ticks: { callback: (v) => v + '%' } } }, plugins: { legend: { position: 'top' } } },
  });
  makeChart('ch-type', {
    type: 'doughnut',
    data: { labels: TYPES.map((t, i) => `${t} ${typeAvg[i].toFixed(0)}%`), datasets: [{ data: typeAvg.map((x) => +x.toFixed(1)), backgroundColor: colors, borderColor: cssVar('--surface') }] },
    options: { maintainAspectRatio: false, cutout: '60%', plugins: { legend: { position: 'bottom' }, title: { display: true, text: `${overall.toFixed(0)}% overall` } } },
  });
  $('#as-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const marks = +$('#as-marks').value, obtained = +$('#as-obt').value;
    if (obtained > marks) { toast('Obtained marks cannot be more than total marks.'); return; }
    D.assessments.push({ id: uid(), type: $('#as-type').value, topic: $('#as-topic').value.trim(), test: $('#as-test').value.trim(), marks, obtained, date: $('#as-date').value });
    persist(); toast('Result added.'); route();
  });
  $$('[data-del]', el).forEach((b) => b.addEventListener('click', () => confirmClick(b, () => { D.assessments = D.assessments.filter((a) => a.id !== b.dataset.del); persist(); route(); })));
}

/* ---------- Student Performance (slide 12) ---------- */
function renderStudentPerformance(el) {
  const end = parseIso(latestDay());
  const week = Array.from({ length: 7 }, (_, i) => addDays(end, i - 6));
  const list = classStudents(SEL.sys, SEL.term);
  const workDays = week.filter((d) => !isOff(d));
  const rows = list.map((s) => {
    const vals = week.map((d) => mark(iso(d), s.id));
    const present = vals.filter((v) => v === 'P' || v === 'L').length;
    const pctv = workDays.length ? (present / workDays.length) * 100 : 0;
    return { s, vals, present, pct: pctv, status: pctv >= 75 ? 'good' : pctv >= 50 ? 'warn' : 'bad' };
  });
  const classAvg = rows.length ? rows.reduce((a, r) => a + r.pct, 0) / rows.length : 0;
  const good = rows.filter((r) => r.status === 'good').length;
  const sym = (v, d) => (v === 'P' ? `<span class="c-P" title="Present">${ICON.check}</span>` : v === 'L' ? '<span class="mark L">L</span>' : v === 'A' ? `<span class="c-A" title="Absent">${ICON.x}</span>` : isOff(d) ? '<span class="muted" title="Off day">—</span>' : '<span class="muted">·</span>');
  const statusText = { good: 'Good', warn: 'Warning', bad: 'Poor' };

  el.innerHTML = `
  <div class="page-head"><div><h1>Student Performance</h1><p class="sub">${classLabel(SEL)} · week ending ${fmtDate(iso(end))}</p></div>
    ${pickerHtml('pk-perf', SEL, 'select')}</div>
  <div class="stats">
    ${tile('Total Students', rows.length, 'var(--accent)', ICON.users)}
    ${tile('Class Average', classAvg.toFixed(2) + '%', 'var(--purple)', ICON.chart)}
    ${tile('Good Performance', good, 'var(--ok)', ICON.trophy)}
    ${tile('Needs Attention', rows.length - good, 'var(--bad)', ICON.alert)}
  </div>
  <section class="card form">
    <div class="card-head" style="margin:0"><div><h2>1 Week Attendance</h2><span class="muted">Class days in the last 7 days</span></div>
      <span class="pill good">${workDays.length} class days · ${7 - workDays.length} off days</span></div>
    <div class="week">${week.map((d) => `<div class="day${isOff(d) ? '' : ' on'}">${DAYS[d.getDay()]}<small>${isOff(d) ? 'Off Day' : 'Class Day'}</small></div>`).join('')}</div>
  </section>
  <section class="card"><div class="table-wrap"><table>
    <thead><tr><th>Roll No</th><th>Student Name</th>${week.map((d) => `<th class="t-center">${DAYS[d.getDay()]}</th>`).join('')}<th class="t-center">Days Present</th><th class="t-center">Attendance %</th><th class="t-center">Status</th></tr></thead>
    <tbody>${rows.map((r) => `<tr><td class="num">${esc(r.s.roll)}</td><td><b>${esc(fullName(r.s))}</b></td>${r.vals.map((v, i) => `<td class="t-center">${sym(v, week[i])}</td>`).join('')}
      <td class="t-center num">${r.present}/${workDays.length}</td><td class="t-center num"><b>${r.pct.toFixed(1)}%</b></td><td class="t-center"><span class="pill ${r.status}">${statusText[r.status]}</span></td></tr>`).join('') || '<tr><td colspan="12" class="empty">No students in this class.</td></tr>'}</tbody>
  </table></div><p class="muted" style="margin:10px 0 0">Good ≥ 75% · Warning 50–74% · Poor below 50%</p></section>`;
  bindPicker('pk-perf', SEL, route);
}

/* ---------- Semester Results (Mid Exam + Final) ---------- */
let resTab = 'final', resStudent = null;
function renderResults(el) {
  const list = classStudents(SEL.sys, SEL.term);
  const subs = subjectList(SEL.sys, SEL.dept, SEL.term);
  const rows = list.map((s) => ({ s, sum: summarize(s) }));
  const withRes = rows.filter((x) => x.sum);
  const passed = withRes.filter((x) => x.sum.pass).sort((a, b) => b.sum.gpa - a.sum.gpa || b.sum.total - a.sum.total);
  const pos = new Map(passed.map((x, i) => [x.s.id, i + 1]));
  const midRank = new Map([...withRes].sort((a, b) => b.sum.mid - a.sum.mid).map((x, i) => [x.s.id, i + 1]));
  const avgGpa = passed.length ? passed.reduce((a, x) => a + x.sum.gpa, 0) / passed.length : 0;
  const passRate = withRes.length ? (passed.length / withRes.length) * 100 : 0;
  const top = passed[0];
  if (!list.find((x) => x.id === resStudent)) resStudent = list.length ? list[0].id : null;
  const picked = list.find((x) => x.id === resStudent);
  const who = (s) => `<button class="link-btn pick" data-pick="${s.id}">${esc(fullName(s))}</button>`;

  const finalTable = `<div class="table-wrap"><table class="res-table"><thead><tr><th class="name">Roll</th><th class="name">Student</th>${subs.map((n) => `<th>${subHead(n)}<br><small>(100)</small></th>`).join('')}<th>Total</th><th>GPA</th><th>Result</th><th>Position</th></tr></thead><tbody>
    ${rows.map(({ s, sum }) => `<tr><td class="name num">${esc(s.roll)}</td><td class="name">${who(s)}</td>
      ${sum ? sum.rows.map((r) => `<td><b>${r.total}</b><span class="g g-${gClass(r.g, r.p)}">${r.g}</span></td>`).join('') : subs.map(() => '<td>—</td>').join('')}
      <td>${sum ? sum.total : '—'}</td><td><b>${sum ? (sum.pass ? sum.gpa.toFixed(2) : '—') : '—'}</b></td>
      <td>${sum ? `<span class="pill ${sum.pass ? 'good' : 'bad'}">${sum.pass ? 'Passed' : 'Failed'}</span>` : '—'}</td><td>${pos.get(s.id) ? ordinal(pos.get(s.id)) : '—'}</td></tr>`).join('') || `<tr><td colspan="${subs.length + 6}" class="empty">No students in this class.</td></tr>`}
    </tbody></table></div>`;
  const midTable = `<div class="table-wrap"><table class="res-table"><thead><tr><th class="name">Roll</th><th class="name">Student</th>${subs.map((n) => `<th>${subHead(n)}<br><small>(${MAX.mid})</small></th>`).join('')}<th>Total<br><small>(${subs.length * MAX.mid})</small></th><th>Percentage</th><th>Position</th></tr></thead><tbody>
    ${rows.map(({ s, sum }) => `<tr><td class="name num">${esc(s.roll)}</td><td class="name">${who(s)}</td>
      ${sum ? sum.rows.map((r) => `<td class="${r.m < MAX.mid * 0.4 ? 'low' : ''}">${r.m}</td>`).join('') : subs.map(() => '<td>—</td>').join('')}
      <td><b>${sum ? sum.mid : '—'}</b></td><td>${sum ? ((sum.mid / sum.midMax) * 100).toFixed(1) + '%' : '—'}</td><td>${midRank.get(s.id) ? ordinal(midRank.get(s.id)) : '—'}</td></tr>`).join('') || `<tr><td colspan="${subs.length + 5}" class="empty">No students in this class.</td></tr>`}
    </tbody></table></div><p class="muted" style="margin:10px 0 0">Marks in red are below 40% of the mid exam marks.</p>`;

  el.innerHTML = `
  <div class="page-head"><div><h1>${SYS_LABEL[SEL.sys]} Results</h1><p class="sub">${classLabel(SEL)} · mid exam, class test and final exam marks with grade and GPA</p></div>
    ${pickerHtml('pk-res', SEL, 'select')}</div>
  <div class="stats">
    ${tile('Students', list.length, 'var(--accent)', ICON.users)}
    ${tile('Pass Rate', passRate.toFixed(0) + '%', 'var(--ok)', ICON.check)}
    ${tile('Average GPA', passed.length ? avgGpa.toFixed(2) : '—', 'var(--purple)', ICON.chart)}
    ${tile('Topper', top ? `${top.sum.gpa.toFixed(2)} · ${top.s.first}` : '—', 'var(--warm)', ICON.trophy)}
  </div>
  <section class="card form">
    <div class="tabs" role="tablist"><button class="tab${resTab === 'mid' ? ' active' : ''}" data-rtab="mid" role="tab">Mid Exam</button><button class="tab${resTab === 'final' ? ' active' : ''}" data-rtab="final" role="tab">Final Result</button></div>
    ${resTab === 'mid' ? midTable : finalTable}
    <p class="muted" style="margin:0">Marks: Mid Exam ${MAX.mid} + Class Test ${MAX.ct} + Final Exam ${MAX.fin} = 100 per subject · A+ 80+ (4.00) · A 75 · A- 70 · B+ 65 · B 60 · B- 55 · C+ 50 · C 45 · D 40 · F below 40. Click a student name to see and edit the marksheet.</p>
  </section>
  ${picked ? `<section class="card form" id="marksheet">${marksheetHtml(picked, true)}</section>` : ''}`;

  bindPicker('pk-res', SEL, route);
  $$('[data-rtab]').forEach((t) => { t.onclick = () => { resTab = t.dataset.rtab; route(); }; });
  $$('[data-pick]').forEach((b) => b.addEventListener('click', () => { resStudent = b.dataset.pick; route(); setTimeout(() => { const m = $('#marksheet'); if (m) m.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30); }));
  if (picked) bindMarksheet(picked);
}

/* ---------- Book List ---------- */
const bookSel = { sys: 'semester', dept: 'CST', q: '' };
function renderBooklist(el) {
  const isSem = bookSel.sys === 'semester';
  el.innerHTML = `
  <div class="page-head"><div><h1>Book List</h1><p class="sub">${isSem ? 'BTEB Diploma in Engineering · regulation 2022 · semester 1 to 7' : 'Trimester subjects (sample list)'}</p></div>
    <input class="input" id="bk-search" style="max-width:260px" placeholder="Search subject or code" value="${esc(bookSel.q)}" aria-label="Search subject or code"></div>
  <section class="card form">
    <div class="picker"><div class="seg" role="group" aria-label="Study system">${['semester', 'trimester'].map((k) => `<button type="button" class="seg-btn${bookSel.sys === k ? ' on' : ''}" data-bsys="${k}">${SYS_LABEL[k]}</button>`).join('')}</div>
    ${isSem ? `<div class="chips">${DEPT_CODES.map((d) => `<button type="button" class="chip${bookSel.dept === d ? ' on' : ''}" data-bdept="${d}">${d}<small>${DEPARTMENTS[d].tech}</small></button>`).join('')}</div>` : ''}</div>
    <div id="bk-title" class="muted"></div>
  </section>
  <div id="bk-grid"></div>`;
  $$('[data-bsys]').forEach((b) => b.addEventListener('click', () => { bookSel.sys = b.dataset.bsys; route(); }));
  $$('[data-bdept]').forEach((b) => b.addEventListener('click', () => { bookSel.dept = b.dataset.bdept; route(); }));
  $('#bk-search').addEventListener('input', (e) => { bookSel.q = e.target.value; drawBookGrid(); });
  drawBookGrid();
}
function drawBookGrid() {
  const { sys, dept } = bookSel; const q = bookSel.q.trim().toLowerCase();
  const cards = Array.from({ length: TERMS[sys] }, (_, i) => i + 1).map((t) => {
    const all = subjectList(sys, dept, t);
    return { t, all, list: all.filter((b) => !q || b.name.toLowerCase().includes(q) || b.code.includes(q)) };
  });
  const total = cards.reduce((a, c) => a + c.all.length, 0);
  $('#bk-title').innerHTML = `<b>${esc(sys === 'semester' ? dept + ' – ' : 'CSE – ')}${esc(deptName(sys, dept))}</b> · ${total} subjects in ${TERMS[sys]} ${SYS_LABEL[sys].toLowerCase()}s`;
  const shown = cards.filter((c) => c.list.length);
  $('#bk-grid').innerHTML = shown.length ? `<div class="book-grid">${shown.map((c) => `<section class="card">
      <div class="card-head"><h2>${termLabel(sys, c.t)}</h2><span class="pill good">${c.all.length} subjects</span></div>
      <ol class="book-list">${c.list.map((b) => `<li>${b.code ? `<span class="code">${esc(b.code)}</span>` : ''}<span>${esc(b.name)}</span></li>`).join('')}</ol>
      <div class="actions" style="margin-top:12px"><a class="btn btn-sm btn-ghost" href="#students" data-class="${c.t}">View students</a><a class="btn btn-sm btn-ghost" href="#results" data-class="${c.t}">Results</a></div>
    </section>`).join('')}</div>` : '<div class="card empty">No subject matches your search.</div>';
  $$('#bk-grid [data-class]').forEach((a) => a.addEventListener('click', () => { SEL.sys = sys; SEL.term = a.dataset.class; if (sys === 'semester') SEL.dept = dept; }));
}

/* ================= Router ================= */
// Pages in the same order as the presentation slides (06 → 13); results page added after student performance
const FLOW = [
  ['students', 'Add Student', renderStudents],
  ['teachers', 'Teacher Management', renderTeachers],
  ['qr-attendance', 'Scan to Join Class', renderQr],
  ['student-details', 'Students Details', renderStudentDetails],
  ['attendance', 'Attendance', renderAttendance],
  ['class-performance', 'Class Performance', renderClassPerformance],
  ['student-performance', 'Student Performance', renderStudentPerformance],
  ['results', 'Results', renderResults],
  ['booklist', 'Book List', renderBooklist],
  ['dashboard', 'Attendance Dashboard', renderDashboard],
];
const VIEWS = Object.fromEntries(FLOW.map(([k, , fn]) => [k, fn]));
const WARM_VIEWS = ['students', 'teachers'];
function stepBar(view) {
  const i = FLOW.findIndex(([k]) => k === view);
  const prev = FLOW[i - 1], next = FLOW[i + 1];
  return `<nav class="step-bar" aria-label="Project flow">
    ${prev ? `<a class="btn btn-ghost" href="#${prev[0]}">← ${i}. ${esc(prev[1])}</a>` : '<span></span>'}
    <span class="muted">Step ${i + 1} of ${FLOW.length}</span>
    ${next ? `<a class="btn btn-primary" href="#${next[0]}">${i + 2}. ${esc(next[1])} →</a>` : '<span class="pill good">Last step</span>'}
  </nav>`;
}
let lastView = '';
function route() {
  clearInterval(qrTimer);
  destroyCharts();
  const session = getSession();
  const loggedIn = session && getUsers().some((u) => u.key === session.key);
  if (!loggedIn) {
    $('#app-screen').hidden = true; $('#login-screen').hidden = false; document.body.classList.remove('in-app'); lastView = '';
    return;
  }
  $('#login-screen').hidden = true; $('#app-screen').hidden = false; document.body.classList.add('in-app');
  const name = location.hash.slice(1);
  const view = VIEWS[name] ? name : 'students';
  $('#app-screen').classList.toggle('warm', WARM_VIEWS.includes(view));
  $$('#nav a').forEach((a) => a.classList.toggle('active', a.dataset.view === view));
  $('#user-name').textContent = session.name; $('#user-avatar').textContent = initials(session.name);
  VIEWS[view]($('#view'));
  $('#view').insertAdjacentHTML('beforeend', stepBar(view));
  if (view !== lastView) window.scrollTo(0, 0);
  lastView = view;
}

/* ================= Login / Create account & global events ================= */
let authMode = 'login';
function setAuthMode(mode) {
  authMode = mode;
  const signup = mode === 'signup';
  $$('.auth-tab').forEach((t) => { const on = t.dataset.mode === mode; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); });
  $('#field-pass2').hidden = !signup;
  $('#forgot-btn').hidden = signup;
  $('#auth-title').textContent = signup ? 'Create your account' : 'Welcome back';
  $('#auth-sub').textContent = signup ? 'Choose your name and a password. You will use them to log in next time.' : 'Smart, Secure & Efficient Attendance Tracking';
  $('#auth-submit').textContent = signup ? 'Create account' : 'Login';
  $('#login-pass').autocomplete = signup ? 'new-password' : 'current-password';
  $('#auth-switch-text').textContent = signup ? 'Already have an account?' : 'New here?';
  $('#auth-switch').textContent = signup ? 'Login' : 'Create account';
  $('#login-error').textContent = '';
}
function startSession(user) {
  setSession({ name: user.name, key: user.key }, $('#login-remember').checked);
  $('#login-pass').value = ''; $('#login-pass2').value = '';
  // After login, start the flow at slide 06 (Add Student)
  if (location.hash === '#students') route(); else location.hash = 'students';
}
function init() {
  try { localStorage.removeItem('ams_data_v1'); localStorage.removeItem('ams_data_v2'); localStorage.removeItem('ams_session_v1'); sessionStorage.removeItem('ams_session_v1'); } catch (e) { /* ignore */ }
  const now = new Date();
  $('#today-label').textContent = `${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
  setAuthMode(getUsers().length ? 'login' : 'signup');
  $$('.auth-tab').forEach((t) => t.addEventListener('click', () => setAuthMode(t.dataset.mode)));
  $('#auth-switch').addEventListener('click', () => setAuthMode(authMode === 'login' ? 'signup' : 'login'));
  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#login-error');
    const name = $('#login-user').value.trim().replace(/\s+/g, ' '); const pass = $('#login-pass').value; const key = name.toLowerCase();
    const users = getUsers();
    try {
      if (authMode === 'signup') {
        if (name.length < 2) { err.textContent = 'Enter your name (at least 2 letters).'; return; }
        if (pass.length < 4) { err.textContent = 'Password needs at least 4 characters.'; return; }
        if (pass !== $('#login-pass2').value) { err.textContent = 'The two passwords do not match.'; return; }
        if (users.some((u) => u.key === key)) { err.textContent = 'This name is already taken. Choose another name or log in.'; return; }
        const kind = (window.crypto && crypto.subtle) ? 'sha' : 'dj';
        const user = { key, name, kind, hash: await hashPass(kind, key, pass) };
        saveUsers([...users, user]);
        err.textContent = '';
        startSession(user);
      } else {
        const u = users.find((x) => x.key === key);
        if (!u || u.hash !== await hashPass(u.kind, key, pass)) { err.textContent = 'Name or password is incorrect.'; return; }
        err.textContent = '';
        startSession(u);
      }
    } catch (ex) { err.textContent = 'Something went wrong. Please try again.'; }
  });
  $('#toggle-pass').addEventListener('click', () => { const i = $('#login-pass'); i.type = i.type === 'password' ? 'text' : 'password'; });
  $('#forgot-btn').addEventListener('click', () => toast('Passwords are saved in this browser only. If you forgot yours, create a new account with a different name.'));
  $$('[data-social]').forEach((b) => b.addEventListener('click', () => toast(`${b.dataset.social} login needs a server with OAuth. Use your own name and password for now.`)));
  $('#logout-btn').addEventListener('click', () => { clearSession(); setAuthMode('login'); route(); });
  // Backup: export / import everything (accounts + students + results) as one JSON file
  const exportData = () => {
    const pack = { app: 'ams', version: 3, exported: new Date().toISOString(), users: getUsers(), data: data() };
    const url = URL.createObjectURL(new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'ams-data.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Saved ams-data.json. Keep this file and import it on another computer.');
  };
  const importData = (file) => {
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const pack = JSON.parse(rd.result);
        if (!pack || pack.app !== 'ams' || !pack.data || !pack.data.students || !pack.data.results || !Array.isArray(pack.users)) throw new Error('bad');
        const merged = [...getUsers()];
        pack.users.forEach((u) => { if (u && u.key && u.hash && !merged.some((m) => m.key === u.key)) merged.push(u); });
        saveUsers(merged);
        DB = pack.data; persist();
        toast('Data imported. You can log in with your old name and password.');
        if (getSession()) route(); else setAuthMode('login');
      } catch (e) { toast('This file is not a valid AMS backup (ams-data.json).'); }
    };
    rd.readAsText(file);
  };
  $('#export-data').addEventListener('click', exportData);
  ['#import-btn-top', '#import-btn-login'].forEach((id) => $(id).addEventListener('click', () => { $('#import-file').value = ''; $('#import-file').click(); }));
  $('#import-file').addEventListener('change', (e) => importData(e.target.files[0]));
  $('#reset-data').addEventListener('click', (e) => confirmClick(e.currentTarget, () => { DB = seed(); persist(); toast('Sample students and results restored.'); route(); }));
  window.addEventListener('hashchange', route);
  route();
}
// Redraw the current page when a chart/QR library finishes loading
window.amsLibLoaded = () => { if (getSession() && DB) route(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
