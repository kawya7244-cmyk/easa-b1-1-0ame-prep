// Phase 2C-2 (v1.3.4): Realistic 3D M15 High-Bypass Turbofan Engine (ATA 72 / EASA M15)
// Depth-sorted 3D CAD cutaway renderer with solid hub/casing occlusion (fixes steep-angle overlap),
// converging multi-stage axial compressor, color-coded external fuel/oil/bleed manifolds,
// brass combustion cans, coaxial N1/N2 shafts, expanding HP/LP turbines, cursor/pinch-tracked
// zoom + pan, and click-to-inspect spotlight.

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
    flowParticles: Array.from({ length: 40 }, (_, i) => ({
      t: Math.random(),
      lane: i % 3,
      rFrac: 0.28 + Math.random() * 0.62,
      speed: 0.75 + Math.random() * 0.55
    })),
    hitRegions: []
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

  function setFocusPart(id) {
    state.focusId = id;
    state.popupMinimized = false;
    renderPopup();
    updateHud();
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
          panY: fc.panY * scaleW
        };
      });
      popupEl.querySelector('#pp-all').addEventListener('click', () => resetCamera(true));
    }
  }

  function updateHud() {
    const modeStr = state.cutaway ? '🔍 CAD Cutaway' : '🛡️ Bolted Exterior';
    const expStr = state.explode > 0.05 ? ` · Explode ${Math.round(state.explode * 100)}%` : '';
    const partObj = ENGINE_PARTS.find((p) => p.id === state.focusId);
    hudMode.textContent = partObj
      ? `${modeStr} · #${partObj.num} ${partObj.name}`
      : `${modeStr}${expStr} · ${state.zoom.toFixed(1)}x · Click Any Part`;

    const t = state.throttle;
    const n1 = 24 + t * 76;
    const n2 = 58 + t * 42;
    const egt = 390 + t * 520;
    const thrust = 8 + Math.pow(t, 1.45) * 116;

    hudRpm.textContent = `⚡ N1 ${n1.toFixed(1)}% · N2 ${n2.toFixed(1)}% · EGT ${Math.round(egt)}°C`;
    tgN1.textContent = `${n1.toFixed(1)}%`;
    tgN2.textContent = `${n2.toFixed(1)}%`;
    tgEgt.textContent = `${Math.round(egt)} °C`;
    tgThr.textContent = `${Math.round(thrust)} kN`;

    let reg = 'Cruise';
    if (t >= 0.96) reg = 'TOGA Max';
    else if (t >= 0.82) reg = 'MCT / Climb';
    else if (t >= 0.55) reg = 'Cruise Climb';
    else if (t >= 0.35) reg = 'Approach';
    else reg = 'Flight Idle';
    thrLbl.textContent = `${Math.round(t * 100)}% · ${reg}`;

    expLbl.textContent = state.explode < 0.02
      ? '0% · Assembled'
      : `${Math.round(state.explode * 100)}% · Axial Exploded`;

    cutBtn.textContent = state.cutaway ? '🔍 Cutaway: ON' : '🛡️ Cutaway: OFF';
    cutBtn.classList.toggle('btn-warn', state.cutaway);
    expBtn.textContent = state.explode > 0.05 ? '💥 Explode: ON' : '💥 Explode: OFF';
    expBtn.classList.toggle('btn-warn', state.explode > 0.05);
    labelsBtn.textContent = state.showLabels ? '🏷️ Callouts: ON' : '🏷️ Callouts: OFF';
  }

  // Controls binding
  cutBtn.addEventListener('click', () => { state.cutaway = !state.cutaway; updateHud(); });
  container.querySelector('#turbo-quick-cut').addEventListener('click', () => { state.cutaway = !state.cutaway; updateHud(); });

  function toggleExplode() {
    state.explode = state.explode > 0.1 ? 0 : 0.72;
    expSlider.value = Math.round(state.explode * 100);
    updateHud();
  }
  expBtn.addEventListener('click', toggleExplode);
  container.querySelector('#turbo-quick-exp').addEventListener('click', toggleExplode);

  labelsBtn.addEventListener('click', () => { state.showLabels = !state.showLabels; updateHud(); });

  container.querySelector('#turbo-toga-btn').addEventListener('click', () => {
    state.throttle = 1.0;
    thrSlider.value = 100;
    updateHud();
  });
  container.querySelector('#turbo-idle-btn').addEventListener('click', () => {
    state.throttle = 0.25;
    thrSlider.value = 25;
    updateHud();
  });

  thrSlider.addEventListener('input', () => {
    state.throttle = Number(thrSlider.value) / 100;
    updateHud();
  });
  expSlider.addEventListener('input', () => {
    state.explode = Number(expSlider.value) / 100;
    updateHud();
  });

  container.querySelector('#turbo-reset-btn').addEventListener('click', () => resetCamera(true));
  container.querySelector('#turbo-quick-reset').addEventListener('click', () => resetCamera(true));
  container.querySelector('#turbo-zoom-in').addEventListener('click', () => zoomAtPoint(state.zoom * 1.24, W * 0.5, H * 0.52));
  container.querySelector('#turbo-zoom-out').addEventListener('click', () => zoomAtPoint(state.zoom / 1.24, W * 0.5, H * 0.52));

  container.querySelectorAll('[data-epart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.epart;
      setFocusPart(state.focusId === id ? null : id);
    });
  });

  // Resize handling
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

  // Pointer orbit, pan, pinch zoom, hover & click picking
  const pointers = new Map();
  let dragStart = null;
  let movedDist = 0;
  let lastPinchDist = null;

  function hitTest(mx, my) {
    // Check front-most hit regions first
    let best = null;
    let bestZ = -Infinity;
    for (let i = 0; i < state.hitRegions.length; i++) {
      const r = state.hitRegions[i];
      if (mx >= r.x1 && mx <= r.x2 && my >= r.y1 && my <= r.y2) {
        if (r.z > bestZ) {
          bestZ = r.z;
          best = r.id;
        }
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
          const midX = (pts[0].x + pts[1].x) * 0.5 - rect.left;
          const midY = (pts[0].y + pts[1].y) * 0.5 - rect.top;
          zoomAtPoint(state.zoom * (dist / lastPinchDist), midX, midY);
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
          state.pitch = Math.max(-1.05, Math.min(1.05, dragStart.pitch + dy * 0.0075));
        }
      }
      return;
    }

    const hit = hitTest(mx, my);
    state.hoverId = hit;
    canvas.style.cursor = hit ? 'pointer' : 'grab';
    if (hit) {
      const p = ENGINE_PARTS.find((x) => x.id === hit);
      if (p) {
        hoverPill.textContent = `🔎 Click to Inspect #${p.num}: ${p.name}`;
        hoverPill.classList.remove('hidden');
      }
    } else {
      hoverPill.classList.add('hidden');
    }
  });

  function endPointer(e) {
    if (pointers.has(e.pointerId)) {
      pointers.delete(e.pointerId);
    }
    if (pointers.size < 2) lastPinchDist = null;
    if (pointers.size === 0 && dragStart) {
      if (movedDist < 7) {
        const rect = canvas.getBoundingClientRect();
        const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top);
        if (hit) {
          setFocusPart(state.focusId === hit ? null : hit);
        } else if (state.focusId) {
          setFocusPart(null);
        }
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
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    zoomAtPoint(state.zoom * factor, e.clientX - rect.left, e.clientY - rect.top);
    updateHud();
  }, { passive: false });

  // =========================================================================
  // 3D DEPTH-SORTED CAD RENDERER (Eliminates steep-angle "scrambled" overlap)
  // =========================================================================
  function project(x, y, z) {
    const cy = Math.cos(state.yaw);
    const sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch);
    const sp = Math.sin(state.pitch);

    // Rotate around Y (yaw)
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    // Rotate around X (pitch)
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;

    const fov = 760;
    const camZ = 620;
    const scale = (fov / (camZ - z2)) * state.zoom * Math.min(1.18, W / 640);
    return {
      x: W * 0.50 + state.panX + x1 * scale,
      y: H * 0.52 + state.panY + y2 * scale,
      z: z2,
      s: scale
    };
  }

  function partAlpha(partId) {
    if (!state.focusId) return 1.0;
    return state.focusId === partId ? 1.0 : 0.14;
  }

  function isHighlighted(partId) {
    return state.focusId === partId || state.hoverId === partId;
  }

  function shadeHex(hex, factor) {
    const c = hex.replace('#', '');
    const r = Math.min(255, Math.max(0, Math.round(parseInt(c.slice(0, 2), 16) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(parseInt(c.slice(2, 4), 16) * factor)));
    const b = Math.min(255, Math.max(0, Math.round(parseInt(c.slice(4, 6), 16) * factor)));
    return `rgb(${r},${g},${b})`;
  }

  function drawScene(dt) {
    // Smooth camera animation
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
      ) {
        state.camAnim = null;
      }
    }

    // Background blueprint gradient
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.48, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    bg.addColorStop(0, '#0f213b');
    bg.addColorStop(0.65, '#081326');
    bg.addColorStop(1, '#040a16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle CAD grid
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
    ctx.lineWidth = 1;
    const step = 36;
    for (let gx = (W * 0.5 + state.panX) % step; gx < W; gx += step) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (let gy = (H * 0.5 + state.panY) % step; gy < H; gy += step) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }
    ctx.restore();

    const drawQueue = [];
    state.hitRegions = [];
    const exp = state.explode;

    // Axial offsets per stage when exploded
    const xIntake    = -195 - exp * 68;
    const xLpc       = -118 - exp * 34;
    const xHpc       = -42  - exp * 8;
    const xCombustor =  46  + exp * 18;
    const xTurbine   =  120 + exp * 46;
    const xExhaust   =  196 + exp * 78;

    function pushQuad(p1, p2, p3, p4, fill, stroke, alpha, partId, lineWidth = 1) {
      const zAvg = (p1.z + p2.z + p3.z + p4.z) * 0.25;
      drawQueue.push({
        z: zAvg,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.lineTo(p4.x, p4.y);
          ctx.closePath();
          if (fill) { ctx.fillStyle = fill; ctx.fill(); }
          if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
          ctx.restore();
        }
      });
    }

    // Helper: Solid frustum/cylinder with cutaway support (each strip is depth-sorted!)
    function addShell(x0, x1, r0, r1, baseHex, partId, segs = 24, cutOpen = false, opacity = 0.92) {
      const alpha = partAlpha(partId) * opacity;
      const hi = isHighlighted(partId);
      const startAngle = cutOpen ? Math.PI * 0.12 : 0;
      const endAngle = cutOpen ? Math.PI * 1.48 : Math.PI * 2;
      const span = endAngle - startAngle;

      for (let i = 0; i < segs; i++) {
        const a0 = startAngle + (i / segs) * span;
        const a1 = startAngle + ((i + 1) / segs) * span;
        const am = (a0 + a1) * 0.5;

        const p00 = project(x0, Math.sin(a0) * r0, Math.cos(a0) * r0);
        const p10 = project(x1, Math.sin(a0) * r1, Math.cos(a0) * r1);
        const p11 = project(x1, Math.sin(a1) * r1, Math.cos(a1) * r1);
        const p01 = project(x0, Math.sin(a1) * r0, Math.cos(a1) * r0);

        // Directional metallic shading
        const light = 0.52 + 0.48 * Math.max(-0.4, -Math.sin(am) * 0.75 + Math.cos(am) * 0.35);
        const fill = shadeHex(baseHex, hi ? Math.min(1.35, light * 1.2) : light);
        const stroke = hi ? '#ffffff' : 'rgba(15, 23, 42, 0.55)';
        pushQuad(p00, p10, p11, p01, fill, stroke, alpha, partId, hi ? 1.1 : 0.7);
      }
    }

    // Helper: Solid rotor stage (hub drum + properly depth-sorted 3D blades)
    function addRotorStage(xPos, rHub, rTip, bladeCount, spinAngle, bladeHex, hubHex, partId, chord = 8) {
      const alpha = partAlpha(partId);
      const hi = isHighlighted(partId);

      // Solid opaque hub drum so back-side blades are occluded cleanly
      addShell(xPos - chord * 0.6, xPos + chord * 0.6, rHub, rHub, hubHex, partId, 16, false, 0.98);

      for (let i = 0; i < bladeCount; i++) {
        const ang = spinAngle + (i / bladeCount) * Math.PI * 2;
        const sinA = Math.sin(ang);
        const cosA = Math.cos(ang);
        const perpY = cosA * 0.25;
        const perpZ = -sinA * 0.25;

        const pRootL = project(xPos - chord * 0.45, sinA * rHub - perpY * chord, cosA * rHub - perpZ * chord);
        const pRootR = project(xPos + chord * 0.45, sinA * rHub + perpY * chord, cosA * rHub + perpZ * chord);
        const pTipR  = project(xPos + chord * 0.32, sinA * rTip + perpY * chord * 1.4, cosA * rTip + perpZ * chord * 1.4);
        const pTipL  = project(xPos - chord * 0.32, sinA * rTip - perpY * chord * 1.4, cosA * rTip - perpZ * chord * 1.4);

        const zAvg = (pRootL.z + pTipR.z) * 0.5;
        // Dim blades on the far side (z < 0) so front blades pop cleanly
        const depthShade = zAvg < 0 ? 0.55 : 1.0;
        const light = (0.65 + 0.35 * Math.abs(cosA)) * depthShade;
        const fill = shadeHex(bladeHex, hi ? light * 1.25 : light);
        const stroke = hi ? '#ffffff' : 'rgba(15, 23, 42, 0.6)';
        pushQuad(pRootL, pRootR, pTipR, pTipL, fill, stroke, alpha * (zAvg < 0 ? 0.78 : 0.98), partId, 0.85);
      }
    }

    // 1. COAXIAL SHAFTS (N1 Inner + N2 Outer)
    addShell(xIntake + 8, xTurbine + 44, 9, 9, '#22d3ee', 'shafts', 14, false, 0.98);
    addShell(xHpc - 18, xTurbine - 8, 15, 15, '#0ea5e9', 'shafts', 14, false, 0.96);

    // 2. INTAKE & WIDE-CHORD FAN (N1)
    // Spinner nose cone
    addShell(xIntake - 36, xIntake - 4, 2, 24, '#cbd5e1', 'intake', 16, false, 0.98);
    // Wide-chord titanium fan blades
    addRotorStage(xIntake + 8, 22, 84, 18, state.n1Angle, '#7dd3fc', '#475569', 'intake', 13);
    // Outer intake nacelle (cutaway or closed)
    addShell(xIntake - 32, xIntake + 38, 86, 92, '#334155', 'intake', 24, state.cutaway, state.cutaway ? 0.86 : 0.96);

    // 3. LP BOOSTER COMPRESSOR (N1 - 3 stages)
    for (let s = 0; s < 3; s++) {
      const sx = xLpc - 14 + s * 15;
      const rTip = 54 - s * 3.5;
      addRotorStage(sx, 20, rTip, 16, state.n1Angle + s * 0.4, '#60a5fa', '#334155', 'lpc', 7);
    }

    // 4. HP AXIAL COMPRESSOR (N2 - 7 converging stages)
    for (let s = 0; s < 7; s++) {
      const sx = xHpc - 30 + s * 11;
      const rHub = 20 + s * 1.1;
      const rTip = 46 - s * 2.1;
      addRotorStage(sx, rHub, rTip, 18, state.n2Angle + s * 0.5, '#818cf8', '#312e81', 'hpc', 6);
    }
    // Core compressor casing
    addShell(xLpc - 22, xHpc + 42, 58, 36, '#475569', 'hpc', 20, state.cutaway, state.cutaway ? 0.72 : 0.94);

    // 5. EXTERNAL FUEL, OIL & BLEED MANIFOLDS (color-coded segmented 3D rings)
    const manifoldDefs = [
      { x: xHpc + 10, r: 47, col: '#38bdf8' }, // Pneumatic bleed (blue)
      { x: xHpc + 24, r: 44, col: '#a855f7' }, // Oil lube/scavenge (purple)
      { x: xCombustor - 18, r: 45, col: '#fb923c' } // Fuel manifold (orange)
    ];
    manifoldDefs.forEach((m) => {
      const alpha = partAlpha('manifolds');
      const hi = isHighlighted('manifolds');
      const segs = 22;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const p0 = project(m.x, Math.sin(a0) * m.r, Math.cos(a0) * m.r);
        const p1 = project(m.x, Math.sin(a1) * m.r, Math.cos(a1) * m.r);
        const zAvg = (p0.z + p1.z) * 0.5;
        drawQueue.push({
          z: zAvg,
          draw: () => {
            ctx.save();
            ctx.globalAlpha = alpha * (zAvg < 0 ? 0.5 : 0.95);
            ctx.strokeStyle = hi ? '#ffffff' : m.col;
            ctx.lineWidth = Math.max(2.2, 3.8 * p0.s);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
            ctx.restore();
          }
        });
      }
    });

    // 6. COMBUSTION CHAMBERS & FUEL NOZZLES (annular brass/glowing cans)
    const canCount = 8;
    const flamePulse = 0.78 + 0.22 * Math.sin(state.time * 12) * state.throttle;
    for (let i = 0; i < canCount; i++) {
      const ang = (i / canCount) * Math.PI * 2 + 0.2;
      // In cutaway mode, hide the front-most 2 cans slightly so the inner shaft stays clear
      if (state.cutaway && ang > Math.PI * 1.55 && ang < Math.PI * 1.95) continue;
      const cy = Math.sin(ang) * 30;
      const cz = Math.cos(ang) * 30;
      const pStart = project(xCombustor - 16, cy, cz);
      const pEnd   = project(xCombustor + 24, cy, cz);
      const zAvg = (pStart.z + pEnd.z) * 0.5;
      const alpha = partAlpha('combustor');
      const hi = isHighlighted('combustor');

      drawQueue.push({
        z: zAvg,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = alpha * (zAvg < 0 ? 0.62 : 0.98);
          ctx.lineCap = 'round';
          // Outer Inconel/brass liner
          ctx.strokeStyle = hi ? '#fef08a' : '#d97706';
          ctx.lineWidth = Math.max(6, 13 * pStart.s);
          ctx.beginPath(); ctx.moveTo(pStart.x, pStart.y); ctx.lineTo(pEnd.x, pEnd.y); ctx.stroke();
          // Inner glowing flame core
          ctx.strokeStyle = `rgba(255, ${Math.round(165 + 65 * flamePulse)}, 50, ${0.85 * flamePulse})`;
          ctx.lineWidth = Math.max(3, 6.5 * pStart.s);
          ctx.beginPath(); ctx.moveTo(pStart.x, pStart.y); ctx.lineTo(pEnd.x, pEnd.y); ctx.stroke();
          ctx.restore();
        }
      });
    }

    // 7. HP & LP AXIAL TURBINES (expanding stages)
    // HPT (1 high-energy stage on N2)
    addRotorStage(xTurbine - 18, 22, 42, 16, state.n2Angle, '#ef4444', '#7f1d1d', 'turbine', 7);
    // LPT (4 expanding stages on N1)
    for (let s = 0; s < 4; s++) {
      const sx = xTurbine + 2 + s * 14;
      const rTip = 46 + s * 5.5;
      addRotorStage(sx, 18, rTip, 18, state.n1Angle - s * 0.35, '#f87171', '#450a0a', 'turbine', 7);
    }
    addShell(xTurbine - 26, xTurbine + 52, 46, 68, '#475569', 'turbine', 20, state.cutaway, state.cutaway ? 0.72 : 0.94);

    // 8. EXHAUST CONE & CONVERGENT NOZZLE
    addShell(xExhaust - 16, xExhaust + 38, 66, 44, '#334155', 'exhaust', 22, state.cutaway, state.cutaway ? 0.85 : 0.96);
    // Central tailcone
    addShell(xExhaust - 14, xExhaust + 56, 20, 2, '#64748b', 'exhaust', 16, false, 0.98);

    // Exhaust jet plume (scales with throttle)
    const plumeLen = 35 + state.throttle * 65;
    const pJet0 = project(xExhaust + 36, 0, 0);
    const pJet1 = project(xExhaust + 36 + plumeLen, 0, 0);
    drawQueue.push({
      z: pJet0.z - 5,
      draw: () => {
        ctx.save();
        ctx.globalAlpha = partAlpha('exhaust') * (0.28 + state.throttle * 0.42);
        const grad = ctx.createLinearGradient(pJet0.x, pJet0.y, pJet1.x, pJet1.y);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
        grad.addColorStop(0.45, 'rgba(245, 158, 11, 0.55)');
        grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(pJet0.x, pJet0.y - 24 * pJet0.s);
        ctx.lineTo(pJet1.x, pJet1.y);
        ctx.lineTo(pJet0.x, pJet0.y + 24 * pJet0.s);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    });

    // Airflow particles (cool bypass blue -> hot core amber/red)
    state.flowParticles.forEach((fp) => {
      const px = -230 + fp.t * 470;
      const isCore = fp.lane === 1;
      const r = isCore ? 26 * fp.rFrac + 12 : (fp.lane === 0 ? -74 : 74) * (0.85 + fp.rFrac * 0.15);
      const p0 = project(px, r, 14);
      const p1 = project(px + 14, r, 14);
      let col = '#38bdf8';
      if (isCore && px > xCombustor - 10) col = '#f97316';
      else if (isCore && px > xHpc - 10) col = '#818cf8';
      drawQueue.push({
        z: p0.z + 2,
        draw: () => {
          ctx.save();
          ctx.globalAlpha = state.focusId ? 0.12 : 0.45;
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(1.2, 2.0 * p0.s);
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
          ctx.restore();
        }
      });
    });

    // SORT BACK-TO-FRONT (Painter's Algorithm) — fixes all Z-clipping!
    drawQueue.sort((a, b) => a.z - b.z);
    for (let i = 0; i < drawQueue.length; i++) {
      drawQueue[i].draw();
    }

    // Populate clickable 3D hit boxes & optional callout labels
    const anchors = [
      { id: 'intake',    x: xIntake + 4,    y: -96, z: 0, lx: -18, ly: -34 },
      { id: 'lpc',       x: xLpc,           y: -62, z: 0, lx: -6,  ly: -28 },
      { id: 'hpc',       x: xHpc + 4,       y: -52, z: 0, lx: 0,   ly: -32 },
      { id: 'manifolds', x: xHpc + 18,      y:  52, z: 0, lx: 0,   ly:  34 },
      { id: 'combustor', x: xCombustor + 4, y: -48, z: 0, lx: 6,   ly: -32 },
      { id: 'shafts',    x: xHpc - 8,       y:  22, z: 0, lx: -24, ly:  54 },
      { id: 'turbine',   x: xTurbine + 18,  y: -62, z: 0, lx: 10,  ly: -30 },
      { id: 'exhaust',   x: xExhaust + 18,  y:  54, z: 0, lx: 16,  ly:  32 }
    ];

    anchors.forEach((a) => {
      const pCenter = project(a.x, 0, 0);
      const rad = Math.max(22, 34 * pCenter.s);
      state.hitRegions.push({
        id: a.id,
        x1: pCenter.x - rad,
        x2: pCenter.x + rad,
        y1: pCenter.y - rad * 1.4,
        y2: pCenter.y + rad * 1.4,
        z: pCenter.z
      });

      if (!state.showLabels) return;
      const part = ENGINE_PARTS.find((x) => x.id === a.id);
      if (!part) return;
      const pAnchor = project(a.x, a.y * 0.72, a.z);
      const tx = pAnchor.x + a.lx;
      const ty = pAnchor.y + a.ly;
      const label = `${part.num}. ${part.id.toUpperCase()}`;

      ctx.save();
      ctx.globalAlpha = partAlpha(a.id) * 0.95;
      ctx.font = '600 10px system-ui, -apple-system, sans-serif';
      const tw = ctx.measureText(label).width + 14;
      const th = 18;

      // Leader line
      ctx.strokeStyle = part.color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pAnchor.x, pAnchor.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // Pill badge
      ctx.fillStyle = isHighlighted(a.id) ? part.color : 'rgba(8, 19, 38, 0.88)';
      ctx.strokeStyle = part.color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(tx - tw * 0.5, ty - th * 0.5, tw, th, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isHighlighted(a.id) ? '#040a16' : '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tx, ty + 0.5);
      ctx.restore();

      // Make callout pill clickable too
      state.hitRegions.push({
        id: a.id,
        x1: tx - tw * 0.5,
        x2: tx + tw * 0.5,
        y1: ty - th * 0.5,
        y2: ty + th * 0.5,
        z: pAnchor.z + 500
      });
    });
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    state.time += dt;

    // Spin N1 (fan/LPC/LPT) and faster N2 (HPC/HPT)
    const speedMult = 0.35 + state.throttle * 1.65;
    state.n1Angle += dt * 2.4 * speedMult;
    state.n2Angle += dt * 4.6 * speedMult;

    state.flowParticles.forEach((fp) => {
      fp.t += dt * 0.42 * fp.speed * speedMult;
      if (fp.t > 1) fp.t -= 1;
    });

    drawScene(dt);
    rafId = requestAnimationFrame(loop);
  }

  updateHud();
  rafId = requestAnimationFrame(loop);
}
