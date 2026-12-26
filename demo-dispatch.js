/**
 * Clearly Labelled DEMO DATA for Ambulance Dashboard & Dispatch System
 *
 * IMPORTANT:
 * - All incidents, ambulance IDs, vehicle registration placeholders, locations,
 *   and coordinates are FICTIONAL sample records.
 * - Not connected to India's 108 dispatch network or any real ambulance fleet.
 * - Unavailable fields are intentionally left null so the UI displays "Unknown".
 */

export const AMBULANCE_STATUSES = [
  'Available',
  'Dispatched',
  'En Route',
  'At Scene',
  'Transporting'
];

export const DISPATCH_CENTER = {
  lat: 17.3850,
  lng: 78.4867,
  label: 'Demo Dispatch Grid (Simulated)'
};

export function createSeedAmbulances() {
  return [
    {
      id: 'AMB-DEMO-01',
      registration: 'DEMO-REG-0101 (Placeholder)',
      type: 'Advanced Life Support (Demo)',
      currentLocation: 'Sample Hub North — Simulated Location',
      lat: 17.4125,
      lng: 78.4780,
      status: 'Available',
      assignedIncidentId: null,
      isSimulatedGps: true
    },
    {
      id: 'AMB-DEMO-02',
      registration: 'DEMO-REG-0204 (Placeholder)',
      type: 'Basic Life Support (Demo)',
      currentLocation: 'Sample Station Central — Simulated Location',
      lat: 17.3820,
      lng: 78.4960,
      status: 'Available',
      assignedIncidentId: null,
      isSimulatedGps: true
    },
    {
      id: 'AMB-DEMO-03',
      registration: 'DEMO-REG-0318 (Placeholder)',
      type: 'Advanced Life Support (Demo)',
      currentLocation: 'Sample Bypass Post East — Simulated Location',
      lat: 17.3720,
      lng: 78.5240,
      status: 'Available',
      assignedIncidentId: null,
      isSimulatedGps: true
    },
    {
      id: 'AMB-DEMO-04',
      registration: 'DEMO-REG-0422 (Placeholder)',
      type: 'Basic Life Support (Demo)',
      currentLocation: 'Sample Depot West — Simulated Location',
      lat: 17.3940,
      lng: 78.4420,
      status: 'Available',
      assignedIncidentId: null,
      isSimulatedGps: true
    }
  ];
}

export function createSeedIncidents() {
  const now = Date.now();

  return [
    {
      id: 'INC-DEMO-1001',
      type: 'Multi-Vehicle Collision (Demo)',
      location: 'Sample Ring Road Junction — Fictional Area A',
      coordinates: { lat: 17.4021, lng: 78.5015 },
      timeReceived: new Date(now - 7 * 60 * 1000).toISOString(),
      priority: 'Critical',
      status: 'Pending', // Pending | Assigned | Completed
      severity: 'High (Demo Report)',
      affectedCount: 2,
      triageSummary: 'Demo triage note: One occupant reported not responding; bystander requested emergency care.',
      hospitalRecommendation: 'Demo Regional Trauma Centre (Sample) — Capability demo record',
      assignedAmbulanceId: null,
      dispatchStage: null,
      completedAt: null,
      isDemo: true,
      notes: ['Fictional sample incident loaded for prototype demonstration.']
    },
    {
      id: 'INC-DEMO-1002',
      type: 'Two-Wheeler Skid (Demo)',
      location: 'Sample Market Link Road — Fictional Area B',
      coordinates: { lat: 17.3695, lng: 78.4692 },
      timeReceived: new Date(now - 14 * 60 * 1000).toISOString(),
      priority: 'High',
      status: 'Pending',
      severity: null, // Intentionally unknown
      affectedCount: null, // Intentionally unknown
      triageSummary: null, // Intentionally unknown
      hospitalRecommendation: null, // Intentionally unknown
      assignedAmbulanceId: null,
      dispatchStage: null,
      completedAt: null,
      isDemo: true,
      notes: ['Partial fictional report demonstrating honest "Unknown" field display.']
    },
    {
      id: 'INC-DEMO-1003',
      type: 'Minor Rear-End Collision (Demo)',
      location: 'Sample Park Avenue — Fictional Area C',
      coordinates: { lat: 17.3910, lng: 78.4610 },
      timeReceived: new Date(now - 46 * 60 * 1000).toISOString(),
      priority: 'Medium',
      status: 'Completed',
      severity: 'Low (Demo Report)',
      affectedCount: 1,
      triageSummary: 'Demo triage note: Responding, breathing normally, no severe bleeding reported.',
      hospitalRecommendation: 'Demo City General Hospital (Sample)',
      assignedAmbulanceId: null,
      dispatchStage: 'Completed',
      completedAt: new Date(now - 18 * 60 * 1000).toISOString(),
      isDemo: true,
      notes: ['Completed fictional demo incident for KPI summary testing.']
    }
  ];
}

const SIMULATED_TEMPLATES = [
  {
    type: 'Highway Impact Alert (Simulated)',
    location: 'Sample Outer Bypass KM-14 — Fictional',
    lat: 17.4205,
    lng: 78.5140,
    priority: 'Critical',
    severity: 'High (Simulated)',
    affectedCount: 2,
    triageSummary: 'Simulated triage: Severe bleeding reported; direct pressure guidance displayed.',
    hospitalRecommendation: 'Demo Regional Trauma Centre (Sample)'
  },
  {
    type: 'Auto-Rickshaw Collision (Simulated)',
    location: 'Sample Central Crossing — Fictional',
    lat: 17.3765,
    lng: 78.4810,
    priority: 'High',
    severity: null,
    affectedCount: 3,
    triageSummary: null,
    hospitalRecommendation: 'Demo City General Hospital (Sample)'
  },
  {
    type: 'Unverified Motion Alert (Simulated)',
    location: 'Sample West Flyover — Fictional',
    lat: 17.3980,
    lng: 78.4495,
    priority: 'Medium',
    severity: null,
    affectedCount: null,
    triageSummary: null,
    hospitalRecommendation: null
  }
];

export function buildSimulatedIncident(seqNumber) {
  const tpl = SIMULATED_TEMPLATES[seqNumber % SIMULATED_TEMPLATES.length];
  const jitterLat = ((seqNumber % 5) - 2) * 0.004;
  const jitterLng = ((seqNumber % 7) - 3) * 0.003;

  return {
    id: `INC-DEMO-${1000 + seqNumber}`,
    type: tpl.type,
    location: tpl.location,
    coordinates: {
      lat: Number((tpl.lat + jitterLat).toFixed(5)),
      lng: Number((tpl.lng + jitterLng).toFixed(5))
    },
    timeReceived: new Date().toISOString(),
    priority: tpl.priority,
    status: 'Pending',
    severity: tpl.severity,
    affectedCount: tpl.affectedCount,
    triageSummary: tpl.triageSummary,
    hospitalRecommendation: tpl.hospitalRecommendation,
    assignedAmbulanceId: null,
    dispatchStage: null,
    completedAt: null,
    isDemo: true,
    notes: ['Manually generated simulated demo alert. Not a real emergency.']
  };
}
