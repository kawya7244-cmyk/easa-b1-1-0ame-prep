export const MODULES = [
  {
    id: 'M01', num: 1, title: 'Mathematics', emoji: '📐', color: '#38bdf8',
    mcqCount: 32, durationMin: 40, essayCount: 0,
    summary: 'Arithmetic, fractions, ratios, algebraic transposition, linear/quadratic equations, logarithms, trigonometry (sin/cos/tan), and polar/rectangular coordinates.',
    keyPoints: [
      'BODMAS/PEMDAS order of operations & scientific notation.',
      'Transposing aviation formulas (e.g., V = IR, L = 1/2 ρ v² S CL).',
      'Right-triangle trigonometry for vector resolution (wind drift, forces).',
      'Areas & volumes of cylinders, cones, spheres, and frustums.'
    ]
  },
  {
    id: 'M02', num: 2, title: 'Physics', emoji: '⚛️', color: '#818cf8',
    mcqCount: 52, durationMin: 65, essayCount: 0,
    summary: 'Matter, statics, kinetics, dynamics, fluid dynamics (Bernoulli, Pascal), thermodynamics (Boyle/Charles/Gay-Lussac), optics, and wave motion.',
    keyPoints: [
      'Newton’s 3 Laws, moments (M = F × d), couples, and Center of Gravity.',
      'Pascal’s Law (hydraulic pressure transmission) & Bernoulli’s continuity equation.',
      'First & Second Laws of Thermodynamics; adiabatic vs. isothermal expansion.',
      'Speed of sound depends on absolute temperature: a = √(γRT).'
    ]
  },
  {
    id: 'M03', num: 3, title: 'Electrical Fundamentals', emoji: '⚡', color: '#facc15',
    mcqCount: 52, durationMin: 65, essayCount: 0,
    summary: 'Electron theory, static electricity, DC circuits, Ohm’s/Kirchhoff’s Laws, capacitance, magnetism, AC theory, RLC circuits, transformers, and AC/DC motors & generators.',
    keyPoints: [
      'Aircraft AC systems typically run 115/200 V, 3-phase, 400 Hz (constant frequency via IDG/CSD).',
      'Capacitive reactance XC = 1/(2πfC) decreases with frequency; Inductive XL = 2πfL increases.',
      'True Power (W) = VI cos θ; Apparent Power (VA) = VI; Power Factor = cos θ.',
      'Nickel-Cadmium (Ni-Cd) batteries risk thermal runaway; keep separate from Lead-Acid bays.'
    ]
  },
  {
    id: 'M04', num: 4, title: 'Electronic Fundamentals', emoji: '🔌', color: '#fb923c',
    mcqCount: 20, durationMin: 25, essayCount: 0,
    summary: 'Semiconductors (diodes, Zener, LED, transistors BJT/FET), operational amplifiers, printed circuit boards (PCBs), and servomechanisms (synchros, resolvers).',
    keyPoints: [
      'Silicon forward bias voltage drop ≈ 0.7 V; Germanium ≈ 0.3 V.',
      'Zener diodes operate in reverse breakdown for voltage regulation.',
      'Open-loop vs. closed-loop servo systems with negative feedback for stability.',
      'ESD precautions: wrist straps (1 MΩ resistor), antistatic mats, conductive bags.'
    ]
  },
  {
    id: 'M05', num: 5, title: 'Digital Techniques / Electronic Instrument Systems', emoji: '🖥️', color: '#2dd4bf',
    mcqCount: 40, durationMin: 50, essayCount: 0,
    summary: 'EIS/EFIS, number systems (binary/octal/hex/BCD), logic gates, ARINC 429/629, AFDX, fiber optics, ESD, and software management.',
    keyPoints: [
      'ARINC 429: unidirectional 32-bit word over twisted shielded pair (1 transmitter, up to 20 receivers).',
      'Bits 1–8 = Label (octal), Bits 9–10 = SDI, Bits 11–29 = Data, Bits 30–31 = SSM, Bit 32 = Odd Parity.',
      'EFIS displays: PFD (attitude, airspeed, altitude, VSI, heading) and ND (map, VOR/ILS, weather radar).',
      'BITE (Built-In Test Equipment) logs LRU faults to Central Maintenance Computer (CMC).'
    ]
  },
  {
    id: 'M06', num: 6, title: 'Materials and Hardware', emoji: '🔩', color: '#94a3b8',
    mcqCount: 80, durationMin: 100, essayCount: 0,
    summary: 'Ferrous & non-ferrous alloys (Alclad 2024/7075, titanium), composites, corrosion types & prevention, fasteners, rivets, springs, bearings, cables, and fluid lines.',
    keyPoints: [
      'Alclad = pure aluminum cladding rolled onto high-strength alloy core (e.g., 2024-T3) for corrosion protection.',
      'Corrosion types: galvanic (dissimilar metals), intergranular (exfoliation), filiform (under paint), fretting, stress corrosion.',
      'Universal rivet head (MS20470): AD (2117-T4) has a dimple; DD (2024-T4) has double dash and needs ice-box storage.',
      'AN/MS fluid fittings: AN = 37° flare (blue/black), AC = 35° flare (never mix!).'
    ]
  },
  {
    id: 'M07', num: 7, title: 'Maintenance Practices', emoji: '🛠️', color: '#f97316',
    mcqCount: 80, durationMin: 100, essayCount: 2,
    summary: 'Workshop safety, torque wrench math, precision tools (micrometer/vernier), sheet metal, NDT (DPI, MPI, Eddy Current, Ultrasonic, X-Ray), weight & balance, and abnormal events.',
    keyPoints: [
      'Sole EASA Part-66 B1.1 module with Essay Exams (2 essays, 40 min total, 75% pass per Reg. (EU) 2023/989).',
      'Torque adapter formula: T_dial = T_req × L / (L + E) when extension is inline.',
      'NDT selection: MPI = ferromagnetic only; DPI = non-porous surface cracks; Eddy Current = conductive materials.',
      'Safety wire: twist 6–8 twists/inch, always pull fastener in the tightening direction.'
    ]
  },
  {
    id: 'M08', num: 8, title: 'Basic Aerodynamics', emoji: '🪽', color: '#60a5fa',
    mcqCount: 24, durationMin: 30, essayCount: 0,
    summary: 'ISA atmosphere, lift & drag equations, boundary layer, stall, high-lift devices (slats/flaps), stability & control, and transonic/Mach compressibility effects.',
    keyPoints: [
      'ISA Sea Level: 15°C (288.15 K), 1013.25 hPa (29.92 inHg), ρ = 1.225 kg/m³, lapse rate -1.98°C/1000 ft up to 36,090 ft.',
      'Induced drag decreases with airspeed; Parasite drag increases with V². Minimum total drag = L/D max.',
      'Stall occurs at the critical Angle of Attack regardless of airspeed or aircraft weight.',
      'Swept wings delay critical Mach number (M_crit) by reducing effective chordwise airflow velocity.'
    ]
  },
  {
    id: 'M09', num: 9, title: 'Human Factors', emoji: '🧠', color: '#ec4899',
    mcqCount: 28, durationMin: 35, essayCount: 0,
    summary: 'Dirty Dozen, SHELL model, Reason’s Swiss Cheese model, human performance (vision, fatigue, circadian rhythm), communication, shift handover, and Just Culture.',
    keyPoints: [
      'Regulation (EU) 2023/989: Module 9 is MCQ-only (28 MCQs, 35 min; essay removed).',
      'Dirty Dozen includes Lack of Communication, Complacency, Lack of Knowledge, Distraction, Fatigue, Pressure, Norms.',
      'Shift handover: written + verbal briefing prevents missed steps during task transfer.',
      'Just Culture encourages honest error reporting while drawing a clear line against reckless/willful violations.'
    ]
  },
  {
    id: 'M10', num: 10, title: 'Aviation Legislation', emoji: '⚖️', color: '#a855f7',
    mcqCount: 44, durationMin: 55, essayCount: 0,
    summary: 'ICAO, Regulation (EU) 2018/1139, Part-66 licensing, Part-145 (SMS & Just Culture), Part-CAMO/Part-CAO, Part-21 certification, MEL/CDL, and EASA Form 1.',
    keyPoints: [
      'Regulation (EU) 2023/989: Module 10 is 44 MCQs, 55 min (essay removed).',
      'Part-66.A.20(b): Certifying staff need 6 months of maintenance experience in the preceding 24 months.',
      'Part-145 now mandates a full Safety Management System (SMS) and Compliance Monitoring.',
      'EASA Form 1 is the Authorised Release Certificate for aircraft components; CRS releases the aircraft.'
    ]
  },
  {
    id: 'M11', num: 11, title: 'Turbine Aeroplane Aerodynamics, Structures & Systems', emoji: '✈️', color: '#06b6d4',
    mcqCount: 140, durationMin: 175, essayCount: 0,
    summary: 'ATA 21–38, 49, 51–57: airframe structures, flight controls, hydraulics, landing gear, bleed air/pressurization, fuel, electrical, fire protection, ice/rain, and APU.',
    keyPoints: [
      'Semi-monocoque fuselage: skin, stringers/longerons, frames/formers, and bulkheads share loads.',
      'Hydraulic fluid Skydrol (phosphate ester) is fire-resistant; use EPR/butyl seals (not Buna-N!).',
      'Cabin pressurization is regulated by the Outflow Valve; safety valves prevent overpressure & negative ΔP.',
      'ATA 32 Oleo-pneumatic shock strut absorbs shock via hydraulic orifice and supports static load via nitrogen.'
    ]
  },
  {
    id: 'M15', num: 15, title: 'Gas Turbine Engine', emoji: '🔥', color: '#ef4444',
    mcqCount: 92, durationMin: 115, essayCount: 0,
    summary: 'Brayton cycle, intakes, axial/centrifugal compressors, stall/surge control, combustors, turbines, exhausts, FADEC fuel systems, lubrication, ignition, starting, and APU.',
    keyPoints: [
      'Brayton Cycle = constant-pressure combustion (Intake → Compression → Combustion → Expansion → Exhaust).',
      'High-bypass turbofans generate ~75–85% of total thrust from the bypass fan stream.',
      'Compressor stall/surge prevention: Variable Inlet Guide Vanes (VIGV), Variable Stator Vanes (VSV), and Bleed Valves.',
      'EGT (Exhaust Gas Temperature) is the most critical limit for protecting turbine blades from creep.'
    ]
  },
  {
    id: 'M17', num: 17, title: 'Propeller', emoji: '🌀', color: '#10b981',
    mcqCount: 32, durationMin: 40, essayCount: 0,
    summary: 'Blade element theory, geometric vs. effective pitch, constant-speed governor, feathering, beta/reverse pitch, synchrophasing, ice protection, and blade tracking/balancing.',
    keyPoints: [
      'Propeller blades are twisted (coarse angle at root, fine angle at tip) to maintain uniform angle of attack along radius.',
      'Single-acting constant-speed props on twins typically use oil pressure to decrease pitch and counterweights/spring to feather.',
      'Feathering turns blades edge-on (~85–90°) into the relative airflow to minimize drag after engine failure.',
      'Blade tracking checks tip path plane within limits; static & dynamic balancing eliminate vibration.'
    ]
  }
];

