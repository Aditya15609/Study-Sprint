import { StudyEntries } from '../js/features/study-entries.js';
import { WeeklyGoals } from '../js/features/weekly-goals.js';
import { SubjectAnalytics } from '../js/features/subject-analytics.js';
import { SmartAlerts } from '../js/features/smart-alerts.js';
import { Preferences } from '../js/features/preferences.js';
import { DateUtils } from '../js/core/date-utils.js';
import { escapeHtml } from '../js/core/html.js';

export default function() {
  const app = document.getElementById('app');
  const entries = StudyEntries.getAll();
  const progress = WeeklyGoals.getWeeklyProgress();
  const weakestSubject = SubjectAnalytics.getWeakestSubject();
  const alerts = SmartAlerts.getAlerts();
  const subjectStats = SubjectAnalytics.getStats().sort((a, b) => b.totalHours - a.totalHours);

  // Week-over-week trend (rolling 7 days vs the 7 days before that)
  const todayStr = DateUtils.toISODate();
  const weekStartStr = DateUtils.toISODate(DateUtils.addDays(new Date(), -6));
  const prevStartStr = DateUtils.toISODate(DateUtils.addDays(new Date(), -13));
  const prevEndStr = DateUtils.toISODate(DateUtils.addDays(new Date(), -7));

  const sumHours = list => list.reduce((sum, entry) => sum + Number(entry.minutes || 0), 0) / 60;
  const currentHours = sumHours(entries.filter(e => e.date >= weekStartStr && e.date <= todayStr));
  const previousHours = sumHours(entries.filter(e => e.date >= prevStartStr && e.date <= prevEndStr));

  let trendMarkup;
  if (previousHours > 0) {
    const change = ((currentHours - previousHours) / previousHours) * 100;
    const direction = change >= 0 ? 'positive' : 'negative';
    const arrow = change >= 0 ? '↑' : '↓';
    trendMarkup = `<div class="stat-trend ${direction}">${arrow} ${Math.abs(change).toFixed(0)}% vs previous 7 days</div>`;
  } else if (currentHours > 0) {
    trendMarkup = '<div class="stat-trend positive">New activity this week</div>';
  } else {
    trendMarkup = '<div class="stat-trend">No sessions in the last 7 days</div>';
  }

  const avgConfidence = entries.length
    ? entries.reduce((sum, entry) => sum + Number(entry.confidence || 0), 0) / entries.length
    : 0;

  const maxHours = Math.max(...subjectStats.map(stat => stat.totalHours), 1);

  app.innerHTML = `
    <div class="dashboard">
      <div class="welcome-header">
        <h2>Welcome back, ${escapeHtml(Preferences.getName())}</h2>
        <p>Your last 7 days at a glance — totals, subject balance and smart reminders.</p>
      </div>

      <div class="stat-grid">
        <div class="stat-card">
          <div class="stat-card-header">
            <span class="stat-card-title">Total Study Time</span>
            <span class="stat-card-icon">🕒</span>
          </div>
          <div class="stat-card-value">
            ${progress.totalHours.toFixed(1)}<span class="stat-card-unit">hrs</span>
          </div>
          ${trendMarkup}
        </div>

        <div class="stat-card">
          <div class="stat-card-header">
            <span class="stat-card-title">Weekly Goal Progress</span>
            <span class="stat-card-icon">🎯</span>
          </div>
          <div class="stat-card-value">
            ${progress.percentage}<span class="stat-card-unit">%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${progress.percentage}%"></div>
          </div>
          <div class="stat-trend">${progress.totalHours.toFixed(1)} / ${progress.goal} hrs</div>
          <div class="stat-trend">${progress.remaining > 0 ? `${progress.remaining.toFixed(1)} hrs to go` : 'Goal reached 🎉'}</div>
        </div>

        <div class="stat-card">
          <div class="stat-card-header">
            <span class="stat-card-title">Weakest Subject</span>
            <span class="stat-card-icon">📉</span>
          </div>
          <div class="stat-card-value">
            ${weakestSubject ? escapeHtml(weakestSubject.subject) : 'N/A'}
          </div>
          <div class="stat-trend negative">${weakestSubject ? `Avg. Conf: ${weakestSubject.avgConfidence.toFixed(1)}` : 'No data'}</div>
        </div>

        <div class="stat-card">
          <div class="stat-card-header">
            <span class="stat-card-title">Average Confidence</span>
            <span class="stat-card-icon">⭐</span>
          </div>
          <div class="stat-card-value">
            ${avgConfidence.toFixed(1)}
          </div>
          <div class="stat-trend">${entries.length} session${entries.length === 1 ? '' : 's'} logged</div>
        </div>
      </div>

      <div class="dashboard-grid">
        <section class="card large">
          <h3>Subject Activity Analytics</h3>
          <div class="chart-container">
            ${subjectStats.length > 0 ? `
              <div class="visual-chart">
                ${subjectStats.map(stat => `
                  <div class="chart-bar-item">
                    <div class="bar-name">${escapeHtml(stat.subject)}</div>
                    <div class="bar-outer">
                      <div class="bar-inner" style="height: ${Math.max((stat.totalHours / maxHours) * 100, 4)}%">
                        <span class="tooltip">${stat.totalHours.toFixed(1)} hrs</span>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : '<div class="empty-msg">No study activity recorded yet.</div>'}
          </div>
        </section>

        <section class="card">
          <h3>Smart Alerts</h3>
          <div class="alerts-container">
            ${alerts.map(alert => `
              <div class="alert-pill ${alert.type}">
                <span class="pill-dot"></span>
                <span class="pill-msg">${escapeHtml(alert.message)}</span>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    </div>
  `;
}
