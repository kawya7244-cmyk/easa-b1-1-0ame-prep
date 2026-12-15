// Phase 2D-2 (v1.4.1): Realistic 3D M11 Aircraft on Jacks & "Three Greens" Gear Swing Test (ATA 32)
// Full 3D depth-sorted CAD airliner (contoured nose + cockpit glass, 3D thickness swept wings + winglets,
// twin underwing turbofan nacelles, true 3D cylindrical tires with hubs, articulating oleo struts +
// side braces + gear doors, heavy tripod jacks), ready-to-swing cockpit controls, fault simulation,
// and click-to-inspect ATA 32 components.

let rafId = null;
let resizeHandler = null;

const SWING_PARTS = [
  {
    id: 'jacks',
    num: 1,
    ata: 'ATA 07-10 · JACKING',
    name: 'Tripod Wing & Nose Jacks + Tail Trestle',
    badge: '3-POINT LEVEL SUPPORT',
    color: '#f59e0b',
    purpose: 'Safely elevates the entire aircraft clear of the hangar floor so the landing gear can swing freely through full retraction and extension cycles.',
    workflow: [
      'Verify aircraft weight & CG limits, hangar doors closed (no wind), and install spherical jacking pads at the 2 main wing spars and forward fuselage.',
      'Raise all 3 jacks simultaneously to keep the fuselage level (monitored via plumb bob or inclinometer) and spin mechanical lock collars down as you go.',
      'Position a tail safety trestle lightly under the aft fuselage—never load it as a primary jack.'
    ],
    trap: 'Exam Trap! Always raise and lower all 3 jacks evenly to avoid twisting the airframe structure, and NEVER leave an aircraft on jacks without mechanical lock collars engaged.',
    focusCam: { yaw: 0.58, pitch: 0.18, zoom: 1.4, panX: 0, panY: 18 }
  },
  {
    id: 'nlg',
    num: 2,
    ata: 'ATA 32-20 · NOSE GEAR',
    name: 'Nose Landing Gear (Forward Retract)',
    badge: 'STEERABLE · FORWARD SWING',
    color: '#38bdf8',
    purpose: 'Supports the forward fuselage, provides ground steering, and retracts forward into the nose wheel well so airflow assists emergency gravity extension.',
    workflow: [
      'Before retraction, internal centering cams align the nose wheels straight ahead so they fit cleanly into the narrow nose bay.',
      'Hydraulic actuator unlocks the drag brace over-center lock and swings the strut forward until the uplock hook latches.',
      'During gravity free-fall, aerodynamic drag pushes the forward-retracting NLG aft and down into its downlock.'
    ],
    trap: 'Exam Trap! Most airliner nose gears retract FORWARD specifically so ram-air drag helps push the gear down and locked during an emergency gravity free-fall extension.',
    focusCam: { yaw: 0.72, pitch: 0.14, zoom: 1.85, panX: 115, panY: 16 }
  },
  {
    id: 'mlg',
    num: 3,
    ata: 'ATA 32-10 · MAIN GEAR',
    name: 'Main Landing Gear (Inward Retract)',
    badge: 'PRIMARY LOAD · SIDE BRACE',
    color: '#818cf8',
    purpose: 'Absorbs primary landing impact loads and retracts inward into the fuselage belly wheel well via hydraulic actuators and folding side stays.',
    workflow: [
      'On retraction, hydraulic pressure releases the side-stay downlock actuator and folds the strut inward into the belly bay.',
      'Spinning main wheels are automatically braked during retraction (auto-brake on retract) to prevent gyroscopic vibration in the wheel well.',
      'On extension, the actuator drives the leg down until the side-brace snaps over-center into mechanical downlock.'
    ],
    trap: 'Exam Trap! Main wheels are automatically braked as they retract (nose wheels hit rubber snubbers in the bay) to stop tire rotation before entering the confined wheel well.',
    focusCam: { yaw: 0.34, pitch: 0.14, zoom: 1.8, panX: -5, panY: 18 }
  },
  {
    id: 'locks',
    num: 4,
    ata: 'ATA 32-60 · INDICATION',
    name: 'Uplocks, Downlocks & Proximity Sensors',
    badge: 'THREE GREENS · PSEU',
    color: '#22c55e',
    purpose: 'Mechanically locks each gear in the UP or DOWN position and signals the cockpit annunciator panel via inductive proximity sensors.',
    workflow: [
      'When all 3 downlock proximity sensors detect targets closed, the cockpit displays THREE GREENS (safe to land).',
      'Whenever gear position disagrees with the cockpit lever (in transit or jammed), RED UNLOCKED/TRANSIT lights illuminate.',
      'Once all gears are up, locked, and doors closed, all lights extinguish (dark cockpit philosophy).'
    ],
    trap: 'Exam Trap! Leaving a ground downlock safety pin installed during a gear swing blocks the downlock release—triggering a RED transit/disagreement warning and risking hydraulic damage.',
    focusCam: { yaw: 0.22, pitch: 0.22, zoom: 1.75, panX: 0, panY: 12 }
  },
  {
    id: 'freefall',
    num: 5,
    ata: 'ATA 32-30 · EMERGENCY',
    name: 'Emergency Gravity Free-Fall Extension',
    badge: 'ZERO-HYDRAULIC BACKUP',
    color: '#ef4444',
    purpose: 'Extends and locks all three landing gears mechanically if normal hydraulic pressure (3,000 PSI) is completely lost.',
    workflow: [
      'Pulling/cranking the cockpit gravity extension handle opens the hydraulic bypass/vent valve so trapped fluid can return to the reservoir.',
      'Mechanical cables or an electric backup motor physically release the gear door and gear uplock hooks.',
      'Gravity and slipstream airflow swing all 3 struts down until spring-assisted over-center downlocks snap into THREE GREENS.'
    ],
    trap: 'Exam Trap! Gravity extension ONLY extends the gear—once extended via free-fall, the gear cannot be retracted again until hydraulic power is restored and the bypass valve is reset.',
    focusCam: { yaw: -0.42, pitch: 0.16, zoom: 1.55, panX: 0, panY: 10 }
  }
];

export function stopGearSwing3DLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler);
    resizeHandler = null;
  }
}

