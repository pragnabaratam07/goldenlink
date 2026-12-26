/**
 * Clearly Labelled DEMO / SAMPLE Hospital Records
 *
 * IMPORTANT:
 * - These are fictional prototype records used ONLY when the user turns on Demo Mode
 *   (for example, offline or when Overpass API lacks detailed capability tags).
 * - They are NOT real hospitals, do NOT contain real phone numbers, and do NOT
 *   represent confirmed real-time bed, ICU, doctor, or emergency readiness.
 */

export const DEMO_REFERENCE_CENTER = {
  lat: 17.3850,
  lng: 78.4867,
  label: 'Demo Reference Location (Sample Grid — Not Live Data)'
};

export const CAPABILITY_DEFS = [
  { id: 'emergency', label: 'Emergency Dept' },
  { id: 'icu', label: 'ICU Availability' },
  { id: 'ctScan', label: 'CT Scan' },
  { id: 'bloodBank', label: 'Blood Bank' },
  { id: 'neurosurgery', label: 'Neurosurgery' }
];

/**
 * Generates sample hospitals offset around a chosen center coordinate so the
 * map markers, capability filters, and smart ranking can be demonstrated anywhere.
 */
export function buildDemoHospitals(center = DEMO_REFERENCE_CENTER) {
  const retrievedAt = new Date().toISOString();

  const templates = [
    {
      id: 'demo-h1',
      name: 'Demo Regional Trauma Centre (Sample)',
      facilityType: 'Hospital (Demo Sample)',
      offsetLat: 0.029,
      offsetLng: 0.022,
      address: 'Sample Sector 4, Ring Road — Demo Record Only',
      phone: null,
      capabilities: {
        emergency: 'verified',
        icu: 'verified',
        ctScan: 'verified',
        bloodBank: 'verified',
        neurosurgery: 'verified'
      },
      demoNote: 'Sample full-capability trauma record to illustrate capability-weighted ranking vs closer clinics.'
    },
    {
      id: 'demo-h2',
      name: 'Demo City General Hospital (Sample)',
      facilityType: 'Hospital (Demo Sample)',
      offsetLat: -0.012,
      offsetLng: 0.016,
      address: 'Sample Avenue 12, Central Block — Demo Record Only',
      phone: null,
      capabilities: {
        emergency: 'verified',
        icu: 'verified',
        ctScan: 'verified',
        bloodBank: 'unknown',
        neurosurgery: 'unknown'
      },
      demoNote: 'Sample hospital with partial capability tags (Blood Bank and Neurosurgery marked Unknown).'
    },
    {
      id: 'demo-h3',
      name: 'Demo Local Emergency Clinic (Sample)',
      facilityType: 'Clinic (Demo Sample)',
      offsetLat: 0.005,
      offsetLng: -0.006,
      address: 'Sample Market Lane — Demo Record Only',
      phone: null,
      capabilities: {
        emergency: 'verified',
        icu: 'unavailable',
        ctScan: 'unavailable',
        bloodBank: 'unavailable',
        neurosurgery: 'unavailable'
      },
      demoNote: 'Closer facility included specifically to show why GoldenLink does NOT rank by distance alone.'
    },
    {
      id: 'demo-h4',
      name: 'Demo Neuro & Orthopaedic Institute (Sample)',
      facilityType: 'Hospital (Demo Sample)',
      offsetLat: -0.026,
      offsetLng: -0.021,
      address: 'Sample Medical District — Demo Record Only',
      phone: null,
      capabilities: {
        emergency: 'verified',
        icu: 'verified',
        ctScan: 'verified',
        bloodBank: 'unknown',
        neurosurgery: 'verified'
      },
      demoNote: 'Sample specialist record demonstrating Neurosurgery matching with an Unknown blood bank tag.'
    },
    {
      id: 'demo-h5',
      name: 'Demo Community Health Centre (Sample)',
      facilityType: 'Clinic (Demo Sample)',
      offsetLat: 0.018,
      offsetLng: -0.028,
      address: 'Sample West Road — Demo Record Only',
      phone: null,
      capabilities: {
        emergency: 'unknown',
        icu: 'unknown',
        ctScan: 'unknown',
        bloodBank: 'unknown',
        neurosurgery: 'unknown'
      },
      demoNote: 'Demonstrates honest handling when a facility has no verified capability information.'
    }
  ];

  return templates.map((t) => ({
    id: t.id,
    name: t.name,
    facilityType: t.facilityType,
    lat: center.lat + t.offsetLat,
    lng: center.lng + t.offsetLng,
    address: t.address,
    phone: t.phone,
    website: null,
    openingHours: null,
    capabilities: { ...t.capabilities },
    source: 'DEMO',
    sourceLabel: 'DEMO SAMPLE (Not Real Hospital)',
    isDemo: true,
    retrievedAt,
    demoNote: t.demoNote,
    travelTimeMin: null,
    travelTimeSource: null
  }));
}
