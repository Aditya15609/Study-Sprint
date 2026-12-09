import { StudyEntries } from './study-entries.js';
import { WeeklyGoals } from './weekly-goals.js';

const INACTIVITY_THRESHOLD_DAYS = 3;

export const SmartAlerts = {
  getAlerts() {
    const alerts = [];
    const entries = StudyEntries.getAll();
    const progress = WeeklyGoals.getWeeklyProgress();

    if (entries.length === 0) {
      alerts.push({
        type: 'info',
        message: "You haven't logged any study sessions yet. Add your first session to unlock personalized alerts."
      });
    } else {
      // Find the most recent session per subject, then flag stale subjects.
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const lastStudied = new Map();

      entries.forEach(entry => {
        const date = new Date(`${entry.date}T00:00:00`);
        const previous = lastStudied.get(entry.subject);
        if (!previous || date > previous) lastStudied.set(entry.subject, date);
      });

      const inactive = Array.from(lastStudied.entries())
        .map(([subject, date]) => ({
          subject,
          days: Math.round((today - date) / 86400000)
        }))
        .filter(item => item.days >= INACTIVITY_THRESHOLD_DAYS)
        .sort((a, b) => b.days - a.days);

      if (inactive.length > 0) {
        inactive.slice(0, 2).forEach(item => {
          alerts.push({
            type: 'warning',
            message: `You haven't studied ${item.subject} for ${item.days} days. Time to revise it!`
          });
        });
      } else {
        alerts.push({
          type: 'success',
          message: 'Great consistency! Every subject has been studied in the last 3 days.'
        });
      }
    }

    // Weekly goal alert — recalculates as soon as data changes.
    if (progress.remaining > 0) {
      alerts.push({
        type: 'goal',
        message: `You're ${progress.remaining.toFixed(1)} hours short of this week's target (${progress.totalHours.toFixed(1)} / ${progress.goal} hrs).`
      });
    } else {
      alerts.push({
        type: 'success',
        message: "Great job! You've reached your weekly study goal."
      });
    }

    return alerts;
  }
};
