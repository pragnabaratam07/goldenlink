import { APP_CONFIG, RESPONSE_STAGES, TARGET_USERS } from '../data/demo-config.js';
import { detectBrowserCapabilities, getEnvironmentSnapshot } from '../core/capabilities.js';
import { icon } from '../components/icons.js';
import { openEmergencyModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';

export function renderHomeView() {
  const page = document.createElement('div');
  const capabilities = detectBrowserCapabilities();
  const env = getEnvironmentSnapshot();
  const supportedCount = capabilities.filter((c) => c.supported).length;

  const capabilityRows = capabilities.map((cap) => `
    <div class="capability-row capability-row--dark">
      <div>
        <div class="capability-row__label" style="color: #F8FAFC;">
          <span class="status-dot ${cap.supported ? 'status-dot--teal' : 'status-dot--amber'}" aria-hidden="true"></span>
          <span>${cap.label}</span>
        </div>
        <span class="capability-row__meta">${cap.detail}</span>
      </div>
      <span class="badge ${cap.supported ? 'badge--teal-dark' : 'badge--dark'}">${cap.statusText}</span>
    </div>
  `).join('');

  const stagesHtml = RESPONSE_STAGES.map((item) => {
    const bulletHtml = item.plannedCapabilities.map((line) => `
      <li>${icon('checkCircle', 'icon--sm')}<span>${line}</span></li>
    `).join('');

    return `
      <article class="card card--interactive">
        <div class="stage-card__top">
          <span class="stage-number ${item.accent === 'red' ? 'stage-number--red' : ''}">${item.stage}</span>
          <div class="icon-box ${item.accent === 'red' ? 'icon-box--red' : 'icon-box--teal'}">
            ${icon(item.icon, 'icon--lg')}
          </div>
        </div>
        <div>
          <h3 class="card__title">${item.title}</h3>
          <p class="card__body" style="margin-top: 0.45rem;">${item.description}</p>
        </div>
        <ul class="stage-list">${bulletHtml}</ul>
        <div class="card__footer">
          <span class="badge badge--navy">Foundation Ready</span>
          <a href="${item.route}" class="role-card__link">
            ${item.cta} ${icon('arrowRight', 'icon--sm')}
          </a>
        </div>
      </article>
    `;
  }).join('');

  const rolesHtml = TARGET_USERS.map((role) => `
    <article class="role-card">
      <div class="icon-box icon-box--navy">
        ${icon(role.icon, 'icon--md')}
      </div>
      <div>
        <h3 class="role-card__title">${role.title}</h3>
        <p class="role-card__desc" style="margin-top: 0.35rem;">${role.description}</p>
      </div>
      <a href="${role.route}" class="role-card__link">
        ${role.linkLabel} ${icon('arrowRight', 'icon--sm')}
      </a>
    </article>
  `).join('');

  page.innerHTML = `
    <!-- Landing Hero -->
    <section class="hero">
      <div class="container hero__inner">
        <div>
          <div class="hero__eyebrow">
            ${icon('shieldCheck', 'icon--sm')}
            <span>${APP_CONFIG.themeLabel}</span>
          </div>

          <h1 class="hero__title">
            GoldenLink —<br>
            <span class="hero__title-accent">${APP_CONFIG.tagline}</span>
          </h1>

          <p class="hero__tagline">
            A coordinated road-emergency web platform connecting automatic crash detection,
            bystander first-aid &amp; voice triage, and capability-based hospital pre-alerts —
            engineered with open web standards and zero paid APIs.
          </p>

          <div class="hero__actions">
            <button type="button" class="btn btn--emergency btn--lg btn--emergency-pulse" id="hero-emergency-btn">
              ${icon('shieldAlert', 'icon--md')}
              Emergency Access
            </button>
            <a href="#/crash-detection" class="btn btn--ghost-light btn--lg">
              Explore Modules
              ${icon('arrowRight', 'icon--md')}
            </a>
          </div>

          <div class="hero__meta">
            <span class="hero__meta-item">${icon('layers', 'icon--sm')} ${APP_CONFIG.eventLabel}</span>
            <span class="hero__meta-item">${icon('wifi', 'icon--sm')} OpenStreetMap &amp; Leaflet Ready</span>
            <span class="hero__meta-item">${icon('database', 'icon--sm')} LocalStorage Prototype</span>
          </div>
        </div>

        <!-- Live Browser Readiness Panel (real checks, zero fake stats) -->
        <aside class="hero-panel" aria-label="Browser environment readiness">
          <div class="hero-panel__header">
            <div>
              <h2 class="hero-panel__title">Device &amp; Browser Readiness</h2>
              <p class="hero-panel__subtitle">Live runtime check · ${env.breakpoint} (${env.protocol})</p>
            </div>
            <span class="badge badge--teal-dark">${supportedCount}/${capabilities.length} Ready</span>
          </div>

          <div class="capability-list" id="hero-capability-list">
            ${capabilityRows}
          </div>

          <div class="hero-pipeline-mini" aria-label="Three connected stages">
            <div class="hero-pipeline-mini__step">
              <div class="hero-pipeline-mini__num">01</div>
              <div class="hero-pipeline-mini__label">Detect</div>
            </div>
            <div class="hero-pipeline-mini__step">
              <div class="hero-pipeline-mini__num">02</div>
              <div class="hero-pipeline-mini__label">Triage</div>
            </div>
            <div class="hero-pipeline-mini__step">
              <div class="hero-pipeline-mini__num">03</div>
              <div class="hero-pipeline-mini__label">Pre-Alert</div>
            </div>
          </div>

          <div style="margin-top: var(--space-4); display: flex; justify-content: flex-end;">
            <button type="button" class="btn btn--ghost-light btn--sm" id="hero-recheck-btn">
              ${icon('refresh', 'icon--sm')} Re-check APIs
            </button>
          </div>
        </aside>
      </div>
    </section>

    <!-- Three Connected Emergency Stages -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="section-header__eyebrow">${icon('clock', 'icon--sm')} Coordinated Golden Hour Pipeline</div>
          <h2 class="section-header__title">Three connected stages from crash to trauma bay</h2>
          <p class="section-header__desc">
            Explore five implemented prototype modules covering crash detection, emergency first aid, hospital matching, ambulance incident management, and hospital ER readiness. Each module supports clearly labelled demo workflows and local browser storage.
          </p>
        </div>

        <div class="grid grid--3">
          ${stagesHtml}
        </div>
      </div>
    </section>

    <!-- Target User Roles -->
    <section class="section section--alt">
      <div class="container">
        <div class="section-header">
          <div class="section-header__eyebrow">${icon('ambulance', 'icon--sm')} Role-Based Architecture</div>
          <h2 class="section-header__title">Designed for every person in the emergency chain</h2>
          <p class="section-header__desc">
            Dedicated views separate bystander action flows from 108 ambulance dispatch, hospital ER pre-alerts, and system diagnostics.
          </p>
        </div>

        <div class="role-grid">
          ${rolesHtml}
        </div>
      </div>
    </section>

    <!-- Prototype Transparency & Honesty Statement -->
    <section class="section">
      <div class="container">
        <div class="transparency-grid">
          <div class="card">
            <div class="card__header">
              <h2 class="card__title">What is active in this foundation build</h2>
             <span class="badge badge--teal">Prototype Modules Implemented</span>
            </div>
            <ul class="checklist">
              <li class="checklist__item">
                <span class="checklist__icon">${icon('checkCircle', 'icon--sm')}</span>
                <span>Modular HTML5, CSS3 design system (dark navy, white, emergency red, teal), and Vanilla ES6 architecture.</span>
              </li>
              <li class="checklist__item">
                <span class="checklist__icon">${icon('checkCircle', 'icon--sm')}</span>
                <span>Responsive header, mobile drawer navigation, and working routes for all 7 core pages with zero broken links.</span>
              </li>
              <li class="checklist__item">
                <span class="checklist__icon">${icon('checkCircle', 'icon--sm')}</span>
                <span>Real browser API feature detection (Geolocation, DeviceMotion, DeviceOrientation, Web Speech, localStorage).</span>
              </li>
              <li class="checklist__item">
                <span class="checklist__icon">${icon('checkCircle', 'icon--sm')}</span>
                <span>Reusable Loading, Empty, Error, Modal, and Toast components for reliable feedback across all screens.</span>
              </li>
            </ul>
          </div>

          <div class="card card--dark">
            <div class="card__header">
              <h2 class="card__title">Data Integrity &amp; Safety Notice</h2>
              <span class="badge badge--dark">
                <span class="status-dot status-dot--amber" aria-hidden="true"></span>
                Demo Environment
              </span>
            </div>
            <p style="font-size: var(--text-sm); color: #CBD5E1; line-height: 1.65;">
              GoldenLink deliberately omits fabricated accident statistics and never implies live integration with government dispatch or private hospital networks. The five implemented modules use clearly labelled fictional demonstration records and browser localStorage. No live ambulance dispatch, hospital network, or government emergency system is connected.
            </p>
            <div class="alert alert--navy" style="border-color: rgba(217, 45, 32, 0.45); background-color: rgba(217, 45, 32, 0.12);">
              <span class="alert__icon" style="color: #FDA29B;">${icon('phone', 'icon--md')}</span>
              <div class="alert__content">
                <div class="alert__title">In a real emergency in India</div>
                Call <strong>112</strong> (National Emergency Helpline) or <strong>108</strong> (Ambulance Service) immediately.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  page.querySelector('#hero-emergency-btn').addEventListener('click', openEmergencyModal);

  page.querySelector('#hero-recheck-btn').addEventListener('click', () => {
    const fresh = detectBrowserCapabilities();
    const listEl = page.querySelector('#hero-capability-list');
    if (listEl) {
      listEl.innerHTML = fresh.map((cap) => `
        <div class="capability-row capability-row--dark">
          <div>
            <div class="capability-row__label" style="color: #F8FAFC;">
              <span class="status-dot ${cap.supported ? 'status-dot--teal' : 'status-dot--amber'}" aria-hidden="true"></span>
              <span>${cap.label}</span>
            </div>
            <span class="capability-row__meta">${cap.detail}</span>
          </div>
          <span class="badge ${cap.supported ? 'badge--teal-dark' : 'badge--dark'}">${cap.statusText}</span>
        </div>
      `).join('');
    }
    showToast({
      title: 'Capabilities refreshed',
      message: `${fresh.filter((c) => c.supported).length} of ${fresh.length} browser APIs detected as available.`,
      variant: 'info'
    });
  });

  return page;
}
