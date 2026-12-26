# GoldenLink — Closing India's Golden Hour Gap

**Road Safety Innovation Challenge & Hackathon 2027**  
**Theme 3: Emergency Care that Saves Crash Victims**

GoldenLink is a browser-first emergency response coordination prototype designed around three connected stages:

1. **Stage 01 — Automatic Crash Detection & Alerts**: Browser motion/orientation readiness and Geolocation coordinate capture with countdown safeguards.
2. **Stage 02 — Bystander First Aid & Voice Triage**: Calm trauma care guidance and optional Web Speech API voice interaction for good Samaritans.
3. **Stage 03 — Capability-Based Hospital Pre-Alert**: OpenStreetMap + Leaflet mapping foundation paired with trauma capability filtering and ER pre-alerts.

> **Prototype / Demo Notice**  
> GoldenLink is a hackathon web prototype built with zero paid APIs and no external backend. **No real ambulances, dispatch centers, or hospitals are connected**, and no fabricated emergency statistics are displayed.  
> For a **real emergency in India**, immediately dial **112** (National Emergency Response) or **108** (Ambulance Service).

---

## Current Phase: Modules 1–4 Implemented (`v0.5.0-ambulance-dashboard`)

### Implemented Modules
- **Project Foundation & Design System**:
  - Semantic **HTML5** shell with accessible landmarks, skip link, and prototype notice strip.
  - Consistent **CSS3 Design System** (`dark navy`, `white`, `emergency red`, and `teal`) using custom properties.
  - Modular **Vanilla JavaScript (ES6)** architecture with hash-based routing and automatic route cleanup hooks.
  - Responsive navigation header and slide-over mobile drawer covering all 7 required views.
  - Professional **Landing Page** with brand emblem, tagline, Emergency Access modal, 3-stage pipeline, target-user role cards, and live browser API readiness checks.
  - Reusable UI components: inline SVG icon registry, Loading / Empty / Error state panels, Emergency Access modal, and Toast notifications.
  - Safe namespaced `localStorage` wrapper and live browser API capability detector.

- **Stage 01 — Crash Detection Module (`js/services/crash-detector.js` & `js/views/crash-detection.js`)**:
  - **Dashboard & Status Indicators**: Live status strip showing Detection Status, Motion Sensor availability, GPS availability, and active multi-sample filter threshold.
  - **Start / Stop Monitoring Controls**: Requests browser permissions cleanly inside the user click gesture (including iOS 13+ `requestPermission()` support) and cleanly tears down listeners, GPS watches, and timers when stopped or when navigating away.
  - **Motion & Orientation Monitoring**: Displays real `DeviceMotion` (X, Y, Z, net magnitude, session peak) and `DeviceOrientation` (alpha, beta, gamma, baseline tilt delta) readings when supported and permitted. Honestly detects and reports `Unsupported`, `Permission Denied`, or `No Hardware Events` (common on desktop PCs) without ever fabricating sensor readings.
  - **GPS Monitoring**: Uses `navigator.geolocation.watchPosition` to display latitude, longitude, accuracy, heading, and speed (converted to km/h; explicitly labelled `Unavailable` when null or stationary).
  - **Multi-Sample Safety Filtering**: Never declares a crash from a single spike. Uses linear acceleration (or subtracts `9.81 m/s²` gravity fallback), a 4-sample moving average, a sliding window requiring **3 readings ≥ 22 m/s² within 1.5s**, secondary corroboration (≥ 40° orientation shift or sustained elevated magnitude), and a 20-second cooldown.
  - **Demo Crash Simulation**: Dedicated **"Simulate Crash (Demo)"** button that triggers a clearly labelled simulated countdown on any device (desktop or mobile) without presenting it as a real detected accident.
  - **15-Second Cancellation Countdown**: High-contrast modal overlay with circular SVG progress ring and prominent **"I'm Safe — Cancel Alert"** button.
    - Cancelling shows a confirmation screen and logs `CANCELLED_BY_USER` locally.
    - Letting the timer expire generates a **Demo Emergency Alert Preview** (JSON summary + copy action) clearly confirming **no SMS sent, no call placed, and no ambulance/hospital notified**.
  - **Local Prototype Event Log**: Stores recent demo/prototype alert outcomes under `localStorage` (`goldenlink_v1_crash_events`) with a Clear Log control.

