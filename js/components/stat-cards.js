export const StatCard = (title, value, unit = '', icon = '') => {
  return `
    <div class="stat-card">
      <div class="stat-card-header">
        <span class="stat-card-title">${title}</span>
        <span class="stat-card-icon">${icon}</span>
      </div>
      <div class="stat-card-value">
        ${value}<span class="stat-card-unit">${unit}</span>
      </div>
    </div>
  `;
};
