import {
  CAPABILITY_DEFS,
  DEMO_REFERENCE_CENTER,
  buildDemoHospitals
} from '../data/demo-hospitals.js';
import {
  geocodeLocation,
  fetchNearbyHospitals,
  fetchEstimatedTravelTime,
  rankHospitals
} from '../services/hospital-service.js';
import { HospitalMapController } from '../services/hospital-map.js';
import { storage } from '../core/storage.js';
import { icon } from '../components/icons.js';
import { renderLoadingState, renderEmptyState, renderErrorState } from '../components/states.js';
import { showToast } from '../components/toast.js';

const LAST_QUERY_KEY = 'last_hospital_search_query';

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTime(iso) {
  if (!iso) return 'Not retrieved yet';
  try {
    return new Date(iso).toLocaleString([], {
      dateStyle: 'medium',
      timeStyle: 'medium'
    });
  } catch {
    return iso;
  }
}

function buildDirectionsUrl(center, hospital) {
  const to = `${hospital.lat},${hospital.lng}`;
  if (center && typeof center.lat === 'number' && typeof center.lng === 'number') {
    const from = `${center.lat},${center.lng}`;
    return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(`${from};${to}`)}`;
  }
  return `https://www.openstreetmap.org/?mlat=${hospital.lat}&mlon=${hospital.lng}#map=16/${hospital.lat}/${hospital.lng}`;
}

