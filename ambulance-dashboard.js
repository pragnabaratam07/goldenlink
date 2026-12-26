import { AMBULANCE_STATUSES, DISPATCH_CENTER } from '../data/demo-dispatch.js';
import { DispatchService } from '../services/dispatch-service.js';
import { ensureLeafletLoaded } from '../services/hospital-map.js';
import { icon } from '../components/icons.js';
import { renderEmptyState, renderErrorState } from '../components/states.js';
import { showToast } from '../components/toast.js';

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDateTime(iso) {
  if (!iso) return 'Unknown';
  try {
    return new Date(iso).toLocaleString([], {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  } catch {
    return iso;
  }
}

function formatRelative(iso) {
  if (!iso) return 'Unknown';
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch {
    return iso;
  }
}

function priorityBadgeClass(priority) {
  if (priority === 'Critical') return 'badge--red';
  if (priority === 'High') return 'badge--amber';
  return 'badge--navy';
}

function statusBadgeClass(status) {
  if (status === 'Pending') return 'badge--red';
  if (status === 'Assigned') return 'badge--amber';
  if (status === 'Completed') return 'badge--teal';
  return 'badge--navy';
}

function ambulanceBadgeClass(status) {
  if (status === 'Available') return 'badge--teal';
  if (status === 'Dispatched' || status === 'En Route') return 'badge--amber';
  return 'badge--red';
}

function buildDirectionsUrl(incident, ambulance = null) {
  if (!incident?.coordinates) return null;
  const to = `${incident.coordinates.lat},${incident.coordinates.lng}`;
  if (ambulance && typeof ambulance.lat === 'number' && typeof ambulance.lng === 'number') {
    const from = `${ambulance.lat},${ambulance.lng}`;
    return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(`${from};${to}`)}`;
  }
  return `https://www.openstreetmap.org/?mlat=${incident.coordinates.lat}&mlon=${incident.coordinates.lng}#map=15/${incident.coordinates.lat}/${incident.coordinates.lng}`;
}

export function renderAmbulanceDashboardView() {
  const page = document.createElement('div');

  page.innerHTML = `
    <section class="page-hero">
      <div class="container page-hero__inner">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Ambulance Dashboard</span>
        </nav>

        <div class="page-hero__row">
          <div class="page-hero__heading">
            <div class="page-hero__icon" aria-hidden="true">${icon('ambulance', 'icon--lg')}</div>
            <div>
              <span class="badge badge--dark">
                <span class="status-dot status-dot--amber" aria-hidden="true"></span>
                DEMO DATA · 108 EMT Prototype Console
              </span>
              <h1 class="page-hero__title">Ambulance Dashboard</h1>
              <p class="page-hero__desc">
                Manage fictional demo emergency alerts, assign simulated ambulances, and track response statuses locally in your browser.
              </p>
            </div>
          </div>

          <a href="#/" class="btn btn--ghost-light btn--sm">
            ${icon('arrowLeft', 'icon--sm')}
            Back to Overview
          </a>
        </div>
      </div>
    </section>

    <div class="container module-content">
      <!-- Prototype & Non-Connection Warning -->
      <div class="alert alert--warning" role="alert">
        <span class="alert__icon">${icon('alertTriangle', 'icon--md')}</span>
        <div class="alert__content">
          <div class="alert__title">DEMO MODE — Not Connected to India's 108 Dispatch Network</div>
          All alerts, vehicles, registrations, and map coordinates on this dashboard are <strong>fictional DEMO DATA</strong> persisted only in browser <code>localStorage</code>.
          <strong>No actual ambulance is ever dispatched, no SMS is sent, and no emergency call is placed.</strong>
          For a real emergency in India, dial <strong>112</strong> or <strong>108</strong> immediately.
        </div>
      </div>

      <!-- Storage Error Slot (only shown if localStorage data was corrupted) -->
      <div data-el="error-slot" hidden></div>

      <!-- KPI Summary Cards -->
      <section class="ad-kpi-grid" aria-label="Demo dispatch summary metrics">
        <div class="ad-kpi-card">
          <div class="ad-kpi-card__top">
            <span class="ad-kpi-card__label">Total Demo Alerts</span>
            <span class="badge badge--navy">Demo</span>
          </div>
          <div class="ad-kpi-card__value" data-el="kpi-total">0</div>
          <span class="ad-kpi-card__hint">Fictional incident records</span>
        </div>

        <div class="ad-kpi-card ad-kpi-card--pending">
          <div class="ad-kpi-card__top">
            <span class="ad-kpi-card__label">Pending Alerts</span>
            <span class="ad-pending-pill" data-el="kpi-pending-badge" aria-label="Pending notification badge">0</span>
          </div>
          <div class="ad-kpi-card__value" data-el="kpi-pending">0</div>
          <span class="ad-kpi-card__hint">Awaiting demo unit assignment</span>
        </div>

        <div class="ad-kpi-card ad-kpi-card--assigned">
          <div class="ad-kpi-card__top">
            <span class="ad-kpi-card__label">Assigned Alerts</span>
            ${icon('clock', 'icon--sm')}
          </div>
          <div class="ad-kpi-card__value" data-el="kpi-assigned">0</div>
          <span class="ad-kpi-card__hint">Active simulated dispatches</span>
        </div>

        <div class="ad-kpi-card ad-kpi-card--completed">
          <div class="ad-kpi-card__top">
            <span class="ad-kpi-card__label">Completed Alerts</span>
            ${icon('checkCircle', 'icon--sm')}
          </div>
          <div class="ad-kpi-card__value" data-el="kpi-completed">0</div>
          <span class="ad-kpi-card__hint">Closed demo incidents</span>
        </div>

        <div class="ad-kpi-card ad-kpi-card--fleet">
          <div class="ad-kpi-card__top">
            <span class="ad-kpi-card__label">Available Demo Units</span>
            ${icon('ambulance', 'icon--sm')}
          </div>
          <div class="ad-kpi-card__value" data-el="kpi-available">0</div>
          <span class="ad-kpi-card__hint">Simulated fleet ready</span>
        </div>
      </section>

      <!-- Operator Controls & Filter Toolbar -->
      <section class="ad-toolbar" aria-label="Dispatch controls">
        <div class="ad-toolbar__left">
          <div class="segmented-control" role="group" aria-label="Filter alerts by status">
            <button type="button" class="segmented-control__btn" data-ad-filter="All" aria-pressed="true">All</button>
            <button type="button" class="segmented-control__btn" data-ad-filter="Pending" aria-pressed="false">Pending</button>
            <button type="button" class="segmented-control__btn" data-ad-filter="Assigned" aria-pressed="false">Assigned</button>
            <button type="button" class="segmented-control__btn" data-ad-filter="Completed" aria-pressed="false">Completed</button>
          </div>
          <span class="badge badge--red" data-el="pending-bell-badge" hidden>
            ${icon('bell', 'icon--sm')}
            <span data-el="pending-bell-text">0 pending</span>
          </span>
        </div>

        <div class="ad-toolbar__actions">
          <button type="button" class="btn btn--primary btn--sm" id="ad-generate-btn">
            ${icon('plus', 'icon--sm')}
            Generate Demo Alert
          </button>
          <button type="button" class="btn btn--outline btn--sm" id="ad-reset-btn">
            ${icon('refresh', 'icon--sm')}
            Reset Demo Data
          </button>
        </div>
      </section>

      <!-- Alerts Table + Interactive Dispatch Map -->
      <section class="ad-main-grid" aria-label="Emergency alerts and simulated dispatch map">
        <div class="card">
          <div class="card__header">
            <div>
              <h2 class="card__title">Emergency Alerts Queue (Demo Data)</h2>
              <p class="card__body">Select <strong>View Details</strong> to inspect reported fields, assign a demo unit, or close an incident.</p>
            </div>
            <span class="badge badge--amber">Simulated</span>
          </div>

          <div class="ad-table-wrap" data-el="alerts-slot"></div>
        </div>

        <div class="hf-map-card">
          <div class="hf-map-card__header">
            <span style="display: inline-flex; align-items: center; gap: 0.4rem;">
              ${icon('mapPin', 'icon--sm')}
              Simulated Dispatch Map (Leaflet &amp; OSM)
            </span>
            <span class="badge badge--navy" data-el="map-badge">Initializing…</span>
          </div>

          <div class="ad-map-container" id="ad-map-canvas">
            <div class="hf-map-fallback" data-el="map-fallback" hidden></div>
          </div>

          <div class="hf-map-legend" aria-label="Dispatch map marker legend">
            <span class="hf-legend-item"><span class="hf-legend-swatch" style="background: var(--red-500);"></span> Pending Demo Incident</span>
            <span class="hf-legend-item"><span class="hf-legend-swatch" style="background: var(--amber-500);"></span> Assigned Incident</span>
            <span class="hf-legend-item"><span class="hf-legend-swatch" style="background: var(--teal-600);"></span> Simulated Ambulance (Not Live GPS)</span>
          </div>
        </div>
      </section>

      <!-- Selected Incident Details + Demo Ambulance Fleet -->
      <section class="ad-bottom-grid" aria-label="Incident details and demo ambulance fleet">
        <div data-el="detail-slot"></div>

        <div class="card">
          <div class="card__header">
            <div>
              <h2 class="card__title">Demo Ambulance Fleet</h2>
              <p class="card__body">Fictional units with placeholder registrations. Positions are simulated — not live GPS tracking.</p>
            </div>
            <span class="badge badge--amber">DEMO FLEET</span>
          </div>

          <div class="ad-fleet-grid" data-el="fleet-slot"></div>
        </div>
      </section>
    </div>

    <!-- Accessible Confirmation Modal for Reset Demo Data -->
    <div class="cd-overlay" data-el="confirm-overlay" role="dialog" aria-modal="true" aria-labelledby="ad-confirm-title" hidden>
      <div class="cd-alert-dialog cd-alert-dialog--demo" style="max-width: 440px;">
        <div class="cd-alert-dialog__head cd-alert-dialog__head--demo">
          <span class="badge badge--amber">Confirm Reset</span>
          <h2 class="cd-alert-dialog__title" id="ad-confirm-title">Reset All Demo Dispatch Data?</h2>
          <p class="cd-alert-dialog__sub">
            This clears all generated alerts, assignments, and ambulance status changes and restores the default sample records in <code>localStorage</code>.
          </p>
        </div>
        <div class="cd-alert-dialog__body">
          <div class="emergency-action-grid">
            <button type="button" class="btn btn--outline" id="ad-confirm-cancel">Cancel</button>
            <button type="button" class="btn btn--emergency" id="ad-confirm-reset">Yes, Reset Demo Data</button>
          </div>
        </div>
      </div>
    </div>
  `;

  return page;
}

export function mountAmbulanceDashboardView(page) {
  const q = (sel) => page.querySelector(`[data-el="${sel}"]`);

  const generateBtn = page.querySelector('#ad-generate-btn');
  const resetBtn = page.querySelector('#ad-reset-btn');
  const filterButtons = Array.from(page.querySelectorAll('[data-ad-filter]'));
  const confirmOverlay = q('confirm-overlay');
  const confirmCancelBtn = page.querySelector('#ad-confirm-cancel');
  const confirmResetBtn = page.querySelector('#ad-confirm-reset');

  const errorSlot = q('error-slot');
  const alertsSlot = q('alerts-slot');
  const detailSlot = q('detail-slot');
  const fleetSlot = q('fleet-slot');
  const mapCanvas = page.querySelector('#ad-map-canvas');
  const mapFallback = q('map-fallback');
  const mapBadge = q('map-badge');

  const service = new DispatchService();
  let filterStatus = 'All';
  let selectedIncidentId = service.getSnapshot().incidents[0]?.id || null;

  let LRef = null;
  let map = null;
  let markerLayer = null;
  let destroyed = false;

  function setConfirmModal(open) {
    confirmOverlay.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) confirmCancelBtn.focus();
  }

  async function initMap() {
    mapBadge.className = 'badge badge--amber';
    mapBadge.textContent = 'Loading map…';
    try {
      const L = await ensureLeafletLoaded();
      if (destroyed) return;
      LRef = L;
      map = L.map(mapCanvas, { zoomControl: true, scrollWheelZoom: false })
        .setView([DISPATCH_CENTER.lat, DISPATCH_CENTER.lng], 12);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);

      markerLayer = L.layerGroup().addTo(map);
      mapFallback.hidden = true;
      mapBadge.className = 'badge badge--teal';
      mapBadge.textContent = 'Map Ready (Simulated Pins)';
      renderMapMarkers(service.getSnapshot());
      window.setTimeout(() => {
        if (map && !destroyed) map.invalidateSize();
      }, 150);
    } catch (err) {
      if (destroyed) return;
      mapBadge.className = 'badge badge--red';
      mapBadge.textContent = 'Map Unavailable';
      mapFallback.hidden = false;
      mapFallback.innerHTML = `
        <span style="color: var(--navy-700);">${icon('wifiOff', 'icon--lg')}</span>
        <strong style="color: var(--navy-900);">Dispatch map unavailable</strong>
        <p style="font-size: var(--text-xs); max-width: 300px; line-height: 1.5;">
          ${escapeHtml(err instanceof Error ? err.message : 'Unable to load Leaflet tiles.')}
          All table, assignment, and fleet controls still work offline.
        </p>
      `;
    }
  }

  function renderMapMarkers(snapshot) {
    if (!map || !LRef || !markerLayer || destroyed) return;
    markerLayer.clearLayers();
    const bounds = [];

    snapshot.incidents.forEach((inc) => {
      if (!inc.coordinates) return;
      const isSelected = inc.id === selectedIncidentId;
      const cls = inc.status === 'Assigned'
        ? 'ad-pin-inc--assigned'
        : inc.status === 'Completed'
          ? 'ad-pin-inc--completed'
          : '';
      const incIcon = LRef.divIcon({
        className: 'ad-pin-wrap',
        html: `<div class="ad-pin-inc ${cls} ${isSelected ? 'ad-pin-inc--selected' : ''}"><span>!</span></div>`,
        iconSize: [28, 34],
        iconAnchor: [14, 32],
        popupAnchor: [0, -30]
      });
      const marker = LRef.marker([inc.coordinates.lat, inc.coordinates.lng], { icon: incIcon })
        .bindPopup(`
          <div style="min-width:180px;">
            <strong>${escapeHtml(inc.id)} (DEMO INCIDENT)</strong><br>
            <span style="font-size:11px; color:#52637A;">${escapeHtml(inc.type)}</span><br>
            <span style="font-size:11px; font-weight:700;">Status: ${escapeHtml(inc.status)}</span>
          </div>
        `);
      marker.on('click', () => {
        selectedIncidentId = inc.id;
        renderAll();
      });
      marker.addTo(markerLayer);
      bounds.push([inc.coordinates.lat, inc.coordinates.lng]);
    });

    snapshot.ambulances.forEach((amb) => {
      const shortNum = amb.id.split('-').pop();
      const busy = amb.status !== 'Available';
      const ambIcon = LRef.divIcon({
        className: 'ad-amb-wrap',
        html: `<div class="ad-pin-amb ${busy ? 'ad-pin-amb--busy' : ''}">${escapeHtml(shortNum)}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });
      LRef.marker([amb.lat, amb.lng], { icon: ambIcon })
        .bindPopup(`
          <div style="min-width:180px;">
            <strong>${escapeHtml(amb.id)}</strong><br>
            <span style="font-size:11px; color:#0B7468; font-weight:700;">Simulated Location (Not Live GPS)</span><br>
            <span style="font-size:11px;">Status: ${escapeHtml(amb.status)}</span>
          </div>
        `)
        .addTo(markerLayer);
      bounds.push([amb.lat, amb.lng]);
    });

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 13 });
    }
  }

  function renderAll() {
    const snapshot = service.getSnapshot();
    const { stats, incidents, ambulances, loadError } = snapshot;

    // 1. Storage error panel
    if (loadError) {
      errorSlot.hidden = false;
      errorSlot.innerHTML = renderErrorState({
        title: 'Demo dispatch storage error',
        message: `${loadError} Click below to reset the demo dataset cleanly.`,
        retryLabel: 'Reset Demo Data',
        retryId: 'ad-error-reset-btn'
      });
      const errBtn = errorSlot.querySelector('#ad-error-reset-btn');
      if (errBtn) {
        errBtn.addEventListener('click', () => {
          service.resetDemoData();
          selectedIncidentId = service.getSnapshot().incidents[0]?.id || null;
          renderAll();
          showToast({ title: 'Demo data restored', message: 'Default sample incidents and fleet restored.', variant: 'info' });
        });
      }
    } else {
      errorSlot.hidden = true;
      errorSlot.innerHTML = '';
    }

    // 2. KPI Cards & Pending Notification Badge
    q('kpi-total').textContent = String(stats.total);
    q('kpi-pending').textContent = String(stats.pending);
    q('kpi-pending-badge').textContent = String(stats.pending);
    q('kpi-assigned').textContent = String(stats.assigned);
    q('kpi-completed').textContent = String(stats.completed);
    q('kpi-available').textContent = String(stats.availableAmbulances);

    const bellBadge = q('pending-bell-badge');
    if (stats.pending > 0) {
      bellBadge.hidden = false;
      q('pending-bell-text').textContent = `${stats.pending} pending`;
    } else {
      bellBadge.hidden = true;
    }

    // 3. Filter Pills
    filterButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.adFilter === filterStatus));
    });

    // 4. Alerts Table
    const filtered = filterStatus === 'All'
      ? incidents
      : incidents.filter((i) => i.status === filterStatus);

    if (filtered.length === 0) {
      alertsSlot.innerHTML = renderEmptyState({
        iconName: 'inbox',
        title: `No ${filterStatus === 'All' ? '' : `${filterStatus.toLowerCase()} `}demo alerts`,
        message: 'Generate a simulated demo alert or switch the status filter to inspect other fictional records.'
      });
    } else {
      alertsSlot.innerHTML = `
        <table class="ad-table">
          <thead>
            <tr>
              <th>Incident ID</th>
              <th>Type &amp; Location</th>
              <th>Received</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map((inc) => `
              <tr class="${inc.id === selectedIncidentId ? 'ad-row--selected' : ''}">
                <td><span class="ad-inc-id">${escapeHtml(inc.id)}</span></td>
                <td>
                  <span class="ad-inc-type">${escapeHtml(inc.type)}</span>
                  <span class="ad-inc-loc">${escapeHtml(inc.location || 'Unknown')}</span>
                </td>
                <td style="white-space: nowrap; font-size: var(--text-xs);">${formatRelative(inc.timeReceived)}</td>
                <td><span class="badge ${priorityBadgeClass(inc.priority)}">${escapeHtml(inc.priority)}</span></td>
                <td>
                  <span class="badge ${statusBadgeClass(inc.status)}">${escapeHtml(inc.status)}</span>
                  ${inc.assignedAmbulanceId ? `<div style="font-size: 0.7rem; font-family: var(--font-mono); color: var(--text-muted); margin-top: 2px;">${escapeHtml(inc.assignedAmbulanceId)}</div>` : ''}
                </td>
                <td>
                  <button type="button" class="btn ${inc.id === selectedIncidentId ? 'btn--navy' : 'btn--outline'} btn--sm" data-view-inc="${escapeHtml(inc.id)}">
                    View Details
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;

      alertsSlot.querySelectorAll('[data-view-inc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedIncidentId = btn.dataset.viewInc;
          renderAll();
        });
      });
    }

    // 5. Selected Incident Details
    renderDetails(incidents, ambulances);

    // 6. Ambulance Fleet Cards
    renderFleet(ambulances);

    // 7. Map Markers
    renderMapMarkers(snapshot);
  }

  function renderDetails(incidents, ambulances) {
    const inc = incidents.find((i) => i.id === selectedIncidentId);
    if (!inc) {
      detailSlot.innerHTML = renderEmptyState({
        iconName: 'clipboardPulse',
        title: 'Select an incident to view details',
        message: 'Choose any demo incident from the alerts queue or map to inspect reported information and assign a simulated ambulance.'
      });
      return;
    }

    const assignedAmb = inc.assignedAmbulanceId
      ? ambulances.find((a) => a.id === inc.assignedAmbulanceId) || null
      : null;

    const availableUnits = ambulances.filter((a) => a.status === 'Available' && !a.assignedIncidentId);
    const directionsUrl = buildDirectionsUrl(inc, assignedAmb);

    const coordsText = inc.coordinates
      ? `${inc.coordinates.lat.toFixed(5)}, ${inc.coordinates.lng.toFixed(5)}`
      : 'Unknown';

    const notesHtml = (inc.notes && inc.notes.length)
      ? inc.notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')
      : '<li>No status notes recorded yet.</li>';

    const canAssign = inc.status !== 'Completed' && !inc.assignedAmbulanceId && availableUnits.length > 0;

    detailSlot.innerHTML = `
      <article class="card" style="border-top: 4px solid var(--navy-900);">
        <div class="card__header">
          <div>
            <div style="display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.4rem;">
              <span class="badge badge--amber">DEMO INCIDENT (Fictional)</span>
              <span class="badge ${priorityBadgeClass(inc.priority)}">${escapeHtml(inc.priority)} Priority</span>
              <span class="badge ${statusBadgeClass(inc.status)}">${escapeHtml(inc.status)}</span>
            </div>
            <h2 class="card__title">${escapeHtml(inc.id)} — ${escapeHtml(inc.type)}</h2>
            <p class="card__body">Received: ${formatDateTime(inc.timeReceived)}</p>
          </div>
          ${directionsUrl ? `
            <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--outline btn--sm">
              ${icon('externalLink', 'icon--sm')}
              Directions (OSM)
            </a>
          ` : ''}
        </div>

        <div class="ad-detail-grid">
          <div class="hf-detail-box">
            <span class="hf-detail-box__label">Reported Location</span>
            <div class="hf-detail-box__value">${escapeHtml(inc.location || 'Unknown')}</div>
            <span style="font-size: var(--text-xs); font-family: var(--font-mono); color: var(--text-muted);">GPS: ${escapeHtml(coordsText)}</span>
          </div>

          <div class="hf-detail-box">
            <span class="hf-detail-box__label">Crash Severity</span>
            <div class="hf-detail-box__value">${escapeHtml(inc.severity || 'Unknown')}</div>
          </div>

          <div class="hf-detail-box">
            <span class="hf-detail-box__label">Affected People</span>
            <div class="hf-detail-box__value">${inc.affectedCount !== null && inc.affectedCount !== undefined ? escapeHtml(inc.affectedCount) : 'Unknown'}</div>
          </div>

          <div class="hf-detail-box">
            <span class="hf-detail-box__label">Assigned Demo Unit</span>
            <div class="hf-detail-box__value">${assignedAmb ? `${escapeHtml(assignedAmb.id)} (${escapeHtml(assignedAmb.status)})` : 'Unassigned'}</div>
          </div>
        </div>

        <div class="hf-detail-box">
          <span class="hf-detail-box__label">First-Aid Triage Summary</span>
          <div class="hf-detail-box__value" style="font-weight: 500;">${escapeHtml(inc.triageSummary || 'Unknown — No triage summary attached.')}</div>
        </div>

        <div class="hf-detail-box">
          <span class="hf-detail-box__label">Hospital Recommendation (Hospital Finder)</span>
          <div class="hf-detail-box__value" style="font-weight: 500;">${escapeHtml(inc.hospitalRecommendation || 'Unknown — No hospital selected yet.')}</div>
        </div>

        ${inc.status !== 'Completed' ? `
          <div class="ad-assign-bar">
            ${inc.assignedAmbulanceId ? `
              <span style="font-size: var(--text-sm); color: var(--navy-900); flex: 1;">
                Assigned to <strong>${escapeHtml(inc.assignedAmbulanceId)}</strong> (simulated stage: <strong>${escapeHtml(inc.dispatchStage || 'Dispatched')}</strong>).
              </span>
            ` : availableUnits.length > 0 ? `
              <select class="ad-select" id="ad-assign-select" aria-label="Select available demo ambulance">
                ${availableUnits.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.id)} — ${escapeHtml(a.type)}</option>`).join('')}
              </select>
              <button type="button" class="btn btn--primary" id="ad-assign-btn" ${canAssign ? '' : 'disabled'}>
                ${icon('ambulance', 'icon--sm')}
                Assign Demo Ambulance
              </button>
            ` : `
              <span style="font-size: var(--text-sm); color: var(--red-700); flex: 1;">
                No demo ambulances are currently Available. Mark a unit Available or complete an active incident first.
              </span>
            `}

            <button type="button" class="btn btn--navy btn--sm" id="ad-complete-btn">
              ${icon('checkCircle', 'icon--sm')}
              Mark Completed
            </button>
          </div>
        ` : `
          <div class="alert alert--info" role="status">
            <span class="alert__icon">${icon('checkCircle', 'icon--md')}</span>
            <div class="alert__content">
              <div class="alert__title">Demo Incident Completed</div>
              Closed at ${formatDateTime(inc.completedAt)}. Any previously assigned unit was returned to Available.
            </div>
          </div>
        `}

        <div>
          <span class="hf-detail-box__label" style="display: block; margin-bottom: 0.45rem;">Dispatch Activity Log (Simulated)</span>
          <ul class="ad-notes-list">${notesHtml}</ul>
        </div>
      </article>
    `;

    const assignBtn = detailSlot.querySelector('#ad-assign-btn');
    const assignSelect = detailSlot.querySelector('#ad-assign-select');
    if (assignBtn && assignSelect) {
      assignBtn.addEventListener('click', () => {
        const res = service.assignAmbulance(inc.id, assignSelect.value);
        if (res.ok) {
          showToast({
            title: 'Demo ambulance assigned',
            message: `${res.ambulance.id} assigned to ${res.incident.id} (Dispatched — simulated only).`,
            variant: 'info'
          });
          renderAll();
        } else {
          showToast({ title: 'Assignment blocked', message: res.error, variant: 'error' });
        }
      });
    }

    const completeBtn = detailSlot.querySelector('#ad-complete-btn');
    if (completeBtn) {
      completeBtn.addEventListener('click', () => {
        const res = service.completeIncident(inc.id);
        if (res.ok) {
          showToast({
            title: 'Incident completed (demo)',
            message: res.releasedAmbulance
              ? `${res.incident.id} closed. ${res.releasedAmbulance} returned to Available.`
              : `${res.incident.id} marked Completed.`,
            variant: 'info'
          });
          renderAll();
        } else {
          showToast({ title: 'Action failed', message: res.error, variant: 'error' });
        }
      });
    }
  }

  function renderFleet(ambulances) {
    if (!ambulances.length) {
      fleetSlot.innerHTML = renderEmptyState({
        iconName: 'ambulance',
        title: 'No demo ambulances loaded',
        message: 'Click "Reset Demo Data" to restore the sample fleet.'
      });
      return;
    }

    fleetSlot.innerHTML = ambulances.map((amb) => {
      const busy = amb.status !== 'Available';
      return `
        <div class="ad-fleet-card ${busy ? 'ad-fleet-card--busy' : ''}">
          <div class="ad-fleet-card__top">
            <div>
              <div class="ad-fleet-card__id">${escapeHtml(amb.id)}</div>
              <div class="ad-fleet-card__reg">${escapeHtml(amb.registration)} · ${escapeHtml(amb.type)}</div>
            </div>
            <span class="badge ${ambulanceBadgeClass(amb.status)}">${escapeHtml(amb.status)}</span>
          </div>

          <div style="font-size: var(--text-xs); color: var(--text-secondary);">
            ${icon('mapPin', 'icon--sm')}
            <strong>${escapeHtml(amb.currentLocation)}</strong>
            <span style="font-family: var(--font-mono); color: var(--text-muted);"> (${amb.lat.toFixed(4)}, ${amb.lng.toFixed(4)} — Simulated)</span>
          </div>

          <div class="ad-fleet-card__bottom">
            <span style="font-size: var(--text-xs); color: var(--text-muted);">
              Assigned: <strong style="font-family: var(--font-mono); color: var(--navy-900);">${amb.assignedIncidentId ? escapeHtml(amb.assignedIncidentId) : 'None'}</strong>
            </span>

            <label style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: var(--text-xs); font-weight: 600; color: var(--text-muted);">
              <span>Status:</span>
              <select class="ad-select ad-select--compact" data-amb-status="${escapeHtml(amb.id)}" aria-label="Change status for ${escapeHtml(amb.id)}">
                ${AMBULANCE_STATUSES.map((st) => `<option value="${st}" ${st === amb.status ? 'selected' : ''}>${st}</option>`).join('')}
              </select>
            </label>
          </div>
        </div>
      `;
    }).join('');

    fleetSlot.querySelectorAll('[data-amb-status]').forEach((select) => {
      select.addEventListener('change', (e) => {
        const ambId = select.dataset.ambStatus;
        const nextStatus = e.target.value;
        const res = service.updateAmbulanceStatus(ambId, nextStatus);
        if (res.ok) {
          showToast({
            title: 'Fleet status updated (demo)',
            message: res.released
              ? `${ambId} set to Available. Linked incident returned to Pending.`
              : `${ambId} status updated to ${nextStatus} (simulated).`,
            variant: 'info'
          });
          renderAll();
        } else {
          showToast({ title: 'Update failed', message: res.error, variant: 'error' });
        }
      });
    });
  }

  // Event Bindings
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterStatus = btn.dataset.adFilter;
      renderAll();
    });
  });

  generateBtn.addEventListener('click', () => {
    const newInc = service.generateDemoAlert();
    selectedIncidentId = newInc.id;
    filterStatus = 'All';
    renderAll();
    showToast({
      title: 'Demo alert generated',
      message: `${newInc.id} added as Pending (simulated — not a real emergency).`,
      variant: 'warning'
    });
  });

  resetBtn.addEventListener('click', () => setConfirmModal(true));
  confirmCancelBtn.addEventListener('click', () => setConfirmModal(false));
  confirmResetBtn.addEventListener('click', () => {
    service.resetDemoData();
    selectedIncidentId = service.getSnapshot().incidents[0]?.id || null;
    filterStatus = 'All';
    setConfirmModal(false);
    renderAll();
    showToast({
      title: 'Demo data reset',
      message: 'Restored default fictional incidents and demo ambulance fleet.',
      variant: 'info'
    });
  });

  const handleEsc = (e) => {
    if (e.key === 'Escape' && !confirmOverlay.hidden) {
      setConfirmModal(false);
    }
  };
  document.addEventListener('keydown', handleEsc);

  // Initial Render + Map Init
  renderAll();
  initMap();

  // Automatic cleanup when leaving route
  return () => {
    destroyed = true;
    document.body.style.overflow = '';
    document.removeEventListener('keydown', handleEsc);
    if (map) {
      try {
        map.remove();
      } catch {
        // Ignore teardown errors
      }
      map = null;
    }
    markerLayer = null;
    LRef = null;
  };
}
