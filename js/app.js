import { StudyEntries } from './features/study-entries.js';
import { Preferences } from './features/preferences.js';
import Router from './core/router.js';
import Storage from './core/storage.js';
import { Constants } from './core/constants.js';
import { DateUtils } from './core/date-utils.js';

// Robust sample data for a first-time experience
const dayOffset = (days) => DateUtils.toISODate(DateUtils.addDays(new Date(), days));

const sampleData = [
  { date: dayOffset(0), subject: 'Mathematics', minutes: 120, confidence: 5 },
  { date: dayOffset(-1), subject: 'Physics', minutes: 90, confidence: 4 },
  { date: dayOffset(-2), subject: 'Mathematics', minutes: 60, confidence: 3 },
  { date: dayOffset(-3), subject: 'Science', minutes: 45, confidence: 2 },
  { date: dayOffset(-5), subject: 'History', minutes: 30, confidence: 5 }
];

// Seed sample data once, ever. The flag is kept after "Clear all data"
// so a deliberate reset does not bring the demo sessions back.
if (Storage.get(Constants.STORAGE_KEYS.SEEDED) !== true) {
  if (StudyEntries.getAll().length === 0) {
    sampleData.forEach(entry => StudyEntries.save(entry));
  }
  Storage.set(Constants.STORAGE_KEYS.SEEDED, true);
}

// One-time repair for data created before unique IDs were introduced
StudyEntries.ensureUniqueIds();

// Initialize theme (light, dark or follow the device) and profile name
Preferences.applyTheme(Preferences.getThemeMode());
Preferences.syncThemeButtons();
Preferences.syncProfile();
Preferences.watchSystemTheme(() => {
  document.dispatchEvent(new CustomEvent('studysprint:themechange'));
});

['themeToggle', 'themeToggleTop'].forEach(id => {
  document.getElementById(id)?.addEventListener('click', () => Preferences.toggleTheme());
});

// Helper to update UI on route change
const updateUI = (route, title) => {
  document.getElementById('pageTitle').textContent = title;
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.getAttribute('data-route') === route);
  });
};

// Initialize router
Router.add(Constants.ROUTES.DASHBOARD, () => {
  updateUI(Constants.ROUTES.DASHBOARD, 'Dashboard');
  import('../pages/dashboard.js').then(module => module.default());
});

Router.add(Constants.ROUTES.LOG_SESSION, () => {
  updateUI(Constants.ROUTES.LOG_SESSION, 'Log Study Session');
  import('../pages/log-session.js').then(module => module.default());
});

Router.add(Constants.ROUTES.HISTORY, () => {
  updateUI(Constants.ROUTES.HISTORY, 'Study History');
  import('../pages/history.js').then(module => module.default());
});

Router.add(Constants.ROUTES.INSIGHTS, () => {
  updateUI(Constants.ROUTES.INSIGHTS, 'Performance Insights');
  import('../pages/insights.js').then(module => module.default());
});

Router.add(Constants.ROUTES.SETTINGS, () => {
  updateUI(Constants.ROUTES.SETTINGS, 'Settings');
  import('../pages/settings.js').then(module => module.default());
});

// Start router
Router.start();
console.log('StudySprint V2 initialized with Sidebar');