- **Stage 02 — Emergency First Aid & Voice Triage (`js/data/first-aid-content.js`, `js/services/voice-assistant.js`, `js/views/first-aid.js`)**:
  - **Emergency Call Banner**: Persistent, clickable `tel:112` and `tel:108` buttons (never auto-dials) clearly stating that GoldenLink does **not** contact an ambulance automatically.
  - **Three-Step Yes/No Voice Triage**: Large, mobile-friendly buttons walking through:
    1. *Is the injured person responding?*
    2. *Is the person breathing normally?*
    3. *Is there severe bleeding?*
    Includes step progress indicator, Back navigation, and **Start Again** reset button.
  - **Conservative First-Aid Guidance**: Always-accessible quick-reference cards and triage-prioritized instructions for:
    - Unconscious but breathing normally
    - Not breathing normally (call emergency services, follow dispatcher instructions; CPR/AED guidance only where appropriate)
    - Severe bleeding (firm, direct pressure with a clean cloth or dressing; follow dispatcher instructions)
    - Suspected neck or spine injury (avoid unnecessary movement unless immediate danger)
  - **Strict Safety Rules**: Explicitly warns against giving food, water, or medication to an unconscious person, and against moving seriously injured people unless there is immediate danger. Never diagnoses injuries or replaces trained medical professionals.
  - **Multilingual Support**: Full translations for **English**, **Telugu (`తెలుగు`)**, **Hindi (`हिन्दी`)**, and **Odia (`ଓଡ଼ିଆ`)**, covering questions, buttons, warnings, disclaimers, and all instruction cards. Selected language persists in `localStorage` (`goldenlink_v1_first_aid_lang`).
  - **Web Speech API Text-to-Speech**: Optional auto-read toggle, per-question & per-card **Read Aloud** buttons, **Stop Voice** button, and automatic cancellation when navigating away. Gracefully falls back to text mode if unsupported or if a regional OS voice pack is missing.
  - **Local Triage Summary**: Stores the latest non-diagnostic triage answer summary under `goldenlink_v1_latest_triage_summary` in `localStorage`.

- **Stage 03 — Hospital Finder & Smart Hospital Matching (`js/data/demo-hospitals.js`, `js/services/hospital-service.js`, `js/services/hospital-map.js`, `js/views/hospital-finder.js`)**:
  - **Location Search & GPS**: Search by city, area, or landmark via **OpenStreetMap Nominatim** with selectable search radius (`5 / 8 / 15 / 25 km`), or click **Use My GPS** after browser permission.
  - **Interactive Leaflet + OpenStreetMap Map**: Lazy-loads **Leaflet 1.9.4** only when visiting Hospital Finder, renders color-coded numbered markers synced with the ranked hospital list, handles offline/CDN errors gracefully, and calls `map.remove()` on route leave to prevent memory leaks.
  - **Live Nearby Hospitals (Overpass API)**: Fetches real hospitals and emergency-tagged clinics via OpenStreetMap Overpass API with fallback endpoint support. Never invents hospital names, addresses, or phone numbers — missing names are shown as `Unnamed Medical Facility (OpenStreetMap)`.
  - **Hospital Capability Filters**: Interactive toggles for **Emergency Dept**, **ICU Availability**, **CT Scan**, **Blood Bank**, and **Neurosurgery**, plus **Show verified matches only**. Missing OSM tags are strictly displayed as **Unknown / Not Verified** — never assumed available.
  - **Smart Hospital Matching**: Computes a transparent `0–100` suitability score combining distance proximity, verified required capability matches, and emergency-department tag evidence (never distance alone). Displays explicit `reasons[]` explaining why each hospital was ranked there.
  - **Optional Driving Time Estimate**: Queries **OSRM** public driving routing on selection as a best-effort estimate; shows **Unavailable** when offline or when routing does not respond.
  - **Hospital Detail Panel**: Shows facility name, source badge (`Live OpenStreetMap` vs `DEMO SAMPLE`), address/coordinates, straight-line distance & optional ETA, contact details when listed, separate **Verified** and **Unknown / Not Verified** capability columns, explicit unavailable warnings, ranking explanation, clickable **Directions on OpenStreetMap** link, First Aid link, and **Call 108** button.
  - **Clearly Labelled Demo Mode**: Toggleable offline-ready mode containing 5 fictional sample hospitals (`DEMO SAMPLE — Not Real Hospital`) designed to demonstrate capability filtering and why a closer clinic does not outrank a more capable trauma hospital.
  - **Safety & Reliability**: Displays the last data retrieval timestamp, explicit offline/loading/empty/error states, and a persistent **112 / 108** warning reminding users not to delay emergency care while searching.

