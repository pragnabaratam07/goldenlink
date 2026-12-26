/**
 * GoldenLink Demo & Architecture Configuration
 *
 * IMPORTANT:
 * - No fake emergency statistics are defined here.
 * - No real ambulance, dispatch, or hospital endpoints are connected.
 * - All operational entries are explicitly labelled as Prototype / Demo Mode.
 */

export const APP_CONFIG = {
  name: 'GoldenLink',
  tagline: "Closing India's Golden Hour Gap",
  themeLabel: 'Theme 3 · Emergency Care that Saves Crash Victims',
  eventLabel: 'Road Safety Innovation Challenge & Hackathon 2027',
  environment: 'Prototype / Demo Mode',
  version: '0.1.0-foundation',
  storagePrefix: 'goldenlink_v1_',
  defaultRoute: 'home',
  realEmergencyNumbers: [
    { number: '112', label: 'National Emergency Response (India)', desc: 'Police · Fire · Ambulance' },
    { number: '108', label: 'Emergency Ambulance Service', desc: 'Medical & Trauma Transport' }
  ]
};

export const NAV_ITEMS = [
  { id: 'home', path: '#/', label: 'Home', shortDesc: 'Overview & readiness', icon: 'home', group: 'primary' },
  { id: 'crash-detection', path: '#/crash-detection', label: 'Crash Detection', shortDesc: 'Stage 1 · Sensors & SOS', icon: 'activity', group: 'response' },
  { id: 'first-aid', path: '#/first-aid', label: 'Emergency First Aid', shortDesc: 'Stage 2 · Triage & voice', icon: 'heartPulse', group: 'response' },
  { id: 'hospital-finder', path: '#/hospital-finder', label: 'Hospital Finder', shortDesc: 'Stage 3 · Trauma map', icon: 'hospital', group: 'response' },
  { id: 'ambulance-dashboard', path: '#/ambulance-dashboard', label: 'Ambulance Dashboard', shortDesc: '108 EMT dispatch view', icon: 'ambulance', group: 'operations' },
  { id: 'hospital-dashboard', path: '#/hospital-dashboard', label: 'Hospital Dashboard', shortDesc: 'ER pre-alert view', icon: 'clipboardPulse', group: 'operations' },
  { id: 'admin-dashboard', path: '#/admin-dashboard', label: 'Admin Dashboard', shortDesc: 'Diagnostics & config', icon: 'settings', group: 'operations' }
];

export const RESPONSE_STAGES = [
  {
    stage: 'STAGE 01',
    accent: 'red',
    icon: 'activity',
    title: 'Automatic Crash Detection & Alerts',
    route: '#/crash-detection',
    cta: 'Open Crash Detection',
    description:
      'Monitors browser motion and orientation sensors with geolocation capture to prepare structured emergency alerts and countdown cancellation safeguards.',
    plannedCapabilities: [
      'DeviceMotion & DeviceOrientation impact monitoring',
      'Geolocation coordinates with accuracy display',
      'User cancellation timer before prototype alert dispatch'
    ]
  },
  {
    stage: 'STAGE 02',
    accent: 'teal',
    icon: 'heartPulse',
    title: 'Bystander First Aid & Voice Triage',
    route: '#/first-aid',
    cta: 'Open First Aid Guide',
    description:
      'Equips good Samaritans with calm, step-by-step trauma guidance and optional Web Speech API voice prompts so critical minutes are used safely.',
    plannedCapabilities: [
      'Structured visual & voice-guided triage questions',
      'High-contrast bleeding, airway & spinal-care checklists',
      'Shareable triage summary persisted to localStorage'
    ]
  },
  {
    stage: 'STAGE 03',
    accent: 'teal',
    icon: 'hospital',
    title: 'Capability-Based Hospital Pre-Alert',
    route: '#/hospital-finder',
    cta: 'Open Hospital Finder',
    description:
      'Pairs OpenStreetMap and Leaflet routing with trauma capability matching so ambulance teams and emergency rooms prepare before arrival.',
    plannedCapabilities: [
      'OpenStreetMap & Leaflet interactive hospital map',
      'Filtering by trauma capability (labelled demo dataset)',
      'Structured ER pre-alert handoff to Hospital Dashboard'
    ]
  }
];

export const TARGET_USERS = [
  {
    icon: 'shieldAlert',
    title: 'Victims & Vehicle Occupants',
    description: 'Automatic impact alert shell, GPS capture, and quick emergency access flow.',
    route: '#/crash-detection',
    linkLabel: 'Crash Detection'
  },
  {
    icon: 'heartPulse',
    title: 'Bystanders & Good Samaritans',
    description: 'Clear first-aid steps and optional voice-assisted triage during high-stress moments.',
    route: '#/first-aid',
    linkLabel: 'Emergency First Aid'
  },
  {
    icon: 'ambulance',
    title: 'Ambulance Personnel (108 EMTs)',
    description: 'Dedicated dispatch workspace for incoming alerts, route notes, and hospital selection.',
    route: '#/ambulance-dashboard',
    linkLabel: 'Ambulance Dashboard'
  },
  {
    icon: 'hospital',
    title: 'Hospital ER Staff',
    description: 'Incoming pre-alert feed for trauma capability readiness and triage handoffs.',
    route: '#/hospital-dashboard',
    linkLabel: 'Hospital Dashboard'
  },
  {
    icon: 'settings',
    title: 'System Administrators',
    description: 'Prototype diagnostics, browser API matrix, localStorage management, and configuration.',
    route: '#/admin-dashboard',
    linkLabel: 'Admin Dashboard'
  }
];
