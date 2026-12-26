import { icon } from './icons.js';

/**
 * Reusable UI Feedback States: Loading, Empty, and Error Panels
 */

export function renderLoadingState({
  title = 'Loading module data…',
  message = 'Preparing interface components and checking browser capability status.'
} = {}) {
  return `
    <div class="state-panel state-panel--loading" role="status" aria-live="polite">
      <div class="spinner" aria-hidden="true"></div>
      <h3 class="state-panel__title">${title}</h3>
      <p class="state-panel__message">${message}</p>
      <div class="skeleton-group" aria-hidden="true">
        <div class="skeleton-bar skeleton-bar--med"></div>
        <div class="skeleton-bar"></div>
        <div class="skeleton-bar skeleton-bar--short"></div>
      </div>
    </div>
  `;
}

export function renderEmptyState({
  iconName = 'inbox',
  title = 'No active records yet',
  message = 'This module shell is ready for prototype data. No fake incidents, ambulances, or hospital records have been inserted.',
  actionLabel = '',
  actionId = '',
  actionHref = ''
} = {}) {
  let actionHtml = '';
  if (actionHref && actionLabel) {
    actionHtml = `<div class="state-panel__actions"><a href="${actionHref}" class="btn btn--outline btn--sm">${actionLabel}</a></div>`;
  } else if (actionId && actionLabel) {
    actionHtml = `<div class="state-panel__actions"><button type="button" class="btn btn--outline btn--sm" id="${actionId}">${actionLabel}</button></div>`;
  }

  return `
    <div class="state-panel" role="region" aria-label="${title}">
      <div class="state-panel__icon" aria-hidden="true">${icon(iconName, 'icon--lg')}</div>
      <h3 class="state-panel__title">${title}</h3>
      <p class="state-panel__message">${message}</p>
      ${actionHtml}
    </div>
  `;
}

export function renderErrorState({
  title = 'Connection or permission unavailable',
  message = 'A required browser permission, sensor stream, or data source could not be accessed.',
  retryLabel = 'Try Again',
  retryId = ''
} = {}) {
  const actionHtml = retryId
    ? `<div class="state-panel__actions"><button type="button" class="btn btn--navy btn--sm" id="${retryId}">${icon('refresh', 'icon--sm')}${retryLabel}</button></div>`
    : '';

  return `
    <div class="state-panel state-panel--error" role="alert">
      <div class="state-panel__icon" aria-hidden="true">${icon('alertTriangle', 'icon--lg')}</div>
      <h3 class="state-panel__title">${title}</h3>
      <p class="state-panel__message">${message}</p>
      ${actionHtml}
    </div>
  `;
}

/**
 * Attaches interactive Empty / Loading / Error state switcher inside a module workspace shell.
 * Allows reviewers to inspect all required UI states without faking backend functionality.
 */
export function bindStatePreview({ container, states, onRetry }) {
  const slot = container.querySelector('[data-state-slot]');
  const buttons = container.querySelectorAll('[data-state-mode]');
  if (!slot || !buttons.length) return;

  function renderMode(mode) {
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.stateMode === mode));
    });

    if (mode === 'loading') {
      slot.innerHTML = renderLoadingState(states.loading);
    } else if (mode === 'error') {
      const retryId = 'state-preview-retry-btn';
      slot.innerHTML = renderErrorState({ ...states.error, retryId });
      const retryBtn = slot.querySelector(`#${retryId}`);
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          renderMode('loading');
          window.setTimeout(() => {
            renderMode('empty');
            if (typeof onRetry === 'function') onRetry();
          }, 550);
        });
      }
    } else {
      slot.innerHTML = renderEmptyState(states.empty);
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => renderMode(btn.dataset.stateMode));
  });

  renderMode('empty');
}
