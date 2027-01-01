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
    └── app.js      ← সব লজিক (অ্যাকাউন্ট, ডাটা সেভ, অ্যাটেনডেন্স, রেজাল্ট, চার্ট, QR)
```

## ২. PDF স্লাইড থেকে কোন পেজ বানানো হয়েছে (স্লাইডের ক্রমে)

| ধাপ | স্লাইড | পেজ | URL |
|---|---|---|---|
| শুরু | 05 Login Page | Login / Create account | (শুরুতেই দেখায়) |
| 1 | 06 Add Student | Add Student + Semester/Trimester অনুযায়ী স্টুডেন্ট তালিকা | `#students` |
| 2 | 07 Teacher Management | Teacher Management | `#teachers` |
| 3 | 08 Scan to Join Class | QR Attendance | `#qr-attendance` |
| 4 | 09 Students Details | Students Details (Profile, Attendance, Result) | `#student-details` |
| 5 | 10 Attendance | Attendance Sheet | `#attendance` |
| 6 | 11 Class Performance | Class Performance | `#class-performance` |
| 7 | 12 Student Performance | Student Performance | `#student-performance` |
| 8 | (নতুন) Results | Mid Exam ও Final Result, GPA, Position | `#results` |
| 9 | 13 Attendance Dashboard | Dashboard | `#dashboard` |

## ৩. ধাপে ধাপে বানানোর প্রসেস (প্রেজেন্টেশনে বলার জন্য)

1. **Requirement Analysis:** কী কী ফিচার লাগবে তা ঠিক করা। যেমন অ্যাকাউন্ট, স্টুডেন্ট/টিচার যোগ করা, অ্যাটেনডেন্স দেওয়া, রেজাল্ট ও রিপোর্ট দেখা।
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
3. প্রথমবার **Create account** ট্যাবে নিজের নাম ও পাসওয়ার্ড দিয়ে অ্যাকাউন্ট খুলুন। পরের বার ওই নাম ও পাসওয়ার্ড দিয়েই Login করবেন।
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

এখনকার ভার্সন **ফ্রন্টএন্ড ডেমো**। ডাটা আর অ্যাকাউন্ট শুধু একটা ব্রাউজারেই থাকে, তাই আসল সিকিউর লগইন না। আসলভাবে কলেজে চালাতে হলে:

- **Backend:** PHP অথবা Python Flask
- **Database:** MySQL, এই টেবিলগুলো লাগবে:
  - `users` (id, name, password_hash, role)
  - `students` (id, roll, admission_no, first_name, last_name, dob, gender, contact, email, study_system, term_no, photo)
  - `guardians` (id, student_id, name, email, occupation, address, city, division, postal_code)
  - `teachers` (id, name, email, department, phone, qualification, designation, photo)
  - `attendance` (id, student_id, date, status [P/L/A/H], marked_by)
  - `qr_sessions` (id, code, class_name, room, study_system, term_no, start_time, duration, late_after)
  - `subjects` (id, study_system, term_no, name)
  - `results` (id, student_id, subject_id, mid_marks, class_test_marks, final_marks)
  - `assessments` (id, type, topic, test_no, total_marks, obtained, date)
- `app.js`-এর `data()`, `persist()`, `getUsers()`, `saveUsers()` ফাংশন বদলে `fetch('/api/...')` দিয়ে সার্ভার থেকে ডাটা আনতে হবে।
- এরপর QR স্ক্যান করে স্টুডেন্টরা নিজের ফোন থেকেই check-in করতে পারবে।

## ৭. Semester ও Trimester সিস্টেম

- **Semester:** পলিটেকনিক সিস্টেম, ৬ মাসের টার্ম, মোট ৮টা সেমিস্টার (প্রতিটায় ৯ জন নমুনা স্টুডেন্ট)।
- **Trimester:** ইউনিভার্সিটি সিস্টেম, ৪ মাসের টার্ম, মোট ১২টা ট্রাইমেস্টার (প্রতিটায় ৬ জন নমুনা স্টুডেন্ট)।
- Add Student, Students Details, Attendance, Student Performance, Results পেজে উপরে **Semester | Trimester** বাটন আর টার্ম বেছে নেওয়ার ঘর আছে। যে টার্ম বাছবেন, শুধু সেই টার্মের স্টুডেন্টরা দেখাবে।
- Add Student ফর্মে Study System ও টার্ম বেছে নিলে স্টুডেন্ট ওই ক্লাসে যোগ হয় আর Roll নিজে থেকে বসে।

## ৮. Results পেজ

- **Mid Exam** ট্যাব: প্রতি সাবজেক্টের মিড পরীক্ষার নম্বর (৩০-এর মধ্যে), মোট, শতাংশ ও Position।
- **Final Result** ট্যাব: প্রতি সাবজেক্টের মোট নম্বর (১০০) ও গ্রেড, GPA, Passed/Failed, Position।
- নম্বর ভাগ: Mid Exam ৩০ + Class Test ২০ + Final Exam ৫০ = ১০০। পাস নম্বর ৪০। গ্রেড: A+ (৮০+) = 4.00, A = 3.75, A- = 3.50, B+ = 3.25, B = 3.00, B- = 2.75, C+ = 2.50, C = 2.25, D = 2.00, F = 0।
- স্টুডেন্টের নামে ক্লিক করলে নিচে মার্কশিট আসে, সেখানে নম্বর বদলে **Save marks** দিলে GPA নিজে থেকে নতুন করে হিসাব হয়।
- নমুনা নম্বর ও সাবজেক্টের নাম শুধু ডেমোর জন্য। নিজের কলেজের সিলেবাস অনুযায়ী `js/app.js`-এর `SUBJECTS` তালিকা বদলে নিন।


## Department ও Book List (নতুন)

- `js/booklist.js` — BTEB regulation 2022 অনুযায়ী ৫টি Department (CST, EEE, CT, MT, Textile) এর ১ম–৭ম Semester এর সব বিষয় (code + নাম)। `app.js` এর আগে লোড হয়।
- **Add Student** ফর্মে এখন Department সিলেক্ট আছে; Department/Semester বদলালে নিচে সাথে সাথে ওই ক্লাসের Book List দেখায়।
- Students, Results, QR, Dashboard — সব জায়গায় Department অনুযায়ী ক্লাস বাছা যায় (Trimester এ শুধু CSE)।
- Results পেজে প্রতিটি বিষয়ের পাশে subject code দেখায়।
- নতুন পেজ **Book List** (ধাপ ৯): Department বেছে ৭টি Semester এর সব বই দেখা, সার্চ করা যায়। Dashboard এখন ধাপ ১০।
- Semester এখন ৭টি (BTEB diploma), Trimester ১২টি।
