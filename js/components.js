/**
 * components.js — Reusable UI Components
 */

/* ── Toast Notifications ── */
const Toast = {
  _queue: [],
  show(message, type = 'success', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const icons = { success:'ph-check-circle', error:'ph-x-circle', info:'ph-info', warning:'ph-warning' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<i class="ph ${icons[type] || icons.success}"></i><span>${message}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.classList.add('leaving');
      setTimeout(() => el.remove(), 320);
    }, duration);
  },
  success: (m) => Toast.show(m, 'success'),
  error:   (m) => Toast.show(m, 'error', 4500),
  info:    (m) => Toast.show(m, 'info'),
  warning: (m) => Toast.show(m, 'warning'),
};

/* ── Modal Component ── */
const Modal = {
  _el: null,

  open({ title, content, size = 'md', footer = '' }) {
    let backdrop = document.getElementById('modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'modal-backdrop';
      backdrop.className = 'modal-backdrop';
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', e => { if (e.target === backdrop) Modal.close(); });
    }
    const maxW = { sm:'360px', md:'520px', lg:'680px', xl:'800px' }[size] || '520px';
    backdrop.innerHTML = `
      <div class="modal" style="max-width:${maxW}">
        <div class="modal-header">
          <h2>${title}</h2>
          <button class="btn-icon" onclick="Modal.close()"><i class="ph ph-x"></i></button>
        </div>
        <div class="modal-body">${content}</div>
        ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
      </div>
    `;
    backdrop.classList.add('show');
    this._el = backdrop;
  },

  close() {
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) {
      backdrop.classList.remove('show');
      setTimeout(() => backdrop.remove(), 280);
    }
  },

  confirm({ title, message, confirmLabel = 'Confirm', danger = false, onConfirm }) {
    this._onConfirm = onConfirm;
    const footer = `
      <button class="btn btn-outline" onclick="Modal.close()">Cancel</button>
      <button class="btn ${danger?'btn-danger':'btn-primary'}" onclick="Modal.handleConfirm()">
        ${confirmLabel}
      </button>
    `;
    this.open({ title, content: `<p style="font-size:0.9375rem">${message}</p>`, footer, size:'sm' });
  },

  handleConfirm() {
    if (this._onConfirm) this._onConfirm();
    this.close();
  }
};

/* ── Skeleton Loader ── */
function skeletonTable(rows = 5, cols = 4) {
  const headerCells = Array(cols).fill('<th><div class="skeleton skeleton-line" style="width:80%"></div></th>').join('');
  const dataCells = Array(cols).fill('<td><div class="skeleton skeleton-line" style="width:75%"></div></td>').join('');
  const dataRows = Array(rows).fill(`<tr>${dataCells}</tr>`).join('');
  return `<div class="table-wrap"><table><thead><tr>${headerCells}</tr></thead><tbody>${dataRows}</tbody></table></div>`;
}

function skeletonCards(n = 3) {
  return `<div class="stats-grid">${Array(n).fill(`
    <div class="card stat-card">
      <div class="skeleton" style="width:52px;height:52px;border-radius:var(--radius-lg);flex-shrink:0"></div>
      <div style="flex:1">
        <div class="skeleton skeleton-line sm" style="width:60%;margin-bottom:0.5rem"></div>
        <div class="skeleton skeleton-line lg" style="width:40%"></div>
      </div>
    </div>`).join('')}</div>`;
}

/* ── Reusable Table ── */
function Table({ headers, rows, emptyMessage = 'No data available', id = '' }) {
  if (!rows || rows.length === 0) {
    return `<div class="empty-state">
      <div class="empty-icon bg-primary-light"><i class="ph ph-database"></i></div>
      <h3>Nothing here yet</h3>
      <p>${emptyMessage}</p>
    </div>`;
  }
  const thead = `<thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>`;
  const tbody = `<tbody>${rows.join('')}</tbody>`;
  return `<div class="table-wrap"><table${id ? ` id="${id}"`:''} >${thead}${tbody}</table></div>`;
}

