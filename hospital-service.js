import { CAPABILITY_DEFS } from '../data/demo-hospitals.js';

/**
 * GoldenLink Hospital Finder & Smart Matching Service
 *
 * - Geocoding: OpenStreetMap Nominatim API (no API key).
 * - Nearby Hospitals: OpenStreetMap Overpass API (no API key).
 * - Optional Driving Time: OSRM public demo routing server (only displayed when available).
 * - Strict Honesty Policy:
 *   * Never invents hospital names, addresses, or phone numbers.
 *   * Marks capabilities as 'unknown' / Not Verified unless explicitly tagged.
 *   * Never assumes a hospital has ICU, CT Scan, Blood Bank, or Neurosurgery without evidence.
 *   * Never claims real-time bed, doctor, or emergency readiness.
 */

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter'
];
const OSRM_ROUTE_URL = 'https://router.project-osrm.org/route/v1/driving';

export function computeDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 12000, externalSignal = null) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      window.clearTimeout(timeoutId);
      throw new DOMException('Request aborted', 'AbortError');
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    window.clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function geocodeLocation(query, signal = null) {
  const trimmed = String(query || '').trim();
  if (!trimmed) {
    throw new Error('Please enter a city, area, or landmark to search.');
  }

  const url = `${NOMINATIM_URL}?format=json&limit=1&q=${encodeURIComponent(trimmed)}`;
  const results = await fetchJsonWithTimeout(
    url,
    { headers: { Accept: 'application/json' } },
    10000,
    signal
  );

  if (!Array.isArray(results) || results.length === 0) {
    return null;
  }

  const first = results[0];
  return {
    lat: Number.parseFloat(first.lat),
    lng: Number.parseFloat(first.lon),
    label: first.display_name || trimmed
  };
}

function buildAddressFromTags(tags) {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:suburb'] || tags['addr:neighbourhood'],
    tags['addr:city'] || tags['addr:town'] || tags['addr:village'],
    tags['addr:state'],
    tags['addr:postcode']
  ].filter(Boolean);

  if (parts.length > 0) return parts.join(', ');
  if (tags['addr:full']) return tags['addr:full'];
  return null;
}

function parseCapabilitiesFromOsmTags(tags) {
  const specialty = String(tags['healthcare:speciality'] || tags.speciality || '').toLowerCase();
  const hasSpec = (term) => specialty.includes(term);

  const yesNoUnknown = (val) => {
    const clean = String(val || '').trim().toLowerCase();
    if (clean === 'yes' || clean === 'true' || clean === '24/7') return 'verified';
    if (clean === 'no' || clean === 'false') return 'unavailable';
    return 'unknown';
  };

  // Emergency Dept
  let emergency = yesNoUnknown(tags.emergency);
  if (emergency === 'unknown' && (hasSpec('emergency') || hasSpec('trauma'))) {
    emergency = 'verified';
  }

  // ICU Availability (OSM rarely carries this — strictly requires explicit evidence)
  let icu = yesNoUnknown(tags.icu || tags['healthcare:icu']);
  if (icu === 'unknown') {
    const bedsIcu = Number.parseInt(tags['beds:icu'], 10);
    if (Number.isFinite(bedsIcu) && bedsIcu > 0) icu = 'verified';
    else if (hasSpec('intensive_care') || hasSpec('critical_care')) icu = 'verified';
  }

  // CT Scan
  let ctScan = yesNoUnknown(tags.ct_scan || tags['medical_imaging:ct']);
  if (ctScan === 'unknown') {
    const imaging = String(tags.medical_imaging || '').toLowerCase();
    if (imaging.includes('ct') || hasSpec('ct_scan')) ctScan = 'verified';
  }

  // Blood Bank
  let bloodBank = yesNoUnknown(tags.blood_bank);
  if (bloodBank === 'unknown' && hasSpec('blood_bank')) {
    bloodBank = 'verified';
  }

  // Neurosurgery
  let neurosurgery = yesNoUnknown(tags.neurosurgery);
  if (neurosurgery === 'unknown' && hasSpec('neurosurgery')) {
    neurosurgery = 'verified';
  }

  return { emergency, icu, ctScan, bloodBank, neurosurgery };
}

