/**
 * GoldenLink Core Browser API Capability Detector
 * Performs honest, live runtime checks without mocking permissions or hardware.
 */

export function detectBrowserCapabilities() {
  const isSecure = typeof window !== 'undefined' && (
    window.isSecureContext ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );

  const hasSpeechRecognition = typeof window !== 'undefined' && Boolean(
    window.SpeechRecognition || window.webkitSpeechRecognition
  );

  const hasSpeechSynthesis = typeof window !== 'undefined' && 'speechSynthesis' in window;

  let localStorageAvailable = false;
  try {
    const probeKey = '__goldenlink_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    localStorageAvailable = true;
  } catch {
    localStorageAvailable = false;
  }

  return [
    {
      id: 'geolocation',
      label: 'Geolocation API',
      supported: 'geolocation' in navigator,
      statusText: 'geolocation' in navigator ? 'Available' : 'Unsupported',
      detail: 'geolocation' in navigator
        ? (isSecure ? 'Secure context ready for GPS permission prompt' : 'Requires HTTPS or localhost for access')
        : 'Browser does not expose navigator.geolocation'
    },
    {
      id: 'deviceMotion',
      label: 'DeviceMotion API',
      supported: 'DeviceMotionEvent' in window,
      statusText: 'DeviceMotionEvent' in window ? 'API Exposed' : 'Unsupported',
      detail: 'DeviceMotionEvent' in window
        ? 'Hardware accelerometer stream depends on device & permission'
        : 'Desktop browser does not expose motion events'
    },
    {
      id: 'deviceOrientation',
      label: 'DeviceOrientation API',
      supported: 'DeviceOrientationEvent' in window,
      statusText: 'DeviceOrientationEvent' in window ? 'API Exposed' : 'Unsupported',
      detail: 'DeviceOrientationEvent' in window
        ? 'Gyroscope / tilt reading depends on mobile hardware'
        : 'Orientation sensor events not exposed'
    },
    {
      id: 'webSpeech',
      label: 'Web Speech API',
      supported: hasSpeechRecognition || hasSpeechSynthesis,
      statusText: (hasSpeechRecognition && hasSpeechSynthesis)
        ? 'Voice I/O Ready'
        : hasSpeechSynthesis
          ? 'Speech Output Only'
          : hasSpeechRecognition
            ? 'Speech Input Only'
            : 'Unsupported',
      detail: (hasSpeechRecognition && hasSpeechSynthesis)
        ? 'SpeechRecognition & SpeechSynthesis available'
        : hasSpeechSynthesis
          ? 'Voice readout supported; mic recognition unavailable in this browser'
          : 'No Web Speech API detected'
    },
    {
      id: 'localStorage',
      label: 'LocalStorage Persistence',
      supported: localStorageAvailable,
      statusText: localStorageAvailable ? 'Available' : 'Blocked',
      detail: localStorageAvailable
        ? 'Ready for client-side prototype data storage'
        : 'Disabled by browser privacy or storage policy'
    }
  ];
}

export function getCapabilityById(id) {
  return detectBrowserCapabilities().find((cap) => cap.id === id) || null;
}

export function getEnvironmentSnapshot() {
  const width = window.innerWidth;
  let breakpoint = 'Desktop';
  if (width < 640) breakpoint = 'Mobile';
  else if (width < 1024) breakpoint = 'Tablet';

  return {
    online: navigator.onLine,
    secureContext: Boolean(window.isSecureContext),
    viewport: `${width} × ${window.innerHeight}px`,
    breakpoint,
    protocol: window.location.protocol.replace(':', '').toUpperCase()
  };
}
