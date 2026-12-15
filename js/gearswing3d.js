// Phase 2D (v1.4.0): 3D M11 Aircraft on Jacks & "Three Greens" Gear Swing Test (ATA 32)
// Depth-sorted 3D CAD renderer with tripod jacking setup, pre-swing safety checklist,
// cockpit gear lever + Three Greens / Red Transit annunciators, hydraulic/gravity free-fall
// extension, and click-to-inspect ATA 32 components.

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
      'Raise all 3 jacks simultaneously to keep the fuselage level (monitored via plumb bob or inclinometer) and spin lock collars down as you go.',
      'Position a tail safety trestle lightly under the aft fuselage—never load it as a primary jack.'
    ],
    trap: 'Exam Trap! Always raise and lower all 3 jacks evenly to avoid twisting the airframe structure, and NEVER leave an aircraft on jacks without mechanical lock collars engaged.',
    focusCam: { yaw: 0.55, pitch: 0.22, zoom: 1.45, panX: 0, panY: 20 }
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
      'Before retraction, centering cams align the nose wheels straight ahead so they fit cleanly into the narrow nose bay.',
      'Hydraulic actuator unlocks the drag brace over-center lock and swings the strut forward until the uplock hook latches.',
      'During gravity free-fall, aerodynamic drag pushes the forward-retracting NLG aft and down into its downlock.'
    ],
    trap: 'Exam Trap! Most airliner nose gears retract FORWARD specifically so ram-air drag helps push the gear down and locked during an emergency gravity free-fall extension.',
    focusCam: { yaw: 0.72, pitch: 0.16, zoom: 1.9, panX: 115, panY: 15 }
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
    focusCam: { yaw: 0.32, pitch: 0.14, zoom: 1.85, panX: -10, panY: 18 }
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
    focusCam: { yaw: 0.18, pitch: 0.24, zoom: 1.7, panX: 0, panY: 10 }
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
    focusCam: { yaw: -0.45, pitch: 0.18, zoom: 1.55, panX: 0, panY: 12 }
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
    yaw: 0.48,
    pitch: 0.20,
    zoom: 1.0,
    panX: 0,
    panY: 0,
    camAnim: null,
    focusId: null,
    hoverId: null,
    popupMinimized: false,
    // Pre-swing safety checklist
    chkJacks: true,
    chkPinsRemoved: false, // Deliberately false at start so student learns to remove pins!
    chkHydPower: true,
    chkClear: true,
    // Gear simulation state
    lever: 'DOWN',         // 'DOWN' | 'UP'
    hydPsi: 3000,          // 3000 | 0
    freeFallActive: false,
    // Retraction progress: 0.0 = DOWN & LOCKED, 1.0 = UP & LOCKED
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
          <span class="hud-chip" id="gs-hud-hyd">⚡ HYD: 3000 PSI · PINS: INSTALLED</span>
        </div>

        <div class="hover-pill hidden" id="gs-hover-pill"></div>
        <div class="part-popup hidden" id="gs-part-popup"></div>

        <div class="canvas3d-quickbar" aria-label="3D gear swing controls">
          <button type="button" class="qbar-btn" id="gs-zoom-in" title="Zoom In">➕</button>
          <button type="button" class="qbar-btn" id="gs-zoom-out" title="Zoom Out">➖</button>
          <button type="button" class="qbar-btn" id="gs-quick-reset" title="Reset Camera">🎥</button>
        </div>
      </div>

      <!-- Cockpit Annunciator + Gear Lever Panel -->
      <div class="field-grid two-col" style="margin-bottom:10px;">
        <div class="gauge-box" style="text-align:left;padding:12px;">
          <div class="gauge-lbl" style="margin-bottom:8px;">🚦 COCKPIT LDG GEAR ANNUNCIATOR</div>
          <div style="display:flex;gap:8px;justify-content:space-between;margin-bottom:10px;">
            <div id="ann-nlg" style="flex:1;text-align:center;padding:8px 4px;border-radius:8px;font-weight:800;font-size:0.78rem;border:1px solid #22c55e;background:rgba(34,197,94,0.18);color:#4ade80;">NOSE<br/>LOCKED</div>
            <div id="ann-lmg" style="flex:1;text-align:center;padding:8px 4px;border-radius:8px;font-weight:800;font-size:0.78rem;border:1px solid #22c55e;background:rgba(34,197,94,0.18);color:#4ade80;">LEFT<br/>LOCKED</div>
            <div id="ann-rmg" style="flex:1;text-align:center;padding:8px 4px;border-radius:8px;font-weight:800;font-size:0.78rem;border:1px solid #22c55e;background:rgba(34,197,94,0.18);color:#4ade80;">RIGHT<br/>LOCKED</div>
          </div>
          <div class="pill-row">
            <button class="btn btn-sm btn-primary" id="gs-lever-up">⬆️ Select GEAR UP</button>
            <button class="btn btn-sm btn-warn" id="gs-lever-down">⬇️ Select GEAR DOWN</button>
            <button class="btn btn-sm btn-danger" id="gs-freefall-btn">🆘 Gravity Free-Fall</button>
          </div>
        </div>

        <div class="gauge-box" style="text-align:left;padding:12px;">
          <div class="gauge-lbl" style="margin-bottom:8px;">📋 PRE-SWING SAFETY CHECKLIST (ATA 07 / 32)</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:0.82rem;">
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="chk-jacks" checked /> 3 Tripod Jacks Locked</label>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="chk-pins" /> Ground Pins Removed</label>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="chk-hyd" checked /> HPU Hyd Power (3000 PSI)</label>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="chk-clear" checked /> Wheel Wells Clear</label>
          </div>
          <div id="gs-alert-banner" style="margin-top:8px;font-size:0.78rem;color:#fbbf24;font-weight:600;">
            ⚠️ Remove Ground Safety Pins before selecting GEAR UP!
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

  function clampZoom(z) { return Math.max(0.65, Math.min(3.2, z)); }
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
    state.camAnim = { yaw: 0.48, pitch: 0.20, zoom: 1.0, panX: 0, panY: 0 };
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
      el.style.background = 'rgba(239,68,68,0.26)';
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
    let mode = 'RED';
    if (state.pinJamWarning) {
      mode = 'RED';
      hudStatus.textContent = '🚨 UNSAFE! DOWNLOCK PINS STILL INSTALLED';
    } else if (p <= 0.01 && state.lever === 'DOWN') {
      mode = 'GREEN';
      hudStatus.textContent = state.freeFallActive
        ? '🟢 THREE GREENS · GRAVITY FREE-FALL LOCKED'
        : '🟢 THREE GREENS · DOWN & LOCKED';
    } else if (p >= 0.99 && state.lever === 'UP') {
      mode = 'DARK';
      hudStatus.textContent = '⬛ UP & LOCKED · DOORS CLOSED (DARK COCKPIT)';
    } else {
      mode = 'RED';
      const phase = p < 0.22 ? 'DOORS OPENING' : (p > 0.78 ? 'DOORS CLOSING' : 'GEAR IN TRANSIT');
      hudStatus.textContent = `🔴 RED TRANSIT · ${phase} (${Math.round(p * 100)}%)`;
    }

    styleAnn(annNlg, 'NOSE', mode);
    styleAnn(annLmg, 'LEFT', mode);
    styleAnn(annRmg, 'RIGHT', mode);

    hudHyd.textContent = `⚡ HYD: ${state.hydPsi} PSI · PINS: ${state.chkPinsRemoved ? 'REMOVED' : 'INSTALLED'}`;
  }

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
      alertBanner.textContent = '⚠️ Ground safety pins installed — retraction blocked.';
    }
    updateIndicators();
  });
  chkHyd.addEventListener('change', () => {
    state.chkHydPower = chkHyd.checked;
    state.hydPsi = state.chkHydPower ? 3000 : 0;
    if (!state.chkHydPower) {
      alertBanner.style.color = '#f87171';
      alertBanner.textContent = '🚨 Hydraulic Power LOST (0 PSI) — Use Gravity Free-Fall to extend!';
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
      alertBanner.textContent = '🚨 PIN JAM WARNING! Downlock safety pins are still installed — remove pins first!';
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
    alertBanner.textContent = '⬆️ Gear Lever UP — Doors opening, actuators retracting...';
    updateIndicators();
  });

  container.querySelector('#gs-lever-down').addEventListener('click', () => {
    state.pinJamWarning = false;
    if (state.hydPsi < 1000 && state.progress > 0.02) {
      alertBanner.style.color = '#f87171';
      alertBanner.textContent = '🚨 0 PSI Hydraulic Failure! Normal DOWN unavailable — pull Gravity Free-Fall!';
      return;
    }
    state.lever = 'DOWN';
    alertBanner.style.color = '#4ade80';
    alertBanner.textContent = '⬇️ Gear Lever DOWN — Extending to Three Greens...';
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
  // 3D DEPTH-SORTED CAD RENDERER (Aircraft on Jacks + Retracting Gear)
  // =========================================================================
  function project(x, y, z) {
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const fov = 780, camZ = 640;
    const scale = (fov / (camZ - z2)) * state.zoom * Math.min(1.15, W / 640);
    return { x: W * 0.5 + state.panX + x1 * scale, y: H * 0.50 + state.panY + y2 * scale, z: z2, s: scale };
  }

  function partAlpha(id) { return !state.focusId ? 1.0 : (state.focusId === id ? 1.0 : 0.22); }
  function isHi(id) { return state.focusId === id || state.hoverId === id; }

  function drawScene(dt) {
    if (state.camAnim) {
      const k = Math.min(1, dt * 6.5);
      state.yaw += (state.camAnim.yaw - state.yaw) * k;
      state.pitch += (state.camAnim.pitch - state.pitch) * k;
      state.zoom += (state.camAnim.zoom - state.zoom) * k;
      state.panX += (state.camAnim.panX - state.panX) * k;
      state.panY += (state.camAnim.panY - state.panY) * k;
      if (Math.abs(state.camAnim.yaw - state.yaw) < 0.004 && Math.abs(state.camAnim.zoom - state.zoom) < 0.008) state.camAnim = null;
    }

    // Hangar background
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
    bg.addColorStop(0, '#0f213b');
    bg.addColorStop(0.65, '#081326');
    bg.addColorStop(1, '#040a16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const drawQueue = [];
    state.hitRegions = [];

    function pushQuad(p1, p2, p3, p4, fill, stroke, alpha = 1, lw = 1) {
      const zAvg = (p1.z + p2.z + p3.z + p4.z) * 0.25;
      drawQueue.push({
        z: zAvg,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
          ctx.closePath();
          if (fill) { ctx.fillStyle = fill; ctx.fill(); }
          if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
          ctx.restore();
        }
      });
    }

    function pushLine(a, b, color, width, alpha = 1) {
      const zAvg = (a.z + b.z) * 0.5;
      drawQueue.push({
        z: zAvg,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(1.5, width * ((a.s + b.s) * 0.5));
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          ctx.restore();
        }
      });
    }

    // Floor grid (y = +95)
    const floorY = 96;
    for (let gx = -240; gx <= 240; gx += 60) {
      pushLine(project(gx, floorY, -180), project(gx, floorY, 180), 'rgba(56,189,248,0.10)', 1, 1);
    }
    for (let gz = -180; gz <= 180; gz += 60) {
      pushLine(project(-240, floorY, gz), project(240, floorY, gz), 'rgba(56,189,248,0.10)', 1, 1);
    }

    // 1. AIRCRAFT FUSELAGE (solid depth-sorted cylinder) + WINGS + TAIL
    const fuseSegs = 14;
    const fuseSections = [
      { x0: -210, x1: -160, r0: 4,  r1: 24 }, // Nose radome
      { x0: -160, x1:  120, r0: 24, r1: 24 }, // Main cabin
      { x0:  120, x1:  205, r0: 24, r1: 6  }  // Tail cone
    ];
    fuseSections.forEach((sec) => {
      for (let i = 0; i < fuseSegs; i++) {
        const a0 = (i / fuseSegs) * Math.PI * 2;
        const a1 = ((i + 1) / fuseSegs) * Math.PI * 2;
        const am = (a0 + a1) * 0.5;
        const p00 = project(sec.x0, Math.sin(a0) * sec.r0 - 20, Math.cos(a0) * sec.r0);
        const p10 = project(sec.x1, Math.sin(a0) * sec.r1 - 20, Math.cos(a0) * sec.r1);
        const p11 = project(sec.x1, Math.sin(a1) * sec.r1 - 20, Math.cos(a1) * sec.r1);
        const p01 = project(sec.x0, Math.sin(a1) * sec.r0 - 20, Math.cos(a1) * sec.r0);
        const shade = Math.round(130 + 75 * Math.max(-0.3, -Math.sin(am)));
        pushQuad(p00, p10, p11, p01, `rgb(${shade},${shade + 12},${shade + 26})`, 'rgba(15,23,42,0.35)', 0.92, 0.7);
      }
    });

    // Swept Wings (Left & Right)
    [-1, 1].forEach((side) => {
      const w1 = project(-40, -14, side * 22);
      const w2 = project( 38, -14, side * 22);
      const w3 = project( 76, -24, side * 190);
      const w4 = project( 48, -24, side * 190);
      pushQuad(w1, w2, w3, w4, '#94a3b8', '#334155', 0.94, 1);

      // Horizontal Stabilizer
      const h1 = project(158, -22, side * 8);
      const h2 = project(192, -22, side * 8);
      const h3 = project(208, -26, side * 66);
      const h4 = project(188, -26, side * 66);
      pushQuad(h1, h2, h3, h4, '#94a3b8', '#334155', 0.92, 0.9);
    });

    // Vertical Fin
    pushQuad(
      project(145, -36, 0), project(195, -36, 0),
      project(212, -108, 0), project(182, -108, 0),
      '#38bdf8', '#0f172a', 0.95, 1
    );

    // 2. THREE TRIPOD JACKS + TAIL TRESTLE (amber industrial steel)
    if (state.chkJacks) {
      const jackAlpha = partAlpha('jacks');
      const jackCol = isHi('jacks') ? '#fef08a' : '#f59e0b';
      const jackPoints = [
        { x: -135, yTop: 2,   z: 0,   rBase: 18 }, // Nose jack
        { x:   15, yTop: -12, z: -72, rBase: 22 }, // Left wing jack
        { x:   15, yTop: -12, z:  72, rBase: 22 }, // Right wing jack
        { x:  160, yTop: -6,  z: 0,   rBase: 14 }  // Tail safety trestle
      ];
      jackPoints.forEach((jp) => {
        const top = project(jp.x, jp.yTop, jp.z);
        const mid = project(jp.x, floorY - 22, jp.z);
        pushLine(top, mid, jackCol, 4.5, jackAlpha);
        // 3 tripod legs
        for (let k = 0; k < 3; k++) {
          const ang = (k / 3) * Math.PI * 2 + 0.4;
          const foot = project(jp.x + Math.cos(ang) * jp.rBase, floorY, jp.z + Math.sin(ang) * jp.rBase);
          pushLine(mid, foot, jackCol, 2.8, jackAlpha);
        }
      });
    }

    // Gear swing kinematics from progress (0..1)
    const p = state.progress;
    const swingFrac = Math.max(0, Math.min(1, (p - 0.22) / 0.56));
    const doorOpen = p < 0.22 ? (p / 0.22) : (p > 0.78 ? (1 - p) / 0.22 : 1.0);

    // 3. NOSE LANDING GEAR (swings FORWARD into nose bay)
    const nlgAngle = swingFrac * (Math.PI * 0.49); // 0 = vertical down, ~88 deg = tucked forward
    const nlgLen = 62;
    const nlgPivot = { x: -148, y: 2, z: 0 };
    const nlgWheel = {
      x: nlgPivot.x - Math.sin(nlgAngle) * nlgLen,
      y: nlgPivot.y + Math.cos(nlgAngle) * nlgLen,
      z: 0
    };
    const pNlgTop = project(nlgPivot.x, nlgPivot.y, nlgPivot.z);
    const pNlgBot = project(nlgWheel.x, nlgWheel.y, nlgWheel.z);
    const nlgCol = isHi('nlg') ? '#bae6fd' : '#38bdf8';
    pushLine(pNlgTop, pNlgBot, nlgCol, 5.5, partAlpha('nlg'));
    // Nose wheels (dual tires)
    [-7, 7].forEach((dz) => {
      const pw = project(nlgWheel.x, nlgWheel.y, dz);
      drawQueue.push({
        z: pw.z,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = partAlpha('nlg');
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = nlgCol;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(pw.x, pw.y, Math.max(4, 9 * pw.s), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      });
    });

    // 4. MAIN LANDING GEAR (Left & Right — swing INWARD into belly wheel well)
    const mlgAngle = swingFrac * (Math.PI * 0.48);
    const mlgLen = 66;
    const mlgCol = isHi('mlg') ? '#c7d2fe' : '#818cf8';
    [-1, 1].forEach((side) => {
      const piv = { x: 8, y: -6, z: side * 48 };
      const whl = {
        x: piv.x,
        y: piv.y + Math.cos(mlgAngle) * mlgLen,
        z: piv.z - side * Math.sin(mlgAngle) * mlgLen
      };
      const pTop = project(piv.x, piv.y, piv.z);
      const pBot = project(whl.x, whl.y, whl.z);
      pushLine(pTop, pBot, mlgCol, 6.5, partAlpha('mlg'));

      // Side-brace folding strut (highlights lock status)
      const braceTop = project(piv.x, piv.y + 4, side * 22);
      const braceMid = project(piv.x, (piv.y + whl.y) * 0.5, (piv.z + whl.z) * 0.5);
      const lockCol = state.pinJamWarning ? '#ef4444' : (p < 0.02 ? '#22c55e' : '#f59e0b');
      pushLine(braceTop, braceMid, isHi('locks') ? '#ffffff' : lockCol, 3.2, partAlpha('locks'));

      // Gear door flap (opens during swing)
      if (doorOpen > 0.05) {
        const d1 = project(-10, 4, side * 14);
        const d2 = project(26, 4, side * 14);
        const d3 = project(26, 4 + doorOpen * 26, side * (14 + (1 - doorOpen) * 24));
        const d4 = project(-10, 4 + doorOpen * 26, side * (14 + (1 - doorOpen) * 24));
        pushQuad(d1, d2, d3, d4, '#475569', '#94a3b8', 0.82, 0.9);
      }

      // Main dual wheels
      [-9, 9].forEach((dz) => {
        const pw = project(whl.x, whl.y, whl.z + dz);
        drawQueue.push({
          z: pw.z,
          draw: () => {
            ctx.save();
            ctx.globalAlpha = partAlpha('mlg');
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = mlgCol;
            ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(pw.x, pw.y, Math.max(5, 11.5 * pw.s), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
          }
        });
      });

      // Red "Remove Before Flight" pin flag if pins still installed
      if (!state.chkPinsRemoved) {
        const pinP = project(piv.x + 8, piv.y + 26, piv.z);
        pushLine(pinP, project(piv.x + 8, piv.y + 44, piv.z), '#ef4444', 4, 1);
      }
    });

    // Sort back-to-front
    drawQueue.sort((a, b) => a.z - b.z);
    for (let i = 0; i < drawQueue.length; i++) drawQueue[i].draw();

    // Hitboxes & callout pills
    const anchors = [
      { id: 'jacks',    x:   15, y:  60, z:  72, lx:  24, ly:  22 },
      { id: 'nlg',      x: -148, y:  36, z:   0, lx: -28, ly:  18 },
      { id: 'mlg',      x:    8, y:  34, z: -48, lx: -24, ly:  22 },
      { id: 'locks',    x:    8, y:   6, z:  28, lx:  28, ly: -24 },
      { id: 'freefall', x: -105, y: -22, z:   0, lx: -12, ly: -34 }
    ];
    anchors.forEach((a) => {
      const pt = project(a.x, a.y, a.z);
      const part = SWING_PARTS.find((x) => x.id === a.id);
      if (!part) return;
      const tx = pt.x + a.lx, ty = pt.y + a.ly;
      const label = `${part.num}. ${part.id.toUpperCase()}`;

      ctx.save();
      ctx.globalAlpha = partAlpha(a.id) * 0.95;
      ctx.font = '600 10px system-ui, -apple-system, sans-serif';
      const tw = ctx.measureText(label).width + 14, th = 18;
      ctx.strokeStyle = part.color; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.fillStyle = isHi(a.id) ? part.color : 'rgba(8,19,38,0.88)';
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

    // Advance gear retraction/extension
    const target = state.lever === 'UP' ? 1.0 : 0.0;
    const speed = state.freeFallActive ? 0.55 : 0.28; // Free-fall drops faster!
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
