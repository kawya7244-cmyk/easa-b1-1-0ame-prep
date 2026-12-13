let raf3d = null;
let resizeObs = null;

const state3d = {
  yaw: 0.48,
  pitch: 0.24,
  zoom: 1.0,
  throttle: 55,
  explode: 0,
  nacelleMode: 0, // 0: Cutaway, 1: Translucent, 2: Core-Only
  spin: 0,
  dragging: false,
  lastX: 0,
  lastY: 0,
  particles: Array.from({ length: 42 }, (_, i) => ({
    x: -2.4 + (i / 42) * 4.8,
    r: (i % 2 === 0 ? 0.65 + (i % 5) * 0.08 : 0.18 + (i % 4) * 0.07),
    ang: (i * 1.7) % (Math.PI * 2),
    bypass: i % 2 === 0
  }))
};

const NACELLE_LABELS = ['Cutaway', 'Translucent', 'Core-Only'];

const STATIONS = {
  fan: '🌀 Station 1 — Bypass Fan (N1): 18 wide-chord titanium/composite blades generating ~80% of total thrust.',
  comp: '⚙️ Station 2 — LPC & HPC Compressors: Multi-stage axial rotor/stator pairs compress air up to 35:1 pressure ratio.',
  comb: '🔥 Station 3 — Annular Combustor: Continuous constant-pressure burning (Brayton cycle) with dilution cooling air.',
  turb: '⚡ Station 4 — HPT & LPT Turbines: Extract thermal/kinetic energy to drive HPC (N2) and Fan/LPC (N1) via concentric shafts.',
  nozz: '🚀 Station 5 — Core & Bypass Exhaust Nozzle: Accelerates hot gas and cold bypass stream to produce forward reaction thrust.'
};

export function stopLab3DLoop() {
  if (raf3d) {
    cancelAnimationFrame(raf3d);
    raf3d = null;
  }
  if (resizeObs) {
    resizeObs.disconnect();
    resizeObs = null;
  }
}

