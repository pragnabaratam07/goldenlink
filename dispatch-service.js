import { storage } from '../core/storage.js';
import { setState } from '../core/state.js';
import {
  AMBULANCE_STATUSES,
  createSeedAmbulances,
  createSeedIncidents,
  buildSimulatedIncident
} from '../data/demo-dispatch.js';

/**
 * GoldenLink Demo Dispatch Service
 *
 * Manages fictional demo incidents & demo ambulance fleet in localStorage.
 * - Enforces one active incident per ambulance (no double-assignment).
 * - Syncs incident & ambulance status deterministically.
 * - Never sends real SMS, calls emergency services, or contacts real providers.
 */

const STORAGE_KEY = 'dispatch_demo_state';

export class DispatchService {
  constructor() {
    this.data = null;
    this.loadError = null;
    this.load();
  }

  load() {
    this.loadError = null;
    try {
      const saved = storage.get(STORAGE_KEY, null);
      if (!saved) {
        this.data = this.createDefaultData();
        this.persist();
        return;
      }

      if (!Array.isArray(saved.incidents) || !Array.isArray(saved.ambulances)) {
        throw new Error('Stored demo dispatch data has an invalid format.');
      }

      this.data = {
        incidents: saved.incidents,
        ambulances: saved.ambulances,
        sequence: Number.isInteger(saved.sequence) ? saved.sequence : saved.incidents.length + 1
      };
      this.syncAppBadgeState();
    } catch (err) {
      this.loadError = err instanceof Error ? err.message : 'Unable to read demo dispatch storage.';
      this.data = { incidents: [], ambulances: [], sequence: 4 };
    }
  }

  createDefaultData() {
    return {
      incidents: createSeedIncidents(),
      ambulances: createSeedAmbulances(),
      sequence: 4
    };
  }

  persist() {
    const result = storage.set(STORAGE_KEY, this.data);
    this.syncAppBadgeState();
    return result;
  }

  syncAppBadgeState() {
    const pendingCount = this.data.incidents.filter((i) => i.status === 'Pending').length;
    setState({ demoPendingAlerts: pendingCount });
  }

  getSnapshot() {
    const incidents = this.data.incidents;
    const ambulances = this.data.ambulances;

    return {
      incidents: [...incidents],
      ambulances: [...ambulances],
      stats: {
        total: incidents.length,
        pending: incidents.filter((i) => i.status === 'Pending').length,
        assigned: incidents.filter((i) => i.status === 'Assigned').length,
        completed: incidents.filter((i) => i.status === 'Completed').length,
        availableAmbulances: ambulances.filter((a) => a.status === 'Available' && !a.assignedIncidentId).length
      },
      loadError: this.loadError
    };
  }

  getIncidentById(incidentId) {
    return this.data.incidents.find((i) => i.id === incidentId) || null;
  }

  getAmbulanceById(ambulanceId) {
    return this.data.ambulances.find((a) => a.id === ambulanceId) || null;
  }

  assignAmbulance(incidentId, ambulanceId) {
    const incident = this.getIncidentById(incidentId);
    const ambulance = this.getAmbulanceById(ambulanceId);

    if (!incident) return { ok: false, error: 'Selected incident was not found.' };
    if (!ambulance) return { ok: false, error: 'Selected demo ambulance was not found.' };
    if (incident.status === 'Completed') {
      return { ok: false, error: 'Cannot assign an ambulance to a completed incident.' };
    }
    if (incident.assignedAmbulanceId && incident.assignedAmbulanceId !== ambulanceId) {
      return {
        ok: false,
        error: `${incident.id} is already assigned to ${incident.assignedAmbulanceId}. Release that unit before reassigning.`
      };
    }
    if (ambulance.status !== 'Available' || (ambulance.assignedIncidentId && ambulance.assignedIncidentId !== incidentId)) {
      return {
        ok: false,
        error: `${ambulance.id} is currently ${ambulance.status} (${ambulance.assignedIncidentId || 'busy'}) and cannot be double-assigned.`
      };
    }

    const nowText = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    ambulance.status = 'Dispatched';
    ambulance.assignedIncidentId = incident.id;

    incident.status = 'Assigned';
    incident.assignedAmbulanceId = ambulance.id;
    incident.dispatchStage = 'Dispatched';
    incident.notes = Array.isArray(incident.notes) ? incident.notes : [];
    incident.notes.unshift(`[${nowText}] Demo assignment: ${ambulance.id} marked Dispatched (simulated — no real ambulance contacted).`);

    this.persist();
    return { ok: true, incident, ambulance };
  }

