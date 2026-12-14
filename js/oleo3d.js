// Phase 2C-1 (v1.3.2): Realistic 3D Cutaway Oleo-Pneumatic Shock Strut (ATA 32 / EASA M11)
// Features: Machined cutaway barrel, brass MS28889 charging valve, luminous N2 chamber,
// cursor/pinch-tracked zoom + pan, one-tap N2 chamber focus, and live damped touchdown physics.

let rafId = null;
let resizeHandler = null;

const COMPONENTS = [
  {
    id: 'trunnion',
    num: 1,
    name: 'Trunnion & Upper Charging Head',
    badge: 'MS28889 N₂ PORT',
    desc: 'Heavy forged steel/titanium trunnion yoke anchoring the main landing gear leg to the rear wing spar and gear beam. Houses the top-mounted brass MS28889 high-pressure Schrader nitrogen charging valve and lockwire boss.',
    trap: 'Exam Trap! Always use a calibrated high-pressure regulator with dry nitrogen when connecting to the MS28889 valve, and re-safety the valve cap with stainless lockwire after servicing.'
  },
  {
    id: 'nitrogen',
    num: 2,
    name: 'Nitrogen Gas Chamber',
    badge: 'HIGH-PRESSURE DRY N₂',
    desc: 'Compressed dry nitrogen sealed above the hydraulic oil acts as the pneumatic spring supporting static aircraft weight during taxi and smoothly re-extending the strut after touchdown.',
    trap: 'Exam Trap! NEVER charge with compressed shop air or oxygen—moisture causes internal corrosion and oxygen + hydraulic oil vapors can explode violently (dieseling).'
  },
  {
    id: 'orifice',
    num: 3,
    name: 'Orifice Plate & Metering Pin',
    badge: 'SHOCK → HEAT',
    desc: 'At touchdown, the inner piston drives hydraulic oil upward through a tiny calibrated orifice. A tapered metering pin varies the orifice area through the stroke, converting kinetic landing energy into heat (hydraulic damping).',
    trap: 'Exam Trap! Oil absorbs the initial landing shock (damping); Nitrogen acts as the spring. On rebound, a snubber/recoil valve restricts return oil flow to prevent bouncing.'
  },
  {
    id: 'piston',
    num: 4,
    name: 'Inner Chrome Piston (Sliding Tube)',
    badge: 'Sliding Tube',
    desc: 'Hard-chrome-plated inner cylinder sliding telescopically inside the outer barrel. Multi-ring dynamic gland seals and scraper rings retain high-pressure fluid/nitrogen while wiping runway grit off the chrome.',
    trap: 'Servicing Rule: Always check chrome extension ("X" dimension) against the AMM pressure/extension chart. To service fluid, fully deflate the strut first, fill oil, then charge nitrogen to chart pressure.'
  },
  {
    id: 'torque',
    num: 5,
    name: 'Torque Links (Scissor Links)',
    badge: 'Wheel Alignment',
    desc: 'Upper and lower forged hinged links connecting the outer barrel to the lower sliding piston. They permit vertical telescoping while preventing the inner cylinder and main wheels from rotating out of alignment.',
    trap: 'A shimmy damper is often mounted at the torque-link apex to suppress rapid lateral wheel oscillation during high-speed rollouts.'
  },
  {
    id: 'sidebrace',
    num: 6,
    name: 'Side Brace & Downlock',
    badge: 'SIDE BRACE · LOCKED',
    desc: 'Diagonal folding I-beam strut resisting lateral cornering and crosswind side loads. An over-center lock link with dual tension springs holds the leg rigidly locked down until hydraulically unlocked for retraction.',
    trap: 'Ground Safety: Always insert red-streamer ground lock pins into the downlock mechanism before working around the gear bay.'
  },
  {
    id: 'wheels',
    num: 7,
    name: 'Dual Wheels, Tires & Brakes',
    badge: 'ATA 32-40',
    desc: 'Split-rim aluminum alloy wheels fitted with tubeless nitrogen-inflated tires, multi-disc carbon/steel brake packs, anti-skid speed transducers, and thermal fusible plugs.',
    trap: 'Exam Trap! Check tire pressure COLD (wait ≥2 hrs after landing). Thermal fusible plugs melt during overheated rejected-takeoff brakes to deflate the tire safely before rim burst.'
  }
];

export function stopOleo3DLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler);
    resizeHandler = null;
  }
}

