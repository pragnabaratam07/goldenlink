
import { storage } from '../core/storage.js';
import { DispatchService } from './dispatch-service.js';

const STORAGE_KEY = 'hospital_er_demo_state';

const CASE_STATUSES = [
  'Awaiting Review',
  'Acknowledged',
  'Preparing',
  'Ready',
  'Patient Received',
  'Closed'
];

const READINESS_ITEMS = [
  { id: 'trauma-bay', label: 'Trauma bay prepared' },
  { id: 'medical-team', label: 'Emergency medical team alerted' },
  { id: 'equipment', label: 'Emergency equipment checked' },
  { id: 'oxygen', label: 'Oxygen and airway support ready' },
  { id: 'blood', label: 'Blood bank availability checked' },
  { id: 'imaging', label: 'Imaging facilities checked' }
];

const PRIORITY_ORDER = {
  Critical: 1,
  High: 2,
  Medium: 3,
  Low: 4
};

function createDefaultCaseState() {
  return {
    acknowledged: false,
    acknowledgedAt: null,
    caseStatus: 'Awaiting Review',
    checklist: READINESS_ITEMS.map(item => ({
      ...item,
      checked: false
    })),
    notes: [],
    updatedAt: null
  };
}

function getIncidentId(incident, index = 0) {
  return incident.id || incident.incidentId || `DEMO-CASE-${index + 1}`;
}

function createActivity(incidentId, message) {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    incidentId,
    message,
    timestamp: new Date().toISOString()
  };
}

export class HospitalERService {
  constructor() {
    this.dispatchService = new DispatchService();
    this.data = {
      cases: {},
      activity: []
    };
    this.loadError = null;
    this.load();
  }

  load() {
    try {
      const saved = storage.get(STORAGE_KEY, null);

      if (
        saved &&
        typeof saved === 'object' &&
        saved.cases &&
        typeof saved.cases === 'object' &&
        !Array.isArray(saved.cases)
      ) {
        this.data = {
          cases: saved.cases,
          activity: Array.isArray(saved.activity)
            ? saved.activity
            : []
        };
      }

      this.syncWithDispatch();
    } catch (error) {
      this.loadError = error.message || 'Unable to load ER demo data.';
      this.data = {
        cases: {},
        activity: []
      };
    }
  }

  persist() {
    const result = storage.set(STORAGE_KEY, this.data);

    if (!result.ok) {
      this.loadError = result.error || 'Unable to save ER data.';
    } else {
      this.loadError = null;
    }

    return result;
  }

  getDispatchIncidents() {
    const snapshot = this.dispatchService.getSnapshot();
    return Array.isArray(snapshot.incidents)
      ? snapshot.incidents
      : [];
  }

  syncWithDispatch() {
    const incidents = this.getDispatchIncidents();
    let changed = false;

    incidents.forEach((incident, index) => {
      const id = getIncidentId(incident, index);

      if (!this.data.cases[id]) {
        this.data.cases[id] = createDefaultCaseState();
        changed = true;
      }
    });

    if (changed) {
      this.persist();
    }
  }

  getCaseState(incidentId) {
    return this.data.cases[incidentId] || null;
  }

  getSnapshot() {
    this.syncWithDispatch();

    const incidents = this.getDispatchIncidents();

    const cases = incidents.map((incident, index) => {
      const id = getIncidentId(incident, index);
      const erCase = this.data.cases[id] || createDefaultCaseState();

      const completedItems = erCase.checklist.filter(
        item => item.checked
      ).length;

      const totalItems = erCase.checklist.length;

      return {
        ...incident,
        erId: id,
        erCase,
        readiness: {
          completed: completedItems,
          total: totalItems,
          percentage: totalItems
            ? Math.round((completedItems / totalItems) * 100)
            : 0
        }
      };
    });

    cases.sort((a, b) => {
      const priorityA = PRIORITY_ORDER[a.priority] || 99;
      const priorityB = PRIORITY_ORDER[b.priority] || 99;

      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }

      const etaA = Number.isFinite(a.etaMinutes)
        ? a.etaMinutes
        : Infinity;
      const etaB = Number.isFinite(b.etaMinutes)
        ? b.etaMinutes
        : Infinity;

      return etaA - etaB;
    });

    return {
      cases,
      activity: [...this.data.activity],
      stats: {
        total: cases.length,
        unacknowledged: cases.filter(
          item => !item.erCase.acknowledged
        ).length,
        acknowledged: cases.filter(
          item => item.erCase.acknowledged
        ).length,
        ready: cases.filter(
          item => item.erCase.caseStatus === 'Ready'
        ).length,
        preparing: cases.filter(
          item => item.erCase.caseStatus === 'Preparing'
        ).length
      },
      loadError: this.loadError
    };
  }

  acknowledgeCase(incidentId) {
    const erCase = this.getCaseState(incidentId);
    if (!erCase) return { ok: false, error: 'Case not found.' };

    erCase.acknowledged = true;
    erCase.acknowledgedAt = new Date().toISOString();
    erCase.caseStatus = 'Acknowledged';
    erCase.updatedAt = new Date().toISOString();

    this.data.activity.unshift(
      createActivity(incidentId, 'ER pre-alert acknowledged.')
    );

    return this.persist();
  }

  setReadinessItem(incidentId, itemId, checked) {
    const erCase = this.getCaseState(incidentId);
    if (!erCase) return { ok: false, error: 'Case not found.' };

    const item = erCase.checklist.find(
      entry => entry.id === itemId
    );

    if (!item) return { ok: false, error: 'Checklist item not found.' };

    item.checked = Boolean(checked);
    erCase.updatedAt = new Date().toISOString();

    this.data.activity.unshift(
      createActivity(
        incidentId,
        `${item.label}: ${item.checked ? 'completed' : 'unchecked'}.`
      )
    );

    return this.persist();
  }

  updateCaseStatus(incidentId, newStatus) {
    const erCase = this.getCaseState(incidentId);

    if (!erCase) return { ok: false, error: 'Case not found.' };

    if (!CASE_STATUSES.includes(newStatus)) {
      return { ok: false, error: 'Invalid ER case status.' };
    }

    erCase.caseStatus = newStatus;
    erCase.updatedAt = new Date().toISOString();

    this.data.activity.unshift(
      createActivity(incidentId, `ER case status changed to ${newStatus}.`)
    );

    return this.persist();
  }

  addNote(incidentId, noteText) {
    const erCase = this.getCaseState(incidentId);
    const text = String(noteText || '').trim();

    if (!erCase) return { ok: false, error: 'Case not found.' };
    if (!text) return { ok: false, error: 'Please enter a note.' };

    const note = {
      text,
      timestamp: new Date().toISOString()
    };

    erCase.notes.unshift(note);
    erCase.updatedAt = new Date().toISOString();

    this.data.activity.unshift(
      createActivity(incidentId, 'ER staff added a case note.')
    );

    return this.persist();
  }

  resetDemoData() {
    this.data = {
      cases: {},
      activity: []
    };

    this.syncWithDispatch();
    return this.persist();
  }
}

export { CASE_STATUSES, READINESS_ITEMS };
