# Attendance Management System: ওয়েবসাইট বানানোর পুরো প্রসেস

Group "E" · CST · Shyamoli Ideal Polytechnic Institute, Chattogram · Session 23-24

---

## ১. প্রজেক্টের ফোল্ডার স্ট্রাকচার

```
attendance-management-system/
├── index.html      ← সব পেজের HTML (Login + App)
├── css/
│   └── style.css   ← ডিজাইন (রং, ফন্ট, লেআউট, মোবাইল রেসপন্সিভ)
└── js/
    └── app.js      ← সব লজিক (লগইন, ডাটা সেভ, অ্যাটেনডেন্স, চার্ট, QR)
```

## ২. PDF স্লাইড থেকে কোন পেজ বানানো হয়েছে

| স্লাইড | পেজ | URL |
|---|---|---|
| 05 Login Page | লগইন স্ক্রিন | (শুরুতেই দেখায়) |
| 06 Add Student | Student Management | `#students` |
| 07 Teacher Management | Teacher Management | `#teachers` |
| 08 Scan to Join Class | QR Attendance | `#qr-attendance` |
| 09 Students Details | Student Details & Report | `#student-details` |
| 10 Attendance (2 weeks) | Attendance Sheet | `#attendance` |
| 11 Class Performance | Class Performance | `#class-performance` |
| 12 Student Performance | Student Performance | `#student-performance` |
| 13 Attendance Dashboard | Dashboard | `#dashboard` |

## ৩. ধাপে ধাপে বানানোর প্রসেস (প্রেজেন্টেশনে বলার জন্য)

1. **Requirement Analysis:** কী কী ফিচার লাগবে তা ঠিক করা। যেমন লগইন, স্টুডেন্ট/টিচার যোগ করা, অ্যাটেনডেন্স দেওয়া, রিপোর্ট দেখা।
2. **UI Design:** প্রতিটা স্ক্রিনের ডিজাইন বানানো (আমাদের PDF স্লাইডগুলোই এই ডিজাইন)।
3. **HTML Structure:** `index.html`-এ লগইন স্ক্রিন, সাইডবার মেনু আর মূল কনটেন্টের জায়গা (`#view`) বানানো।
4. **CSS Styling:** `style.css`-এ নীল-নেভি থিম, কার্ড, টেবিল, ফর্ম আর মোবাইল লেআউট করা।
5. **JavaScript Logic:** `app.js`-এ প্রতিটা পেজের জন্য আলাদা `render` ফাংশন। মেনুতে ক্লিক করলে URL-এর `#` বদলায় আর Router সেই পেজ দেখায়।
6. **Data Storage:** এখন সব ডাটা ব্রাউজারের `localStorage`-এ সেভ হয়। আসল প্রজেক্টে এর বদলে MySQL ডাটাবেস লাগবে (ধাপ ৬ দেখুন)।
7. **Charts & QR:** Chart.js দিয়ে গ্রাফ আর qrcode.js দিয়ে QR কোড বানানো হয়।
8. **Testing:** প্রতিটা পেজ চালিয়ে দেখা, ভুল ইনপুট দিলে error message আসে কিনা চেক করা।
9. **Deployment:** ইন্টারনেটে হোস্ট করা (ধাপ ৫ দেখুন)।

## ৪. কম্পিউটারে চালানোর নিয়ম

1. ZIP ফাইলটা Extract করুন।
2. `index.html` ফাইলে ডাবল ক্লিক করলে Chrome-এ খুলে যাবে।
3. লগইন: username **admin**, password **admin123**
4. ইন্টারনেট চালু রাখবেন, কারণ চার্ট, QR কোড আর ফন্ট অনলাইন CDN থেকে লোড হয়।

**VS Code দিয়ে চালাতে চাইলে:** ফোল্ডারটা VS Code-এ খুলুন, তারপর **Live Server** extension install করে `index.html`-এ রাইট ক্লিক করে **Open with Live Server** দিন।

## ৫. ফ্রি তে অনলাইনে হোস্ট করা (লাইভ লিংক পেতে)

**Netlify (সবচেয়ে সহজ):**
1. https://app.netlify.com/drop এ যান।
2. পুরো `attendance-management-system` ফোল্ডারটা ড্র্যাগ করে ছেড়ে দিন।
3. কয়েক সেকেন্ডেই একটা লাইভ লিংক পাবেন।

**GitHub Pages:**
1. GitHub-এ নতুন repository খুলুন, যেমন `attendance-management-system`।
2. তিনটা ফাইল (index.html, css, js) upload করুন।
3. Settings → Pages → Branch: `main` → Save।
4. লিংক হবে: `https://আপনার-username.github.io/attendance-management-system/`

## ৬. পরের ধাপ: আসল ডাটাবেস যোগ করা (Backend)

এখনকার ভার্সন **ফ্রন্টএন্ড ডেমো**। ডাটা শুধু একটা ব্রাউজারেই থাকে, আর লগইনও আসল সিকিউর লগইন না। আসলভাবে কলেজে চালাতে হলে:

- **Backend:** PHP অথবা Python Flask
- **Database:** MySQL, এই টেবিলগুলো লাগবে:
  - `users` (id, username, password_hash, role)
  - `students` (id, roll, admission_no, first_name, last_name, dob, gender, contact, email, semester, photo)
  - `guardians` (id, student_id, name, email, occupation, address, city, division, postal_code)
  - `teachers` (id, name, email, department, phone, qualification, designation, photo)
  - `attendance` (id, student_id, date, status [P/L/A/H], marked_by)
  - `qr_sessions` (id, code, class_name, room, semester, start_time, duration, late_after)
  - `assessments` (id, type, topic, test_no, total_marks, obtained, date)
- `app.js`-এর `data()` আর `persist()` ফাংশন বদলে `fetch('/api/...')` দিয়ে সার্ভার থেকে ডাটা আনতে হবে।
- এরপর QR স্ক্যান করে স্টুডেন্টরা নিজের ফোন থেকেই check-in করতে পারবে।
