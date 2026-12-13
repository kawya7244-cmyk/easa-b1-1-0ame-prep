let jetRafId = null;
let jetState = { throttle: 35, flowOffset: 0, fanAngle: 0 };
let activeSubtab = 'cutaway';

export function stopHangar2DLoops() {
  if (jetRafId) {
    cancelAnimationFrame(jetRafId);
    jetRafId = null;
  }
}

export function renderHangar2D(container, onQuickExam) {
  stopHangar2DLoops();
  container.innerHTML = `
    <div class="subtabs" id="h2d-tabs">
      <button class="subtab-btn ${activeSubtab === 'cutaway' ? 'active' : ''}" data-sub="cutaway">✈️ Airliner Cutaway</button>
      <button class="subtab-btn ${activeSubtab === 'jet' ? 'active' : ''}" data-sub="jet">🔥 Jet Engine Lab</button>
      <button class="subtab-btn ${activeSubtab === 'wing' ? 'active' : ''}" data-sub="wing">🪽 Wind Tunnel</button>
      <button class="subtab-btn ${activeSubtab === 'cockpit' ? 'active' : ''}" data-sub="cockpit">🖥️ Glass Cockpit</button>
    </div>
    <div id="h2d-stage"></div>
  `;

  container.querySelectorAll('[data-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSubtab = btn.dataset.sub;
      renderHangar2D(container, onQuickExam);
    });
  });

  const stage = container.querySelector('#h2d-stage');
  if (activeSubtab === 'cutaway') mountCutaway(stage, onQuickExam);
  else if (activeSubtab === 'jet') mountJetLab(stage);
  else if (activeSubtab === 'wing') mountWindTunnel(stage);
  else mountCockpit(stage);
}