export function renderGearSwing3D(container) {
  stopGearSwing3DLoop();

  const state = {
    yaw: 0.56,
    pitch: 0.16,
    zoom: 1.0,
    panX: 0,
    panY: 8,
    camAnim: null,
    focusId: null,
    hoverId: null,
    popupMinimized: false,
    showLabels: true,
    // Pre-swing safety state (Ready to swing immediately out of the box!)
    chkJacks: true,
    chkPinsRemoved: true,
    chkHydPower: true,
    chkClear: true,
    // Gear simulation state
    lever: 'DOWN',         // 'DOWN' | 'UP'
    hydPsi: 3000,          // 3000 | 0
    freeFallActive: false,
    // 0.0 = DOWN & LOCKED, 1.0 = UP & LOCKED
    // 0.00..0.22: doors open | 0.22..0.78: gear swings | 0.78..1.00: doors close
    progress: 0.0,
    pinJamWarning: false,
    time: 0,
    hitRegions: []
  };

  container.innerHTML = `
    <div class="card">
      <div class="card-title">
        <span>🛫 3D M11 Aircraft on Jacks &amp; "Three Greens" Gear Swing Test (ATA 32)</span>
        <span class="stat-pill">Click Any Part · Drag Orbit · Scroll/Pinch Zoom</span>
      </div>

      <div class="canvas3d-wrap" id="gs-canvas-wrap">
        <canvas id="gs-canvas"></canvas>

        <div class="hud-overlay">
          <span class="hud-chip" id="gs-hud-status">🟢 THREE GREENS · DOWN &amp; LOCKED</span>
          <span class="hud-chip" id="gs-hud-hyd">⚡ HYD: 3000 PSI · PINS: REMOVED</span>
        </div>

        <div class="hover-pill hidden" id="gs-hover-pill"></div>
        <div class="part-popup hidden" id="gs-part-popup"></div>

        <div class="canvas3d-quickbar" aria-label="3D gear swing controls">
          <button type="button" class="qbar-btn" id="gs-zoom-in" title="Zoom In">➕</button>
          <button type="button" class="qbar-btn" id="gs-zoom-out" title="Zoom Out">➖</button>
          <button type="button" class="qbar-btn" id="gs-quick-labels" title="Toggle Callouts">🏷️</button>
          <button type="button" class="qbar-btn" id="gs-quick-reset" title="Reset Camera">🎥</button>
        </div>
      </div>

      <!-- Quick Camera Presets & Sequence Progress -->
      <div class="pill-row" style="margin-bottom:10px;">
        <button class="btn btn-sm" id="gs-cam-34">✈️ 3/4 Hangar</button>
        <button class="btn btn-sm" id="gs-cam-front">🎯 Front View</button>
        <button class="btn btn-sm" id="gs-cam-belly">🔍 Belly Wheel Well</button>
        <button class="btn btn-sm" id="gs-cam-side">📐 Side Profile</button>
        <button class="btn btn-sm" id="gs-labels-btn">🏷️ Callouts: ON</button>
      </div>

      <!-- Cockpit Annunciator + Gear Lever Panel -->
      <div class="field-grid two-col" style="margin-bottom:10px;">
        <div class="gauge-box" style="text-align:left;padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="gauge-lbl" style="margin:0;">🚦 COCKPIT LDG GEAR ANNUNCIATOR</span>
            <span id="gs-seq-badge" style="font-size:0.72rem;font-weight:700;color:#4ade80;">DOWN &amp; LOCKED</span>
          </div>
          <div style="display:flex;gap:8px;justify-content:space-between;margin-bottom:10px;">
            <div id="ann-nlg" style="flex:1;text-align:center;padding:8px 4px;border-radius:8px;font-weight:800;font-size:0.78rem;border:1px solid #22c55e;background:rgba(34,197,94,0.18);color:#4ade80;">NOSE<br/>LOCKED</div>
            <div id="ann-lmg" style="flex:1;text-align:center;padding:8px 4px;border-radius:8px;font-weight:800;font-size:0.78rem;border:1px solid #22c55e;background:rgba(34,197,94,0.18);color:#4ade80;">LEFT<br/>LOCKED</div>
            <div id="ann-rmg" style="flex:1;text-align:center;padding:8px 4px;border-radius:8px;font-weight:800;font-size:0.78rem;border:1px solid #22c55e;background:rgba(34,197,94,0.18);color:#4ade80;">RIGHT<br/>LOCKED</div>
          </div>
          <div class="progress-track" style="margin-bottom:10px;height:6px;">
            <div id="gs-prog-bar" class="progress-fill" style="width:0%;background:#38bdf8;transition:width 0.08s linear;"></div>
          </div>
          <div class="pill-row">
            <button class="btn btn-sm btn-primary" id="gs-lever-up">⬆️ Select GEAR UP</button>
            <button class="btn btn-sm btn-warn" id="gs-lever-down">⬇️ Select GEAR DOWN</button>
            <button class="btn btn-sm btn-danger" id="gs-freefall-btn">🆘 Gravity Free-Fall</button>
          </div>
        </div>

        <div class="gauge-box" style="text-align:left;padding:12px;">
          <div class="gauge-lbl" style="margin-bottom:8px;">📋 PRE-SWING SAFETY &amp; FAULT SIMULATION</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:0.82rem;">
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="chk-jacks" checked /> 3 Tripod Jacks Locked</label>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="chk-pins" checked /> Ground Pins Removed</label>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="chk-hyd" checked /> HPU Hyd Power (3000 PSI)</label>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="chk-clear" checked /> Wheel Wells Clear</label>
          </div>
          <div id="gs-alert-banner" style="margin-top:10px;font-size:0.78rem;color:#4ade80;font-weight:600;">
            ✅ Aircraft level on jacks, pins removed, HPU 3000 PSI — Ready to swing! Click "Select GEAR UP".
          </div>
        </div>
      </div>

      <!-- Clickable Components -->
      <div class="control-label" style="margin-top:6px;">
        <span>🔎 Click Directly on 3D Model OR Tap Any ATA 32 Component to Inspect</span>
      </div>
      <div class="oleo-comp-chips" id="gs-comp-chips">
        ${SWING_PARTS.map((p) => `
          <button class="comp-chip" data-gpart="${p.id}">
            <span class="comp-num">${p.num}</span> ${p.name}
          </button>
        `).join('')}
      </div>
    </div>
  `;

  const wrap = container.querySelector('#gs-canvas-wrap');
  const canvas = container.querySelector('#gs-canvas');
  const ctx = canvas.getContext('2d');
  const hudStatus = container.querySelector('#gs-hud-status');
  const hudHyd = container.querySelector('#gs-hud-hyd');
  const hoverPill = container.querySelector('#gs-hover-pill');
  const popupEl = container.querySelector('#gs-part-popup');
  const alertBanner = container.querySelector('#gs-alert-banner');
  const seqBadge = container.querySelector('#gs-seq-badge');
  const progBar = container.querySelector('#gs-prog-bar');
  const labelsBtn = container.querySelector('#gs-labels-btn');
  const annNlg = container.querySelector('#ann-nlg');
  const annLmg = container.querySelector('#ann-lmg');
  const annRmg = container.querySelector('#ann-rmg');

  const chkJacks = container.querySelector('#chk-jacks');
  const chkPins = container.querySelector('#chk-pins');
  const chkHyd = container.querySelector('#chk-hyd');
  const chkClear = container.querySelector('#chk-clear');

  let W = 640;
  let H = 430;

  ['pointerdown', 'pointermove', 'wheel', 'click', 'dblclick'].forEach((ev) => {
    popupEl.addEventListener(ev, (e) => e.stopPropagation());
  });

  function clampZoom(z) { return Math.max(0.62, Math.min(3.2, z)); }
  function clampPan() {
    const maxX = Math.max(120, W * 0.65 * state.zoom);
    const maxY = Math.max(90, H * 0.6 * state.zoom);
    state.panX = Math.max(-maxX, Math.min(maxX, state.panX));
    state.panY = Math.max(-maxY, Math.min(maxY, state.panY));
  }

  function zoomAtPoint(nextZoom, fx, fy) {
    state.camAnim = null;
    const prev = state.zoom;
    const clamped = clampZoom(nextZoom);
    if (Math.abs(clamped - prev) < 0.0005) return;
    const dx = fx - W * 0.5;
    const dy = fy - H * 0.52;
    const ratio = clamped / prev;
    state.panX = dx - (dx - state.panX) * ratio;
    state.panY = dy - (dy - state.panY) * ratio;
    state.zoom = clamped;
    clampPan();
  }

  function resetCamera(clearFocus = true) {
    if (clearFocus) setFocusPart(null);
    state.camAnim = { yaw: 0.56, pitch: 0.16, zoom: 1.0, panX: 0, panY: 8 };
  }

  function setFocusPart(id) {
    state.focusId = id;
    state.popupMinimized = false;
    renderPopup();
  }

  function renderPopup() {
    container.querySelectorAll('[data-gpart]').forEach((b) => {
      b.classList.toggle('active', b.dataset.gpart === state.focusId);
    });
    if (!state.focusId) {
      popupEl.classList.add('hidden');
      popupEl.innerHTML = '';
      return;
    }
    const idx = SWING_PARTS.findIndex((p) => p.id === state.focusId);
    const part = SWING_PARTS[idx] || SWING_PARTS[0];
    popupEl.classList.remove('hidden');
    popupEl.classList.toggle('minimized', state.popupMinimized);
    popupEl.style.setProperty('--part-col', part.color);

    popupEl.innerHTML = `
      <div class="part-popup-head">
        <div class="part-popup-titles">
          <span class="part-popup-ata">${part.ata} · ${part.badge}</span>
          <h4 class="part-popup-name">#${part.num} ${part.name}</h4>
        </div>
        <div class="part-popup-actions">
          <button type="button" class="pp-ico-btn" id="pp-min">${state.popupMinimized ? '＋' : '－'}</button>
          <button type="button" class="pp-ico-btn pp-close" id="pp-close">✕</button>
        </div>
      </div>
      ${state.popupMinimized ? '' : `
        <div class="part-popup-body">
          <div class="pp-sec"><div class="pp-lbl">🎯 Purpose</div><p>${part.purpose}</p></div>
          <div class="pp-sec"><div class="pp-lbl">⚙️ Operational Workflow</div><ol class="pp-steps">${part.workflow.map((s) => `<li>${s}</li>`).join('')}</ol></div>
          <div class="exam-trap-box" style="margin-top:6px;">⚠️ <strong>${part.trap}</strong></div>
        </div>
        <div class="part-popup-foot">
          <div class="pill-row">
            <button type="button" class="btn btn-sm" id="pp-prev">◀ Prev</button>
            <button type="button" class="btn btn-sm" id="pp-next">Next ▶</button>
          </div>
          <div class="pill-row">
            <button type="button" class="btn btn-sm btn-primary" id="pp-zoom">🔍 Zoom Part</button>
            <button type="button" class="btn btn-sm" id="pp-all">Show All</button>
          </div>
        </div>
      `}
    `;

    popupEl.querySelector('#pp-close').addEventListener('click', () => setFocusPart(null));
    popupEl.querySelector('#pp-min').addEventListener('click', () => { state.popupMinimized = !state.popupMinimized; renderPopup(); });
    if (!state.popupMinimized) {
      popupEl.querySelector('#pp-prev').addEventListener('click', () => setFocusPart(SWING_PARTS[(idx - 1 + SWING_PARTS.length) % SWING_PARTS.length].id));
      popupEl.querySelector('#pp-next').addEventListener('click', () => setFocusPart(SWING_PARTS[(idx + 1) % SWING_PARTS.length].id));
      popupEl.querySelector('#pp-zoom').addEventListener('click', () => {
        const fc = part.focusCam;
        const sc = Math.min(1.2, W / 680);
        state.camAnim = { yaw: fc.yaw, pitch: fc.pitch, zoom: fc.zoom, panX: fc.panX * sc, panY: fc.panY * sc };
      });
      popupEl.querySelector('#pp-all').addEventListener('click', () => resetCamera(true));
    }
  }

  function styleAnn(el, label, mode) {
    if (mode === 'GREEN') {
      el.innerHTML = `${label}<br/>LOCKED`;
      el.style.borderColor = '#22c55e';
      el.style.background = 'rgba(34,197,94,0.20)';
      el.style.color = '#4ade80';
    } else if (mode === 'RED') {
      el.innerHTML = `${label}<br/>UNLK`;
      el.style.borderColor = '#ef4444';
      el.style.background = 'rgba(239,68,68,0.28)';
      el.style.color = '#f87171';
    } else {
      el.innerHTML = `${label}<br/>UP`;
      el.style.borderColor = '#334155';
      el.style.background = 'rgba(15,23,42,0.75)';
      el.style.color = '#64748b';
    }
  }

  function updateIndicators() {
    const p = state.progress;
    progBar.style.width = `${Math.round(p * 100)}%`;

    let mode = 'RED';
    if (state.pinJamWarning) {
      mode = 'RED';
      hudStatus.textContent = '🚨 UNSAFE! DOWNLOCK PINS STILL INSTALLED';
      seqBadge.textContent = 'PIN JAM FAULT';
      seqBadge.style.color = '#f87171';
    } else if (p <= 0.01 && state.lever === 'DOWN') {
      mode = 'GREEN';
      hudStatus.textContent = state.freeFallActive
        ? '🟢 THREE GREENS · GRAVITY FREE-FALL LOCKED'
        : '🟢 THREE GREENS · DOWN & LOCKED';
      seqBadge.textContent = state.freeFallActive ? 'FREE-FALL LOCKED' : 'THREE GREENS';
      seqBadge.style.color = '#4ade80';
    } else if (p >= 0.99 && state.lever === 'UP') {
      mode = 'DARK';
      hudStatus.textContent = '⬛ UP & LOCKED · DOORS CLOSED (DARK COCKPIT)';
      seqBadge.textContent = 'UP & LOCKED (100%)';
      seqBadge.style.color = '#94a3b8';
    } else {
      mode = 'RED';
      const phase = p < 0.22 ? 'DOORS OPENING' : (p > 0.78 ? 'DOORS CLOSING' : 'GEAR SWINGING');
      hudStatus.textContent = `🔴 RED TRANSIT · ${phase} (${Math.round(p * 100)}%)`;
      seqBadge.textContent = `${phase} · ${Math.round(p * 100)}%`;
      seqBadge.style.color = '#f87171';
    }

    styleAnn(annNlg, 'NOSE', mode);
    styleAnn(annLmg, 'LEFT', mode);
    styleAnn(annRmg, 'RIGHT', mode);

    hudHyd.textContent = `⚡ HYD: ${state.hydPsi} PSI · PINS: ${state.chkPinsRemoved ? 'REMOVED' : 'INSTALLED'}`;
    labelsBtn.textContent = state.showLabels ? '🏷️ Callouts: ON' : '🏷️ Callouts: OFF';
  }

  // Camera Presets
  container.querySelector('#gs-cam-34').addEventListener('click', () => { state.camAnim = { yaw: 0.56, pitch: 0.16, zoom: 1.0, panX: 0, panY: 8 }; });
  container.querySelector('#gs-cam-front').addEventListener('click', () => { state.camAnim = { yaw: 1.54, pitch: 0.08, zoom: 1.15, panX: 0, panY: 16 }; });
  container.querySelector('#gs-cam-belly').addEventListener('click', () => { state.camAnim = { yaw: 0.42, pitch: -0.22, zoom: 1.45, panX: 0, panY: -10 }; });
  container.querySelector('#gs-cam-side').addEventListener('click', () => { state.camAnim = { yaw: 0.0, pitch: 0.04, zoom: 1.0, panX: 0, panY: 10 }; });

  function toggleLabels() { state.showLabels = !state.showLabels; updateIndicators(); }
  labelsBtn.addEventListener('click', toggleLabels);
  container.querySelector('#gs-quick-labels').addEventListener('click', toggleLabels);

  // Checklist & Lever Listeners
  chkJacks.addEventListener('change', () => { state.chkJacks = chkJacks.checked; });
  chkPins.addEventListener('change', () => {
    state.chkPinsRemoved = chkPins.checked;
    if (state.chkPinsRemoved) {
      state.pinJamWarning = false;
      alertBanner.style.color = '#4ade80';
      alertBanner.textContent = '✅ Ground safety pins removed — clear to swing gear.';
    } else {
      alertBanner.style.color = '#fbbf24';
      alertBanner.textContent = '⚠️ Red "Remove Before Flight" pins installed — retraction blocked.';
    }
    updateIndicators();
  });
  chkHyd.addEventListener('change', () => {
    state.chkHydPower = chkHyd.checked;
    state.hydPsi = state.chkHydPower ? 3000 : 0;
    if (!state.chkHydPower) {
      alertBanner.style.color = '#f87171';
      alertBanner.textContent = '🚨 Hydraulic Power LOST (0 PSI) — Use 🆘 Gravity Free-Fall to extend!';
    } else {
      state.freeFallActive = false;
      alertBanner.style.color = '#38bdf8';
      alertBanner.textContent = '⚡ Ground HPU online at 3,000 PSI.';
    }
    updateIndicators();
  });
  chkClear.addEventListener('change', () => { state.chkClear = chkClear.checked; });

  container.querySelector('#gs-lever-up').addEventListener('click', () => {
    if (!state.chkJacks) {
      alertBanner.style.color = '#f87171';
      alertBanner.textContent = '🚨 CANNOT RETRACT: Aircraft is NOT secured on 3 tripod jacks!';
      return;
    }
    if (!state.chkClear) {
      alertBanner.style.color = '#f87171';
      alertBanner.textContent = '🚨 STOP: Confirm wheel wells & gear doors are clear first!';
      return;
    }
    if (!state.chkPinsRemoved) {
      state.pinJamWarning = true;
      alertBanner.style.color = '#f87171';
      alertBanner.textContent = '🚨 PIN JAM WARNING! Downlock safety pins are still installed — check "Ground Pins Removed" first!';
      updateIndicators();
      return;
    }
    if (state.hydPsi < 1000) {
      alertBanner.style.color = '#f87171';
      alertBanner.textContent = '🚨 No hydraulic pressure (0 PSI) — cannot retract gear!';
      return;
    }
    state.pinJamWarning = false;
    state.freeFallActive = false;
    state.lever = 'UP';
    alertBanner.style.color = '#38bdf8';
    alertBanner.textContent = '⬆️ Gear Lever UP — Doors opening, hydraulic actuators retracting gear...';
    updateIndicators();
  });

  container.querySelector('#gs-lever-down').addEventListener('click', () => {
    state.pinJamWarning = false;
    if (state.hydPsi < 1000 && state.progress > 0.02) {
      alertBanner.style.color = '#f87171';
      alertBanner.textContent = '🚨 0 PSI Hydraulic Failure! Normal DOWN unavailable — pull 🆘 Gravity Free-Fall!';
      return;
    }
    state.lever = 'DOWN';
    alertBanner.style.color = '#4ade80';
    alertBanner.textContent = '⬇️ Gear Lever DOWN — Doors opening, extending all 3 gears to Three Greens...';
    updateIndicators();
  });

  container.querySelector('#gs-freefall-btn').addEventListener('click', () => {
    state.pinJamWarning = false;
    state.freeFallActive = true;
    state.lever = 'DOWN';
    alertBanner.style.color = '#fb923c';
    alertBanner.textContent = '🆘 GRAVITY FREE-FALL PULLED — Uplocks released mechanically, gear dropping by gravity!';
    updateIndicators();
  });

  container.querySelector('#gs-zoom-in').addEventListener('click', () => zoomAtPoint(state.zoom * 1.24, W * 0.5, H * 0.52));
  container.querySelector('#gs-zoom-out').addEventListener('click', () => zoomAtPoint(state.zoom / 1.24, W * 0.5, H * 0.52));
  container.querySelector('#gs-quick-reset').addEventListener('click', () => resetCamera(true));
  container.querySelectorAll('[data-gpart]').forEach((b) => {
    b.addEventListener('click', () => setFocusPart(state.focusId === b.dataset.gpart ? null : b.dataset.gpart));
  });

  function resize() {
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(320, Math.round(rect.width));
    H = Math.max(320, Math.round(rect.height || 430));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    clampPan();
  }
  resize();
  resizeHandler = resize;
  window.addEventListener('resize', resizeHandler);

  // Pointer orbit/pan/zoom/click
  const pointers = new Map();
  let dragStart = null;
  let movedDist = 0;
  let lastPinchDist = null;

  function hitTest(mx, my) {
    let best = null, bestZ = -Infinity;
    for (let i = 0; i < state.hitRegions.length; i++) {
      const r = state.hitRegions[i];
      if (mx >= r.x1 && mx <= r.x2 && my >= r.y1 && my <= r.y2 && r.z > bestZ) {
        bestZ = r.z; best = r.id;
      }
    }
    return best;
  }

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    state.camAnim = null;
    if (pointers.size === 1) {
      dragStart = { x: e.clientX, y: e.clientY, yaw: state.yaw, pitch: state.pitch, panX: state.panX, panY: state.panY, isPan: e.button === 2 || e.shiftKey };
      movedDist = 0;
    } else if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (pointers.has(e.pointerId)) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist && dist > 10) {
          zoomAtPoint(state.zoom * (dist / lastPinchDist), (pts[0].x + pts[1].x) * 0.5 - rect.left, (pts[0].y + pts[1].y) * 0.5 - rect.top);
        }
        lastPinchDist = dist;
        return;
      }
      if (dragStart) {
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        movedDist = Math.max(movedDist, Math.hypot(dx, dy));
        if (dragStart.isPan) {
          state.panX = dragStart.panX + dx;
          state.panY = dragStart.panY + dy;
          clampPan();
        } else {
          state.yaw = dragStart.yaw + dx * 0.0085;
          state.pitch = Math.max(-0.55, Math.min(1.05, dragStart.pitch + dy * 0.0075));
        }
      }
      return;
    }

    const hit = hitTest(mx, my);
    state.hoverId = hit;
    canvas.style.cursor = hit ? 'pointer' : 'grab';
    if (hit) {
      const p = SWING_PARTS.find((x) => x.id === hit);
      if (p) { hoverPill.textContent = `🔎 Click to Inspect #${p.num}: ${p.name}`; hoverPill.classList.remove('hidden'); }
    } else {
      hoverPill.classList.add('hidden');
    }
  });

  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) lastPinchDist = null;
    if (pointers.size === 0 && dragStart) {
      if (movedDist < 7) {
        const rect = canvas.getBoundingClientRect();
        const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top);
        if (hit) setFocusPart(state.focusId === hit ? null : hit);
        else if (state.focusId) setFocusPart(null);
      }
      dragStart = null;
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    zoomAtPoint(state.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), e.clientX - rect.left, e.clientY - rect.top);
  }, { passive: false });

  // =========================================================================
  // 3D DEPTH-SORTED CAD RENDERER (Realistic Narrowbody Airliner + 3D Tires)
  // =========================================================================
  function project(x, y, z) {
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const fov = 780, camZ = 650;
    const scale = (fov / (camZ - z2)) * state.zoom * Math.min(1.16, W / 640);
    return { x: W * 0.5 + state.panX + x1 * scale, y: H * 0.48 + state.panY + y2 * scale, z: z2, s: scale };
  }

  function partAlpha(id) { return !state.focusId ? 1.0 : (state.focusId === id ? 1.0 : 0.22); }
  function isHi(id) { return state.focusId === id || state.hoverId === id; }

  function shadeHex(hex, factor) {
    const c = hex.replace('#', '');
    const r = Math.min(255, Math.max(0, Math.round(parseInt(c.slice(0, 2), 16) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(parseInt(c.slice(2, 4), 16) * factor)));
    const b = Math.min(255, Math.max(0, Math.round(parseInt(c.slice(4, 6), 16) * factor)));
    return `rgb(${r},${g},${b})`;
  }

  function drawScene(dt) {
    if (state.camAnim) {
      const k = Math.min(1, dt * 6.5);
      state.yaw += (state.camAnim.yaw - state.yaw) * k;
      state.pitch += (state.camAnim.pitch - state.pitch) * k;
      state.zoom += (state.camAnim.zoom - state.zoom) * k;
      state.panX += (state.camAnim.panX - state.panX) * k;
      state.panY += (state.camAnim.panY - state.panY) * k;
      if (
        Math.abs(state.camAnim.yaw - state.yaw) < 0.004 &&
        Math.abs(state.camAnim.pitch - state.pitch) < 0.004 &&
        Math.abs(state.camAnim.zoom - state.zoom) < 0.008 &&
        Math.abs(state.camAnim.panX - state.panX) < 1 &&
        Math.abs(state.camAnim.panY - state.panY) < 1
      ) state.camAnim = null;
    }

    // Hangar gradient background
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
    bg.addColorStop(0, '#0f223d');
    bg.addColorStop(0.62, '#081326');
    bg.addColorStop(1, '#040a16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const drawQueue = [];
    state.hitRegions = [];

    function pushPoly(pts, fill, stroke, alpha = 1, lw = 0.8) {
      let zSum = 0;
      for (let i = 0; i < pts.length; i++) zSum += pts[i].z;
      drawQueue.push({
        z: zSum / pts.length,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
          ctx.closePath();
          if (fill) { ctx.fillStyle = fill; ctx.fill(); }
          if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
          ctx.restore();
        }
      });
    }

    function pushLine(a, b, color, width, alpha = 1) {
      drawQueue.push({
        z: (a.z + b.z) * 0.5,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(1.2, width * ((a.s + b.s) * 0.5));
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          ctx.restore();
        }
      });
    }

    // Helper: 3D Cylinder along X axis (used for fuselage sections, nacelles)
    function addCylX(x0, x1, y0, y1, r0, r1, zOff, hex, segs = 16, alpha = 0.96, stripeBand = false) {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const am = (a0 + a1) * 0.5;
        const p00 = project(x0, y0 + Math.sin(a0) * r0, zOff + Math.cos(a0) * r0);
        const p10 = project(x1, y1 + Math.sin(a0) * r1, zOff + Math.cos(a0) * r1);
        const p11 = project(x1, y1 + Math.sin(a1) * r1, zOff + Math.cos(a1) * r1);
        const p01 = project(x0, y0 + Math.sin(a1) * r0, zOff + Math.cos(a1) * r0);

        const light = 0.56 + 0.44 * Math.max(-0.35, -Math.sin(am) * 0.8 + Math.cos(am) * 0.25);
        // Optional airline blue cheatline / belly contrast
        let colHex = hex;
        if (stripeBand) {
          const sinM = Math.sin(am);
          if (sinM > 0.35) colHex = '#64748b'; // Metallic grey lower belly
          else if (sinM > 0.14 && sinM <= 0.35) colHex = '#0284c7'; // Airline blue cheatline
        }
        pushPoly([p00, p10, p11, p01], shadeHex(colHex, light), 'rgba(15,23,42,0.22)', alpha, 0.55);
      }
    }

    // Helper: TRUE 3D TIRE (extruded 3D cylinder with tread + sidewalls + alloy wheel hub!)
    // Oriented properly with axle along local Z (and tilted by rollAngle for inward-retracting MLG)
    function addWheel3D(cx, cy, cz, radius, width, rollAngle, alpha, rimColor, hi) {
      const segs = 14;
      const halfW = width * 0.5;
      const cosR = Math.cos(rollAngle), sinR = Math.sin(rollAngle);

      // Transform a point in wheel-local space (lx along X, ly along Y, lz along axle Z)
      function wPt(lx, ly, lz) {
        const ry = ly * cosR - lz * sinR;
        const rz = ly * sinR + lz * cosR;
        return project(cx + lx, cy + ry, cz + rz);
      }

      const ringL = [], ringR = [], hubL = [], hubR = [];
      const rHub = radius * 0.46;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const lx = Math.cos(a) * radius;
        const ly = Math.sin(a) * radius;
        ringL.push(wPt(lx, ly, -halfW));
        ringR.push(wPt(lx, ly,  halfW));
        hubL.push(wPt(Math.cos(a) * rHub, Math.sin(a) * rHub, -halfW - 0.6));
        hubR.push(wPt(Math.cos(a) * rHub, Math.sin(a) * rHub,  halfW + 0.6));
      }

      // 3D Rubber Tread Strips
      for (let i = 0; i < segs; i++) {
        const j = (i + 1) % segs;
        const am = ((i + 0.5) / segs) * Math.PI * 2;
        const shade = 0.55 + 0.45 * Math.max(-0.2, -Math.sin(am));
        const treadCol = hi ? shadeHex('#475569', shade) : shadeHex('#1e293b', shade);
        pushPoly([ringL[i], ringR[i], ringR[j], ringL[j]], treadCol, 'rgba(15,23,42,0.55)', alpha, 0.6);
      }

      // Left & Right Sidewall Disks + Alloy Wheel Hubs
      pushPoly(ringL, '#0f172a', hi ? '#ffffff' : '#334155', alpha, 0.9);
      pushPoly(ringR, '#0f172a', hi ? '#ffffff' : '#334155', alpha, 0.9);
      pushPoly(hubL, rimColor, '#0f172a', alpha, 0.8);
      pushPoly(hubR, rimColor, '#0f172a', alpha, 0.8);
    }

    // Helper: 3D Slab (extruded 4-corner wing/fin with real thickness so it looks solid from the front!)
    function addSlab3D(c1, c2, c3, c4, thickTop, thickBot, topHex, botHex, edgeHex, alpha = 0.96) {
      const t1 = project(c1.x, c1.y - thickTop, c1.z);
      const t2 = project(c2.x, c2.y - thickTop, c2.z);
      const t3 = project(c3.x, c3.y - thickTop * 0.45, c3.z);
      const t4 = project(c4.x, c4.y - thickTop * 0.45, c4.z);

      const b1 = project(c1.x, c1.y + thickBot, c1.z);
      const b2 = project(c2.x, c2.y + thickBot, c2.z);
      const b3 = project(c3.x, c3.y + thickBot * 0.45, c3.z);
      const b4 = project(c4.x, c4.y + thickBot * 0.45, c4.z);

      pushPoly([t1, t2, t3, t4], topHex, 'rgba(15,23,42,0.35)', alpha, 0.7);
      pushPoly([b1, b2, b3, b4], botHex, 'rgba(15,23,42,0.35)', alpha, 0.7);
      pushPoly([t1, t4, b4, b1], edgeHex, 'rgba(15,23,42,0.4)', alpha, 0.6); // Leading edge
      pushPoly([t2, t3, b3, b2], edgeHex, 'rgba(15,23,42,0.4)', alpha, 0.6); // Trailing edge
      pushPoly([t3, t4, b4, b3], edgeHex, 'rgba(15,23,42,0.4)', alpha, 0.6); // Wingtip cap
    }

    // Hangar Floor Grid (y = +98)
    const floorY = 98;
    for (let gx = -240; gx <= 240; gx += 48) {
      pushLine(project(gx, floorY, -192), project(gx, floorY, 192), 'rgba(56,189,248,0.09)', 1, 1);
    }
    for (let gz = -192; gz <= 192; gz += 48) {
      pushLine(project(-240, floorY, gz), project(240, floorY, gz), 'rgba(56,189,248,0.09)', 1, 1);
    }

    const airframeAlpha = state.focusId ? 0.45 : 0.97;

    // =========================================================================
    // 1. REALISTIC NARROWBODY AIRLINER (A320 / B737 CLASS)
    // =========================================================================
    // Multi-station contoured fuselage (nose radome -> cockpit -> cabin -> aft taper -> APU)
    addCylX(-224, -206, -15, -16, 2.5, 11, 0, '#cbd5e1', 14, airframeAlpha, false); // Radome tip
    addCylX(-206, -172, -16, -22, 11,  23, 0, '#e2e8f0', 16, airframeAlpha, false); // Nose & cockpit ramp
    addCylX(-172,  112, -22, -22, 23,  23, 0, '#e2e8f0', 16, airframeAlpha, true);  // Main fuselage w/ livery
    addCylX( 112,  178, -22, -27, 23,  12, 0, '#e2e8f0', 16, airframeAlpha, true);  // Aft fuselage upsweep
    addCylX( 178,  218, -27, -30, 12,   4, 0, '#94a3b8', 14, airframeAlpha, false); // Tail cone / APU

    // Wing-to-Body Belly Fairing (under center fuselage)
    addCylX(-48, 52, -4, -4, 15, 14, 0, '#64748b', 12, airframeAlpha, false);

    // Dark Wrap-around Cockpit Windshield Windows
    [-1, 1].forEach((side) => {
      const w1 = project(-194, -25, side * 3);
      const w2 = project(-184, -31, side * 12);
      const w3 = project(-172, -31, side * 16);
      const w4 = project(-174, -24, side * 18);
      const w5 = project(-188, -21, side * 12);
      pushPoly([w1, w2, w3, w4, w5], '#0f172a', '#38bdf8', airframeAlpha, 0.9);
    });

    // Swept 3D Wings with Dihedral, Thickness, Sharklet Winglets & Underwing Turbofans
    [-1, 1].forEach((side) => {
      addSlab3D(
        { x: -38, y: -12, z: side * 20 },
        { x:  40, y: -12, z: side * 20 },
        { x:  78, y: -26, z: side * 195 },
        { x:  50, y: -26, z: side * 195 },
        4.8, 3.8, '#cbd5e1', '#64748b', '#94a3b8', airframeAlpha
      );

      // Upturned Sharklet Winglet
      const wl1 = project(50, -26, side * 194);
      const wl2 = project(78, -26, side * 194);
      const wl3 = project(90, -52, side * 204);
      const wl4 = project(72, -52, side * 204);
      pushPoly([wl1, wl2, wl3, wl4], '#0284c7', '#0f172a', airframeAlpha, 0.8);

      // Underwing High-Bypass Turbofan Engine Nacelle + Pylon
      const engZ = side * 72;
      // Pylon
      pushPoly([
        project(-34, -14, engZ), project(8, -14, engZ),
        project(6,   -2,  engZ), project(-36, -2, engZ)
      ], '#475569', '#1e293b', airframeAlpha, 0.7);
      // Nacelle Cowling
      addCylX(-54, -46,  4,  4, 12.5, 14.5, engZ, '#cbd5e1', 12, airframeAlpha, false); // Intake lip
      addCylX(-46,  -8,  4,  4, 14.5, 13.5, engZ, '#e2e8f0', 12, airframeAlpha, false); // Fan cowl
      addCylX( -8,  14,  4,  4, 10.5,  7.5, engZ, '#475569', 10, airframeAlpha, false); // Core exhaust
      // Dark Intake Face (front of engine)
      const facePts = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        facePts.push(project(-54, 4 + Math.sin(a) * 11.5, engZ + Math.cos(a) * 11.5));
      }
      pushPoly(facePts, '#09111f', '#38bdf8', airframeAlpha, 0.9);

      // Horizontal Stabilizer (3D Slab)
      addSlab3D(
        { x: 158, y: -27, z: side * 8 },
        { x: 196, y: -27, z: side * 8 },
        { x: 214, y: -33, z: side * 70 },
        { x: 192, y: -33, z: side * 70 },
        2.4, 2.0, '#cbd5e1', '#64748b', '#94a3b8', airframeAlpha
      );
    });

    // Vertical Tail Fin (3D thickness via left/right faces)
    [-2.2, 2.2].forEach((dz) => {
      pushPoly([
        project(138, -36, dz), project(198, -36, dz),
        project(216, -112, dz), project(182, -112, dz)
      ], '#0284c7', '#0f172a', airframeAlpha, 0.8);
    });
    // Vertical Fin Leading Edge
    pushPoly([
      project(138, -36, -2.2), project(138, -36, 2.2),
      project(182, -112, 2.2), project(182, -112, -2.2)
    ], '#38bdf8', '#0f172a', airframeAlpha, 0.6);

    // =========================================================================
    // 2. INDUSTRIAL TRIPOD JACKS + TAIL SAFETY TRESTLE
    // =========================================================================
    if (state.chkJacks) {
      const jackAlpha = partAlpha('jacks');
      const jackCol = isHi('jacks') ? '#fef08a' : '#f59e0b';
      const jackDark = '#b45309';
      const jackPoints = [
        { x: -132, yTop:  0, z:   0, rBase: 20 }, // Forward fuselage nose jack
        { x:   14, yTop: -12, z: -98, rBase: 26 }, // Left main wing spar jack
        { x:   14, yTop: -12, z:  98, rBase: 26 }, // Right main wing spar jack
        { x:  162, yTop: -16, z:   0, rBase: 16 }  // Aft tail safety trestle
      ];
      jackPoints.forEach((jp) => {
        const top = project(jp.x, jp.yTop, jp.z);
        const ramMid = project(jp.x, jp.yTop + 26, jp.z);
        const bodyBot = project(jp.x, floorY - 22, jp.z);
        // Chrome upper ram + mechanical lock collar
        pushLine(top, ramMid, '#e2e8f0', 4.2, jackAlpha);
        // Heavy hydraulic cylinder barrel
        pushLine(ramMid, bodyBot, jackCol, 7.2, jackAlpha);
        // 3 tripod legs + horizontal brace ring
        const feet = [];
        for (let k = 0; k < 3; k++) {
          const ang = (k / 3) * Math.PI * 2 + 0.5;
          const fx = jp.x + Math.cos(ang) * jp.rBase;
          const fz = jp.z + Math.sin(ang) * jp.rBase;
          const foot = project(fx, floorY, fz);
          const brace = project(jp.x + Math.cos(ang) * jp.rBase * 0.62, floorY - 12, jp.z + Math.sin(ang) * jp.rBase * 0.62);
          feet.push({ foot, brace });
          pushLine(ramMid, foot, jackCol, 3.0, jackAlpha);
          pushLine(bodyBot, brace, jackDark, 2.2, jackAlpha);
        }
        for (let k = 0; k < 3; k++) {
          pushLine(feet[k].brace, feet[(k + 1) % 3].brace, jackDark, 2.0, jackAlpha);
        }
      });
    }

    // =========================================================================
    // 3. GEAR SWING KINEMATICS (0 = DOWN & LOCKED, 1 = UP & LOCKED)
    // =========================================================================
    const p = state.progress;
    const swingFrac = Math.max(0, Math.min(1, (p - 0.20) / 0.60));
    const doorOpen = p < 0.20 ? (p / 0.20) : (p > 0.80 ? (1 - p) / 0.20 : 1.0);

    // 3A. NOSE LANDING GEAR (Forward Retract + Dual 3D Cylindrical Tires)
    const nlgAngle = swingFrac * (Math.PI * 0.49);
    const nlgLen = 62;
    const nlgPivot = { x: -162, y: 0, z: 0 };
    const nlgMid = {
      x: nlgPivot.x - Math.sin(nlgAngle) * (nlgLen * 0.58),
      y: nlgPivot.y + Math.cos(nlgAngle) * (nlgLen * 0.58),
      z: 0
    };
    const nlgWheel = {
      x: nlgPivot.x - Math.sin(nlgAngle) * nlgLen,
      y: nlgPivot.y + Math.cos(nlgAngle) * nlgLen,
      z: 0
    };
    const nlgAlpha = partAlpha('nlg');
    const nlgCol = isHi('nlg') ? '#bae6fd' : '#38bdf8';

    // Nose Gear Doors (open smoothly during swing)
    [-1, 1].forEach((side) => {
      if (doorOpen > 0.04) {
        const d1 = project(-198, 2, side * 9);
        const d2 = project(-154, 2, side * 9);
        const d3 = project(-154, 2 + doorOpen * 18, side * (9 + (1 - doorOpen) * 7));
        const d4 = project(-198, 2 + doorOpen * 18, side * (9 + (1 - doorOpen) * 7));
        pushPoly([d1, d2, d3, d4], '#334155', '#94a3b8', 0.9, 0.8);
      }
    });

    if (p < 0.96) {
      // Upper outer cylinder + gleaming chrome oleo piston
      pushLine(project(nlgPivot.x, nlgPivot.y, 0), project(nlgMid.x, nlgMid.y, 0), nlgCol, 6.2, nlgAlpha);
      pushLine(project(nlgMid.x, nlgMid.y, 0), project(nlgWheel.x, nlgWheel.y, 0), '#e2e8f0', 4.2, nlgAlpha);
      // Forward drag brace
      pushLine(
        project(nlgPivot.x - 16, nlgPivot.y + 2, 0),
        project(nlgMid.x, nlgMid.y, 0),
        isHi('locks') ? '#ffffff' : (state.pinJamWarning ? '#ef4444' : (p < 0.02 ? '#22c55e' : '#f59e0b')),
        2.6, partAlpha('locks')
      );
      // Axle bar
      pushLine(project(nlgWheel.x, nlgWheel.y, -9), project(nlgWheel.x, nlgWheel.y, 9), '#cbd5e1', 3.2, nlgAlpha);
      // True 3D Dual Nose Tires
      addWheel3D(nlgWheel.x, nlgWheel.y, -7.5, 9.5, 5.5, 0, nlgAlpha, '#94a3b8', isHi('nlg'));
      addWheel3D(nlgWheel.x, nlgWheel.y,  7.5, 9.5, 5.5, 0, nlgAlpha, '#94a3b8', isHi('nlg'));
    }

    // 3B. MAIN LANDING GEAR (Left & Right — Inward Retract + Dual 3D Cylindrical Tires)
    const mlgAngle = swingFrac * (Math.PI * 0.49);
    const mlgLen = 68;
    const mlgAlpha = partAlpha('mlg');
    const mlgCol = isHi('mlg') ? '#c7d2fe' : '#818cf8';

    [-1, 1].forEach((side) => {
      const piv = { x: 10, y: -6, z: side * 48 };
      const mid = {
        x: piv.x,
        y: piv.y + Math.cos(mlgAngle) * (mlgLen * 0.60),
        z: piv.z - side * Math.sin(mlgAngle) * (mlgLen * 0.60)
      };
      const whl = {
        x: piv.x,
        y: piv.y + Math.cos(mlgAngle) * mlgLen,
        z: piv.z - side * Math.sin(mlgAngle) * mlgLen
      };

      // Main Belly Gear Door (hinged near centerline)
      if (doorOpen > 0.04) {
        const d1 = project(-12, 8, side * 6);
        const d2 = project(32, 8, side * 6);
        const d3 = project(32, 8 + doorOpen * 28, side * (6 + (1 - doorOpen) * 32));
        const d4 = project(-12, 8 + doorOpen * 28, side * (6 + (1 - doorOpen) * 32));
        pushPoly([d1, d2, d3, d4], '#334155', '#94a3b8', 0.9, 0.8);
      }

      if (p < 0.96) {
        // Upper strut + chrome oleo piston
        pushLine(project(piv.x, piv.y, piv.z), project(mid.x, mid.y, mid.z), mlgCol, 7.2, mlgAlpha);
        pushLine(project(mid.x, mid.y, mid.z), project(whl.x, whl.y, whl.z), '#e2e8f0', 4.8, mlgAlpha);

        // Articulating Side-Brace Strut (shows Green Downlocked / Amber Transit / Red Jam)
        const lockCol = state.pinJamWarning ? '#ef4444' : (p < 0.02 ? '#22c55e' : '#f59e0b');
        pushLine(
          project(piv.x, piv.y + 4, side * 18),
          project(mid.x, mid.y, mid.z),
          isHi('locks') ? '#ffffff' : lockCol,
          3.2, partAlpha('locks')
        );

        // Wheel axle & Dual 3D Cylindrical Main Tires (tilted smoothly with mlgAngle!)
        const roll = side * mlgAngle;
        const axOffY = -Math.sin(roll) * 9.5;
        const axOffZ =  Math.cos(roll) * 9.5;
        pushLine(
          project(whl.x, whl.y - axOffY, whl.z - axOffZ),
          project(whl.x, whl.y + axOffY, whl.z + axOffZ),
          '#cbd5e1', 3.8, mlgAlpha
        );
        addWheel3D(whl.x, whl.y - axOffY * 0.95, whl.z - axOffZ * 0.95, 13.0, 7.5, roll, mlgAlpha, '#cbd5e1', isHi('mlg'));
        addWheel3D(whl.x, whl.y + axOffY * 0.95, whl.z + axOffZ * 0.95, 13.0, 7.5, roll, mlgAlpha, '#cbd5e1', isHi('mlg'));

        // Visible Red "Remove Before Flight" Safety Pin Streamer if Pins are Installed
        if (!state.chkPinsRemoved) {
          const flutter = Math.sin(state.time * 7 + side) * 4;
          const p0 = project(mid.x, mid.y, mid.z);
          const p1 = project(mid.x + 12 + flutter, mid.y + 22, mid.z + side * 6);
          pushLine(p0, p1, '#ef4444', 4.5, 1);
        }
      }
    });

    // SORT BACK-TO-FRONT (Painter's Algorithm)
    drawQueue.sort((a, b) => a.z - b.z);
    for (let i = 0; i < drawQueue.length; i++) drawQueue[i].draw();

    // Hitboxes & optional clean callouts
    const anchors = [
      { id: 'jacks',    x:   14, y:  62, z:  98, lx:  24, ly:  18 },
      { id: 'nlg',      x: -162, y:  42, z:   0, lx: -32, ly:  22 },
      { id: 'mlg',      x:   10, y:  42, z: -48, lx: -34, ly:  22 },
      { id: 'locks',    x:   10, y:  14, z:  28, lx:  34, ly: -18 },
      { id: 'freefall', x: -178, y: -32, z:   0, lx: -18, ly: -34 }
    ];
    anchors.forEach((a) => {
      const pt = project(a.x, a.y, a.z);
      const part = SWING_PARTS.find((x) => x.id === a.id);
      if (!part) return;

      // Invisible 3D click hitbox on the component itself
      state.hitRegions.push({ id: a.id, x1: pt.x - 24, x2: pt.x + 24, y1: pt.y - 24, y2: pt.y + 24, z: pt.z });

      if (!state.showLabels) return;
      const tx = pt.x + a.lx, ty = pt.y + a.ly;
      const label = `${part.num}. ${part.id.toUpperCase()}`;

      ctx.save();
      ctx.globalAlpha = partAlpha(a.id) * 0.95;
      ctx.font = '600 10px system-ui, -apple-system, sans-serif';
      const tw = ctx.measureText(label).width + 14, th = 18;
      ctx.strokeStyle = part.color; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.fillStyle = isHi(a.id) ? part.color : 'rgba(8,19,38,0.90)';
      ctx.beginPath(); ctx.roundRect(tx - tw * 0.5, ty - th * 0.5, tw, th, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isHi(a.id) ? '#040a16' : '#e2e8f0';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, tx, ty + 0.5);
      ctx.restore();

      state.hitRegions.push({ id: a.id, x1: tx - tw * 0.5, x2: tx + tw * 0.5, y1: ty - th * 0.5, y2: ty + th * 0.5, z: pt.z + 400 });
    });
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    state.time += dt;

    // Smoothly advance gear retraction / extension
    const target = state.lever === 'UP' ? 1.0 : 0.0;
    const speed = state.freeFallActive ? 0.55 : 0.30;
    if (Math.abs(target - state.progress) > 0.002) {
      if (target > state.progress && state.hydPsi >= 1000 && state.chkPinsRemoved) {
        state.progress = Math.min(1.0, state.progress + dt * speed);
        updateIndicators();
      } else if (target < state.progress && (state.hydPsi >= 1000 || state.freeFallActive)) {
        state.progress = Math.max(0.0, state.progress - dt * speed);
        updateIndicators();
      }
    }

    drawScene(dt);
    rafId = requestAnimationFrame(loop);
  }

  updateIndicators();
  rafId = requestAnimationFrame(loop);
}
