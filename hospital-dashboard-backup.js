import { getCapabilityById } from '../core/capabilities.js';
import { buildModuleShell } from './module-shell.js';

export function renderHospitalDashboardView() {
  return buildModuleShell({
    eyebrow: 'Operations · Hospital Emergency Room Staff',
    title: 'Hospital Dashboard',
    description:
      'Foundation workspace for ER teams to receive pre-alerts, review trauma triage summaries, and acknowledge incoming prototype patients.',
    iconName: 'clipboardPulse',
    accent: 'teal',
    noticeBody:
      'No real hospital EHR, bed registry, or ER paging systems are connected. Future pre-alerts in this view will operate strictly as labelled demo records in localStorage.',
    workspaceTitle: 'ER Pre-Alert Feed',
    workspaceSubtitle: 'Preview Empty, Loading, and Error UI states for this dashboard.',
    capabilities: [
      getCapabilityById('localStorage')
    ].filter(Boolean),
    plannedItems: [
      'Incoming ER pre-alert cards sorted by urgency & ETA (demo data)',
      'Readiness acknowledgement workflow for trauma bay preparation',
      'Bystander first-aid & voice triage summary attached to each case',
      'Filter controls for triage severity and acknowledgement status'
    ],
    previewStates: {
      empty: {
        iconName: 'clipboardPulse',
        title: 'No ER pre-alerts queued',
        message: 'This emergency room dashboard shows zero active cases because no real hospitals are connected and no demo incidents have been seeded yet.',
        actionLabel: 'Open Hospital Finder',
        actionHref: '#/hospital-finder'
      },
      loading: {
        title: 'Refreshing ER pre-alert board…',
        message: 'Preview of the loading state shown while checking local prototype pre-alert storage.'
      },
      error: {
        title: 'Unable to load pre-alert board',
        message: 'Preview of the error state shown if stored prototype records cannot be parsed.',
        retryLabel: 'Retry Refresh'
      }
    }
  });
}
