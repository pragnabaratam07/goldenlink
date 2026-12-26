import { APP_CONFIG, NAV_ITEMS } from '../data/demo-config.js';
import { brandLogoSvg, icon } from './icons.js';
import { openEmergencyModal } from './modal.js';

let drawerOpen = false;

function renderDesktopNav(activeRoute) {
  return NAV_ITEMS.map((item) => {
    const isActive = item.id === activeRoute;
    return `
      <a href="${item.path}" class="nav-link ${isActive ? 'nav-link--active' : ''}" ${isActive ? 'aria-current="page"' : ''}>
        ${icon(item.icon, 'icon--sm')}
        <span>${item.label}</span>
      </a>
    `;
  }).join('');
}

function renderDrawerLinks(items, activeRoute) {
  return items.map((item) => {
    const isActive = item.id === activeRoute;
    return `
      <li>
        <a href="${item.path}" class="mobile-drawer__link ${isActive ? 'mobile-drawer__link--active' : ''}" ${isActive ? 'aria-current="page"' : ''} data-drawer-nav>
          ${icon(item.icon, 'icon--md')}
          <span>
            ${item.label}
            <span class="mobile-drawer__meta">${item.shortDesc}</span>
          </span>
        </a>
      </li>
    `;
  }).join('');
}

export function setMobileDrawer(open) {
  const drawer = document.getElementById('mobile-drawer');
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  if (!drawer) return;

  drawerOpen = open;
  drawer.hidden = !open;
  drawer.setAttribute('aria-hidden', String(!open));
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-expanded', String(open));
  }
  document.body.style.overflow = open ? 'hidden' : '';
}

export function renderHeader(activeRoute = 'home') {
  const header = document.getElementById('app-header');
  const drawer = document.getElementById('mobile-drawer');
  if (!header || !drawer) return;

  header.innerHTML = `
    <div class="container header-inner">
      <a href="#/" class="brand" aria-label="${APP_CONFIG.name} Home">
        ${brandLogoSvg('brand__mark')}
        <span class="brand__text">
          <span class="brand__name">Golden<span>Link</span></span>
          <span class="brand__tagline">${APP_CONFIG.tagline}</span>
        </span>
      </a>

      <nav class="primary-nav" aria-label="Primary navigation">
        ${renderDesktopNav(activeRoute)}
      </nav>

      <div class="header-actions">
        <button type="button" class="btn btn--emergency btn--sm btn--emergency-pulse" id="header-sos-btn" aria-label="Open Emergency Access">
          ${icon('shieldAlert', 'icon--sm')}
          <span class="btn-emergency__label-full">Emergency Access</span>
        </button>

        <button type="button" class="menu-toggle" id="mobile-menu-toggle" aria-label="Open navigation menu" aria-expanded="${drawerOpen}" aria-controls="mobile-drawer">
          ${icon('menu', 'icon--md')}
        </button>
      </div>
    </div>
  `;

  const responseItems = NAV_ITEMS.filter((i) => i.group === 'primary' || i.group === 'response');
  const operationsItems = NAV_ITEMS.filter((i) => i.group === 'operations');

  drawer.innerHTML = `
    <div class="mobile-drawer__backdrop" data-drawer-close></div>
    <nav class="mobile-drawer__panel" aria-label="Mobile navigation">
      <div class="mobile-drawer__header">
        <div class="brand">
          ${brandLogoSvg('brand__mark')}
          <span class="brand__text">
            <span class="brand__name">Golden<span>Link</span></span>
            <span class="brand__tagline">${APP_CONFIG.environment}</span>
          </span>
        </div>
        <button type="button" class="btn btn--icon-close" data-drawer-close aria-label="Close navigation menu">
          ${icon('x', 'icon--md')}
        </button>
      </div>

      <button type="button" class="btn btn--emergency btn--block" id="drawer-sos-btn">
        ${icon('shieldAlert', 'icon--sm')}
        Emergency Access
      </button>

      <div class="mobile-drawer__section-label">Emergency Response</div>
      <ul class="mobile-drawer__list">
        ${renderDrawerLinks(responseItems, activeRoute)}
      </ul>

      <div class="mobile-drawer__section-label">Operations & Admin</div>
      <ul class="mobile-drawer__list">
        ${renderDrawerLinks(operationsItems, activeRoute)}
      </ul>

      <div class="mobile-drawer__footer">
        <p class="mobile-drawer__note">
          <strong>Prototype Notice:</strong> No live ambulance or hospital systems are connected. For real emergencies in India, call <strong>112</strong> or <strong>108</strong>.
        </p>
      </div>
    </nav>
  `;

  header.querySelector('#header-sos-btn').addEventListener('click', openEmergencyModal);
  header.querySelector('#mobile-menu-toggle').addEventListener('click', () => setMobileDrawer(!drawerOpen));
  drawer.querySelector('#drawer-sos-btn').addEventListener('click', () => {
    setMobileDrawer(false);
    openEmergencyModal();
  });

  drawer.querySelectorAll('[data-drawer-close]').forEach((el) => {
    el.addEventListener('click', () => setMobileDrawer(false));
  });

  drawer.querySelectorAll('[data-drawer-nav]').forEach((el) => {
    el.addEventListener('click', () => setMobileDrawer(false));
  });
}

export function renderFooter() {
  const footer = document.getElementById('app-footer');
  if (!footer) return;

  const responseLinks = NAV_ITEMS.filter((i) => i.group === 'primary' || i.group === 'response')
    .map((item) => `<a href="${item.path}">${item.label}</a>`).join('');

  const dashboardLinks = NAV_ITEMS.filter((i) => i.group === 'operations')
    .map((item) => `<a href="${item.path}">${item.label}</a>`).join('');

  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="#/" class="brand">
            ${brandLogoSvg('brand__mark')}
            <span class="brand__text">
              <span class="brand__name">Golden<span>Link</span></span>
              <span class="brand__tagline">${APP_CONFIG.tagline}</span>
            </span>
          </a>
          <p class="footer-desc">
            Built for the ${APP_CONFIG.eventLabel} under ${APP_CONFIG.themeLabel}. A browser-first prototype using HTML5, CSS3, Vanilla ES6 JavaScript, and open standards.
          </p>
        </div>

        <div>
          <div class="footer-title">Response Stages</div>
          <div class="footer-links">${responseLinks}</div>
        </div>

        <div>
          <div class="footer-title">Dashboards</div>
          <div class="footer-links">${dashboardLinks}</div>
        </div>
      </div>

      <div class="footer-bottom">
        <span><strong>${APP_CONFIG.name}</strong> · ${APP_CONFIG.environment} · Version ${APP_CONFIG.version}</span>
        <span>Not connected to real emergency dispatch. For real emergencies in India, dial <strong>112</strong> or <strong>108</strong>.</span>
      </div>
    </div>
  `;
}

// Close mobile drawer on Escape
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && drawerOpen) {
    setMobileDrawer(false);
  }
});
