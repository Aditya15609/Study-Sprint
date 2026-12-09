import Storage from '../core/storage.js';
import { Constants } from '../core/constants.js';

const DEFAULT_NAME = 'Student';
const NAME_MAX_LENGTH = 24;

const VALID_MODES = [
  Constants.THEME.LIGHT,
  Constants.THEME.DARK,
  Constants.THEME.SYSTEM
];

const systemThemeQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-color-scheme: dark)')
  : null;

const resolveTheme = (mode) => {
  const safeMode = VALID_MODES.includes(mode) ? mode : Constants.THEME.DARK;
  if (safeMode !== Constants.THEME.SYSTEM) return safeMode;
  return systemThemeQuery && systemThemeQuery.matches
    ? Constants.THEME.DARK
    : Constants.THEME.LIGHT;
};

export const Preferences = {
  // ---------- Profile ----------
  getName() {
    const stored = Storage.get(Constants.STORAGE_KEYS.STUDENT_NAME);
    return typeof stored === 'string' && stored.trim()
      ? stored.trim().slice(0, NAME_MAX_LENGTH)
      : DEFAULT_NAME;
  },

  setName(value) {
    const cleaned = String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX_LENGTH);
    if (cleaned) {
      Storage.set(Constants.STORAGE_KEYS.STUDENT_NAME, cleaned);
    } else {
      Storage.remove(Constants.STORAGE_KEYS.STUDENT_NAME);
    }
    return cleaned || DEFAULT_NAME;
  },

  // Writes the current name into the top bar and any other profile slots.
  syncProfile() {
    if (typeof document === 'undefined') return;
    const name = this.getName();
    document.querySelectorAll('[data-profile-name]').forEach(node => {
      node.textContent = name;
    });
    document.querySelectorAll('[data-profile-avatar]').forEach(node => {
      node.textContent = name.charAt(0).toUpperCase();
    });
  },

  // ---------- Theme ----------
  getThemeMode() {
    const stored = Storage.get(Constants.STORAGE_KEYS.THEME);
    return VALID_MODES.includes(stored) ? stored : Constants.THEME.DARK;
  },

  getTheme() {
    return document.documentElement.getAttribute('data-theme') || Constants.THEME.DARK;
  },

  // Applies a mode ("light" | "dark" | "system") and returns the effective theme.
  applyTheme(mode) {
    const resolved = resolveTheme(mode);
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.style.colorScheme = resolved;
    document.documentElement.setAttribute('data-theme-mode', mode);
    return resolved;
  },

  setThemeMode(mode) {
    const next = VALID_MODES.includes(mode) ? mode : Constants.THEME.DARK;
    Storage.set(Constants.STORAGE_KEYS.THEME, next);
    this.applyTheme(next);
    this.syncThemeButtons();
    return next;
  },

  // Toggling from "system" pins the opposite of what the user is currently seeing.
  toggleTheme() {
    const next = this.getTheme() === Constants.THEME.DARK
      ? Constants.THEME.LIGHT
      : Constants.THEME.DARK;
    return this.setThemeMode(next);
  },

  syncThemeButtons() {
    if (typeof document === 'undefined') return;
    const isDark = this.getTheme() === Constants.THEME.DARK;
    ['themeToggle', 'themeToggleTop'].forEach(id => {
      const button = document.getElementById(id);
      if (!button) return;
      const icon = button.querySelector('.icon');
      if (icon) icon.textContent = isDark ? '🌙' : '☀️';
      const label = `Switch to ${isDark ? 'light' : 'dark'} theme`;
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    });
  },

  // Keeps "system" mode live when the OS switches appearance.
  watchSystemTheme(onChange) {
    if (!systemThemeQuery || typeof systemThemeQuery.addEventListener !== 'function') return;
    systemThemeQuery.addEventListener('change', () => {
      if (this.getThemeMode() !== Constants.THEME.SYSTEM) return;
      this.applyTheme(Constants.THEME.SYSTEM);
      this.syncThemeButtons();
      if (typeof onChange === 'function') onChange(this.getTheme());
    });
  },

  // ---------- Data ----------
  // Removes every StudySprint key but keeps the "already seeded" flag,
  // so sample data does not come back after a deliberate reset.
  clearData() {
    [
      Constants.STORAGE_KEYS.STUDY_ENTRIES,
      Constants.STORAGE_KEYS.SUBJECTS,
      Constants.STORAGE_KEYS.WEEKLY_GOALS,
      Constants.STORAGE_KEYS.SETTINGS,
      Constants.STORAGE_KEYS.THEME,
      Constants.STORAGE_KEYS.STUDENT_NAME
    ].forEach(key => Storage.remove(key));

    this.applyTheme(Constants.THEME.DARK);
    this.syncThemeButtons();
    this.syncProfile();
  }
};