function parseOsmElement(el, retrievedAt) {
  const lat = typeof el.lat === 'number' ? el.lat : el.center?.lat;
  const lng = typeof el.lon === 'number' ? el.lon : el.center?.lon;
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;

  const tags = el.tags || {};
  const rawName = tags.name || tags['name:en'] || '';
  const isHospital = tags.amenity === 'hospital' || tags.healthcare === 'hospital';

  return {
    id: `osm-${el.type}-${el.id}`,
    name: rawName.trim() || 'Unnamed Medical Facility (OpenStreetMap)',
    hasRealName: Boolean(rawName.trim()),
    facilityType: isHospital ? 'Hospital' : 'Clinic / Medical Facility',
    lat,
    lng,
    address: buildAddressFromTags(tags),
    phone: tags.phone || tags['contact:phone'] || tags['emergency:phone'] || null,
    website: tags.website || tags['contact:website'] || null,
    openingHours: tags.opening_hours || null,
    capabilities: parseCapabilitiesFromOsmTags(tags),
    source: 'OSM_OVERPASS',
    sourceLabel: 'OpenStreetMap (Overpass API)',
    isDemo: false,
    retrievedAt,
    demoNote: null,
    travelTimeMin: null,
    travelTimeSource: null
  };
}

export async function fetchNearbyHospitals(lat, lng, radiusMeters = 8000, signal = null) {
  const query = `
    [out:json][timeout:15];
    (
      node["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      way["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      relation["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      node["healthcare"="hospital"](around:${radiusMeters},${lat},${lng});
      way["healthcare"="hospital"](around:${radiusMeters},${lat},${lng});
      node["amenity"="clinic"]["emergency"="yes"](around:${radiusMeters},${lat},${lng});
    );
    out center tags 40;
  `.trim();

  let lastError = null;
  const retrievedAt = new Date().toISOString();

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const data = await fetchJsonWithTimeout(
        endpoint,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
          body: `data=${encodeURIComponent(query)}`
        },
        14000,
        signal
      );

      const elements = Array.isArray(data?.elements) ? data.elements : [];
      const seenKeys = new Set();
      const parsed = [];

      for (const el of elements) {
        const item = parseOsmElement(el, retrievedAt);
        if (!item) continue;
        // Light deduplication for overlapping node+way entries sharing exact name & near-identical coords
        const dedupeKey = `${item.name.toLowerCase()}|${item.lat.toFixed(3)}|${item.lng.toFixed(3)}`;
        if (seenKeys.has(dedupeKey)) continue;
        seenKeys.add(dedupeKey);
        parsed.push(item);
      }

      return { hospitals: parsed, retrievedAt, endpoint };
    } catch (err) {
      if (err?.name === 'AbortError' && signal?.aborted) {
        throw err;
      }
      lastError = err;
    }
  }

  throw lastError || new Error('Unable to reach OpenStreetMap Overpass API.');
}

/**
 * Best-effort driving ETA for a single hospital using the public OSRM routing server.
 * Returns null gracefully if unavailable — never fabricates travel time.
 */
export async function fetchEstimatedTravelTime(fromLat, fromLng, toLat, toLng, signal = null) {
  try {
    const url = `${OSRM_ROUTE_URL}/${fromLng},${fromLat};${toLng},${toLat}?overview=false`;
    const data = await fetchJsonWithTimeout(url, { headers: { Accept: 'application/json' } }, 7000, signal);
    const route = data?.routes?.[0];
    if (!route || typeof route.duration !== 'number') return null;
    return {
      minutes: Math.max(1, Math.round(route.duration / 60)),
      roadDistanceKm: Math.round((route.distance / 1000) * 10) / 10,
      source: 'OSRM Driving Route'
    };
  } catch {
    return null;
  }
}

/**
 * Smart Hospital Matching & Transparent Ranking
 *
 * Balances:
 * 1. Verified required capabilities (never treats 'unknown' as verified!)
 * 2. Verified emergency/trauma facility tags
 * 3. Distance proximity (and driving time when reliably fetched)
 *
 * Always returns human-readable reasons[] explaining why each facility was ranked.
 */