- **Module 4 — Ambulance Dashboard & Emergency Dispatch (`js/data/demo-dispatch.js`, `js/services/dispatch-service.js`, `js/views/ambulance-dashboard.js`)**:
  - **KPI Summary Strip**: Displays Total Demo Alerts, Pending Alerts (with red notification badge), Assigned Alerts, Completed Alerts, and Available Demo Units.
  - **Emergency Alerts Queue**: Filterable table (`All`, `Pending`, `Assigned`, `Completed`) listing unique Incident ID, incident type, location, time received, priority level, status, and **View Details** action.
  - **Incident Details Panel**: Shows Incident ID, reported location & GPS coordinates, crash severity, affected count, first-aid triage summary, hospital recommendation, dispatch activity log, and OpenStreetMap directions link. Missing fields are honestly shown as **Unknown**.
  - **Demo Ambulance Fleet & Safe Assignment**: Fictional units (`AMB-DEMO-01`..`04`) with placeholder registrations, simulated coordinates, status dropdown (`Available`, `Dispatched`, `En Route`, `At Scene`, `Transporting`), **Assign Demo Ambulance** control, and **Mark Completed** action. Prevents double-assigning an already busy unit and persists all changes in `localStorage` (`goldenlink_v1_dispatch_demo_state`).
  - **Interactive Simulated Map**: Reuses the shared lazy-loaded Leaflet + OpenStreetMap loader (`ensureLeafletLoaded`) to plot demo incident markers and simulated ambulance positions (clearly distinguished from live GPS tracking), with automatic `map.remove()` cleanup on route leave.
  - **Demo Controls & Notifications**: Includes **Generate Demo Alert**, **Reset Demo Data** with accessible confirmation modal, pending-alert notification badges, and toast confirmations for assignments and status changes.

### Known Limitations (Modules 1–4 Prototype)
- **Not a certified crash-detection system**: Smartphone/browser accelerometers and gyroscopes are uncalibrated compared to automotive airbag/eCall sensors and can yield false positives or miss real impacts.
- **Background tab throttling**: Mobile and desktop browsers throttle or pause sensor/timer events when the tab is backgrounded or the screen locks.
- **Desktop hardware absence**: Most desktop/laptop browsers expose `DeviceMotionEvent` / `DeviceOrientationEvent` in the DOM while emitting zero hardware readings; the UI explicitly reports `No Hardware Events` after 3 seconds instead of simulating fake streams.
- **Regional voice pack availability**: Web Speech API (`speechSynthesis`) voices depend on the user's operating system and browser. Telugu (`te-IN`) or Odia (`or-IN`) voices may not be pre-installed on every desktop device; when absent, the UI displays a clear fallback notice while keeping all translated written text available.
- **Not a medical diagnosis tool**: First-aid content provides conservative general guidance only and cannot replace trained responders or emergency dispatcher instructions.
- **OpenStreetMap completeness & no real-time capacity**: Community-maintained OSM data rarely includes verified ICU, CT scan, blood bank, or neurosurgery tags and provides **no real-time bed, ICU capacity, doctor, or ER readiness data**. Public Nominatim, Overpass, and OSRM endpoints are rate-limited and require internet access.
- **No connection to India's 108 dispatch network**: Ambulance Dashboard uses fictional demo incidents and simulated vehicle locations persisted locally in `localStorage`. **No real ambulances are dispatched, no SMS is sent, and no emergency call is placed.**

Hospital ER Dashboard and Admin Dashboard remain cleanly preserved as foundation shells ready for the next step.

---

## Project Structure

