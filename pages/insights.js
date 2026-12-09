import { StudyEntries } from '../js/features/study-entries.js';
import { SubjectAnalytics } from '../js/features/subject-analytics.js';
import { WeeklyGoals } from '../js/features/weekly-goals.js';
import { DateUtils } from '../js/core/date-utils.js';
import { escapeHtml } from '../js/core/html.js';

export default function() {
  const app = document.getElementById('app');
  const entries = StudyEntries.getAll();

  if (entries.length === 0) {
    app.innerHTML = `
      <div class="card empty-insights">
        <div class="empty-state">
          <div class="empty-icon">📊</div>
          <p>No study data available for insights yet.</p>
          <br>
          <a href="#/log" class="btn-glow">Log your first session</a>
        </div>
      </div>`;
    return;
  }

  const today = new Date();
  const todayStr = DateUtils.toISODate(today);

  // Minutes studied per calendar day
  const minutesByDate = new Map();
  entries.forEach(entry => {
    const minutes = Number(entry.minutes || 0);
    minutesByDate.set(entry.date, (minutesByDate.get(entry.date) || 0) + minutes);
  });

  // ---------- Headline statistics ----------
  const totalMinutes = entries.reduce((sum, entry) => sum + Number(entry.minutes || 0), 0);
  const totalHours = totalMinutes / 60;
  const avgConfidence = entries.reduce((sum, entry) => sum + Number(entry.confidence || 0), 0) / entries.length;

  const last28Start = DateUtils.toISODate(DateUtils.addDays(today, -27));
  const activeDays28 = Array.from(minutesByDate.entries())
    .filter(([date, minutes]) => date >= last28Start && date <= todayStr && minutes > 0)
    .length;

  const subjectStats = SubjectAnalytics.getStats();
  const byStudyTime = [...subjectStats].sort((a, b) => b.totalHours - a.totalHours);
  const byConfidence = [...subjectStats].sort((a, b) => a.avgConfidence - b.avgConfidence);

  // ---------- Graph 1 data: weekly activity (last 7 days) ----------
  const weekly = [];
  for (let offset = 6; offset >= 0; offset--) {
    const date = DateUtils.addDays(today, -offset);
    const key = DateUtils.toISODate(date);
    const minutes = minutesByDate.get(key) || 0;
    weekly.push({
      key,
      label: date.toLocaleDateString(undefined, { weekday: 'short' }),
      minutes
    });
  }
  const maxWeeklyMinutes = Math.max(...weekly.map(day => day.minutes), 1);

  // ---------- Graph 2 data: 28-day consistency heatmap ----------
  const weekStart = DateUtils.getWeekStart(today);
  const heatStart = DateUtils.addDays(weekStart, -21);
  const heatmap = [];
  for (let offset = 0; offset < 28; offset++) {
    const date = DateUtils.addDays(heatStart, offset);
    const key = DateUtils.toISODate(date);
    const minutes = minutesByDate.get(key) || 0;
    const isFuture = key > todayStr;
    const level = isFuture ? 0
      : minutes <= 0 ? 0
      : minutes < 30 ? 1
      : minutes < 60 ? 2
      : minutes < 120 ? 3
      : 4;

    heatmap.push({
      key,
      minutes,
      isFuture,
      level,
      label: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    });
  }

  // ---------- Generated study insights ----------
  const insights = [];

  const last30Start = DateUtils.toISODate(DateUtils.addDays(today, -29));
  const recent = entries.filter(entry => entry.date >= last30Start && entry.date <= todayStr);
  const recentMinutes = recent.reduce((sum, entry) => sum + Number(entry.minutes || 0), 0);

  if (recentMinutes > 0) {
    const totals = new Map();
    recent.forEach(entry => {
      totals.set(entry.subject, (totals.get(entry.subject) || 0) + Number(entry.minutes || 0));
    });
    const [topSubject, topMinutes] = [...totals.entries()].sort((a, b) => b[1] - a[1])[0];
    const share = Math.round((topMinutes / recentMinutes) * 100);
    insights.push({
      icon: '📊',
      text: `${topSubject} received ${share}% of your study time in the last 30 days.`
    });
  }

  const weakest = SubjectAnalytics.getWeakestSubject();
  if (weakest) {
    insights.push({
      icon: '⭐',
      text: `${weakest.subject} has your lowest average confidence (${weakest.avgConfidence.toFixed(1)}/5).`
    });
  }

  const countActiveDays = (from, to) => Array.from(minutesByDate.entries())
    .filter(([date, minutes]) => date >= from && date <= to && minutes > 0)
    .length;

  const thisWeekStart = DateUtils.toISODate(DateUtils.addDays(today, -6));
  const lastWeekStart = DateUtils.toISODate(DateUtils.addDays(today, -13));
  const lastWeekEnd = DateUtils.toISODate(DateUtils.addDays(today, -7));
  const thisWeekActive = countActiveDays(thisWeekStart, todayStr);
  const lastWeekActive = countActiveDays(lastWeekStart, lastWeekEnd);

  if (thisWeekActive === 0) {
    insights.push({
      icon: '⏳',
      text: 'No sessions logged in the last 7 days. A short session today would restart your streak.'
    });
  } else if (thisWeekActive > lastWeekActive) {
    insights.push({
      icon: '📈',
      text: `You studied on ${thisWeekActive} day${thisWeekActive === 1 ? '' : 's'} this week, up from ${lastWeekActive} last week. Nice momentum!`
    });
  } else if (thisWeekActive < lastWeekActive) {
    insights.push({
      icon: '📉',
      text: `You studied on ${thisWeekActive} day${thisWeekActive === 1 ? '' : 's'} this week, down from ${lastWeekActive} last week. One extra session would close the gap.`
    });
  } else {
    insights.push({
      icon: '📈',
      text: `You studied on ${thisWeekActive} day${thisWeekActive === 1 ? '' : 's'} this week — the same as last week. Steady pace.`
    });
  }

  const progress = WeeklyGoals.getWeeklyProgress();
  if (progress.remaining > 0) {
    insights.push({
      icon: '🎯',
      text: `You're ${progress.remaining.toFixed(1)} hours short of your ${progress.goal}-hour weekly goal.`
    });
  } else {
    insights.push({
      icon: '🎉',
      text: `Weekly goal reached — ${progress.totalHours.toFixed(1)} of ${progress.goal} hours logged.`
    });
  }

  // ---------- Heatmap extras: streaks and best day ----------
  const studiedCells = heatmap.filter(cell => !cell.isFuture);
  let longestStreak = 0;
  let run = 0;
  studiedCells.forEach(cell => {
    if (cell.minutes > 0) {
      run++;
      longestStreak = Math.max(longestStreak, run);
    } else {
      run = 0;
    }
  });

  let currentStreak = 0;
  let cursor = new Date(today);
  if ((minutesByDate.get(todayStr) || 0) === 0) {
    cursor = DateUtils.addDays(today, -1);
  }
  while ((minutesByDate.get(DateUtils.toISODate(cursor)) || 0) > 0) {
    currentStreak++;
    cursor = DateUtils.addDays(cursor, -1);
  }

  const bestDay = studiedCells.reduce(
    (best, cell) => (cell.minutes > best.minutes ? cell : best),
    { minutes: 0, label: '—' }
  );

  // ---------- Donut data: subject distribution ----------
  const DONUT_COLORS = ['#93C5FD', '#60A5FA', '#3B82F6', '#2563EB', '#1D4ED8', '#1E40AF'];
  const donutRadius = 70;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutGap = byStudyTime.length > 1 ? 2 : 0;
  let donutCursor = 0;

  const donutSlices = byStudyTime.map((stat, index) => {
    const minutes = Math.round(Number(stat.totalHours) * 60);
    const fraction = totalMinutes > 0 ? minutes / totalMinutes : 0;
    const percent = fraction * 100;
    const percentLabel = percent > 0 && percent < 1 ? '<1' : String(Math.round(percent));
    const arc = Math.max(fraction * donutCircumference - donutGap, 0);
    const slice = {
      subject: stat.subject,
      hours: Number(stat.totalHours),
      minutes,
      percentLabel,
      color: DONUT_COLORS[index % DONUT_COLORS.length],
      dashArray: `${arc.toFixed(2)} ${(donutCircumference - arc).toFixed(2)}`,
      dashOffset: (-donutCursor).toFixed(2)
    };
    donutCursor += fraction * donutCircumference;
    return slice;
  });

  const donutAria = donutSlices
    .map(slice => `${slice.subject} ${slice.percentLabel}%`)
    .join(', ');

  app.innerHTML = `
    <div class="insights-page">
      <div class="dashboard-header-stats">
        <div class="card stat-mini">
          <span class="label">Total Study Time</span>
          <span class="value">${totalHours.toFixed(1)} <small>hrs</small></span>
        </div>
        <div class="card stat-mini">
          <span class="label">Sessions Logged</span>
          <span class="value">${entries.length}</span>
        </div>
        <div class="card stat-mini">
          <span class="label">Average Confidence</span>
          <span class="value">${avgConfidence.toFixed(1)} <small>/ 5</small></span>
        </div>
        <div class="card stat-mini">
          <span class="label">Active Days (28)</span>
          <span class="value">${activeDays28} <small>/ 28</small></span>
        </div>
      </div>

      <div class="insights-charts">
        <section class="card insight-card">
          <h3>Subject Distribution</h3>
          <p class="section-subtitle">Share of all recorded study time.</p>
          <div class="donut-body">
            <div class="donut-chart">
              <svg viewBox="0 0 180 180" role="img" aria-label="Study time by subject: ${escapeHtml(donutAria)}">
                <circle class="donut-track" cx="90" cy="90" r="${donutRadius}" fill="none" stroke-width="26"></circle>
                ${donutSlices.map(slice => `
                  <circle class="donut-segment"
                          cx="90" cy="90" r="${donutRadius}" fill="none"
                          stroke="${slice.color}" stroke-width="26"
                          stroke-dasharray="${slice.dashArray}"
                          stroke-dashoffset="${slice.dashOffset}"
                          transform="rotate(-90 90 90)">
                    <title>${escapeHtml(slice.subject)}: ${slice.hours.toFixed(1)} hrs (${slice.percentLabel}%)</title>
                  </circle>
                `).join('')}
              </svg>
              <div class="donut-center">
                <span class="donut-total">${totalHours.toFixed(1)}</span>
                <span class="donut-caption">hrs total</span>
              </div>
            </div>

            <ul class="donut-legend">
              ${donutSlices.map(slice => `
                <li>
                  <span class="donut-dot" style="background: ${slice.color}"></span>
                  <span class="donut-name">${escapeHtml(slice.subject)}</span>
                  <span class="donut-value">${slice.hours.toFixed(1)} hrs · ${slice.percentLabel}%</span>
                </li>
              `).join('')}
            </ul>
          </div>
        </section>

        <section class="card insight-card">
          <h3>Weekly Activity</h3>
          <p class="section-subtitle">Minutes studied per day, last 7 days.</p>
          <div class="weekly-chart">
            ${weekly.map(day => `
              <div class="weekly-col" title="${day.label} ${escapeHtml(day.key)}: ${day.minutes} min">
                <div class="weekly-bar-track">
                  <div class="weekly-bar-fill ${day.minutes === 0 ? 'is-empty' : ''}" style="height: ${day.minutes === 0 ? 2 : Math.max(4, (day.minutes / maxWeeklyMinutes) * 100)}%"></div>
                </div>
                <span class="weekly-label">${day.label}</span>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="card insight-card">
          <h3>Confidence Analysis</h3>
          <p class="section-subtitle">Average confidence per subject.</p>
          <div class="confidence-bars">
            ${byConfidence.map(stat => {
              const width = Math.min((stat.avgConfidence / 5) * 100, 100);
              const tone = stat.avgConfidence < 2.5 ? 'low' : stat.avgConfidence < 3.5 ? 'mid' : 'high';
              return `
                <div class="confidence-row">
                  <div class="confidence-head">
                    <span class="subject-name">${escapeHtml(stat.subject)}</span>
                    <span class="confidence-value">${stat.avgConfidence.toFixed(1)}/5</span>
                  </div>
                  <div class="confidence-track">
                    <div class="confidence-fill ${tone}" style="width: ${width}%"></div>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </section>
      </div>

      <section class="card heatmap-card">
        <h3>28-Day Consistency</h3>
        <p class="section-subtitle">Each square is a day; darker blue means more study time.</p>
        <div class="heatmap-layout">
          <div class="heatmap-shell">
            <div class="heatmap-weekdays" aria-hidden="true">
              ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => `<span>${day}</span>`).join('')}
            </div>
            <div class="heatmap" role="img" aria-label="Study consistency over the last 28 days">
              ${heatmap.map(cell => `
                <span class="heatmap-cell heat-${cell.level} ${cell.isFuture ? 'is-future' : ''}"
                      title="${cell.isFuture ? '' : `${cell.label}: ${cell.minutes} min`}"></span>
              `).join('')}
            </div>
            <div class="heatmap-legend">
              <span>Less</span>
              <span class="swatch heat-0"></span>
              <span class="swatch heat-1"></span>
              <span class="swatch heat-2"></span>
              <span class="swatch heat-3"></span>
              <span class="swatch heat-4"></span>
              <span>More</span>
            </div>
          </div>

          <dl class="consistency-stats">
            <div>
              <dt>Current streak</dt>
              <dd>${currentStreak} <small>day${currentStreak === 1 ? '' : 's'}</small></dd>
            </div>
            <div>
              <dt>Longest streak (28d)</dt>
              <dd>${longestStreak} <small>day${longestStreak === 1 ? '' : 's'}</small></dd>
            </div>
            <div>
              <dt>Best day (28d)</dt>
              <dd>${bestDay.minutes} <small>min · ${escapeHtml(bestDay.label)}</small></dd>
            </div>
          </dl>
        </div>
      </section>

      <section class="card study-insights-card">
        <h3>Study Insights</h3>
        <p class="section-subtitle">Generated from your actual records — never hardcoded.</p>
        <ul class="insight-messages">
          ${insights.map(item => `
            <li class="insight-message">
              <span class="insight-emoji">${item.icon}</span>
              <span>${escapeHtml(item.text)}</span>
            </li>
          `).join('')}
        </ul>
      </section>
    </div>
  `;
}