export const BOOK_VAULT = [
  { mod: 'M01–M05', title: 'EASA Part-66 Modules 01–05 Fundamentals Library', source: 'Core B1.1 Reference Set', tag: 'Reg (EU) 2023/989' },
  { mod: 'M06', title: 'Module 06: Materials & Hardware (Metals, Composites, Fasteners)', source: 'EASA B1.1 Study Pack', tag: '80 MCQs' },
  { mod: 'M07', title: 'Module 07: Maintenance Practices & Essay Guide', source: 'EASA B1.1 Study Pack', tag: '80 MCQs + 2 Essays' },
  { mod: 'M08', title: 'Module 08: Basic Aerodynamics & ISA Tables', source: 'EASA B1.1 Study Pack', tag: '24 MCQs' },
  { mod: 'M09', title: 'Module 09: Human Factors (CAP 715 / EASA SMS Alignment)', source: 'EASA B1.1 Study Pack', tag: '28 MCQs · No Essay' },
  { mod: 'M10', title: 'Module 10: Aviation Legislation (EU 2018/1139, Part-66, Part-145, CAMO)', source: 'Updated 2023/989 Terms', tag: '44 MCQs · No Essay' },
  { mod: 'M11', title: 'Module 11: Turbine Aeroplane Aerodynamics, Structures & Systems', source: 'ATA 21–57 Compendium', tag: '140 MCQs' },
  { mod: 'M15', title: 'Module 15: Gas Turbine Engines (Rolls-Royce Jet Engine & Part-66)', source: 'Turbine Reference', tag: '92 MCQs' },
  { mod: 'M17', title: 'Module 17: Propellers (Constant-Speed, Beta & Feathering)', source: 'Propeller Systems Pack', tag: '32 MCQs' }
];
