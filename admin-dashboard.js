import { APP_CONFIG } from '../data/demo-config.js';
import { detectBrowserCapabilities, getEnvironmentSnapshot } from '../core/capabilities.js';
import { storage } from '../core/storage.js';
import { icon } from '../components/icons.js';
import { showToast } from '../components/toast.js';
import { buildModuleShell } from './module-shell.js';

export function renderAdminDashboardView() {
  const env = getEnvironmentSnapshot();
  const keys = storage.listKeys();

  const diagnosticsCardHtml = `
    <div class="card">
      <div class="card__header">
        <h2 class="card__title">Runtime Diagnostics</h2>
        <span class="badge badge--navy">v${APP_CONFIG.version}</span>
      </div>
      <div class="diag-grid">
        <div class="diag-stat">
          <div class="diag-stat__label">Viewport</div>
          <div class="diag-stat__value">${env.breakpoint}</div>
        </div>
        <div class="diag-stat">
          <div class="diag-stat__label">Stored Keys</div>
          <div class="diag-stat__value" id="admin-key-count">${keys.length}</div>
        </div>
        <div class="diag-stat">
          <div class="diag-stat__label">Protocol</div>
          <div class="diag-stat__value">${env.protocol}</div>
        </div>
        <div class="diag-stat">
          <div class="diag-stat__label">Network</div>
          <div class="diag-stat__value">${env.online ? 'Online' : 'Offline'}</div>
        </div>
      </div>
      <div class="card__footer">
        <span style="font-size: var(--text-xs); color: var(--text-muted);">Namespace: <code>${APP_CONFIG.storagePrefix}*</code></span>
        <button type="button" class="btn btn--outline btn--sm" id="admin-clear-storage-btn">
          ${icon('refresh', 'icon--sm')} Reset Prototype Storage
        </button>
      </div>
    </div>
  `;

  const page = buildModuleShell({
    eyebrow: 'Administration · Diagnostics & Prototype Controls',
    title: 'Admin Dashboard',
    description:
      'Foundation console for inspecting live browser capabilities, viewport status, and namespaced localStorage persistence.',
    iconName: 'settings',
    accent: 'teal',
    noticeBody:
      'This administrator view reports real client-side diagnostics only. No cloud backend, user authentication, or production telemetry is connected.',
    workspaceTitle: 'Audit & Configuration Workspace',
    workspaceSubtitle: 'Preview Empty, Loading, and Error UI states for future audit logs.',
    capabilityTitle: 'Browser API Support Matrix',
    capabilities: detectBrowserCapabilities(),
    extraRightCardHtml: diagnosticsCardHtml,
    plannedItems: [
      'Prototype dataset seed/reset controls for hackathon judging demos',
      'Client-side event log viewer for alerts, triage sessions, and pre-alerts',
      'Hospital capability registry editor stored in localStorage',
      'Accessibility & responsiveness self-check summary'
    ],
    previewStates: {
      empty: {
        iconName: 'database',
        title: 'No prototype event logs recorded',
        message: 'Once detection alerts, triage sessions, and ER pre-alerts are enabled, their audit timeline will appear here.',
        actionLabel: 'Return to Home',
        actionHref: '#/'
      },
      loading: {
        title: 'Loading diagnostic snapshot…',
        message: 'Preview of the loading state shown while compiling localStorage keys and configuration values.'
      },
      error: {
        title: 'Storage quota or access error',
        message: 'Preview of the error state shown if browser privacy settings block localStorage access.',
        retryLabel: 'Retry Diagnostics'
      }
    }
  });

  const resetBtn = page.querySelector('#admin-clear-storage-btn');
  const countEl = page.querySelector('#admin-key-count');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const removed = storage.clearNamespace();
      if (countEl) {
        countEl.textContent = String(storage.listKeys().length);
      }
      showToast({
        title: 'Prototype storage cleared',
        message: `Removed ${removed} namespaced key${removed === 1 ? '' : 's'} from localStorage.`,
        variant: 'info'
      });
    });
  }

  return page;
}
