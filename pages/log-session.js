import { StudyEntries } from '../js/features/study-entries.js';
import { Constants } from '../js/core/constants.js';
import { DateUtils } from '../js/core/date-utils.js';
import Router from '../js/core/router.js';

export default function() {
  const app = document.getElementById('app');
  const todayStr = DateUtils.toISODate();

  app.innerHTML = `
    <div class="log-page">
      <div class="glass-card max-w-form">
        <div class="form-header">
          <div class="header-tag">NEW ENTRY</div>
          <h3>Log Study Session</h3>
          <p>Record your study activity to update your progress and smart analytics.</p>
        </div>

        <form id="logForm" class="premium-form">
          <div class="form-row">
            <div class="form-group">
              <label for="sessionDate">Date of Session</label>
              <input type="date" id="sessionDate" required min="2000-01-01" max="${todayStr}" value="${todayStr}" class="glass-input">
            </div>
            <div class="form-group">
              <label for="sessionSubject">Subject</label>
              <select id="sessionSubject" required class="glass-input">
                <option value="">Select a subject</option>
                ${Constants.DEFAULT_SUBJECTS.map(s => `<option value="${s}">${s}</option>`).join('')}
                <option value="custom">Other (Custom Subject)...</option>
              </select>
              <input type="text" id="customSubjectInput" placeholder="Enter custom subject name" maxlength="40" class="glass-input mt-2" style="display:none;">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="sessionMinutes">Time Spent (Minutes)</label>
              <input type="number" id="sessionMinutes" required min="1" max="1440" step="1" placeholder="e.g. 45" class="glass-input">
            </div>
            <div class="form-group">
              <label>Confidence Rating (1 - 5)</label>
              <div class="confidence-selector">
                ${[1, 2, 3, 4, 5].map(v => `
                  <label class="conf-btn">
                    <input type="radio" name="confidenceRating" value="${v}" ${v === 3 ? 'checked' : ''}>
                    <span>${v}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          </div>

          <div id="formAlert" class="form-alert" style="display:none;"></div>

          <div class="form-footer">
            <button type="submit" id="saveSessionBtn" class="btn-glow w-full">
              ✨ Save Study Session
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  const form = document.getElementById('logForm');
  const subjectSelect = document.getElementById('sessionSubject');
  const customInput = document.getElementById('customSubjectInput');
  const alertBox = document.getElementById('formAlert');

  subjectSelect.addEventListener('change', (e) => {
    if (e.target.value === 'custom') {
      customInput.style.display = 'block';
      customInput.required = true;
      customInput.focus();
    } else {
      customInput.style.display = 'none';
      customInput.required = false;
      customInput.value = '';
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    try {
      const dateVal = document.getElementById('sessionDate').value;
      let subjectVal = subjectSelect.value;
      if (subjectVal === 'custom') {
        subjectVal = customInput.value.trim();
      }
      const minutesVal = parseInt(document.getElementById('sessionMinutes').value, 10);

      const checkedConf = form.querySelector('input[name="confidenceRating"]:checked');
      const confidenceVal = checkedConf ? parseInt(checkedConf.value, 10) : 3;

      // Validation checks
      if (!dateVal || dateVal > todayStr) {
        showError('Please select a valid date that is not in the future.');
        return;
      }
      if (!subjectVal) {
        showError('Please select or enter a subject.');
        return;
      }
      if (subjectVal.length > 40) {
        showError('Subject name is too long (maximum 40 characters).');
        return;
      }
      if (isNaN(minutesVal) || minutesVal < 1 || minutesVal > 1440) {
        showError('Please enter a study duration between 1 and 1440 minutes.');
        return;
      }
      if (!Number.isInteger(confidenceVal) || confidenceVal < 1 || confidenceVal > 5) {
        showError('Please choose a confidence rating between 1 and 5.');
        return;
      }

      // Save entry
      StudyEntries.save({
        date: dateVal,
        subject: subjectVal,
        minutes: minutesVal,
        confidence: confidenceVal
      });

      // Show success and redirect to history
      showSuccess('Session saved successfully! Redirecting...');
      setTimeout(() => Router.navigate('/history'), 600);

    } catch (err) {
      console.error('Save session error:', err);
      showError('Failed to save session: ' + err.message);
    }
  });

  function showError(msg) {
    alertBox.className = 'form-alert error';
    alertBox.textContent = '⚠️ ' + msg;
    alertBox.style.display = 'block';
  }

  function showSuccess(msg) {
    alertBox.className = 'form-alert success';
    alertBox.textContent = '✅ ' + msg;
    alertBox.style.display = 'block';
  }
}