function mountCutaway(stage, onQuickExam) {
  const pins = {
    radome: { title: '📡 Weather Radar & Radome (ATA 34 / M05)', mod: 'M05', text: 'Fiberglass/quartz composite nose cone transparent to X-band RF waves. Lightning diverter strips route strikes aft.' },
    cockpit: { title: '🖥️ Flight Deck & EFIS (ATA 31 / M05)', mod: 'M05', text: 'Houses PFD, ND, EICAS/ECAM, MCDU/FMS, and ARINC 429 digital data buses.' },
    cabin: { title: '🫧 Pressurization & ECS (ATA 21 / M11)', mod: 'M11', text: 'Engine bleed air cooled by Air Cycle Machines (packs). Cabin altitude regulated by the aft Outflow Valve.' },
    wing: { title: '🪽 Wing Box & Integral Fuel (ATA 28 & 57 / M11)', mod: 'M11', text: 'Main spar box carries bending loads and acts as sealed integral Jet-A1 fuel tanks.' },
    engine: { title: '🔥 High-Bypass Turbofan (ATA 71–80 / M15)', mod: 'M15', text: 'Brayton cycle constant-pressure combustion. Bypass fan provides ~75–85% of total thrust.' },
    gear: { title: '🛞 Landing Gear Oleo Strut (ATA 32 / M11)', mod: 'M11', text: 'Hydraulic fluid through a metering orifice absorbs landing shock; compressed nitrogen supports static weight.' },
    apu: { title: '🔋 Auxiliary Power Unit (ATA 49 / M15)', mod: 'M15', text: 'Tail-cone gas turbine supplying ground 115V/400Hz electrical power and pneumatic bleed for main engine start.' }
  };

  stage.innerHTML = `
    <div class="card">
      <div class="card-title"><span>✈️ Interactive Airliner Systems Cutaway</span><span class="muted">Tap any pulsing emoji pin</span></div>
      <div class="svg-stage">
        <svg viewBox="0 0 680 280" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="fuseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#1e293b"/>
            </linearGradient>
          </defs>
          <!-- Fuselage -->
          <path d="M55,150 Q75,112 150,112 L530,112 Q590,112 635,138 L615,155 Q580,175 510,175 L130,175 Q70,175 55,150 Z" fill="url(#fuseGrad)" stroke="#38bdf8" stroke-width="2"/>
          <!-- Vertical Tail -->
          <path d="M510,112 L585,35 L622,35 L588,118 Z" fill="#1e3a5f" stroke="#38bdf8" stroke-width="2"/>
          <!-- Wing -->
          <path d="M265,158 L385,158 L440,225 L340,225 Z" fill="#0f2942" stroke="#38bdf8" stroke-width="2"/>
          <!-- Engine -->
          <rect x="295" y="182" width="76" height="34" rx="12" fill="#334155" stroke="#f59e0b" stroke-width="2"/>
          <!-- Gear -->
          <line x1="150" y1="175" x2="150" y2="215" stroke="#94a3b8" stroke-width="4"/>
          <circle cx="150" cy="222" r="10" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
          <line x1="355" y1="175" x2="355" y2="218" stroke="#94a3b8" stroke-width="5"/>
          <circle cx="345" cy="224" r="11" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
          <circle cx="366" cy="224" r="11" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
          <!-- Hotspots -->
          ${[
            ['radome', 74, 148, '📡'],
            ['cockpit', 124, 130, '🖥️'],
            ['cabin', 265, 135, '🫧'],
            ['wing', 380, 195, '🪽'],
            ['engine', 332, 198, '🔥'],
            ['gear', 150, 222, '🛞'],
            ['apu', 606, 142, '🔋']
          ].map(([k, x, y, ico]) => `
            <g class="hotspot" data-pin="${k}">
              <circle class="pulse" cx="${x}" cy="${y}" r="18" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="1.5"/>
              <circle cx="${x}" cy="${y}" r="13" fill="#0b1220" stroke="#38bdf8" stroke-width="1.5"/>
              <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14">${ico}</text>
            </g>
          `).join('')}
        </svg>
      </div>
      <div class="info-banner" id="pin-info">
        <strong>📡 Select a system pin above</strong> to inspect ATA chapters and B1.1 exam facts.
      </div>
    </div>
  `;

  stage.querySelectorAll('[data-pin]').forEach((el) => {
    el.addEventListener('click', () => {
      const p = pins[el.dataset.pin];
      stage.querySelector('#pin-info').innerHTML = `
        <strong>${p.title}</strong><br/>
        <span>${p.text}</span>
        <div style="margin-top:8px;">
          <button class="btn btn-sm btn-primary" id="pin-quiz-btn">🎯 Practice ${p.mod} Questions</button>
        </div>
      `;
      stage.querySelector('#pin-quiz-btn').addEventListener('click', () => onQuickExam(p.mod, 'practice'));
    });
  });
}