  updateAmbulanceStatus(ambulanceId, nextStatus) {
    if (!AMBULANCE_STATUSES.includes(nextStatus)) {
      return { ok: false, error: 'Invalid ambulance status.' };
    }

    const ambulance = this.getAmbulanceById(ambulanceId);
    if (!ambulance) return { ok: false, error: 'Demo ambulance not found.' };

    const nowText = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const prevIncidentId = ambulance.assignedIncidentId;
    const prevIncident = prevIncidentId ? this.getIncidentById(prevIncidentId) : null;

    if (nextStatus === 'Available') {
      ambulance.status = 'Available';
      ambulance.assignedIncidentId = null;

      if (prevIncident && prevIncident.status !== 'Completed') {
        prevIncident.status = 'Pending';
        prevIncident.assignedAmbulanceId = null;
        prevIncident.dispatchStage = null;
        prevIncident.notes = Array.isArray(prevIncident.notes) ? prevIncident.notes : [];
        prevIncident.notes.unshift(`[${nowText}] ${ambulance.id} returned to Available. Incident reopened as Pending (demo).`);
      }

      this.persist();
      return { ok: true, ambulance, incident: prevIncident, released: Boolean(prevIncident && prevIncident.status !== 'Completed') };
    }

    // Moving to an active stage requires an assigned incident (or stay honest!)
    ambulance.status = nextStatus;
    if (prevIncident && prevIncident.status !== 'Completed') {
      prevIncident.dispatchStage = nextStatus;
      prevIncident.status = 'Assigned';
      prevIncident.notes = Array.isArray(prevIncident.notes) ? prevIncident.notes : [];
      prevIncident.notes.unshift(`[${nowText}] ${ambulance.id} status updated to ${nextStatus} (simulated).`);
    }

    this.persist();
    return { ok: true, ambulance, incident: prevIncident, released: false };
  }

  completeIncident(incidentId) {
    const incident = this.getIncidentById(incidentId);
    if (!incident) return { ok: false, error: 'Incident not found.' };
    if (incident.status === 'Completed') {
      return { ok: false, error: 'Incident is already marked Completed.' };
    }

    const nowIso = new Date().toISOString();
    const nowText = new Date(nowIso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    let releasedAmbulance = null;

    if (incident.assignedAmbulanceId) {
      const amb = this.getAmbulanceById(incident.assignedAmbulanceId);
      if (amb) {
        amb.status = 'Available';
        amb.assignedIncidentId = null;
        releasedAmbulance = amb.id;
      }
    }

    incident.status = 'Completed';
    incident.dispatchStage = 'Completed';
    incident.completedAt = nowIso;
    incident.assignedAmbulanceId = null;
    incident.notes = Array.isArray(incident.notes) ? incident.notes : [];
    incident.notes.unshift(
      releasedAmbulance
        ? `[${nowText}] Incident marked Completed (demo). ${releasedAmbulance} returned to Available.`
        : `[${nowText}] Incident marked Completed (demo).`
    );

    this.persist();
    return { ok: true, incident, releasedAmbulance };
  }

  generateDemoAlert() {
    const seq = this.data.sequence;
    this.data.sequence = seq + 1;
    const newIncident = buildSimulatedIncident(seq);
    this.data.incidents.unshift(newIncident);
    this.persist();
    return newIncident;
  }

  resetDemoData() {
    this.loadError = null;
    this.data = this.createDefaultData();
    this.persist();
    return this.getSnapshot();
  }
}