```text
emergency care/
├── index.html                        # App shell, prototype strip, semantic landmarks
├── README.md                         # Project documentation & run instructions
├── assets/
│   └── icons/
│       └── favicon.svg               # GoldenLink shield-pulse brand emblem
├── css/
│   ├── tokens.css                    # Design system variables (palette, spacing, type, radii)
│   ├── base.css                      # Reset, typography, focus styles, animations
│   ├── layout.css                    # Utility banner, header, mobile drawer, grid, footer
│   ├── components.css                # Buttons, badges, cards, alerts, states, modal, toasts
│   ├── pages.css                     # Hero landing layout, stage pipeline, module shells
│   ├── crash-detection.css           # Crash Detection dashboard, telemetry & countdown overlay
│   ├── first-aid.css                 # Mobile-first First Aid, language selector & triage UI
│   ├── hospital-finder.css           # Hospital Finder map, filters, ranking list & detail panel
│   └── ambulance-dashboard.css       # Ambulance KPIs, alerts queue, fleet & simulated dispatch map
└── js/
    ├── app.js                        # Entry point & route registry
    ├── core/
    │   ├── router.js                 # Hash-based ES6 client router with cleanup & 404 fallback
    │   ├── storage.js                # Namespaced localStorage persistence wrapper
    │   ├── capabilities.js           # Real browser API & environment detector
    │   └── state.js                  # Lightweight reactive state store
    ├── services/
    │   ├── crash-detector.js         # Motion/Orientation/GPS monitoring, filtering & 15s countdown
    │   ├── voice-assistant.js        # Web Speech API text-to-speech helper with regional fallback
    │   ├── hospital-service.js       # Nominatim, Overpass, optional OSRM & smart ranking logic
    │   ├── hospital-map.js           # Lazy-loaded Leaflet + OpenStreetMap map controller
    │   └── dispatch-service.js       # Demo alert assignment, status rules & localStorage persistence
    ├── data/
    │   ├── demo-config.js            # Navigation metadata & transparent prototype config
    │   ├── first-aid-content.js      # English, Telugu, Hindi & Odia first-aid triage content
    │   ├── demo-hospitals.js         # Clearly labelled sample hospital records for Demo Mode
    │   └── demo-dispatch.js          # Fictional demo incidents & placeholder ambulance fleet
    ├── components/
    │   ├── icons.js                  # Reusable inline SVG icon registry
    │   ├── navbar.js                 # Responsive top header, mobile drawer, global footer
    │   ├── states.js                 # Loading, Empty, and Error state panels + preview binder
    │   ├── modal.js                  # Accessible Emergency Quick-Access modal
    │   └── toast.js                  # Non-blocking notification toast system
    └── views/
        ├── module-shell.js           # Shared layout builder for module foundation pages
        ├── home.js                   # Landing page view
        ├── crash-detection.js        # Stage 1 live Crash Detection dashboard & overlay
        ├── first-aid.js              # Stage 2 multilingual First Aid & 3-step voice triage
        ├── hospital-finder.js        # Stage 3 Leaflet Hospital Finder & smart matching
        ├── ambulance-dashboard.js    # Module 4 Ambulance Dashboard & simulated dispatch system
        ├── hospital-dashboard.js     # Hospital ER pre-alert foundation shell
        └── admin-dashboard.js        # Diagnostics & storage admin shell
```

---

## Design System Palette

| Role | Color | Hex |
| :--- | :--- | :--- |
| Primary Navy | Deep Command Navy | `#0B192C` |
| Elevated Navy | Slate Navy | `#132944` |
| Clean Surface | Crisp White / Soft Ice | `#FFFFFF` / `#F8FAFC` |
| Emergency Action | Signal Red | `#D92D20` |
| Medical Coordination | Clinical Teal | `#0E9384` |

---

## How to Run Locally

Because GoldenLink uses native ES6 JavaScript modules (`<script type="module">`), open it through a local HTTP server instead of double-clicking `index.html` (`file://`).

### Option 1: Python (Recommended — pre-installed on this machine)

```powershell
cd "c:\Users\pragn\OneDrive\Desktop\emergency care"
python -m http.server 8080
```

Then open your browser and visit:

```text
http://localhost:8080
```

Stop the server anytime with `Ctrl + C`.

### Option 2: VS Code Live Server

1. Open the `emergency care` folder in VS Code.
2. Right-click `index.html` and select **Open with Live Server**.

---

## Browser API Notes

- **Geolocation, DeviceMotion, DeviceOrientation, and Web Speech API** depend on browser support, hardware availability, and user permission.
- Most browsers restrict Geolocation and Microphone APIs to **secure contexts** (`https://` or `http://localhost`).
- Desktop browsers typically report DeviceMotion/DeviceOrientation as exposed or unsupported depending on the browser; mobile devices provide real sensor streams when permissions are granted.
- OpenStreetMap tiles (to be wired in Stage 3 with Leaflet) require an active internet connection.