export function renderLab3D(container) {
  stopLab3DLoop();
  container.innerHTML = `
    <div class="card">
      <div class="card-title">
        <span>🧊 3D High-Bypass Turbofan (Zero-CDN Canvas 3D)</span>
        <span class="muted">Drag to orbit · Module 15</span>
      </div>

      <div class="canvas3d-wrap" id="c3d-wrap">
        <canvas id="turbofan-canvas"></canvas>
        <div class="hud-overlay">
          <span class="hud-chip" id="hud-n1">N1: 65% · Explode: 0%</span>
          <span class="hud-chip" id="hud-mode">Nacelle: Cutaway</span>
        </div>
      </div>

      <div class="control-group">
        <div class="control-label"><span>🎚️ 3D Throttle</span><span id="c3d-thr-lbl">${state3d.throttle}%</span></div>
        <input type="range" id="c3d-thr" min="0" max="100" value="${state3d.throttle}" />
      </div>

      <div class="control-group">
        <div class="control-label"><span>💥 Exploded View</span><span id="c3d-exp-lbl">${state3d.explode}%</span></div>
        <input type="range" id="c3d-exp" min="0" max="100" value="${state3d.explode}" />
      </div>

      <div class="pill-row" style="margin-bottom:10px;">
        <button class="btn btn-sm btn-primary" id="btn-nacelle">✂️ Nacelle: ${NACELLE_LABELS[state3d.nacelleMode]}</button>
        <button class="btn btn-sm" id="btn-view-iso">📐 Isometric</button>
        <button class="btn btn-sm" id="btn-view-front">🌀 Front Fan</button>
        <button class="btn btn-sm" id="btn-view-side">➡️ Side Profile</button>
      </div>

      <div class="pill-row">
        <button class="btn btn-sm" data-st="fan">🌀 Fan</button>
        <button class="btn btn-sm" data-st="comp">⚙️ Compressors</button>
        <button class="btn btn-sm" data-st="comb">🔥 Combustor</button>
        <button class="btn btn-sm" data-st="turb">⚡ Turbines</button>
        <button class="btn btn-sm" data-st="nozz">🚀 Exhaust</button>
      </div>
      <div class="info-banner" id="st-info">${STATIONS.fan}</div>
    </div>
  `;

  const wrap = container.querySelector('#c3d-wrap');
  const canvas = container.querySelector('#turbofan-canvas');
  const ctx = canvas.getContext('2d');
  const hudN1 = container.querySelector('#hud-n1');
  const hudMode = container.querySelector('#hud-mode');

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(260, wrap.clientWidth);
    const h = Math.max(260, wrap.clientHeight);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  if (typeof ResizeObserver !== 'undefined') {
    resizeObs = new ResizeObserver(resize);
    resizeObs.observe(wrap);
  }

  // Orbit pointer controls (mouse + 1-finger touch)
  const onDown = (e) => {
    state3d.dragging = true;
    const pt = e.touches ? e.touches[0] : e;
    state3d.lastX = pt.clientX;
    state3d.lastY = pt.clientY;
  };
  const onMove = (e) => {
    if (!state3d.dragging) return;
    const pt = e.touches ? e.touches[0] : e;
    const dx = pt.clientX - state3d.lastX;
    const dy = pt.clientY - state3d.lastY;
    state3d.lastX = pt.clientX;
    state3d.lastY = pt.clientY;
    state3d.yaw += dx * 0.0085;
    state3d.pitch = Math.max(-1.2, Math.min(1.2, state3d.pitch + dy * 0.0085));
  };
  const onUp = () => { state3d.dragging = false; };

  canvas.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  canvas.addEventListener('touchstart', onDown, { passive: true });
  canvas.addEventListener('touchmove', onMove, { passive: true });
  canvas.addEventListener('touchend', onUp);

  container.querySelector('#c3d-thr').addEventListener('input', (e) => {
    state3d.throttle = Number(e.target.value);
    container.querySelector('#c3d-thr-lbl').textContent = `${state3d.throttle}%`;
  });
  container.querySelector('#c3d-exp').addEventListener('input', (e) => {
    state3d.explode = Number(e.target.value);
    container.querySelector('#c3d-exp-lbl').textContent = `${state3d.explode}%`;
  });
  container.querySelector('#btn-nacelle').addEventListener('click', (e) => {
    state3d.nacelleMode = (state3d.nacelleMode + 1) % 3;
    const lbl = NACELLE_LABELS[state3d.nacelleMode];
    e.target.textContent = `✂️ Nacelle: ${lbl}`;
    hudMode.textContent = `Nacelle: ${lbl}`;
  });
  container.querySelector('#btn-view-iso').addEventListener('click', () => { state3d.yaw = 0.48; state3d.pitch = 0.24; });
  container.querySelector('#btn-view-front').addEventListener('click', () => { state3d.yaw = 1.48; state3d.pitch = 0.08; });
  container.querySelector('#btn-view-side').addEventListener('click', () => { state3d.yaw = 0.0; state3d.pitch = 0.04; });

  container.querySelectorAll('[data-st]').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelector('#st-info').textContent = STATIONS[btn.dataset.st];
    });
  });

  // 3D Projection Helper
  const project = (x, y, z, w, h) => {
    const cy = Math.cos(state3d.yaw), sy = Math.sin(state3d.yaw);
    const cp = Math.cos(state3d.pitch), sp = Math.sin(state3d.pitch);
    // Rotate Y (yaw)
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    // Rotate X (pitch)
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const dist = 5.4;
    const scale = (Math.min(w, h) * 0.85) / (dist + z2);
    return { sx: w / 2 + x1 * scale, sy: h / 2 + y2 * scale, z: z2, s: scale };
  };

  const addCylinderQuads = (quads, xA, xB, rA, rB, segs, color, alpha, cutaway) => {
    const step = (Math.PI * 2) / segs;
    for (let i = 0; i < segs; i++) {
      const a0 = i * step;
      const a1 = (i + 1) * step;
      if (cutaway && a0 > 0.15 && a0 < Math.PI * 0.95) continue;
      const p1 = [xA, Math.sin(a0) * rA, Math.cos(a0) * rA];
      const p2 = [xB, Math.sin(a0) * rB, Math.cos(a0) * rB];
      const p3 = [xB, Math.sin(a1) * rB, Math.cos(a1) * rB];
      const p4 = [xA, Math.sin(a1) * rA, Math.cos(a1) * rA];
      const shade = 0.65 + 0.35 * Math.cos(a0 - 0.8);
      quads.push({ pts: [p1, p2, p3, p4], color, alpha, shade });
    }
  };

  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const w = wrap.clientWidth || 320;
    const h = wrap.clientHeight || 360;
    ctx.clearRect(0, 0, w, h);

    const t = state3d.throttle / 100;
    const exp = (state3d.explode / 100) * 0.85;
    state3d.spin += (1.8 + t * 14) * dt;
    hudN1.textContent = `N1: ${Math.round(22 + t * 78)}% · Explode: ${state3d.explode}%`;

    const quads = [];
    // Concentric main shaft
    addCylinderQuads(quads, -1.4 - exp, 1.5 + exp, 0.08, 0.08, 10, [148, 163, 184], 1, false);

    // Fan spinner & hub
    const fanX = -1.35 - exp * 1.1;
    addCylinderQuads(quads, fanX - 0.32, fanX, 0.02, 0.24, 12, [245, 158, 11], 1, false);
    addCylinderQuads(quads, fanX, fanX + 0.22, 0.24, 0.28, 12, [100, 116, 139], 1, false);

    // 18 spinning fan blades
    for (let b = 0; b < 18; b++) {
      const a = state3d.spin + (b * Math.PI * 2) / 18;
      const a2 = a + 0.14;
      const p1 = [fanX + 0.02, Math.sin(a) * 0.24, Math.cos(a) * 0.24];
      const p2 = [fanX + 0.16, Math.sin(a2) * 0.24, Math.cos(a2) * 0.24];
      const p3 = [fanX + 0.12, Math.sin(a2) * 0.96, Math.cos(a2) * 0.96];
      const p4 = [fanX - 0.02, Math.sin(a) * 0.96, Math.cos(a) * 0.96];
      quads.push({ pts: [p1, p2, p3, p4], color: [186, 230, 253], alpha: 0.96, shade: 0.72 + 0.28 * Math.sin(a) });
    }

    // LPC / HPC Compressors
    const compX = -0.65 - exp * 0.35;
    addCylinderQuads(quads, compX, compX + 0.45, 0.48, 0.36, 16, [56, 189, 248], 0.92, false);
    addCylinderQuads(quads, compX + 0.48, compX + 0.95, 0.36, 0.30, 16, [96, 165, 250], 0.95, false);

    // Combustor (glows brighter with throttle)
    const combX = 0.38 + exp * 0.25;
    const glowG = Math.round(95 + t * 90);
    addCylinderQuads(quads, combX, combX + 0.50, 0.35, 0.35, 16, [249, glowG, 22], 0.96, false);

    // HPT & LPT Turbines
    const turbX = 0.98 + exp * 0.7;
    addCylinderQuads(quads, turbX, turbX + 0.45, 0.36, 0.46, 16, [239, 68, 68], 0.94, false);

    // Exhaust cone
    const nozX = 1.50 + exp * 1.15;
    addCylinderQuads(quads, nozX, nozX + 0.55, 0.42, 0.16, 14, [100, 116, 139], 0.92, false);

    // Outer Nacelle (Cutaway / Translucent / Core-Only)
    if (state3d.nacelleMode !== 2) {
      const cut = state3d.nacelleMode === 0;
      const alpha = state3d.nacelleMode === 1 ? 0.32 : 0.82;
      addCylinderQuads(quads, -1.65, -0.5, 1.02, 1.10, 22, [30, 58, 95], alpha, cut);
      addCylinderQuads(quads, -0.5, 1.05, 1.10, 0.88, 22, [51, 65, 85], alpha, cut);
    }

    // Project and Z-sort (Painter's algorithm)
    const projected = quads.map((q) => {
      const pts = q.pts.map(([x, y, z]) => project(x, y, z, w, h));
      const avgZ = (pts[0].z + pts[1].z + pts[2].z + pts[3].z) / 4;
      return { pts, avgZ, color: q.color, alpha: q.alpha, shade: q.shade };
    });
    projected.sort((a, b) => b.avgZ - a.avgZ);

    for (const q of projected) {
      const r = Math.min(255, Math.round(q.color[0] * q.shade));
      const g = Math.min(255, Math.round(q.color[1] * q.shade));
      const b = Math.min(255, Math.round(q.color[2] * q.shade));
      ctx.beginPath();
      ctx.moveTo(q.pts[0].sx, q.pts[0].sy);
      ctx.lineTo(q.pts[1].sx, q.pts[1].sy);
      ctx.lineTo(q.pts[2].sx, q.pts[2].sy);
      ctx.lineTo(q.pts[3].sx, q.pts[3].sy);
      ctx.closePath();
      ctx.fillStyle = `rgba(${r},${g},${b},${q.alpha})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(15,23,42,${q.alpha * 0.45})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // 3D Airflow Streak Particles
    const flowSpd = 0.8 + t * 5.2;
    for (const p of state3d.particles) {
      p.x += flowSpd * dt * (p.bypass ? 1.0 : 1.35);
      if (p.x > 2.4) p.x = -2.3;
      const y = Math.sin(p.ang) * p.r;
      const z = Math.cos(p.ang) * p.r;
      const a = project(p.x - 0.16, y, z, w, h);
      const b = project(p.x + 0.16, y, z, w, h);
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.strokeStyle = p.bypass ? 'rgba(56,189,248,0.75)' : (p.x > 0.3 ? 'rgba(251,146,60,0.88)' : 'rgba(250,204,21,0.75)');
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    raf3d = requestAnimationFrame(frame);
  };
  raf3d = requestAnimationFrame(frame);
}
