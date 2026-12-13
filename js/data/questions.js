export const DEFAULT_QUESTIONS = [
  {
    "id": "M01-1",
    "mod": "M01",
    "q": "Transpose the formula v² = u² + 2as to make acceleration (a) the subject.",
    "opts": [
      "a = (v² - u²) / (2s)",
      "a = (v² + u²) / (2s)",
      "a = 2s / (v² - u²)"
    ],
    "ans": 0,
    "exp": "Subtract u² from both sides (v² - u² = 2as), then divide by 2s."
  },
  {
    "id": "M01-2",
    "mod": "M01",
    "q": "What is the value of log₁₀(1000) + log₁₀(0.01)?",
    "opts": [
      "5",
      "1",
      "-1"
    ],
    "ans": 1,
    "exp": "log₁₀(1000) = 3 and log₁₀(0.01) = -2; 3 + (-2) = 1."
  },
  {
    "id": "M01-3",
    "mod": "M01",
    "q": "In a right-angled triangle, if the opposite side is 6 cm and the hypotenuse is 12 cm, what is the angle?",
    "opts": [
      "30°",
      "45°",
      "60°"
    ],
    "ans": 0,
    "exp": "sin θ = Opposite / Hypotenuse = 6/12 = 0.5, so θ = 30°."
  },
  {
    "id": "M01-4",
    "mod": "M01",
    "q": "Convert the binary number 10110₂ into decimal.",
    "opts": [
      "18",
      "22",
      "26"
    ],
    "ans": 1,
    "exp": "16 + 0 + 4 + 2 + 0 = 22."
  },
  {
    "id": "M01-5",
    "mod": "M01",
    "q": "What is the area of a circle with a diameter of 10 cm?",
    "opts": [
      "31.42 cm²",
      "78.54 cm²",
      "314.16 cm²"
    ],
    "ans": 1,
    "exp": "Radius r = 5 cm; Area = πr² = 3.1416 × 25 ≈ 78.54 cm²."
  },
  {
    "id": "M01-6",
    "mod": "M01",
    "q": "Simplify the algebraic expression (x³)² × x⁴.",
    "opts": [
      "x⁹",
      "x¹⁰",
      "x²⁴"
    ],
    "ans": 1,
    "exp": "(x³)² = x⁶, and x⁶ × x⁴ = x^(6+4) = x¹⁰."
  },
  {
    "id": "M01-7",
    "mod": "M01",
    "q": "Convert an angle of 180° into radians.",
    "opts": [
      "π / 2 radians",
      "π radians",
      "2π radians"
    ],
    "ans": 1,
    "exp": "A full circle (360°) equals 2π radians, so 180° equals π radians."
  },
  {
    "id": "M01-8",
    "mod": "M01",
    "q": "Solve for x in the linear equation 3x - 7 = 14.",
    "opts": [
      "x = 5",
      "x = 7",
      "x = 9"
    ],
    "ans": 1,
    "exp": "Add 7 to both sides (3x = 21), then divide by 3 to get x = 7."
  },
  {
    "id": "M01-9",
    "mod": "M01",
    "q": "Two fluids are mixed in the ratio 3:2. How many litres of the first fluid are in 25 litres of mixture?",
    "opts": [
      "10 litres",
      "15 litres",
      "18 litres"
    ],
    "ans": 1,
    "exp": "Total parts = 3 + 2 = 5. First fluid = (3/5) × 25 = 15 litres."
  },
  {
    "id": "M01-10",
    "mod": "M01",
    "q": "For the straight-line graph y = 2x + 5, what is the gradient (slope)?",
    "opts": [
      "2",
      "5",
      "2.5"
    ],
    "ans": 0,
    "exp": "In y = mx + c, m is the gradient (2) and c is the y-intercept (5)."
  },
  {
    "id": "M02-1",
    "mod": "M02",
    "q": "According to Bernoulli’s principle for steady incompressible subsonic flow through a convergent duct:",
    "opts": [
      "Velocity increases and static pressure decreases",
      "Velocity decreases and static pressure increases",
      "Both velocity and static pressure increase"
    ],
    "ans": 0,
    "exp": "Total pressure remains constant: as dynamic pressure rises with speed, static pressure drops."
  },
  {
    "id": "M02-2",
    "mod": "M02",
    "q": "Which gas law states that at constant temperature, the pressure of a fixed mass of gas is inversely proportional to its volume?",
    "opts": [
      "Charles’s Law",
      "Boyle’s Law",
      "Gay-Lussac’s Law"
    ],
    "ans": 1,
    "exp": "Boyle’s Law: P₁V₁ = P₂V₂ at constant temperature."
  },
  {
    "id": "M02-3",
    "mod": "M02",
    "q": "The local speed of sound in air depends primarily on:",
    "opts": [
      "Static air pressure",
      "Air density alone",
      "Absolute air temperature"
    ],
    "ans": 2,
    "exp": "Speed of sound a = √(γRT), directly proportional to the square root of Kelvin temperature."
  },
  {
    "id": "M02-4",
    "mod": "M02",
    "q": "A hydraulic piston of area 2 cm² exerts a force of 50 N. What force is produced on an output piston of area 20 cm²?",
    "opts": [
      "5 N",
      "500 N",
      "1000 N"
    ],
    "ans": 1,
    "exp": "By Pascal’s Law, P = F₁/A₁ = F₂/A₂ → F₂ = 50 × (20/2) = 500 N."
  },
  {
    "id": "M02-5",
    "mod": "M02",
    "q": "Specific gravity (relative density) of a liquid is the ratio of its density to the density of:",
    "opts": [
      "Pure water at 4°C",
      "Dry air at ISA sea level",
      "Mercury at 0°C"
    ],
    "ans": 0,
    "exp": "Liquid specific gravity compares the substance’s density against pure water at 4°C (1000 kg/m³)."
  },
  {
    "id": "M02-6",
    "mod": "M02",
    "q": "What is the SI unit of mechanical work and energy?",
    "opts": [
      "Watt",
      "Joule",
      "Pascal"
    ],
    "ans": 1,
    "exp": "Work = Force × Distance (N·m) = Joule (J). Watt is power (J/s) and Pascal is pressure (N/m²)."
  },
  {
    "id": "M02-7",
    "mod": "M02",
    "q": "Heat transfer across the vacuum of space occurs by:",
    "opts": [
      "Conduction",
      "Convection",
      "Radiation"
    ],
    "ans": 2,
    "exp": "Thermal radiation travels via electromagnetic waves and needs no physical medium."
  },
  {
    "id": "M02-8",
    "mod": "M02",
    "q": "A force of 40 N is applied perpendicularly at the end of a 0.5 m wrench. What torque is produced?",
    "opts": [
      "20 N·m",
      "40.5 N·m",
      "80 N·m"
    ],
    "ans": 0,
    "exp": "Torque (Moment) = Force × Perpendicular Distance = 40 N × 0.5 m = 20 N·m."
  },
  {
    "id": "M02-9",
    "mod": "M02",
    "q": "Gyroscopic rigidity in space increases when:",
    "opts": [
      "Rotor speed decreases",
      "Rotor mass and rotational speed increase",
      "Gimbal friction increases"
    ],
    "ans": 1,
    "exp": "Rigidity depends on angular momentum: greater rotor mass (concentrated at the rim) and higher RPM."
  },
  {
    "id": "M02-10",
    "mod": "M02",
    "q": "Which optical phenomenon causes a light ray to bend when passing obliquely from air into glass?",
    "opts": [
      "Diffraction",
      "Reflection",
      "Refraction"
    ],
    "ans": 2,
    "exp": "Refraction occurs because light changes speed when entering a medium with a different refractive index."
  },
  {
    "id": "M03-1",
    "mod": "M03",
    "q": "In a pure capacitive AC circuit, what happens to capacitive reactance (XC) if frequency doubles?",
    "opts": [
      "It doubles",
      "It halves",
      "It stays constant"
    ],
    "ans": 1,
    "exp": "XC = 1 / (2πfC), so reactance is inversely proportional to frequency."
  },
  {
    "id": "M03-2",
    "mod": "M03",
    "q": "What is the standard frequency and voltage of a large transport aircraft primary 3-phase AC bus?",
    "opts": [
      "115/200 V AC at 400 Hz",
      "230/400 V AC at 50 Hz",
      "28 V AC at 60 Hz"
    ],
    "ans": 0,
    "exp": "400 Hz allows smaller, lighter transformers and generators; 115 V phase-to-neutral, 200 V line-to-line."
  },
  {
    "id": "M03-3",
    "mod": "M03",
    "q": "Why must Nickel-Cadmium (Ni-Cd) batteries never be serviced in the same area as Lead-Acid batteries?",
    "opts": [
      "Their chargers operate at opposite polarity",
      "Fumes from one contaminate and neutralize the other’s electrolyte",
      "Ni-Cd batteries are non-rechargeable"
    ],
    "ans": 1,
    "exp": "Ni-Cd uses alkaline (KOH) electrolyte while Lead-Acid uses sulfuric acid; cross-contamination destroys both."
  },
  {
    "id": "M03-4",
    "mod": "M03",
    "q": "Three 12 Ω resistors are connected in parallel. What is the total resistance?",
    "opts": [
      "36 Ω",
      "4 Ω",
      "3 Ω"
    ],
    "ans": 1,
    "exp": "For identical resistors in parallel: R_total = R / n = 12 / 3 = 4 Ω."
  },
  {
    "id": "M03-5",
    "mod": "M03",
    "q": "Kirchhoff’s Current Law (KCL) states that the algebraic sum of currents meeting at a circuit node is:",
    "opts": [
      "Zero",
      "Equal to supply voltage",
      "Equal to total resistance"
    ],
    "ans": 0,
    "exp": "Total current entering a junction must equal total current leaving it (ΣI = 0)."
  },
  {
    "id": "M03-6",
    "mod": "M03",
    "q": "What is the RMS value of a pure sinusoidal AC waveform with a peak voltage of 100 V?",
    "opts": [
      "50.0 V",
      "70.7 V",
      "141.4 V"
    ],
    "ans": 1,
    "exp": "V_rms = 0.707 × V_peak = 0.707 × 100 = 70.7 V."
  },
  {
    "id": "M03-7",
    "mod": "M03",
    "q": "In a purely inductive AC circuit, what is the phase relationship between voltage and current?",
    "opts": [
      "Voltage leads current by 90°",
      "Current leads voltage by 90°",
      "Voltage and current are in phase"
    ],
    "ans": 0,
    "exp": "Remember CIVIL: in a Capacitor I leads V; in an Inductor (L) V leads I by 90°."
  },
  {
    "id": "M03-8",
    "mod": "M03",
    "q": "An ideal transformer has 500 primary turns and 100 secondary turns. With 200 V AC applied to the primary, what is the secondary voltage?",
    "opts": [
      "1000 V",
      "100 V",
      "40 V"
    ],
    "ans": 2,
    "exp": "Vs / Vp = Ns / Np → Vs = 200 × (100 / 500) = 40 V (step-down)."
  },
  {
    "id": "M03-9",
    "mod": "M03",
    "q": "What is the primary purpose of the Constant Speed Drive (CSD) inside an Integrated Drive Generator (IDG)?",
    "opts": [
      "To convert AC to 28 V DC",
      "To maintain constant generator RPM for a steady 400 Hz output despite engine speed changes",
      "To disconnect the battery during engine start"
    ],
    "ans": 1,
    "exp": "AC frequency depends on generator RPM (f = PN/120); the CSD holds RPM constant."
  },
  {
    "id": "M03-10",
    "mod": "M03",
    "q": "When capacitors are connected in parallel, total capacitance is:",
    "opts": [
      "The sum of the individual capacitances (C₁ + C₂ + ...)",
      "Less than the smallest individual capacitor",
      "Unchanged from a single capacitor"
    ],
    "ans": 0,
    "exp": "Parallel connection effectively increases total plate area, so capacitances add directly."
  },
  {
    "id": "M04-1",
    "mod": "M04",
    "q": "What is the approximate forward voltage drop across a conducting silicon PN junction diode?",
    "opts": [
      "0.3 V",
      "0.7 V",
      "1.8 V"
    ],
    "ans": 1,
    "exp": "Silicon requires ~0.6–0.7 V to overcome the depletion barrier; germanium requires ~0.3 V."
  },
  {
    "id": "M04-2",
    "mod": "M04",
    "q": "A Zener diode used as a voltage regulator is normally connected in:",
    "opts": [
      "Forward bias",
      "Reverse bias",
      "Series with the load only"
    ],
    "ans": 1,
    "exp": "Zener diodes maintain a stable breakdown voltage when reverse-biased."
  },
  {
    "id": "M04-3",
    "mod": "M04",
    "q": "Why does an ESD grounding wrist strap incorporate an internal 1 MΩ series resistor?",
    "opts": [
      "To increase static discharge speed",
      "To protect the technician from electric shock",
      "To block RF interference"
    ],
    "ans": 1,
    "exp": "The 1 MΩ resistor bleeds static safely while limiting fault current if the technician touches live voltage."
  },
  {
    "id": "M04-4",
    "mod": "M04",
    "q": "In a closed-loop servomechanism, negative feedback is used to:",
    "opts": [
      "Eliminate the error signal and stabilize output position",
      "Double the actuator speed",
      "Convert AC power to DC"
    ],
    "ans": 0,
    "exp": "Negative feedback compares actual position with commanded input to null the error cleanly."
  },
  {
    "id": "M04-5",
    "mod": "M04",
    "q": "What are the three terminals of a Bipolar Junction Transistor (BJT)?",
    "opts": [
      "Gate, Drain, and Source",
      "Emitter, Base, and Collector",
      "Anode, Cathode, and Gate"
    ],
    "ans": 1,
    "exp": "BJTs have Emitter, Base, and Collector; FETs have Gate, Drain, and Source."
  },
  {
    "id": "M04-6",
    "mod": "M04",
    "q": "A four-diode bridge rectifier converts alternating current (AC) into:",
    "opts": [
      "Half-wave pulsating DC",
      "Smooth regulated AC",
      "Full-wave pulsating DC"
    ],
    "ans": 2,
    "exp": "A bridge rectifier conducts during both positive and negative half-cycles, producing full-wave DC."
  },
  {
    "id": "M04-7",
    "mod": "M04",
    "q": "An ideal operational amplifier (op-amp) is characterized by:",
    "opts": [
      "Very high input impedance and very low output impedance",
      "Very low input impedance and high output impedance",
      "Unity open-loop voltage gain"
    ],
    "ans": 0,
    "exp": "High input impedance avoids loading the signal source; low output impedance drives loads cleanly."
  },
  {
    "id": "M04-8",
    "mod": "M04",
    "q": "Which synchro configuration transmits angular position directly to drive a lightweight cockpit pointer?",
    "opts": [
      "Control differential synchro",
      "Torque synchro (TX to TR)",
      "Resolver demodulator"
    ],
    "ans": 1,
    "exp": "A Torque Transmitter (TX) directly rotates a Torque Receiver (TR) shaft for light instrument pointers."
  },
  {
    "id": "M04-9",
    "mod": "M04",
    "q": "Why is a metal heat sink mounted onto a power transistor or voltage regulator?",
    "opts": [
      "To dissipate heat and prevent thermal runaway of the semiconductor junction",
      "To shield the circuit from magnetic fields",
      "To increase forward voltage drop"
    ],
    "ans": 0,
    "exp": "Excess junction heat increases leakage current, risking thermal runaway and device failure."
  },
  {
    "id": "M04-10",
    "mod": "M04",
    "q": "Which semiconductor device is particularly sensitive to Electrostatic Discharge (ESD) puncture of its thin oxide gate layer?",
    "opts": [
      "Silicon power diode",
      "Carbon film resistor",
      "MOSFET"
    ],
    "ans": 2,
    "exp": "MOSFETs have an ultra-thin silicon dioxide insulating layer at the gate easily punctured by static spikes."
  },
  {
    "id": "M05-1",
    "mod": "M05",
    "q": "In an ARINC 429 data bus, how many transmitters and receivers can connect to a single twisted shielded pair?",
    "opts": [
      "Multiple transmitters, 1 receiver",
      "1 transmitter, up to 20 receivers",
      "Up to 120 bidirectional transceivers"
    ],
    "ans": 1,
    "exp": "ARINC 429 is strictly unidirectional: 1 transmitter broadcasting to up to 20 receivers."
  },
  {
    "id": "M05-2",
    "mod": "M05",
    "q": "In a 32-bit ARINC 429 word, what is the function of Bit 32?",
    "opts": [
      "Label identification",
      "Sign/Status Matrix",
      "Odd parity error check"
    ],
    "ans": 2,
    "exp": "Bit 32 ensures the total number of logic 1s in the 32-bit word is odd."
  },
  {
    "id": "M05-3",
    "mod": "M05",
    "q": "Which logic gate outputs a HIGH (1) ONLY when all its inputs are HIGH (1)?",
    "opts": [
      "OR gate",
      "AND gate",
      "XOR gate"
    ],
    "ans": 1,
    "exp": "An AND gate requires every input to be 1 to produce a 1 output."
  },
  {
    "id": "M05-4",
    "mod": "M05",
    "q": "What is the hexadecimal equivalent of the decimal number 255?",
    "opts": [
      "FE",
      "FF",
      "100"
    ],
    "ans": 1,
    "exp": "15×16 + 15 = 240 + 15 = 255 = 0xFF."
  },
  {
    "id": "M05-5",
    "mod": "M05",
    "q": "In a 32-bit ARINC 429 word, which bits contain the octal Label identifying the data parameter?",
    "opts": [
      "Bits 1 to 8",
      "Bits 9 to 10",
      "Bits 30 to 31"
    ],
    "ans": 0,
    "exp": "Bits 1–8 = Label (octal), Bits 9–10 = SDI, Bits 11–29 = Data, Bits 30–31 = SSM, Bit 32 = Parity."
  },
  {
    "id": "M05-6",
    "mod": "M05",
    "q": "What is a major advantage of fiber-optic cabling over copper wire in aircraft data networks?",
    "opts": [
      "Lower bend-radius sensitivity",
      "Immunity to Electromagnetic Interference (EMI) and reduced weight",
      "Higher DC power carrying capacity"
    ],
    "ans": 1,
    "exp": "Optical fibers transmit light pulses, eliminating EMI/HIRF crosstalk and saving significant wiring weight."
  },
  {
    "id": "M05-7",
    "mod": "M05",
    "q": "Which logic gate produces a LOW (0) output ONLY when all of its inputs are HIGH (1)?",
    "opts": [
      "NOR gate",
      "XOR gate",
      "NAND gate"
    ],
    "ans": 2,
    "exp": "NAND is an inverted AND gate: 1 AND 1 = 1, inverted to 0; all other combinations output 1."
  },
  {
    "id": "M05-8",
    "mod": "M05",
    "q": "What is the primary maintenance function of Built-In Test Equipment (BITE) in modern LRUs?",
    "opts": [
      "To self-test hardware and isolate faults to a specific Line Replaceable Unit",
      "To replace the need for EASA Form 1 certification",
      "To automatically splice broken wires"
    ],
    "ans": 0,
    "exp": "BITE logs faults to the Central Maintenance Computer (CMC) for rapid LRU fault isolation."
  },
  {
    "id": "M05-9",
    "mod": "M05",
    "q": "In an EFIS cockpit, which display unit presents route waypoints, VOR/ILS course, and weather radar?",
    "opts": [
      "Primary Flight Display (PFD)",
      "Navigation Display (ND)",
      "Standby Altimeter"
    ],
    "ans": 1,
    "exp": "The PFD shows attitude/airspeed/altitude; the ND shows horizontal navigation, traffic, and weather."
  },
  {
    "id": "M05-10",
    "mod": "M05",
    "q": "How does an ARINC 629 data bus differ from ARINC 429?",
    "opts": [
      "It only carries analog voltages",
      "It is unidirectional with 1 transmitter",
      "It is bidirectional and allows up to 120 terminals to share one bus"
    ],
    "ans": 2,
    "exp": "ARINC 629 is a multi-transmitter, bidirectional bus using inductive current-mode couplers."
  },
  {
    "id": "M06-1",
    "mod": "M06",
    "q": "What is the primary purpose of Alclad coating on 2024-T3 aluminum alloy aircraft skin?",
    "opts": [
      "To increase tensile strength by 40%",
      "To provide galvanic corrosion protection to the alloy core",
      "To reduce aerodynamic skin friction"
    ],
    "ans": 1,
    "exp": "Pure aluminum cladding is anodic to the 2024 alloy core and protects it sacrificially."
  },
  {
    "id": "M06-2",
    "mod": "M06",
    "q": "Which solid rivet head marking identifies an AD (2117-T4) aluminum alloy rivet?",
    "opts": [
      "A single recessed dimple",
      "Two raised dashes",
      "A raised cross"
    ],
    "ans": 0,
    "exp": "AD (2117-T4) rivets have a dimple in the center of the head and need no re-heat treatment."
  },
  {
    "id": "M06-3",
    "mod": "M06",
    "q": "Filiform corrosion on aircraft surfaces typically appears as:",
    "opts": [
      "White powder between dissimilar metals",
      "Thread-like puffy filaments crawling beneath paint films",
      "Deep circular pits inside fuel tanks"
    ],
    "ans": 1,
    "exp": "Filiform corrosion is a special form of oxygen-concentration cell spreading under coatings in humid environments."
  },
  {
    "id": "M06-4",
    "mod": "M06",
    "q": "What flare angle is standard on AN/MS aircraft hydraulic flared tube fittings?",
    "opts": [
      "35°",
      "37°",
      "45°"
    ],
    "ans": 1,
    "exp": "AN/MS aviation fittings use a 37° flare; automotive/industrial SAE uses 45° and old AC uses 35°."
  },
  {
    "id": "M06-5",
    "mod": "M06",
    "q": "In the 4-digit wrought aluminum alloy numbering system, which series uses zinc as the main alloying element (e.g., 7075)?",
    "opts": [
      "2xxx series",
      "5xxx series",
      "7xxx series"
    ],
    "ans": 2,
    "exp": "2xxx = Copper (2024), 5xxx = Magnesium, 6xxx = Magnesium/Silicon, 7xxx = Zinc (high-strength 7075)."
  },
  {
    "id": "M06-6",
    "mod": "M06",
    "q": "Why must DD (2024-T4) solid rivets be stored in a freezer after solution heat treatment?",
    "opts": [
      "To delay age hardening so they stay soft enough to drive without cracking",
      "To shrink their diameter for interference fits",
      "To prevent galvanic corrosion during storage"
    ],
    "ans": 0,
    "exp": "Sub-zero storage retards precipitation hardening until the 'ice-box' rivets are driven."
  },
  {
    "id": "M06-7",
    "mod": "M06",
    "q": "Galvanic corrosion takes place when:",
    "opts": [
      "A single pure metal is heated above 200°C",
      "Two dissimilar metals are in electrical contact with an electrolyte present",
      "Paint is applied too thickly"
    ],
    "ans": 1,
    "exp": "The more anodic metal corrodes sacrificially when coupled with a more noble (cathodic) metal in moisture."
  },
  {
    "id": "M06-8",
    "mod": "M06",
    "q": "In the standard aircraft bolt designation AN6-12, what does the number '6' represent?",
    "opts": [
      "Shank diameter in sixteenths of an inch (6/16 in = 3/8 in)",
      "Bolt length in inches",
      "Tensile strength grade"
    ],
    "ans": 0,
    "exp": "The first number after AN gives the bolt diameter in 1/16-inch increments (AN6 = 6/16 = 3/8 inch)."
  },
  {
    "id": "M06-9",
    "mod": "M06",
    "q": "What core material is commonly bonded between composite face sheets in aircraft sandwich panels for high stiffness-to-weight ratio?",
    "opts": [
      "Solid lead plate",
      "Nomex or aluminum honeycomb",
      "Cast iron webbing"
    ],
    "ans": 1,
    "exp": "Honeycomb cores separate the skins like an I-beam web, maximizing bending stiffness at minimal weight."
  },
  {
    "id": "M06-10",
    "mod": "M06",
    "q": "Which form of corrosion develops between two tightly clamped metal surfaces subjected to microscopic vibration/rubbing?",
    "opts": [
      "Intergranular corrosion",
      "Microbial corrosion",
      "Fretting corrosion"
    ],
    "ans": 2,
    "exp": "Micro-motion breaks protective oxide films, producing dark powdery debris (often seen around working rivets)."
  },
  {
    "id": "M07-1",
    "mod": "M07",
    "q": "A 10-inch torque wrench is used with a 2-inch straight inline crowfoot extension to apply 60 lbf·in to a nut. What should the wrench dial read?",
    "opts": [
      "50 lbf·in",
      "60 lbf·in",
      "72 lbf·in"
    ],
    "ans": 0,
    "exp": "T_dial = T_req × L / (L + E) = 60 × 10 / (10 + 2) = 50 lbf·in."
  },
  {
    "id": "M07-2",
    "mod": "M07",
    "q": "Which Non-Destructive Testing (NDT) method is ONLY suitable for ferromagnetic materials?",
    "opts": [
      "Dye Penetrant Inspection (DPI)",
      "Magnetic Particle Inspection (MPI)",
      "Eddy Current Inspection"
    ],
    "ans": 1,
    "exp": "MPI relies on magnetic flux leakage, so the component must be magnetizable (ferromagnetic)."
  },
  {
    "id": "M07-3",
    "mod": "M07",
    "q": "Under Regulation (EU) 2023/989, which EASA Part-66 B1.1 module still requires Essay Examinations?",
    "opts": [
      "Module 7 only",
      "Modules 7, 9, and 10",
      "Modules 7 and 10"
    ],
    "ans": 0,
    "exp": "EU 2023/989 removed essays from Modules 9 and 10, leaving Module 7 (2 essays) as the sole essay module."
  },
  {
    "id": "M07-4",
    "mod": "M07",
    "q": "When installing lockwire (safety wire) on two bolts, the wire must always be routed so that:",
    "opts": [
      "It tends to tighten both fasteners if either tries to back off",
      "It pulls both fasteners in the loosening direction",
      "It has fewer than 3 twists per inch"
    ],
    "ans": 0,
    "exp": "Safety wire must always exert a positive tightening pull (typically 6–8 twists per inch)."
  },
  {
    "id": "M07-5",
    "mod": "M07",
    "q": "What should you do first before measuring a shaft with an outside micrometer?",
    "opts": [
      "Clean the anvil and spindle faces and check the zero reading",
      "Tighten the spindle lock firmly",
      "Apply grease to the measuring faces"
    ],
    "ans": 0,
    "exp": "Dirt or zero error corrupts precision readings; always wipe the faces and confirm zero using the ratchet stop."
  },
  {
    "id": "M07-6",
    "mod": "M07",
    "q": "Which NDT technique uses high-frequency sound waves to detect subsurface flaws or measure skin thickness from one side?",
    "opts": [
      "Liquid Dye Penetrant",
      "Ultrasonic Inspection",
      "Magnetic Particle Inspection"
    ],
    "ans": 1,
    "exp": "Ultrasonic transducers send acoustic pulses through the part and measure echo reflections from flaws/back walls."
  },
  {
    "id": "M07-7",
    "mod": "M07",
    "q": "In sheet metal layout, what is the purpose of calculating Bend Allowance?",
    "opts": [
      "To find the exact flat length of metal required along the neutral axis for a bend",
      "To measure the rivet head diameter",
      "To determine the paint drying time"
    ],
    "ans": 0,
    "exp": "Bend allowance accounts for metal stretching on the outside and compressing on the inside of the bend radius."
  },
  {
    "id": "M07-8",
    "mod": "M07",
    "q": "Why must an aircraft and fuel tanker be electrically bonded together before opening fuel filler caps?",
    "opts": [
      "To power the aircraft fuel gauges",
      "To prevent fuel siphoning",
      "To equalize electrostatic charge and prevent a spark igniting fuel vapors"
    ],
    "ans": 2,
    "exp": "Flowing Jet-A1 builds static electricity; bonding equalizes potential before any fuel vapor is exposed."
  },
  {
    "id": "M07-9",
    "mod": "M07",
    "q": "What is the standard minimum edge distance for solid aluminum rivets in sheet metal work?",
    "opts": [
      "1 × rivet diameter (1D)",
      "2 × rivet diameter (2D)",
      "4 × rivet diameter (4D)"
    ],
    "ans": 1,
    "exp": "Minimum edge distance is 2D from the rivet hole center to the sheet edge to prevent tear-out."
  },
  {
    "id": "M07-10",
    "mod": "M07",
    "q": "For an accurate aircraft Weight & Balance weighing, where should the weighing be performed?",
    "opts": [
      "Inside a closed hangar with doors shut to eliminate wind/draft errors",
      "On an open windy ramp with engines idling",
      "On a sloped taxiway with wheel chocks removed"
    ],
    "ans": 0,
    "exp": "Even light hangar drafts generate aerodynamic lift on large wings, distorting scale readings."
  },
  {
    "id": "M08-1",
    "mod": "M08",
    "q": "What are the ISA (International Standard Atmosphere) sea-level temperature and pressure values?",
    "opts": [
      "15°C and 1013.25 hPa",
      "20°C and 1000.0 hPa",
      "0°C and 1013.25 hPa"
    ],
    "ans": 0,
    "exp": "ISA sea level is 15°C (288.15 K), 1013.25 hPa (29.92 inHg), and density 1.225 kg/m³."
  },
  {
    "id": "M08-2",
    "mod": "M08",
    "q": "An aircraft wing always stalls when:",
    "opts": [
      "Airspeed drops below 100 knots",
      "The critical Angle of Attack is exceeded",
      "Engine thrust drops to idle"
    ],
    "ans": 1,
    "exp": "Stall is strictly a function of exceeding the critical AoA, regardless of speed or attitude."
  },
  {
    "id": "M08-3",
    "mod": "M08",
    "q": "Why do high-speed jet airliners use swept-back wings?",
    "opts": [
      "To increase low-speed lift during landing",
      "To increase the Critical Mach Number (delay shockwave formation)",
      "To eliminate induced drag completely"
    ],
    "ans": 1,
    "exp": "Wing sweep reduces the chordwise airflow component, raising M_crit and delaying wave drag."
  },
  {
    "id": "M08-4",
    "mod": "M08",
    "q": "Extending trailing-edge flaps increases wing camber, which:",
    "opts": [
      "Increases CL_max and lowers stall speed",
      "Decreases drag during approach",
      "Raises stall speed"
    ],
    "ans": 0,
    "exp": "Flaps increase lift coefficient (CL_max) for slower takeoff/landing speeds while also increasing drag."
  },
  {
    "id": "M08-5",
    "mod": "M08",
    "q": "What is the ISA standard temperature lapse rate in the troposphere (0 to 36,090 ft)?",
    "opts": [
      "-1.98°C per 1,000 ft",
      "-5.0°C per 1,000 ft",
      "+1.98°C per 1,000 ft"
    ],
    "ans": 0,
    "exp": "Temperature drops at 1.98°C/1000 ft (6.5°C/km) until reaching -56.5°C at the tropopause."
  },
  {
    "id": "M08-6",
    "mod": "M08",
    "q": "Induced drag on a finite wing is a direct by-product of:",
    "opts": [
      "Skin roughness alone",
      "Lift generation and resulting wingtip vortices",
      "Fuselage frontal area"
    ],
    "ans": 1,
    "exp": "High-pressure air under the wing spills around the tip to the low-pressure top, creating vortices and downwash."
  },
  {
    "id": "M08-7",
    "mod": "M08",
    "q": "How do upturned winglets improve cruise fuel efficiency on modern airliners?",
    "opts": [
      "By increasing fuselage pressurization",
      "By increasing parasite drag",
      "By weakening wingtip vortices and reducing induced drag"
    ],
    "ans": 2,
    "exp": "Winglets diffuse wingtip vortex circulation, effectively increasing aspect ratio without excessive span."
  },
  {
    "id": "M08-8",
    "mod": "M08",
    "q": "For positive longitudinal static stability, the aircraft’s Center of Gravity (CG) must be located:",
    "opts": [
      "Forward of the Neutral Point",
      "Aft of the Neutral Point",
      "Directly at the tailplane trailing edge"
    ],
    "ans": 0,
    "exp": "CG forward of the Neutral Point produces a restoring nose-down pitching moment when AoA increases."
  },
  {
    "id": "M08-9",
    "mod": "M08",
    "q": "What is the primary aerodynamic benefit of deploying leading-edge slats?",
    "opts": [
      "Reducing wing area during cruise",
      "Re-energizing the upper boundary layer to increase the stalling Angle of Attack",
      "Eliminating the need for a rudder"
    ],
    "ans": 1,
    "exp": "Slats duct high-energy air from beneath the leading edge over the upper surface, delaying flow separation."
  },
  {
    "id": "M08-10",
    "mod": "M08",
    "q": "Why does adverse yaw occur when rolling an aircraft into a turn with conventional ailerons?",
    "opts": [
      "Engine thrust becomes asymmetric",
      "The vertical stabilizer stalls",
      "The downgoing aileron produces greater lift and induced drag than the upgoing aileron"
    ],
    "ans": 2,
    "exp": "Extra induced drag on the rising wing pulls the aircraft nose opposite to the direction of roll."
  },
  {
    "id": "M09-1",
    "mod": "M09",
    "q": "In the SHELL model of human factors, the central 'L' represents:",
    "opts": [
      "Legislation",
      "Liveware (the human at the center)",
      "Logistics"
    ],
    "ans": 1,
    "exp": "SHELL = Software, Hardware, Environment, Liveware, and the central Liveware (technician)."
  },
  {
    "id": "M09-2",
    "mod": "M09",
    "q": "In James Reason’s 'Swiss Cheese' accident causation model, an accident occurs when:",
    "opts": [
      "A single minor slip happens in the hangar",
      "Holes in multiple organizational and human defense layers align",
      "An aircraft exceeds its flight hours"
    ],
    "ans": 1,
    "exp": "Latent conditions and active failures aligning across barriers allow a hazard to cause an accident."
  },
  {
    "id": "M09-3",
    "mod": "M09",
    "q": "Which practice is most effective for preventing maintenance errors during a shift change?",
    "opts": [
      "Relying on memory and verbal chat only",
      "Combining a written handover log with a face-to-face walkthrough",
      "Starting the next shift without disturbing the outgoing engineer"
    ],
    "ans": 1,
    "exp": "Dual written + verbal handover ensures incomplete steps and open panels are explicitly tracked."
  },
  {
    "id": "M09-4",
    "mod": "M09",
    "q": "What is the core principle of a 'Just Culture' in an EASA Part-145 organization?",
    "opts": [
      "Zero punishment for any action including deliberate sabotage",
      "Encouraging honest error reporting while holding willful/reckless violations accountable",
      "Punishing every human error to prevent recurrence"
    ],
    "ans": 1,
    "exp": "Just Culture separates honest human error from gross negligence or willful violations."
  },
  {
    "id": "M09-5",
    "mod": "M09",
    "q": "What is 'confirmation bias' during aircraft fault troubleshooting?",
    "opts": [
      "Seeking evidence that supports an initial guess while overlooking contradicting facts",
      "Double-checking torque values with a second engineer",
      "Verifying part numbers against the IPC"
    ],
    "ans": 0,
    "exp": "Confirmation bias causes technicians to lock onto a first hypothesis and miss the real root cause."
  },
  {
    "id": "M09-6",
    "mod": "M09",
    "q": "Which photoreceptor cells in the human retina are primarily responsible for night (low-light) and peripheral vision?",
    "opts": [
      "Cones",
      "Rods",
      "Optic blind spot"
    ],
    "ans": 1,
    "exp": "Cones handle daylight color and fine detail; rods are far more light-sensitive for night/peripheral vision."
  },
  {
    "id": "M09-7",
    "mod": "M09",
    "q": "During night-shift maintenance, when does the human circadian rhythm typically reach its lowest alertness trough?",
    "opts": [
      "10:00 to 12:00",
      "18:00 to 20:00",
      "02:00 to 05:00"
    ],
    "ans": 2,
    "exp": "Core body temperature and alertness hit their lowest point in the early pre-dawn hours (~02:00–05:00)."
  },
  {
    "id": "M09-8",
    "mod": "M09",
    "q": "Within the 'Dirty Dozen', what does 'Norms' refer to?",
    "opts": [
      "Informal workplace shortcuts ('the way we do things here') that bypass written manuals",
      "Official EASA acceptable means of compliance",
      "Standard torque charts"
    ],
    "ans": 0,
    "exp": "Negative norms normalize unapproved shortcuts through peer pressure and habit."
  },
  {
    "id": "M09-9",
    "mod": "M09",
    "q": "What is the most reliable defense against complacency during familiar, repetitive inspections?",
    "opts": [
      "Skipping steps you have memorized",
      "Following the written task card methodically and performing required independent inspections",
      "Working faster to finish early"
    ],
    "ans": 1,
    "exp": "Checklist discipline and dual/independent inspections catch assumptions caused by routine familiarity."
  },
  {
    "id": "M09-10",
    "mod": "M09",
    "q": "Under Regulation (EU) 2023/989, what is the EASA Part-66 B1.1 exam format for Module 9 (Human Factors)?",
    "opts": [
      "20 MCQs plus 1 essay",
      "40 MCQs plus 2 essays",
      "28 MCQs in 35 minutes (no essay)"
    ],
    "ans": 2,
    "exp": "Reg. (EU) 2023/989 removed the Module 9 essay and set the MCQ exam to 28 questions (35 min)."
  },
  {
    "id": "M10-1",
    "mod": "M10",
    "q": "Which EU Basic Regulation establishes EASA and the overarching common civil aviation safety rules?",
    "opts": [
      "Regulation (EU) 2018/1139",
      "Regulation (EC) 2042/2003",
      "ICAO Annex 14"
    ],
    "ans": 0,
    "exp": "Regulation (EU) 2018/1139 replaced (EC) 216/2008 as the current EASA Basic Regulation."
  },
  {
    "id": "M10-2",
    "mod": "M10",
    "q": "Under EASA Part-66.A.20(b), what recent maintenance experience must a certifying engineer hold to exercise license privileges?",
    "opts": [
      "6 months in the preceding 24 months",
      "12 months in the preceding 36 months",
      "3 months in the preceding 12 months"
    ],
    "ans": 0,
    "exp": "Part-66.A.20(b)(2) requires 6 months of relevant maintenance experience in the preceding 2-year period."
  },
  {
    "id": "M10-3",
    "mod": "M10",
    "q": "What document serves as the Authorised Release Certificate for an aircraft component overhauled by a Part-145 organization?",
    "opts": [
      "EASA Form 1",
      "EASA Form 52",
      "Certificate of Registration"
    ],
    "ans": 0,
    "exp": "EASA Form 1 certifies that a component was manufactured or maintained in accordance with approved data."
  },
  {
    "id": "M10-4",
    "mod": "M10",
    "q": "Which EASA regulation covers Continuing Airworthiness Management Organisations for commercial air transport?",
    "opts": [
      "Part-CAMO (Annex Vc)",
      "Part-147",
      "Part-21 Subpart F"
    ],
    "ans": 0,
    "exp": "Part-CAMO replaced Part-M Subpart G and incorporates SMS requirements for continuing airworthiness."
  },
  {
    "id": "M10-5",
    "mod": "M10",
    "q": "Who issues the Certificate of Release to Service (CRS) following base maintenance of a complex motor-powered aircraft in a Part-145 organization?",
    "opts": [
      "Category A certifying staff",
      "Category C certifying staff (supported by B1/B2 support staff)",
      "The flight crew"
    ],
    "ans": 1,
    "exp": "Base maintenance CRS on large aircraft is signed by Category C staff after B1/B2 support staff sign off tasks."
  },
  {
    "id": "M10-6",
    "mod": "M10",
    "q": "Why does EASA issue an Airworthiness Directive (AD)?",
    "opts": [
      "To mandate corrective actions when an unsafe condition is found on a type design",
      "To advertise optional cabin upgrades",
      "To replace the Aircraft Maintenance Manual"
    ],
    "ans": 0,
    "exp": "ADs are mandatory continuing airworthiness instructions addressing verified safety hazards."
  },
  {
    "id": "M10-7",
    "mod": "M10",
    "q": "An operator’s Minimum Equipment List (MEL) is developed from the Master MEL (MMEL) and must be:",
    "opts": [
      "Less restrictive than the MMEL",
      "Identical for every airline worldwide",
      "Equal to or more restrictive than the MMEL"
    ],
    "ans": 2,
    "exp": "An airline MEL can never permit dispatch under conditions looser than the certified MMEL."
  },
  {
    "id": "M10-8",
    "mod": "M10",
    "q": "How long is an EASA Part-66 Aircraft Maintenance Licence (AML) valid before renewal is required?",
    "opts": [
      "2 years",
      "5 years",
      "10 years"
    ],
    "ans": 1,
    "exp": "Under Part-66.A.40, an AML remains valid for 5 years from issue or last amendment/renewal."
  },
  {
    "id": "M10-9",
    "mod": "M10",
    "q": "Which EASA Part-66 category covers aircraft structure, powerplant, mechanical/electrical systems, plus avionic LRUs requiring simple tests?",
    "opts": [
      "Category B1",
      "Category B2",
      "Category A"
    ],
    "ans": 0,
    "exp": "B1 covers mechanical/powerplant/electrical + simple-test avionic LRUs; B2 covers full avionics/electrical."
  },
  {
    "id": "M10-10",
    "mod": "M10",
    "q": "Under EASA Part-145, for how long must an approved maintenance organization retain detailed maintenance records after releasing an aircraft or component?",
    "opts": [
      "6 months",
      "1 year",
      "3 years"
    ],
    "ans": 2,
    "exp": "Part-145.A.55 requires maintenance records and CRS copies to be kept for at least 3 years."
  },
  {
    "id": "M11-1",
    "mod": "M11",
    "q": "Which hydraulic seal material is compatible with Skydrol (phosphate ester) fire-resistant hydraulic fluid?",
    "opts": [
      "Buna-N (Nitrile)",
      "Ethylene Propylene (EPR / EPDM)",
      "Natural rubber"
    ],
    "ans": 1,
    "exp": "Phosphate ester fluids attack Buna-N/neoprene seals; EPR/EPDM or PTFE seals must be used."
  },
  {
    "id": "M11-2",
    "mod": "M11",
    "q": "How is cabin altitude normally controlled in a pressurized transport aircraft?",
    "opts": [
      "By varying engine bleed air RPM",
      "By modulating the cabin Outflow Valve opening",
      "By opening the emergency negative pressure relief valve"
    ],
    "ans": 1,
    "exp": "Air inflow from packs is relatively constant; the Outflow Valve meters air leaving the fuselage."
  },
  {
    "id": "M11-3",
    "mod": "M11",
    "q": "In an oleo-pneumatic landing gear shock strut, what absorbs the initial landing impact energy?",
    "opts": [
      "Compressing the nitrogen gas only",
      "Forcing hydraulic fluid through a metering orifice",
      "Deflecting the steel coil spring"
    ],
    "ans": 1,
    "exp": "Hydraulic oil forced past the metering pin/orifice converts impact kinetic energy into heat; nitrogen acts as the spring."
  },
  {
    "id": "M11-4",
    "mod": "M11",
    "q": "In a semi-monocoque fuselage, which longitudinal members primarily resist fuselage bending loads alongside the skin?",
    "opts": [
      "Formers and bulkheads",
      "Stringers and longerons",
      "Ribs and gussets"
    ],
    "ans": 1,
    "exp": "Longerons and stringers run lengthwise to carry axial bending tension/compression loads."
  },
  {
    "id": "M11-5",
    "mod": "M11",
    "q": "How does an Air Cycle Machine (ACM) inside an ECS pack cool hot engine bleed air?",
    "opts": [
      "Compressing, ram-air heat-exchanging, and expanding the air across a turbine",
      "Passing bleed air over liquid nitrogen tanks",
      "Mixing bleed air directly with wing fuel"
    ],
    "ans": 0,
    "exp": "Work extraction as compressed bleed air expands through the ACM turbine causes a large temperature drop."
  },
  {
    "id": "M11-6",
    "mod": "M11",
    "q": "Why do large transport aircraft integral wing fuel tanks incorporate surge tanks and NACA vent scoops?",
    "opts": [
      "To heat the fuel before combustion",
      "To equalize tank pressure during climb/descent and safely handle fuel expansion",
      "To separate water by centrifuging"
    ],
    "ans": 1,
    "exp": "Venting prevents structural overpressure or tank collapse while NACA scoops provide slight positive ram pressure."
  },
  {
    "id": "M11-7",
    "mod": "M11",
    "q": "What is a primary function of a gas-charged hydraulic accumulator in an aircraft hydraulic system?",
    "opts": [
      "To filter metallic debris from fluid",
      "To cool return-line hydraulic fluid",
      "To dampen pressure pulsations and store pressurized fluid for peak/emergency demand"
    ],
    "ans": 2,
    "exp": "Accumulators absorb pump ripples, handle thermal expansion, and supply emergency pressure (e.g., brakes)."
  },
  {
    "id": "M11-8",
    "mod": "M11",
    "q": "Which extinguishing agent is standard in commercial airliner engine nacelle and APU fire bottles?",
    "opts": [
      "Halon 1301 (Bromotrifluoromethane)",
      "Water-glycol foam",
      "Dry sodium bicarbonate powder"
    ],
    "ans": 0,
    "exp": "Halon 1301 chemically interrupts combustion cleanly without leaving corrosive residue in engine bays."
  },
  {
    "id": "M11-9",
    "mod": "M11",
    "q": "What is the primary purpose of a Yaw Damper on a swept-wing jet transport aircraft?",
    "opts": [
      "To steer the nosewheel on the runway",
      "To automatically counter Dutch Roll oscillation using small rudder deflections",
      "To trim the horizontal stabilizer"
    ],
    "ans": 1,
    "exp": "Swept wings are prone to coupled yaw-roll (Dutch Roll); the yaw damper suppresses it automatically."
  },
  {
    "id": "M11-10",
    "mod": "M11",
    "q": "How are wing leading-edge slats typically protected against icing on large turbofan airliners?",
    "opts": [
      "Pneumatic rubber de-ice boots",
      "Alcohol weeping panels",
      "Hot engine compressor bleed air routed through internal piccolo tubes"
    ],
    "ans": 2,
    "exp": "Thermal anti-icing sprays hot bleed air from perforated piccolo tubes onto the inner slat skin."
  },
  {
    "id": "M15-1",
    "mod": "M15",
    "q": "In a modern high-bypass turbofan engine, approximately what proportion of total thrust is generated by the bypass fan?",
    "opts": [
      "20% to 30%",
      "50% exactly",
      "75% to 85%"
    ],
    "ans": 2,
    "exp": "High-bypass fans accelerate a large mass of cold air moderately, generating ~75–85% of total thrust efficiently."
  },
  {
    "id": "M15-2",
    "mod": "M15",
    "q": "The thermodynamic cycle of a gas turbine engine (Brayton Cycle) features combustion at approximately:",
    "opts": [
      "Constant volume",
      "Constant pressure",
      "Constant temperature"
    ],
    "ans": 1,
    "exp": "Unlike piston engines (Otto constant-volume), gas turbines burn fuel continuously at near-constant pressure."
  },
  {
    "id": "M15-3",
    "mod": "M15",
    "q": "What is the primary purpose of compressor bleed valves and Variable Stator Vanes (VSVs)?",
    "opts": [
      "To increase EGT during takeoff",
      "To prevent compressor stall and surge at low/intermediate RPM",
      "To cool the exhaust cone"
    ],
    "ans": 1,
    "exp": "Bleed valves dump excess air and VSVs optimize blade incidence angles during acceleration and low-RPM operation."
  },
  {
    "id": "M15-4",
    "mod": "M15",
    "q": "Why is Exhaust Gas Temperature (EGT / ITT) strictly monitored during engine start and takeoff?",
    "opts": [
      "To prevent fuel freezing in the manifold",
      "To protect turbine blades and NGVs from thermal creep and melting",
      "To maximize cabin bleed pressure"
    ],
    "ans": 1,
    "exp": "The High-Pressure Turbine (HPT) faces extreme centrifugal and thermal stress; over-temp causes blade creep."
  },
  {
    "id": "M15-5",
    "mod": "M15",
    "q": "In an axial-flow compressor stage, what is the role of the stator vanes aft of each rotor row?",
    "opts": [
      "To diffuse airflow (raising static pressure) and align it onto the next rotor stage",
      "To ignite the fuel-air mixture",
      "To accelerate airflow to supersonic velocity"
    ],
    "ans": 0,
    "exp": "Stator passages are divergent, converting kinetic energy into static pressure and correcting swirl angle."
  },
  {
    "id": "M15-6",
    "mod": "M15",
    "q": "What does the acronym FADEC stand for on modern gas turbine engines?",
    "opts": [
      "Fuel Air Differential Exhaust Controller",
      "Full Authority Digital Engine Control",
      "Fan Axial Drive Electronic Computer"
    ],
    "ans": 1,
    "exp": "FADEC digitally manages fuel metering, VSVs, bleed valves, starting, and thrust ratings automatically."
  },
  {
    "id": "M15-7",
    "mod": "M15",
    "q": "Which cockpit indication identifies a 'Hot Start' during gas turbine engine starting?",
    "opts": [
      "Zero oil pressure with normal EGT",
      "N1 overspeeding past 110%",
      "EGT rising rapidly toward or beyond limits while RPM fails to accelerate normally"
    ],
    "ans": 2,
    "exp": "Excess fuel with insufficient airflow causes rapid EGT spikes; immediate fuel cutoff is required."
  },
  {
    "id": "M15-8",
    "mod": "M15",
    "q": "What is the purpose of a labyrinth seal in a gas turbine engine main bearing chamber?",
    "opts": [
      "To contain lubricating oil using pressurized sealing air and stepped knife-edges",
      "To balance fan blades dynamically",
      "To filter solid carbon from fuel"
    ],
    "ans": 0,
    "exp": "Pressurized compressor bleed air flows inward across labyrinth fins, keeping oil inside the sump."
  },
  {
    "id": "M15-9",
    "mod": "M15",
    "q": "Why do large turbofan engines employ multi-spool concentric shafts (e.g., N1 and N2)?",
    "opts": [
      "To eliminate the need for lubricating oil",
      "To let low- and high-pressure compressors run at their own optimal speeds, improving surge margin",
      "To reverse exhaust flow during cruise"
    ],
    "ans": 1,
    "exp": "Splitting the compressor into independent spools lets each section spin at its ideal aerodynamic speed."
  },
  {
    "id": "M15-10",
    "mod": "M15",
    "q": "What is the purpose of a Magnetic Chip Detector (MCD) fitted in the engine oil scavenge line?",
    "opts": [
      "To measure oil viscosity",
      "To boost scavenge pump pressure",
      "To capture ferrous wear particles as an early warning of bearing or gear distress"
    ],
    "ans": 2,
    "exp": "Ferrous metal flakes bridge the MCD magnet gap, triggering inspection before catastrophic bearing failure."
  },
  {
    "id": "M17-1",
    "mod": "M17",
    "q": "Why does a propeller blade have geometric twist (larger blade angle at the root, smaller at the tip)?",
    "opts": [
      "To maintain a nearly uniform Angle of Attack along the entire blade",
      "To make blade manufacturing cheaper",
      "To increase tip Mach number"
    ],
    "ans": 0,
    "exp": "Linear rotational speed increases from hub to tip (v = ωr), so blade pitch decreases outward for uniform AoA."
  },
  {
    "id": "M17-2",
    "mod": "M17",
    "q": "What happens when a propeller is placed in the feathered position after an engine failure?",
    "opts": [
      "Blades move to fine pitch for maximum windmill RPM",
      "Blades turn edge-on (~85–90°) to airflow to stop rotation and minimize drag",
      "Blades reverse thrust to slow the aircraft"
    ],
    "ans": 1,
    "exp": "Feathering aligns the chord nearly parallel to airflow, eliminating windmilling drag and asymmetric yaw."
  },
  {
    "id": "M17-3",
    "mod": "M17",
    "q": "During constant-speed operation, if the pilot increases engine throttle without moving the propeller lever, the governor will:",
    "opts": [
      "Increase blade pitch angle (coarser) to hold constant RPM",
      "Decrease blade pitch angle (finer) to raise RPM",
      "Feather the propeller automatically"
    ],
    "ans": 0,
    "exp": "Extra torque tries to overspeed the prop; flyweights move outward and the governor increases blade angle to absorb the power."
  },
  {
    "id": "M17-4",
    "mod": "M17",
    "q": "What is the purpose of propeller synchrophasing on multi-engine turboprop aircraft?",
    "opts": [
      "Equalizing fuel pressure across engines",
      "Matching RPM and holding a fixed phase angle between blades to cut cabin noise/vibration",
      "Synchronizing landing gear retraction"
    ],
    "ans": 1,
    "exp": "Synchrophasing locks both RPM and relative angular blade positions to eliminate beat vibration."
  },
  {
    "id": "M17-5",
    "mod": "M17",
    "q": "What is the difference between a propeller’s Geometric Pitch and Effective Pitch?",
    "opts": [
      "Geometric pitch is theoretical advance without slip; effective pitch is actual forward advance per revolution",
      "Geometric pitch is always smaller than effective pitch",
      "Effective pitch only applies on the ground"
    ],
    "ans": 0,
    "exp": "Propeller slip = Geometric Pitch minus Effective Pitch."
  },
  {
    "id": "M17-6",
    "mod": "M17",
    "q": "In which turboprop operating mode does the power lever directly command blade pitch angle (including reverse) for ground handling?",
    "opts": [
      "Alpha range",
      "Beta range",
      "Feather range"
    ],
    "ans": 1,
    "exp": "Beta range gives direct mechanical/hydraulic blade-angle control for taxiing and reverse braking."
  },
  {
    "id": "M17-7",
    "mod": "M17",
    "q": "Why is propeller blade tracking checked after a suspected strike or hub installation?",
    "opts": [
      "To test governor oil pressure",
      "To calibrate the cockpit tachometer",
      "To verify all blade tips follow the same rotational plane within AMM limits"
    ],
    "ans": 2,
    "exp": "Out-of-track blades indicate a bent blade, warped hub, or misaligned mounting flange."
  },
  {
    "id": "M17-8",
    "mod": "M17",
    "q": "How are modern turboprop propeller blades typically protected against ice accretion in flight?",
    "opts": [
      "Electrically heated rubber de-icing boots bonded to the inboard leading edges",
      "Hot engine exhaust ducted through hollow blades",
      "Pneumatic expanding boots"
    ],
    "ans": 0,
    "exp": "Cyclic electrical heating via slip rings and brushes sheds ice from the inner leading edges."
  },
  {
    "id": "M17-9",
    "mod": "M17",
    "q": "Why must small nicks or gouges on aluminum propeller blade leading edges be smoothly dressed out per the AMM?",
    "opts": [
      "To improve paint gloss",
      "To remove stress risers that can propagate into fatigue cracks and blade failure",
      "To reduce blade weight"
    ],
    "ans": 1,
    "exp": "Sharp nicks concentrate centrifugal and vibratory stresses, rapidly leading to fatigue failure."
  },
  {
    "id": "M17-10",
    "mod": "M17",
    "q": "When a constant-speed propeller enters an 'under-speed' condition, how does the governor respond?",
    "opts": [
      "Flyweights move outward and coarsen blade pitch",
      "The governor feathers the propeller immediately",
      "Flyweights tilt inward, porting oil to move blades to a finer pitch to restore RPM"
    ],
    "ans": 2,
    "exp": "Lower RPM weakens flyweight centrifugal force; the speeder spring pushes them inward to decrease pitch."
  }
];