export function renderOleo3D(container) {
  stopOleo3DLoop();

  const state = {
    yaw: -0.26,
    pitch: 0.08,
    zoom: 1.0,
    panX: 0,
    panY: 0,
    camAnim: null, // smooth camera tween { yaw, pitch, zoom, panX, panY }
    xray: true,
    showLabels: true,
    selectedId: 'nitrogen',
    comp: 0.52,
    targetComp: 0.52,
    vel: 0,
    simulatingDrop: false,
    dropTimer: 0,
    heatGlow: 0,
    wheelSpin: 0,
    time: 0,
    oilBubbles: Array.from({ length: 30 }, (_, i) => ({
      x: (Math.random() - 0.5) * 1.45,
      y: Math.random(),
      speed: 0.42 + Math.random() * 0.9,
      r: 1.4 + Math.random() * 2.0,
      phase: i * 0.63
    })),
    gasWisps: Array.from({ length: 16 }, (_, i) => ({
      x: (Math.random() - 0.5) * 1.2,
      y: 0.1 + Math.random() * 0.8,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.65,
      phase: i * 0.9,
      size: 0.65 + Math.random() * 0.8
    }))
  };

  container.innerHTML = `
    <div class="card">
      <div class="card-title">
        <span>🛞 3D Oleo-Pneumatic Landing Gear Cutaway (ATA 32)</span>
        <span class="stat-pill">M11 · Drag Orbit · Scroll/Pinch Zoom to Cursor · Right-Drag Pan</span>
      </div>

      <div class="canvas3d-wrap oleo-stage-wrap" id="oleo-canvas-wrap">
        <canvas id="oleo-canvas"></canvas>
        <div class="hud-overlay">
          <span class="hud-chip" id="oleo-hud-mode">🔍 X-Ray Cutaway · Static Load</span>
          <span class="hud-chip" id="oleo-hud-heat">❄️ Orifice: Equilibrium</span>
        </div>
        <div class="canvas3d-quickbar" aria-label="3D view controls">
          <button type="button" class="qbar-btn" id="oleo-zoom-in" title="Zoom In">➕</button>
          <button type="button" class="qbar-btn" id="oleo-zoom-out" title="Zoom Out">➖</button>
          <button type="button" class="qbar-btn" id="oleo-quick-drop" title="Simulate Touchdown">🛬</button>
          <button type="button" class="qbar-btn" id="oleo-quick-xray" title="Toggle Cutaway">🔍</button>
          <button type="button" class="qbar-btn qbar-btn-text" id="oleo-quick-n2" title="Focus Dry Nitrogen Chamber & Charging Valve">N₂</button>
          <button type="button" class="qbar-btn" id="oleo-quick-reset" title="Reset Camera & Pan">🎥</button>
        </div>
      </div>

      <!-- Action Presets -->
      <div class="pill-row" style="margin-bottom:12px;">
        <button class="btn btn-sm btn-primary" id="oleo-drop-btn">🛬 Simulate Touchdown!</button>
        <button class="btn btn-sm" id="oleo-flight-btn">✈️ In-Flight (0%)</button>
        <button class="btn btn-sm" id="oleo-static-btn">🛞 Static Ramp (55%)</button>
        <button class="btn btn-sm btn-warn" id="oleo-xray-btn">🔍 Cutaway: ON</button>
        <button class="btn btn-sm" id="oleo-labels-btn">🏷️ Callouts: ON</button>
        <button class="btn btn-sm" id="oleo-reset-cam">🎥 Reset View</button>
      </div>

      <!-- Manual Compression Slider -->
      <div class="control-group">
        <div class="control-label">
          <span>⬇️ Strut Compression Stroke (Drag or Simulate Touchdown)</span>
          <span id="oleo-comp-lbl" style="color:var(--accent);">52% · Static Taxi</span>
        </div>
        <input type="range" id="oleo-comp-slider" min="0" max="100" value="52" />
      </div>

      <!-- Live Physics Gauges -->
      <div class="gauge-grid">
        <div class="gauge-box">
          <div class="gauge-lbl">Chrome Exposed ("X")</div>
          <div class="gauge-num" id="g-chrome">246 mm</div>
        </div>
        <div class="gauge-box">
          <div class="gauge-lbl">Nitrogen Spring Pressure</div>
          <div class="gauge-num" id="g-n2" style="color:#38bdf8;">505 PSI</div>
        </div>
        <div class="gauge-box">
          <div class="gauge-lbl">Orifice Heat Damping</div>
          <div class="gauge-num" id="g-heat" style="color:#f59e0b;">0 kW</div>
        </div>
        <div class="gauge-box">
          <div class="gauge-lbl">Torque Link Angle</div>
          <div class="gauge-num" id="g-angle" style="color:#22c55e;">112°</div>
        </div>
      </div>

      <!-- Component Inspector Selector -->
      <div class="control-label" style="margin-top:12px;">
        <span>🔎 Tap a Component to Highlight &amp; Inspect (EASA B1.1)</span>
      </div>
      <div class="oleo-comp-chips" id="oleo-comp-chips">
        ${COMPONENTS.map((c) => `
          <button class="comp-chip ${c.id === state.selectedId ? 'active' : ''}" data-comp="${c.id}">
            <span class="comp-num">${c.num}</span> ${c.name}
          </button>
        `).join('')}
      </div>

      <div id="oleo-inspector-card"></div>
    </div>
  `;

  const wrap = container.querySelector('#oleo-canvas-wrap');
  const canvas = container.querySelector('#oleo-canvas');
  const ctx = canvas.getContext('2d');
  const slider = container.querySelector('#oleo-comp-slider');
  const compLbl = container.querySelector('#oleo-comp-lbl');
  const hudMode = container.querySelector('#oleo-hud-mode');
  const hudHeat = container.querySelector('#oleo-hud-heat');
  const gChrome = container.querySelector('#g-chrome');
  const gN2 = container.querySelector('#g-n2');
  const gHeat = container.querySelector('#g-heat');
  const gAngle = container.querySelector('#g-angle');
  const inspectorCard = container.querySelector('#oleo-inspector-card');
  const xrayBtn = container.querySelector('#oleo-xray-btn');

  let W = 600;
  let H = 400;

  function clampZoom(z) {
    return Math.max(0.65, Math.min(3.6, z));
  }

  function clampPan() {
    const maxPanX = Math.max(80, W * 0.65 * state.zoom);
    const maxPanY = Math.max(80, H * 0.72 * state.zoom);
    state.panX = Math.max(-maxPanX, Math.min(maxPanX, state.panX));
    state.panY = Math.max(-maxPanY, Math.min(maxPanY, state.panY));
  }

  // Cursor / Pinch-tracked zoom: keeps canvas point (focalX, focalY) anchored under the pointer!
  function zoomAtPoint(nextZoom, focalX, focalY) {
    state.camAnim = null;
    const prevZoom = state.zoom;
    const clamped = clampZoom(nextZoom);
    if (Math.abs(clamped - prevZoom) < 0.0005) return;

    const dx = focalX - W * 0.50;
    const dy = focalY - H * 0.50;
    const ratio = clamped / prevZoom;

    state.panX = dx - (dx - state.panX) * ratio;
    state.panY = dy - (dy - state.panY) * ratio;
    state.zoom = clamped;

    // Gently pull back toward center when zooming out near 1.0x
    if (clamped < prevZoom && clamped <= 1.15) {
      const pull = Math.max(0, (1.15 - clamped) / 0.5);
      state.panX *= (1 - pull * 0.35);
      state.panY *= (1 - pull * 0.35);
    }
    clampPan();
  }

  function focusNitrogenChamber() {
    state.xray = true;
    xrayBtn.textContent = '🔍 Cutaway: ON';
    state.selectedId = 'nitrogen';
    renderInspector();
    // Smoothly frame the upper charging head, MS28889 valve, N2 chamber & orifice
    state.camAnim = {
      yaw: -0.14,
      pitch: 0.05,
      zoom: 2.05,
      panX: 0,
      panY: Math.round(H * 0.28)
    };
  }

  function resetCamera() {
    state.camAnim = {
      yaw: -0.26,
      pitch: 0.08,
      zoom: 1.0,
      panX: 0,
      panY: 0
    };
  }

  function renderInspector() {
    const c = COMPONENTS.find((x) => x.id === state.selectedId) || COMPONENTS[0];
    inspectorCard.innerHTML = `
      <div class="info-banner" style="margin-top:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
          <strong>#${c.num} ${c.name}</strong>
          <span class="stat-pill" style="border-color:var(--accent);color:var(--accent);">${c.badge}</span>
        </div>
        <p style="margin:4px 0 8px;">${c.desc}</p>
        <div class="exam-trap-box">⚠️ <strong>${c.trap}</strong></div>
      </div>
    `;
    container.querySelectorAll('[data-comp]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.comp === c.id);
    });
  }

  function triggerTouchdown() {
    state.comp = 0.0;
    state.targetComp = 0.55;
    state.vel = 3.15;
    state.simulatingDrop = true;
    state.dropTimer = 0;
    state.heatGlow = 1.0;
    state.selectedId = 'orifice';
    renderInspector();
  }

  function toggleXray() {
    state.xray = !state.xray;
    xrayBtn.textContent = state.xray ? '🔍 Cutaway: ON' : '🛡️ Exterior: Solid';
  }

  renderInspector();

  // UI Listeners
  container.querySelectorAll('[data-comp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedId = btn.dataset.comp;
      renderInspector();
    });
  });

  slider.addEventListener('input', () => {
    state.simulatingDrop = false;
    const prev = state.targetComp;
    state.targetComp = Number(slider.value) / 100;
    const delta = state.targetComp - prev;
    if (Math.abs(delta) > 0.002) {
      state.heatGlow = Math.min(1, state.heatGlow + Math.abs(delta) * 5.5);
    }
  });

  container.querySelector('#oleo-flight-btn').addEventListener('click', () => {
    state.simulatingDrop = false;
    state.targetComp = 0.02;
    slider.value = '2';
  });

  container.querySelector('#oleo-static-btn').addEventListener('click', () => {
    state.simulatingDrop = false;
    state.targetComp = 0.55;
    slider.value = '55';
  });

  container.querySelector('#oleo-drop-btn').addEventListener('click', triggerTouchdown);
  container.querySelector('#oleo-quick-drop').addEventListener('click', triggerTouchdown);
  xrayBtn.addEventListener('click', toggleXray);
  container.querySelector('#oleo-quick-xray').addEventListener('click', toggleXray);
  container.querySelector('#oleo-quick-n2').addEventListener('click', focusNitrogenChamber);
  container.querySelector('#oleo-reset-cam').addEventListener('click', resetCamera);
  container.querySelector('#oleo-quick-reset').addEventListener('click', resetCamera);

  container.querySelector('#oleo-zoom-in').addEventListener('click', () => {
    zoomAtPoint(state.zoom * 1.24, W * 0.50, H * 0.50);
  });
  container.querySelector('#oleo-zoom-out').addEventListener('click', () => {
    zoomAtPoint(state.zoom / 1.24, W * 0.50, H * 0.50);
  });

  const labelsBtn = container.querySelector('#oleo-labels-btn');
  labelsBtn.addEventListener('click', () => {
    state.showLabels = !state.showLabels;
    labelsBtn.textContent = state.showLabels ? '🏷️ Callouts: ON' : '🏷️ Callouts: OFF';
  });

  // Disable right-click context menu on canvas so Right-Drag smoothly pans
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Cursor-Tracked Mouse Wheel Zoom
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    zoomAtPoint(state.zoom * factor, mx, my);
  }, { passive: false });

  // Double-click zooms straight into the clicked spot (or resets if already zoomed in)
  canvas.addEventListener('dblclick', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    if (state.zoom > 1.85) {
      resetCamera();
    } else {
      zoomAtPoint(state.zoom * 1.75, mx, my);
    }
  });

  // Multi-touch Pinch-to-Zoom (midpoint-tracked!) + Two-Finger Pan + Desktop Right/Shift-Drag Pan + Orbit
  const pointers = new Map();
  let lastPinchDist = null;
  let lastPinchMid = null;
  let panMode = false;

  canvas.addEventListener('pointerdown', (e) => {
    state.camAnim = null;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);

    if (pointers.size === 1) {
      panMode = (e.button === 2 || e.button === 1 || e.shiftKey);
    } else if (pointers.size === 2) {
      panMode = false;
      const pts = Array.from(pointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      lastPinchMid = {
        x: (pts[0].x + pts[1].x) * 0.5,
        y: (pts[0].y + pts[1].y) * 0.5
      };
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId);
    const curr = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, curr);

    if (pointers.size === 1) {
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      if (panMode || e.buttons === 2 || e.buttons === 4 || e.shiftKey) {
        state.panX += dx;
        state.panY += dy;
        clampPan();
      } else {
        state.yaw += dx * 0.011;
        state.pitch = Math.max(-0.52, Math.min(0.52, state.pitch + dy * 0.008));
      }
    } else if (pointers.size === 2) {
      const rect = canvas.getBoundingClientRect();
      const pts = Array.from(pointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mid = {
        x: (pts[0].x + pts[1].x) * 0.5,
        y: (pts[0].y + pts[1].y) * 0.5
      };

      // Two-finger pan delta
      if (lastPinchMid) {
        state.panX += mid.x - lastPinchMid.x;
        state.panY += mid.y - lastPinchMid.y;
        clampPan();
      }

      // Two-finger pinch zoom anchored to exact finger midpoint
      if (lastPinchDist && lastPinchDist > 10) {
        const focalX = mid.x - rect.left;
        const focalY = mid.y - rect.top;
        zoomAtPoint(state.zoom * (dist / lastPinchDist), focalX, focalY);
      }

      lastPinchDist = dist;
      lastPinchMid = mid;
    }
  });

  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) {
      lastPinchDist = null;
      lastPinchMid = null;
    }
    if (pointers.size === 0) panMode = false;
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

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

  // 3D Projection Helper (supports cursor-tracked pan + zoom cleanly)
  function project(x, y, z) {
    const cy = Math.cos(state.yaw);
    const sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch);
    const sp = Math.sin(state.pitch);

    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;

    const fov = 560;
    const camDist = 490;
    const scale = fov / Math.max(180, camDist + z2);
    const baseScale = (Math.min(W, H) / 395) * state.zoom;

    return {
      x: W * 0.50 + state.panX + x1 * scale * baseScale,
      y: H * 0.51 + state.panY + y2 * scale * baseScale,
      z: z2,
      s: scale * baseScale
    };
  }

  function capRatio() {
    // True perspective ellipse aspect ratio for horizontal cylinder cross-sections (fixes light-bulb bug!)
    return Math.min(0.38, Math.abs(Math.sin(state.pitch)) * 0.42 + 0.11);
  }

  function makeCylGrad(cx, yMid, rad, stops) {
    const p = project(cx, yMid, 0);
    const r = Math.max(2, rad * p.s);
    const g = ctx.createLinearGradient(p.x - r, p.y, p.x + r, p.y);
    stops.forEach(([pos, col]) => g.addColorStop(pos, col));
    return g;
  }

  function drawLine3D(a, b, color, width, dash = []) {
    const p1 = project(a[0], a[1], a[2]);
    const p2 = project(b[0], b[1], b[2]);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, width * ((p1.s + p2.s) * 0.5));
    ctx.lineCap = 'round';
    if (dash.length) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.restore();
  }

  // Draws a forged metallic strut link with beveled core & shadow edge
  function drawForgedLink(a, b, width, highlight) {
    const p1 = project(a[0], a[1], a[2]);
    const p2 = project(b[0], b[1], b[2]);
    const sc = (p1.s + p2.s) * 0.5;
    const outerW = Math.max(3, width * sc);
    ctx.save();
    ctx.lineCap = 'round';
    // Dark structural rim
    ctx.strokeStyle = highlight ? '#0284c7' : '#475569';
    ctx.lineWidth = outerW + 2.2;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    // Machined aluminum body
    ctx.strokeStyle = highlight ? '#bae6fd' : '#cbd5e1';
    ctx.lineWidth = outerW;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    // Recessed I-beam center channel
    ctx.strokeStyle = highlight ? '#38bdf8' : '#64748b';
    ctx.lineWidth = Math.max(1.2, outerW * 0.36);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.restore();
  }

  // Clean vertical cylinder with accurate flat perspective caps
  function drawCylinderY(cx, yTop, yBot, rad, fillStyle, strokeStyle, alpha = 1, capFill = null) {
    const ptTop = project(cx, yTop, 0);
    const ptBot = project(cx, yBot, 0);
    const rTop = Math.max(1.5, rad * ptTop.s);
    const rBot = Math.max(1.5, rad * ptBot.s);
    const cr = capRatio();

    ctx.save();
    ctx.globalAlpha = alpha;

    // Body
    ctx.beginPath();
    ctx.moveTo(ptTop.x - rTop, ptTop.y);
    ctx.lineTo(ptTop.x + rTop, ptTop.y);
    ctx.lineTo(ptBot.x + rBot, ptBot.y);
    ctx.lineTo(ptBot.x - rBot, ptBot.y);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();

    // Bottom rim
    ctx.beginPath();
    ctx.ellipse(ptBot.x, ptBot.y, rBot, Math.max(1.5, rBot * cr), 0, 0, Math.PI * 2);
    ctx.fillStyle = capFill || fillStyle;
    ctx.fill();

    // Top rim
    ctx.beginPath();
    ctx.ellipse(ptTop.x, ptTop.y, rTop, Math.max(1.5, rTop * cr), 0, 0, Math.PI * 2);
    ctx.fillStyle = capFill || fillStyle;
    ctx.fill();

    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(ptTop.x - rTop, ptTop.y);
      ctx.lineTo(ptBot.x - rBot, ptBot.y);
      ctx.moveTo(ptTop.x + rTop, ptTop.y);
      ctx.lineTo(ptBot.x + rBot, ptBot.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(ptTop.x, ptTop.y, rTop, Math.max(1.5, rTop * cr), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(ptBot.x, ptBot.y, rBot, Math.max(1.5, rBot * cr), 0, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draws the Forged Trunnion A-Frame Arch & Brass MS28889 Charging Valve Head
  function drawTrunnionAndChargingValve(outerTopY, hlTrunnion, hlN2) {
    const pShaftL = project(-46, outerTopY - 12, 0);
    const pShaftR = project(46, outerTopY - 12, 0);
    const sc = (pShaftL.s + pShaftR.s) * 0.5;

    ctx.save();
    // 1. Forged Upper Yoke Arch (A-frame structural crown)
    const archPts = [
      project(-24, outerTopY - 10, 0),
      project(-15, outerTopY - 46, 0),
      project(15, outerTopY - 46, 0),
      project(24, outerTopY - 10, 0)
    ];
    const archInner = [
      project(-13, outerTopY - 11, 0),
      project(-8, outerTopY - 37, 0),
      project(8, outerTopY - 37, 0),
      project(13, outerTopY - 11, 0)
    ];

    ctx.beginPath();
    ctx.moveTo(archPts[0].x, archPts[0].y);
    ctx.lineTo(archPts[1].x, archPts[1].y);
    ctx.lineTo(archPts[2].x, archPts[2].y);
    ctx.lineTo(archPts[3].x, archPts[3].y);
    ctx.lineTo(archInner[3].x, archInner[3].y);
    ctx.lineTo(archInner[2].x, archInner[2].y);
    ctx.lineTo(archInner[1].x, archInner[1].y);
    ctx.lineTo(archInner[0].x, archInner[0].y);
    ctx.closePath();

    const archGrad = makeCylGrad(0, outerTopY - 26, 25, [
      [0, '#475569'],
      [0.32, '#cbd5e1'],
      [0.52, '#f8fafc'],
      [0.78, '#94a3b8'],
      [1, '#334155']
    ]);
    ctx.fillStyle = archGrad;
    ctx.fill();
    ctx.strokeStyle = hlTrunnion ? '#38bdf8' : '#94a3b8';
    ctx.lineWidth = hlTrunnion ? 2.0 : 1.25;
    ctx.stroke();

    // 2. Horizontal Machined Trunnion Pivot Bar + End Collars
    const shaftH = Math.max(5, 11 * sc);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = shaftH + 2.4;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(pShaftL.x, pShaftL.y);
    ctx.lineTo(pShaftR.x, pShaftR.y);
    ctx.stroke();

    ctx.strokeStyle = hlTrunnion ? '#bae6fd' : '#cbd5e1';
    ctx.lineWidth = shaftH;
    ctx.beginPath();
    ctx.moveTo(pShaftL.x, pShaftL.y);
    ctx.lineTo(pShaftR.x, pShaftR.y);
    ctx.stroke();

    // Specular highlight bar along top of trunnion shaft
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = Math.max(1.2, shaftH * 0.24);
    ctx.beginPath();
    ctx.moveTo(pShaftL.x, pShaftL.y - shaftH * 0.22);
    ctx.lineTo(pShaftR.x, pShaftR.y - shaftH * 0.22);
    ctx.stroke();

    // Machined bearing end caps on left & right of trunnion
    [pShaftL, pShaftR].forEach((ep) => {
      const capW = Math.max(3, 5.5 * sc);
      const capH = shaftH * 1.22;
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = hlTrunnion ? '#38bdf8' : '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.fillRect(ep.x - capW / 2, ep.y - capH / 2, capW, capH);
      ctx.strokeRect(ep.x - capW / 2, ep.y - capH / 2, capW, capH);
    });

    // 3. Forged Upper Cylinder Crown Collar (sits on top of outer barrel)
    const crownGrad = makeCylGrad(0, outerTopY - 4, 24, [
      [0, '#475569'],
      [0.35, '#cbd5e1'],
      [0.55, '#f1f5f9'],
      [1, '#334155']
    ]);
    drawCylinderY(0, outerTopY - 12, outerTopY + 3, 23, crownGrad, hlTrunnion ? '#38bdf8' : '#94a3b8', 0.98, '#64748b');

    // 4. Brass/Gold MS28889 High-Pressure Schrader Charging Valve!
    const brassGrad = makeCylGrad(0, outerTopY - 22, 8, [
      [0, '#92400e'],
      [0.35, '#f59e0b'],
      [0.55, '#fef08a'],
      [0.82, '#d97706'],
      [1, '#78350f']
    ]);
    const vCol = (hlTrunnion || hlN2) ? '#fde047' : '#d97706';
    // Valve threaded base stem
    drawCylinderY(0, outerTopY - 20, outerTopY - 8, 4.8, brassGrad, vCol, 1, '#b45309');
    // Hex wrench nut shoulder
    drawCylinderY(0, outerTopY - 27, outerTopY - 18, 7.2, brassGrad, vCol, 1, '#f59e0b');
    // Top Schrader cap
    drawCylinderY(0, outerTopY - 33, outerTopY - 26, 4.5, brassGrad, '#fef08a', 1, '#fde047');

    // Fine stainless lockwire from charging valve to yoke lug!
    const lwStart = project(5, outerTopY - 24, 0);
    const lwMid = project(13, outerTopY - 21, 0);
    const lwEnd = project(19, outerTopY - 14, 0);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = Math.max(0.8, 1.0 * sc);
    ctx.setLineDash([2.5, 2]);
    ctx.beginPath();
    ctx.moveTo(lwStart.x, lwStart.y);
    ctx.lineTo(lwMid.x, lwMid.y);
    ctx.lineTo(lwEnd.x, lwEnd.y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  }

  // Draws machined cutaway outer barrel walls (realistic thick-walled CAD section with seal grooves & ribs!)
  function drawCutawayBarrelShell(outerTopY, outerBotY, hlBarrel) {
    const pTop = project(0, outerTopY, 0);
    const pBot = project(0, outerBotY, 0);
    const sc = (pTop.s + pBot.s) * 0.5;
    const outerR = 23 * sc;
    const innerR = 17.5 * sc;
    const wallW = Math.max(3.2, outerR - innerR);

    ctx.save();
    // Left and right solid machined cutaway section walls
    [-1, 1].forEach((side) => {
      const xOuter = pTop.x + side * outerR;
      const xInner = pTop.x + side * innerR;
      const xL = Math.min(xOuter, xInner);

      const wallGrad = ctx.createLinearGradient(xL, 0, xL + wallW, 0);
      wallGrad.addColorStop(0, '#475569');
      wallGrad.addColorStop(0.45, '#e2e8f0');
      wallGrad.addColorStop(0.75, '#94a3b8');
      wallGrad.addColorStop(1, '#334155');

      ctx.fillStyle = wallGrad;
      ctx.strokeStyle = hlBarrel ? '#38bdf8' : '#cbd5e1';
      ctx.lineWidth = hlBarrel ? 1.5 : 1.0;

      ctx.beginPath();
      ctx.rect(xL, pTop.y, wallW, pBot.y - pTop.y);
      ctx.fill();
      ctx.stroke();

      // Machined O-ring / flange notches along upper & lower wall section (like engineering CAD cutaway)
      const grooveFrac = [0.10, 0.16, 0.22, 0.84, 0.90];
      ctx.fillStyle = '#0f172a';
      grooveFrac.forEach((f) => {
        const gy = pTop.y + f * (pBot.y - pTop.y);
        const gh = Math.max(2, 3.2 * sc);
        const gw = wallW * 0.45;
        const gx = side < 0 ? xInner - gw : xInner;
        ctx.fillRect(gx, gy, gw, gh);
      });
    });

    // Subtle curved glass-like reflection across the open cutaway window so it reads as a 3D cylinder
    const glassGrad = ctx.createLinearGradient(pTop.x - innerR, 0, pTop.x + innerR, 0);
    glassGrad.addColorStop(0, 'rgba(226, 232, 240, 0.18)');
    glassGrad.addColorStop(0.18, 'rgba(255, 255, 255, 0.16)');
    glassGrad.addColorStop(0.32, 'rgba(255, 255, 255, 0.02)');
    glassGrad.addColorStop(0.84, 'rgba(255, 255, 255, 0.03)');
    glassGrad.addColorStop(1, 'rgba(148, 163, 184, 0.18)');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(pTop.x - innerR, pTop.y, innerR * 2, pBot.y - pTop.y);

    // Lower gland nut & scraper seal ring assembly at base of outer barrel
    const glandGrad = makeCylGrad(0, outerBotY, 25, [
      [0, '#334155'],
      [0.35, '#cbd5e1'],
      [0.55, '#f8fafc'],
      [0.85, '#64748b'],
      [1, '#1e293b']
    ]);
    drawCylinderY(0, outerBotY - 8, outerBotY + 6, 24.5, glandGrad, '#94a3b8', 0.98, '#475569');
    // Wiper seal dark groove bands
    drawLine3D([-24, outerBotY - 3, 2], [24, outerBotY - 3, 2], '#0f172a', 2.0);
    drawLine3D([-24, outerBotY + 1, 2], [24, outerBotY + 1, 2], '#0f172a', 2.0);

    ctx.restore();
  }

  function drawWheel(xCenter, yCenter, wheelRadius, wheelWidth, highlight) {
    const slices = 16;
    const halfW = wheelWidth / 2;
    const ptsOuterL = [];
    const ptsOuterR = [];
    const ptsRimL = [];
    const ptsRimR = [];

    for (let i = 0; i < slices; i++) {
      const a = (i / slices) * Math.PI * 2 + state.wheelSpin;
      const dy = Math.cos(a) * wheelRadius;
      const dz = Math.sin(a) * wheelRadius;
      ptsOuterL.push(project(xCenter - halfW, yCenter + dy, dz));
      ptsOuterR.push(project(xCenter + halfW, yCenter + dy, dz));
      ptsRimL.push(project(xCenter - halfW, yCenter + dy * 0.48, dz * 0.48));
      ptsRimR.push(project(xCenter + halfW, yCenter + dy * 0.48, dz * 0.48));
    }

    const quads = [];
    for (let i = 0; i < slices; i++) {
      const n = (i + 1) % slices;
      const avgZ = (ptsOuterL[i].z + ptsOuterR[i].z + ptsOuterR[n].z + ptsOuterL[n].z) / 4;
      quads.push({ i, n, avgZ });
    }
    quads.sort((a, b) => b.avgZ - a.avgZ);

    for (const q of quads) {
      const p1 = ptsOuterL[q.i], p2 = ptsOuterR[q.i], p3 = ptsOuterR[q.n], p4 = ptsOuterL[q.n];
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fillStyle = q.i % 2 === 0 ? '#1b2434' : '#243145';
      ctx.fill();
      ctx.strokeStyle = highlight ? 'rgba(56,189,248,0.65)' : 'rgba(148,163,184,0.18)';
      ctx.lineWidth = highlight ? 1.3 : 0.7;
      ctx.stroke();
    }

    const cL = project(xCenter - halfW, yCenter, 0);
    const cR = project(xCenter + halfW, yCenter, 0);
    const frontOuter = cL.z < cR.z ? ptsOuterL : ptsOuterR;
    const frontRim = cL.z < cR.z ? ptsRimL : ptsRimR;
    const frontCenter = cL.z < cR.z ? cL : cR;

    // Tire sidewall
    ctx.beginPath();
    frontOuter.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = '#151f30';
    ctx.fill();
    ctx.strokeStyle = highlight ? '#38bdf8' : '#475569';
    ctx.lineWidth = highlight ? 2 : 1.3;
    ctx.stroke();

    // Machined split-rim aluminum alloy hub
    ctx.beginPath();
    frontRim.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = '#94a3b8';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Center axle nut cap + lug bolts
    const hubR = Math.max(3, 6.8 * frontCenter.s);
    ctx.beginPath();
    ctx.arc(frontCenter.x, frontCenter.y, hubR, 0, Math.PI * 2);
    ctx.fillStyle = '#334155';
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Non-overlapping technical callout cards with elbow leader lines
  function drawCallouts(items) {
    const compact = W < 440;
    const boxW = compact ? 132 : 186;
    const boxH = compact ? 31 : 34;
    const placed = [];

    items.forEach(({ worldPos, label, sub, color, side }) => {
      const p = project(worldPos[0], worldPos[1], worldPos[2]);
      // Skip callouts whose anchor is way outside the viewport when deeply zoomed in
      if (p.x < -80 || p.x > W + 80 || p.y < -60 || p.y > H + 60) return;

      const gap = compact ? 28 : 66;
      const rawX = side > 0 ? p.x + gap : p.x - gap - boxW;
      const tx = Math.max(8, Math.min(W - boxW - 8, rawX));
      let ty = Math.max(46, Math.min(H - boxH - 48, p.y - boxH / 2));

      for (let pass = 0; pass < 6; pass++) {
        for (const r of placed) {
          const xOverlap = tx < r.x + r.w + 8 && tx + boxW + 8 > r.x;
          const yOverlap = ty < r.y + r.h + 8 && ty + boxH + 8 > r.y;
          if (xOverlap && yOverlap) {
            ty = r.y + r.h + 9;
          }
        }
      }
      ty = Math.max(46, Math.min(H - boxH - 48, ty));
      placed.push({ x: tx, y: ty, w: boxW, h: boxH });

      ctx.save();
      // Crisp bent elbow leader line (CAD style)
      const connectX = side > 0 ? tx : tx + boxW;
      const connectY = ty + boxH / 2;
      const elbowX = side > 0 ? Math.max(p.x + 10, connectX - 18) : Math.min(p.x - 10, connectX + 18);

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(elbowX, connectY);
      ctx.lineTo(connectX, connectY);
      ctx.stroke();

      // Anchor dot
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#08101e';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Callout card
      ctx.fillStyle = 'rgba(8, 16, 30, 0.90)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(tx, ty, boxW, boxH, 7);
      } else {
        ctx.rect(tx, ty, boxW, boxH);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = compact ? '800 8.5px system-ui, sans-serif' : '800 9.8px system-ui, sans-serif';
      ctx.fillText(label, tx + 8, ty + 14);
      if (sub) {
        ctx.fillStyle = color;
        ctx.font = compact ? '700 8px system-ui, sans-serif' : '700 9.2px system-ui, sans-serif';
        ctx.fillText(sub, tx + 8, ty + 27);
      }
      ctx.restore();
    });
  }

  let lastTs = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    state.time += dt;

    // Smooth camera focus tween (for N2 button / Reset View)
    if (state.camAnim) {
      const k = Math.min(1, dt * 8.5);
      state.yaw += (state.camAnim.yaw - state.yaw) * k;
      state.pitch += (state.camAnim.pitch - state.pitch) * k;
      state.zoom += (state.camAnim.zoom - state.zoom) * k;
      state.panX += (state.camAnim.panX - state.panX) * k;
      state.panY += (state.camAnim.panY - state.panY) * k;
      const done =
        Math.abs(state.camAnim.zoom - state.zoom) < 0.005 &&
        Math.abs(state.camAnim.panX - state.panX) < 0.8 &&
        Math.abs(state.camAnim.panY - state.panY) < 0.8 &&
        Math.abs(state.camAnim.yaw - state.yaw) < 0.004;
      if (done) {
        state.yaw = state.camAnim.yaw;
        state.pitch = state.camAnim.pitch;
        state.zoom = state.camAnim.zoom;
        state.panX = state.camAnim.panX;
        state.panY = state.camAnim.panY;
        state.camAnim = null;
      }
    }

    // Physics update
    if (state.simulatingDrop) {
      state.dropTimer += dt;
      const staticTarget = 0.55;
      const k = 26.0;
      const c = state.vel < 0 ? 11.5 : 7.2;
      const acc = -k * (state.comp - staticTarget) - c * state.vel;
      state.vel += acc * dt;
      state.comp += state.vel * dt;

      if (state.comp > 0.98) {
        state.comp = 0.98;
        state.vel = -Math.abs(state.vel) * 0.25;
      }
      if (state.comp < 0.0) {
        state.comp = 0.0;
        state.vel = Math.abs(state.vel) * 0.2;
      }

      state.wheelSpin += dt * Math.max(0.8, 10 - state.dropTimer * 2.8);
      slider.value = String(Math.round(state.comp * 100));

      if (Math.abs(state.vel) > 0.08) {
        state.heatGlow = Math.min(1, state.heatGlow + Math.abs(state.vel) * dt * 2.6);
      } else {
        state.heatGlow = Math.max(0, state.heatGlow - dt * 0.8);
      }

      if (state.dropTimer > 3.2 && Math.abs(state.comp - staticTarget) < 0.008 && Math.abs(state.vel) < 0.02) {
        state.simulatingDrop = false;
        state.comp = staticTarget;
        state.vel = 0;
        state.targetComp = staticTarget;
      }
    } else {
      const diff = state.targetComp - state.comp;
      state.vel = diff * 9.0;
      state.comp += state.vel * dt;
      if (Math.abs(state.vel) > 0.06) {
        state.heatGlow = Math.min(1, state.heatGlow + Math.abs(state.vel) * dt * 2.2);
      } else {
        state.heatGlow = Math.max(0, state.heatGlow - dt * 0.95);
      }
    }

    const strokePct = Math.round(state.comp * 100);
    const chromeMm = Math.round(420 - state.comp * 335);
    const volRatio = 1 / Math.max(0.19, 1 - state.comp * 0.81);
    const n2Psi = Math.round(280 * volRatio);
    const dampingKw = Math.round(Math.abs(state.vel) * 145 + state.heatGlow * 28);

    const outerTopY = -124;
    const outerBotY = 22;
    const strokeTravel = 74;
    const axleY = 114 - state.comp * strokeTravel;
    const torqueTopY = outerBotY - 8;
    const torqueBotY = axleY - 16;
    const linkLen = 54;
    const vertSpan = Math.max(16, Math.min(linkLen * 1.96, torqueBotY - torqueTopY));
    const halfSpan = vertSpan / 2;
    const apexZ = Math.sqrt(Math.max(4, linkLen * linkLen - halfSpan * halfSpan));
    const apexY = (torqueTopY + torqueBotY) / 2;
    const kneeDeg = Math.round((2 * Math.asin(Math.min(1, halfSpan / linkLen))) * (180 / Math.PI));

    const phaseTxt = state.simulatingDrop
      ? '🛬 Touchdown Impact!'
      : strokePct < 10 ? 'In-Flight Extended'
      : strokePct > 78 ? 'Heavy Compression'
      : 'Static Load';
    compLbl.textContent = `${strokePct}% · ${phaseTxt}`;
    gChrome.textContent = `${chromeMm} mm`;
    gN2.textContent = `${n2Psi} PSI`;
    gHeat.textContent = `${dampingKw} kW`;
    gAngle.textContent = `${kneeDeg}°`;
    hudMode.textContent = `${state.xray ? '🔍 X-Ray Cutaway' : '🛡️ Solid Exterior'} · ${phaseTxt} · ${state.zoom.toFixed(1)}x`;
    hudHeat.textContent = state.heatGlow > 0.15
      ? `🔥 SHOCK → HEAT (${dampingKw} kW)`
      : '❄️ Orifice: Equilibrium';

    ctx.clearRect(0, 0, W, H);

    // Hangar floor / runway deck grid
    const floorY = axleY + 42;
    ctx.save();
    const fl1 = project(-135, floorY, -85);
    const fl2 = project(135, floorY, -85);
    const fl3 = project(135, floorY, 85);
    const fl4 = project(-135, floorY, 85);
    ctx.beginPath();
    ctx.moveTo(fl1.x, fl1.y);
    ctx.lineTo(fl2.x, fl2.y);
    ctx.lineTo(fl3.x, fl3.y);
    ctx.lineTo(fl4.x, fl4.y);
    ctx.closePath();
    ctx.fillStyle = state.comp > 0.08 ? 'rgba(30, 41, 59, 0.50)' : 'rgba(15, 23, 42, 0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    const hl = (id) => state.selectedId === id;

    // 1. SIDE BRACE & OVER-CENTER DOWNLOCK (Forged I-Beam Links)
    const sbTop = [-116, -116, -10];
    const sbMid = [-60, -64, -5];
    const sbBot = [-23, -20, 0];
    drawForgedLink(sbTop, sbMid, 8.8, hl('sidebrace'));
    drawForgedLink(sbMid, sbBot, 8.8, hl('sidebrace'));
    // Secondary over-center lock link & tension strut
    drawForgedLink([-66, -108, -8], sbMid, 4.4, hl('sidebrace'));
    // Wing clevis bracket
    const pSbTop = project(sbTop[0], sbTop[1], sbTop[2]);
    ctx.save();
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = hl('sidebrace') ? '#38bdf8' : '#cbd5e1';
    ctx.lineWidth = 1.4;
    const brS = Math.max(7, 10 * pSbTop.s);
    ctx.fillRect(pSbTop.x - brS, pSbTop.y - brS * 0.75, brS * 2, brS * 1.5);
    ctx.strokeRect(pSbTop.x - brS, pSbTop.y - brS * 0.75, brS * 2, brS * 1.5);
    ctx.beginPath();
    ctx.arc(pSbTop.x, pSbTop.y, Math.max(2.5, 3.6 * pSbTop.s), 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.restore();

    // Glowing green downlock pin at knee joint
    const pMid = project(sbMid[0], sbMid[1], sbMid[2]);
    ctx.save();
    ctx.fillStyle = hl('sidebrace') ? '#f59e0b' : '#22c55e';
    ctx.beginPath();
    ctx.arc(pMid.x, pMid.y, Math.max(4, 5.5 * pMid.s), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();

    // 2. DUAL MAIN WHEELS & AXLE (Rear wheel first for 3D depth)
    const wheelRadius = 40;
    const wheelWidth = 22;
    const axleHalf = 42;
    const leftWheelFront = project(-axleHalf, axleY, 0).z < project(axleHalf, axleY, 0).z;
    const backX = leftWheelFront ? axleHalf : -axleHalf;
    const frontX = leftWheelFront ? -axleHalf : axleHalf;

    drawWheel(backX, axleY, wheelRadius, wheelWidth, hl('wheels'));
    drawLine3D([-axleHalf, axleY, 0], [axleHalf, axleY, 0], hl('wheels') ? '#38bdf8' : '#94a3b8', 11);

    // 3. INNER CHROME PISTON (SLIDING TUBE)
    const pistonGrad = makeCylGrad(0, (outerBotY + axleY) * 0.5, 15, [
      [0, '#475569'],
      [0.24, '#cbd5e1'],
      [0.44, '#ffffff'],
      [0.64, '#94a3b8'],
      [0.86, '#e2e8f0'],
      [1, '#334155']
    ]);
    // Lower exposed chrome piston (always solid mirror-chrome below the gland nut!)
    drawCylinderY(
      0,
      outerBotY + 3,
      axleY + 4,
      14.5,
      pistonGrad,
      hl('piston') ? '#38bdf8' : '#cbd5e1',
      0.99,
      '#64748b'
    );

    // 4. INTERNAL OLEO CHAMBERS (Machined Bore + Luminous Dry N2 + Emerald Oil + Metering Pin)
    const orificeY = outerTopY + 76;
    const oilTopLevel = orificeY - 8 - state.comp * 38;
    const gasTopY = outerTopY + 5;
    const n2BotY = Math.max(gasTopY + 14, oilTopLevel);

    if (state.xray) {
      // Dark machined steel bore backing inside the cutaway
      const boreGrad = makeCylGrad(0, (outerTopY + outerBotY) * 0.5, 17.5, [
        [0, '#091120'],
        [0.45, '#17253d'],
        [1, '#091120']
      ]);
      drawCylinderY(0, gasTopY - 1, outerBotY - 2, 17.4, boreGrad, null, 0.96);

      // 4A. LUMINOUS DRY NITROGEN GAS CHAMBER (Cylindrical radial pressure core + shimmer wisps!)
      const n2CylGrad = makeCylGrad(0, (gasTopY + n2BotY) * 0.5, 17, [
        [0, 'rgba(3, 105, 161, 0.86)'],
        [0.26, 'rgba(14, 165, 233, 0.90)'],
        [0.50, 'rgba(186, 230, 253, 0.96)'],
        [0.74, 'rgba(14, 165, 233, 0.90)'],
        [1, 'rgba(3, 105, 161, 0.86)']
      ]);
      drawCylinderY(0, gasTopY, n2BotY, 16.8, n2CylGrad, hl('nitrogen') ? '#7dd3fc' : 'rgba(125,211,252,0.55)', 0.95, 'rgba(56,189,248,0.85)');

      // Luminous internal nitrogen pressure glow & shimmering convection wisps
      const pN2Top = project(0, gasTopY, 0);
      const pN2Bot = project(0, n2BotY, 0);
      const pN2Mid = project(0, (gasTopY + n2BotY) * 0.5, 0);
      const n2W = Math.max(8, 16.2 * pN2Mid.s);
      const n2H = Math.max(10, pN2Bot.y - pN2Top.y);

      ctx.save();
      ctx.beginPath();
      ctx.rect(pN2Mid.x - n2W, pN2Top.y, n2W * 2, n2H);
      ctx.clip();

      // Bright pressurized core bloom
      const coreGlow = ctx.createRadialGradient(pN2Mid.x, pN2Mid.y, 1, pN2Mid.x, pN2Mid.y, Math.max(n2W * 1.4, n2H * 0.65));
      coreGlow.addColorStop(0, `rgba(240, 249, 255, ${(0.55 + state.comp * 0.32).toFixed(2)})`);
      coreGlow.addColorStop(0.45, `rgba(56, 189, 248, ${(0.35 + state.comp * 0.25).toFixed(2)})`);
      coreGlow.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(pN2Mid.x - n2W, pN2Top.y, n2W * 2, n2H);

      // Subtle animated pressurized gas wisps / plasma filaments
      const jitter = 0.45 + state.comp * 2.1;
      for (const g of state.gasWisps) {
        g.x += g.vx * dt * jitter;
        g.y += g.vy * dt * jitter;
        if (g.x < -0.68 || g.x > 0.68) g.vx *= -1;
        if (g.y < 0.08 || g.y > 0.92) g.vy *= -1;
        g.x = Math.max(-0.68, Math.min(0.68, g.x));
        g.y = Math.max(0.08, Math.min(0.92, g.y));

        const gx = pN2Mid.x + g.x * n2W * 0.95;
        const gy = pN2Top.y + g.y * n2H;
        const wr = Math.max(4, (6 + g.size * 7) * pN2Mid.s);
        const wGrad = ctx.createRadialGradient(gx, gy, 0.5, gx, gy, wr);
        wGrad.addColorStop(0, 'rgba(224, 242, 254, 0.42)');
        wGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = wGrad;
        ctx.beginPath();
        ctx.arc(gx, gy, wr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4B. EMERALD HYDRAULIC OIL CHAMBER (Below nitrogen meniscus down to piston base)
      const oilBotY = Math.min(outerBotY - 2, axleY - 16);
      const oilCylGrad = makeCylGrad(0, (n2BotY + oilBotY) * 0.5, 16, [
        [0, 'rgba(21, 128, 61, 0.88)'],
        [0.30, 'rgba(34, 197, 94, 0.90)'],
        [0.52, 'rgba(134, 239, 172, 0.94)'],
        [0.76, 'rgba(22, 163, 74, 0.88)'],
        [1, 'rgba(20, 83, 45, 0.90)']
      ]);
      drawCylinderY(0, n2BotY, oilBotY, 16.5, oilCylGrad, '#4ade80', 0.94, 'rgba(74, 222, 128, 0.92)');

      // Crisp illuminated gas-oil interface meniscus ring
      ctx.save();
      const rMen = Math.max(2, 16.5 * pN2Bot.s);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(pN2Bot.x, pN2Bot.y, rMen, Math.max(1.5, rMen * capRatio()), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 4C. MACHINED ORIFICE BULKHEAD PLATE & TAPERED METERING PIN
      const pOrifL = project(-17.4, orificeY, 0);
      const pOrifR = project(17.4, orificeY, 0);
      const pGapL = project(-4.6, orificeY, 0);
      const pGapR = project(4.6, orificeY, 0);
      const orifThick = Math.max(3.5, 6.2 * pOrifL.s);

      ctx.save();
      ctx.strokeStyle = hl('orifice') ? '#f59e0b' : '#cbd5e1';
      ctx.lineWidth = orifThick;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(pOrifL.x, pOrifL.y);
      ctx.lineTo(pGapL.x, pGapL.y);
      ctx.moveTo(pGapR.x, pGapR.y);
      ctx.lineTo(pOrifR.x, pOrifR.y);
      ctx.stroke();

      // Bright top bevel on orifice plate
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = Math.max(1, orifThick * 0.25);
      ctx.beginPath();
      ctx.moveTo(pOrifL.x, pOrifL.y - orifThick * 0.35);
      ctx.lineTo(pGapL.x, pGapL.y - orifThick * 0.35);
      ctx.moveTo(pGapR.x, pGapR.y - orifThick * 0.35);
      ctx.lineTo(pOrifR.x, pOrifR.y - orifThick * 0.35);
      ctx.stroke();

      // Machined Tapered Steel Metering Pin rising from piston head through orifice throat
      const pinBaseY = Math.min(outerBotY - 3, axleY - 22);
      const pinTipY = pinBaseY - 82;
      const pTip = project(0, pinTipY, 0);
      const pBL = project(-4.4, pinBaseY, 0);
      const pBR = project(4.4, pinBaseY, 0);
      const pinGrad = ctx.createLinearGradient(pBL.x, 0, pBR.x, 0);
      pinGrad.addColorStop(0, '#475569');
      pinGrad.addColorStop(0.45, hl('orifice') ? '#fde047' : '#f8fafc');
      pinGrad.addColorStop(1, '#334155');
      ctx.beginPath();
      ctx.moveTo(pTip.x, pTip.y);
      ctx.lineTo(pBR.x, pBR.y);
      ctx.lineTo(pBL.x, pBL.y);
      ctx.closePath();
      ctx.fillStyle = pinGrad;
      ctx.fill();
      ctx.strokeStyle = hl('orifice') ? '#f59e0b' : '#94a3b8';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // 4D. Animated Hydraulic Oil Bubbles Squeezing Through Orifice + SHOCK → HEAT Thermal Bloom
      const flowDir = state.vel >= -0.02 ? -1 : 1;
      const flowSpeed = 0.22 + Math.abs(state.vel) * 2.3;
      ctx.save();
      for (const b of state.oilBubbles) {
        b.y += flowDir * flowSpeed * b.speed * dt;
        if (b.y < 0) b.y = 1;
        if (b.y > 1) b.y = 0;
        const wy = n2BotY + b.y * Math.max(18, oilBotY - n2BotY);
        const distOrif = Math.abs(wy - orificeY);
        const squeeze = distOrif < 18 ? 0.22 + (distOrif / 18) * 0.78 : 1.0;
        const bp = project(b.x * 8.5 * squeeze, wy, 0);
        const isHot = distOrif < 22 && state.heatGlow > 0.12;
        ctx.fillStyle = isHot
          ? `rgba(251, 146, 60, ${(0.55 + state.heatGlow * 0.45).toFixed(2)})`
          : 'rgba(220, 252, 231, 0.82)';
        ctx.beginPath();
        ctx.arc(bp.x, bp.y, Math.max(1.1, b.r * bp.s * 0.78), 0, Math.PI * 2);
        ctx.fill();
      }

      if (state.heatGlow > 0.08) {
        const pOrif = project(0, orificeY, 0);
        const rad = (24 + state.heatGlow * 24) * pOrif.s;
        const grad = ctx.createRadialGradient(pOrif.x, pOrif.y, 2, pOrif.x, pOrif.y, rad);
        grad.addColorStop(0, `rgba(251, 146, 60, ${(0.88 * state.heatGlow).toFixed(2)})`);
        grad.addColorStop(0.55, `rgba(239, 68, 68, ${(0.45 * state.heatGlow).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pOrif.x, pOrif.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4E. Machined Cutaway Outer Barrel Walls & Gland Nut
      drawCutawayBarrelShell(outerTopY, outerBotY, hl('trunnion') || hl('orifice'));
    } else {
      // SOLID EXTERIOR AVIATION WHITE / TITANIUM BARREL MODE
      const solidGrad = makeCylGrad(0, (outerTopY + outerBotY) * 0.5, 23, [
        [0, '#64748b'],
        [0.25, '#e2e8f0'],
        [0.46, '#ffffff'],
        [0.75, '#cbd5e1'],
        [1, '#475569']
      ]);
      drawCylinderY(0, outerTopY, outerBotY, 23, solidGrad, hl('trunnion') ? '#38bdf8' : '#94a3b8', 0.99, '#cbd5e1');

      // Aviation yellow/black servicing placard on exterior barrel
      const pPlac = project(0, outerTopY + 46, 23);
      if (pPlac.z < 20) {
        const pw = Math.max(10, 16 * pPlac.s);
        const ph = Math.max(6, 9 * pPlac.s);
        ctx.save();
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.fillRect(pPlac.x - pw / 2, pPlac.y - ph / 2, pw, ph);
        ctx.strokeRect(pPlac.x - pw / 2, pPlac.y - ph / 2, pw, ph);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(pPlac.x - pw * 0.35, pPlac.y - ph * 0.15, pw * 0.7, ph * 0.22);
        ctx.restore();
      }

      // Lower gland collar
      const glandGrad = makeCylGrad(0, outerBotY, 25, [
        [0, '#334155'],
        [0.45, '#e2e8f0'],
        [1, '#1e293b']
      ]);
      drawCylinderY(0, outerBotY - 6, outerBotY + 6, 24.5, glandGrad, '#94a3b8', 0.99, '#475569');
    }

    // 5. FORGED UPPER TRUNNION ARCH & BRASS MS28889 CHARGING VALVE
    drawTrunnionAndChargingValve(outerTopY, hl('trunnion'), hl('nitrogen'));

    // 6. ARTICULATING MACHINED TORQUE LINKS (Scissor Links in front +Z)
    const tTop = [0, torqueTopY, 20];
    const tApex = [0, apexY, 20 + apexZ];
    const tBot = [0, torqueBotY, 17];
    drawForgedLink(tTop, tApex, 7.6, hl('torque'));
    drawForgedLink(tApex, tBot, 7.6, hl('torque'));

    [tTop, tApex, tBot].forEach((pt, idx) => {
      const pp = project(pt[0], pt[1], pt[2]);
      ctx.save();
      ctx.fillStyle = idx === 1 ? (hl('torque') ? '#f59e0b' : '#38bdf8') : '#475569';
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, Math.max(3.4, 4.8 * pp.s), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    });

    // Front wheel drawn last for crisp 3D depth sorting
    drawWheel(frontX, axleY, wheelRadius, wheelWidth, hl('wheels'));

    // 7. CLEAN TECHNICAL CALLOUTS (Matches Reference Blueprint)
    if (state.showLabels) {
      const calloutItems = [];
      if (state.xray) {
        calloutItems.push({
          worldPos: [6, outerTopY - 26, 0],
          label: 'HIGH-PRESSURE CHARGING VALVE',
          sub: 'MS28889 Schrader N₂ Port',
          color: '#f59e0b',
          side: 1
        });
        calloutItems.push({
          worldPos: [17, (gasTopY + n2BotY) * 0.5, 0],
          label: 'DRY NITROGEN CHAMBER',
          sub: `${n2Psi} PSI Compressed · Pneumatic Spring`,
          color: '#38bdf8',
          side: 1
        });
        calloutItems.push({
          worldPos: [17, orificeY, 0],
          label: 'ORIFICE · OIL DAMPING',
          sub: state.heatGlow > 0.15 ? 'SHOCK → HEAT 🔥' : 'Metering Pin Flow',
          color: state.heatGlow > 0.15 ? '#f97316' : '#22c55e',
          side: 1
        });
      } else {
        calloutItems.push({
          worldPos: [6, outerTopY - 26, 0],
          label: 'HIGH-PRESSURE CHARGING VALVE',
          sub: 'MS28889 Schrader N₂ Port',
          color: '#f59e0b',
          side: 1
        });
      }
      calloutItems.push({
        worldPos: sbMid,
        label: 'SIDE BRACE · LOCKED',
        sub: 'Downlock Over-Center',
        color: '#22c55e',
        side: -1
      });
      calloutItems.push({
        worldPos: tApex,
        label: 'TORQUE LINKS',
        sub: `Knee Angle: ${kneeDeg}°`,
        color: '#38bdf8',
        side: -1
      });
      drawCallouts(calloutItems);
    }

    rafId = requestAnimationFrame(tick);
  }

  rafId = requestAnimationFrame(tick);
}
