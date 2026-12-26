import { CrashDetector, CRASH_CONFIG } from '../services/crash-detector.js';
import { icon } from '../components/icons.js';
import { renderEmptyState } from '../components/states.js';
import { showToast } from '../components/toast.js';

const RING_RADIUS = 68;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatNum(value, decimals = 2) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  return value.toFixed(decimals);
}

function formatTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return iso;
  }
}

function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'medium' });
  } catch {
    return iso;
  }
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function describeSensorStatus(status) {
  switch (status) {
    case 'active': return { label: 'Live Stream', badge: 'badge--teal', bar: 'cd-source-bar--live' };
    case 'waiting': return { label: 'Waiting for Data…', badge: 'badge--amber', bar: 'cd-source-bar--warn' };
    case 'requesting': return { label: 'Requesting Permission…', badge: 'badge--amber', bar: 'cd-source-bar--warn' };
    case 'no_data': return { label: 'No Hardware Events', badge: 'badge--amber', bar: 'cd-source-bar--warn' };
    case 'denied': return { label: 'Permission Denied', badge: 'badge--red', bar: 'cd-source-bar--err' };
    case 'unsupported': return { label: 'Unsupported', badge: 'badge--red', bar: 'cd-source-bar--err' };
    default: return { label: 'Standby', badge: 'badge--navy', bar: '' };
  }
}

function describeGpsStatus(status) {
  switch (status) {
    case 'active': return { label: 'GPS Locked', badge: 'badge--teal', bar: 'cd-source-bar--live' };
    case 'acquiring': return { label: 'Acquiring Fix…', badge: 'badge--amber', bar: 'cd-source-bar--warn' };
    case 'timeout': return { label: 'Timed Out', badge: 'badge--amber', bar: 'cd-source-bar--warn' };
    case 'denied': return { label: 'Permission Denied', badge: 'badge--red', bar: 'cd-source-bar--err' };
    case 'unavailable': return { label: 'Unavailable', badge: 'badge--amber', bar: 'cd-source-bar--warn' };
    case 'unsupported': return { label: 'Unsupported', badge: 'badge--red', bar: 'cd-source-bar--err' };
    default: return { label: 'Standby', badge: 'badge--navy', bar: '' };
  }
}

