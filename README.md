# StudySprint — Smart Study Planner

A browser-based personal study planner built for the **IAIB 2026** hackathon. Log study sessions, see where your time goes, spot weak or neglected subjects, and stay on track with a weekly study-hours goal — no account, no backend, no build step.

## Features (all six mandatory features)

| # | Feature | Where it lives |
|---|---------|----------------|
| F1 | **Add an entry** | `pages/log-session.js` — date, subject (or custom), minutes and confidence. Blocks blank fields, future/impossible dates, zero/negative minutes, durations over 1440 and out-of-range confidence. |
| F2 | **Saved history** | `pages/history.js` — every record is stored in `localStorage` and listed newest first; survives refresh and reopening. |
| F3 | **Edit and delete** | History table: pencil opens a prefilled edit modal, trash deletes after confirmation. Both update the list immediately, with no page reload. |
| F4 | **Filter or search** | History toolbar: text search by subject, subject dropdown, date-range (from/to) and a Clear button, plus a live "Showing X of Y sessions" count. |
| F5 | **Goal and dashboard** | Settings sets the weekly goal (hours). Dashboard shows last-7-day total, goal progress bar, average confidence, weakest subject and a per-subject bar chart. |
| F6 | **Smart alerts** | Dashboard alerts recalculate from live data: inactive-subject reminders (3+ days without study), weekly goal remaining, and a success message when the goal is met. |

## Analytics (Insights page)

`pages/insights.js` is deliberately kept to one screen of signal:

- **Four stat cards** — total study time, sessions logged, average confidence, active days in the last 28.
- **Three charts** — a subject-distribution donut (with legend percentages), weekly activity (last 7 days) and confidence analysis (average confidence per subject).
- **A 28-day consistency heatmap** — one square per day, darker blue for more minutes; future days are hidden.
- **Study Insights** — short generated sentences (top subject share, lowest-confidence subject, this week vs last week, goal progress). Every line is computed from stored records; nothing is hardcoded.

## Settings

- **Profile** — a display name used in the top bar, avatar initial and dashboard greeting (stored in `localStorage`).
- **Appearance** — Light, Dark or System. System follows the device's `prefers-color-scheme` and updates live when the OS switches; both theme buttons toggle between light and dark.
- **Weekly goal** — 1–168 hours, driving the dashboard progress bar and goal alerts.
- **Data & storage** — a two-step "Clear all data" button removes sessions, goal, name and theme choice, and the demo sessions are not re-seeded afterwards.

## Tech stack

- **HTML5, CSS3, vanilla JavaScript (ES6 modules)** — no frameworks, no build tools.
- **`localStorage`** for persistence (no server, no login).
- **Custom hash router** (`js/core/router.js`) for the SPA views.
- **BluePulse palette + glassmorphism** with dark/light themes (`css/variables.css`).

## Project structure

```
StudySprint/
├── index.html                  # SPA shell: sidebar, top bar, #app mount
├── 404.html                    # Static error page
├── README.md
├── AGENTS.md
├── css/
│   ├── variables.css           # Design tokens + dark/light palettes
│   ├── reset.css
│   ├── main.css                # Glass cards, buttons, inputs, alerts
│   ├── layout.css              # Sidebar, top bar, page shell
│   ├── components.css          # Shared `.button`
│   ├── dashboard.css           # Stat cards, chart, alerts, insights, progress
│   ├── forms.css               # Form rows, confidence selector, settings controls
│   ├── charts.css
│   ├── history.css             # Table, search/filter toolbar, edit modal
│   ├── responsive.css          # Tablet + phone layouts (bottom nav)
│   └── themes.css
├── js/
│   ├── app.js                  # Bootstrap, sample data, theme, routes
│   ├── core/
│   │   ├── storage.js          # localStorage wrapper
│   │   ├── state.js            # Pub/sub state (available for extensions)
│   │   ├── router.js           # Hash router + unknown-route recovery
│   │   ├── date-utils.js       # Local ISO dates, week helpers
│   │   ├── validation.js       # Reusable validators
│   │   ├── constants.js        # Storage keys, subjects, routes, theme
│   │   └── html.js             # escapeHtml() for user text
│   ├── features/
│   │   ├── study-entries.js    # CRUD for study records
│   │   ├── subject-analytics.js# Per-subject totals, weakest subject
│   │   ├── weekly-goals.js     # Goal + rolling 7-day progress
│   │   ├── preferences.js      # Name, theme modes, data clearing
│   │   └── smart-alerts.js     # Inactivity + goal alerts
│   └── components/
│       └── stat-cards.js       # StatCard() template helper
├── pages/
│   ├── dashboard.js
│   ├── log-session.js
│   ├── history.js
│   ├── insights.js
│   └── settings.js
└── docs/
    └── TESTING.md
```

## Running locally

ES modules require an HTTP server (opening `index.html` via `file://` will be blocked by CORS).

```bash
# from the project folder
python -m http.server 8000
# then open http://localhost:8000
```

Or use the VS Code **Live Server** extension.

## How the data works

- "This week" means the **last 7 days, including today and the 6 days before it**.
- On first run, five fictional sample sessions are seeded so the dashboard is not empty. A `studysprint_seeded` flag ensures they are never re-added after you clear your data.
- Storage keys: `studysprint_entries`, `studysprint_weekly_goals`, `studysprint_theme`, `studysprint_student_name`, `studysprint_seeded`.
- To start from scratch, clear the site's `localStorage` (DevTools → Application → Local Storage).
- All data is fictional and stays in your browser — nothing is uploaded.

## Tools and libraries used

- Vanilla HTML/CSS/JavaScript (no runtime libraries).
- [Google Fonts — Inter](https://fonts.google.com/specimen/Inter).
- [OpenCode](https://opencode.ai) AI coding agent — used to review the codebase and fix bugs/refactor.
- Node.js — used only for local syntax checks and a logic test harness (not shipped).

## Accessibility and mobile

- Semantic labels on every form control and `aria-label`s on icon-only buttons.
- Visible focus states on inputs.
- Below 700px the sidebar becomes a bottom navigation bar; charts scroll horizontally, tables scroll and forms stack in one column.
- Native date pickers follow the active theme via `color-scheme`.
"# Study-Sprint" 
