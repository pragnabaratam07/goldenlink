import { APP_CONFIG } from '../data/demo-config.js';
import { icon } from './icons.js';

let activeKeyHandler = null;
let lastFocusedElement = null;

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root || root.hidden) return;

  root.hidden = true;
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';

  if (activeKeyHandler) {
    document.removeEventListener('keydown', activeKeyHandler);
    activeKeyHandler = null;
  }

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

/**
 * Accessible Emergency Quick-Access Modal
 * Clearly distinguishes real Indian emergency numbers from prototype modules.
 */
export function openEmergencyModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;

  lastFocusedElement = document.activeElement;

  const dialCards = APP_CONFIG.realEmergencyNumbers.map((entry) => `
    <a href="tel:${entry.number}" class="emergency-dial-card">
      <div>
        <div class="emergency-dial-card__number">${entry.number}</div>
        <div class="emergency-dial-card__label"><strong>${entry.label}</strong><br>${entry.desc}</div>
      </div>
      ${icon('phone', 'icon--lg')}
    </a>
  `).join('');

  root.innerHTML = `
    <div class="modal-backdrop" data-modal-close></div>
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="emergency-modal-title">
      <div class="modal-dialog__header modal-dialog__header--emergency">
        <div>
          <span class="badge badge--dark" style="margin-bottom: 0.45rem;">
            <span class="status-dot status-dot--red" aria-hidden="true"></span>
            Quick Emergency Access
          </span>
          <h2 id="emergency-modal-title">If this is a real road emergency</h2>
          <p class="modal-dialog__subtitle">GoldenLink is currently a hackathon prototype. It does not dispatch real ambulances or contact hospitals.</p>
        </div>
        <button type="button" class="btn btn--icon-close" data-modal-close aria-label="Close emergency access dialog">
          ${icon('x', 'icon--md')}
        </button>
      </div>

      <div class="modal-dialog__body">
        <div>
          <p class="workspace-toolbar__title" style="margin-bottom: 0.65rem;">Call official emergency services directly</p>
          <div class="emergency-action-grid">
            ${dialCards}
          </div>
        </div>

        <div class="alert alert--info" role="note">
          <span class="alert__icon">${icon('info', 'icon--md')}</span>
          <div class="alert__content">
            <div class="alert__title">Explore Prototype Modules</div>
            Use the GoldenLink stages below to inspect the planned emergency coordination architecture in Demo Mode.
          </div>
        </div>

        <div class="emergency-action-grid">
          <a href="#/crash-detection" class="btn btn--navy" data-modal-nav>
            ${icon('activity', 'icon--sm')}
            Stage 1: Crash Detection
          </a>
          <a href="#/first-aid" class="btn btn--primary" data-modal-nav>
            ${icon('heartPulse', 'icon--sm')}
            Stage 2: First Aid Guide
          </a>
          <a href="#/hospital-finder" class="btn btn--outline" data-modal-nav>
            ${icon('hospital', 'icon--sm')}
            Stage 3: Hospital Finder
          </a>
          <a href="#/ambulance-dashboard" class="btn btn--outline" data-modal-nav>
            ${icon('ambulance', 'icon--sm')}
            108 EMT Dashboard
          </a>
        </div>
      </div>

      <div class="modal-dialog__footer">
        <button type="button" class="btn btn--outline" data-modal-close>Close</button>
      </div>
    </div>
  `;

  root.hidden = false;
  root.setAttribute('aria-hidden', 'false');

  root.querySelectorAll('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  root.querySelectorAll('[data-modal-nav]').forEach((el) => {
    el.addEventListener('click', () => {
      closeModal();
    });
  });

  activeKeyHandler = (event) => {
    if (event.key === 'Escape') {
      closeModal();
    }
  };
  document.addEventListener('keydown', activeKeyHandler);

  const firstClose = root.querySelector('.modal-dialog__header button');
  if (firstClose) firstClose.focus();
}