export function renderCrashDetectionView() {
  const page = document.createElement('div');

  page.innerHTML = `
    <section class="page-hero page-hero--emergency">
      <div class="container page-hero__inner">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Crash Detection</span>
        </nav>

        <div class="page-hero__row">
          <div class="page-hero__heading">
            <div class="page-hero__icon" aria-hidden="true">${icon('activity', 'icon--lg')}</div>
            <div>
              <span class="badge badge--dark">Stage 01 · Automatic Detection &amp; Alerts</span>
              <h1 class="page-hero__title">Crash Detection</h1>
              <p class="page-hero__desc">
                Monitor browser motion, orientation, and GPS telemetry with multi-sample filtering, a 15-second cancellation window, and clearly labelled demo crash simulation.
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
      <!-- Prototype & Safety Disclaimer -->
      <div class="alert alert--warning" role="note">
        <span class="alert__icon">${icon('alertTriangle', 'icon--md')}</span>
        <div class="alert__content">
          <div class="alert__title">Prototype System — Not a Certified Crash Detection Device</div>
          Browser sensors vary widely by hardware and are not calibrated for automotive airbag-grade detection.
          Alerts require <strong>${CRASH_CONFIG.minSpikeSamples} high-G readings</strong> (≥ ${CRASH_CONFIG.impactThresholdMs2} m/s²) within ${CRASH_CONFIG.spikeWindowMs / 1000}s plus secondary corroboration.
          This module <strong>never sends SMS, dials emergency numbers, or dispatches ambulances</strong>. In a real emergency in India, dial <strong>112</strong> or <strong>108</strong>.
        </div>
      </div>

      <!-- High-Level Availability & Detection Status Strip -->
      <section class="cd-status-grid" aria-label="Detection and sensor status summary">
        <div class="cd-stat-card" data-el="overall-card">
          <div class="cd-stat-card__top">
            <span class="cd-stat-card__label">Detection Status</span>
            <span class="status-dot status-dot--muted" data-el="overall-dot" aria-hidden="true"></span>
          </div>
          <div class="cd-stat-card__value" data-el="overall-value">Idle</div>
          <div class="cd-stat-card__hint" data-el="overall-hint">Press Start Monitoring to activate live browser APIs.</div>
        </div>

        <div class="cd-stat-card">
          <div class="cd-stat-card__top">
            <span class="cd-stat-card__label">Motion Sensors</span>
            <span class="badge badge--navy" data-el="motion-summary-badge">Checking…</span>
          </div>
          <div class="cd-stat-card__value" data-el="motion-summary-value">DeviceMotion</div>
          <div class="cd-stat-card__hint" data-el="motion-summary-hint">Accelerometer &amp; Orientation API availability.</div>
        </div>

        <div class="cd-stat-card">
          <div class="cd-stat-card__top">
            <span class="cd-stat-card__label">GPS Availability</span>
            <span class="badge badge--navy" data-el="gps-summary-badge">Checking…</span>
          </div>
          <div class="cd-stat-card__value" data-el="gps-summary-value">Geolocation</div>
          <div class="cd-stat-card__hint" data-el="gps-summary-hint">Requires user permission and HTTPS or localhost.</div>
        </div>

        <div class="cd-stat-card">
          <div class="cd-stat-card__top">
            <span class="cd-stat-card__label">Filter Window</span>
            <span class="badge badge--teal">${CRASH_CONFIG.minSpikeSamples} Spikes</span>
          </div>
          <div class="cd-stat-card__value">≥ ${CRASH_CONFIG.impactThresholdMs2} m/s²</div>
          <div class="cd-stat-card__hint">Single readings never trigger an automatic alert.</div>
        </div>
      </section>

      <!-- Control Bar -->
      <section class="cd-controls-card" aria-label="Monitoring controls">
        <div class="cd-controls__info">
          <h2>Monitoring Controls</h2>
          <p>
            Start live monitoring to request browser permissions for real sensors &amp; GPS, or use
            <strong>Simulate Crash (Demo)</strong> to safely preview the 15-second alert flow on any device.
          </p>
        </div>

        <div class="cd-controls__buttons">
          <button type="button" class="btn btn--primary" id="cd-start-btn">
            ${icon('play', 'icon--sm')}
            Start Monitoring
          </button>
          <button type="button" class="btn btn--navy" id="cd-stop-btn" disabled>
            ${icon('square', 'icon--sm')}
            Stop Monitoring
          </button>
          <button type="button" class="btn btn--demo" id="cd-simulate-btn">
            ${icon('shieldAlert', 'icon--sm')}
            Simulate Crash (Demo)
          </button>
        </div>
      </section>

      <!-- Inline Alert Cancelled / Latest Preview Banner -->
      <div data-el="inline-result-slot" class="cd-inline-banner" hidden></div>

      <!-- Live Telemetry Cards -->
      <section class="cd-telemetry-grid" aria-label="Live sensor and GPS telemetry">
        <!-- Motion & Orientation Card -->
        <article class="card">
          <div class="card__header">
            <div>
              <h2 class="card__title">Motion &amp; Orientation Sensors</h2>
              <p class="card__body">Live readings from <code>DeviceMotion</code> &amp; <code>DeviceOrientation</code>. Never simulated.</p>
            </div>
            <div class="icon-box icon-box--teal">${icon('activity', 'icon--md')}</div>
          </div>

          <div class="cd-source-bar" data-el="motion-source-bar">
            <span data-el="motion-source-text">Real hardware stream: Standby</span>
            <span class="badge badge--navy" data-el="motion-badge">Standby</span>
          </div>

          <div class="alert alert--error" data-el="motion-error" role="alert" hidden>
            <span class="alert__icon">${icon('info', 'icon--md')}</span>
            <div class="alert__content" data-el="motion-error-text"></div>
          </div>

          <div class="cd-subsection-title">Linear Accelerometer (m/s²)</div>
          <div class="cd-metrics-grid cd-metrics-grid--3">
            <div class="cd-metric">
              <div class="cd-metric__label">X Axis</div>
              <div class="cd-metric__value" data-el="acc-x">—</div>
            </div>
            <div class="cd-metric">
              <div class="cd-metric__label">Y Axis</div>
              <div class="cd-metric__value" data-el="acc-y">—</div>
            </div>
            <div class="cd-metric">
              <div class="cd-metric__label">Z Axis</div>
              <div class="cd-metric__value" data-el="acc-z">—</div>
            </div>
          </div>

          <div class="cd-metrics-grid">
            <div class="cd-metric cd-metric--highlight">
              <div class="cd-metric__label">Net Magnitude</div>
              <div class="cd-metric__value"><span data-el="acc-mag">—</span><span class="cd-metric__unit">m/s²</span></div>
            </div>
            <div class="cd-metric">
              <div class="cd-metric__label">Session Peak</div>
              <div class="cd-metric__value"><span data-el="acc-peak">0.00</span><span class="cd-metric__unit">m/s²</span></div>
            </div>
          </div>

          <div class="cd-threshold-box">
            <div class="cd-threshold-box__header">
              <span>Prototype Threshold Monitor (${CRASH_CONFIG.impactThresholdMs2} m/s²)</span>
              <span data-el="spike-count">0 / ${CRASH_CONFIG.minSpikeSamples} confirmed spikes</span>
            </div>
            <div class="cd-meter" role="progressbar" aria-label="Acceleration threshold level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-el="meter-bar">
              <div class="cd-meter__fill" data-el="meter-fill"></div>
            </div>
            <div class="cd-meter__meta">
              <span data-el="acc-source-mode">Mode: Awaiting sensor stream</span>
              <span class="cd-timestamp">Updated: <span data-el="motion-updated">—</span></span>
            </div>
          </div>

          <div class="cd-subsection-title">Orientation (Degrees)</div>
          <div class="cd-metrics-grid cd-metrics-grid--3">
            <div class="cd-metric">
              <div class="cd-metric__label">Alpha (Yaw)</div>
              <div class="cd-metric__value"><span data-el="ori-alpha">—</span><span class="cd-metric__unit">°</span></div>
            </div>
            <div class="cd-metric">
              <div class="cd-metric__label">Beta (Pitch)</div>
              <div class="cd-metric__value"><span data-el="ori-beta">—</span><span class="cd-metric__unit">°</span></div>
            </div>
            <div class="cd-metric">
              <div class="cd-metric__label">Gamma (Roll)</div>
              <div class="cd-metric__value"><span data-el="ori-gamma">—</span><span class="cd-metric__unit">°</span></div>
            </div>
          </div>

          <div class="cd-source-bar" data-el="ori-source-bar">
            <span>Tilt Δ from baseline: <strong data-el="ori-delta">—</strong></span>
            <span class="badge badge--navy" data-el="ori-badge">Standby</span>
          </div>

          <p class="card__body" style="font-size: var(--text-xs);" data-el="rejected-spike-note" hidden></p>
        </article>

        <!-- GPS Telemetry Card -->
        <article class="card">
          <div class="card__header">
            <div>
              <h2 class="card__title">GPS Location &amp; Speed</h2>
              <p class="card__body">Live coordinates from browser <code>Geolocation API</code> after user consent.</p>
            </div>
            <div class="icon-box icon-box--navy">${icon('navigation', 'icon--md')}</div>
          </div>

          <div class="cd-source-bar" data-el="gps-source-bar">
            <span data-el="gps-source-text">Location stream: Standby</span>
            <span class="badge badge--navy" data-el="gps-badge">Standby</span>
          </div>

          <div class="alert alert--error" data-el="gps-error" role="alert" hidden>
            <span class="alert__icon">${icon('alertTriangle', 'icon--md')}</span>
            <div class="alert__content" data-el="gps-error-text"></div>
          </div>

          <div class="cd-coords-box">
            <div>
              <div class="cd-coords-box__label">Latitude</div>
              <div class="cd-coords-box__value" data-el="gps-lat">—</div>
            </div>
            <div>
              <div class="cd-coords-box__label">Longitude</div>
              <div class="cd-coords-box__value" data-el="gps-lng">—</div>
            </div>
          </div>

          <div class="cd-metrics-grid cd-metrics-grid--3">
            <div class="cd-metric">
              <div class="cd-metric__label">Speed</div>
              <div class="cd-metric__value" data-el="gps-speed">—</div>
            </div>
            <div class="cd-metric">
              <div class="cd-metric__label">Accuracy</div>
              <div class="cd-metric__value"><span data-el="gps-acc">—</span><span class="cd-metric__unit">m</span></div>
            </div>
            <div class="cd-metric">
              <div class="cd-metric__label">Heading</div>
              <div class="cd-metric__value"><span data-el="gps-heading">—</span><span class="cd-metric__unit">°</span></div>
            </div>
          </div>

          <div class="cd-threshold-box">
            <div class="cd-threshold-box__header">
              <span>GPS Status &amp; Privacy</span>
              <span class="cd-timestamp">Updated: <span data-el="gps-updated">—</span></span>
            </div>
            <p style="font-size: var(--text-xs); color: var(--text-muted); line-height: 1.55;">
              Coordinates stay inside your browser memory (and local demo alert previews only if triggered).
              Speed is often reported as <code>Unavailable</code> when stationary or on desktop Wi-Fi positioning.
            </p>
          </div>

          <div class="alert alert--info" role="note" style="margin-top: auto;">
            <span class="alert__icon">${icon('info', 'icon--md')}</span>
            <div class="alert__content">
              <div class="alert__title">Testing on a Desktop or Laptop?</div>
              Desktop computers typically lack accelerometers and hardware GPS. Use <strong>Simulate Crash (Demo)</strong> to test the full 15-second alert cancellation and preview workflow safely.
            </div>
          </div>
        </article>
      </section>

      <!-- Prototype Event History -->
      <section class="card" aria-label="Local alert event history">
        <div class="card__header">
          <div>
            <h2 class="card__title">Recent Alert Events (Local Prototype Log)</h2>
            <p class="card__body">Stored only in browser <code>localStorage</code>. Clearly tagged as Demo Simulation or Prototype Sensor Candidate.</p>
          </div>
          <button type="button" class="btn btn--outline btn--sm" id="cd-clear-history-btn">
            ${icon('trash', 'icon--sm')}
            Clear Log
          </button>
        </div>

        <div data-el="history-slot"></div>
      </section>

      <!-- Filtering & Safety Explanation -->
      <section class="card" aria-label="Safety and filtering guidelines">
        <div class="card__header">
          <h2 class="card__title">How Multi-Sample Filtering Works</h2>
          <span class="badge badge--teal">Safety Design</span>
        </div>
        <div class="cd-help-list">
          <div class="cd-help-item">
            <strong>1. Gravity Compensation &amp; Smoothing</strong>
            Uses linear acceleration when available, or subtracts 9.81 m/s² gravity magnitude as fallback, smoothed with a 4-sample moving average.
          </div>
          <div class="cd-help-item">
            <strong>2. No Single-Reading Triggers</strong>
            Requires ${CRASH_CONFIG.minSpikeSamples} separate readings ≥ ${CRASH_CONFIG.impactThresholdMs2} m/s² inside a ${CRASH_CONFIG.spikeWindowMs / 1000}s window so phone drops or bumps are less likely to trigger.
          </div>
          <div class="cd-help-item">
            <strong>3. Corroboration &amp; Cooldown</strong>
            Checks for a ≥ ${CRASH_CONFIG.orientationShiftDeg}° orientation tilt change or sustained elevated magnitude, followed by a ${CRASH_CONFIG.cooldownMs / 1000}s cooldown.
          </div>
          <div class="cd-help-item">
            <strong>4. Honest Hardware Limits</strong>
            Browser APIs can pause in background tabs, differ across devices, and lack automotive crash-pulse calibration. Treat this strictly as a prototype.
          </div>
        </div>
      </section>
    </div>

    <!-- Accessible 15-Second Countdown / Confirmation / Preview Overlay -->
    <div class="cd-overlay" data-el="alert-overlay" role="dialog" aria-modal="true" aria-labelledby="cd-overlay-title" hidden></div>
  `;

  return page;
}

