// Phase 2C-1 (v1.3.3): Realistic 3D M15 High-Bypass Turbofan Engine (ATA 72 / EASA M15)
// Inspired by engineering CAD cutaways: bolted flanged casings, converging multi-stage axial
// compressor, color-coded external fuel/oil/bleed manifolds, brass combustion cans, coaxial N1/N2
// shafts, expanding HP/LP turbines, cursor/pinch-tracked zoom + pan, and click-to-inspect spotlight.

let rafId = null;
let resizeHandler = null;

const ENGINE_PARTS = [
  {
    id: 'intake',
    num: 1,
    ata: 'ATA 72-20 · STAGE 1',
    name: 'Intake Lip & Wide-Chord Fan (N1)',
    badge: '75–85% OF THRUST',
    color: '#38bdf8',
    purpose: 'Captures ambient air smoothly with minimal pressure loss and accelerates a massive bypass airflow around the core to produce 75–85% of total turbofan thrust.',
    workflow: [
      'Profiled intake lip guides ambient air smoothly into the fan face while anti-ice bleed air warms the leading edge.',
      'Twisted titanium wide-chord fan blades (driven by the LPT via the inner N1 shaft) accelerate air rearward.',
      'Flow divides at the splitter fairing: ~80% enters the cool bypass duct for quiet, efficient thrust; ~20% enters the core.'
    ],
    trap: 'Exam Trap! Fan blades are twisted from root to tip to maintain a uniform angle of attack as tangential blade speed increases toward the tip. Always check spinner alignment and fan blade leading-edge nicks during walkaround.',
    focusCam: { yaw: 0.48, pitch: 0.14, zoom: 1.85, panX: 165, panY: 0 }
  },
  {
    id: 'lpc',
    num: 2,
    ata: 'ATA 72-25 · STAGE 2',
    name: 'LP Booster Compressor (N1)',
    badge: 'CORE PRE-COMPRESSION',
    color: '#60a5fa',
    purpose: 'Pre-compresses core airflow immediately behind the fan hub to raise overall pressure ratio and keep the High-Pressure Compressor operating safely away from stall.',
    workflow: [
      'Core air passes the splitter nose and enters 3–4 rotating axial booster stages attached to the N1 fan shaft.',
      'Each rotor stage adds kinetic energy while stationary stator vanes diffuse velocity into higher static pressure.',
      'Variable Bleed Valves (VBVs) dump excess booster air into the bypass duct during rapid deceleration to prevent surge.'
    ],
    trap: 'Exam Trap! On a twin-spool turbofan, the Fan and LP Booster spin together on the slower inner N1 shaft, while the HPC spins faster on the outer N2 shaft.',
    focusCam: { yaw: 0.24, pitch: 0.10, zoom: 2.1, panX: 105, panY: 0 }
  },
  {
    id: 'hpc',
    num: 3,
    ata: 'ATA 72-30 · STAGE 3',
    name: 'Multi-Stage HP Axial Compressor (N2)',
    badge: 'CONVERGING ANNULUS · 35:1',
    color: '#818cf8',
    purpose: 'Compresses core air to extreme pressure (25:1–40:1 overall) and ~550 °C temperature so combustion occurs continuously at maximum thermal efficiency.',
    workflow: [
      'FADEC-scheduled Variable Inlet Guide Vanes (VIGVs) and Variable Stator Vanes (VSVs) match airflow angle to rotor RPM.',
      '9+ alternating rotor/stator stages pack air into a progressively narrower annulus—blades get shorter toward the rear as air density rises.',
      'High-pressure air enters the pre-combustor diffuser while tapped ports supply pneumatic bleed air for cabin ECS, anti-ice, and turbine cooling.'
    ],
    trap: 'Exam Trap! Axial compressor blades decrease in height from front to rear to keep axial air velocity nearly constant as air density increases (Brayton cycle compression).',
    focusCam: { yaw: 0.14, pitch: 0.08, zoom: 2.15, panX: 30, panY: 0 }
  },
  {
    id: 'manifolds',
    num: 4,
    ata: 'ATA 73-10 / 75-00 · EXTERIOR',
    name: 'External Fuel, Oil & Bleed Manifolds',
    badge: 'ROUTING & ACCESSORY PLUMBING',
    color: '#a855f7',
    purpose: 'Routes metered Jet-A1 fuel, high-pressure pneumatic bleed air, VSV servo pressure, and pressurized bearing lubrication cleanly around the exterior of the core casing.',
    workflow: [
      'Orange fuel manifold distributes FADEC-metered high-pressure Jet-A1 from the HMU/FMU evenly to all combustor fuel nozzles.',
      'Blue pneumatic bleed ducts extract mid/high-stage HPC air for air conditioning, wing thermal anti-ice, and sump sealing.',
      'Purple lube supply/scavenge pipes cool and lubricate bearing sumps, passing hot return oil through the Fuel-Cooled Oil Cooler (FCOC).'
    ],
    trap: 'Exam Trap! The Fuel-Cooled Oil Cooler (FCOC) performs two critical jobs simultaneously: cooling hot engine oil AND warming cold Jet-A1 fuel to prevent ice crystals from blocking the main fuel filter.',
    focusCam: { yaw: 0.08, pitch: 0.16, zoom: 2.0, panX: -10, panY: -22 }
  },
  {
    id: 'combustor',
    num: 5,
    ata: 'ATA 72-40 · STAGE 4',
    name: 'Combustion Chambers & Fuel Nozzles',
    badge: 'CONSTANT-PRESSURE BURN',
    color: '#f59e0b',
    purpose: 'Atomizes Jet-A1 fuel into compressed air and sustains a continuous flame at nearly constant pressure, dramatically raising gas temperature and expanding volume.',
    workflow: [
      'Diffuser slows HPC exit air so the high-speed airstream does not extinguish the flame.',
      'Primary air (~25%) mixes with atomized fuel in the swirl zone at a ~15:1 stoichiometric ratio and ignites via high-energy igniter plugs (during start).',
      'Secondary & dilution air (~75%) forms a protective cool film along the Inconel/brass liner walls and trims gas temperature before hitting the turbine.'
    ],
    trap: 'Exam Trap! Gas turbine combustion happens at CONSTANT PRESSURE (not constant volume). Overall air-fuel ratio is very lean (~45:1–60:1), even though the primary flame zone burns near 15:1.',
    focusCam: { yaw: 0.06, pitch: 0.08, zoom: 2.2, panX: -48, panY: 0 }
  },
  {
    id: 'shafts',
    num: 6,
    ata: 'ATA 72-60 · ROTATING GROUP',
    name: 'Coaxial N1 / N2 Shafts & Bearing Sumps',
    badge: 'TWIN-SPOOL DRIVE',
    color: '#22d3ee',
    purpose: 'Transmits massive rotational torque forward from the rear turbines to the compressors and fan while carrying radial rotor weight and forward axial thrust loads.',
    workflow: [
      'The hollow outer N2 shaft connects the HPT directly to the HP Compressor and Accessory Gearbox, spinning at high speed (~10,000–16,000 RPM).',
      'The longer inner N1 shaft passes coaxially through the N2 shaft to drive the LP Booster and front Fan (~2,500–4,500 RPM).',
      'Front and rear bearing sumps use ball bearings (axial + radial loads) and roller bearings (radial loads + thermal axial expansion) sealed by pressurized air-oil seals.'
    ],
    trap: 'Exam Trap! Ball bearings resist BOTH radial and axial thrust loads; roller bearings carry radial loads ONLY so hot turbine shafts can expand axially without binding.',
    focusCam: { yaw: 0.10, pitch: 0.06, zoom: 1.95, panX: 0, panY: 0 }
  },
  {
    id: 'turbine',
    num: 7,
    ata: 'ATA 72-50 · STAGE 5',
    name: 'HP & LP Axial Turbines (HPT / LPT)',
    badge: 'EXPANDING STAGES · EGT',
    color: '#ef4444',
    purpose: 'Extracts roughly 65–75% of the hot gas stream energy to spin the HP Compressor, LP Booster, giant front Fan, and aircraft electrical/hydraulic accessories.',
    workflow: [
      'Stationary Nozzle Guide Vanes (NGVs) form convergent passages that accelerate hot combustor gas and direct it at the optimal angle onto the HPT blades.',
      'The single-crystal, internally air-cooled HPT spins the outer N2 shaft under extreme temperature and centrifugal stress.',
      'Expanding gas drops in pressure and passes across progressively taller multi-stage LPT blades, spinning the inner N1 shaft to power the front Fan.'
    ],
    trap: 'Exam Trap! Turbine blades get TALLER from front to rear (opposite of the compressor) because expanding gas loses pressure and requires a larger annulus area. Over-temperature causes blade creep!',
    focusCam: { yaw: -0.18, pitch: 0.08, zoom: 2.1, panX: -120, panY: 0 }
  },
  {
    id: 'exhaust',
    num: 8,
    ata: 'ATA 78-00 · STAGE 6',
    name: 'Exhaust Cone, Core & Bypass Nozzle',
    badge: 'CONVERGENT THRUST',
    color: '#22c55e',
    purpose: 'Straightens residual turbine gas swirl, accelerates core exhaust through a convergent propelling nozzle, and mixes it with cool bypass flow for smooth, quiet thrust.',
    workflow: [
      'Radial rear support struts remove swirl from LPT exit gas so energy converts into pure axial thrust.',
      'The central tailcone and outer nozzle form a convergent duct accelerating hot core gas rearward (choking at Mach 1 at high power).',
      'Cool outer bypass air sheaths the hot core jet, reducing shear noise and maximizing propulsive efficiency.'
    ],
    trap: 'Exam Trap! High-bypass turbofans achieve superior fuel efficiency by accelerating a LARGE mass of bypass air by a moderate speed increase (F = ṁ(Vj − V0)), rather than a small mass at extreme velocity.',
    focusCam: { yaw: -0.42, pitch: 0.12, zoom: 1.85, panX: -185, panY: 0 }
  }
];

