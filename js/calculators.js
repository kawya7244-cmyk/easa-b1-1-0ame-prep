const UNIT_CATEGORIES = {
  pressure: {
    label: 'Pressure (Altimetry / Hydraulics)',
    units: {
      hPa: { name: 'hPa / mbar', toBase: (v) => v, fromBase: (v) => v },
      inHg: { name: 'inHg', toBase: (v) => v * 33.86389, fromBase: (v) => v / 33.86389 },
      psi: { name: 'PSI', toBase: (v) => v * 68.94757, fromBase: (v) => v / 68.94757 },
      bar: { name: 'bar', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      kPa: { name: 'kPa', toBase: (v) => v * 10, fromBase: (v) => v / 10 },
      atm: { name: 'atm', toBase: (v) => v * 1013.25, fromBase: (v) => v / 1013.25 }
    }
  },
  length: {
    label: 'Altitude & Length',
    units: {
      ft: { name: 'Feet (ft)', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
      m: { name: 'Meters (m)', toBase: (v) => v, fromBase: (v) => v },
      NM: { name: 'Nautical Miles (NM)', toBase: (v) => v * 1852, fromBase: (v) => v / 1852 },
      km: { name: 'Kilometers (km)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      in: { name: 'Inches (in)', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
      mm: { name: 'Millimeters (mm)', toBase: (v) => v * 0.001, fromBase: (v) => v / 0.001 }
    }
  },
  speed: {
    label: 'Airspeed & Climb Rate',
    units: {
      kt: { name: 'Knots (kt)', toBase: (v) => v * 0.514444, fromBase: (v) => v / 0.514444 },
      kmh: { name: 'km/h', toBase: (v) => v / 3.6, fromBase: (v) => v * 3.6 },
      mph: { name: 'mph', toBase: (v) => v * 0.44704, fromBase: (v) => v / 0.44704 },
      ms: { name: 'm/s', toBase: (v) => v, fromBase: (v) => v },
      fpm: { name: 'ft/min (fpm)', toBase: (v) => v * 0.00508, fromBase: (v) => v / 0.00508 }
    }
  },
  massFuel: {
    label: 'Mass & Jet-A1 Fuel (SG 0.80)',
    units: {
      kg: { name: 'Kilograms (kg)', toBase: (v) => v, fromBase: (v) => v },
      lb: { name: 'Pounds (lb)', toBase: (v) => v * 0.453592, fromBase: (v) => v / 0.453592 },
      L: { name: 'Jet-A1 Liters (L)', toBase: (v) => v * 0.8, fromBase: (v) => v / 0.8 },
      usgal: { name: 'Jet-A1 US Gal', toBase: (v) => v * 3.02833, fromBase: (v) => v / 3.02833 }
    }
  },
  temp: {
    label: 'Temperature',
    units: {
      C: { name: 'Celsius (°C)', toBase: (v) => v, fromBase: (v) => v },
      F: { name: 'Fahrenheit (°F)', toBase: (v) => (v - 32) * (5 / 9), fromBase: (v) => v * (9 / 5) + 32 },
      K: { name: 'Kelvin (K)', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 }
    }
  },
  torque: {
    label: 'Wrench Torque (M07)',
    units: {
      Nm: { name: 'N·m', toBase: (v) => v, fromBase: (v) => v },
      lbfft: { name: 'lbf·ft', toBase: (v) => v * 1.355818, fromBase: (v) => v / 1.355818 },
      lbfin: { name: 'lbf·in', toBase: (v) => v * 0.112985, fromBase: (v) => v / 0.112985 }
    }
  }
};

export function renderCalculators(container) {
  container.innerHTML = `
    <!-- 1. Aviation Unit Converter -->
    <div class="card">
      <div class="card-title"><span>🔄 Aviation &amp; AME Unit Converter</span><span class="muted">Instant All-Units Grid</span></div>
      <div class="field-grid two-col">
        <div>
          <label class="muted">Category</label>
          <select id="uc-cat">
            ${Object.entries(UNIT_CATEGORIES).map(([k, c]) => `<option value="${k}">${c.label}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="muted">Input Value</label>
          <input type="number" step="any" id="uc-val" class="input" value="1013.25" />
        </div>
      </div>
      <div class="field-grid two-col">
        <div>
          <label class="muted">From Unit</label>
          <select id="uc-from"></select>
        </div>
        <div>
          <label class="muted">To Unit</label>
          <select id="uc-to"></select>
        </div>
      </div>
      <div class="pill-row" style="margin-bottom:8px;">
        <button class="btn btn-sm btn-primary" id="uc-swap">⇄ Swap Units</button>
        <span class="stat-pill" id="uc-highlight" style="font-weight:800;">Result: —</span>
      </div>
      <div class="unit-grid" id="uc-grid"></div>
    </div>

    <!-- 2. ISA Atmosphere Calculator -->
    <div class="card">
      <div class="card-title"><span>🌤️ ISA Atmosphere Calculator</span><span class="muted">Module 08</span></div>
      <div class="field-grid two-col">
        <div>
          <label class="muted">Altitude (ft, 0 – 36,090 ft)</label>
          <input type="number" id="isa-alt" class="input" value="10000" />
        </div>
        <div style="display:flex;align-items:flex-end;">
          <button class="btn btn-primary btn-block" id="isa-btn">Calculate ISA</button>
        </div>
      </div>
      <div class="info-banner" id="isa-out">Enter altitude to compute ISA temperature, pressure, density, and speed of sound.</div>
    </div>

    <!-- 3. AC Reactance & Impedance -->
    <div class="card">
      <div class="card-title"><span>⚡ AC Reactance &amp; Impedance (RLC)</span><span class="muted">Module 03</span></div>
      <div class="field-grid two-col">
        <div><label class="muted">Frequency f (Hz)</label><input type="number" id="ac-f" class="input" value="400" /></div>
        <div><label class="muted">Resistance R (Ω)</label><input type="number" id="ac-r" class="input" value="20" /></div>
        <div><label class="muted">Inductance L (mH)</label><input type="number" id="ac-l" class="input" value="15" /></div>
        <div><label class="muted">Capacitance C (µF)</label><input type="number" id="ac-c" class="input" value="10" /></div>
      </div>
      <button class="btn btn-primary" id="ac-btn">Compute XL, XC &amp; Z</button>
      <div class="info-banner" id="ac-out">Default 400 Hz aircraft AC bus ready.</div>
    </div>

    <!-- 4. Digital Base Converter -->
    <div class="card">
      <div class="card-title"><span>💻 Digital Base Converter (BIN / OCT / DEC / HEX)</span><span class="muted">Module 05</span></div>
      <div class="field-grid two-col">
        <div><label class="muted">Decimal Integer</label><input type="number" id="base-dec" class="input" value="42" /></div>
        <div style="display:flex;align-items:flex-end;"><button class="btn btn-primary btn-block" id="base-btn">Convert</button></div>
      </div>
      <div class="info-banner" id="base-out">BIN: 101010 · OCT: 52 · HEX: 2A</div>
    </div>

    <!-- 5. Weight & Balance CG Shift -->
    <div class="card">
      <div class="card-title"><span>⚖️ Weight &amp; Balance CG Shift</span><span class="muted">Module 07</span></div>
      <div class="field-grid two-col">
        <div><label class="muted">Total Aircraft Weight (kg)</label><input type="number" id="wb-W" class="input" value="45000" /></div>
        <div><label class="muted">Weight Moved (kg)</label><input type="number" id="wb-w" class="input" value="500" /></div>
        <div><label class="muted">Distance Moved (m)</label><input type="number" id="wb-d" class="input" value="9" /></div>
        <div style="display:flex;align-items:flex-end;"><button class="btn btn-primary btn-block" id="wb-btn">Compute ΔCG</button></div>
      </div>
      <div class="info-banner" id="wb-out">ΔCG = (w × d) / W = 0.100 m (10.0 cm)</div>
    </div>
  `;

  // Wire Unit Converter
  const catEl = container.querySelector('#uc-cat');
  const valEl = container.querySelector('#uc-val');
  const fromEl = container.querySelector('#uc-from');
  const toEl = container.querySelector('#uc-to');
  const hiEl = container.querySelector('#uc-highlight');
  const gridEl = container.querySelector('#uc-grid');

  const fmt = (n) => {
    if (!Number.isFinite(n)) return '—';
    if (Math.abs(n) >= 10000 || (Math.abs(n) > 0 && Math.abs(n) < 0.001)) return n.toPrecision(5);
    return Number(n.toFixed(4)).toString();
  };

  const populateUnits = () => {
    const units = UNIT_CATEGORIES[catEl.value].units;
    const keys = Object.keys(units);
    const opts = keys.map((k) => `<option value="${k}">${units[k].name}</option>`).join('');
    fromEl.innerHTML = opts;
    toEl.innerHTML = opts;
    if (keys.length > 1) toEl.selectedIndex = 1;
    calcUnits();
  };

  const calcUnits = () => {
    const units = UNIT_CATEGORIES[catEl.value].units;
    const v = parseFloat(valEl.value);
    if (Number.isNaN(v)) { hiEl.textContent = 'Enter a number'; gridEl.innerHTML = ''; return; }
    const base = units[fromEl.value].toBase(v);
    const out = units[toEl.value].fromBase(base);
    hiEl.textContent = `${fmt(v)} ${fromEl.value} = ${fmt(out)} ${toEl.value}`;
    gridEl.innerHTML = Object.entries(units).map(([k, u]) => `
      <div class="unit-cell">
        <div class="unit-val">${fmt(u.fromBase(base))}</div>
        <div class="unit-lbl">${u.name}</div>
      </div>
    `).join('');
  };

  catEl.addEventListener('change', populateUnits);
  valEl.addEventListener('input', calcUnits);
  fromEl.addEventListener('change', calcUnits);
  toEl.addEventListener('change', calcUnits);
  container.querySelector('#uc-swap').addEventListener('click', () => {
    const tmp = fromEl.value;
    fromEl.value = toEl.value;
    toEl.value = tmp;
    calcUnits();
  });
  populateUnits();

  // Wire ISA
  const calcISA = () => {
    const altFt = Math.max(0, Math.min(36090, parseFloat(container.querySelector('#isa-alt').value) || 0));
    const T_C = 15 - 1.98 * (altFt / 1000);
    const T_K = T_C + 273.15;
    const P_hPa = 1013.25 * Math.pow(T_K / 288.15, 5.25588);
    const rho = (P_hPa * 100) / (287.05 * T_K);
    const a_kt = (Math.sqrt(1.4 * 287.05 * T_K)) / 0.514444;
    container.querySelector('#isa-out').innerHTML =
      `<strong>Alt ${altFt.toLocaleString()} ft:</strong> Temp <strong>${T_C.toFixed(1)}°C</strong> (${T_K.toFixed(1)} K) · Pressure <strong>${P_hPa.toFixed(1)} hPa</strong> · Density <strong>${rho.toFixed(3)} kg/m³</strong> · Speed of Sound <strong>${a_kt.toFixed(0)} kt</strong>`;
  };
  container.querySelector('#isa-btn').addEventListener('click', calcISA);
  calcISA();

  // Wire AC RLC
  const calcAC = () => {
    const f = parseFloat(container.querySelector('#ac-f').value) || 400;
    const R = parseFloat(container.querySelector('#ac-r').value) || 0;
    const L = (parseFloat(container.querySelector('#ac-l').value) || 0) / 1000;
    const C = (parseFloat(container.querySelector('#ac-c').value) || 0) / 1e6;
    const XL = 2 * Math.PI * f * L;
    const XC = C > 0 ? 1 / (2 * Math.PI * f * C) : 0;
    const X = XL - XC;
    const Z = Math.sqrt(R * R + X * X);
    const pf = Z > 0 ? R / Z : 1;
    container.querySelector('#ac-out').innerHTML =
      `<strong>XL:</strong> ${XL.toFixed(2)} Ω · <strong>XC:</strong> ${XC.toFixed(2)} Ω · <strong>Impedance Z:</strong> ${Z.toFixed(2)} Ω · <strong>Power Factor:</strong> ${pf.toFixed(3)}`;
  };
  container.querySelector('#ac-btn').addEventListener('click', calcAC);
  calcAC();

  // Wire Base Converter
  const calcBase = () => {
    const n = Math.max(0, Math.floor(parseFloat(container.querySelector('#base-dec').value) || 0));
    container.querySelector('#base-out').innerHTML =
      `<strong>BIN:</strong> ${n.toString(2)} · <strong>OCT:</strong> ${n.toString(8)} · <strong>HEX:</strong> 0x${n.toString(16).toUpperCase()}`;
  };
  container.querySelector('#base-btn').addEventListener('click', calcBase);

  // Wire W&B
  const calcWB = () => {
    const W = parseFloat(container.querySelector('#wb-W').value) || 1;
    const w = parseFloat(container.querySelector('#wb-w').value) || 0;
    const d = parseFloat(container.querySelector('#wb-d').value) || 0;
    const dCG = (w * d) / W;
    container.querySelector('#wb-out').innerHTML =
      `<strong>CG Shift (ΔCG):</strong> ${dCG.toFixed(3)} m (${(dCG * 100).toFixed(1)} cm) in the direction of weight movement.`;
  };
  container.querySelector('#wb-btn').addEventListener('click', calcWB);
}