export function rankHospitals(hospitals, center, requiredCapIds = [], { verifiedOnly = false } = {}) {
  const capLabelMap = Object.fromEntries(CAPABILITY_DEFS.map((c) => [c.id, c.label]));

  const scored = hospitals.map((hospital) => {
    const distanceKm = computeDistanceKm(center.lat, center.lng, hospital.lat, hospital.lng);
    const verifiedList = [];
    const unknownList = [];
    const unavailableList = [];

    for (const def of CAPABILITY_DEFS) {
      const status = hospital.capabilities[def.id] || 'unknown';
      if (status === 'verified') verifiedList.push(def.id);
      else if (status === 'unavailable') unavailableList.push(def.id);
      else unknownList.push(def.id);
    }

    const reqTotal = requiredCapIds.length;
    const reqVerified = requiredCapIds.filter((id) => hospital.capabilities[id] === 'verified');
    const reqUnknown = requiredCapIds.filter((id) => (hospital.capabilities[id] || 'unknown') === 'unknown');
    const reqUnavailable = requiredCapIds.filter((id) => hospital.capabilities[id] === 'unavailable');

    // Transparent suitability score (0–100 scale, never distance alone)
    let score = 0;
    const reasons = [];

    // Factor 1: Distance proximity (max 30 points)
    const distanceScore = Math.max(0, Math.round(30 - Math.min(distanceKm, 15) * 1.8));
    score += distanceScore;

    // Factor 2: Required capability matches (max 45 points)
    if (reqTotal > 0) {
      const matchRatio = reqVerified.length / reqTotal;
      score += Math.round(matchRatio * 45);
      // Small explicit penalty only when a required facility is confirmed UNAVAILABLE
      score -= reqUnavailable.length * 10;

      if (reqVerified.length === reqTotal) {
        reasons.push(`All ${reqTotal} selected ${reqTotal === 1 ? 'capability' : 'capabilities'} verified${hospital.isDemo ? ' (Demo Sample)' : ''}.`);
      } else if (reqVerified.length > 0) {
        reasons.push(`${reqVerified.length} of ${reqTotal} selected capabilities verified: ${reqVerified.map((id) => capLabelMap[id]).join(', ')}.`);
      } else {
        reasons.push(`No selected capabilities are verified in this dataset.`);
      }

      if (reqUnknown.length > 0) {
        reasons.push(`${reqUnknown.length} selected ${reqUnknown.length === 1 ? 'capability is' : 'capabilities are'} Unknown / Not Verified.`);
      }
      if (reqUnavailable.length > 0) {
        reasons.push(`Marked unavailable: ${reqUnavailable.map((id) => capLabelMap[id]).join(', ')}.`);
      }
    } else {
      // Factor 2 (when no filter selected): Reward general verified emergency evidence (max 45 points)
      const capScore = Math.min(45, verifiedList.length * 9);
      score += capScore;
      if (verifiedList.length > 0) {
        reasons.push(`${verifiedList.length} verified capability tag${verifiedList.length === 1 ? '' : 's'}${hospital.isDemo ? ' (Demo Sample)' : ' from OSM'}.`);
      } else {
        reasons.push('Capability tags are Not Verified in OpenStreetMap — confirm by phone.');
      }
    }

    // Factor 3: Emergency department evidence bonus (max 25 points)
    if (hospital.capabilities.emergency === 'verified') {
      score += 20;
      if (hospital.facilityType === 'Hospital' || hospital.facilityType.startsWith('Hospital')) {
        score += 5;
      }
      reasons.push(`Emergency department tagged${hospital.isDemo ? ' (Demo Sample)' : ' on OpenStreetMap'}.`);
    } else if (hospital.facilityType.startsWith('Hospital')) {
      score += 8;
      reasons.push('Listed as a hospital, but emergency department readiness is Not Verified.');
    } else {
      reasons.push('Clinic/medical facility — emergency trauma capability is Not Verified.');
    }

    // Factor 4: Distance explanation (plus travel time only if reliably retrieved)
    if (hospital.travelTimeMin !== null) {
      reasons.push(`${distanceKm.toFixed(1)} km straight-line · est. ${hospital.travelTimeMin} min drive (${hospital.travelTimeSource}).`);
    } else {
      reasons.push(`${distanceKm.toFixed(1)} km straight-line distance (driving ETA unavailable).`);
    }

    score = Math.max(0, Math.min(100, score));

    let matchTier = 'unverified';
    if (reqTotal > 0) {
      if (reqVerified.length === reqTotal) matchTier = 'strong';
      else if (reqVerified.length > 0) matchTier = 'partial';
      else if (reqUnavailable.length === reqTotal) matchTier = 'mismatch';
    } else {
      if (score >= 70) matchTier = 'strong';
      else if (score >= 42) matchTier = 'partial';
    }

    return {
      ...hospital,
      distanceKm,
      verifiedList,
      unknownList,
      unavailableList,
      reqVerified,
      reqUnknown,
      reqUnavailable,
      suitabilityScore: score,
      matchTier,
      reasons
    };
  });

  // Optional strict filter: show only facilities with ALL selected capabilities verified
  const filtered = (verifiedOnly && requiredCapIds.length > 0)
    ? scored.filter((h) => h.reqVerified.length === requiredCapIds.length)
    : scored;

  // Sort by Suitability Score DESC, then Distance ASC (never distance alone!)
  filtered.sort((a, b) => {
    if (b.suitabilityScore !== a.suitabilityScore) return b.suitabilityScore - a.suitabilityScore;
    return a.distanceKm - b.distanceKm;
  });

  return filtered;
}