export function stopLab3DLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler);
    resizeHandler = null;
  }
}

export function renderLab3D(container) {
  stopLab3DLoop();

  const state = {
    yaw: 0.24,
    pitch: 0.14,
    zoom: 1.0,
    panX: 0,
    panY: 0,
    camAnim: null,
    cutaway: true,       // true = machined CAD cross-section; false = bolted exterior + manifolds
    showLabels: true,
    explode: 0.0,        // 0..1 axial explode factor
    throttle: 0.68,      // 0.2..1.0 engine power
    focusId: null,       // clicked/isolated component ID (null = full assembly lit)
    hoverId: null,       // pointer hover component ID
    popupMinimized: false,
    n1Angle: 0,
    n2Angle: 0,
    time: 0,
    flowParticles: Array.from({ length: 44 }, (_, i) => ({
      t: Math.random(),
      lane: i % 3, // 0 = top bypass, 1 = core, 2 = bottom bypass
      rFrac: 0.25 + Math.random() * 0.65,
      speed: 0.75 + Math.random() * 0.55
    })),
    hitRegions: []       // populated every frame for accurate 3D click/hover picking
  };

  container.innerHTML = `
    <div class="card">
      <div class="card-title">
        <span>🌀 3D M15 High-Bypass Turbofan CAD Lab (ATA 72)</span>
        <span class="stat-pill">Click Any Part to Inspect · Drag Orbit · Scroll/Pinch Zoom</span>
      </div>

      <div class="canvas3d-wrap turbo-stage-wrap" id="turbo-canvas-wrap">
        <canvas id="turbo-canvas"></canvas>

        <div class="hud-overlay">
          <span class="hud-chip" id="turbo-hud-mode">🔍 CAD Cutaway · Click Any Part</span>
          <span class="hud-chip" id="turbo-hud-rpm">⚡ N1 72% · N2 86% · EGT 675°C</span>
        </div>

        <div class="hover-pill hidden" id="turbo-hover-pill"></div>
        <div class="part-popup hidden" id="turbo-part-popup"></div>

        <div class="canvas3d-quickbar" aria-label="3D engine view controls">
          <button type="button" class="qbar-btn" id="turbo-zoom-in" title="Zoom In">➕</button>
          <button type="button" class="qbar-btn" id="turbo-zoom-out" title="Zoom Out">➖</button>
          <button type="button" class="qbar-btn" id="turbo-quick-cut" title="Toggle Cutaway / Exterior">🔍</button>
          <button type="button" class="qbar-btn" id="turbo-quick-exp" title="Toggle Exploded View">💥</button>
          <button type="button" class="qbar-btn" id="turbo-quick-reset" title="Reset Camera & Clear Focus">🎥</button>
        </div>
      </div>

      <!-- Quick Action Presets -->
      <div class="pill-row" style="margin-bottom:12px;">
        <button class="btn btn-sm btn-warn" id="turbo-cut-btn">🔍 Cutaway: ON</button>
        <button class="btn btn-sm" id="turbo-exp-btn">💥 Explode: OFF</button>
        <button class="btn btn-sm" id="turbo-labels-btn">🏷️ Callouts: ON</button>
        <button class="btn btn-sm btn-primary" id="turbo-toga-btn">🔥 TOGA Thrust (100%)</button>
        <button class="btn btn-sm" id="turbo-idle-btn">🛬 Flight Idle (25%)</button>
        <button class="btn btn-sm" id="turbo-reset-btn">🎥 Reset View</button>
      </div>

      <!-- Sliders -->
      <div class="field-grid two-col" style="margin-bottom:4px;">
        <div class="control-group" style="margin-bottom:6px;">
          <div class="control-label">
            <span>🔥 Throttle / Thrust Lever</span>
            <span id="turbo-thr-lbl" style="color:var(--accent);">68% · Cruise Climb</span>
          </div>
          <input type="range" id="turbo-thr-slider" min="20" max="100" value="68" />
        </div>
        <div class="control-group" style="margin-bottom:6px;">
          <div class="control-label">
            <span>💥 Axial Exploded View</span>
            <span id="turbo-exp-lbl" style="color:var(--accent-2);">0% · Assembled</span>
          </div>
          <input type="range" id="turbo-exp-slider" min="0" max="100" value="0" />
        </div>
      </div>

      <!-- Live Engine Telemetry Gauges -->
      <div class="gauge-grid">
        <div class="gauge-box">
          <div class="gauge-lbl">N1 Fan / LP Spool</div>
          <div class="gauge-num" id="tg-n1" style="color:#38bdf8;">72.4%</div>
        </div>
        <div class="gauge-box">
          <div class="gauge-lbl">N2 HP Core Spool</div>
          <div class="gauge-num" id="tg-n2" style="color:#818cf8;">86.2%</div>
        </div>
        <div class="gauge-box">
          <div class="gauge-lbl">EGT (Exhaust Gas Temp)</div>
          <div class="gauge-num" id="tg-egt" style="color:#f59e0b;">675 °C</div>
        </div>
        <div class="gauge-box">
          <div class="gauge-lbl">Net Thrust (CFM-Class)</div>
          <div class="gauge-num" id="tg-thr" style="color:#22c55e;">84 kN</div>
        </div>
      </div>

      <!-- Clickable Major Components Selector -->
      <div class="control-label" style="margin-top:10px;">
        <span>🔎 Click Directly on 3D Model OR Tap Any Major Component to Isolate &amp; Inspect</span>
      </div>
      <div class="oleo-comp-chips" id="turbo-comp-chips">
        ${ENGINE_PARTS.map((p) => `
          <button class="comp-chip" data-epart="${p.id}">
            <span class="comp-num">${p.num}</span> ${p.name}
          </button>
        `).join('')}
      </div>
    </div>
  `;

  const wrap = container.querySelector('#turbo-canvas-wrap');
  const canvas = container.querySelector('#turbo-canvas');
  const ctx = canvas.getContext('2d');
  const hudMode = container.querySelector('#turbo-hud-mode');
  const hudRpm = container.querySelector('#turbo-hud-rpm');
  const hoverPill = container.querySelector('#turbo-hover-pill');
  const popupEl = container.querySelector('#turbo-part-popup');
  const thrSlider = container.querySelector('#turbo-thr-slider');
  const thrLbl = container.querySelector('#turbo-thr-lbl');
  const expSlider = container.querySelector('#turbo-exp-slider');
  const expLbl = container.querySelector('#turbo-exp-lbl');
  const cutBtn = container.querySelector('#turbo-cut-btn');
  const expBtn = container.querySelector('#turbo-exp-btn');
  const labelsBtn = container.querySelector('#turbo-labels-btn');
  const tgN1 = container.querySelector('#tg-n1');
  const tgN2 = container.querySelector('#tg-n2');
  const tgEgt = container.querySelector('#tg-egt');
  const tgThr = container.querySelector('#tg-thr');

  let W = 640;
  let H = 430;

  // Stop wheel/pointer events inside popup from zooming or orbiting the 3D canvas
  ['pointerdown', 'pointermove', 'wheel', 'click', 'dblclick'].forEach((ev) => {
    popupEl.addEventListener(ev, (e) => e.stopPropagation());
  });

  function clampZoom(z) {
    return Math.max(0.62, Math.min(3.6, z));
  }

  function clampPan() {
    const maxPanX = Math.max(120, W * 0.72 * state.zoom);
    const maxPanY = Math.max(90, H * 0.65 * state.zoom);
    state.panX = Math.max(-maxPanX, Math.min(maxPanX, state.panX));
    state.panY = Math.max(-maxPanY, Math.min(maxPanY, state.panY));
  }

  function zoomAtPoint(nextZoom, focalX, focalY) {
    state.camAnim = null;
    const prevZoom = state.zoom;
    const clamped = clampZoom(nextZoom);
    if (Math.abs(clamped - prevZoom) < 0.0005) return;

    const dx = focalX - W * 0.50;
    const dy = focalY - H * 0.52;
    const ratio = clamped / prevZoom;

    state.panX = dx - (dx - state.panX) * ratio;
    state.panY = dy - (dy - state.panY) * ratio;
    state.zoom = clamped;

    if (clamped < prevZoom && clamped <= 1.15) {
      const pull = Math.max(0, (1.15 - clamped) / 0.5);
      state.panX *= (1 - pull * 0.35);
      state.panY *= (1 - pull * 0.35);
    }
    clampPan();
  }

  function resetCamera(clearFocus = true) {
    if (clearFocus) setFocusPart(null);
    state.camAnim = { yaw: 0.24, pitch: 0.14, zoom: 1.0, panX: 0, panY: 0 };
  }

  function renderPopup() {
    container.querySelectorAll('[data-epart]').forEach((b) => {
      b.classList.toggle('active', b.dataset.epart === state.focusId);
    });

    if (!state.focusId) {
      popupEl.classList.add('hidden');
      popupEl.innerHTML = '';
      return;
    }

    const idx = ENGINE_PARTS.findIndex((p) => p.id === state.focusId);
    const part = ENGINE_PARTS[idx] || ENGINE_PARTS[0];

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
          <button type="button" class="pp-ico-btn" id="pp-min" title="${state.popupMinimized ? 'Expand details' : 'Minimize popup'}">${state.popupMinimized ? '＋' : '－'}</button>
          <button type="button" class="pp-ico-btn pp-close" id="pp-close" title="Close &amp; Show Full Engine">✕</button>
        </div>
      </div>
      ${state.popupMinimized ? '' : `
        <div class="part-popup-body">
          <div class="pp-sec">
            <div class="pp-lbl">🎯 Purpose</div>
            <p>${part.purpose}</p>
          </div>
          <div class="pp-sec">
            <div class="pp-lbl">⚙️ Operational Workflow</div>
            <ol class="pp-steps">
              ${part.workflow.map((step) => `<li>${step}</li>`).join('')}
            </ol>
          </div>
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
    popupEl.querySelector('#pp-min').addEventListener('click', () => {
      state.popupMinimized = !state.popupMinimized;
      renderPopup();
    });
    if (!state.popupMinimized) {
      popupEl.querySelector('#pp-prev').addEventListener('click', () => {
        const prevIdx = (idx - 1 + ENGINE_PARTS.length) % ENGINE_PARTS.length;
        setFocusPart(ENGINE_PARTS[prevIdx].id);
      });
      popupEl.querySelector('#pp-next').addEventListener('click', () => {
        const nextIdx = (idx + 1) % ENGINE_PARTS.length;
        setFocusPart(ENGINE_PARTS[nextIdx].id);
      });
      popupEl.querySelector('#pp-zoom').addEventListener('click', () => {
        const fc = part.focusCam;
        const scaleW = Math.min(1.2, W / 680);
        state.camAnim = {
          yaw: fc.yaw,
          pitch: fc.pitch,
          zoom: fc.zoom,
          panX: fc.panX * scaleW,
          panY: fc.panY
        };
      });
      popupEl.querySelector('#pp-all').addEventListener('click', () => resetCamera(true));
    }
  }

  function setFocusPart(id) {
    state.focusId = id;
    state.popupMinimized = false;
    // If focusing an internal part while in exterior solid mode, auto-open cutaway so the user sees it clearly!
    if (id && id !== 'manifolds' && id !== 'intake' && id !== 'exhaust' && !state.cutaway) {
      state.cutaway = true;
      cutBtn.textContent = '🔍 Cutaway: ON';
    }
    renderPopup();
  }

  function toggleCutaway() {
    state.cutaway = !state.cutaway;
    cutBtn.textContent = state.cutaway ? '🔍 Cutaway: ON' : '🛡️ Exterior: Bolted Casing';
  }

  function toggleExplode() {
    const next = state.explode > 0.25 ? 0 : 0.72;
    state.explode = next;
    expSlider.value = String(Math.round(next * 100));
    updateControlLabels();
  }

  function updateControlLabels() {
    const tPct = Math.round(state.throttle * 100);
    const tMode = tPct >= 92 ? 'TOGA Max Thrust' : tPct >= 70 ? 'Climb / Cruise' : tPct >= 40 ? 'Approach' : 'Flight Idle';
    thrLbl.textContent = `${tPct}% · ${tMode}`;
    const ePct = Math.round(state.explode * 100);
    expLbl.textContent = ePct === 0 ? '0% · Assembled' : `${ePct}% · Modules Separated`;
    expBtn.textContent = ePct > 5 ? '💥 Explode: ON' : '💥 Explode: OFF';
  }

  // UI Listeners
  container.querySelectorAll('[data-epart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.epart;
      setFocusPart(state.focusId === id ? null : id);
    });
  });

  thrSlider.addEventListener('input', () => {
    state.throttle = Number(thrSlider.value) / 100;
    updateControlLabels();
  });

  expSlider.addEventListener('input', () => {
    state.explode = Number(expSlider.value) / 100;
    updateControlLabels();
  });

  cutBtn.addEventListener('click', toggleCutaway);
  container.querySelector('#turbo-quick-cut').addEventListener('click', toggleCutaway);
  expBtn.addEventListener('click', toggleExplode);
  container.querySelector('#turbo-quick-exp').addEventListener('click', toggleExplode);

  labelsBtn.addEventListener('click', () => {
    state.showLabels = !state.showLabels;
    labelsBtn.textContent = state.showLabels ? '🏷️ Callouts: ON' : '🏷️ Callouts: OFF';
  });

  container.querySelector('#turbo-toga-btn').addEventListener('click', () => {
    state.throttle = 1.0;
    thrSlider.value = '100';
    updateControlLabels();
  });
  container.querySelector('#turbo-idle-btn').addEventListener('click', () => {
    state.throttle = 0.25;
    thrSlider.value = '25';
    updateControlLabels();
  });

  container.querySelector('#turbo-reset-btn').addEventListener('click', () => resetCamera(true));
  container.querySelector('#turbo-quick-reset').addEventListener('click', () => resetCamera(true));
  container.querySelector('#turbo-zoom-in').addEventListener('click', () => zoomAtPoint(state.zoom * 1.24, W * 0.50, H * 0.52));
  container.querySelector('#turbo-zoom-out').addEventListener('click', () => zoomAtPoint(state.zoom / 1.24, W * 0.50, H * 0.52));

  // Hit-testing helper for click & hover
  function hitTestPart(mx, my) {
    let best = null;
    for (const r of state.hitRegions) {
      if (mx >= r.x1 && mx <= r.x2 && my >= r.y1 && my <= r.y2) {
        if (!best || r.z < best.z) best = r;
      }
    }
    return best ? best.id : null;
  }

  // Pointer, Click-to-Inspect, Hover, Wheel Zoom, Double-Click, Pinch + Pan
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    zoomAtPoint(state.zoom * factor, mx, my);
  }, { passive: false });

  canvas.addEventListener('dblclick', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    if (state.zoom > 1.9) resetCamera(false);
    else zoomAtPoint(state.zoom * 1.65, mx, my);
  });

  const pointers = new Map();
  let lastPinchDist = null;
  let lastPinchMid = null;
  let panMode = false;
  let downPos = null;
  let pointerMoved = false;
  let hadMultiTouch = false;

  canvas.addEventListener('pointerdown', (e) => {
    state.camAnim = null;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);

    if (pointers.size === 1) {
      panMode = (e.button === 2 || e.button === 1 || e.shiftKey);
      downPos = { x: e.clientX, y: e.clientY, button: e.button };
      pointerMoved = false;
      hadMultiTouch = false;
    } else if (pointers.size === 2) {
      panMode = false;
      hadMultiTouch = true;
      pointerMoved = true;
      const pts = Array.from(pointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      lastPinchMid = {
        x: (pts[0].x + pts[1].x) * 0.5,
        y: (pts[0].y + pts[1].y) * 0.5
      };
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (!pointers.has(e.pointerId)) {
      // Hover detection on desktop
      const hit = hitTestPart(mx, my);
      state.hoverId = hit;
      canvas.style.cursor = hit ? 'pointer' : 'grab';
      if (hit) {
        const part = ENGINE_PARTS.find((p) => p.id === hit);
        hoverPill.textContent = `👆 Click to inspect: ${part.name}`;
        hoverPill.classList.remove('hidden');
      } else {
        hoverPill.classList.add('hidden');
      }
      return;
    }

    const prev = pointers.get(e.pointerId);
    const curr = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, curr);

    if (downPos && Math.hypot(curr.x - downPos.x, curr.y - downPos.y) > 7) {
      pointerMoved = true;
    }

    if (pointers.size === 1) {
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      if (panMode || e.buttons === 2 || e.buttons === 4 || e.shiftKey) {
        state.panX += dx;
        state.panY += dy;
        clampPan();
      } else {
        state.yaw += dx * 0.010;
        state.pitch = Math.max(-0.55, Math.min(0.55, state.pitch + dy * 0.008));
      }
    } else if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mid = {
        x: (pts[0].x + pts[1].x) * 0.5,
        y: (pts[0].y + pts[1].y) * 0.5
      };
      if (lastPinchMid) {
        state.panX += mid.x - lastPinchMid.x;
        state.panY += mid.y - lastPinchMid.y;
        clampPan();
      }
      if (lastPinchDist && lastPinchDist > 10) {
        zoomAtPoint(state.zoom * (dist / lastPinchDist), mid.x - rect.left, mid.y - rect.top);
      }
      lastPinchDist = dist;
      lastPinchMid = mid;
    }
  });

  const endPointer = (e) => {
    const wasSingleClick =
      pointers.size === 1 &&
      !pointerMoved &&
      !hadMultiTouch &&
      downPos &&
      downPos.button === 0;

    pointers.delete(e.pointerId);
    if (pointers.size < 2) {
      lastPinchDist = null;
      lastPinchMid = null;
    }
    if (pointers.size === 0) panMode = false;

    if (wasSingleClick) {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const hit = hitTestPart(mx, my);
      if (hit) {
        setFocusPart(hit);
      } else if (state.focusId) {
        // Clicking empty dark background exits Spotlight Mode cleanly
        setFocusPart(null);
      }
    }
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('pointerleave', () => {
    state.hoverId = null;
    hoverPill.classList.add('hidden');
  });

  // Canvas DPI Resize
  function fitCanvas() {
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(280, Math.floor(rect.width));
    H = Math.max(320, Math.floor(rect.height));
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fitCanvas();
  resizeHandler = fitCanvas;
  window.addEventListener('resize', resizeHandler);

  // 3D Projection (X = axial engine centerline left->right, Y = vertical, Z = depth)
  function project(x, y, z) {
    const cy = Math.cos(state.yaw);
    const sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch);
    const sp = Math.sin(state.pitch);

    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;

    const fov = 620;
    const camDist = 540;
    const scale = fov / Math.max(180, camDist + z2);
    const baseScale = (Math.min(W * 0.72, H) / 315) * state.zoom;

    return {
      x: W * 0.50 + state.panX + x1 * scale * baseScale,
      y: H * 0.52 + state.panY + y2 * scale * baseScale,
      z: z2,
      s: scale * baseScale
    };
  }

  function registerHitBox(id, xMin, xMax, yMin, yMax, zSpan = 36, zBias = 0) {
    const pts = [
      project(xMin, yMin, 0),
      project(xMax, yMin, 0),
      project(xMin, yMax, 0),
      project(xMax, yMax, 0),
      project((xMin + xMax) * 0.5, (yMin + yMax) * 0.5, -zSpan),
      project((xMin + xMax) * 0.5, (yMin + yMax) * 0.5, zSpan)
    ];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      if (p.z < minZ) minZ = p.z;
    }
    state.hitRegions.push({
      id,
      x1: minX - 5,
      x2: maxX + 5,
      y1: minY - 5,
      y2: maxY + 5,
      z: minZ + zBias
    });
  }

  // Draws a horizontal frustum / cylinder along X-axis with realistic metallic cylindrical shading
  function drawFrustumX(x1, r1, x2, r2, stops, strokeCol, alpha = 1, cutTop = false) {
    const p1 = project(x1, 0, 0);
    const p2 = project(x2, 0, 0);
    const rad1 = Math.max(1.5, r1 * p1.s);
    const rad2 = Math.max(1.5, r2 * p2.s);
    const ellipX = Math.min(0.46, Math.abs(Math.sin(state.yaw)) * 0.52 + 0.14);

    const midY = (p1.y + p2.y) * 0.5;
    const maxR = Math.max(rad1, rad2);
    const grad = ctx.createLinearGradient(0, midY - maxR, 0, midY + maxR);
    stops.forEach(([pos, col]) => grad.addColorStop(pos, col));

    ctx.save();
    ctx.globalAlpha = alpha;

    const topMul = cutTop ? 0.08 : -1;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y + rad1 * topMul);
    ctx.lineTo(p2.x, p2.y + rad2 * topMul);
    ctx.lineTo(p2.x, p2.y + rad2);
    ctx.lineTo(p1.x, p1.y + rad1);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    if (strokeCol) {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.15;
      ctx.stroke();
    }

    // End rings (full or lower half if cutaway)
    const startA = cutTop ? 0 : 0;
    const endA = cutTop ? Math.PI : Math.PI * 2;
    [
      { p: p1, r: rad1 },
      { p: p2, r: rad2 }
    ].forEach(({ p, r }) => {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, Math.max(1.2, r * ellipX), r, 0, startA, endA);
      if (strokeCol) {
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    });

    ctx.restore();
  }

  // Draws a bolted CAD flange collar ring at axial position x
  function drawBoltedFlange(x, rInner, rOuter, bolts = 14, highlight = false, cutTop = false) {
    const p = project(x, 0, 0);
    const rOut = Math.max(2, rOuter * p.s);
    const rIn = Math.max(1.5, rInner * p.s);
    const ex = Math.min(0.45, Math.abs(Math.sin(state.yaw)) * 0.52 + 0.14);

    ctx.save();
    ctx.strokeStyle = highlight ? '#38bdf8' : '#cbd5e1';
    ctx.lineWidth = Math.max(2, (rOut - rIn) * 0.72);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, ((rOut + rIn) * 0.5) * ex, (rOut + rIn) * 0.5, 0, cutTop ? 0 : 0, cutTop ? Math.PI : Math.PI * 2);
    ctx.stroke();

    // Bolt heads around flange perimeter
    const rMid = (rInner + rOuter) * 0.5;
    for (let i = 0; i < bolts; i++) {
      const a = (i / bolts) * Math.PI * 2;
      const by = Math.sin(a) * rMid;
      const bz = Math.cos(a) * rMid;
      if (cutTop && by < -4) continue;
      const bp = project(x, by, bz);
      if (bp.z > 30) continue;
      ctx.fillStyle = highlight ? '#7dd3fc' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, Math.max(1.2, 2.0 * bp.s), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Draws a rotating multi-blade axial disc (Fan, LPC, HPC, HPT, LPT)
  function drawRotorStage(x, rHub, rTip, bladeCount, spinAngle, bladeColor, edgeColor, highlight = false, bladeWidth = 4.2) {
    // Draw blades sorted back-to-front by Z
    const blades = [];
    for (let i = 0; i < bladeCount; i++) {
      const a = (i / bladeCount) * Math.PI * 2 + spinAngle;
      const cy = Math.sin(a);
      const cz = Math.cos(a);
      const pHub = project(x, cy * rHub, cz * rHub);
      const pTip = project(x + 2.2, cy * rTip, cz * rTip);
      blades.push({ pHub, pTip, z: (pHub.z + pTip.z) * 0.5, a });
    }
    blades.sort((a, b) => b.z - a.z);

    ctx.save();
    for (const b of blades) {
      const depthShade = b.z > 0 ? 0.55 : 1.0;
      ctx.globalAlpha = depthShade;
      ctx.strokeStyle = highlight ? '#7dd3fc' : edgeColor;
      ctx.lineWidth = Math.max(1.4, (bladeWidth + 1.2) * b.pTip.s);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b.pHub.x, b.pHub.y);
      ctx.lineTo(b.pTip.x, b.pTip.y);
      ctx.stroke();

      ctx.strokeStyle = bladeColor;
      ctx.lineWidth = Math.max(1.0, bladeWidth * 0.72 * b.pTip.s);
      ctx.beginPath();
      ctx.moveTo(b.pHub.x, b.pHub.y);
      ctx.lineTo(b.pTip.x, b.pTip.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draws a single engine assembly by ID (allows clean 2-pass spotlight isolation!)
  function drawAssembly(id, off, isSpotlight) {
    const hl = isSpotlight || state.hoverId === id;
    const cut = state.cutaway;

    ctx.save();
    if (isSpotlight) {
      ctx.shadowColor = (ENGINE_PARTS.find((p) => p.id === id) || {}).color || '#38bdf8';
      ctx.shadowBlur = 14;
    }

    if (id === 'shafts') {
      // Coaxial N1 (inner) & N2 (outer) Drive Shafts + Front/Rear Bearing Sumps
      const xStart = -132 + off.intake * 0.35;
      const xEnd = 140 + off.exhaust * 0.35;

      // Inner N1 Shaft (Fan -> LPT)
      drawFrustumX(xStart, 7.5, xEnd, 7.5, [
        [0, '#164e63'], [0.35, '#22d3ee'], [0.55, '#cffafe'], [0.85, '#0891b2'], [1, '#0e7490']
      ], hl ? '#67e8f9' : '#38bdf8', 0.98);

      // Outer Coaxial N2 Shaft (HPC -> HPT)
      drawFrustumX(-52 + off.hpc * 0.4, 13.5, 76 + off.turbine * 0.4, 13.5, [
        [0, '#475569'], [0.32, '#cbd5e1'], [0.52, '#ffffff'], [0.82, '#94a3b8'], [1, '#334155']
      ], hl ? '#38bdf8' : '#94a3b8', 0.96);

      // Front & Rear Bearing Sump Housings (precision cages like 1000081227.jpg)
      [xStart + 24, xEnd - 22].forEach((bx) => {
        drawFrustumX(bx - 12, 18, bx + 12, 18, [
          [0, '#334155'], [0.4, '#94a3b8'], [0.55, '#f1f5f9'], [1, '#1e293b']
        ], hl ? '#22d3ee' : '#cbd5e1', 0.98);
        drawBoltedFlange(bx, 12, 21, 10, hl, false);
      });
    }

    else if (id === 'intake') {
      const ox = off.intake;
      // Outer Bypass Nacelle Front Lip (cutaway upper half if cutaway is ON)
      drawFrustumX(-182 + ox, 78, -108 + ox, 92, [
        [0, '#334155'], [0.22, '#cbd5e1'], [0.44, '#f8fafc'], [0.76, '#64748b'], [1, '#1e293b']
      ], hl ? '#38bdf8' : '#94a3b8', cut ? 0.85 : 0.98, cut);

      // Polished metallic anti-ice intake leading-edge lip ring
      drawBoltedFlange(-182 + ox, 74, 81, 16, hl, cut);

      // Conical Fan Spinner with spiral rotation marker
      drawFrustumX(-166 + ox, 3.5, -124 + ox, 24, [
        [0, '#1e293b'], [0.35, '#94a3b8'], [0.55, '#f8fafc'], [1, '#0f172a']
      ], hl ? '#38bdf8' : '#cbd5e1', 0.99);
      // White safety spiral stripe on spinner
      const sp1 = project(-158 + ox, Math.sin(state.n1Angle) * 7, Math.cos(state.n1Angle) * 7);
      const sp2 = project(-132 + ox, Math.sin(state.n1Angle + 1.4) * 18, Math.cos(state.n1Angle + 1.4) * 18);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, 2.6 * sp2.s);
      ctx.beginPath();
      ctx.moveTo(sp1.x, sp1.y);
      ctx.lineTo(sp2.x, sp2.y);
      ctx.stroke();

      // Giant Titanium Wide-Chord Fan Blades (18 blades)
      drawRotorStage(-122 + ox, 23, 82, 18, state.n1Angle, hl ? '#bae6fd' : '#cbd5e1', hl ? '#38bdf8' : '#475569', hl, 5.4);
    }

    else if (id === 'lpc') {
      const ox = off.lpc;
      // 3-Stage LP Booster Drum + progressively stepping blades
      const stages = [
        { x: -96, rHub: 22, rTip: 55 },
        { x: -84, rHub: 24, rTip: 50 },
        { x: -72, rHub: 26, rTip: 46 }
      ];
      drawFrustumX(-102 + ox, 22, -66 + ox, 27, [
        [0, '#1e3a8a'], [0.4, '#60a5fa'], [0.6, '#dbeafe'], [1, '#1e293b']
      ], hl ? '#60a5fa' : '#64748b', 0.96);

      stages.forEach((st, idx) => {
        drawRotorStage(st.x + ox, st.rHub, st.rTip, 18, state.n1Angle + idx * 0.35, hl ? '#93c5fd' : '#94a3b8', hl ? '#60a5fa' : '#334155', hl, 3.2);
      });
    }

    else if (id === 'hpc') {
      const ox = off.hpc;
      // Converging 9-stage High-Pressure Axial Compressor (blades step down in height like 1000081227.jpg!)
      drawFrustumX(-56 + ox, 27, 20 + ox, 34, [
        [0, '#312e81'], [0.35, '#818cf8'], [0.55, '#e0e7ff'], [0.85, '#4f46e5'], [1, '#1e1b4b']
      ], hl ? '#a5b4fc' : '#64748b', 0.95);

      const nStages = 9;
      for (let i = 0; i < nStages; i++) {
        const f = i / (nStages - 1);
        const sx = -52 + f * 68 + ox;
        const rHub = 27 + f * 7;
        const rTip = 46 - f * 5.5; // Annulus narrows cleanly as density increases!
        drawRotorStage(
          sx, rHub, rTip, 20,
          state.n2Angle + i * 0.42,
          hl ? '#c7d2fe' : (i % 2 === 0 ? '#cbd5e1' : '#94a3b8'),
          hl ? '#818cf8' : '#334155',
          hl,
          2.2
        );
      }

      // Machined Compressor Stator Casing Ribbed Section (lower half in cutaway, full in exterior)
      drawFrustumX(-58 + ox, 48, 22 + ox, 43, [
        [0, '#334155'], [0.3, '#94a3b8'], [0.55, '#cbd5e1'], [1, '#1e293b']
      ], hl ? '#818cf8' : '#64748b', cut ? 0.62 : 0.97, cut);
      drawBoltedFlange(-58 + ox, 46, 54, 14, hl, cut);
      drawBoltedFlange(22 + ox, 41, 49, 14, hl, cut);
    }

    else if (id === 'combustor') {
      const ox = off.combustor;
      // Glowing internal combustion flame core (scales dynamically with throttle!)
      const glow = 0.45 + state.throttle * 0.55;
      const pFlameTop = project(42 + ox, -34, 0);
      const pFlameBot = project(42 + ox, 34, 0);
      [pFlameTop, pFlameBot].forEach((pf) => {
        const rad = Math.max(10, (16 + state.throttle * 12) * pf.s);
        const fg = ctx.createRadialGradient(pf.x, pf.y, 1, pf.x, pf.y, rad);
        fg.addColorStop(0, `rgba(255, 251, 235, ${(0.95 * glow).toFixed(2)})`);
        fg.addColorStop(0.35, `rgba(251, 146, 60, ${(0.88 * glow).toFixed(2)})`);
        fg.addColorStop(0.75, `rgba(239, 68, 68, ${(0.45 * glow).toFixed(2)})`);
        fg.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(pf.x, pf.y, rad, 0, Math.PI * 2);
        ctx.fill();
      });

      // Iconic Tilted Brass/Gold Combustion Chambers (directly inspired by 1000081227.jpg & 1000081228.jpg!)
      const canAngles = cut
        ? [-Math.PI * 0.5, -Math.PI * 0.18, Math.PI * 0.18, Math.PI * 0.5, Math.PI * 0.82, -Math.PI * 0.82]
        : Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2);

      const cans = canAngles.map((a) => {
        const cy = Math.sin(a);
        const cz = Math.cos(a);
        const pHead = project(28 + ox, cy * 46, cz * 46);
        const pTail = project(58 + ox, cy * 36, cz * 36);
        return { pHead, pTail, z: (pHead.z + pTail.z) * 0.5 };
      });
      cans.sort((a, b) => b.z - a.z);

      for (const c of cans) {
        const sc = (c.pHead.s + c.pTail.s) * 0.5;
        const canW = Math.max(5, 13.5 * sc);
        // Outer brass can body
        ctx.strokeStyle = hl ? '#fde047' : '#92400e';
        ctx.lineWidth = canW + 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(c.pHead.x, c.pHead.y);
        ctx.lineTo(c.pTail.x, c.pTail.y);
        ctx.stroke();

        ctx.strokeStyle = hl ? '#fef08a' : '#d97706';
        ctx.lineWidth = canW;
        ctx.beginPath();
        ctx.moveTo(c.pHead.x, c.pHead.y);
        ctx.lineTo(c.pTail.x, c.pTail.y);
        ctx.stroke();

        // Bright metallic brass specular highlight stripe
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = Math.max(1.2, canW * 0.28);
        ctx.beginPath();
        ctx.moveTo(c.pHead.x, c.pHead.y - canW * 0.18);
        ctx.lineTo(c.pTail.x, c.pTail.y - canW * 0.18);
        ctx.stroke();

        // Fuel nozzle cap on forward end
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(c.pHead.x, c.pHead.y, Math.max(2.5, 4.4 * sc), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    else if (id === 'manifolds') {
      const ox = off.combustor * 0.5 + off.hpc * 0.5;
      // Directly inspired by 1000081228.jpg: Color-Coded External Fuel / Bleed / VSV / Oil Manifolds!
      const pipes = [
        { xPos: -28, col: '#f97316', label: 'Fuel', r: 53 },    // Orange: Fuel supply manifold
        { xPos: -14, col: '#38bdf8', label: 'Bleed', r: 55 },   // Blue: Pneumatic Bleed Air
        { xPos: 0,   col: '#22c55e', label: 'VSV', r: 54 },     // Green: VSV Servo Fuel / Hyd
        { xPos: 14,  col: '#a855f7', label: 'Oil', r: 52 }      // Purple: Bearing Lube Oil
      ];

      pipes.forEach((pipe) => {
        const segs = 14;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= segs; i++) {
          // Wrap around lower/front flank in cutaway, full 360 in exterior mode
          const aStart = cut ? -0.15 : 0;
          const aEnd = cut ? Math.PI + 0.15 : Math.PI * 2;
          const a = aStart + (i / segs) * (aEnd - aStart);
          const pt = project(pipe.xPos + ox, Math.sin(a) * pipe.r, Math.cos(a) * pipe.r);
          if (!started) { ctx.moveTo(pt.x, pt.y); started = true; }
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = hl ? '#ffffff' : '#0f172a';
        ctx.lineWidth = Math.max(3.6, 5.2 * project(pipe.xPos + ox, pipe.r, 0).s);
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.strokeStyle = pipe.col;
        ctx.lineWidth = Math.max(2.2, 3.4 * project(pipe.xPos + ox, pipe.r, 0).s);
        ctx.stroke();

        // Axial feeder branches running aft into the brass combustion cans!
        [0.45, 1.05, 1.75, 2.35].forEach((a) => {
          const pFrom = project(pipe.xPos + ox, Math.sin(a) * pipe.r, Math.cos(a) * pipe.r);
          const pTo = project(28 + off.combustor, Math.sin(a) * 47, Math.cos(a) * 47);
          ctx.strokeStyle = pipe.col;
          ctx.lineWidth = Math.max(1.3, 1.9 * pFrom.s);
          ctx.beginPath();
          ctx.moveTo(pFrom.x, pFrom.y);
          ctx.lineTo(pTo.x, pTo.y);
          ctx.stroke();
        });
      });
    }

    else if (id === 'turbine') {
      const ox = off.turbine;
      // Expanding Multi-Stage Axial Turbine (1 glowing HPT + 4 expanding LPT stages like 1000081227.jpg!)
      const hptHeat = state.throttle > 0.65 ? '#fb923c' : '#f59e0b';

      // HPT Stage (Driven by hot combustor gas -> spins outer N2 shaft)
      drawFrustumX(64 + ox, 22, 78 + ox, 24, [
        [0, '#7c2d12'], [0.45, '#fb923c'], [0.6, '#fed7aa'], [1, '#431407']
      ], hl ? '#f97316' : '#ea580c', 0.98);
      drawRotorStage(71 + ox, 22, 46, 22, state.n2Angle * 1.15, hptHeat, hl ? '#fef08a' : '#ef4444', hl, 2.8);

      // 4-Stage Expanding LPT (Blades grow progressively taller -> spins inner N1 shaft)
      const lptStages = [
        { x: 86,  rHub: 21, rTip: 50, col: '#f87171' },
        { x: 98,  rHub: 20, rTip: 55, col: '#fca5a5' },
        { x: 110, rHub: 19, rTip: 60, col: '#cbd5e1' },
        { x: 122, rHub: 18, rTip: 65, col: '#e2e8f0' }
      ];
      drawFrustumX(80 + ox, 21, 128 + ox, 18, [
        [0, '#475569'], [0.45, '#cbd5e1'], [0.6, '#f8fafc'], [1, '#1e293b']
      ], hl ? '#f87171' : '#94a3b8', 0.96);

      lptStages.forEach((st, idx) => {
        drawRotorStage(st.x + ox, st.rHub, st.rTip, 22, -state.n1Angle + idx * 0.3, hl ? '#fecaca' : st.col, hl ? '#ef4444' : '#475569', hl, 2.6);
      });

      // Heavy Bolted Turbine Casing & Borescope Inspection Ports (like 1000081228.jpg)
      drawFrustumX(62 + ox, 52, 130 + ox, 70, [
        [0, '#334155'], [0.32, '#94a3b8'], [0.52, '#cbd5e1'], [1, '#1e293b']
      ], hl ? '#ef4444' : '#64748b', cut ? 0.56 : 0.97, cut);
      drawBoltedFlange(62 + ox, 50, 58, 16, hl, cut);
      drawBoltedFlange(130 + ox, 67, 74, 18, hl, cut);
    }

    else if (id === 'exhaust') {
      const ox = off.exhaust;
      // Convergent Exhaust Tailcone / Plug
      drawFrustumX(132 + ox, 26, 204 + ox, 5, [
        [0, '#1e293b'], [0.35, '#94a3b8'], [0.55, '#e2e8f0'], [1, '#0f172a']
      ], hl ? '#22c55e' : '#94a3b8', 0.98);

      // Radial Straightener Support Struts
      [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach((a) => {
        const pIn = project(148 + ox, Math.sin(a) * 20, Math.cos(a) * 20);
        const pOut = project(148 + ox, Math.sin(a) * 58, Math.cos(a) * 58);
        ctx.strokeStyle = hl ? '#4ade80' : '#94a3b8';
        ctx.lineWidth = Math.max(2, 3.8 * pIn.s);
        ctx.beginPath();
        ctx.moveTo(pIn.x, pIn.y);
        ctx.lineTo(pOut.x, pOut.y);
        ctx.stroke();
      });

      // Outer Convergent Propelling Nozzle Casing
      drawFrustumX(134 + ox, 70, 186 + ox, 52, [
        [0, '#1e293b'], [0.3, '#64748b'], [0.52, '#cbd5e1'], [0.82, '#475569'], [1, '#0f172a']
      ], hl ? '#22c55e' : '#94a3b8', cut ? 0.72 : 0.98, cut);
      drawBoltedFlange(134 + ox, 67, 74, 18, hl, cut);

      // Luminous Hot Core Exhaust Plume (scales with Throttle!)
      const pNoz = project(188 + ox, 0, 0);
      const pJetEnd = project(236 + ox + state.throttle * 48, 0, 0);
      const jGrad = ctx.createLinearGradient(pNoz.x, pNoz.y, pJetEnd.x, pJetEnd.y);
      jGrad.addColorStop(0, `rgba(251, 146, 60, ${(0.35 + state.throttle * 0.45).toFixed(2)})`);
      jGrad.addColorStop(0.45, `rgba(56, 189, 248, ${(0.22 + state.throttle * 0.25).toFixed(2)})`);
      jGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = jGrad;
      ctx.beginPath();
      ctx.moveTo(pNoz.x, pNoz.y - 36 * pNoz.s);
      ctx.lineTo(pJetEnd.x, pJetEnd.y - 12 * pJetEnd.s);
      ctx.lineTo(pJetEnd.x, pJetEnd.y + 12 * pJetEnd.s);
      ctx.lineTo(pNoz.x, pNoz.y + 36 * pNoz.s);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  // Outer Bypass Nacelle Shell & Test Cradle (background frame)
  function drawOuterNacelleShell(off) {
    const cut = state.cutaway;
    // Lower/Rear bypass duct wall connecting intake to mid-case
    drawFrustumX(-108 + off.intake * 0.5, 92, 40 + off.combustor * 0.2, 82, [
      [0, '#1e293b'], [0.25, '#475569'], [0.5, '#94a3b8'], [0.8, '#334155'], [1, '#0f172a']
    ], 'rgba(148,163,184,0.45)', cut ? 0.34 : 0.90, cut);

    // Subtle machined cutaway section rib edge along horizontal midline when Cutaway is ON
    if (cut) {
      const pL = project(-176 + off.intake * 0.8, 0, 78);
      const pR = project(182 + off.exhaust * 0.8, 0, 52);
      ctx.save();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.lineTo(pR.x, pR.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Industrial Blue-Steel Test Stand Cradle below the engine (inspired by 1000081228.jpg!)
    const standY = 104;
    const pFL = project(-125, standY, 0);
    const pFR = project(125, standY, 0);
    const pMountL = project(-105, 86, 0);
    const pMountR = project(105, 74, 0);
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 114, 152, 0.65)';
    ctx.lineWidth = Math.max(3, 6.5 * pFL.s);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pFL.x, pFL.y);
    ctx.lineTo(pFR.x, pFR.y);
    ctx.moveTo(pFL.x + 20 * pFL.s, pFL.y);
    ctx.lineTo(pMountL.x, pMountL.y);
    ctx.moveTo(pFR.x - 20 * pFR.s, pFR.y);
    ctx.lineTo(pMountR.x, pMountR.y);
    ctx.stroke();
    ctx.restore();
  }

  // Animated Bypass (cool blue) & Core (compress -> flame -> exhaust) Airflow Streamlines
  function drawAirflowParticles(dt, off) {
    const spd = 0.25 + state.throttle * 0.85;
    ctx.save();
    for (const pt of state.flowParticles) {
      pt.t += dt * spd * pt.speed * 0.55;
      if (pt.t > 1) pt.t -= 1;

      const xBase = -188 + pt.t * 410;
      let y = 0;
      let col = '#38bdf8';

      if (pt.lane === 0 || pt.lane === 2) {
        // Cool bypass air (upper / lower duct)
        const dir = pt.lane === 0 ? -1 : 1;
        y = dir * (58 + pt.rFrac * 22);
        col = 'rgba(125, 211, 252, 0.72)';
      } else {
        // Core Brayton cycle airflow: Blue (Intake/LPC) -> Indigo (HPC) -> Orange/Red (Combustor/Turbine)
        y = (pt.rFrac - 0.5) * 56;
        if (xBase < -50) col = 'rgba(56, 189, 248, 0.78)';
        else if (xBase < 25) col = 'rgba(129, 140, 248, 0.82)';
        else if (xBase < 120) col = 'rgba(251, 146, 60, 0.90)';
        else col = 'rgba(248, 113, 113, 0.78)';
      }

      const pHead = project(xBase, y, 0);
      const pTail = project(xBase - 14, y, 0);
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1.2, 2.0 * pHead.s);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pTail.x, pTail.y);
      ctx.lineTo(pHead.x, pHead.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crisp non-overlapping callout tags (auto-hidden when Popup is open to keep view super clean!)
  function drawEngineCallouts(off) {
    if (!state.showLabels || state.focusId) return;
    const compact = W < 500;
    const items = [
      { id: 'intake',    pos: [-140 + off.intake, -82, 0],    lbl: '1. FAN (N1)',       color: '#38bdf8', dy: -24 },
      { id: 'hpc',       pos: [-18 + off.hpc, -52, 0],        lbl: '3. HP COMPRESSOR',  color: '#818cf8', dy: -36 },
      { id: 'combustor', pos: [42 + off.combustor, -52, 0],   lbl: '5. COMBUSTOR',      color: '#f59e0b', dy: -20 },
      { id: 'turbine',   pos: [102 + off.turbine, -66, 0],    lbl: '7. HP/LP TURBINE',  color: '#ef4444', dy: -26 },
      { id: 'manifolds', pos: [-6 + off.hpc * 0.5, 62, 0],    lbl: '4. MANIFOLDS',      color: '#a855f7', dy: 24 },
      { id: 'exhaust',   pos: [168 + off.exhaust, 58, 0],     lbl: '8. EXHAUST NOZZLE', color: '#22c55e', dy: 24 }
    ];

    ctx.save();
    items.forEach((it) => {
      const p = project(it.pos[0], it.pos[1], it.pos[2]);
      if (p.x < 10 || p.x > W - 10 || p.y < 36 || p.y > H - 46) return;
      const boxW = compact ? 92 : 118;
      const boxH = 20;
      const tx = Math.max(8, Math.min(W - boxW - 8, p.x - boxW / 2));
      const ty = Math.max(44, Math.min(H - 64, p.y + it.dy));

      ctx.strokeStyle = it.color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(tx + boxW / 2, ty + (it.dy < 0 ? boxH : 0));
      ctx.stroke();

      ctx.fillStyle = it.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(8, 15, 29, 0.88)';
      ctx.strokeStyle = it.color;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(tx, ty, boxW, boxH, 6);
      else ctx.rect(tx, ty, boxW, boxH);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = compact ? '800 8px system-ui, sans-serif' : '800 9.5px system-ui, sans-serif';
      ctx.fillText(it.lbl, tx + 6, ty + 13);
    });
    ctx.restore();
  }

  let lastTs = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    state.time += dt;

    // Smooth camera focus animation
    if (state.camAnim) {
      const k = Math.min(1, dt * 8.5);
      state.yaw += (state.camAnim.yaw - state.yaw) * k;
      state.pitch += (state.camAnim.pitch - state.pitch) * k;
      state.zoom += (state.camAnim.zoom - state.zoom) * k;
      state.panX += (state.camAnim.panX - state.panX) * k;
      state.panY += (state.camAnim.panY - state.panY) * k;
      if (
        Math.abs(state.camAnim.zoom - state.zoom) < 0.005 &&
        Math.abs(state.camAnim.panX - state.panX) < 0.8 &&
        Math.abs(state.camAnim.panY - state.panY) < 0.8
      ) {
        Object.assign(state, state.camAnim);
        state.camAnim = null;
      }
    }

    // Spin N1 (LP Fan/Booster/LPT) and N2 (HP Core faster!)
    state.n1Angle += dt * (1.8 + state.throttle * 7.8);
    state.n2Angle += dt * (3.2 + state.throttle * 13.5);

    // Live Telemetry Calculations
    const n1Pct = (21 + state.throttle * 79).toFixed(1);
    const n2Pct = (58 + state.throttle * 42).toFixed(1);
    const egtC = Math.round(415 + state.throttle * 485);
    const thrustKn = Math.round(6 + Math.pow(state.throttle, 1.8) * 118);

    tgN1.textContent = `${n1Pct}%`;
    tgN2.textContent = `${n2Pct}%`;
    tgEgt.textContent = `${egtC} °C`;
    tgThr.textContent = `${thrustKn} kN`;

    const focusedPart = state.focusId ? ENGINE_PARTS.find((p) => p.id === state.focusId) : null;
    hudMode.textContent = focusedPart
      ? `🔦 Spotlight: #${focusedPart.num} ${focusedPart.name}`
      : `${state.cutaway ? '🔍 CAD Cutaway' : '🛡️ Exterior Casing'} · ${state.zoom.toFixed(1)}x · Click Any Part`;
    hudRpm.textContent = `⚡ N1 ${n1Pct}% · N2 ${n2Pct}% · EGT ${egtC}°C`;

    // Axial Explode Offsets
    const e = state.explode;
    const off = {
      intake: -e * 78,
      lpc: -e * 42,
      hpc: -e * 10,
      combustor: e * 24,
      turbine: e * 58,
      exhaust: e * 96
    };

    // Build Surgical Hit Regions for Click/Hover Picking (non-overlapping zones)
    state.hitRegions = [];
    registerHitBox('intake', -182 + off.intake, -108 + off.intake, -86, 86, 55, 0);
    registerHitBox('lpc', -102 + off.lpc, -66 + off.lpc, -55, 55, 42, -4);
    registerHitBox('hpc', -58 + off.hpc, 22 + off.hpc, -50, state.cutaway ? 32 : 48, 42, -6);
    if (state.cutaway) {
      // Lower exterior pipe bundle in cutaway mode so HPC blades above remain directly clickable
      registerHitBox('manifolds', -34 + off.hpc * 0.5, 26 + off.combustor * 0.5, 34, 64, 48, -22);
    } else {
      registerHitBox('manifolds', -34 + off.hpc * 0.5, 26 + off.combustor * 0.5, -58, 58, 56, -18);
    }
    registerHitBox('combustor', 22 + off.combustor, 62 + off.combustor, -56, 56, 46, -8);
    registerHitBox('turbine', 62 + off.turbine, 130 + off.turbine, -68, 68, 52, -4);
    registerHitBox('exhaust', 132 + off.exhaust, 206 + off.exhaust, -66, 66, 50, 0);
    // Coaxial central drive shaft & exposed mid/front/rear bearing sumps
    registerHitBox('shafts', 16 + off.hpc * 0.4, 68 + off.turbine * 0.4, -15, 15, 16, -24);
    registerHitBox('shafts', -116 + off.intake * 0.35, -88 + off.intake * 0.35, -16, 16, 16, -20);

    ctx.clearRect(0, 0, W, H);

    // Subtle CAD blueprint grid floor
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.lineWidth = 1;
    for (let gx = -240; gx <= 240; gx += 48) {
      const p1 = project(gx, 108, -110);
      const p2 = project(gx, 108, 110);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }
    for (let gz = -96; gz <= 96; gz += 48) {
      const p1 = project(-240, 108, gz);
      const p2 = project(240, 108, gz);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }
    ctx.restore();

    // Order assemblies back-to-front depending on yaw viewing direction
    const drawOrder = state.yaw >= 0
      ? ['shafts', 'exhaust', 'turbine', 'combustor', 'hpc', 'lpc', 'intake', 'manifolds']
      : ['shafts', 'intake', 'lpc', 'hpc', 'combustor', 'turbine', 'exhaust', 'manifolds'];

    // PASS 1: Render full engine assembly + airflow
    drawOuterNacelleShell(off);
    if (!state.focusId) {
      drawAirflowParticles(dt, off);
    }
    drawOrder.forEach((id) => {
      if (id !== state.focusId) drawAssembly(id, off, false);
    });

    // PASS 2: SPOTLIGHT ISOLATION! Darken all non-focused parts behind a sleek dark veil, then render the clicked part vividly on top!
    if (state.focusId) {
      ctx.save();
      ctx.fillStyle = 'rgba(5, 10, 20, 0.74)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();

      drawAssembly(state.focusId, off, true);
    }

    drawEngineCallouts(off);

    rafId = requestAnimationFrame(tick);
  }

  updateControlLabels();
  rafId = requestAnimationFrame(tick);
}
