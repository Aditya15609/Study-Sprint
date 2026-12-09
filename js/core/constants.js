// constants.js - Application constants
export const Constants = {
  STORAGE_KEYS: {
    STUDY_ENTRIES: 'studysprint_entries',
    SUBJECTS: 'studysprint_subjects',
    WEEKLY_GOALS: 'studysprint_weekly_goals',
    SETTINGS: 'studysprint_settings',
    THEME: 'studysprint_theme',
    STUDENT_NAME: 'studysprint_student_name',
    SEEDED: 'studysprint_seeded'
  },

  DEFAULT_SUBJECTS: [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'Computer Science',
    'History',
    'Literature',
    'Languages'
  ],

  DURATION_OPTIONS: [15, 30, 45, 60, 90, 120],

  THEME: {
    LIGHT: 'light',
    DARK: 'dark',
    SYSTEM: 'system'
  },

  ROUTES: {
    DASHBOARD: '/',
    LOG_SESSION: '/log',
    HISTORY: '/history',
    INSIGHTS: '/insights',
    SETTINGS: '/settings'
  }
};