export function renderHospitalFinderView() {
  const page = document.createElement('div');
  const savedQuery = storage.get(LAST_QUERY_KEY, '');

  const filterChipsHtml = CAPABILITY_DEFS.map((cap) => `
    <button
      type="button"
      class="hf-chip"
      data-hf-cap="${cap.id}"
      aria-pressed="false"
    >
      ${cap.label}
    </button>
  `).join('');

  page.innerHTML = `
    <section class="page-hero">
      <div class="container page-hero__inner">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Hospital Finder</span>
        </nav>

        <div class="page-hero__row">
          <div class="page-hero__heading">
            <div class="page-hero__icon" aria-hidden="true">${icon('hospital', 'icon--lg')}</div>
            <div>
              <span class="badge badge--teal-dark">Stage 03 · Smart Hospital Matching</span>
              <h1 class="page-hero__title">Hospital Finder</h1>
              <p class="page-hero__desc">
                Search nearby hospitals with OpenStreetMap &amp; Leaflet, filter by required trauma capabilities, and inspect transparent suitability rankings.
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
      <!-- Persistent Emergency Warning Banner -->
      <section class="fa-call-banner" role="region" aria-label="Emergency call warning">
        <div class="fa-call-banner__text">
          <span class="fa-call-banner__icon" aria-hidden="true">${icon('phone', 'icon--lg')}</span>
          <div>
            <div class="fa-call-banner__title">Do Not Delay Emergency Care While Searching</div>
            <p class="fa-call-banner__sub">
              Real-time hospital beds, ICU capacity, and doctor availability are <strong>NOT</strong> connected.
              Call <strong>112</strong> or <strong>108</strong> immediately for a real road emergency.
            </p>
          </div>
        </div>

        <div class="fa-call-banner__actions">
          <a href="tel:112" class="fa-dial-btn" aria-label="Call 112 Emergency">
            ${icon('phone', 'icon--sm')}
            <span><span class="fa-dial-btn__num">112</span> · Emergency</span>
          </a>
          <a href="tel:108" class="fa-dial-btn fa-dial-btn--secondary" aria-label="Call 108 Ambulance">
            ${icon('ambulance', 'icon--sm')}
            <span><span class="fa-dial-btn__num">108</span> · Ambulance</span>
          </a>
        </div>
      </section>

      <!-- Offline Banner -->
      <div class="hf-offline-banner" data-el="offline-banner" role="alert" hidden>
        ${icon('wifiOff', 'icon--md')}
        <div>
          <strong>You are offline.</strong> Live OpenStreetMap search, map tiles, and routing are unavailable.
          You can still turn on <strong>Demo Mode</strong> to explore sample capability filtering and ranking.
        </div>
      </div>

      <!-- Search, GPS, Demo Mode & Capability Filters -->
      <section class="hf-controls-card" aria-label="Hospital search and filters">
        <div class="hf-search-row">
          <form class="hf-search-form" id="hf-search-form" novalidate>
            <div class="hf-search-input-wrap">
              ${icon('search', 'icon--sm')}
              <input
                type="search"
                id="hf-search-input"
                class="hf-search-input"
                placeholder="Search city, area, or landmark (e.g., Hyderabad, Bhubaneswar, Bengaluru)"
                value="${escapeHtml(savedQuery)}"
                aria-label="Search city, area, or location"
              >
            </div>
            <select id="hf-radius-select" class="hf-radius-select" aria-label="Search radius">
              <option value="5000">5 km</option>
              <option value="8000" selected>8 km</option>
              <option value="15000">15 km</option>
              <option value="25000">25 km</option>
            </select>
            <button type="submit" class="btn btn--navy" id="hf-search-btn">
              Search
            </button>
          </form>

          <div class="hf-quick-actions">
            <button type="button" class="btn btn--primary" id="hf-gps-btn">
              ${icon('navigation', 'icon--sm')}
              Use My GPS
            </button>
            <button type="button" class="btn btn--outline hf-mode-btn" id="hf-demo-btn" aria-pressed="false">
              ${icon('database', 'icon--sm')}
              Demo Mode
            </button>
          </div>
        </div>

        <div class="hf-filters-row">
          <div class="hf-filters-head">
            <span class="hf-filters-label">${icon('filter', 'icon--sm')} Required Capability Filters</span>
            <label class="fa-auto-toggle">
              <input type="checkbox" id="hf-verified-only">
              <span>Show verified matches only</span>
            </label>
          </div>
          <div class="hf-chip-group" role="group" aria-label="Hospital capability filters">
            ${filterChipsHtml}
            <button type="button" class="btn btn--outline btn--sm" id="hf-clear-filters-btn" hidden>
              Clear Filters
            </button>
          </div>
          <p style="font-size: var(--text-xs); color: var(--text-muted);">
            OpenStreetMap rarely tags ICU, CT scan, blood bank, or neurosurgery data. Missing tags are always shown as <strong>Unknown / Not Verified</strong> — never assumed available.
          </p>
        </div>
      </section>

      <!-- Active Data Source & Retrieval Time Strip -->
      <div class="hf-meta-bar" data-el="meta-bar" role="status" aria-live="polite">
        <div class="hf-meta-bar__group">
          <span class="badge badge--navy" data-el="source-badge">No data loaded</span>
          <span data-el="location-label">Search a location, use GPS, or enable Demo Mode.</span>
        </div>
        <div class="hf-meta-bar__group">
          <span>Last retrieved: <strong data-el="retrieved-at">Not retrieved yet</strong></span>
        </div>
      </div>

      <!-- Demo Mode Transparency Banner -->
      <div class="alert alert--warning" data-el="demo-banner" role="note" hidden>
        <span class="alert__icon">${icon('alertTriangle', 'icon--md')}</span>
        <div class="alert__content">
          <div class="alert__title">DEMO MODE ACTIVE — Sample Hospital Records Only</div>
          The facilities shown below are <strong>fictional sample entries</strong> designed solely to demonstrate capability filtering and smart suitability ranking.
          They are <strong>not real hospitals</strong> and do not confirm live availability.
        </div>
      </div>

      <!-- Interactive Map + Ranked Suitability List -->
      <section class="hf-main-grid" aria-label="Hospital map and suitability rankings">
        <!-- Map Panel -->
        <div class="hf-map-card">
          <div class="hf-map-card__header">
            <span style="display: inline-flex; align-items: center; gap: 0.4rem;">
              ${icon('mapPin', 'icon--sm')}
              Interactive Map (Leaflet &amp; OpenStreetMap)
            </span>
            <span data-el="map-status-badge" class="badge badge--navy">Initializing…</span>
          </div>

          <div class="hf-map-container" id="hf-map-canvas">
            <div class="hf-map-fallback" data-el="map-fallback" hidden></div>
          </div>

          <div class="hf-map-legend" aria-label="Map marker legend">
            <span class="hf-legend-item"><span class="hf-legend-swatch" style="background: var(--red-500);"></span> Selected / Search Location</span>
            <span class="hf-legend-item"><span class="hf-legend-swatch" style="background: var(--teal-600);"></span> Strong Match</span>
            <span class="hf-legend-item"><span class="hf-legend-swatch" style="background: var(--navy-700);"></span> Partial Match</span>
            <span class="hf-legend-item"><span class="hf-legend-swatch" style="background: #64748B;"></span> Unverified Tags</span>
          </div>
        </div>

        <!-- Ranked List Panel -->
        <div class="hf-list-panel">
          <div class="hf-list-header">
            <h2>Smart Suitability Ranking</h2>
            <span class="badge badge--navy" data-el="result-count">0 shown</span>
          </div>
          <p style="font-size: var(--text-xs); color: var(--text-muted); margin-top: -0.35rem;">
            Ranked by verified capabilities, emergency dept evidence, and distance — never distance alone.
          </p>

          <div class="hf-list-scroll" data-el="list-slot"></div>
        </div>
      </section>

      <!-- Selected Hospital Details Panel -->
      <section data-el="detail-slot" aria-label="Selected hospital details"></section>
    </div>
  `;

  return page;
}

