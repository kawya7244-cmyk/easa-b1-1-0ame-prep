// Phase 2C-1: Interactive 3D Cutaway Oleo-Pneumatic Shock Strut (ATA 32 / EASA M11)

let rafId = null;
let resizeHandler = null;

const COMPONENTS = [
  {
    id: 'trunnion',
    num: 1,
    name: 'Trunnion & Wing Beam',
    badge: 'Structural Mount',
    desc: 'Heavy forged steel/titanium pivot axis anchoring the main landing gear leg to the rear wing spar and gear beam. Transfers vertical landing loads and side/drag loads into primary wing structure.',
    trap: 'During 10-year / 20,000-cycle overhauls, trunnion pins and lugs undergo fluorescent MPI / Eddy Current NDT for fatigue cracks.'
  },
  {
    id: 'nitrogen',
    num: 2,
    name: 'Nitrogen Gas Chamber',
    badge: 'NITROGEN = SPRING',
    desc: 'Compressed dry nitrogen above the hydraulic oil acts as the pneumatic spring supporting static aircraft weight during taxi and smoothly re-extending the strut after touchdown.',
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
    desc: 'Hard-chrome-plated inner cylinder sliding telescopically inside the outer barrel. Dynamic seals and scraper rings retain high-pressure fluid/nitrogen while wiping runway grit off the chrome.',
    trap: 'Servicing Rule: Always check chrome extension ("X" dimension) against the AMM pressure/extension chart. To service fluid, fully deflate the strut first, fill oil, then charge nitrogen to chart pressure.'
  },
  {
    id: 'torque',
    num: 5,
    name: 'Torque Links (Scissor Links)',
    badge: 'Wheel Alignment',
    desc: 'Upper and lower hinged links connecting the outer barrel to the lower sliding piston. They permit vertical telescoping while preventing the inner cylinder and main wheels from rotating out of alignment.',
    trap: 'A shimmy damper is often mounted at the torque-link apex to suppress rapid lateral wheel oscillation during high-speed rollouts.'
  },
  {
    id: 'sidebrace',
    num: 6,
    name: 'Side Brace & Downlock',
    badge: 'SIDE BRACE · LOCKED',
    desc: 'Diagonal folding strut resisting lateral cornering and crosswind side loads. An over-center lock link with dual tension springs holds the leg rigidly locked down until hydraulically unlocked for retraction.',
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

  // Simulation state
  const state = {
    yaw: -0.34,         // horizontal orbit angle (rad)
    pitch: 0.10,        // vertical tilt (rad)
    zoom: 1.0,
    xray: true,         // true = cutaway showing green oil + blue N2
    showLabels: true,
    selectedId: 'orifice',
    // Physics variables (compression: 0 = fully extended in flight, 1 = max bottomed touchdown)
    comp: 0.52,         // current compression
    targetComp: 0.52,   // slider target when not in touchdown sim
    vel: 0,             // stroke velocity (comp/sec)
    simulatingDrop: false,
    dropTimer: 0,
    heatGlow: 0,        // 0..1 thermal glow at orifice
    wheelSpin: 0,       // tire rotation angle
    oilBubbles: Array.from({ length: 28 }, (_, i) => ({
      x: (Math.random() - 0.5) * 1.4,
      y: Math.random(),
      speed: 0.4 + Math.random() * 0.9,
      r: 1.6 + Math.random() * 2.2,
      phase: i * 0.7
    })),
    gasDots: Array.from({ length: 22 }, () => ({
      x: (Math.random() - 0.5) * 1.5,
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8
    }))
  };

  container.innerHTML = `
    <div class="card">
      <div class="card-title">
        <span>🛞 3D Oleo-Pneumatic Landing Gear Cutaway (ATA 32)</span>
        <span class="stat-pill">M11 · Drag to Orbit</span>
      </div>

      <div class="canvas3d-wrap oleo-stage-wrap" id="oleo-canvas-wrap">
        <canvas id="oleo-canvas"></canvas>
        <div class="hud-overlay">
          <span class="hud-chip" id="oleo-hud-mode">🔍 X-Ray Cutaway · Static Load</span>
          <span class="hud-chip" id="oleo-hud-heat">🔥 Damping: Idle</span>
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
          <div class="gauge-num" id="g-n2" style="color:#38bdf8;">583 PSI</div>
        </div>
        <div class="gauge-box">
          <div class="gauge-lbl">Orifice Heat Damping</div>
          <div class="gauge-num" id="g-heat" style="color:#f59e0b;">0 kW</div>
        </div>
        <div class="gauge-box">
          <div class="gauge-lbl">Torque Link Angle</div>
          <div class="gauge-num" id="g-angle" style="color:#22c55e;">109°</div>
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

  container.querySelector('#oleo-drop-btn').addEventListener('click', () => {
    // Launch realistic damped touchdown from extended air state
    state.comp = 0.0;
    state.targetComp = 0.55;
    state.vel = 3.15; // rapid upward stroke on runway impact
    state.simulatingDrop = true;
    state.dropTimer = 0;
    state.heatGlow = 1.0;
    state.selectedId = 'orifice';
    renderInspector();
  });

  const xrayBtn = container.querySelector('#oleo-xray-btn');
  xrayBtn.addEventListener('click', () => {
    state.xray = !state.xray;
    xrayBtn.textContent = state.xray ? '🔍 Cutaway: ON' : '🛡️ Exterior: Solid';
  });

  const labelsBtn = container.querySelector('#oleo-labels-btn');
  labelsBtn.addEventListener('click', () => {
    state.showLabels = !state.showLabels;
    labelsBtn.textContent = state.showLabels ? '🏷️ Callouts: ON' : '🏷️ Callouts: OFF';
  });

  container.querySelector('#oleo-reset-cam').addEventListener('click', () => {
    state.yaw = -0.34;
    state.pitch = 0.10;
    state.zoom = 1.0;
  });

  // Pointer / Touch Drag-to-Orbit
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    state.yaw += dx * 0.011;
    state.pitch = Math.max(-0.55, Math.min(0.55, state.pitch + dy * 0.008));
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Canvas DPI Resize
  let W = 600;
  let H = 400;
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

  // 3D Projection Helper (world units centered at strut midpoint)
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

    const fov = 560;
    const camDist = 470 / state.zoom;
    const scale = fov / Math.max(120, camDist + z2);
    const baseScale = Math.min(W, H) / 390;

    return {
      x: W * 0.52 + x1 * scale * baseScale,
      y: H * 0.49 + y2 * scale * baseScale,
      z: z2,
      s: scale * baseScale
    };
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

  function drawCylinderY(cx, yTop, yBot, rad, fillStyle, strokeStyle, alpha = 1) {
    const ptTop = project(cx, yTop, 0);
    const ptBot = project(cx, yBot, 0);
    const rTop = rad * ptTop.s;
    const rBot = rad * ptBot.s;
    const ellipY = Math.max(2, Math.abs(Math.sin(state.pitch)) * 0.45 + 0.14);

    ctx.save();
    ctx.globalAlpha = alpha;
    // Body quad
    ctx.beginPath();
    ctx.moveTo(ptTop.x - rTop, ptTop.y);
    ctx.lineTo(ptTop.x + rTop, ptTop.y);
    ctx.lineTo(ptBot.x + rBot, ptBot.y);
    ctx.lineTo(ptBot.x - rBot, ptBot.y);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();

    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Top & bottom caps
    ctx.beginPath();
    ctx.ellipse(ptTop.x, ptTop.y, rTop, rTop * ellipY, 0, 0, Math.PI * 2);
    ctx.fillStyle = fillStyle;
    ctx.fill();
    if (strokeStyle) ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(ptBot.x, ptBot.y, rBot, rBot * ellipY, 0, 0, Math.PI * 2);
    ctx.fill();
    if (strokeStyle) ctx.stroke();
    ctx.restore();
  }

  // Draw a 3D wheel at X offset along the axle (axle lies along Z or X depending on orientation;
  // here wheels are left/right along X-axis so side view & front view both look awesome!)
  function drawWheel(xCenter, yCenter, wheelRadius, wheelWidth, highlight) {
    const slices = 14;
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

    // Tread segments sorted back-to-front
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
      const shade = q.i % 2 === 0 ? '#1e293b' : '#263449';
      ctx.fillStyle = shade;
      ctx.fill();
      ctx.strokeStyle = highlight ? 'rgba(56,189,248,0.65)' : 'rgba(148,163,184,0.22)';
      ctx.lineWidth = highlight ? 1.3 : 0.7;
      ctx.stroke();
    }

    // Determine which sidewall faces camera
    const cL = project(xCenter - halfW, yCenter, 0);
    const cR = project(xCenter + halfW, yCenter, 0);
    const frontOuter = cL.z < cR.z ? ptsOuterL : ptsOuterR;
    const frontRim = cL.z < cR.z ? ptsRimL : ptsRimR;
    const frontCenter = cL.z < cR.z ? cL : cR;

    // Tire sidewall
    ctx.beginPath();
    frontOuter.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = '#182234';
    ctx.fill();
    ctx.strokeStyle = highlight ? '#38bdf8' : '#475569';
    ctx.lineWidth = highlight ? 2 : 1.2;
    ctx.stroke();

    // Alloy hub & brake pack
    ctx.beginPath();
    frontRim.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = '#94a3b8';
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Hub bolts
    ctx.beginPath();
    ctx.arc(frontCenter.x, frontCenter.y, Math.max(3, 7 * frontCenter.s), 0, Math.PI * 2);
    ctx.fillStyle = '#334155';
    ctx.fill();
  }

  function drawCallout(worldPos, label, sub, color, side = 1) {
    const p = project(worldPos[0], worldPos[1], worldPos[2]);
    const tx = Math.max(8, Math.min(W - 148, p.x + side * 66));
    const ty = Math.max(46, Math.min(H - 34, p.y - 6));

    ctx.save();
    // Leader line
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(side > 0 ? tx : tx + 136, ty + 10);
    ctx.stroke();

    // Anchor dot
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Pill box
    const boxW = 138;
    const boxH = sub ? 30 : 20;
    ctx.fillStyle = 'rgba(8, 15, 29, 0.88)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(tx, ty - 4, boxW, boxH, 7);
    } else {
      ctx.rect(tx, ty - 4, boxW, boxH);
    }
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.fillText(label, tx + 7, ty + 8);
    if (sub) {
      ctx.fillStyle = color;
      ctx.font = '700 9.5px system-ui, sans-serif';
      ctx.fillText(sub, tx + 7, ty + 20);
    }
    ctx.restore();
  }

  let lastTs = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    // Update physics
    if (state.simulatingDrop) {
      state.dropTimer += dt;
      // Critically damped spring-damper settling to static 0.55 (realistic oleo behavior!)
      const staticTarget = 0.55;
      const k = 26.0; // Nitrogen gas spring stiffness
      // Asymmetric damping: high damping on compression, extra snubber damping on rebound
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

      // Spin wheels briskly at touchdown then slow down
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
      // Smoothly ease toward slider target
      const diff = state.targetComp - state.comp;
      state.vel = diff * 9.0;
      state.comp += state.vel * dt;
      if (Math.abs(state.vel) > 0.06) {
        state.heatGlow = Math.min(1, state.heatGlow + Math.abs(state.vel) * dt * 2.2);
      } else {
        state.heatGlow = Math.max(0, state.heatGlow - dt * 0.95);
      }
    }

    // Update Telemetry Gauges
    const strokePct = Math.round(state.comp * 100);
    const chromeMm = Math.round(420 - state.comp * 335); // 420 mm extended -> 85 mm max compressed
    // Boyle's Law: P = P0 * (V0 / V_curr), V_curr shrinks as strut compresses
    const volRatio = 1 / Math.max(0.19, 1 - state.comp * 0.81);
    const n2Psi = Math.round(280 * volRatio);
    const dampingKw = Math.round(Math.abs(state.vel) * 145 + state.heatGlow * 28);

    // Torque link geometry (2-link inverse kinematics)
    const outerTopY = -125;
    const outerBotY = 18;
    const strokeTravel = 76; // world units of piston travel
    const axleY = 112 - state.comp * strokeTravel;
    const torqueTopY = outerBotY - 12;
    const torqueBotY = axleY - 16;
    const linkLen = 54;
    const vertSpan = Math.max(16, Math.min(linkLen * 1.96, torqueBotY - torqueTopY));
    const halfSpan = vertSpan / 2;
    const apexZ = Math.sqrt(Math.max(4, linkLen * linkLen - halfSpan * halfSpan));
    const apexY = (torqueTopY + torqueBotY) / 2;
    const kneeDeg = Math.round((2 * Math.asin(Math.min(1, halfSpan / linkLen))) * (180 / Math.PI));

    // Update DOM telemetry smoothly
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
    hudMode.textContent = `${state.xray ? '🔍 X-Ray Cutaway' : '🛡️ Solid Exterior'} · ${phaseTxt}`;
    hudHeat.textContent = state.heatGlow > 0.15
      ? `🔥 SHOCK → HEAT (${dampingKw} kW)`
      : '❄️ Orifice: Equilibrium';

    // --- DRAW 3D SCENE ---
    ctx.clearRect(0, 0, W, H);

    // Subtle hangar floor / runway deck plane when wheels approach ground
    const floorY = axleY + 42;
    ctx.save();
    const fl1 = project(-130, floorY, -85);
    const fl2 = project(130, floorY, -85);
    const fl3 = project(130, floorY, 85);
    const fl4 = project(-130, floorY, 85);
    ctx.beginPath();
    ctx.moveTo(fl1.x, fl1.y);
    ctx.lineTo(fl2.x, fl2.y);
    ctx.lineTo(fl3.x, fl3.y);
    ctx.lineTo(fl4.x, fl4.y);
    ctx.closePath();
    ctx.fillStyle = state.comp > 0.08 ? 'rgba(30, 41, 59, 0.55)' : 'rgba(15, 23, 42, 0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    const hl = (id) => state.selectedId === id;

    // 1. TRUNNION & UPPER WING BEAM MOUNT
    drawLine3D([-42, -134, 0], [42, -134, 0], hl('trunnion') ? '#38bdf8' : '#94a3b8', 11);
    drawCylinderY(0, -142, -120, 26, hl('trunnion') ? '#1e40af' : '#334155', hl('trunnion') ? '#38bdf8' : '#64748b', 0.95);

    // 2. SIDE BRACE & DOWNLOCK (Diagonal strut from wing anchor to outer cylinder lug)
    const sbTop = [-115, -122, -14];
    const sbMid = [-60, -68, -7];
    const sbBot = [-20, -24, 0];
    const sbColor = hl('sidebrace') ? '#38bdf8' : '#cbd5e1';
    drawLine3D(sbTop, sbMid, sbColor, 8.5);
    drawLine3D(sbMid, sbBot, sbColor, 8.5);
    // Lock link & tension springs
    drawLine3D([-66, -112, -10], sbMid, hl('sidebrace') ? '#f59e0b' : '#94a3b8', 3.5);
    const pMid = project(sbMid[0], sbMid[1], sbMid[2]);
    ctx.save();
    ctx.fillStyle = hl('sidebrace') ? '#f59e0b' : '#22c55e';
    ctx.beginPath();
    ctx.arc(pMid.x, pMid.y, Math.max(4, 5.5 * pMid.s), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Upper side-brace wing bracket
    const pSbTop = project(sbTop[0], sbTop[1], sbTop[2]);
    ctx.save();
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = sbColor;
    ctx.lineWidth = 1.4;
    ctx.fillRect(pSbTop.x - 10, pSbTop.y - 8, 20, 14);
    ctx.strokeRect(pSbTop.x - 10, pSbTop.y - 8, 20, 14);
    ctx.restore();

    // 3. DUAL MAIN WHEELS & AXLE (draw rear wheel first based on yaw)
    const wheelRadius = 40;
    const wheelWidth = 22;
    const axleHalf = 42;
    const leftWheelFront = project(-axleHalf, axleY, 0).z < project(axleHalf, axleY, 0).z;
    const backX = leftWheelFront ? axleHalf : -axleHalf;
    const frontX = leftWheelFront ? -axleHalf : axleHalf;

    drawWheel(backX, axleY, wheelRadius, wheelWidth, hl('wheels'));
    // Axle beam & bogie fork
    drawLine3D([-axleHalf, axleY, 0], [axleHalf, axleY, 0], hl('wheels') ? '#38bdf8' : '#94a3b8', 11);

    // 4. INNER CHROME PISTON (SLIDING TUBE)
    const pistonTopY = axleY - 122; // slides up inside outer cylinder
    const pistonGrad = ctx.createLinearGradient(W * 0.44, 0, W * 0.58, 0);
    pistonGrad.addColorStop(0, '#94a3b8');
    pistonGrad.addColorStop(0.45, '#f8fafc');
    pistonGrad.addColorStop(0.75, '#cbd5e1');
    pistonGrad.addColorStop(1, '#64748b');
    drawCylinderY(
      0,
      Math.max(outerTopY + 18, pistonTopY),
      axleY + 4,
      14.5,
      pistonGrad,
      hl('piston') ? '#38bdf8' : '#e2e8f0',
      state.xray ? 0.42 : 0.98
    );

    // 5. INTERNAL OLEO CHAMBERS (Visible in X-Ray Cutaway Mode!)
    const orificeY = outerTopY + 62; // fixed orifice plate inside outer cylinder
    const oilTopLevel = orificeY - 8 - state.comp * 38; // oil rises into upper chamber as piston compresses!
    const gasTopY = outerTopY + 8;

    if (state.xray) {
      // 5A. UPPER NITROGEN CHAMBER (Blue compressed spring gas)
      const n2Alpha = 0.45 + state.comp * 0.38;
      const n2Fill = hl('nitrogen') ? 'rgba(56, 189, 248, 0.85)' : `rgba(56, 189, 248, ${n2Alpha.toFixed(2)})`;
      drawCylinderY(0, gasTopY, Math.max(gasTopY + 12, oilTopLevel), 16.5, n2Fill, '#7dd3fc', 0.9);

      // Animated Nitrogen gas particles vibrating faster as pressure increases!
      const n2Span = Math.max(10, oilTopLevel - gasTopY);
      const jitter = 0.5 + state.comp * 2.2;
      ctx.save();
      ctx.fillStyle = '#e0f2fe';
      for (const g of state.gasDots) {
        g.x += g.vx * dt * jitter;
        g.y += g.vy * dt * jitter;
        if (g.x < -0.75 || g.x > 0.75) g.vx *= -1;
        if (g.y < 0.05 || g.y > 0.95) g.vy *= -1;
        g.x = Math.max(-0.75, Math.min(0.75, g.x));
        g.y = Math.max(0.05, Math.min(0.95, g.y));
        const gp = project(g.x * 13, gasTopY + g.y * n2Span, 0);
        ctx.beginPath();
        ctx.arc(gp.x, gp.y, Math.max(1.2, 2.0 * gp.s), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 5B. HYDRAULIC OIL CHAMBER (Emerald green fluid below nitrogen down into inner piston)
      const oilBotY = axleY - 14;
      const oilFill = hl('orifice') ? 'rgba(34, 197, 94, 0.82)' : 'rgba(22, 163, 74, 0.76)';
      drawCylinderY(0, Math.max(gasTopY + 12, oilTopLevel), oilBotY, 13.0, oilFill, '#4ade80', 0.92);

      // 5C. ORIFICE PLATE & TAPERED METERING PIN
      const pOrifL = project(-17, orificeY, 0);
      const pOrifR = project(17, orificeY, 0);
      const pGapL = project(-4.5, orificeY, 0);
      const pGapR = project(4.5, orificeY, 0);
      ctx.save();
      ctx.strokeStyle = hl('orifice') ? '#f59e0b' : '#f8fafc';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(pOrifL.x, pOrifL.y);
      ctx.lineTo(pGapL.x, pGapL.y);
      ctx.moveTo(pGapR.x, pGapR.y);
      ctx.lineTo(pOrifR.x, pOrifR.y);
      ctx.stroke();

      // Tapered Metering Pin rising from bottom of inner piston up through orifice
      const pinBaseY = axleY - 18;
      const pinTipY = pinBaseY - 96;
      const pTip = project(0, pinTipY, 0);
      const pBL = project(-4.2, pinBaseY, 0);
      const pBR = project(4.2, pinBaseY, 0);
      ctx.beginPath();
      ctx.moveTo(pTip.x, pTip.y);
      ctx.lineTo(pBR.x, pBR.y);
      ctx.lineTo(pBL.x, pBL.y);
      ctx.closePath();
      ctx.fillStyle = hl('orifice') ? '#fbbf24' : '#e2e8f0';
      ctx.fill();
      ctx.restore();

      // 5D. Animated Oil Flow Particles through the Orifice + SHOCK → HEAT Glow!
      const flowDir = state.vel >= -0.02 ? -1 : 1; // upward on compression, downward on rebound
      const flowSpeed = 0.22 + Math.abs(state.vel) * 2.2;
      ctx.save();
      for (const b of state.oilBubbles) {
        b.y += flowDir * flowSpeed * b.speed * dt;
        if (b.y < 0) b.y = 1;
        if (b.y > 1) b.y = 0;
        const wy = oilTopLevel + b.y * Math.max(20, oilBotY - oilTopLevel);
        // Squeeze bubbles tightly inward as they pass the orifice neck!
        const distOrif = Math.abs(wy - orificeY);
        const squeeze = distOrif < 18 ? 0.25 + (distOrif / 18) * 0.75 : 1.0;
        const bp = project(b.x * 8 * squeeze, wy, 0);
        const isHot = distOrif < 22 && state.heatGlow > 0.12;
        ctx.fillStyle = isHot
          ? `rgba(251, 146, 60, ${0.55 + state.heatGlow * 0.45})`
          : 'rgba(187, 247, 208, 0.78)';
        ctx.beginPath();
        ctx.arc(bp.x, bp.y, Math.max(1.2, b.r * bp.s * 0.85), 0, Math.PI * 2);
        ctx.fill();
      }

      // Thermal glow halo at the orifice when damping shock energy into heat
      if (state.heatGlow > 0.08) {
        const pOrif = project(0, orificeY, 0);
        const rad = (24 + state.heatGlow * 22) * pOrif.s;
        const grad = ctx.createRadialGradient(pOrif.x, pOrif.y, 2, pOrif.x, pOrif.y, rad);
        grad.addColorStop(0, `rgba(251, 146, 60, ${(0.85 * state.heatGlow).toFixed(2)})`);
        grad.addColorStop(0.55, `rgba(239, 68, 68, ${(0.42 * state.heatGlow).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pOrif.x, pOrif.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. OUTER MAIN CYLINDER BARREL (Translucent glass in X-Ray mode, solid aviation white in Exterior mode)
    const barrelGrad = ctx.createLinearGradient(W * 0.42, 0, W * 0.60, 0);
    barrelGrad.addColorStop(0, '#cbd5e1');
    barrelGrad.addColorStop(0.45, '#f1f5f9');
    barrelGrad.addColorStop(1, '#94a3b8');
    drawCylinderY(
      0,
      outerTopY,
      outerBotY,
      20,
      barrelGrad,
      hl('trunnion') || hl('orifice') ? '#38bdf8' : '#cbd5e1',
      state.xray ? 0.22 : 0.94
    );

    // Lower gland seal collar
    drawCylinderY(0, outerBotY - 6, outerBotY + 5, 22, '#334155', '#64748b', 0.92);

    // 7. ARTICULATING TORQUE LINKS (Scissor Links in front +Z)
    const tTop = [0, torqueTopY, 19];
    const tApex = [0, apexY, 19 + apexZ];
    const tBot = [0, torqueBotY, 17];
    const tColor = hl('torque') ? '#38bdf8' : '#e2e8f0';
    drawLine3D(tTop, tApex, tColor, 7.5);
    drawLine3D(tApex, tBot, tColor, 7.5);
    // Pivot bolts
    [tTop, tApex, tBot].forEach((pt, idx) => {
      const pp = project(pt[0], pt[1], pt[2]);
      ctx.save();
      ctx.fillStyle = idx === 1 ? (hl('torque') ? '#f59e0b' : '#38bdf8') : '#475569';
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, Math.max(3.5, 4.8 * pp.s), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Front wheel drawn last for proper 3D depth sorting
    drawWheel(frontX, axleY, wheelRadius, wheelWidth, hl('wheels'));

    // 8. FLOATING LOCKWIRE-STYLE CALLOUT LABELS
    if (state.showLabels) {
      if (state.xray) {
        drawCallout([16, (gasTopY + oilTopLevel) / 2, 0], 'NITROGEN = SPRING', `${n2Psi} PSI Compressed`, '#38bdf8', 1);
        drawCallout(
          [16, orificeY, 0],
          'ORIFICE · OIL DAMPING',
          state.heatGlow > 0.15 ? 'SHOCK → HEAT 🔥' : 'Metering Pin Flow',
          state.heatGlow > 0.15 ? '#f97316' : '#22c55e',
          1
        );
      }
      drawCallout(tApex, 'TORQUE LINKS', `Knee Angle: ${kneeDeg}°`, '#38bdf8', 1);
      drawCallout(sbMid, 'SIDE BRACE · LOCKED', 'Downlock Over-Center', '#22c55e', -1);
    }

    rafId = requestAnimationFrame(tick);
  }

  rafId = requestAnimationFrame(tick);
}
