import Storage from '../core/storage.js';
import { Constants } from '../core/constants.js';
import { StudyEntries } from './study-entries.js';
import { DateUtils } from '../core/date-utils.js';

export const WeeklyGoals = {
  getGoal() {
    const stored = Number(Storage.get(Constants.STORAGE_KEYS.WEEKLY_GOALS));
    return Number.isFinite(stored) && stored > 0 ? stored : 10; // Default 10 hours
  },

  setGoal(hours) {
    const goal = Number(hours);
    if (!Number.isFinite(goal) || goal <= 0) return this.getGoal();
    Storage.set(Constants.STORAGE_KEYS.WEEKLY_GOALS, goal);
    return goal;
  },

  // "This week" = last 7 days, including today and the 6 days before it.
  getWeeklyProgress() {
    const entries = StudyEntries.getAll();
    const todayStr = DateUtils.toISODate();
    const startStr = DateUtils.toISODate(DateUtils.addDays(new Date(), -6));

    const totalMinutes = entries
      .filter(entry => entry.date >= startStr && entry.date <= todayStr)
      .reduce((sum, entry) => sum + Number(entry.minutes || 0), 0);

    const totalHours = totalMinutes / 60;
    const goal = this.getGoal();

    return {
      totalHours,
      goal,
      percentage: Math.min(Math.round((totalHours / goal) * 100), 100),
      remaining: Math.max(goal - totalHours, 0)
    };
  }
};
