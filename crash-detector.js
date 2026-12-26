import { storage } from '../core/storage.js';

/**
 * GoldenLink Crash Detection Service (Prototype)
 *
 * IMPORTANT SAFETY & HONESTY NOTES:
 * - Experimental browser prototype — NOT a certified automotive crash-detection system.
 * - Never declares a real crash from a single accelerometer reading.
 * - Uses multi-sample spike confirmation + optional orientation-change corroboration.
 * - Clearly separates real browser sensor data from DEMO_SIMULATION events.
 * - Never sends SMS, places phone calls, or contacts real emergency services.
 */

export const CRASH_CONFIG = {
  impactThresholdMs2: 22.0,     // Net linear acceleration threshold (prototype value)
  minSpikeSamples: 3,           // Minimum high-G readings required within window
  spikeWindowMs: 1500,          // Sliding window for spike confirmation
  orientationShiftDeg: 40,      // Corroborating tilt delta (beta/gamma) in degrees
  cooldownMs: 20000,            // Cooldown between automatic candidate alerts
  countdownSeconds: 15,         // Cancellation window before demo alert preview
  noDataTimeoutMs: 3000,        // Honest timeout when API exists but emits no readings
  gravityMs2: 9.80665,
  maxHistoryItems: 15,
  storageKey: 'crash_events',
  latestAlertKey: 'latest_crash_alert_preview'
};

function round(value, decimals = 2) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function getMotionApiSupported() {
  return typeof window !== 'undefined' && 'DeviceMotionEvent' in window;
}

function getOrientationApiSupported() {
  return typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
}

function getGpsApiSupported() {
  return typeof navigator !== 'undefined' && 'geolocation' in navigator;
}

export class CrashDetector {
  constructor(onUpdate) {
    this.onUpdate = typeof onUpdate === 'function' ? onUpdate : () => {};

    this.motionHandler = (event) => this.handleDeviceMotion(event);
    this.orientationHandler = (event) => this.handleDeviceOrientation(event);

    this.gpsWatchId = null;
    this.countdownTimerId = null;
    this.noMotionTimerId = null;
    this.noOrientationTimerId = null;

    this.spikeTimestamps = [];
    this.recentMagnitudes = [];
    this.baselineOrientation = null;
    this.lastAlertTriggeredAt = 0;

    this.state = this.createInitialState();
  }

  createInitialState() {
    const isSecure = typeof window !== 'undefined' && (
      window.isSecureContext ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1'
    );

    return {
      isMonitoring: false,
      isSecureContext: isSecure,

      motion: {
        supported: getMotionApiSupported(),
        status: getMotionApiSupported() ? 'idle' : 'unsupported', // idle | requesting | active | no_data | denied | unsupported
        error: null,
        hasRealReading: false,
        x: null,
        y: null,
        z: null,
        netMagnitude: null,
        smoothedMagnitude: null,
        peakMagnitude: 0,
        usingGravityFallback: false,
        spikeCountInWindow: 0,
        lastUpdated: null
      },

      orientation: {
        supported: getOrientationApiSupported(),
        status: getOrientationApiSupported() ? 'idle' : 'unsupported', // idle | requesting | active | no_data | denied | unsupported
        error: null,
        hasRealReading: false,
        alpha: null,
        beta: null,
        gamma: null,
        tiltDelta: null,
        lastUpdated: null
      },

      gps: {
        supported: getGpsApiSupported(),
        status: getGpsApiSupported() ? 'idle' : 'unsupported', // idle | acquiring | active | denied | unavailable | timeout | unsupported
        error: null,
        latitude: null,
        longitude: null,
        accuracy: null,
        speedMs: null,
        speedKmh: null,
        heading: null,
        lastUpdated: null
      },

      alert: {
        phase: 'none', // none | countdown | cancelled | preview
        source: null,  // DEMO_SIMULATION | PROTOTYPE_SENSOR_CANDIDATE
        remainingSeconds: CRASH_CONFIG.countdownSeconds,
        triggeredAt: null,
        resolvedAt: null,
        reason: null,
        snapshot: null,
        previewPayload: null
      },

      history: this.loadHistory(),
      lastRejectedSpikeNote: null
    };
  }

  getState() {
    return this.state;
  }

  emit() {
    this.onUpdate(this.state);
  }

  loadHistory() {
    const saved = storage.get(CRASH_CONFIG.storageKey, []);
    return Array.isArray(saved) ? saved : [];
  }

  recordHistory(entry) {
    const updated = [entry, ...this.state.history].slice(0, CRASH_CONFIG.maxHistoryItems);
    this.state.history = updated;
    storage.set(CRASH_CONFIG.storageKey, updated);
  }

