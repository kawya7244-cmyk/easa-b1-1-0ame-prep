export const MODULE7_ESSAYS = [
  {
    "id": "E07-1",
    "subModule": "7.18 / 7.20 · Non-Destructive Testing (NDT)",
    "title": "Liquid Dye Penetrant (DPI) vs. Magnetic Particle Inspection (MPI)",
    "timeMin": 20,
    "prompt": "Compare Liquid Dye Penetrant Inspection (DPI) and Magnetic Particle Inspection (MPI) for detecting defects in aircraft components. Outline the material suitability, main procedural steps, safety precautions, and post-inspection actions required for each method.",
    "checklist": [
      {
        "point": "Material suitability: DPI works on non-porous metals/ceramics (surface-breaking flaws only); MPI works ONLY on ferromagnetic materials (surface and slight sub-surface flaws).",
        "keywords": [
          "ferromagnetic",
          "non-porous",
          "surface"
        ]
      },
      {
        "point": "Pre-cleaning requirement: Thorough removal of paint, grease, oil, and corrosion before inspection (avoiding mechanical blasting/smearing that closes cracks).",
        "keywords": [
          "pre-clean",
          "clean",
          "grease",
          "paint"
        ]
      },
      {
        "point": "DPI steps: Apply penetrant, allow dwell time, remove excess carefully (do not over-wash), apply developer to draw out bleed-out, inspect under white/UV light.",
        "keywords": [
          "dwell",
          "developer",
          "bleed",
          "uv"
        ]
      },
      {
        "point": "MPI steps: Magnetize component (longitudinal & circular fields to catch cracks in all directions), apply ferrous iron particles (wet/dry, visible/fluorescent), inspect for flux leakage.",
        "keywords": [
          "magnet",
          "flux",
          "circular",
          "longitudinal"
        ]
      },
      {
        "point": "Safety precautions: PPE (gloves, eye protection, ventilation for solvent fumes), UV-A lamp eye safety, and electrical shock/arc-burn prevention during MPI.",
        "keywords": [
          "ppe",
          "ventilation",
          "eye",
          "gloves",
          "arc"
        ]
      },
      {
        "point": "Post-inspection for MPI: Mandatory demagnetization (to prevent compass interference and metallic debris attraction) and corrosion-inhibiting oil coating.",
        "keywords": [
          "demagnet",
          "compass"
        ]
      },
      {
        "point": "Post-inspection for DPI: Complete removal of developer/penetrant residues to prevent corrosion and restore protective surface finish.",
        "keywords": [
          "post-clean",
          "residue",
          "corrosion"
        ]
      },
      {
        "point": "Approved data & qualification: Performed strictly per NDT Manual / AMM by certified NDT personnel (e.g., EN 4179) with full logbook/workcard documentation.",
        "keywords": [
          "amm",
          "ndt",
          "certif",
          "document",
          "record"
        ]
      }
    ],
    "modelAnswer": "1. Suitability & Defect Detection\n• Dye Penetrant Inspection (DPI): Suitable for any clean, non-porous material (aluminum, titanium, stainless steel, composites/ceramics). Detects ONLY surface-breaking discontinuities via capillary action.\n• Magnetic Particle Inspection (MPI): Suitable ONLY for ferromagnetic materials (carbon/alloy steels). Detects surface and shallow sub-surface cracks by creating magnetic flux leakage that attracts fine iron particles.\n\n2. Pre-Cleaning (Critical for Both)\n• Remove paint, oil, grease, scale, and sealant using approved chemical cleaners/vapor degreasing per the NDT manual. Avoid abrasive grit-blasting or heavy wire brushing that could smear metal over fine cracks.\n\n3. Inspection Procedure\n• DPI: (a) Apply penetrant (visible or fluorescent) and allow the specified dwell time. (b) Carefully remove excess surface penetrant without flushing penetrant out of cracks. (c) Apply thin, uniform developer layer to draw penetrant back out ('bleed-out'). (d) Inspect under calibrated white light or UV-A (black) light in a darkened booth.\n• MPI: (a) Magnetize the part in two mutually perpendicular directions (circular and longitudinal magnetization) so flux lines intersect cracks at ~90°. (b) Apply wet or dry ferromagnetic particles (continuous or residual method). (c) Inspect for linear particle buildup indicating flux leakage.\n\n4. Safety & Post-Inspection Actions\n• Safety: Wear chemical-resistant gloves, goggles, and ensure ventilation for volatile solvents; shield eyes from UV lamps; prevent electrical arc burns on MPI contact prods.\n• Post-MPI: Always demagnetize the component and verify residual magnetism with a magnetometer (prevents magnetic compass errors and wear-particle attraction), then apply corrosion preventative.\n• Post-DPI: Thoroughly clean off developer/penetrant residues to prevent corrosive attack and restore protective coatings.\n• Documentation: Must be carried out by qualified NDT staff (EN 4179) using approved AMM/NDT procedures and recorded in maintenance documentation."
  },
  {
    "id": "E07-2",
    "subModule": "7.3 / 7.12 · Tools & Torque Procedures",
    "title": "Torque Wrench Calibration, Handling & Extension Math",
    "timeMin": 20,
    "prompt": "Explain the correct selection, pre-use checks, operating technique, and storage of a micrometer-type click torque wrench. Include the formula and a worked example for using an inline crowfoot extension, and state the effect of lubricant on fastener torque.",
    "checklist": [
      {
        "point": "Calibration & pre-use check: Verify valid calibration sticker/date, check scale units (lbf·in, lbf·ft, N·m), and inspect ratchet/drive for damage.",
        "keywords": [
          "calibrat",
          "sticker",
          "unit",
          "date"
        ]
      },
      {
        "point": "Range selection: Select a wrench where the required torque falls within the middle/usable accuracy band (typically 20%–80% of full scale).",
        "keywords": [
          "20%",
          "80%",
          "range",
          "scale"
        ]
      },
      {
        "point": "Operating technique: Pull smoothly and steadily at the center of the grip handle (never jerk, never use cheater bars, stop at the first click).",
        "keywords": [
          "smooth",
          "handle",
          "click",
          "jerk"
        ]
      },
      {
        "point": "Inline extension formula: T_dial = T_req × L / (L + E), where L is effective lever length (drive center to handle pivot) and E is extension length.",
        "keywords": [
          "l + e",
          "l/(l+e)",
          "lever",
          "extension"
        ]
      },
      {
        "point": "90-degree adapter rule: When an adapter is mounted at 90° to the wrench axis, effective lever length L does not change, so T_dial = T_req.",
        "keywords": [
          "90",
          "perpendicular",
          "unchanged"
        ]
      },
      {
        "point": "Worked calculation: Clear numeric example showing dial setting is lower than target torque when using a straight inline extension.",
        "keywords": [
          "example",
          "50",
          "calculate",
          "setting"
        ]
      },
      {
        "point": "Lubricant & thread condition: State dry vs. wet torque per AMM—lubricating a dry-specified bolt reduces friction and causes dangerous over-tensioning/bolt stretch.",
        "keywords": [
          "lubric",
          "dry",
          "friction",
          "stretch",
          "preload"
        ]
      },
      {
        "point": "Post-use care & storage: Return micrometer click wrench to its lowest scale setting (not below zero) to relieve internal spring tension, wipe clean, store in protective case.",
        "keywords": [
          "lowest",
          "spring",
          "case",
          "store"
        ]
      }
    ],
    "modelAnswer": "1. Selection & Pre-Use Checks\n• Confirm the required torque value, tolerance, and units (N·m, lbf·ft, or lbf·in) from the Aircraft Maintenance Manual (AMM).\n• Check the calibration sticker is within date and the tool serial number is logged in tool control.\n• Select a wrench sized so the target value lies within 20% to 80% of its full range for peak accuracy.\n\n2. Correct Operating Technique\n• Clean and inspect mating threads; run nuts down finger-tight first, then follow any multi-stage cross-tightening sequence in the AMM.\n• Apply a smooth, steady pull centered on the handgrip (avoid jerking, impacting, or using extension pipes). Stop immediately upon hearing/feeling the click—do not 'double-click'.\n\n3. Extension Adapter Math (Inline vs. 90°)\n• Inline (straight) extension increases total leverage, so the wrench dial must be set LOWER than required torque:\n  T_dial = T_req × L / (L + E)\n  where L = wrench effective length (drive square center to handle grip center) and E = extension length.\n• Worked Example: Required torque = 60 lbf·in, L = 10 in, inline crowfoot E = 2 in:\n  T_dial = 60 × 10 / (10 + 2) = 600 / 12 = 50 lbf·in.\n• 90° Adapter: Mounting the crowfoot at 90° to the wrench beam preserves lever arm L, so T_dial = T_req (no recalculation needed).\n\n4. Effect of Lubrication & Storage\n• Torque values are assumed DRY unless the AMM explicitly specifies a lubricant/anti-seize. Adding unauthorized oil lowers thread friction, generating excessive bolt preload that can yield or snap the fastener.\n• After use, unwind a click-type wrench to its lowest graduated setting to relax the calibrated internal spring, wipe clean, and return it to its protective box."
  },
  {
    "id": "E07-3",
    "subModule": "7.14 / 7.18 · Sheet Metal & Riveting",
    "title": "Aluminum Skin Patch Repair, Rivet Layout & Corrosion Protection",
    "timeMin": 20,
    "prompt": "Describe the step-by-step procedure for carrying out a flush or lap sheet metal patch repair on a damaged Alclad 2024-T3 fuselage skin, including damage cutout, material selection, rivet layout dimensions, installation checks, and corrosion protection.",
    "checklist": [
      {
        "point": "Reference data & classification: Consult the Structural Repair Manual (SRM) to verify whether damage is within allowable limits and classify as minor/major repair.",
        "keywords": [
          "srm",
          "repair manual",
          "allowable",
          "major"
        ]
      },
      {
        "point": "Damage removal & stress relief: Cut out cracked/corroded skin cleanly with smooth, generous corner radii (avoid sharp square corners that cause fatigue cracks).",
        "keywords": [
          "radius",
          "radii",
          "corner",
          "cutout",
          "smooth"
        ]
      },
      {
        "point": "Material & gauge matching: Match alloy and temper (e.g., 2024-T3 Alclad) and use equal or next-heavier standard sheet thickness per SRM, aligning grain direction.",
        "keywords": [
          "2024",
          "alclad",
          "thickness",
          "grain"
        ]
      },
      {
        "point": "Rivet spacing geometry: Minimum edge distance = 2D (2 × rivet diameter), minimum rivet pitch = 3D (typically 4D–6D), transverse pitch ≈ 0.75 × pitch.",
        "keywords": [
          "2d",
          "3d",
          "edge distance",
          "pitch"
        ]
      },
      {
        "point": "Drilling, deburring & Cleco clamping: Match-drill using proper bit size, clamp firmly with Clecos to prevent swarf between sheets, disassemble and deburr all holes.",
        "keywords": [
          "cleco",
          "deburr",
          "swarf",
          "clamp"
        ]
      },
      {
        "point": "Rivet length & shop head dimensions: Rivet shank protrusion ≈ 1.5D; finished driven shop head width ≈ 1.5D and height ≈ 0.5D.",
        "keywords": [
          "1.5d",
          "0.5d",
          "shop head",
          "buck"
        ]
      },
      {
        "point": "Corrosion protection: Apply chemical conversion coating (Alodine/Chromate), zinc-chromate/epoxy primer to faying surfaces, and polysulfide sealant (wet installation) where specified.",
        "keywords": [
          "alodine",
          "primer",
          "faying",
          "sealant"
        ]
      },
      {
        "point": "Final inspection & records: Check rivet heads with gauges for cracks/clinched heads/skin denting, verify smooth finish, and record repair in aircraft structural log/CRS.",
        "keywords": [
          "gauge",
          "inspect",
          "log",
          "crs"
        ]
      }
    ],
    "modelAnswer": "1. Assessment & Approved Data\n• Inspect the damaged skin and underlying frames/stringers using NDT if required. Consult the aircraft Structural Repair Manual (SRM) to verify repair limits and determine whether an approved SRM patch applies or OEM/DOA engineering approval is needed.\n\n2. Damage Cutout & Patch Fabrication\n• Trim out all cracks, dents, and corrosion cleanly using rounded corners (generous corner radii) to eliminate stress concentrations. Smooth and deburr all cut edges.\n• Cut the repair patch from matching Alclad 2024-T3 sheet of the same or next-heavier gauge per the SRM, aligning rolling grain direction with the parent skin.\n\n3. Rivet Layout & Preparation\n• Select approved solid rivets (e.g., MS20470 universal or MS20426 countersunk AD rivets) matching diameter (~3× skin thickness).\n• Maintain SRM rivet geometry: minimum edge distance = 2D (from hole center to edge), rivet pitch = 3D minimum (typically 4D–6D), and transverse row spacing ≈ 75% of pitch.\n• Secure the patch with Cleco fasteners in alternating holes during drilling so metal shavings (swarf) cannot wedge between sheets. Disassemble and deburr every hole cleanly.\n\n4. Corrosion Protection & Riveting\n• Treat bare aluminum edges with chemical conversion coating (Alodine) and apply approved epoxy primer to mating (faying) surfaces; use faying-surface sealant/wet-installed rivets if in a moisture/pressurized zone.\n• Select rivet length allowing ~1.5D shank protrusion beyond total grip thickness. Drive with rivet gun and bucking bar to form a uniform shop head measuring ~1.5D diameter and ~0.5D height.\n\n5. Post-Repair Inspection & Documentation\n• Inspect driven rivets with a rivet gauge for proper height/diameter, concentricity, and absence of cracks or skin smile marks. Restore exterior paint, clear all FOD, and log the repair location/SRM reference for Certificate of Release to Service (CRS)."
  },
  {
    "id": "E07-4",
    "subModule": "7.1 / 7.7 · Ground Handling & Electrical Safety",
    "title": "Aircraft Refuelling Safety, Static Bonding & Fire Precautions",
    "timeMin": 20,
    "prompt": "Detail the safety precautions, electrical bonding sequence, fire protection measures, and communication procedures required when pressure-refuelling a turbine airliner on the apron.",
    "checklist": [
      {
        "point": "Static hazard explanation: Flowing Jet-A1 through hoses/filters generates electrostatic charge capable of igniting fuel vapors if an unbonded spark jumps.",
        "keywords": [
          "static",
          "spark",
          "vapor",
          "electrostatic"
        ]
      },
      {
        "point": "Correct bonding sequence: Bond fuel tanker to ground/earth (if required by local SOP), bond tanker to aircraft grounding stud, and bond nozzle to aircraft BEFORE opening fuel caps/panel.",
        "keywords": [
          "bond",
          "before",
          "nozzle",
          "stud",
          "earth"
        ]
      },
      {
        "point": "Disconnect sequence: Disconnect bonding cables ONLY AFTER fuelling is complete and caps/panel covers are closed.",
        "keywords": [
          "after",
          "cap",
          "close",
          "disconnect"
        ]
      },
      {
        "point": "Fire safety & exclusion zone: Establish fuel safety zone (typically 3–6 m around vents/panel), position serviceable CO2/dry powder fire extinguishers nearby, strictly no smoking/open flames.",
        "keywords": [
          "extinguisher",
          "zone",
          "smoking",
          "flame",
          "fire"
        ]
      },
      {
        "point": "Electrical & avionics restrictions: Do NOT switch aircraft electrical circuits/breakers unnecessarily, keep weather radar and HF/VHF transmitting radios OFF, avoid non-EX ground equipment near vents.",
        "keywords": [
          "radar",
          "radio",
          "switch",
          "electrical"
        ]
      },
      {
        "point": "Vehicle positioning & escape route: Park fuel bowser with clear unobstructed forward exit path (never block emergency evacuation slides/exits if passengers are onboard).",
        "keywords": [
          "exit",
          "escape",
          "park",
          "passenger",
          "slide"
        ]
      },
      {
        "point": "Spill & lightning procedures: Suspend refuelling during nearby thunderstorms/lightning; shut off flow immediately and notify airport fire services for significant fuel spills.",
        "keywords": [
          "lightning",
          "thunder",
          "spill",
          "stop"
        ]
      },
      {
        "point": "Fuel quality & dead-man control: Verify correct fuel grade (Jet-A1), water-free sample check, use dead-man switch continuously, and verify quantity/balance against flight crew order.",
        "keywords": [
          "jet-a1",
          "grade",
          "water",
          "dead-man",
          "quantity"
        ]
      }
    ],
    "modelAnswer": "1. Electrostatic Hazard & Bonding Sequence\n• Pumping Jet-A1 at high flow rates through hoses and micro-filters generates significant electrostatic charge.\n• Before opening any refuelling panel or gravity cap: (1) Bond the fuelling vehicle/dispenser to an approved apron earth point (where locally specified). (2) Connect the bonding cable from the tanker to a dedicated unpainted aircraft grounding/bonding point. (3) For over-wing gravity fuelling, clip the nozzle bonding wire to the aircraft before removing the cap.\n• Reverse the sequence on completion: remove bonding cables ONLY after the hose is disconnected and filler caps/panels are securely closed.\n\n2. Apron Safety Zone & Fire Precautions\n• Maintain a clear refuelling safety zone around wing vents and the refuelling coupling—no smoking, naked flames, or hot work.\n• Position an adequate, in-date fire extinguisher (CO2 or dry chemical) within immediate reach of the operator.\n• Park the fuel bowser with an unobstructed forward drive-away path and ensure passenger doors/emergency slides remain clear (if refuelling with passengers onboard, follow airline/fire-watch procedures).\n\n3. Electrical, Avionics & Weather Restrictions\n• Do not connect/disconnect ground power units (GPUs) or operate unnecessary switches/circuit breakers during fuelling.\n• Ensure weather radar and high-power HF/VHF radio transmitters are OFF.\n• Halt refuelling immediately if an electrical storm/lightning approaches the airfield.\n\n4. Fuel Control & Emergency Spill Response\n• Confirm fuel grade (Jet-A1) and clean/bright water-free fuel sample. Operate the refuelling dead-man control continuously so flow stops instantly if released.\n• If a fuel spill occurs, cease pumping immediately, keep engines/APU/electrical equipment from starting, isolate the area, and alert airport fire services per SOP."
  },
  {
    "id": "E07-5",
    "subModule": "7.16 · Aircraft Weight & Balance",
    "title": "Aircraft Weighing Procedure & Center of Gravity (CG) Calculation",
    "timeMin": 20,
    "prompt": "Describe the preparation, environmental conditions, weighing procedure, and calculation steps required to determine the Basic Empty Weight and Center of Gravity (CG) of a turbine aeroplane.",
    "checklist": [
      {
        "point": "Environmental conditions: Weigh inside a closed hangar with doors shut and ventilation off to eliminate aerodynamic wind/draft lift errors.",
        "keywords": [
          "hangar",
          "closed",
          "wind",
          "draft"
        ]
      },
      {
        "point": "Aircraft fluid configuration: Drain usable fuel (leaving only trapped/unusable fuel), fill engine oil, hydraulic reservoirs, and fire bottles to normal operating levels per W&B manual.",
        "keywords": [
          "unusable",
          "fuel",
          "oil",
          "hydraulic"
        ]
      },
      {
        "point": "Cabin & equipment check: Remove loose tools, baggage, trash, and ground locks (or record as tare), verify standard cabin/emergency equipment inventory matches the checklist.",
        "keywords": [
          "equipment",
          "loose",
          "inventory",
          "checklist"
        ]
      },
      {
        "point": "Levelling the aircraft: Level both longitudinally and laterally using plumb bob/grid plate or spirit level on designated datum points.",
        "keywords": [
          "level",
          "plumb",
          "datum",
          "lateral",
          "longitudinal"
        ]
      },
      {
        "point": "Scales & tare weight: Use calibrated load cells (on jacks) or calibrated platform scales; zero scales prior to loading and record all tare items (chocks, jack pads, boards) to subtract from gross readings.",
        "keywords": [
          "calibrat",
          "scale",
          "load cell",
          "tare",
          "zero"
        ]
      },
      {
        "point": "CG calculation formula: Net Weight = Gross − Tare; Moment = Net Weight × Arm (from datum); CG = Total Moment / Total Net Weight (and convert to %MAC if required).",
        "keywords": [
          "moment",
          "arm",
          "total",
          "mac",
          "net"
        ]
      },
      {
        "point": "Repeatability check: Take at least two independent weight readings (e.g., lower and re-jack or re-roll) to confirm consistency within tolerance.",
        "keywords": [
          "two",
          "repeat",
          "twice",
          "tolerance"
        ]
      },
      {
        "point": "Documentation & CRS: Update the official Weight & Balance Schedule / Mass and Balance report, verify CG lies within limits, sign and file in the aircraft flight manual/tech log.",
        "keywords": [
          "schedule",
          "report",
          "limit",
          "sign",
          "manual"
        ]
      }
    ],
    "modelAnswer": "1. Hangar Environment & Pre-Weighing Preparation\n• Perform the weighing inside a closed hangar with doors shut and air conditioning/heaters turned off, as even gentle drafts produce lift on large wings and skew scale readings.\n• Prepare the aircraft strictly per the Weight & Balance Manual (WBM): drain all usable fuel leaving only residual/unusable fuel, top up engine oil, APU oil, and hydraulic fluids to full marks, empty potable water/waste tanks, and verify all required cabin/safety equipment is installed while removing loose tools and ballast.\n\n2. Equipment Setup & Levelling\n• Use in-date calibrated platform scales or under-jack electronic load cells. Allow electronic cells to warm up and zero them before loading.\n• Position the aircraft onto the scales/jacks and level it accurately both longitudinally and laterally using the AMM-specified plumb bob, inclinometer, or spirit level on the structural levelling lugs.\n• Record the exact weight of all 'tare' items sitting on the scales (wheel chocks, wooden blocks, jack adapters) so they can be subtracted from gross readings.\n\n3. Weighing & Calculations\n• Record gross weight at each weighing point (nose and left/right main gear or jack points). Repeat the reading after relieving/reapplying load to verify repeatability within tolerance.\n• Compute Net Weight at each point: Net Weight = Gross Reading − Tare Weight.\n• Multiply each Net Weight by its horizontal distance (Arm) from the Reference Datum (noting positive aft / negative forward signs) to obtain Moment: Moment = Weight × Arm.\n• Sum all Net Weights and all Moments, then calculate Empty CG:\n  CG = Total Moment / Total Net Weight\n  (Convert to %MAC using: %MAC = [(CG − LEMAC) / MAC] × 100.)\n\n4. Verification & Documentation\n• Verify the resulting Basic Empty Weight and CG fall within certified envelope limits, issue the updated Weight & Balance Report signed by authorized staff, and place it in the aircraft Flight Manual / tech log."
  },
  {
    "id": "E07-6",
    "subModule": "7.12 · Fastener Locking & Safety Wiring",
    "title": "Wire Locking (Safety Wiring) Standards & Inspection Criteria",
    "timeMin": 20,
    "prompt": "Explain the purpose and correct engineering standards for double-twist wire locking (safety wiring) aircraft fasteners, including wire selection, routing direction, twist density, pigtail finishing, and common defects that require rejection.",
    "checklist": [
      {
        "point": "Primary purpose: Provides positive mechanical security so vibration cannot loosen critical bolts, nuts, turnbuckles, or fluid couplings.",
        "keywords": [
          "positive",
          "vibration",
          "loosen",
          "security"
        ]
      },
      {
        "point": "Tightening direction rule: Wire must always enter and pull each fastener in the tightening (usually clockwise) direction so any tendency to back off increases wire tension.",
        "keywords": [
          "tighten",
          "clockwise",
          "tension",
          "pull"
        ]
      },
      {
        "point": "Wire material & gauge selection: Match AMM specification (typically stainless steel CRES, Inconel for high-temp engine zones, or soft copper/monel for emergency breakaway seals) and never reuse old wire.",
        "keywords": [
          "stainless",
          "inconel",
          "copper",
          "reuse",
          "amm"
        ]
      },
      {
        "point": "Double-twist technique & twist rate: Twist uniformly at approximately 6 to 8 twists per inch (depending on wire diameter) without over-twisting or kinking.",
        "keywords": [
          "6",
          "8",
          "twist",
          "inch",
          "uniform"
        ]
      },
      {
        "point": "Tension & routing: Wire must be taut between fasteners without excessive strain; route around the outside of bolt heads so the wire cannot slip over the head.",
        "keywords": [
          "taut",
          "slip",
          "head",
          "neutral"
        ]
      },
      {
        "point": "Pigtail finishing: Finish final fastener with 4 to 6 twists (~1/4 to 1/2 inch / 6–12 mm), cut cleanly, and bend the pigtail neatly inward/downward against the fastener to prevent hand injuries and FOD.",
        "keywords": [
          "pigtail",
          "bend",
          "tuck",
          "injury",
          "fod"
        ]
      },
      {
        "point": "Span & series limits: Do not wire more than 3 fasteners in series (or exceed maximum 24-inch total wire span per standard practice) unless specified by AMM.",
        "keywords": [
          "series",
          "three",
          "3",
          "span"
        ]
      },
      {
        "point": "Inspection & rejection defects: Reject wire showing plier nicks/scores, sharp kinks, loose slack, wrong pull direction, or over-twisted brittle strands; account for all clipped offcuts (FOD).",
        "keywords": [
          "nick",
          "kink",
          "slack",
          "reject",
          "offcut"
        ]
      }
    ],
    "modelAnswer": "1. Purpose & Material Selection\n• Wire locking provides positive mechanical retention against vibration-induced loosening on flight-critical fasteners, drain plugs, and connectors.\n• Select the exact wire diameter and alloy called out in the AMM (typically corrosion-resistant stainless steel for airframes, Inconel for high-temperature turbine sections, or annealed copper/monel for breakaway emergency switches). Never reuse safety wire.\n\n2. Routing Direction & Series Limits\n• Always route wire so the tension pulls every fastener in the tightening direction (clockwise for standard right-hand threads). If one bolt tries to turn counterclockwise, the wire tightens against the adjacent bolt.\n• Wrap the wire snugly around the outside of the bolt head so it cannot ride up and slip off. Typically limit series wiring to 2–3 closely spaced fasteners unless the AMM states otherwise.\n\n3. Twisting & Pigtail Standards\n• Using safety-wire pliers carefully (gripping only the waste ends to avoid nicking the active span), form smooth, even double-twists at approximately 6 to 8 twists per inch.\n• Keep the twisted span taut—neither sagging loosely nor over-strained.\n• Terminate the last fastener with a pigtail of 4 to 6 twists (~6–12 mm long), trim cleanly while holding the offcut to prevent FOD, and bend the sharp end neatly back/inward toward the bolt so technicians cannot cut their hands.\n\n4. Inspection & Rejection Criteria\n• Inspect thoroughly and replace immediately if the wire shows tool nicks/scratches, kinks, over-twisting (brittleness), insufficient tension, reversed pull direction, or an un-tucked sharp pigtail."
  },
  {
    "id": "E07-7",
    "subModule": "7.20 · Abnormal Events (Conditional Inspections)",
    "title": "Heavy Landing & Lightning Strike Conditional Inspections",
    "timeMin": 20,
    "prompt": "Outline the maintenance engineer’s inspection procedures following (a) a reported heavy/hard landing and (b) an in-flight lightning strike on a commercial jet airliner, including Phase 1/Phase 2 escalation and documentation.",
    "checklist": [
      {
        "point": "Trigger & initial crew debrief: Review pilot tech-log report and flight data (DFDR/QAR vertical G-load & landing weight) against AMM Chapter 05 conditional inspection thresholds.",
        "keywords": [
          "ata 05",
          "chapter 05",
          "dfdr",
          "g-load",
          "tech log"
        ]
      },
      {
        "point": "Phase 1 vs. Phase 2 structure: Perform Phase 1 (visual/external checks); if ANY damage is discovered or threshold exceeded, escalate immediately to deeper Phase 2 structural/NDT inspections.",
        "keywords": [
          "phase 1",
          "phase 2",
          "escalat"
        ]
      },
      {
        "point": "Heavy landing — landing gear checks: Inspect tires/wheels/brakes, oleo shock struts for leaks/bottoming/scoring, drag braces, trunnions, and gear attachment fittings.",
        "keywords": [
          "oleo",
          "trunnion",
          "tire",
          "strut",
          "gear"
        ]
      },
      {
        "point": "Heavy landing — airframe checks: Check fuselage skin wrinkling/buckling, wing-to-fuselage fairings, engine pylon mounts, cabin floor/door alignment, and fuel leaks.",
        "keywords": [
          "wrinkl",
          "buckl",
          "pylon",
          "door",
          "fuel leak"
        ]
      },
      {
        "point": "Lightning strike — entry/exit path: Trace full current path across aircraft extremities (radome, nose, wingtips, tailcone, static wicks) looking for burn marks, pitting, or delaminated composites.",
        "keywords": [
          "entry",
          "exit",
          "radome",
          "burn",
          "static wick"
        ]
      },
      {
        "point": "Lightning strike — bearings & bonding: Inspect flight control hinges/bearings (arc welding/pitting risk), bonding jumpers/braids, antennas, and fuel-tank fasteners for burn marks.",
        "keywords": [
          "bearing",
          "hinge",
          "bonding",
          "antenna",
          "arc"
        ]
      },
      {
        "point": "Avionics & compass check: Perform functional tests on affected avionics/navigation systems and carry out a standby magnetic compass swing/check for residual airframe magnetism.",
        "keywords": [
          "compass",
          "avionics",
          "magnet",
          "functional"
        ]
      },
      {
        "point": "Release & records: Rectify findings per SRM/AMM, record all Phase 1/2 inspection results in aircraft technical log, and issue Certificate of Release to Service (CRS) only when airworthy.",
        "keywords": [
          "crs",
          "record",
          "amm",
          "airworth"
        ]
      }
    ],
    "modelAnswer": "1. Initial Assessment (AMM Chapter 05)\n• Debrief the flight crew and review the Technical Log plus Quick Access Recorder / DFDR data (vertical acceleration in Gs and landing mass) to determine which AMM Chapter 05 unscheduled/conditional inspection applies.\n• Conditional checks are structured into Phase 1 (initial visual/external) and Phase 2 (detailed disassembly/NDT). Any defect found in Phase 1 mandates immediate escalation to Phase 2.\n\n2. Heavy / Hard Landing Inspection\n• Landing Gear: Check tires for cuts/flat spots, wheels/brakes for cracks, oleo struts for chrome scoring, fluid leaks, or abnormal extension, and inspect gear attachment trunnions, side/drag stays, and doors.\n• Airframe & Engines: Inspect fuselage crown/belly skins for wrinkling, buckled stringers, or popped/smoking rivets; verify passenger/cargo door fit; check wing root fairings, wing fuel tank seepage, and engine pylon mounts/clearances.\n\n3. Lightning Strike Inspection\n• Path Mapping: Carefully inspect the entire exterior—especially the radome, nose fuselage, wingtips, horizontal/vertical stabilizers, and trailing-edge static dischargers—to locate both entry and exit burn marks, pitted rivets, or composite delamination.\n• Mechanical & Electrical Integrity: Check flight control hinges, bearings, and pushrods along the current path for electrical arcing/pitting; inspect flexible bonding straps and antennas; check fuel-tank surface fasteners for burn signs.\n• Systems & Compass: Functionally test avionics/radios and verify the standby magnetic compass (perform a compass swing if structural magnetization occurred).\n\n4. Documentation & Release\n• Repair or defer strictly within SRM/AMM/MEL limits, document all completed Chapter 05 task cards in the technical log, and issue a valid CRS before flight."
  },
  {
    "id": "E07-8",
    "subModule": "7.1 · Workshop & Hangar Safety",
    "title": "High-Pressure Oxygen/Nitrogen Gases & Skydrol Fluid Safety",
    "timeMin": 20,
    "prompt": "Describe the mandatory hangar safety rules and handling precautions for (a) aviation gaseous oxygen systems, (b) high-pressure nitrogen tire/strut charging, and (c) phosphate ester (Skydrol) hydraulic fluid, including FOD/tool control.",
    "checklist": [
      {
        "point": "Oxygen fire/explosion hazard: Strictly prohibit ALL oil, grease, hydraulic fluid, and hydrocarbons near oxygen fittings—contact under pressure causes violent spontaneous combustion.",
        "keywords": [
          "oil",
          "grease",
          "spontaneous",
          "combustion",
          "hydrocarbon"
        ]
      },
      {
        "point": "Oxygen hygiene & tooling: Use dedicated, degreased 'oxygen-clean' tools only; wash hands/gloves free of grease, crack valves slowly to prevent adiabatic compression heating, ensure ventilation.",
        "keywords": [
          "clean",
          "dedicated",
          "slow",
          "adiabatic",
          "ventilat"
        ]
      },
      {
        "point": "Nitrogen bottle & regulator safety: Verify correct gas bottle label/color (Dry Nitrogen—never compressed air or oxygen for tires/oleos), always fit a calibrated pressure regulator before opening.",
        "keywords": [
          "regulator",
          "nitrogen",
          "compressed air",
          "label"
        ]
      },
      {
        "point": "Tire/strut inflation stance: Approach and stand strictly at the tread (fore/aft) of the tire—NEVER stand facing the sidewall/wheel hub in case of split-rim burst; use a tire cage in the shop.",
        "keywords": [
          "sidewall",
          "tread",
          "cage",
          "burst"
        ]
      },
      {
        "point": "Skydrol PPE & health hazard: Phosphate ester fluid causes severe eye/skin irritation and strips paint/plastics; wear chemical splash goggles, butyl/nitrile-compatible gloves, and barrier cream.",
        "keywords": [
          "skydrol",
          "goggles",
          "eye",
          "gloves",
          "skin"
        ]
      },
      {
        "point": "Skydrol emergency & spill cleanup: Flush eyes/skin immediately with copious clean water (eyewash station) and seek medical attention; clean spills promptly and dispose per SDS/COSHH.",
        "keywords": [
          "eyewash",
          "water",
          "flush",
          "sds",
          "coshh"
        ]
      },
      {
        "point": "Lockout / Tagout & isolation: Depressurize hydraulic systems, pull and collar circuit breakers, and attach 'DO NOT OPERATE' warning tags before servicing pressurized lines.",
        "keywords": [
          "depressur",
          "tag",
          "collar",
          "breaker",
          "warning"
        ]
      },
      {
        "point": "Tool control & FOD prevention: Account for 100% of tools via shadow boards/inventories before and after tasks, secure hardware/rags, and perform a clean-as-you-go FOD check.",
        "keywords": [
          "fod",
          "shadow",
          "tool control",
          "account"
        ]
      }
    ],
    "modelAnswer": "1. Aviation Oxygen System Safety\n• Petroleum oils, grease, fuel, and hand creams react violently with high-pressure oxygen, causing spontaneous fire or explosion.\n• Use ONLY dedicated, degreased oxygen-clean tools and approved oxygen-compatible lubricants/sealants (e.g., PTFE tape if specified by AMM). Ensure hands and clothing are completely oil-free, work in a well-ventilated no-smoking zone, and open cylinder valves slowly to avoid adiabatic heat spikes.\n\n2. High-Pressure Nitrogen Servicing (Tires & Oleo Struts)\n• Always verify cylinder identification (dry nitrogen—never oxygen or compressed shop air, which introduces moisture and explosion risk inside hot wheel wells).\n• Always install a serviceable dual-gauge pressure regulator before connecting to the aircraft. Stand fore or aft facing the tire tread—NEVER directly in front of the wheel sidewall/hub—and always inflate removed wheel assemblies inside a certified safety cage.\n\n3. Skydrol (Phosphate Ester) Hydraulic Fluid\n• Skydrol is highly irritating to eyes/skin and damages conventional paints, wiring insulation, and Buna-N seals.\n• Consult the Safety Data Sheet (SDS/COSHH), wear chemical splash goggles and approved protective gloves (butyl/EPR), and depressurize hydraulic reservoirs/accumulators before cracking lines.\n• If skin or eye contact occurs, flush immediately with abundant running water at an eyewash station for at least 15 minutes and seek medical advice; wash aircraft surfaces with approved soap/water after spills.\n\n4. System Isolation & Tool Control (FOD)\n• Pull and collar relevant circuit breakers and fit 'DO NOT OPERATE' warning tags on cockpit controls prior to work.\n• Enforce strict 100% tool accountability using foam shadow boards and clear all rags, lockwire offcuts, and loose hardware to eliminate FOD hazards."
  }
];
