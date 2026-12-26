
import { HospitalERService, CASE_STATUSES } from '../services/hospital-er-service.js';
import { showToast } from '../components/toast.js';

export function renderHospitalDashboardView() {
  const page = document.createElement('section');
  page.className = 'container module-page hospital-er-page';

  page.innerHTML = `
    <div class="module-hero">
      <div>
        <span class="eyebrow">OPERATIONS · HOSPITAL EMERGENCY ROOM</span>
        <h1>Hospital ER Dashboard</h1>
        <p>Review incoming demo pre-alerts, acknowledge cases and prepare trauma-care resources.</p>
      </div>
    </div>

    <div class="state-panel" style="margin-bottom:20px">
      <strong>DEMO ENVIRONMENT</strong>
      <p>All incidents and ER activities are simulated. No real hospital, patient records, beds, staff paging or emergency dispatch systems are connected.</p>
    </div>

    <div class="dashboard-kpis" data-el="stats"></div>

    <section class="panel" style="margin-top:24px">
      <div class="panel__header">
        <div>
          <h2>Incoming ER Pre-Alerts</h2>
          <p>Cases are ordered by priority. Review each case before preparing resources.</p>
        </div>
        <button class="btn btn--outline" type="button" data-action="refresh">Refresh</button>
      </div>

      <div class="filter-row" style="display:flex;gap:10px;flex-wrap:wrap;margin:16px 0">
        <select data-el="severity-filter" aria-label="Filter by severity">
          <option value="all">All severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select data-el="ack-filter" aria-label="Filter by acknowledgement">
          <option value="all">All acknowledgement states</option>
          <option value="pending">Not acknowledged</option>
          <option value="acknowledged">Acknowledged</option>
        </select>
      </div>

      <div data-el="case-list" aria-live="polite"></div>
    </section>

    <section class="panel" style="margin-top:24px" data-el="details">
      <div class="panel__header">
        <div>
          <h2>ER Case Details</h2>
          <p>Select a pre-alert to review its details and readiness checklist.</p>
        </div>
      </div>
      <div class="empty-state">
        <p>No case selected.</p>
      </div>
    </section>

    <section class="panel" style="margin-top:24px">
      <h2>ER Activity History</h2>
      <div data-el="activity"></div>
    </section>
  `;

  return page;
}