  clearHistory() {
    this.state.history = [];
    storage.remove(CRASH_CONFIG.storageKey);
    storage.remove(CRASH_CONFIG.latestAlertKey);
    this.emit();
  }

  async requestIosPermissionIfNeeded(SensorCtor) {
    if (SensorCtor && typeof SensorCtor.requestPermission === 'function') {
      const result = await SensorCtor.requestPermission();
      return result === 'granted';
    }
    return true;
  }

  async startMonitoring() {
    if (this.state.isMonitoring) return;

    // Reset filter buffers & transient readings before starting fresh
    this.spikeTimestamps = [];
    this.recentMagnitudes = [];
    this.baselineOrientation = null;
    this.state.isMonitoring = true;
    this.state.lastRejectedSpikeNote = null;
    this.state.motion.peakMagnitude = 0;
    this.state.motion.spikeCountInWindow = 0;
    this.state.motion.error = null;
    this.state.orientation.error = null;
    this.state.gps.error = null;

    // Trigger iOS permission prompts synchronously inside user-gesture flow where applicable
    const motionPermPromise = this.state.motion.supported
      ? this.requestIosPermissionIfNeeded(window.DeviceMotionEvent)
      : Promise.resolve(false);

    const orientationPermPromise = this.state.orientation.supported
      ? this.requestIosPermissionIfNeeded(window.DeviceOrientationEvent)
      : Promise.resolve(false);

    if (this.state.motion.supported) {
      this.state.motion.status = 'requesting';
    }
    if (this.state.orientation.supported) {
      this.state.orientation.status = 'requesting';
    }
    this.startGpsWatch();
    this.emit();

    // Motion Sensor Setup
    if (this.state.motion.supported) {
      try {
        const granted = await motionPermPromise;
        if (!this.state.isMonitoring) return;
        if (granted) {
          window.addEventListener('devicemotion', this.motionHandler, true);
          this.state.motion.status = 'waiting';
          this.state.motion.hasRealReading = false;
          this.noMotionTimerId = window.setTimeout(() => {
            if (this.state.isMonitoring && !this.state.motion.hasRealReading) {
              this.state.motion.status = 'no_data';
              this.state.motion.error =
                'DeviceMotion API is exposed by this browser, but no hardware accelerometer events were received (common on desktop PCs/laptops).';
              this.emit();
            }
          }, CRASH_CONFIG.noDataTimeoutMs);
        } else {
          this.state.motion.status = 'denied';
          this.state.motion.error = 'Motion sensor permission was denied by the browser or user.';
        }
      } catch (err) {
        this.state.motion.status = 'denied';
        this.state.motion.error = err instanceof Error
          ? err.message
          : 'Unable to request motion sensor permission.';
      }
    }

    // Orientation Sensor Setup
    if (this.state.orientation.supported) {
      try {
        const granted = await orientationPermPromise;
        if (!this.state.isMonitoring) return;
        if (granted) {
          window.addEventListener('deviceorientation', this.orientationHandler, true);
          this.state.orientation.status = 'waiting';
          this.state.orientation.hasRealReading = false;
          this.noOrientationTimerId = window.setTimeout(() => {
            if (this.state.isMonitoring && !this.state.orientation.hasRealReading) {
              this.state.orientation.status = 'no_data';
              this.state.orientation.error =
                'DeviceOrientation API is exposed, but no gyroscope/tilt events were emitted by this device.';
              this.emit();
            }
          }, CRASH_CONFIG.noDataTimeoutMs);
        } else {
          this.state.orientation.status = 'denied';
          this.state.orientation.error = 'Orientation sensor permission was denied.';
        }
      } catch (err) {
        this.state.orientation.status = 'denied';
        this.state.orientation.error = err instanceof Error
          ? err.message
          : 'Unable to request orientation permission.';
      }
    }

    this.emit();
  }

