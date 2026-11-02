# Vidyalaya Desk — Coaching Portal

A React + Vite app for a coaching/tuition centre: a public marketing home
page, plus three role-based logins (Student, Teacher, Admin). Plain CSS
only, no UI framework — flat panels, hairline borders, IBM Plex Mono for
headings/labels and IBM Plex Sans for body text, no drop shadows or rounded
cards.

## Run it

```bash
npm install
npm run dev
```

Then open the printed local URL (usually http://localhost:5173).

To build for production:

```bash
npm run build
npm run preview
```

## Pages

**Home** (`/` on load) — the public website: hero section, About, current
Programs/batches (pulled live from the same data the admin manages),
Faculty, a Gallery preview, a **YouTube channel** section (channel info,
subscribe link, and a grid of sample videos — edit `youtubeChannel` and
`youtubeVideos` in `src/data/seedData.js` to point at your real channel and
videos), published Policies, testimonials, and a Contact form. The Contact
form actually saves each message — it lands in the admin's new
**Enquiries** tab, so it's not just decorative. "Portal login" in the nav
and footer takes you to the login screen; "← Back to website" on the login
screen returns to Home.

**Portal** — the three role-based dashboards described below.

## How data works

There's no real backend. All data (students, teachers, admin, batches, fees,
salary, notes, policies) is seeded from `src/data/seedData.js` into the
browser's `localStorage` the first time the app loads. Every action in the
app — adding a student, marking a fee paid, uploading notes — writes straight
back to `localStorage`, so your changes persist across refreshes on the same
browser. Login sessions are kept in `sessionStorage`, so signing out or
closing the tab clears who's logged in but keeps the data.

To wipe everything back to the seed data, clear your browser's site data for
this app, or run this in the browser console:

```js
localStorage.removeItem('coaching_portal_db_v1')
```

## Demo logins

Click "Portal login" from the home page nav or footer to reach the sign-in
screen, then use:

| Role    | Username   | Password  |
|---------|------------|-----------|
| Student | student1   | stu123    |
| Student | student2   | stu123    |
| Student | student3   | stu123    |
| Student | student4   | stu123    |
| Student | student5   | stu123    |
| Teacher | teacher1   | teach123  |
| Teacher | teacher2   | teach123  |
| Admin   | admin      | admin123  |

## What each role can do

**Student** — view fee history (read-only — status is set by admin, not
self-reported), see upcoming tests and past scores, check upcoming tuition
timing, see their own **attendance record** (read-only — marked by their
teacher), read notes and download files uploaded by their teacher, and see
**Notices & events** posted by admin (centre-wide) or their teacher
(batch-specific), including any attached PDF or document.

**Teacher** — mark **attendance** for themselves and every student in their
batch on a given date (editable — reopening a past date preloads what was
already marked), upload notes for their batch, either as a written
description, an attached file (PDF, Word, PowerPoint, Excel, or any
document — up to 4MB), or both; post **notices or upcoming events** to
their own batch (text and/or a PDF/document attachment, deletable by the
teacher or admin); publish test results for individual students; update
their batch's tuition timing; see the full student roster for their batch;
and check their own salary payment history.

**Admin** — add or remove teachers and students (setting each teacher's
monthly pay and each student's monthly fee right at the time they're
added), create or delete batches (deleting a batch unassigns any
teacher/students on it rather than deleting their records), adjust a
teacher's pay for a given month and mark salary as paid, mark a student's
due fees as paid (fee status is admin-only — students can no longer mark
their own fees paid), see a read-only **attendance** overview per batch
(marking attendance is teacher-only), post **notices or upcoming events**
centre-wide or to a specific batch (with an optional PDF/document
attachment) and delete any notice, manage a photo gallery split into
**student photos** and **event photos**, review **enquiries** submitted
through the home page's contact form, and maintain the centre's policies
(also shown publicly on the home page).

Students and teachers get a read-only **Gallery** tab with the same
slideshow, filterable by All / Student / Event. Uploaded photos are
automatically resized and compressed in the browser before being stored, to
keep `localStorage` usage reasonable.


### Result analysis and charts

Teacher (own batch) and admin (any batch, plus a batch-average comparison
chart) both get a **Result analysis** tab: batch average, highest and
lowest average, test-wise average / highest / lowest, a ranked student table,
a "who got less" list (students averaging under 60%), and bar charts drawn
with plain CSS (no chart library).

### Notices are PDF-only

Admin and teachers post notices and events by uploading a **PDF** (a short
text line above it is optional). Students and teachers can open or download
the PDF from the Notices & events tab. Study notes uploaded by teachers
still accept any document format.

### Upcoming event photos

Admin's Gallery has a third category, **Upcoming event photo**, with an event
date, shown in its own section alongside student photos and event photos.

## Project structure

```
src/
  data/seedData.js        seed data for the mock database
  utils/storage.js        localStorage read/write helpers
  utils/image.js           in-browser image resize/compress for uploads
  utils/file.js            reads PDF/Word/PPT/etc. uploads as downloadable data URLs
  context/AuthContext.jsx login state + shared DB mutation logic
  components/
    Home.jsx                public home page (about, programs, faculty,
                             gallery, policies, testimonials, contact)
    Landing.jsx              role switch + login form
    Sidebar.jsx              shared dashboard sidebar
    GallerySlider.jsx        reusable photo slideshow
    NoticeCard.jsx            reusable notice/event card with optional file attachment
    student/StudentDashboard.jsx
    teacher/TeacherDashboard.jsx
    admin/AdminDashboard.jsx
  App.jsx                  switches between Home, Login, and the dashboards
  index.css                design tokens + reset
  App.css                  layout, cards, tables, forms, home page sections
```

## Note on security

Logins here are for demoing the three-panel structure only — passwords are
stored in plain text in `localStorage` on the client, which is fine for a
prototype but is **not** safe for a real deployment. A production version
needs a real backend with hashed passwords, server-side auth, and access
control, rather than anything stored client-side.


