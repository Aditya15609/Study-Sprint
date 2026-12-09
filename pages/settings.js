import { WeeklyGoals } from '../js/features/weekly-goals.js';
import { Preferences } from '../js/features/preferences.js';
import { Constants } from '../js/core/constants.js';
import { escapeHtml } from '../js/core/html.js';

const themeOptions = [
  { value: Constants.THEME.LIGHT, icon: '☀️', title: 'Light', description: 'Bright and clean' },
  { value: Constants.THEME.DARK, icon: '🌙', title: 'Dark', description: 'Easy on the eyes' },
  { value: Constants.THEME.SYSTEM, icon: '💻', title: 'System', description: 'Match your device' }
];

export default function() {
  const app = document.getElementById('app');
  const goal = WeeklyGoals.getGoal();
  const name = Preferences.getName();
  const themeMode = Preferences.getThemeMode();

  app.innerHTML = `
    <div class="page-header">
      <h2>Preferences</h2>
      <p class="section-subtitle">Personalise StudySprint, set your weekly target and manage your data.</p>
    </div>

    <form id="settingsForm" class="card settings-card">
      <div class="settings-section-title">
        <h3>Profile &amp; weekly goal</h3>
        <p class="section-subtitle">Your name appears in the top bar and dashboard greeting.</p>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="studentName">Your name</label>
          <input type="text" id="studentName" class="glass-input" value="${escapeHtml(name)}"
                 maxlength="24" placeholder="Student" autocomplete="name">
          <p class="field-hint">Leave it blank to use “Student”.</p>
        </div>

        <div class="form-group">
          <label for="weeklyGoal">Weekly study goal (hours)</label>
          <input type="number" id="weeklyGoal" class="glass-input" value="${goal}"
                 min="1" max="168" step="0.5" required>
          <p class="field-hint">Progress uses the last 7 days, including today.</p>
        </div>
      </div>

      <div class="form-alert success" id="settingsStatus" role="status" hidden></div>

      <button type="submit" class="btn-glow">Save Settings</button>
    </form>

    <section class="card settings-card">
      <div class="settings-section-title">
        <h3>Appearance</h3>
        <p class="section-subtitle">Pick a fixed theme, or let StudySprint follow your device.</p>
      </div>

      <fieldset class="theme-options">
        <legend class="sr-only">Theme</legend>
        ${themeOptions.map(option => `
          <label class="theme-option">
            <input type="radio" name="themeMode" value="${option.value}" ${option.value === themeMode ? 'checked' : ''}>
            <span class="theme-option-body">
              <span class="theme-option-icon" aria-hidden="true">${option.icon}</span>
              <span class="theme-option-text">
                <strong>${option.title}</strong>
                <small>${option.description}</small>
              </span>
              <span class="theme-option-check" aria-hidden="true">✓</span>
            </span>
          </label>
        `).join('')}
      </fieldset>

      <p class="field-hint" id="themeHint"></p>
    </section>

    <section class="card settings-card settings-danger">
      <div class="settings-section-title">
        <h3>Data &amp; storage</h3>
        <p class="section-subtitle">
          Everything is stored in this browser only. Clearing removes your sessions, weekly goal,
          name and theme choice — it cannot be undone.
        </p>
      </div>

      <button type="button" class="btn-danger" id="clearDataBtn">Clear all data</button>

      <div class="danger-confirm" id="clearConfirm" hidden>
        <p>Delete every study session and reset your settings? This cannot be undone.</p>
        <div class="danger-actions">
          <button type="button" class="btn-ghost" id="cancelClear">Cancel</button>
          <button type="button" class="btn-danger" id="confirmClear">Yes, delete everything</button>
        </div>
      </div>

      <div class="form-alert success" id="dataStatus" role="status" hidden></div>
    </section>
  `;

  const form = document.getElementById('settingsForm');
  const nameInput = document.getElementById('studentName');
  const goalInput = document.getElementById('weeklyGoal');
  const status = document.getElementById('settingsStatus');
  const themeHint = document.getElementById('themeHint');

  const themeRadio = value => document.querySelector(`input[name="themeMode"][value="${value}"]`);

  const updateThemeHint = () => {
    const mode = Preferences.getThemeMode();
    const effective = Preferences.getTheme();
    themeHint.textContent = mode === Constants.THEME.SYSTEM
      ? `Following your device — currently using the ${effective} theme.`
      : `Using the ${mode} theme.`;
  };
  updateThemeHint();

  // Keep the hint accurate if the OS appearance changes while this page is open.
  const onSystemThemeChange = () => {
    if (!document.body.contains(themeHint)) {
      document.removeEventListener('studysprint:themechange', onSystemThemeChange);
      return;
    }
    updateThemeHint();
  };
  document.addEventListener('studysprint:themechange', onSystemThemeChange);

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const value = Number(goalInput.value);
    if (!Number.isFinite(value) || value < 1 || value > 168) {
      status.className = 'form-alert error';
      status.textContent = '⚠️ Please enter a goal between 1 and 168 hours per week.';
      status.hidden = false;
      return;
    }

    const savedName = Preferences.setName(nameInput.value);
    nameInput.value = savedName;
    WeeklyGoals.setGoal(value);
    Preferences.syncProfile();

    status.className = 'form-alert success';
    status.textContent = `✅ Saved — hi ${savedName}, your weekly goal is ${value} hours.`;
    status.hidden = false;
  });

  document.querySelectorAll('input[name="themeMode"]').forEach(radio => {
    radio.addEventListener('change', () => {
      Preferences.setThemeMode(radio.value);
      updateThemeHint();
    });
  });

  const clearButton = document.getElementById('clearDataBtn');
  const confirmBox = document.getElementById('clearConfirm');
  const cancelButton = document.getElementById('cancelClear');
  const confirmButton = document.getElementById('confirmClear');
  const dataStatus = document.getElementById('dataStatus');

  const armClear = (armed) => {
    confirmBox.hidden = !armed;
    clearButton.hidden = armed;
    if (armed) confirmButton.focus();
  };

  clearButton.addEventListener('click', () => {
    dataStatus.hidden = true;
    armClear(true);
  });

  cancelButton.addEventListener('click', () => {
    armClear(false);
    clearButton.focus();
  });

  confirmButton.addEventListener('click', () => {
    Preferences.clearData();

    nameInput.value = Preferences.getName();
    goalInput.value = WeeklyGoals.getGoal();
    themeRadio(Constants.THEME.DARK).checked = true;
    updateThemeHint();
    status.hidden = true;

    armClear(false);
    dataStatus.className = 'form-alert success';
    dataStatus.textContent = '✅ All StudySprint data has been cleared from this browser.';
    dataStatus.hidden = false;
    clearButton.focus();
  });
}