export function mountHospitalFinderView(page) {
  const q = (sel) => page.querySelector(`[data-el="${sel}"]`);

  const searchForm = page.querySelector('#hf-search-form');
  const searchInput = page.querySelector('#hf-search-input');
  const radiusSelect = page.querySelector('#hf-radius-select');
  const searchBtn = page.querySelector('#hf-search-btn');
  const gpsBtn = page.querySelector('#hf-gps-btn');
  const demoBtn = page.querySelector('#hf-demo-btn');
  const verifiedOnlyCheckbox = page.querySelector('#hf-verified-only');
  const clearFiltersBtn = page.querySelector('#hf-clear-filters-btn');
  const capButtons = Array.from(page.querySelectorAll('[data-hf-cap]'));
  const mapCanvas = page.querySelector('#hf-map-canvas');
  const mapFallback = q('map-fallback');
  const mapStatusBadge = q('map-status-badge');
  const offlineBanner = q('offline-banner');
  const demoBanner = q('demo-banner');
  const sourceBadge = q('source-badge');
  const locationLabel = q('location-label');
  const retrievedAtEl = q('retrieved-at');
  const resultCountEl = q('result-count');
  const listSlot = q('list-slot');
  const detailSlot = q('detail-slot');

  const capLabelMap = Object.fromEntries(CAPABILITY_DEFS.map((c) => [c.id, c.label]));

  const state = {
    mode: 'idle',            // idle | live | demo
    loading: false,
    error: null,
    center: null,            // { lat, lng, label }
    rawHospitals: [],
    rankedHospitals: [],
    selectedId: null,
    requiredCaps: [],
    verifiedOnly: false,
    retrievedAt: null,
    mapReady: false,
    mapError: null,
    travelLoadingId: null
  };

  let activeAbortController = null;
  let routeAbortController = null;

  const mapController = new HospitalMapController(mapCanvas, {
    onSelectHospital: (id) => {
      selectHospital(id, { focusMap: false });
    }
  });

  function updateConnectivityUi() {
    offlineBanner.hidden = navigator.onLine;
  }

  function showMapFallback(title, message, showDemoAction = true) {
    mapFallback.hidden = false;
    mapFallback.innerHTML = `
      <span style="color: var(--navy-700);">${icon('wifiOff', 'icon--lg')}</span>
      <strong style="color: var(--navy-900); font-size: 0.95rem;">${escapeHtml(title)}</strong>
      <p style="font-size: var(--text-xs); max-width: 340px; line-height: 1.5;">${escapeHtml(message)}</p>
      ${showDemoAction ? '<button type="button" class="btn btn--outline btn--sm" data-fallback-demo>Open Demo Mode</button>' : ''}
    `;
    const btn = mapFallback.querySelector('[data-fallback-demo]');
    if (btn) btn.addEventListener('click', () => activateDemoMode());
  }

  async function ensureMapInitialized(center) {
    if (state.mapReady) return true;
    mapStatusBadge.className = 'badge badge--amber';
    mapStatusBadge.textContent = 'Loading map…';
    try {
      const ok = await mapController.init(center || DEMO_REFERENCE_CENTER, 12);
      if (ok) {
        state.mapReady = true;
        state.mapError = null;
        mapFallback.hidden = true;
        mapStatusBadge.className = 'badge badge--teal';
        mapStatusBadge.textContent = 'Map Ready';
        return true;
      }
      return false;
    } catch (err) {
      state.mapReady = false;
      state.mapError = err instanceof Error ? err.message : 'Unable to load Leaflet map.';
      mapStatusBadge.className = 'badge badge--red';
      mapStatusBadge.textContent = 'Map Unavailable';
      showMapFallback('Interactive map unavailable', state.mapError, true);
      return false;
    }
  }

  function recomputeAndRender() {
    if (state.center && state.rawHospitals.length > 0) {
      state.rankedHospitals = rankHospitals(
        state.rawHospitals,
        state.center,
        state.requiredCaps,
        { verifiedOnly: state.verifiedOnly }
      );
      if (state.selectedId && !state.rankedHospitals.some((h) => h.id === state.selectedId)) {
        state.selectedId = null;
      }
    } else {
      state.rankedHospitals = [];
      state.selectedId = null;
    }

    // Update control pills
    capButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(state.requiredCaps.includes(btn.dataset.hfCap)));
    });
    clearFiltersBtn.hidden = state.requiredCaps.length === 0 && !state.verifiedOnly;
    demoBtn.setAttribute('aria-pressed', String(state.mode === 'demo'));
    demoBanner.hidden = state.mode !== 'demo';

    // Update meta bar
    if (state.mode === 'demo') {
      sourceBadge.className = 'badge badge--amber';
      sourceBadge.textContent = 'DEMO SAMPLE DATA';
    } else if (state.mode === 'live') {
      sourceBadge.className = 'badge badge--teal';
      sourceBadge.textContent = 'Live OpenStreetMap';
    } else {
      sourceBadge.className = 'badge badge--navy';
      sourceBadge.textContent = 'No data loaded';
    }
    locationLabel.textContent = state.center
      ? state.center.label
      : 'Search a location, use GPS, or enable Demo Mode.';
    retrievedAtEl.textContent = formatTime(state.retrievedAt);
    resultCountEl.textContent = `${state.rankedHospitals.length} shown`;

    renderList();
    renderDetails();

    if (state.mapReady && state.center) {
      mapController.renderMarkers({
        center: state.center,
        hospitals: state.rankedHospitals,
        selectedId: state.selectedId,
        centerLabel: state.center.label
      });
    }
  }

  function renderList() {
    if (state.loading) {
      listSlot.innerHTML = renderLoadingState({
        title: 'Searching OpenStreetMap hospitals…',
        message: 'Fetching nearby hospital records via Overpass API and computing capability-based rankings.'
      });
      return;
    }

    if (state.error) {
      listSlot.innerHTML = renderErrorState({
        title: 'Unable to retrieve hospital data',
        message: state.error,
        retryLabel: 'Use Demo Mode',
        retryId: 'hf-error-demo-btn'
      });
      const retryBtn = listSlot.querySelector('#hf-error-demo-btn');
      if (retryBtn) retryBtn.addEventListener('click', () => activateDemoMode());
      return;
    }

    if (state.mode === 'idle') {
      listSlot.innerHTML = renderEmptyState({
        iconName: 'hospital',
        title: 'Choose a location to find hospitals',
        message: 'Search a city or area, click "Use My GPS", or turn on Demo Mode to explore capability filtering and transparent smart matching.',
        actionLabel: 'Open Demo Mode',
        actionId: 'hf-empty-demo-btn'
      });
      const demoTrigger = listSlot.querySelector('#hf-empty-demo-btn');
      if (demoTrigger) demoTrigger.addEventListener('click', () => activateDemoMode());
      return;
    }

    if (state.rankedHospitals.length === 0) {
      const filteredOut = state.rawHospitals.length > 0 && state.verifiedOnly;
      listSlot.innerHTML = renderEmptyState({
        iconName: 'search',
        title: filteredOut ? 'No hospitals match all verified filters' : 'No hospitals found in this radius',
        message: filteredOut
          ? 'OpenStreetMap lacks verified tags for many specialist facilities. Uncheck "Show verified matches only" or clear filters to inspect facilities marked Unknown / Not Verified.'
          : 'Try increasing the search radius, searching a broader city name, or testing the ranking workflow in Demo Mode.',
        actionLabel: filteredOut ? 'Clear Filters' : 'Open Demo Mode',
        actionId: filteredOut ? 'hf-empty-clear-btn' : 'hf-empty-demo-btn'
      });
      const clearBtn = listSlot.querySelector('#hf-empty-clear-btn');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          state.requiredCaps = [];
          state.verifiedOnly = false;
          verifiedOnlyCheckbox.checked = false;
          recomputeAndRender();
        });
      }
      const demoTrigger = listSlot.querySelector('#hf-empty-demo-btn');
      if (demoTrigger) demoTrigger.addEventListener('click', () => activateDemoMode());
      return;
    }

    listSlot.innerHTML = state.rankedHospitals.map((h, idx) => {
      const isSelected = h.id === state.selectedId;
      const tierClass = h.matchTier === 'strong'
        ? 'hf-item--strong'
        : h.matchTier === 'partial'
          ? 'hf-item--partial'
          : h.matchTier === 'mismatch'
            ? 'hf-item--mismatch'
            : '';

      const badges = [];
      if (h.isDemo) badges.push('<span class="badge badge--amber">DEMO SAMPLE</span>');
      else badges.push('<span class="badge badge--navy">OSM</span>');

      if (h.verifiedList.length > 0) {
        badges.push(`<span class="badge badge--teal">${h.verifiedList.length} Verified</span>`);
      }
      if (h.unknownList.length > 0) {
        badges.push(`<span class="badge badge--amber">${h.unknownList.length} Unknown</span>`);
      }

      const travelMeta = h.travelTimeMin !== null
        ? `<span>Est. drive: ${h.travelTimeMin} min</span>`
        : '<span>Drive ETA: Unavailable</span>';

      return `
        <button
          type="button"
          class="hf-item ${tierClass} ${isSelected ? 'hf-item--selected' : ''}"
          data-hf-select="${escapeHtml(h.id)}"
          aria-pressed="${isSelected}"
        >
          <div class="hf-item__top">
            <div>
              <span class="hf-item__rank">Rank #${idx + 1} · ${escapeHtml(h.facilityType)}</span>
              <div class="hf-item__name">${escapeHtml(h.name)}</div>
            </div>
            <span class="hf-score-pill" title="Suitability score (0–100)">${h.suitabilityScore}/100</span>
          </div>
          <div class="hf-item__meta">
            <span><strong>${h.distanceKm.toFixed(1)} km</strong> away</span>
            ${travelMeta}
          </div>
          <div class="hf-item__reason">${escapeHtml(h.reasons[0] || '')}</div>
          <div class="hf-item__tags">${badges.join('')}</div>
        </button>
      `;
    }).join('');

    listSlot.querySelectorAll('[data-hf-select]').forEach((btn) => {
      btn.addEventListener('click', () => selectHospital(btn.dataset.hfSelect, { focusMap: true }));
    });
  }

  function renderDetails() {
    if (!state.selectedId) {
      if (state.rankedHospitals.length > 0) {
        detailSlot.innerHTML = renderEmptyState({
          iconName: 'mapPin',
          title: 'Select a hospital to inspect details',
          message: 'Click any marker on the map or any card in the ranked list to view contact info, verified vs unknown capabilities, ranking reasons, and OpenStreetMap directions.'
        });
      } else {
        detailSlot.innerHTML = '';
      }
      return;
    }

    const h = state.rankedHospitals.find((item) => item.id === state.selectedId);
    if (!h) {
      detailSlot.innerHTML = '';
      return;
    }

    const verifiedTags = h.verifiedList.length
      ? h.verifiedList.map((id) => `<span class="badge badge--teal">${icon('checkCircle', 'icon--sm')} ${capLabelMap[id]}</span>`).join('')
      : '<span style="font-size: var(--text-xs); color: var(--text-muted);">None verified in this dataset.</span>';

    const unknownTags = h.unknownList.length
      ? h.unknownList.map((id) => `<span class="badge badge--amber">${capLabelMap[id]} — Unknown</span>`).join('')
      : '<span style="font-size: var(--text-xs); color: var(--text-muted);">No unknown capabilities.</span>';

    const unavailableHtml = h.unavailableList.length
      ? `
        <div class="alert alert--error" role="note">
          <span class="alert__icon">${icon('alertTriangle', 'icon--md')}</span>
          <div class="alert__content">
            <div class="alert__title">Marked Unavailable (${h.isDemo ? 'Demo Sample' : 'OSM Tag'})</div>
            ${h.unavailableList.map((id) => capLabelMap[id]).join(', ')}
          </div>
        </div>
      `
      : '';

    const contactHtml = h.phone
      ? `<a href="tel:${escapeHtml(h.phone.replace(/[^\d+]/g, ''))}" style="font-weight: 700;">${escapeHtml(h.phone)}</a>`
      : (h.isDemo
          ? '<span style="color: var(--text-muted);">None — Demo sample record (not a real hospital)</span>'
          : '<span style="color: var(--text-muted);">Not listed on OpenStreetMap</span>');

    const travelText = h.travelTimeMin !== null
      ? `${h.travelTimeMin} min est. drive (~${h.roadDistanceKm ?? h.distanceKm.toFixed(1)} km road, ${h.travelTimeSource})`
      : (state.travelLoadingId === h.id
          ? 'Checking optional OSRM routing…'
          : (h.isDemo ? 'Unavailable in Demo Mode (straight-line distance only)' : 'Unavailable (no live routing response)'));

    const reasonsHtml = h.reasons
      .map((reason) => `<li>${icon('checkCircle', 'icon--sm')}<span>${escapeHtml(reason)}</span></li>`)
      .join('');

    const directionsUrl = buildDirectionsUrl(state.center, h);

    detailSlot.innerHTML = `
      <article class="hf-detail-card">
        <div class="hf-detail-head">
          <div>
            <div style="display: flex; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 0.45rem;">
              <span class="badge ${h.isDemo ? 'badge--amber' : 'badge--teal'}">${escapeHtml(h.sourceLabel)}</span>
              <span class="badge badge--navy">Suitability Score: ${h.suitabilityScore}/100</span>
            </div>
            <h2 class="hf-detail-title">${escapeHtml(h.name)}</h2>
            <p class="hf-detail-sub">${escapeHtml(h.facilityType)} · Retrieved ${formatTime(h.retrievedAt)}</p>
          </div>

          <a
            href="${directionsUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn--primary"
          >
            ${icon('externalLink', 'icon--sm')}
            Open Directions (OSM)
          </a>
        </div>

        ${h.isDemo ? `
          <div class="alert alert--warning" role="note">
            <span class="alert__icon">${icon('info', 'icon--md')}</span>
            <div class="alert__content">
              <div class="alert__title">Fictional Sample Record</div>
              ${escapeHtml(h.demoNote || 'Used only for demonstrating capability-based matching.')} Never rely on this entry in a real emergency.
            </div>
          </div>
        ` : ''}

        <div class="hf-detail-grid">
          <div class="hf-detail-box">
            <span class="hf-detail-box__label">Location &amp; Address</span>
            <div class="hf-detail-box__value">${escapeHtml(h.address || 'Address not listed in OpenStreetMap')}</div>
            <span style="font-size: var(--text-xs); font-family: var(--font-mono); color: var(--text-muted);">${h.lat.toFixed(5)}, ${h.lng.toFixed(5)}</span>
          </div>

          <div class="hf-detail-box">
            <span class="hf-detail-box__label">Distance &amp; Travel Estimate</span>
            <div class="hf-detail-box__value">${h.distanceKm.toFixed(1)} km (straight-line)</div>
            <span style="font-size: var(--text-xs); color: var(--text-muted);">${escapeHtml(travelText)}</span>
          </div>

          <div class="hf-detail-box">
            <span class="hf-detail-box__label">Available Contact Details</span>
            <div class="hf-detail-box__value">${contactHtml}</div>
            ${h.openingHours ? `<span style="font-size: var(--text-xs); color: var(--text-muted);">Hours (OSM): ${escapeHtml(h.openingHours)}</span>` : ''}
          </div>
        </div>

        <div class="hf-cap-columns">
          <div class="hf-cap-group hf-cap-group--verified">
            <h3>Verified Facilities (${h.verifiedList.length})</h3>
            <div class="hf-cap-list">${verifiedTags}</div>
          </div>

          <div class="hf-cap-group hf-cap-group--unknown">
            <h3>Unknown / Not Verified (${h.unknownList.length})</h3>
            <div class="hf-cap-list">${unknownTags}</div>
          </div>
        </div>

        ${unavailableHtml}

        <div class="hf-detail-box">
          <span class="hf-detail-box__label">Why This Facility Was Ranked Here</span>
          <ul class="hf-reasons-list">${reasonsHtml}</ul>
        </div>

        <p style="font-size: var(--text-xs); color: var(--text-muted); line-height: 1.5;">
          <strong>Important:</strong> This prototype does <strong>not</strong> confirm real-time beds, ICU capacity, specialist doctors, or emergency readiness.
          Always confirm critical capabilities directly or call <strong>112 / 108</strong>.
        </p>

        <div class="hf-detail-actions">
          <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--navy btn--sm">
            ${icon('externalLink', 'icon--sm')}
            Directions on OpenStreetMap
          </a>
          <a href="#/first-aid" class="btn btn--outline btn--sm">
            ${icon('heartPulse', 'icon--sm')}
            Open First Aid Guide
          </a>
          <a href="tel:108" class="btn btn--emergency btn--sm">
            ${icon('phone', 'icon--sm')}
            Call 108
          </a>
        </div>
      </article>
    `;
  }

  async function selectHospital(hospitalId, { focusMap = true } = {}) {
    state.selectedId = hospitalId;
    recomputeAndRender();

    if (focusMap && state.mapReady) {
      mapController.focusHospital(hospitalId);
    }

    const hospital = state.rawHospitals.find((h) => h.id === hospitalId);
    if (!hospital || hospital.isDemo || hospital.travelTimeMin !== null || !navigator.onLine || !state.center) {
      return;
    }

    // Best-effort real driving ETA via OSRM for live OSM hospitals only
    if (routeAbortController) routeAbortController.abort();
    routeAbortController = new AbortController();
    state.travelLoadingId = hospitalId;
    renderDetails();

    const estimate = await fetchEstimatedTravelTime(
      state.center.lat,
      state.center.lng,
      hospital.lat,
      hospital.lng,
      routeAbortController.signal
    );

    if (state.travelLoadingId === hospitalId) {
      state.travelLoadingId = null;
    }

    if (estimate && state.rawHospitals.some((item) => item.id === hospitalId)) {
      hospital.travelTimeMin = estimate.minutes;
      hospital.roadDistanceKm = estimate.roadDistanceKm;
      hospital.travelTimeSource = estimate.source;
      recomputeAndRender();
    } else if (state.selectedId === hospitalId) {
      renderDetails();
    }
  }

  async function runLiveHospitalLookup(center) {
    if (activeAbortController) activeAbortController.abort();
    if (routeAbortController) routeAbortController.abort();
    activeAbortController = new AbortController();

    state.mode = 'live';
    state.loading = true;
    state.error = null;
    state.center = center;
    state.rawHospitals = [];
    state.selectedId = null;
    recomputeAndRender();

    await ensureMapInitialized(center);

    if (!navigator.onLine) {
      state.loading = false;
      state.error = 'No internet connection detected. Live OpenStreetMap hospital search requires connectivity. Use Demo Mode to explore offline.';
      recomputeAndRender();
      return;
    }

    const radius = Number.parseInt(radiusSelect.value, 10) || 8000;

    try {
      const { hospitals, retrievedAt } = await fetchNearbyHospitals(
        center.lat,
        center.lng,
        radius,
        activeAbortController.signal
      );

      state.rawHospitals = hospitals;
      state.retrievedAt = retrievedAt;
      state.loading = false;
      state.error = null;
      recomputeAndRender();

      showToast({
        title: hospitals.length ? 'Hospitals loaded' : 'No facilities found',
        message: hospitals.length
          ? `Retrieved ${hospitals.length} OpenStreetMap records within ${radius / 1000} km. Unverified tags are labelled Unknown.`
          : `No hospitals found within ${radius / 1000} km on OpenStreetMap.`,
        variant: hospitals.length ? 'info' : 'warning'
      });
    } catch (err) {
      if (err?.name === 'AbortError') return;
      state.loading = false;
      state.error = `Could not load live data from Overpass API (${err instanceof Error ? err.message : 'Network error'}). You can retry or switch to Demo Mode.`;
      recomputeAndRender();
    }
  }

  async function activateDemoMode() {
    if (activeAbortController) activeAbortController.abort();
    if (routeAbortController) routeAbortController.abort();

    const refCenter = state.center && typeof state.center.lat === 'number'
      ? { lat: state.center.lat, lng: state.center.lng, label: `${state.center.label} (Demo Sample Grid)` }
      : { ...DEMO_REFERENCE_CENTER };

    const demoList = buildDemoHospitals(refCenter);
    state.mode = 'demo';
    state.loading = false;
    state.error = null;
    state.center = refCenter;
    state.rawHospitals = demoList;
    state.retrievedAt = demoList[0]?.retrievedAt || new Date().toISOString();
    state.selectedId = null;

    recomputeAndRender();

    showToast({
      title: 'Demo Mode active',
      message: 'Showing 5 fictional sample hospitals to demonstrate capability filtering & matching.',
      variant: 'warning'
    });

    if (navigator.onLine) {
      await ensureMapInitialized(refCenter);
      if (state.mapReady) {
        mapController.renderMarkers({
          center: state.center,
          hospitals: state.rankedHospitals,
          selectedId: state.selectedId,
          centerLabel: state.center.label
        });
      }
    } else if (!state.mapReady) {
      mapStatusBadge.className = 'badge badge--amber';
      mapStatusBadge.textContent = 'Offline — List View';
      showMapFallback('Offline — Map tiles unavailable', 'Use the ranked sample hospital list to inspect filtering and details.', false);
    }
  }

  // Event Bindings
  searchForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const query = searchInput.value.trim();
    if (!query) {
      showToast({ title: 'Enter a location', message: 'Type a city, area, or landmark to search.', variant: 'warning' });
      searchInput.focus();
      return;
    }

    storage.set(LAST_QUERY_KEY, query);

    if (!navigator.onLine) {
      state.mode = 'live';
      state.loading = false;
      state.error = 'You are offline. Geocoding requires internet access — use Demo Mode instead.';
      recomputeAndRender();
      return;
    }

    if (activeAbortController) activeAbortController.abort();
    activeAbortController = new AbortController();

    searchBtn.disabled = true;
    state.loading = true;
    state.error = null;
    state.mode = 'live';
    recomputeAndRender();

    try {
      const geo = await geocodeLocation(query, activeAbortController.signal);
      if (!geo) {
        state.loading = false;
        state.error = `No location matched "${query}". Try a broader city or district name.`;
        recomputeAndRender();
        return;
      }
      await runLiveHospitalLookup(geo);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      state.loading = false;
      state.error = `Location lookup failed (${err instanceof Error ? err.message : 'Network error'}). Try again or use Demo Mode.`;
      recomputeAndRender();
    } finally {
      searchBtn.disabled = false;
    }
  });

  gpsBtn.addEventListener('click', () => {
    if (!('geolocation' in navigator)) {
      showToast({ title: 'GPS unsupported', message: 'This browser does not support Geolocation.', variant: 'error' });
      return;
    }

    gpsBtn.disabled = true;
    showToast({ title: 'Requesting GPS…', message: 'Please allow location permission in your browser.', variant: 'info' });

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        gpsBtn.disabled = false;
        const center = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: `Current GPS Location (±${Math.round(pos.coords.accuracy)} m)`
        };
        await runLiveHospitalLookup(center);
      },
      (err) => {
        gpsBtn.disabled = false;
        const msg = err.code === err.PERMISSION_DENIED
          ? 'Location permission denied. Search by city name or open Demo Mode instead.'
          : 'Unable to acquire GPS location. Search manually or open Demo Mode.';
        showToast({ title: 'GPS unavailable', message: msg, variant: 'warning' });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 10000 }
    );
  });

  demoBtn.addEventListener('click', () => {
    if (state.mode === 'demo') {
      state.mode = 'idle';
      state.rawHospitals = [];
      state.rankedHospitals = [];
      state.selectedId = null;
      state.center = null;
      state.retrievedAt = null;
      state.error = null;
      recomputeAndRender();
      showToast({ title: 'Demo Mode closed', message: 'Search a real location or use GPS to load OpenStreetMap data.', variant: 'info' });
    } else {
      activateDemoMode();
    }
  });

  capButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.hfCap;
      if (state.requiredCaps.includes(id)) {
        state.requiredCaps = state.requiredCaps.filter((item) => item !== id);
      } else {
        state.requiredCaps = [...state.requiredCaps, id];
      }
      recomputeAndRender();
    });
  });

  verifiedOnlyCheckbox.addEventListener('change', (e) => {
    state.verifiedOnly = Boolean(e.target.checked);
    recomputeAndRender();
  });

  clearFiltersBtn.addEventListener('click', () => {
    state.requiredCaps = [];
    state.verifiedOnly = false;
    verifiedOnlyCheckbox.checked = false;
    recomputeAndRender();
  });

  const handleOnline = () => {
    updateConnectivityUi();
    if (!state.mapReady) {
      ensureMapInitialized(state.center || DEMO_REFERENCE_CENTER);
    }
  };
  const handleOffline = () => {
    updateConnectivityUi();
  };

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  // Initial setup
  updateConnectivityUi();
  recomputeAndRender();
  ensureMapInitialized(DEMO_REFERENCE_CENTER);

  // Automatic cleanup when navigating away via router.js
  return () => {
    if (activeAbortController) activeAbortController.abort();
    if (routeAbortController) routeAbortController.abort();
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
    mapController.destroy();
  };
}
