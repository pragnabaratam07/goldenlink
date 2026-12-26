import { icon } from '../components/icons.js';
import { bindStatePreview } from '../components/states.js';
import { showToast } from '../components/toast.js';

/**
 * Shared Foundation Shell Renderer for Prototype Modules
 * Provides consistent header, demo-mode notice, live API checks,
 * interactive Empty/Loading/Error UI state previewer, and next-phase checklist.
 */
export function buildModuleShell({
  eyebrow,
  title,
  description,
  iconName,
  accent = 'teal',
  noticeTitle = 'Prototype Foundation Ready',
  noticeBody,
  workspaceTitle,
  workspaceSubtitle,
  capabilityTitle = 'Live Browser Requirements',
  capabilities = [],
  plannedItems = [],
  extraRightCardHtml = '',
  previewStates
}) {
  const page = document.createElement('div');
  const heroClass = accent === 'red' ? 'page-hero page-hero--emergency' : 'page-hero';

  const capabilityRows = capabilities.length
    ? capabilities.map((cap) => `
      <div class="capability-row">
        <div>
          <div class="capability-row__label">
            <span class="status-dot ${cap.supported ? 'status-dot--teal' : 'status-dot--amber'}" aria-hidden="true"></span>
            <span>${cap.label}</span>
          </div>
          <span class="capability-row__meta">${cap.detail}</span>
        </div>
        <span class="badge ${cap.supported ? 'badge--teal' : 'badge--amber'}">${cap.statusText}</span>
      </div>
    `).join('')
    : '<p class="card__body">No device-specific APIs are required for this view shell.</p>';

  const plannedHtml = plannedItems.map((item) => `
    <li class="checklist__item">
      <span class="checklist__icon">${icon('checkCircle', 'icon--sm')}</span>
      <span>${item}</span>
    </li>
  `).join('');

  page.innerHTML = `
    <section class="${heroClass}">
      <div class="container page-hero__inner">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">${title}</span>
        </nav>

        <div class="page-hero__row">
          <div class="page-hero__heading">
            <div class="page-hero__icon" aria-hidden="true">${icon(iconName, 'icon--lg')}</div>
            <div>
              <span class="badge ${accent === 'red' ? 'badge--dark' : 'badge--teal-dark'}">${eyebrow}</span>
              <h1 class="page-hero__title">${title}</h1>
              <p class="page-hero__desc">${description}</p>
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
      <div class="alert alert--warning" role="note">
        <span class="alert__icon">${icon('info', 'icon--md')}</span>
        <div class="alert__content">
          <div class="alert__title">${noticeTitle}</div>
          ${noticeBody}
        </div>
      </div>

      <div class="workspace-grid">
        <div class="card">
          <div class="workspace-toolbar">
            <div>
              <h2 class="workspace-toolbar__title">${workspaceTitle}</h2>
              <p class="workspace-toolbar__sub">${workspaceSubtitle}</p>
            </div>

            <div class="segmented-control" role="group" aria-label="Preview interface state">
              <button type="button" class="segmented-control__btn" data-state-mode="empty" aria-pressed="true">Empty</button>
              <button type="button" class="segmented-control__btn" data-state-mode="loading" aria-pressed="false">Loading</button>
              <button type="button" class="segmented-control__btn" data-state-mode="error" aria-pressed="false">Error</button>
            </div>
          </div>

          <div data-state-slot></div>
        </div>

        <div style="display: flex; flex-direction: column; gap: var(--space-5);">
          <div class="card">
            <div class="card__header">
              <h2 class="card__title">${capabilityTitle}</h2>
              <span class="badge badge--navy">Live Check</span>
            </div>
            <div class="capability-list">${capabilityRows}</div>
          </div>

          ${extraRightCardHtml}

          <div class="card">
            <div class="card__header">
              <h2 class="card__title">Planned for Next Phase</h2>
              <span class="badge badge--teal">Roadmap</span>
            </div>
            <ul class="checklist">${plannedHtml}</ul>
          </div>
        </div>
      </div>
    </div>
  `;

  bindStatePreview({
    container: page,
    states: previewStates,
    onRetry: () => {
      showToast({
        title: 'State check complete',
        message: 'Retry flow works as expected. Live feature logic will be wired in the next phase.',
        variant: 'info'
      });
    }
  });

  return page;
}
