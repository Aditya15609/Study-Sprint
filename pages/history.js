import { StudyEntries } from '../js/features/study-entries.js';
import { Constants } from '../js/core/constants.js';
import { DateUtils } from '../js/core/date-utils.js';
import { escapeHtml } from '../js/core/html.js';

export default function renderHistory() {
  const app = document.getElementById('app');
  const todayStr = DateUtils.toISODate();
  const initialSubjects = [...new Set(StudyEntries.getAll().map(entry => entry.subject))].sort();
  const datalistSubjects = [...new Set([...Constants.DEFAULT_SUBJECTS, ...initialSubjects])];

  app.innerHTML = `
    <div class="history-page">
      <div class="glass-card">
        <div class="table-header-actions">
          <div>
            <h3>Study Session History</h3>
            <p class="section-subtitle">Search, filter, edit or delete your logged sessions.</p>
          </div>
          <a href="#/log" class="btn-glow">+ Log New Session</a>
        </div>

        <div class="history-toolbar">
          <input type="search" id="historySearch" class="glass-input" placeholder="Search by subject..." aria-label="Search sessions by subject">
          <select id="subjectFilter" class="glass-input" aria-label="Filter by subject">
            <option value="">All subjects</option>
            ${initialSubjects.map(subject => `<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join('')}
          </select>
          <input type="date" id="dateFrom" class="glass-input" aria-label="Filter from date" max="${todayStr}">
          <input type="date" id="dateTo" class="glass-input" aria-label="Filter to date" max="${todayStr}">
          <button type="button" id="clearFilters" class="btn-secondary">Clear</button>
        </div>

        <p class="filter-summary" id="filterSummary"></p>
        <div class="table-container-wrapper" id="tableWrapper"></div>
      </div>
    </div>

    <div class="modal-backdrop" id="editModal" hidden>
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="editTitle">
        <div class="modal-header">
          <h3 id="editTitle">Edit Session</h3>
          <button type="button" class="modal-close" id="closeEditModal" aria-label="Close">✕</button>
        </div>

        <form id="editForm" class="premium-form">
          <input type="hidden" id="editId">

          <div class="form-row">
            <div class="form-group">
              <label for="editDate">Date of Session</label>
              <input type="date" id="editDate" required max="${todayStr}" class="glass-input">
            </div>
            <div class="form-group">
              <label for="editSubject">Subject</label>
              <input type="text" id="editSubject" required maxlength="40" list="subjectOptions" class="glass-input">
              <datalist id="subjectOptions">
                ${datalistSubjects.map(subject => `<option value="${escapeHtml(subject)}">`).join('')}
              </datalist>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="editMinutes">Time Spent (Minutes)</label>
              <input type="number" id="editMinutes" required min="1" max="1440" step="1" class="glass-input">
            </div>
            <div class="form-group">
              <label>Confidence Rating (1 - 5)</label>
              <div class="confidence-selector">
                ${[1, 2, 3, 4, 5].map(value => `
                  <label class="conf-btn">
                    <input type="radio" name="editConfidence" value="${value}" ${value === 3 ? 'checked' : ''}>
                    <span>${value}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="form-alert error" id="editAlert" hidden></div>

          <div class="modal-actions">
            <button type="button" class="btn-secondary" id="cancelEdit">Cancel</button>
            <button type="submit" class="btn-glow">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  `;

  const tableWrapper = document.getElementById('tableWrapper');
  const filterSummary = document.getElementById('filterSummary');
  const searchInput = document.getElementById('historySearch');
  const subjectFilter = document.getElementById('subjectFilter');
  const dateFrom = document.getElementById('dateFrom');
  const dateTo = document.getElementById('dateTo');
  const clearButton = document.getElementById('clearFilters');

  const modal = document.getElementById('editModal');
  const editForm = document.getElementById('editForm');
  const editId = document.getElementById('editId');
  const editDate = document.getElementById('editDate');
  const editSubject = document.getElementById('editSubject');
  const editMinutes = document.getElementById('editMinutes');
  const editAlert = document.getElementById('editAlert');

  function getAllSorted() {
    return StudyEntries.getAll().sort((a, b) => b.date.localeCompare(a.date));
  }

  function refreshSubjectOptions() {
    const selected = subjectFilter.value;
    const subjects = [...new Set(StudyEntries.getAll().map(entry => entry.subject))].sort();
    subjectFilter.innerHTML = '<option value="">All subjects</option>' +
      subjects.map(subject => `<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join('');
    subjectFilter.value = subjects.includes(selected) ? selected : '';
  }

  function getFilteredEntries() {
    const term = searchInput.value.trim().toLowerCase();
    const subject = subjectFilter.value;
    const from = dateFrom.value;
    const to = dateTo.value;

    return getAllSorted().filter(entry => {
      if (term && !entry.subject.toLowerCase().includes(term)) return false;
      if (subject && entry.subject !== subject) return false;
      if (from && entry.date < from) return false;
      if (to && entry.date > to) return false;
      return true;
    });
  }

  function renderTable() {
    const total = StudyEntries.getAll().length;
    const entries = getFilteredEntries();

    if (total === 0) {
      filterSummary.textContent = '';
      tableWrapper.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📂</div>
          <p>No study sessions recorded yet.</p>
          <br>
          <a href="#/log" class="btn-glow">Log your first session</a>
        </div>`;
      return;
    }

    filterSummary.textContent = `Showing ${entries.length} of ${total} session${total === 1 ? '' : 's'}`;

    if (entries.length === 0) {
      tableWrapper.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🔍</div>
          <p>No sessions match your filters.</p>
        </div>`;
      return;
    }

    tableWrapper.innerHTML = `
      <table class="modern-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Subject</th>
            <th>Duration</th>
            <th>Confidence</th>
            <th style="text-align: right">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${entries.map(entry => `
            <tr>
              <td><span class="date-badge">${escapeHtml(entry.date)}</span></td>
              <td><span class="subject-name">${escapeHtml(entry.subject)}</span></td>
              <td><span class="duration-badge">${entry.minutes} mins</span></td>
              <td>
                <div class="conf-stars">
                  ${'⭐'.repeat(entry.confidence)}
                  <span class="conf-num">(${entry.confidence}/5)</span>
                </div>
              </td>
              <td>
                <div class="row-actions">
                  <button type="button" class="edit-icon-btn" data-action="edit" data-id="${escapeHtml(entry.id)}" title="Edit session" aria-label="Edit session">✏️</button>
                  <button type="button" class="delete-icon-btn" data-action="delete" data-id="${escapeHtml(entry.id)}" title="Delete session" aria-label="Delete session">🗑️</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>`;
  }

  function openEditModal(id) {
    const entry = StudyEntries.getById(id);
    if (!entry) return;

    editId.value = entry.id;
    editDate.value = entry.date;
    editSubject.value = entry.subject;
    editMinutes.value = entry.minutes;
    editAlert.hidden = true;

    const confidenceInput = editForm.querySelector(`input[name="editConfidence"][value="${entry.confidence}"]`);
    if (confidenceInput) confidenceInput.checked = true;

    modal.hidden = false;
    document.body.classList.add('modal-open');
  }

  function closeEditModal() {
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    editForm.reset();
    editAlert.hidden = true;
  }

  function deleteEntry(id) {
    const entry = StudyEntries.getById(id);
    if (!entry) return;
    if (!window.confirm(`Delete the ${entry.subject} session on ${entry.date}?`)) return;

    StudyEntries.delete(id);
    refreshSubjectOptions();
    renderTable();
  }

  function showEditError(message) {
    editAlert.textContent = `⚠️ ${message}`;
    editAlert.hidden = false;
  }

  tableWrapper.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const { action, id } = button.dataset;
    if (action === 'edit') openEditModal(id);
    if (action === 'delete') deleteEntry(id);
  });

  [searchInput, subjectFilter, dateFrom, dateTo].forEach(control => {
    control.addEventListener('input', renderTable);
    control.addEventListener('change', renderTable);
  });

  clearButton.addEventListener('click', () => {
    searchInput.value = '';
    subjectFilter.value = '';
    dateFrom.value = '';
    dateTo.value = '';
    renderTable();
  });

  editForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const date = editDate.value;
    const subject = editSubject.value.trim();
    const minutes = Number(editMinutes.value);
    const confidenceInput = editForm.querySelector('input[name="editConfidence"]:checked');
    const confidence = confidenceInput ? Number(confidenceInput.value) : 3;

    if (!date || date > DateUtils.toISODate()) {
      return showEditError('Please choose a valid date that is not in the future.');
    }
    if (!subject) {
      return showEditError('Subject cannot be empty.');
    }
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
      return showEditError('Minutes must be a whole number between 1 and 1440.');
    }

    StudyEntries.save({
      id: editId.value,
      date,
      subject,
      minutes,
      confidence
    });

    closeEditModal();
    refreshSubjectOptions();
    renderTable();
  });

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeEditModal();
  });

  document.getElementById('closeEditModal').addEventListener('click', closeEditModal);
  document.getElementById('cancelEdit').addEventListener('click', closeEditModal);

  renderTable();
}