function mountJetLab(stage) {
  stage.innerHTML = `
    <div class="card">
      <div class="card-title"><span>🔥 2D Turbofan Engine Lab (Real-Time Airflow)</span><span class="muted">Module 15</span></div>
      <div class="svg-stage">
        <svg viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg">
          <!-- Nacelle -->
          <path d="M90,48 Q260,26 510,55 L510,195 Q260,224 90,202 Z" fill="#132238" stroke="#38bdf8" stroke-width="2.5"/>
          <!-- Core duct -->
          <path d="M180,82 L565,96 L565,154 L180,168 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
          <!-- Combustor glow -->
          <ellipse id="jet-flame" cx="385" cy="125" rx="48" ry="22" fill="#f97316" opacity="0.55"/>
          <!-- Exhaust plume -->
          <polygon id="jet-plume" points="565,102 665,118 665,132 565,148" fill="rgba(251,146,60,0.45)"/>
          <!-- Animated Bypass & Core Airflow Lines -->
          <path id="flow-bypass-top" d="M25,68 Q260,55 585,72" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="16 14"/>
          <path id="flow-bypass-bot" d="M25,182 Q260,195 585,178" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="16 14"/>
          <path id="flow-core-1" d="M35,112 L645,116" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="14 14"/>
          <path id="flow-core-2" d="M35,138 L645,134" fill="none" stroke="#f97316" stroke-width="2.5" stroke-dasharray="14 14"/>
          <!-- Fan Spinner & Blades -->
          <g id="jet-fan-group" transform="translate(145,125)">
            <line x1="0" y1="-64" x2="0" y2="64" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/>
            <line x1="-18" y1="-56" x2="18" y2="56" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
            <line x1="18" y1="-56" x2="-18" y2="56" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
            <polygon points="-28,0 10,-16 10,16" fill="#f59e0b"/>
          </g>
          <!-- Labels -->
          <text x="145" y="226" fill="#9ab0d1" font-size="11" text-anchor="middle">FAN</text>
          <text x="275" y="226" fill="#9ab0d1" font-size="11" text-anchor="middle">LPC / HPC</text>
          <text x="385" y="226" fill="#fb923c" font-size="11" text-anchor="middle">COMBUSTOR</text>
          <text x="485" y="226" fill="#9ab0d1" font-size="11" text-anchor="middle">HPT / LPT</text>
          <text x="585" y="226" fill="#f59e0b" font-size="11" text-anchor="middle">EXHAUST</text>
        </svg>
      </div>

      <div class="control-group" style="margin-top:12px;">
        <div class="control-label">
          <span>🎚️ Throttle Lever</span>
          <span id="jet-thr-lbl">35%</span>
        </div>
        <input type="range" id="jet-throttle" min="0" max="100" value="${jetState.throttle}" />
      </div>

      <div class="gauge-grid">
        <div class="gauge-box"><div class="gauge-lbl">N1 Fan RPM</div><div class="gauge-num" id="g-n1">45%</div></div>
        <div class="gauge-box"><div class="gauge-lbl">EGT</div><div class="gauge-num" id="g-egt">520°C</div></div>
        <div class="gauge-box"><div class="gauge-lbl">Bypass Flow</div><div class="gauge-num" id="g-byp">145 m/s</div></div>
        <div class="gauge-box"><div class="gauge-lbl">Core Exhaust</div><div class="gauge-num" id="g-core">310 m/s</div></div>
      </div>
    </div>
  `;

  const slider = stage.querySelector('#jet-throttle');
  const thrLbl = stage.querySelector('#jet-thr-lbl');
  const gN1 = stage.querySelector('#g-n1');
  const gEgt = stage.querySelector('#g-egt');
  const gByp = stage.querySelector('#g-byp');
  const gCore = stage.querySelector('#g-core');
  const bTop = stage.querySelector('#flow-bypass-top');
  const bBot = stage.querySelector('#flow-bypass-bot');
  const c1 = stage.querySelector('#flow-core-1');
  const c2 = stage.querySelector('#flow-core-2');
  const flame = stage.querySelector('#jet-flame');
  const plume = stage.querySelector('#jet-plume');
  const fan = stage.querySelector('#jet-fan-group');

  const updateGauges = () => {
    const t = jetState.throttle / 100;
    const mode = jetState.throttle >= 95 ? 'TO/GA MAX' : jetState.throttle >= 70 ? 'CLIMB' : jetState.throttle <= 10 ? 'IDLE' : 'CRUISE';
    thrLbl.textContent = `${jetState.throttle}% (${mode})`;
    gN1.textContent = `${Math.round(22 + t * 78)}%`;
    gEgt.textContent = `${Math.round(390 + t * 530)}°C`;
    gByp.textContent = `${Math.round(65 + t * 255)} m/s`;
    gCore.textContent = `${Math.round(140 + t * 440)} m/s`;
    flame.setAttribute('opacity', (0.25 + t * 0.72).toFixed(2));
    flame.setAttribute('rx', String(Math.round(34 + t * 32)));
    const pLen = 595 + t * 85;
    plume.setAttribute('points', `565,102 ${pLen},116 ${pLen},134 565,148`);
    plume.setAttribute('fill', `rgba(251,146,60,${(0.2 + t * 0.65).toFixed(2)})`);
  };

  slider.addEventListener('input', () => {
    jetState.throttle = Number(slider.value);
    updateGauges();
  });
  updateGauges();

  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = jetState.throttle / 100;
    // Speed scales drastically from IDLE (35 px/s) to TO/GA (380 px/s)
    const speedPx = 35 + t * t * 345;
    jetState.flowOffset = (jetState.flowOffset - speedPx * dt) % 30;
    jetState.fanAngle = (jetState.fanAngle + (90 + t * 1100) * dt) % 360;

    const dashOff = jetState.flowOffset.toFixed(1);
    const coreOff = (jetState.flowOffset * 1.45).toFixed(1);
    bTop.setAttribute('stroke-dashoffset', dashOff);
    bBot.setAttribute('stroke-dashoffset', dashOff);
    c1.setAttribute('stroke-dashoffset', coreOff);
    c2.setAttribute('stroke-dashoffset', coreOff);
    fan.setAttribute('transform', `translate(145,125) scale(1, ${(0.85 + 0.15 * Math.cos(jetState.fanAngle * Math.PI / 180)).toFixed(2)})`);
    jetRafId = requestAnimationFrame(loop);
  };
  jetRafId = requestAnimationFrame(loop);
}

