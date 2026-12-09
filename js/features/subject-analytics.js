import { StudyEntries } from './study-entries.js';

export const SubjectAnalytics = {
  getStats() {
    const entries = StudyEntries.getAll();
    const stats = {};

    entries.forEach(entry => {
      if (!stats[entry.subject]) {
        stats[entry.subject] = {
          totalMinutes: 0,
          totalConfidence: 0,
          count: 0
        };
      }
      stats[entry.subject].totalMinutes += Number(entry.minutes || 0);
      stats[entry.subject].totalConfidence += Number(entry.confidence || 0);
      stats[entry.subject].count += 1;
    });

    return Object.entries(stats).map(([subject, data]) => ({
      subject,
      totalHours: data.totalMinutes / 60,
      avgConfidence: data.totalConfidence / data.count
    }));
  },

  getWeakestSubject() {
    const stats = this.getStats();
    if (stats.length === 0) return null;
    return stats.reduce((weakest, current) => 
      (current.avgConfidence < weakest.avgConfidence) ? current : weakest
    );
  }
};
