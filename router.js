import { APP_CONFIG } from '../data/demo-config.js';
import { setState } from './state.js';

/**
 * Hash-based ES6 Client Router
 * Handles clean navigation, active link sync, document titles, and 404 fallback.
 */
export function createRouter({ routes, outlet, onRouteChange, renderNotFound }) {
  let activeCleanup = null;

  function runCleanup() {
    if (typeof activeCleanup === 'function') {
      try {
        activeCleanup();
      } catch (err) {
        console.warn('Route cleanup error:', err);
      }
      activeCleanup = null;
    }
  }

  function parseHash() {
    const raw = window.location.hash || '#/';
    const cleaned = raw.replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
    return cleaned || APP_CONFIG.defaultRoute;
  }

  function resolveAndRender() {
    runCleanup();

    const routeId = parseHash();
    const route = routes[routeId];

    setState({ currentRoute: route ? routeId : 'not-found', isMobileMenuOpen: false });

    try {
      if (route) {
        document.title = `${route.title} — ${APP_CONFIG.name}`;
        outlet.innerHTML = '';
        const node = route.render();
        node.classList.add('view-enter');
        outlet.appendChild(node);
        if (typeof route.onMount === 'function') {
          const cleanup = route.onMount(node);
          if (typeof cleanup === 'function') {
            activeCleanup = cleanup;
          }
        }
      } else {
        document.title = `Page Not Found — ${APP_CONFIG.name}`;
        outlet.innerHTML = '';
        const notFoundNode = renderNotFound(routeId);
        notFoundNode.classList.add('view-enter');
        outlet.appendChild(notFoundNode);
      }
    } catch (err) {
      console.error('Route rendering error:', err);
      outlet.innerHTML = `
        <div class="container not-found-wrap">
          <div class="state-panel state-panel--error" role="alert">
            <h1 class="state-panel__title">Module failed to load</h1>
            <p class="state-panel__message">An unexpected error occurred while rendering this view. Please return home or refresh the page.</p>
            <div class="state-panel__actions">
              <a href="#/" class="btn btn--navy">Return to Home</a>
              <button type="button" class="btn btn--outline" id="router-retry-btn">Retry</button>
            </div>
          </div>
        </div>
      `;
      const retryBtn = outlet.querySelector('#router-retry-btn');
      if (retryBtn) {
        retryBtn.addEventListener('click', resolveAndRender);
      }
    }

    if (typeof onRouteChange === 'function') {
      onRouteChange(route ? routeId : 'not-found');
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
    outlet.focus({ preventScroll: true });
  }

  function start() {
    window.addEventListener('hashchange', resolveAndRender);
    if (!window.location.hash) {
      window.location.replace('#/');
    }
    resolveAndRender();
  }

  function navigate(routeId) {
    const targetHash = routeId === APP_CONFIG.defaultRoute ? '#/' : `#/${routeId}`;
    if (window.location.hash === targetHash) {
      resolveAndRender();
    } else {
      window.location.hash = targetHash;
    }
  }

  return { start, navigate };
}