function mountWindTunnel(stage) {
  let aoa = 6;
  let flaps = false;

  stage.innerHTML = `
    <div class="card">
      <div class="card-title"><span>🪽 Aerofoil Wind Tunnel (AoA &amp; Stall)</span><span class="muted">Module 08</span></div>
      <div class="svg-stage">
        <svg viewBox="0 0 640 250" xmlns="http://www.w3.org/2000/svg">
          <line x1="20" y1="60" x2="620" y2="60" stroke="#1e3a5f" stroke-dasharray="8 8"/>
          <line x1="20" y1="125" x2="620" y2="125" stroke="#1e3a5f" stroke-dasharray="8 8"/>
          <line x1="20" y1="190" x2="620" y2="190" stroke="#1e3a5f" stroke-dasharray="8 8"/>
          <g id="wing-foil" transform="translate(310,125) rotate(-6)">
            <path d="M-120,0 C-110,-32 10,-32 125,4 C40,14 -85,18 -120,0 Z" fill="#38bdf8" fill-opacity="0.32" stroke="#38bdf8" stroke-width="2.5"/>
            <path id="wing-flap" d="M105,3 L148,12 L145,20 L102,9 Z" fill="#f59e0b" opacity="0"/>
            <circle id="wing-cp" cx="-45" cy="-4" r="5" fill="#22c55e"/>
          </g>
          <!-- Lift & Drag Vectors -->
          <line id="vec-lift" x1="295" y1="120" x2="295" y2="50" stroke="#22c55e" stroke-width="4"/>
          <line id="vec-drag" x1="330" y1="125" x2="400" y2="125" stroke="#ef4444" stroke-width="4"/>
          <text id="stall-warn" x="320" y="34" text-anchor="middle" fill="#ef4444" font-size="18" font-weight="800" opacity="0">⚠️ CRITICAL STALL — FLOW SEPARATED!</text>
        </svg>
      </div>
      <div class="control-group" style="margin-top:12px;">
        <div class="control-label"><span>Angle of Attack (AoA)</span><span id="aoa-lbl">+6°</span></div>
        <input type="range" id="aoa-slider" min="-4" max="22" value="6" />
      </div>
      <div class="pill-row">
        <button class="btn btn-sm" id="flap-toggle">Flaps: RETRACTED</button>
        <span class="stat-pill" id="cl-readout">CL: 0.72</span>
        <span class="stat-pill" id="cd-readout">CD: 0.04</span>
      </div>
    </div>
  `;

  const update = () => {
    const crit = flaps ? 14 : 16;
    const stalled = aoa > crit;
    const cl = stalled ? Math.max(0.35, 1.5 - (aoa - crit) * 0.16) : Math.max(-0.2, (aoa + 2) * 0.11 + (flaps ? 0.45 : 0));
    const cd = stalled ? 0.25 + (aoa - crit) * 0.05 : 0.02 + cl * cl * 0.045 + (flaps ? 0.03 : 0);

    stage.querySelector('#aoa-lbl').textContent = `${aoa >= 0 ? '+' : ''}${aoa}° (Crit ${crit}°)`;
    stage.querySelector('#wing-foil').setAttribute('transform', `translate(310,125) rotate(${-aoa})`);
    stage.querySelector('#wing-flap').setAttribute('opacity', flaps ? '1' : '0');
    stage.querySelector('#vec-lift').setAttribute('y2', String(Math.round(120 - Math.max(10, cl * 55))));
    stage.querySelector('#vec-drag').setAttribute('x2', String(Math.round(330 + Math.min(200, cd * 420))));
    stage.querySelector('#stall-warn').setAttribute('opacity', stalled ? '1' : '0');
    stage.querySelector('#cl-readout').textContent = `CL: ${cl.toFixed(2)}`;
    stage.querySelector('#cd-readout').textContent = `CD: ${cd.toFixed(3)}`;
  };

  stage.querySelector('#aoa-slider').addEventListener('input', (e) => {
    aoa = Number(e.target.value);
    update();
  });
  stage.querySelector('#flap-toggle').addEventListener('click', (e) => {
    flaps = !flaps;
    e.target.textContent = flaps ? 'Flaps: DEPLOYED (+CL, lower crit AoA)' : 'Flaps: RETRACTED';
    update();
  });
  update();
}

