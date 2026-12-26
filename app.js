import { createRouter } from './core/router.js';
import { renderHeader, renderFooter } from './components/navbar.js';
import { renderEmptyState } from './components/states.js';
import { renderHomeView } from './views/home.js';
import { renderCrashDetectionView, mountCrashDetectionView } from './views/crash-detection.js';
import { renderFirstAidView, mountFirstAidView } from './views/first-aid.js';
import { renderHospitalFinderView, mountHospitalFinderView } from './views/hospital-finder.js';
import { renderAmbulanceDashboardView, mountAmbulanceDashboardView } from './views/ambulance-dashboard.js';
import {
  renderHospitalDashboardView,
  mountHospitalDashboardView
} from './views/hospital-dashboard.js';
import { renderAdminDashboardView } from './views/admin-dashboard.js';

/**
 * GoldenLink Application Entry Point
 * Bootstraps navigation shell, hash router, and all modular views.
 */
const ROUTES = {
  home: { title: 'Home', render: renderHomeView },
  'crash-detection': {
    title: 'Crash Detection',
    render: renderCrashDetectionView,
    onMount: mountCrashDetectionView
  },
  'first-aid': {
    title: 'Emergency First Aid',
    render: renderFirstAidView,
    onMount: mountFirstAidView
  },
  'hospital-finder': {
    title: 'Hospital Finder',
    render: renderHospitalFinderView,
    onMount: mountHospitalFinderView
  },
  'ambulance-dashboard': {
    title: 'Ambulance Dashboard',
    render: renderAmbulanceDashboardView,
    onMount: mountAmbulanceDashboardView
  },
  'hospital-dashboard': {
  title: 'Hospital Dashboard',
  render: renderHospitalDashboardView,
  onMount: mountHospitalDashboardView
},
  'admin-dashboard': { title: 'Admin Dashboard', render: renderAdminDashboardView }
};

function renderNotFound(routeId) {
  const wrapper = document.createElement('div');
  wrapper.className = 'container not-found-wrap';
  wrapper.innerHTML = renderEmptyState({
    iconName: 'compass',
    title: 'Page not found',
    message: `No GoldenLink module matches "#/${routeId}". Use the navigation menu or return to the overview page.`,
    actionLabel: 'Return to Home',
    actionHref: '#/'
  });
  return wrapper;
}

function bootstrap() {
  const mainOutlet = document.getElementById('main-content');
  if (!mainOutlet) {
    console.error('GoldenLink bootstrap failed: #main-content element missing.');
    return;
  }

  renderHeader('home');
  renderFooter();

  const router = createRouter({
    routes: ROUTES,
    outlet: mainOutlet,
    onRouteChange: (activeRoute) => {
      renderHeader(activeRoute);
    },
    renderNotFound
  });

  router.start();
}

bootstrap();