/* ── Form Builder ── */
function FormField({ label, name, type = 'text', value = '', options = [], required = true, hint = '', placeholder = '' }) {
  let input;
  if (type === 'select') {
    input = `<select class="form-input" name="${name}" ${required?'required':''}>${options.map(o =>
      `<option value="${o.value || o}" ${(o.value||o) == value ? 'selected':''}>${o.label || o}</option>`
    ).join('')}</select>`;
  } else if (type === 'textarea') {
    input = `<textarea class="form-input" name="${name}" rows="3" placeholder="${placeholder}" ${required?'required':''}>${value}</textarea>`;
  } else {
    input = `<input class="form-input" type="${type}" name="${name}" value="${value}" placeholder="${placeholder}" ${required?'required':''} />`;
  }
  return `<div class="form-group">
    <label class="form-label">${label}</label>
    ${input}
    ${hint ? `<div class="form-hint">${hint}</div>` : ''}
  </div>`;
}

/* ── Handle form submit ── */
async function handleFormSubmit(event, callback) {
  event.preventDefault();
  const form = event.target;
  const submitBtn = form.querySelector('[type=submit]');
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="ph ph-spinner-gap" style="animation:spin 0.6s linear infinite"></i> Saving...';
  }

  try {
    await callback(data);
    Modal.close();
    const { role, currentPage } = AppState.get();
    await renderCurrentPage(role, currentPage);
  } catch(err) {
    Toast.error('Something went wrong. Please try again.');
    if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = 'Save'; }
  }
}

/* ── Loading overlay ── */
function showLoadingOverlay() {
  const pc = document.getElementById('page-content');
  if (pc) pc.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:60vh;gap:1rem;">
      <div style="width:40px;height:40px;border:3px solid var(--border);border-top-color:var(--primary);border-radius:50%;animation:spin 0.7s linear infinite"></div>
      <p style="color:var(--text-muted);font-size:0.875rem">Loading...</p>
    </div>
  `;
}

// Inject spin animation once
const style = document.createElement('style');
style.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
document.head.appendChild(style);

/* ── Stat Card helper ── */
function StatCard({ icon, label, value, sub, subUp, colorClass = 'bg-primary-light' }) {
  return `<div class="card stat-card">
    <div class="stat-icon ${colorClass}"><i class="ph ${icon}"></i></div>
    <div class="stat-info">
      <h3>${label}</h3>
      <p>${value}</p>
      ${sub ? `<div class="stat-sub ${subUp?'up':'down'}"><i class="ph ${subUp?'ph-trend-up':'ph-trend-down'}"></i>${sub}</div>` : ''}
    </div>
  </div>`;
}

/* ── Badge helper ── */
function Badge(text, type = 'neutral') {
  const map = { Active:'success', Inactive:'danger', Paid:'success', Pending:'warning', Overdue:'danger', Full:'danger', Available:'success', Open:'warning', Resolved:'success', 'In Progress':'info' };
  const cls = map[text] || type;
  return `<span class="badge badge-${cls}">${text}</span>`;
}

/* ── Progress bar ── */
function ProgressBar(pct, color = 'var(--primary)') {
  const c = pct >= 75 ? 'var(--success)' : pct >= 50 ? 'var(--warning)' : 'var(--danger)';
  return `<div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${c}"></div></div>`;
}

/* ── Nav renderer ── */
function renderSideNav(items, active, role) {
  return items.map(item => `
    <button class="nav-item ${item.id === active ? 'active':''}" onclick="navigate('${item.id}')">
      <i class="ph ${item.icon}"></i>${item.label}
    </button>
  `).join('');
}

/* Expose to global scope for inline onclick/event handlers */
window.Modal = Modal;
window.Toast = Toast;
window.handleFormSubmit = handleFormSubmit;
window.skeletonTable = skeletonTable;
window.skeletonCards = skeletonCards;
window.Table = Table;
window.FormField = FormField;
window.showLoadingOverlay = showLoadingOverlay;
window.StatCard = StatCard;
window.Badge = Badge;
window.ProgressBar = ProgressBar;
window.renderSideNav = renderSideNav;