function mountCockpit(stage) {
  const panels = {
    pfd: '🖥️ PFD (Primary Flight Display): Combines artificial horizon, airspeed tape, altitude tape, VSI, FMA, and heading—fed by ADIRU over ARINC 429.',
    nd: '🧭 ND (Navigation Display): Shows flight plan, VOR/ILS deviations, TCAS traffic, terrain, and weather radar returns.',
    eicas: '⚙️ EICAS / ECAM: Displays N1, EGT, N2, Fuel Flow, hydraulic/electrical status, and crew caution/warning messages.',
    mcdu: '⌨️ MCDU / FMS: Flight Management System interface for route entry, performance V-speeds, and BITE maintenance menus.'
  };

  stage.innerHTML = `
    <div class="card">
      <div class="card-title"><span>🖥️ Glass Cockpit &amp; ARINC 429 Panel</span><span class="muted">Module 05</span></div>
      <div class="svg-stage">
        <svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg">
          <rect x="16" y="16" width="608" height="198" rx="14" fill="#0f172a" stroke="#334155" stroke-width="2"/>
          <g class="hotspot" data-ck="pfd">
            <rect x="40" y="40" width="125" height="125" rx="8" fill="#0284c7" fill-opacity="0.28" stroke="#38bdf8" stroke-width="2"/>
            <text x="102" y="108" fill="#eef4ff" font-size="16" font-weight="800" text-anchor="middle">PFD</text>
          </g>
          <g class="hotspot" data-ck="nd">
            <rect x="182" y="40" width="125" height="125" rx="8" fill="#16a34a" fill-opacity="0.24" stroke="#22c55e" stroke-width="2"/>
            <text x="244" y="108" fill="#eef4ff" font-size="16" font-weight="800" text-anchor="middle">ND</text>
          </g>
          <g class="hotspot" data-ck="eicas">
            <rect x="330" y="40" width="125" height="125" rx="8" fill="#d97706" fill-opacity="0.24" stroke="#f59e0b" stroke-width="2"/>
            <text x="392" y="108" fill="#eef4ff" font-size="16" font-weight="800" text-anchor="middle">EICAS</text>
          </g>
          <g class="hotspot" data-ck="mcdu">
            <rect x="476" y="40" width="125" height="125" rx="8" fill="#7c3aed" fill-opacity="0.24" stroke="#a855f7" stroke-width="2"/>
            <text x="538" y="108" fill="#eef4ff" font-size="16" font-weight="800" text-anchor="middle">MCDU</text>
          </g>
          <line x1="60" y1="190" x2="580" y2="190" stroke="#38bdf8" stroke-width="3" stroke-dasharray="10 8"/>
          <text x="320" y="183" fill="#9ab0d1" font-size="11" text-anchor="middle">ARINC 429 UNIDIRECTIONAL 32-BIT DATA BUS (TWISTED SHIELDED PAIR)</text>
        </svg>
      </div>
      <div class="info-banner" id="ck-info">Tap any flight deck display unit above to inspect its Module 05 avionics architecture.</div>
    </div>
  `;

  stage.querySelectorAll('[data-ck]').forEach((el) => {
    el.addEventListener('click', () => {
      stage.querySelector('#ck-info').textContent = panels[el.dataset.ck];
    });
  });
}