export function mountHospitalDashboardView(page) {
  const service = new HospitalERService();

  const elements = {
    stats: page.querySelector('[data-el="stats"]'),
    list: page.querySelector('[data-el="case-list"]'),
    details: page.querySelector('[data-el="details"]'),
    activity: page.querySelector('[data-el="activity"]'),
    severity: page.querySelector('[data-el="severity-filter"]'),
    acknowledgement: page.querySelector('[data-el="ack-filter"]')
  };

  let selectedId = null;
  let destroyed = false;

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);

  const formatDate = value => {
    if (!value) return 'Not recorded';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Not recorded' : date.toLocaleString();
  };

  function render() {
    if (destroyed) return;

    const snapshot = service.getSnapshot();

    elements.stats.innerHTML = `
      <div class="kpi-card"><span>Total Cases</span><strong>${snapshot.stats.total}</strong></div>
      <div class="kpi-card"><span>Awaiting Acknowledgement</span><strong>${snapshot.stats.unacknowledged}</strong></div>
      <div class="kpi-card"><span>Acknowledged</span><strong>${snapshot.stats.acknowledged}</strong></div>
      <div class="kpi-card"><span>Ready Cases</span><strong>${snapshot.stats.ready}</strong></div>
    `;

    const filtered = snapshot.cases.filter(item => {
      const severityMatch =
  elements.severity.value === 'all' ||
  item.priority === elements.severity.value;

      const ackMatch =
        elements.acknowledgement.value === 'all' ||
        (elements.acknowledgement.value === 'pending' && !item.erCase.acknowledged) ||
        (elements.acknowledgement.value === 'acknowledged' && item.erCase.acknowledged);

      return severityMatch && ackMatch;
    });

    if (!filtered.length) {
      elements.list.innerHTML = '<div class="empty-state"><p>No matching ER demo cases.</p></div>';
    } else {
      elements.list.innerHTML = filtered.map(item => `
        <article class="incident-card" style="padding:16px;margin-bottom:12px;border:1px solid var(--border-color,#ddd);border-radius:12px">
          <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
            <div>
              <strong>${escapeHtml(item.title || item.type || item.incidentId || item.erId)}</strong>
              <p>${escapeHtml(item.location || 'Demo location')}</p>
              <small>${escapeHtml(item.severity || 'Unknown')} priority · ${escapeHtml(item.erCase.caseStatus)}</small>
            </div>
            <div>
              <span>${item.erCase.acknowledged ? 'Acknowledged' : 'Awaiting review'}</span>
              <p>Readiness: ${item.readiness.percentage}%</p>
              <button class="btn btn--outline" type="button" data-action="view" data-id="${escapeHtml(item.erId)}">View Details</button>
            </div>
          </div>
        </article>
      `).join('');
    }

    const selected = snapshot.cases.find(item => item.erId === selectedId);

    if (selected) {
      renderDetails(selected);
    } else {
      elements.details.innerHTML = `
        <div class="panel__header">
          <div><h2>ER Case Details</h2><p>Select a pre-alert to review its details.</p></div>
        </div>
        <div class="empty-state"><p>No case selected.</p></div>
      `;
    }

    elements.activity.innerHTML = snapshot.activity.length
      ? snapshot.activity.slice(0, 12).map(entry => `
          <div style="padding:10px 0;border-bottom:1px solid var(--border-color,#ddd)">
            <strong>${escapeHtml(entry.message)}</strong>
            <p><small>${escapeHtml(entry.incidentId)} · ${formatDate(entry.timestamp)}</small></p>
          </div>
        `).join('')
      : '<p>No ER activity recorded yet.</p>';

    if (snapshot.loadError) {
      elements.activity.insertAdjacentHTML(
        'afterbegin',
        `<p role="alert">Storage warning: ${escapeHtml(snapshot.loadError)}</p>`
      );
    }
  }

  function renderDetails(item) {
    const erCase = item.erCase;

    elements.details.innerHTML = `
      <div class="panel__header">
        <div>
          <h2>ER Case Details</h2>
          <p>${escapeHtml(item.erId)}</p>
        </div>
      </div>

      <div style="margin:16px 0">
        <h3>${escapeHtml(item.title || item.type || 'Emergency Incident')}</h3>
        <p>Severity: <strong>${escapeHtml(item.severity || 'Unknown')}</strong></p>
        <p>Location: ${escapeHtml(item.location || 'Demo location')}</p>
        <p>People involved: ${escapeHtml(item.peopleCount ?? 'Not provided')}</p>
        <p>Case status: <strong>${escapeHtml(erCase.caseStatus)}</strong></p>
        <p>Acknowledgement: ${erCase.acknowledged ? 'Acknowledged' : 'Pending'}</p>
      </div>

      <div class="panel" style="padding:16px;margin:16px 0">
        <h3>Trauma Bay Readiness</h3>
        <p>${item.readiness.completed} of ${item.readiness.total} tasks completed (${item.readiness.percentage}%)</p>
        <progress value="${item.readiness.percentage}" max="100" style="width:100%"></progress>

        ${erCase.checklist.map(check => `
          <label style="display:flex;gap:10px;padding:10px 0">
            <input type="checkbox" data-action="check" data-item="${escapeHtml(check.id)}" ${check.checked ? 'checked' : ''}>
            <span>${escapeHtml(check.label)}</span>
          </label>
        `).join('')}
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin:16px 0">
        <button class="btn btn--navy" type="button" data-action="acknowledge" ${erCase.acknowledged ? 'disabled' : ''}>
          Acknowledge Pre-Alert
        </button>

        <select data-el="case-status" aria-label="Update case status">
          ${CASE_STATUSES.map(status => `
            <option value="${escapeHtml(status)}" ${erCase.caseStatus === status ? 'selected' : ''}>${escapeHtml(status)}</option>
          `).join('')}
        </select>
      </div>

      <div style="margin-top:18px">
        <h3>Case Notes</h3>
        <form data-el="note-form">
          <textarea data-el="note-input" rows="3" maxlength="500" placeholder="Enter a demo ER note..." required></textarea>
          <button class="btn btn--outline" type="submit">Add Note</button>
        </form>
        <div style="margin-top:12px">
          ${erCase.notes.map(note => `
            <p>${escapeHtml(note.text)} <small>(${formatDate(note.timestamp)})</small></p>
          `).join('')}
        </div>
      </div>

      <p><small>Prototype workflow only. This checklist does not verify actual clinical resource availability or patient readiness.</small></p>
    `;
  }

  function handleClick(event) {
    const button = event.target.closest('[data-action]');
    if (!button || !page.contains(button)) return;

    const action = button.dataset.action;
    const id = button.dataset.id || selectedId;

    if (action === 'view') {
      selectedId = id;
      render();
    } else if (action === 'acknowledge') {
      const result = service.acknowledgeCase(id);
      showToast(result.ok ? 'Demo pre-alert acknowledged.' : result.error, result.ok ? 'success' : 'error');
      render();
    } else if (action === 'refresh') {
      service.dispatchService.load();
      service.load();
      render();
      showToast('ER demo board refreshed.', 'success');
    }
  }

  function handleChange(event) {
    if (event.target === elements.severity || event.target === elements.acknowledgement) {
      render();
      return;
    }

    if (event.target.matches('[data-action="check"]') && selectedId) {
      const result = service.setReadinessItem(
        selectedId,
        event.target.dataset.item,
        event.target.checked
      );
      if (!result.ok) showToast(result.error, 'error');
      render();
      return;
    }

    if (event.target.matches('[data-el="case-status"]') && selectedId) {
      const result = service.updateCaseStatus(selectedId, event.target.value);
      showToast(result.ok ? 'ER case status updated.' : result.error, result.ok ? 'success' : 'error');
      render();
    }
  }

  function handleSubmit(event) {
    if (!event.target.matches('[data-el="note-form"]')) return;
    event.preventDefault();

    const input = event.target.querySelector('[data-el="note-input"]');
    const result = service.addNote(selectedId, input.value);

    showToast(result.ok ? 'Demo ER note added.' : result.error, result.ok ? 'success' : 'error');
    render();
  }

  elements.list.addEventListener('click', handleClick);
  elements.details.addEventListener('click', handleClick);
  elements.details.addEventListener('change', handleChange);
  elements.details.addEventListener('submit', handleSubmit);
  elements.severity.addEventListener('change', handleChange);
  elements.acknowledgement.addEventListener('change', handleChange);

  render();

  return () => {
    destroyed = true;
    elements.list.removeEventListener('click', handleClick);
    elements.details.removeEventListener('click', handleClick);
    elements.details.removeEventListener('change', handleChange);
    elements.details.removeEventListener('submit', handleSubmit);
    elements.severity.removeEventListener('change', handleChange);
    elements.acknowledgement.removeEventListener('change', handleChange);
  };
}