  startGpsWatch() {
    if (!this.state.gps.supported) {
      this.state.gps.status = 'unsupported';
      this.state.gps.error = 'This browser does not support the Geolocation API.';
      return;
    }

    if (!this.state.isSecureContext) {
      this.state.gps.status = 'unavailable';
      this.state.gps.error = 'Geolocation requires a secure context (HTTPS or http://localhost).';
      return;
    }

    this.state.gps.status = 'acquiring';
    this.state.gps.error = null;

    try {
      this.gpsWatchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude, accuracy, speed, heading } = position.coords;
          const speedMs = typeof speed === 'number' && Number.isFinite(speed) && speed >= 0 ? speed : null;
          this.state.gps.status = 'active';
          this.state.gps.error = null;
          this.state.gps.latitude = round(latitude, 6);
          this.state.gps.longitude = round(longitude, 6);
          this.state.gps.accuracy = round(accuracy, 1);
          this.state.gps.speedMs = speedMs !== null ? round(speedMs, 2) : null;
          this.state.gps.speedKmh = speedMs !== null ? round(speedMs * 3.6, 1) : null;
          this.state.gps.heading = typeof heading === 'number' && Number.isFinite(heading) ? round(heading, 0) : null;
          this.state.gps.lastUpdated = new Date().toISOString();
          this.emit();
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            this.state.gps.status = 'denied';
            this.state.gps.error = 'Location permission denied. Enable location access in browser site settings to read live GPS.';
          } else if (error.code === error.TIMEOUT) {
            this.state.gps.status = 'timeout';
            this.state.gps.error = 'GPS request timed out. Move to an open area or check device location services.';
          } else {
            this.state.gps.status = 'unavailable';
            this.state.gps.error = 'GPS position is currently unavailable on this device.';
          }
          this.emit();
        },
        {
          enableHighAccuracy: true,
          maximumAge: 3000,
          timeout: 12000
        }
      );
    } catch (err) {
      this.state.gps.status = 'unavailable';
      this.state.gps.error = err instanceof Error ? err.message : 'Unable to start GPS monitoring.';
    }
  }

  handleDeviceMotion(event) {
    if (!this.state.isMonitoring) return;

    const linear = event.acceleration;
    const withGravity = event.accelerationIncludingGravity;

    let rawX = null;
    let rawY = null;
    let rawZ = null;
    let usedFallback = false;

    if (linear && (linear.x !== null || linear.y !== null || linear.z !== null)) {
      rawX = linear.x ?? 0;
      rawY = linear.y ?? 0;
      rawZ = linear.z ?? 0;
    } else if (withGravity && (withGravity.x !== null || withGravity.y !== null || withGravity.z !== null)) {
      rawX = withGravity.x ?? 0;
      rawY = withGravity.y ?? 0;
      rawZ = withGravity.z ?? 0;
      usedFallback = true;
    } else {
      return;
    }

    if (this.noMotionTimerId) {
      window.clearTimeout(this.noMotionTimerId);
      this.noMotionTimerId = null;
    }

    const totalMag = Math.sqrt(rawX * rawX + rawY * rawY + rawZ * rawZ);
    const netMag = usedFallback ? Math.max(0, totalMag - CRASH_CONFIG.gravityMs2) : totalMag;

    // 4-sample moving average smoothing to reduce jitter
    this.recentMagnitudes.push(netMag);
    if (this.recentMagnitudes.length > 4) {
      this.recentMagnitudes.shift();
    }
    const smoothed = this.recentMagnitudes.reduce((sum, v) => sum + v, 0) / this.recentMagnitudes.length;

    const now = Date.now();
    this.state.motion.status = 'active';
    this.state.motion.error = null;
    this.state.motion.hasRealReading = true;
    this.state.motion.usingGravityFallback = usedFallback;
    this.state.motion.x = round(rawX, 2);
    this.state.motion.y = round(rawY, 2);
    this.state.motion.z = round(rawZ, 2);
    this.state.motion.netMagnitude = round(netMag, 2);
    this.state.motion.smoothedMagnitude = round(smoothed, 2);
    this.state.motion.peakMagnitude = round(Math.max(this.state.motion.peakMagnitude, netMag), 2);
    this.state.motion.lastUpdated = new Date(now).toISOString();

    // Multi-sample filtering: prune old spikes outside sliding window
    this.spikeTimestamps = this.spikeTimestamps.filter((t) => now - t <= CRASH_CONFIG.spikeWindowMs);

    if (netMag >= CRASH_CONFIG.impactThresholdMs2) {
      this.spikeTimestamps.push(now);
    }

    this.state.motion.spikeCountInWindow = this.spikeTimestamps.length;

    // Only trigger a PROTOTYPE candidate alert when:
    // 1. Not already in an active countdown/alert phase
    // 2. Cooldown period has elapsed
    // 3. Multiple high-G samples occurred within the sliding window (never on a single reading!)
    // 4. Secondary corroboration: orientation shift >= threshold OR sustained smoothed magnitude >= 0.75 * threshold
    const cooldownElapsed = now - this.lastAlertTriggeredAt >= CRASH_CONFIG.cooldownMs;
    const enoughSpikes = this.spikeTimestamps.length >= CRASH_CONFIG.minSpikeSamples;
    const tiltShift = this.state.orientation.tiltDelta ?? 0;
    const hasCorroboration =
      tiltShift >= CRASH_CONFIG.orientationShiftDeg ||
      smoothed >= CRASH_CONFIG.impactThresholdMs2 * 0.75;

    if (this.spikeTimestamps.length === 1 && netMag >= CRASH_CONFIG.impactThresholdMs2) {
      this.state.lastRejectedSpikeNote =
        `Single spike ignored (${round(netMag, 1)} m/s²). Requires ${CRASH_CONFIG.minSpikeSamples} readings within ${CRASH_CONFIG.spikeWindowMs / 1000}s plus corroboration.`;
    }

    if (this.state.alert.phase === 'none' && cooldownElapsed && enoughSpikes && hasCorroboration) {
      this.lastAlertTriggeredAt = now;
      this.spikeTimestamps = [];
      this.beginAlertCountdown({
        source: 'PROTOTYPE_SENSOR_CANDIDATE',
        reason: `Multi-sample motion threshold reached (${CRASH_CONFIG.minSpikeSamples} readings ≥ ${CRASH_CONFIG.impactThresholdMs2} m/s² within ${CRASH_CONFIG.spikeWindowMs / 1000}s; tilt Δ ${round(tiltShift, 1)}°).`
      });
      return;
    }

    this.emit();
  }

  handleDeviceOrientation(event) {
    if (!this.state.isMonitoring) return;
    if (event.alpha === null && event.beta === null && event.gamma === null) return;

    if (this.noOrientationTimerId) {
      window.clearTimeout(this.noOrientationTimerId);
      this.noOrientationTimerId = null;
    }

    const alpha = round(event.alpha ?? 0, 1);
    const beta = round(event.beta ?? 0, 1);
    const gamma = round(event.gamma ?? 0, 1);

    if (!this.baselineOrientation) {
      this.baselineOrientation = { alpha, beta, gamma };
    } else {
      // Gently adapt baseline when motion is calm
      const netMag = this.state.motion.netMagnitude ?? 0;
      if (netMag < 4) {
        this.baselineOrientation = {
          alpha,
          beta: this.baselineOrientation.beta * 0.85 + beta * 0.15,
          gamma: this.baselineOrientation.gamma * 0.85 + gamma * 0.15
        };
      }
    }

    const dBeta = Math.abs(beta - this.baselineOrientation.beta);
    const dGamma = Math.abs(gamma - this.baselineOrientation.gamma);
    const tiltDelta = round(Math.max(dBeta, dGamma), 1);

    this.state.orientation.status = 'active';
    this.state.orientation.error = null;
    this.state.orientation.hasRealReading = true;
    this.state.orientation.alpha = alpha;
    this.state.orientation.beta = beta;
    this.state.orientation.gamma = gamma;
    this.state.orientation.tiltDelta = tiltDelta;
    this.state.orientation.lastUpdated = new Date().toISOString();

    this.emit();
  }

  stopMonitoring() {
    this.state.isMonitoring = false;

    window.removeEventListener('devicemotion', this.motionHandler, true);
    window.removeEventListener('deviceorientation', this.orientationHandler, true);

    if (this.noMotionTimerId) {
      window.clearTimeout(this.noMotionTimerId);
      this.noMotionTimerId = null;
    }
    if (this.noOrientationTimerId) {
      window.clearTimeout(this.noOrientationTimerId);
      this.noOrientationTimerId = null;
    }

    if (this.gpsWatchId !== null && getGpsApiSupported()) {
      navigator.geolocation.clearWatch(this.gpsWatchId);
      this.gpsWatchId = null;
    }

    if (this.state.motion.supported && this.state.motion.status !== 'denied') {
      this.state.motion.status = 'idle';
    }
    if (this.state.orientation.supported && this.state.orientation.status !== 'denied') {
      this.state.orientation.status = 'idle';
    }
    if (this.state.gps.supported && this.state.gps.status !== 'denied') {
      this.state.gps.status = 'idle';
    }

    this.spikeTimestamps = [];
    this.recentMagnitudes = [];
    this.state.motion.spikeCountInWindow = 0;

    this.emit();
  }

  captureSnapshot(source) {
    const gps = this.state.gps;
    const motion = this.state.motion;
    const orientation = this.state.orientation;

    return {
      source,
      timestamp: new Date().toISOString(),
      location: gps.status === 'active'
        ? {
            latitude: gps.latitude,
            longitude: gps.longitude,
            accuracyMeters: gps.accuracy,
            speedKmh: gps.speedKmh
          }
        : null,
      motionData: source === 'DEMO_SIMULATION'
        ? null
        : (motion.hasRealReading
            ? {
                netMagnitudeMs2: motion.netMagnitude,
                peakMagnitudeMs2: motion.peakMagnitude,
                orientationDeltaDeg: orientation.tiltDelta
              }
            : null)
    };
  }

  triggerDemoSimulation() {
    if (this.state.alert.phase === 'countdown') return;
    this.beginAlertCountdown({
      source: 'DEMO_SIMULATION',
      reason: 'Manually triggered via "Simulate Crash (Demo)". This is NOT a real detected road accident.'
    });
  }

  beginAlertCountdown({ source, reason }) {
    this.clearCountdownTimer();

    const triggeredAt = new Date().toISOString();
    const snapshot = this.captureSnapshot(source);

    this.state.alert = {
      phase: 'countdown',
      source,
      remainingSeconds: CRASH_CONFIG.countdownSeconds,
      triggeredAt,
      resolvedAt: null,
      reason,
      snapshot,
      previewPayload: null
    };

    this.emit();

    this.countdownTimerId = window.setInterval(() => {
      const next = this.state.alert.remainingSeconds - 1;
      if (next <= 0) {
        this.clearCountdownTimer();
        this.finalizeDemoAlertPreview();
      } else {
        this.state.alert.remainingSeconds = next;
        this.emit();
      }
    }, 1000);
  }

  cancelAlert() {
    if (this.state.alert.phase !== 'countdown') return;
    this.clearCountdownTimer();

    const resolvedAt = new Date().toISOString();
    const { source, triggeredAt, reason } = this.state.alert;

    this.state.alert = {
      ...this.state.alert,
      phase: 'cancelled',
      remainingSeconds: 0,
      resolvedAt
    };

    this.recordHistory({
      id: `evt_${Date.now()}`,
      source,
      outcome: 'CANCELLED_BY_USER',
      reason,
      triggeredAt,
      resolvedAt,
      hasGps: Boolean(this.state.alert.snapshot && this.state.alert.snapshot.location)
    });

    this.emit();
  }

  finalizeDemoAlertPreview() {
    const resolvedAt = new Date().toISOString();
    const { source, triggeredAt, reason, snapshot } = this.state.alert;

    const previewPayload = {
      protocol: 'GoldenLink-Prototype-Alert-v1',
      mode: 'DEMO_PREVIEW_ONLY — NO EXTERNAL DISPATCH',
      isSimulatedDemo: source === 'DEMO_SIMULATION',
      source,
      note: source === 'DEMO_SIMULATION'
        ? 'SIMULATED CRASH EVENT (Demo Mode). Not a real accident.'
        : 'PROTOTYPE SENSOR CANDIDATE. Not a certified crash detection event.',
      triggeredAt,
      previewGeneratedAt: resolvedAt,
      coordinates: snapshot.location
        ? snapshot.location
        : { status: 'UNAVAILABLE', reason: 'Live GPS not active at trigger time' },
      sensorSummary: snapshot.motionData
        ? snapshot.motionData
        : { status: source === 'DEMO_SIMULATION' ? 'N/A (Demo Simulation)' : 'UNAVAILABLE' },
      dispatchActionsTaken: {
        smsSent: false,
        emergencyCallPlaced: false,
        ambulanceDispatched: false,
        hospitalNotified: false
      },
      realEmergencyGuidanceIndia: 'For a real emergency, dial 112 or 108 immediately.'
    };

    storage.set(CRASH_CONFIG.latestAlertKey, previewPayload);

    this.state.alert = {
      ...this.state.alert,
      phase: 'preview',
      remainingSeconds: 0,
      resolvedAt,
      previewPayload
    };

    this.recordHistory({
      id: `evt_${Date.now()}`,
      source,
      outcome: 'DEMO_PREVIEW_GENERATED',
      reason,
      triggeredAt,
      resolvedAt,
      hasGps: Boolean(snapshot.location)
    });

    this.emit();
  }

  dismissAlertPanel() {
    if (this.state.alert.phase === 'countdown') return;
    this.state.alert = {
      phase: 'none',
      source: null,
      remainingSeconds: CRASH_CONFIG.countdownSeconds,
      triggeredAt: null,
      resolvedAt: null,
      reason: null,
      snapshot: null,
      previewPayload: null
    };
    this.emit();
  }

  clearCountdownTimer() {
    if (this.countdownTimerId !== null) {
      window.clearInterval(this.countdownTimerId);
      this.countdownTimerId = null;
    }
  }

  destroy() {
    this.clearCountdownTimer();
    this.stopMonitoring();
  }
}