export function mountCrashDetectionView(page) {
  const q = (sel) => page.querySelector(`[data-el="${sel}"]`);

  const startBtn = page.querySelector('#cd-start-btn');
  const stopBtn = page.querySelector('#cd-stop-btn');
  const simulateBtn = page.querySelector('#cd-simulate-btn');
  const clearHistoryBtn = page.querySelector('#cd-clear-history-btn');
  const overlayEl = q('alert-overlay');
  const inlineSlot = q('inline-result-slot');
  const historySlot = q('history-slot');

  let lastOverlaySignature = '';
  let lastHistorySignature = '';
  let lastActiveAlertId = null;

  const detector = new CrashDetector((state) => {
    renderState(state);
  });

  function renderState(state) {
    // 1. Buttons
    startBtn.disabled = state.isMonitoring;
    stopBtn.disabled = !state.isMonitoring;
    simulateBtn.disabled = state.alert.phase === 'countdown';

    // 2. Overall Summary Cards
    const overallCard = q('overall-card');
    const overallDot = q('overall-dot');
    const overallValue = q('overall-value');
    const overallHint = q('overall-hint');

    overallCard.classList.remove('cd-stat-card--active', 'cd-stat-card--alert');
    if (state.alert.phase === 'countdown') {
      overallCard.classList.add('cd-stat-card--alert');
      overallDot.className = 'status-dot status-dot--red';
      overallValue.textContent = state.alert.source === 'DEMO_SIMULATION' ? 'Demo Alert Active' : 'Candidate Alert';
      overallHint.textContent = `Cancellation window open: ${state.alert.remainingSeconds}s remaining.`;
    } else if (state.isMonitoring) {
      overallCard.classList.add('cd-stat-card--active');
      overallDot.className = 'status-dot status-dot--teal';
      overallValue.textContent = 'Monitoring Active';
      overallHint.textContent = 'Listening to available motion, orientation & GPS APIs.';
    } else {
      overallDot.className = 'status-dot status-dot--muted';
      overallValue.textContent = 'Idle';
      overallHint.textContent = 'Press Start Monitoring to activate live browser APIs.';
    }

    const motionSummaryBadge = q('motion-summary-badge');
    const motionSummaryHint = q('motion-summary-hint');
    if (!state.motion.supported) {
      motionSummaryBadge.className = 'badge badge--red';
      motionSummaryBadge.textContent = 'Unsupported';
      motionSummaryHint.textContent = 'Browser does not expose DeviceMotionEvent.';
    } else if (state.motion.status === 'active') {
      motionSummaryBadge.className = 'badge badge--teal';
      motionSummaryBadge.textContent = 'Live Data';
      motionSummaryHint.textContent = 'Receiving real accelerometer readings.';
    } else if (state.motion.status === 'denied') {
      motionSummaryBadge.className = 'badge badge--red';
      motionSummaryBadge.textContent = 'Denied';
      motionSummaryHint.textContent = 'Permission blocked by browser or user.';
    } else if (state.motion.status === 'no_data') {
      motionSummaryBadge.className = 'badge badge--amber';
      motionSummaryBadge.textContent = 'No Hardware';
      motionSummaryHint.textContent = 'API exposed, no events received on this device.';
    } else {
      motionSummaryBadge.className = 'badge badge--navy';
      motionSummaryBadge.textContent = 'API Exposed';
      motionSummaryHint.textContent = 'Hardware stream starts when monitoring begins.';
    }

    const gpsSummaryBadge = q('gps-summary-badge');
    const gpsSummaryHint = q('gps-summary-hint');
    const gpsMeta = describeGpsStatus(state.gps.status);
    gpsSummaryBadge.className = `badge ${state.gps.supported ? gpsMeta.badge : 'badge--red'}`;
    gpsSummaryBadge.textContent = state.gps.supported
      ? (state.gps.status === 'idle' ? 'Available' : gpsMeta.label)
      : 'Unsupported';
    gpsSummaryHint.textContent = state.gps.supported
      ? (state.isSecureContext ? 'Ready to request location permission.' : 'Requires HTTPS or localhost.')
      : 'Geolocation API not supported by this browser.';

    // 3. Motion & Orientation Panel
    const motionMeta = describeSensorStatus(state.motion.status);
    q('motion-source-bar').className = `cd-source-bar ${motionMeta.bar}`.trim();
    q('motion-source-text').textContent = state.motion.hasRealReading
      ? 'Source: Real browser accelerometer events'
      : `Real hardware stream: ${motionMeta.label}`;
    q('motion-badge').className = `badge ${motionMeta.badge}`;
    q('motion-badge').textContent = motionMeta.label;

    const motionErrorBox = q('motion-error');
    if (state.motion.error) {
      motionErrorBox.hidden = false;
      q('motion-error-text').textContent = state.motion.error;
    } else {
      motionErrorBox.hidden = true;
    }

    q('acc-x').textContent = formatNum(state.motion.x);
    q('acc-y').textContent = formatNum(state.motion.y);
    q('acc-z').textContent = formatNum(state.motion.z);
    q('acc-mag').textContent = formatNum(state.motion.netMagnitude);
    q('acc-peak').textContent = formatNum(state.motion.peakMagnitude);
    q('spike-count').textContent = `${state.motion.spikeCountInWindow} / ${CRASH_CONFIG.minSpikeSamples} confirmed spikes`;

    const pct = state.motion.netMagnitude !== null
      ? Math.min(100, Math.round((state.motion.netMagnitude / (CRASH_CONFIG.impactThresholdMs2 * 1.25)) * 100))
      : 0;
    q('meter-fill').style.width = `${pct}%`;
    q('meter-bar').setAttribute('aria-valuenow', String(pct));

    q('acc-source-mode').textContent = state.motion.hasRealReading
      ? (state.motion.usingGravityFallback ? 'Mode: IncludingGravity (9.81 m/s² subtracted)' : 'Mode: Linear acceleration (gravity-free)')
      : 'Mode: Awaiting sensor stream';
    q('motion-updated').textContent = formatTime(state.motion.lastUpdated);

    const oriMeta = describeSensorStatus(state.orientation.status);
    q('ori-alpha').textContent = formatNum(state.orientation.alpha, 1);
    q('ori-beta').textContent = formatNum(state.orientation.beta, 1);
    q('ori-gamma').textContent = formatNum(state.orientation.gamma, 1);
    q('ori-delta').textContent = state.orientation.tiltDelta !== null ? `${formatNum(state.orientation.tiltDelta, 1)}°` : '—';
    q('ori-source-bar').className = `cd-source-bar ${oriMeta.bar}`.trim();
    q('ori-badge').className = `badge ${oriMeta.badge}`;
    q('ori-badge').textContent = oriMeta.label;

    const rejectedNote = q('rejected-spike-note');
    if (state.lastRejectedSpikeNote) {
      rejectedNote.hidden = false;
      rejectedNote.textContent = `Filter note: ${state.lastRejectedSpikeNote}`;
    } else {
      rejectedNote.hidden = true;
    }

    // 4. GPS Panel
    q('gps-source-bar').className = `cd-source-bar ${gpsMeta.bar}`.trim();
    q('gps-source-text').textContent = state.gps.status === 'active'
      ? 'Source: Live browser Geolocation reading'
      : `Location stream: ${gpsMeta.label}`;
    q('gps-badge').className = `badge ${gpsMeta.badge}`;
    q('gps-badge').textContent = gpsMeta.label;

    const gpsErrorBox = q('gps-error');
    if (state.gps.error) {
      gpsErrorBox.hidden = false;
      q('gps-error-text').textContent = state.gps.error;
    } else {
      gpsErrorBox.hidden = true;
    }

    q('gps-lat').textContent = state.gps.latitude !== null ? formatNum(state.gps.latitude, 6) : '—';
    q('gps-lng').textContent = state.gps.longitude !== null ? formatNum(state.gps.longitude, 6) : '—';
    q('gps-speed').innerHTML = state.gps.speedKmh !== null
      ? `${formatNum(state.gps.speedKmh, 1)}<span class="cd-metric__unit">km/h</span>`
      : '<span style="font-size: 0.9rem; color: var(--text-muted);">Unavailable</span>';
    q('gps-acc').textContent = state.gps.accuracy !== null ? `±${formatNum(state.gps.accuracy, 0)}` : '—';
    q('gps-heading').textContent = state.gps.heading !== null ? formatNum(state.gps.heading, 0) : '—';
    q('gps-updated').textContent = formatTime(state.gps.lastUpdated);

    // 5. Alert Overlay (only re-render when signature changes so clicks stay reliable)
    const overlaySig = `${state.alert.phase}|${state.alert.source}|${state.alert.remainingSeconds}|${state.alert.triggeredAt}`;
    if (overlaySig !== lastOverlaySignature) {
      lastOverlaySignature = overlaySig;
      renderAlertOverlay(state);
    }

    // 6. Inline Last Alert Status Banner (when overlay closed/resolved)
    const inlineSig = `${state.alert.phase}|${state.alert.triggeredAt}`;
    if (inlineSig !== lastActiveAlertId) {
      lastActiveAlertId = inlineSig;
      if (state.alert.phase === 'cancelled') {
        inlineSlot.hidden = false;
        inlineSlot.innerHTML = `
          <div class="alert alert--info" role="status">
            <span class="alert__icon">${icon('checkCircle', 'icon--md')}</span>
            <div class="alert__content">
              <div class="alert__title">Alert Cancelled — User Confirmed Safe</div>
              ${state.alert.source === 'DEMO_SIMULATION' ? 'The simulated demo alert was cancelled.' : 'The prototype sensor candidate alert was cancelled.'} No emergency preview was dispatched.
            </div>
          </div>
        `;
      } else if (state.alert.phase === 'preview') {
        inlineSlot.hidden = false;
        inlineSlot.innerHTML = `
          <div class="alert alert--navy" role="status">
            <span class="alert__icon">${icon('shieldCheck', 'icon--md')}</span>
            <div class="alert__content">
              <div class="alert__title">Demo Emergency Alert Preview Generated</div>
              No SMS, phone call, or ambulance dispatch occurred. Saved locally for prototype review.
            </div>
          </div>
        `;
      } else {
        inlineSlot.hidden = true;
        inlineSlot.innerHTML = '';
      }
    }

    // 7. History Log (only re-render when contents change)
    const historySig = `${state.history.length}|${state.history[0]?.id || 'empty'}`;
    if (historySig !== lastHistorySignature) {
      lastHistorySignature = historySig;
      renderHistory(state.history);
    }
  }

  function renderAlertOverlay(state) {
    const { phase, source, remainingSeconds, snapshot, previewPayload, reason } = state.alert;

    if (phase === 'none') {
      overlayEl.hidden = true;
      overlayEl.innerHTML = '';
      document.body.style.overflow = '';
      return;
    }

    const isDemo = source === 'DEMO_SIMULATION';
    overlayEl.hidden = false;
    document.body.style.overflow = 'hidden';

    if (phase === 'countdown') {
      const progress = Math.max(0, Math.min(1, remainingSeconds / CRASH_CONFIG.countdownSeconds));
      const dashOffset = RING_CIRCUMFERENCE * (1 - progress);
      const locLine = snapshot?.location
        ? `${formatNum(snapshot.location.latitude, 5)}, ${formatNum(snapshot.location.longitude, 5)} (±${formatNum(snapshot.location.accuracyMeters, 0)}m)`
        : 'Unavailable (GPS not active)';

      overlayEl.innerHTML = `
        <div class="cd-alert-dialog ${isDemo ? 'cd-alert-dialog--demo' : ''}">
          <div class="cd-alert-dialog__head ${isDemo ? 'cd-alert-dialog__head--demo' : 'cd-alert-dialog__head--sensor'}">
            <span class="badge ${isDemo ? 'badge--amber' : 'badge--red'}">
              ${isDemo ? 'SIMULATED CRASH ALERT (DEMO MODE)' : 'PROTOTYPE SENSOR CANDIDATE ALERT'}
            </span>
            <h2 class="cd-alert-dialog__title" id="cd-overlay-title">
              ${isDemo ? 'Demo Crash Countdown Active' : 'Possible Impact Detected (Prototype)'}
            </h2>
            <p class="cd-alert-dialog__sub">${reason}</p>
          </div>

          <div class="cd-alert-dialog__body">
            <div class="cd-countdown-wrap" role="timer" aria-live="assertive" aria-atomic="true">
              <div class="cd-ring">
                <svg viewBox="0 0 160 160" aria-hidden="true">
                  <circle class="cd-ring__track" cx="80" cy="80" r="${RING_RADIUS}"></circle>
                  <circle
                    class="cd-ring__progress ${isDemo ? 'cd-ring__progress--demo' : ''}"
                    cx="80"
                    cy="80"
                    r="${RING_RADIUS}"
                    stroke-dasharray="${RING_CIRCUMFERENCE.toFixed(1)}"
                    stroke-dashoffset="${dashOffset.toFixed(1)}"
                  ></circle>
                </svg>
                <span class="cd-ring__number">${remainingSeconds}</span>
              </div>
              <span class="cd-ring__label">Seconds remaining before demo alert preview</span>
            </div>

            <div class="cd-source-bar">
              <span><strong>Coordinates:</strong> ${locLine}</span>
              <span class="badge badge--navy">No Real Call / SMS</span>
            </div>

            <button type="button" class="btn btn--primary btn--block cd-cancel-btn" id="cd-cancel-alert-btn">
              ${icon('checkCircle', 'icon--md')}
              I'm Safe — Cancel Alert
            </button>

            <p style="text-align: center; font-size: var(--text-xs); color: var(--text-muted);">
              If you do not cancel, GoldenLink will display a <strong>Demo Emergency Alert Preview</strong> only.
              No real emergency service will be contacted.
            </p>
          </div>
        </div>
      `;

      const cancelBtn = overlayEl.querySelector('#cd-cancel-alert-btn');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
          detector.cancelAlert();
          showToast({
            title: 'Alert cancelled',
            message: isDemo
              ? 'Demo simulation cancelled. You are marked safe.'
              : 'Prototype candidate alert cancelled. You are marked safe.',
            variant: 'info'
          });
        });
        cancelBtn.focus({ preventScroll: true });
      }
      return;
    }

    if (phase === 'cancelled') {
      overlayEl.innerHTML = `
        <div class="cd-alert-dialog cd-alert-dialog--safe">
          <div class="cd-alert-dialog__head cd-alert-dialog__head--safe">
            <span class="badge badge--teal-dark">Cancelled</span>
            <h2 class="cd-alert-dialog__title" id="cd-overlay-title">Alert Cancelled</h2>
            <p class="cd-alert-dialog__sub">
              You confirmed that you are safe. ${isDemo ? 'This simulated demo alert' : 'This prototype sensor alert'} has been cancelled and logged locally.
            </p>
          </div>
          <div class="cd-alert-dialog__body">
            <div class="alert alert--info">
              <span class="alert__icon">${icon('checkCircle', 'icon--md')}</span>
              <div class="alert__content">
                <div class="alert__title">No Alert Preview Generated</div>
                No SMS was sent, no call was placed, and no external emergency service was contacted.
              </div>
            </div>
            <button type="button" class="btn btn--navy btn--block" id="cd-dismiss-overlay-btn">
              Return to Crash Detection Dashboard
            </button>
          </div>
        </div>
      `;

      overlayEl.querySelector('#cd-dismiss-overlay-btn').addEventListener('click', () => {
        detector.dismissAlertPanel();
      });
      return;
    }

    if (phase === 'preview' && previewPayload) {
      const jsonText = JSON.stringify(previewPayload, null, 2);
      overlayEl.innerHTML = `
        <div class="cd-alert-dialog ${isDemo ? 'cd-alert-dialog--demo' : ''}">
          <div class="cd-alert-dialog__head ${isDemo ? 'cd-alert-dialog__head--demo' : 'cd-alert-dialog__head--sensor'}">
            <span class="badge ${isDemo ? 'badge--amber' : 'badge--red'}">
              ${isDemo ? 'DEMO ALERT PREVIEW — SIMULATED CRASH' : 'DEMO ALERT PREVIEW — PROTOTYPE SENSOR'}
            </span>
            <h2 class="cd-alert-dialog__title" id="cd-overlay-title">Demo Emergency Alert Preview</h2>
            <p class="cd-alert-dialog__sub">
              Countdown expired. This preview demonstrates the structured alert payload GoldenLink would prepare in a real deployment.
            </p>
          </div>

          <div class="cd-alert-dialog__body">
            <div class="alert alert--error" role="alert">
              <span class="alert__icon">${icon('shieldAlert', 'icon--md')}</span>
              <div class="alert__content">
                <div class="alert__title">No Real Emergency Action Was Taken</div>
                <strong>NO SMS SENT · NO CALL PLACED · NO AMBULANCE OR HOSPITAL NOTIFIED.</strong><br>
                If this is a real emergency in India, call <strong>112</strong> or <strong>108</strong> immediately.
              </div>
            </div>

            <div>
              <div class="cd-subsection-title" style="margin-bottom: 0.45rem;">Generated Prototype Payload (Saved Locally)</div>
              <pre class="cd-payload-pre">${escapeHtml(jsonText)}</pre>
            </div>

            <div class="emergency-action-grid">
              <button type="button" class="btn btn--outline" id="cd-copy-payload-btn">
                ${icon('copy', 'icon--sm')}
                Copy JSON Preview
              </button>
              <a href="#/first-aid" class="btn btn--primary" id="cd-go-first-aid-btn">
                ${icon('heartPulse', 'icon--sm')}
                Go to First Aid Guide
              </a>
            </div>

            <button type="button" class="btn btn--navy btn--block" id="cd-dismiss-overlay-btn">
              Close Preview
            </button>
          </div>
        </div>
      `;

      overlayEl.querySelector('#cd-copy-payload-btn').addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(jsonText);
          showToast({ title: 'Copied', message: 'Demo alert preview JSON copied to clipboard.', variant: 'info' });
        } catch {
          showToast({ title: 'Copy unavailable', message: 'Clipboard access was blocked by the browser.', variant: 'warning' });
        }
      });

      overlayEl.querySelector('#cd-go-first-aid-btn').addEventListener('click', () => {
        detector.dismissAlertPanel();
      });

      overlayEl.querySelector('#cd-dismiss-overlay-btn').addEventListener('click', () => {
        detector.dismissAlertPanel();
      });
    }
  }

  function renderHistory(history) {
    if (!history || history.length === 0) {
      historySlot.innerHTML = renderEmptyState({
        iconName: 'clock',
        title: 'No alert events logged yet',
        message: 'Start monitoring or trigger "Simulate Crash (Demo)" to test the 15-second countdown. All events stay strictly in your browser localStorage.'
      });
      return;
    }

    historySlot.innerHTML = `
      <div class="cd-history-list">
        ${history.map((item) => {
          const isDemo = item.source === 'DEMO_SIMULATION';
          const isCancelled = item.outcome === 'CANCELLED_BY_USER';
          return `
            <div class="cd-history-item">
              <div>
                <div class="cd-history-item__title">
                  <span class="badge ${isDemo ? 'badge--amber' : 'badge--red'}">
                    ${isDemo ? 'DEMO SIMULATION' : 'PROTOTYPE SENSOR'}
                  </span>
                  <span class="badge ${isCancelled ? 'badge--teal' : 'badge--navy'}">
                    ${isCancelled ? 'Cancelled (Safe)' : 'Demo Preview Generated'}
                  </span>
                </div>
                <div class="cd-history-item__meta">
                  ${item.reason}<br>
                  GPS captured: <strong>${item.hasGps ? 'Yes' : 'No'}</strong> · Triggered: ${formatDateTime(item.triggeredAt)}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // Bind controls
  startBtn.addEventListener('click', async () => {
    await detector.startMonitoring();
    showToast({
      title: 'Monitoring started',
      message: 'Checking real motion, orientation, and GPS permissions.',
      variant: 'info'
    });
  });

  stopBtn.addEventListener('click', () => {
    detector.stopMonitoring();
    showToast({
      title: 'Monitoring stopped',
      message: 'Sensor listeners and GPS watch have been released.',
      variant: 'info'
    });
  });

  simulateBtn.addEventListener('click', () => {
    detector.triggerDemoSimulation();
    showToast({
      title: 'Demo simulation started',
      message: '15-second cancellation countdown active. This is NOT a real crash.',
      variant: 'warning'
    });
  });

  clearHistoryBtn.addEventListener('click', () => {
    detector.clearHistory();
    showToast({
      title: 'Prototype log cleared',
      message: 'Removed local crash event history from localStorage.',
      variant: 'info'
    });
  });

  // Initial render
  renderState(detector.getState());

  // Returned cleanup runs automatically when navigating away via router.js
  return () => {
    document.body.style.overflow = '';
    detector.destroy();
  };
}
