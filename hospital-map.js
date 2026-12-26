/**
 * GoldenLink Leaflet + OpenStreetMap Map Controller
 *
 * - Lazy-loads Leaflet CSS & JS from unpkg CDN only when Hospital Finder is opened.
 * - Fails gracefully if offline or if the CDN is blocked (zero uncaught crashes).
 * - Cleans up all markers, listeners, and the Leaflet map instance on destroy().
 */

const LEAFLET_CSS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const LEAFLET_JS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';

let leafletLoadPromise = null;

export function ensureLeafletLoaded() {
  if (typeof window !== 'undefined' && window.L) {
    return Promise.resolve(window.L);
  }
  if (leafletLoadPromise) {
    return leafletLoadPromise;
  }

  leafletLoadPromise = new Promise((resolve, reject) => {
    if (!navigator.onLine) {
      leafletLoadPromise = null;
      reject(new Error('You appear to be offline. Map tiles and Leaflet require an internet connection.'));
      return;
    }

    if (!document.querySelector('link[data-leaflet-css]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = LEAFLET_CSS_URL;
      link.crossOrigin = '';
      link.setAttribute('data-leaflet-css', 'true');
      document.head.appendChild(link);
    }

    const existingScript = document.querySelector('script[data-leaflet-js]');
    if (existingScript && window.L) {
      resolve(window.L);
      return;
    }

    const script = existingScript || document.createElement('script');
    script.src = LEAFLET_JS_URL;
    script.crossOrigin = '';
    script.async = true;
    script.setAttribute('data-leaflet-js', 'true');

    const timeoutId = window.setTimeout(() => {
      leafletLoadPromise = null;
      reject(new Error('Timed out loading Leaflet map library. Check your network connection.'));
    }, 10000);

    script.addEventListener('load', () => {
      window.clearTimeout(timeoutId);
      if (window.L) resolve(window.L);
      else {
        leafletLoadPromise = null;
        reject(new Error('Leaflet loaded but window.L was unavailable.'));
      }
    }, { once: true });

    script.addEventListener('error', () => {
      window.clearTimeout(timeoutId);
      leafletLoadPromise = null;
      reject(new Error('Unable to load Leaflet map library from CDN (network or firewall blocked).'));
    }, { once: true });

    if (!existingScript) {
      document.head.appendChild(script);
    }
  });

  return leafletLoadPromise;
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class HospitalMapController {
  constructor(containerEl, { onSelectHospital } = {}) {
    this.containerEl = containerEl;
    this.onSelectHospital = typeof onSelectHospital === 'function' ? onSelectHospital : () => {};
    this.L = null;
    this.map = null;
    this.markerLayer = null;
    this.centerMarker = null;
    this.markersById = new Map();
    this.ready = false;
    this.destroyed = false;
  }

  async init(center = { lat: 17.3850, lng: 78.4867 }, zoom = 12) {
    const L = await ensureLeafletLoaded();
    if (this.destroyed || !this.containerEl) return false;

    this.L = L;
    this.map = L.map(this.containerEl, {
      zoomControl: true,
      scrollWheelZoom: false
    }).setView([center.lat, center.lng], zoom);

    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTRIBUTION,
      maxZoom: 19
    }).addTo(this.map);

    this.markerLayer = L.layerGroup().addTo(this.map);
    this.ready = true;

    // Ensure proper layout after CSS grid render
    window.setTimeout(() => {
      if (this.map && !this.destroyed) {
        this.map.invalidateSize();
      }
    }, 150);

    return true;
  }

  renderMarkers({ center, hospitals, selectedId, centerLabel = 'Search Location' }) {
    if (!this.ready || !this.map || !this.L || this.destroyed) return;

    const L = this.L;
    this.markerLayer.clearLayers();
    this.markersById.clear();

    if (this.centerMarker) {
      this.centerMarker.remove();
      this.centerMarker = null;
    }

    const bounds = [];

    if (center && typeof center.lat === 'number' && typeof center.lng === 'number') {
      const userIcon = L.divIcon({
        className: 'hf-user-marker-wrap',
        html: '<div class="hf-user-dot" aria-hidden="true"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      });

      this.centerMarker = L.marker([center.lat, center.lng], { icon: userIcon })
        .addTo(this.map)
        .bindPopup(`<strong>${escapeHtml(centerLabel)}</strong><br><small>${center.lat.toFixed(5)}, ${center.lng.toFixed(5)}</small>`);
      bounds.push([center.lat, center.lng]);
    }

    hospitals.forEach((h, idx) => {
      const rank = idx + 1;
      const isSelected = h.id === selectedId;
      const tierClass = h.matchTier === 'strong'
        ? 'hf-pin--strong'
        : h.matchTier === 'partial'
          ? 'hf-pin--partial'
          : h.matchTier === 'mismatch'
            ? 'hf-pin--mismatch'
            : 'hf-pin--unverified';

      const pinIcon = L.divIcon({
        className: 'hf-pin-wrap',
        html: `<div class="hf-pin ${tierClass} ${isSelected ? 'hf-pin--selected' : ''}"><span>${rank}</span></div>`,
        iconSize: [30, 36],
        iconAnchor: [15, 34],
        popupAnchor: [0, -32]
      });

      const sourceTag = h.isDemo ? 'DEMO SAMPLE (Not Real)' : 'OpenStreetMap';
      const marker = L.marker([h.lat, h.lng], { icon: pinIcon, title: h.name })
        .bindPopup(`
          <div style="min-width:190px; font-family: inherit;">
            <strong style="color:#0B192C;">#${rank} · ${escapeHtml(h.name)}</strong><br>
            <span style="font-size:11px; color:#52637A;">${escapeHtml(sourceTag)} · ${h.distanceKm.toFixed(1)} km</span><br>
            <span style="font-size:11px; color:#0E9384; font-weight:700;">Suitability Score: ${h.suitabilityScore}/100</span>
          </div>
        `);

      marker.on('click', () => {
        this.onSelectHospital(h.id);
      });

      marker.addTo(this.markerLayer);
      this.markersById.set(h.id, marker);
      bounds.push([h.lat, h.lng]);
    });

    if (bounds.length > 1) {
      this.map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    } else if (bounds.length === 1) {
      this.map.setView(bounds[0], 13);
    }
  }

  focusHospital(hospitalId) {
    if (!this.ready || !this.map || this.destroyed) return;
    const marker = this.markersById.get(hospitalId);
    if (!marker) return;
    const latLng = marker.getLatLng();
    this.map.panTo(latLng, { animate: true });
    marker.openPopup();
  }

  destroy() {
    this.destroyed = true;
    this.ready = false;
    this.markersById.clear();
    if (this.map) {
      try {
        this.map.remove();
      } catch {
        // Ignore teardown errors
      }
      this.map = null;
    }
    this.markerLayer = null;
    this.centerMarker = null;
  }
}
