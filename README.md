<div align="center">

# 🎯 StudySprint

### Turn daily study logs into clear feedback.

**A browser-based study planner that shows where your hours actually go — no sign-up, no backend, no build step.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-study--sprint-2563EB?style=for-the-badge&logo=githubpages&logoColor=white)](https://aditya15609.github.io/Study-Sprint/)
[![Watch the video](https://img.shields.io/badge/%E2%96%B6%20Demo%20Video-2--3%20min-DC2626?style=for-the-badge&logo=youtube&logoColor=white)](#-demo-video)

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript%20ES6-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![No Backend](https://img.shields.io/badge/Backend-none-16A34A?style=flat-square)](#-how-the-data-works)
[![Responsive](https://img.shields.io/badge/Mobile-ready-7C3AED?style=flat-square)](#-design-accessibility--mobile)
[![Built for IAIB 2026](https://img.shields.io/badge/Built%20for-IAIB%202026-0EA5E9?style=flat-square)](#)

</div>

---

## 🎬 Demo video

<p align="center">
  <video src="assets/video/Intro.mp4" poster="assets/images/dashboard-dark.png" controls width="100%">
    Your browser does not support the video tag. <a href="assets/video/Intro.mp4">Download / watch the demo video</a>.
  </video>
</p>

> **▶ Watch the walkthrough:** [`assets/video/Intro.mp4`](assets/video/Intro.mp4)
>
> _If the player above does not appear (GitHub strips embedded video from rendered Markdown), use the direct link._

<sub>Prefer a one-screen version? Scroll to **[Explain it in 60 seconds](#-explain-it-in-60-seconds)**.</sub>

---

## 📸 Screenshots

<p align="center">
  <img src="assets/images/dashboard-dark.png" alt="StudySprint dashboard in dark theme: total study time, weekly goal progress, weakest subject, average confidence, subject chart and smart alerts" width="100%">
</p>

<p align="center">
  <img src="assets/images/dashboard-light.png" alt="Dashboard in light theme" width="49%">
  <img src="assets/images/log-session.png" alt="Log Study Session form with date, subject, minutes and 1–5 confidence selector" width="49%">
  <img src="assets/images/history.png" alt="Study History table with search, subject filter, date range and edit/delete actions" width="49%">
  <img src="assets/images/insights.png" alt="Insights page with stat cards, donut chart, weekly bar chart and confidence analysis" width="49%">
  <img src="assets/images/settings.png" alt="Settings page with profile name, weekly goal and theme options" width="49%">
  <img src="assets/images/settings-appearance.png" alt="Appearance and data storage settings" width="49%">
</p>

---

## 💡 The problem

Students sit down to study, but they rarely know **where the time went**, which subject is quietly slipping, or whether they are actually on pace for the week. Marks in that one neglected subject are usually the first sign — and by then it is late.

## ✅ The solution

StudySprint turns four tiny inputs — **date, subject, minutes, confidence** — into a dashboard that answers three questions instantly:

| Question | Answer on screen |
| --- | --- |
| How much did I study this week? | Rolling 7-day total + goal progress bar |
| What am I avoiding? | Weakest subject + "you haven't studied X for N days" alerts |
| Am I improving? | Confidence trends, consistency heatmap, week-over-week change |

Everything is computed from the user's own records, in the browser, in real time.

---

## ✨ Features

### The six mandatory features

| # | Feature | What StudySprint does |
| --- | --- | --- |
| **F1** | **Add an entry** | `pages/log-session.js` — a validated form for date, subject (preset or custom), minutes and confidence. Blocks blank fields, future/impossible dates, zero or negative minutes, durations over 1440 and confidence outside 1–5. |
| **F2** | **Saved history** | `pages/history.js` — every session is persisted to `localStorage` and listed newest first. Survives refresh, tab close and browser restart. |
| **F3** | **Edit & delete** | Pencil opens a prefilled modal, trash deletes after confirmation. The table, dashboard totals, charts, progress bar and alerts all recalculate without a reload. |
| **F4** | **Filter & search** | Live text search, subject dropdown, date-range (from/to) and a **Clear** button, with a "Showing X of Y sessions" counter and a friendly empty state. |
| **F5** | **Goal & dashboard** | Settings sets a weekly target (1–168 hours). Dashboard shows the 7-day total, goal percentage with a progress bar, weakest subject, average confidence and a per-subject bar chart. |
| **F6** | **Smart alerts** | Recalculated from live data: inactive-subject reminders after 3+ days, remaining hours for the week, and a success message when the goal is met. The inactivity alert **disappears as soon as a fresh session for that subject is logged**. |

### Insights page

A second, deeper read on the same data:

- **Four stat cards** — total study time, sessions logged, average confidence, active days in the last 28.
- **Subject distribution donut** with legend, hours and percentage share.
- **Weekly activity chart** — minutes studied per day over the last 7 days.
- **Confidence analysis** — average confidence per subject, weakest at the top.
- **28-day consistency heatmap** — one square per day, darker = more minutes, plus current and longest streak.
- **Generated "Study Insights"** — plain-English sentences (top subject share, lowest-confidence subject, this week vs last week, goal pace). Nothing is hardcoded.

### Also included

- 🌗 **Light / Dark / System themes** that persist and follow the OS live.
- 👤 **Profile name** shown in the top bar and dashboard greeting.
- 🔒 **Two-step "Clear all data"** — sessions, goal, name and theme, never re-seeded afterwards.
- 🧭 **Hash-based SPA router** with unknown-route recovery and a real `404.html`.
- ♿ **Keyboard-friendly, labelled controls** with visible focus states.
- 📱 **Mobile layout** — the sidebar becomes a bottom nav below 700px.

---

## 🧠 How the weekly math works

> **"This week" = the last 7 days, including today and the 6 days before it.**
> Not Monday-to-Sunday — a rolling window, so the dashboard is always current.

```
today ─────────────────────────────▶ today - 6d
  │  minutes from every session in this window
  ▼
totalHours ──► goal progress %  ──► "X hrs to go" alert
     │
     └──► average confidence per subject ──► weakest subject card
                              │
                              └──► days since last session ──► inactivity alerts
```

---

## 🚀 Run locally

ES modules require an HTTP server — opening `index.html` with `file://` will be blocked by CORS.

```bash
# clone
git clone https://github.com/Aditya15609/Study-Sprint.git
cd Study-Sprint

# serve (pick one)
python -m http.server 8000
npx serve .
```

Then open **http://localhost:8000** (or the port your server prints). VS Code's **Live Server** works too.

> Deployed with **GitHub Pages** from the repo root. Push to `main`, then check *Settings → Pages*.

---

## 🗂 Project structure

```text
Study Sprint/
├── index.html                    # SPA shell: sidebar, top bar, #app mount
├── 404.html                      # Static error page
├── css/
│   ├── variables.css             # Design tokens, light/dark palettes
│   ├── reset.css                 # Minimal reset
│   ├── layout.css                # Sidebar, top bar, page shell
│   ├── main.css                  # Glass cards, buttons, inputs, alerts
│   ├── dashboard.css             # Stat cards, progress, chart, alerts
│   ├── forms.css                 # Form rows, confidence selector, settings
│   ├── charts.css                # Donut, bars, heatmap
│   ├── history.css               # Table, filter toolbar, edit modal
│   ├── components.css            # Shared button
│   ├── themes.css                # Theme-specific overrides
│   └── responsive.css            # Tablet + phone layouts (bottom nav)
├── js/
│   ├── app.js                    # Bootstrap, one-time demo seed, routes
│   ├── core/
│   │   ├── storage.js            # localStorage wrapper
│   │   ├── router.js             # Hash router + unknown-route recovery
│   │   ├── date-utils.js         # Local ISO dates, 7-day helpers
│   │   ├── validation.js         # Reusable validators
│   │   ├── constants.js          # Storage keys, subjects, routes, theme
│   │   ├── state.js              # Tiny pub/sub store
│   │   └── html.js               # escapeHtml() for user text
│   ├── features/
│   │   ├── study-entries.js      # CRUD for study records
│   │   ├── subject-analytics.js  # Per-subject totals, weakest subject
│   │   ├── weekly-goals.js       # Goal + rolling 7-day progress
│   │   ├── preferences.js        # Name, theme modes, data clearing
│   │   └── smart-alerts.js       # Inactivity + goal alerts
│   └── components/stat-cards.js  # StatCard() template helper
├── pages/
│   ├── dashboard.js
│   ├── log-session.js
│   ├── history.js
│   ├── insights.js
│   └── settings.js
├── assets/
│   ├── images/                   # Screenshots used in this README
│   └── video/                    # Intro.mp4 — demo video embedded above
└── docs/TESTING.md               # Automated + manual test log
```

---

## 🏗 Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| UI | **HTML5 + CSS3** (custom properties, glassmorphism) | Zero build step, instant load, full design control |
| Logic | **Vanilla JavaScript (ES6 modules)** | No framework overhead; easy for judges to read |
| Persistence | **`localStorage`** | Works offline-ish, no account, no server, no secrets |
| Routing | **Custom hash router** | Deep-linkable SPA views on static hosting |
| Charts | **Hand-built SVG + CSS** | No chart library, no bundle |
| Hosting | **GitHub Pages** | Free, public, no login |

---

## 🔐 How the data works

| Key | Stores |
| --- | --- |
| `studysprint_entries` | All study sessions (`{ id, date, subject, minutes, confidence }`) |
| `studysprint_weekly_goals` | Weekly target in hours |
| `studysprint_theme` | `light` \| `dark` \| `system` |
| `studysprint_student_name` | Display name |
| `studysprint_seeded` | One-time demo-data flag |

- On first run, **five fictional sessions** are seeded so the dashboard is never empty. Clearing your data will **not** bring them back.
- All data is fictional and stays in **your browser** — nothing is uploaded, and the repo contains no keys, tokens or passwords.
- Reset anytime: **Settings → Data & storage → Clear all data**, or DevTools → Application → Local Storage.

---

## ♿ Design, accessibility & mobile

- Semantic labels on every control; `aria-label`s on icon-only buttons; `role="dialog"` + focus handling on the edit modal.
- Visible focus rings, keyboard-reachable navigation, and readable contrast in both themes.
- Below **700px**: sidebar → bottom navigation, cards stack, charts scroll, tables scroll, forms go single-column.
- Native date inputs follow the active theme via `color-scheme`.
- Verified with no horizontal overflow at a **390px** viewport.

---

## 🧪 Testing

Logic is checked with a Node harness using a mocked `localStorage`; every ES module passes `node --check`. Manual passes cover validation, persistence, edit/delete, filtering, dashboard math, alerts and responsive layout.

Full checklist → **[`docs/TESTING.md`](docs/TESTING.md)**

### Judge checklist (2 minutes)

| Try this | Expected result |
| --- | --- |
| Press **Save** with empty fields / `-5` minutes / tomorrow's date | Inline validation, nothing saved |
| Log **Science, 45 min, confidence 3** today | The "haven't studied Science for 3 days" alert disappears |
| Edit a session's minutes in **History** | Dashboard total, chart and progress bar change |
| Delete a session | List updates instantly after confirmation |
| Search `Math` + set a date range, then **Clear** | Counter and rows track every change |
| Set goal to **10 hours** in Settings | Progress bar and "X hrs to go" alert recalculate |
| Resize to a phone width | Bottom navigation, stacked cards, scrollable tables |
| Toggle theme from the sidebar or top bar | Light/dark switches and persists; System follows the OS |

---

## 🎥 Explain it in 60 seconds

> "Most students track study time in their heads — or not at all. So they overestimate the subjects they like and forget the ones they avoid. **StudySprint** makes that visible. You log four things: date, subject, minutes, confidence. The dashboard turns them into a rolling 7-day total, a goal progress bar, your weakest subject and a subject chart. Then it talks back: *'You haven't studied Science for 3 days'* or *'You're 4.3 hours short of this week's target'* — and those alerts update the moment you add, edit or delete a session. It's plain HTML, CSS and JavaScript, stores everything in your browser, needs no account, and works on a phone."

### Video walkthrough plan (2–3 min)

| Time | Show | Say |
| --- | --- | --- |
| 0:00 | Title, then the dashboard | Who you are, the problem: students don't know where their study time goes |
| 0:20 | A quick persona: "Riya, 10-hour weekly goal" | Who it helps: students juggling 4–6 subjects |
| 0:50 | **F1** add a session → **F2** it appears in history | Log it in seconds; it survives refresh |
| 1:10 | **F3** edit + delete, totals change live | Corrections are instant, no reload |
| 1:30 | **F4** search + subject + date filter | Find any session fast |
| 1:45 | **F5** dashboard + goal progress, **F6** alerts | Point out the Science alert clearing after logging Science |
| 2:00 | Insights page, then code/architecture | How you built it: vanilla JS modules, localStorage, no backend |
| 2:20 | One problem you solved | e.g. keeping "this week" as a true rolling 7 days, or handling an invalid/reset localStorage state |
| 2:40 | What's next | Focus timer, exam countdown, AI coach on the user's own data |

<details>
<summary><strong>Full narration script (optional, read-aloud)</strong></summary>

> **0:00 — Problem.** "Hi, I'm [name], and I built StudySprint. Students study hard but have no idea where the time went — so the subject they avoid is the one that surprises them on exam day."
>
> **0:20 — Who it helps.** "It's for any student balancing several subjects, like Riya, who wants ten hours a week and keeps losing track of Science."
>
> **0:50 — Demo.** "Logging is four fields: date, subject, minutes, confidence. Save. It's in the history, newest first, and still there after a refresh. If I made a mistake, I edit it here — the dashboard totals, chart, progress bar and alerts all update immediately."
>
> **1:10 — Filters and goal.** "I can search by subject, filter by subject and a date range, and clear it all at once. Here's the weekly goal: 10 hours. The bar shows how far I am, and the alert tells me exactly what's left."
>
> **1:30 — Smart alerts.** "The app notices when a subject goes quiet. It said I hadn't studied Science for three days. I log a Science session — and the alert updates straight away."
>
> **1:50 — Insights.** "A second page goes deeper: distribution, daily activity, confidence per subject, and a 28-day consistency heatmap with streaks."
>
> **2:00 — How it was built.** "No frameworks and no backend. HTML, CSS and vanilla JavaScript modules, with all data in localStorage. That kept it fast, free to host on GitHub Pages, and easy to read. The hardest part was making 'this week' a rolling seven-day window everywhere — totals, alerts and charts — so every number agrees no matter when you open the app."
>
> **2:40 — What's next.** "Next I'd add a focus timer that logs sessions automatically, an exam countdown, and a coach that turns this data into a weekly plan."
>
> **2:50 — Close.** "StudySprint: log it, see it, fix it. Thanks for watching."

</details>

---

## 🛠 Tools, libraries & credits

| Tool / library | Used for |
| --- | --- |
| **HTML5 / CSS3 / JavaScript (ES6)** | The entire app — no runtime dependencies |
| **`localStorage`** | Client-side persistence |
| **[Google Fonts — Inter](https://fonts.google.com/specimen/Inter)** | Typography |
| **[OpenCode](https://opencode.ai)** | AI coding agent — code review, bug fixes, refactoring |
| **[Remotion](https://www.remotion.dev/)** + **React/TypeScript** | Programmatic project used to produce the explainer video (`assets/video/`) |
| **Node.js / npm** | Local syntax checks, logic test harness, Remotion rendering (not shipped to users) |
| **GitHub Pages** | Hosting |

> The submission rules require listing **every** AI tool, app builder and library used. Add any others you used (e.g. an image generator or a design tool) to this table before submitting.

---

## 🗺 Roadmap

- [ ] Focus timer that logs a session when it ends
- [ ] Exam countdown with a required daily study rate
- [ ] AI study coach grounded in the user's own dashboard data
- [ ] CSV import / export
- [ ] Installable PWA with offline cache
- [ ] Per-subject weekly targets

---

<div align="center">

**Built for the IAIB 2026 hackathon** · Fictional data only · No accounts, no tracking

[🚀 Open the live app](https://aditya15609.github.io/Study-Sprint/) · [📄 Test log](docs/TESTING.md) · [🐛 Report an issue](https://github.com/Aditya15609/Study-Sprint/issues)

</div>
