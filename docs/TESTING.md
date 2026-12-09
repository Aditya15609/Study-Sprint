# TESTING.md

Documenting the testing process for StudySprint.

## Automated checks

- [x] Every ES module passes `node --check` (syntax).
- [x] Feature logic verified with a Node harness using a mocked `localStorage`:
      add/edit/delete, rolling 7-day totals, goal persistence, weakest-subject
      detection, and alert generation (including the alert disappearing after a
      fresh session). All assertions passed.

## Manual test results

### 1. Adding records
- [x] Valid record: Success.
- [x] Blank fields: Validation caught it.
- [x] Negative duration: Validation caught it.
- [x] Zero duration: Validation caught it.
- [x] Invalid confidence: Validation caught it.
- [x] Impossible date: Form handled.
- [x] Future date: Validation caught it.
- [x] Custom subject: Works and is saved.

### 2. Persistence
- [x] Add records: Saved to LocalStorage.
- [x] Refresh/Close/Reopen: Data preserved.

### 3. Editing and deleting
- [x] Edit button opens a modal prefilled with the selected session.
- [x] Saving an edit updates the table immediately (no page reload).
- [x] Deleting asks for confirmation and removes the row immediately.
- [x] Dashboard totals, chart, progress and alerts recalculate on next visit.
- [ ] Final re-test on a phone.

### 4. Search and filtering
- [x] Text search by subject.
- [x] Subject dropdown filter.
- [x] Date-range filter (from/to).
- [x] Clear resets all filters; "Showing X of Y sessions" updates live.
- [x] No-match state shows a helpful message.

### 5. Dashboard calculations
- [x] Rolling 7-day total: Works.
- [x] Subject-wise totals: Works.
- [x] Weakest-subject identification: Works.
- [x] Weekly goal progress + progress bar: Works.
- [x] Week-over-week trend: Calculated from real data (no hard-coded numbers).

### 6. Smart alerts
- [x] Inactive-subject alert (3+ days) appears and clears when a new session is added.
- [x] Goal alert shows remaining hours; success message when the goal is met.
- [x] At least two alerts are always shown.

### 7. Theme switching
- [x] Switching: Works.
- [x] Persistence: Works.
- [x] Toggle icon reflects the active theme on load.
- [x] Light / Dark / System modes selectable in Settings; the choice persists.
- [x] System mode follows the device's `prefers-color-scheme` and updates live when the OS appearance changes.
- [x] Both the sidebar and top-bar theme buttons stay in sync (icon + label).

### 8. Navigation
- [x] Every item works: Yes.
- [x] Refresh/Back/Forward: Works (Hash router).
- [x] Unknown hash: Redirects to the dashboard.
- [x] 404 recovery: Works.

### 9. Responsive testing
- [x] Below 700px the sidebar becomes a bottom navigation bar.
- [x] Dashboard grid, forms, charts and tables stack or scroll on small screens.
- [ ] Final pass on a real phone before submission.

### 10. Data integrity
- [x] Empty storage: Sample data seeded once, then persists.
- [x] Invalid weekly goal: Rejected with an inline message.
- [x] User-entered subject names are HTML-escaped before rendering.
- [x] Records saved by older builds with duplicate IDs are repaired on load.
- [x] Profile name saved in Settings appears in the top bar and dashboard greeting, and survives reload.
- [x] "Clear all data" asks for confirmation, removes sessions/goal/name/theme, and does not re-seed the demo sessions on reload.

### 11. Insights page
- [x] Four stat cards, three charts and the 28-day heatmap render from live data.
- [x] Donut chart segments and legend percentages match stored records (centre shows the total hours).
- [x] Study Insights sentences are generated from data (top-subject share, lowest confidence, week-over-week, goal progress).
- [x] Empty state is shown when there are no sessions; no `NaN` or `undefined` in the markup.
- [x] Heatmap cells are square, labelled with weekday headers, and streak statistics are correct.
- [x] No horizontal overflow on a 390px viewport.
