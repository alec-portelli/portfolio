import React, { useMemo } from 'react';

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

/** Reusable ASME cross-hatch <defs> shared by all CAD section views */
function CadHatchDefs({ uid }) {
  return (
    <defs>
      <pattern id={`h45-${uid}`} width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="4.5" stroke="currentColor" strokeWidth="0.65" strokeOpacity="0.65" />
      </pattern>
      <pattern id={`h135-${uid}`} width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
        <line x1="0" y1="0" x2="0" y2="4.5" stroke="currentColor" strokeWidth="0.65" strokeOpacity="0.55" />
      </pattern>
      <pattern id={`hfine-${uid}`} width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="3.2" stroke="currentColor" strokeWidth="0.45" strokeOpacity="0.4" />
      </pattern>
    </defs>
  );
}

/** Generate deterministic cylindrical/spherical Bayer stipple dots inside a rectangular or circular region */
function genCylinderStipple({ x0, x1, y0, y1, step = 3.2, axis = 'x', strength = 0.68 }) {
  const dots = [];
  const midX = (x0 + x1) / 2;
  const midY = (y0 + y1) / 2;
  const rx = Math.max(1, (x1 - x0) / 2);
  const ry = Math.max(1, (y1 - y0) / 2);
  let ix = 0;
  for (let x = x0 + 1.5; x <= x1 - 1.5; x += step, ix++) {
    let iy = 0;
    for (let y = y0 + 1.5; y <= y1 - 1.5; y += step, iy++) {
      const nx = (x - midX) / rx;
      const ny = (y - midY) / ry;
      let nz;
      if (axis === 'sphere') {
        const r2 = nx * nx + ny * ny;
        if (r2 >= 0.94) continue;
        nz = Math.sqrt(1 - r2);
      } else if (axis === 'y') {
        nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      } else {
        nz = Math.sqrt(Math.max(0, 1 - ny * ny));
      }
      const light = 0.62 * nz + 0.26 * (-ny * 0.45 + 0.5);
      const darkness = Math.max(0, Math.min(1, strength - light * strength));
      const threshold = (BAYER4[iy & 3][ix & 3] + 0.5) / 16;
      if (darkness > threshold) {
        dots.push({
          cx: +x.toFixed(1),
          cy: +y.toFixed(1),
          r: +(0.45 + darkness * 0.34).toFixed(2),
          o: +(0.18 + darkness * 0.34).toFixed(2),
        });
      }
    }
  }
  return dots;
}

/* ============================================================================
 * FIG_002: Trailblazer — X-Band Phased-Array Radar Radome & AESA Cutaway
 * ========================================================================== */
export function CadCutawayRadar({ uid, tint }) {
  const { radomeShell, lobePath, stipple } = useMemo(() => {
    // Axisymmetric ogive radome centered at (118, 128), facing +x (right)
    const cx = 118;
    const cy = 122;
    const outerPts = [];
    const innerPts = [];
    for (let i = 0; i <= 36; i++) {
      const a = -Math.PI * 0.52 + (Math.PI * 1.04 * i) / 36;
      const ox = cx + Math.cos(a) * 58;
      const oy = cy + Math.sin(a) * 54;
      const ix = cx + Math.cos(a) * 52.5;
      const iy = cy + Math.sin(a) * 48.5;
      outerPts.push([+ox.toFixed(1), +oy.toFixed(1)]);
      innerPts.push([+ix.toFixed(1), +iy.toFixed(1)]);
    }
    const pts = [...outerPts, ...innerPts.reverse()];
    const shell = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ') + ' Z';

    // Real N-element uniform linear array factor steered to theta0 = -16 deg (up-right)
    const ox = 140;
    const oy = 116;
    const N = 8;
    const theta0 = (-16 * Math.PI) / 180;
    const lobe = [];
    for (let deg = -64; deg <= 46; deg += 1.5) {
      const th = (deg * Math.PI) / 180;
      const psi = Math.PI * (Math.sin(th) - Math.sin(theta0));
      const af = Math.abs(psi) < 1e-4 ? 1 : Math.abs(Math.sin((N * psi) / 2) / (N * Math.sin(psi / 2)));
      const rad = 14 + Math.pow(af, 0.72) * 158;
      lobe.push([+(ox + Math.cos(th) * rad).toFixed(1), +(oy + Math.sin(th) * rad).toFixed(1)]);
    }
    const lPath =
      `M ${ox} ${oy} ` + lobe.map((p) => `L ${p[0]} ${p[1]}`).join(' ') + ' Z';

    const dots = [
      ...genCylinderStipple({ x0: 66, x1: 118, y0: 76, y1: 168, step: 3.6, axis: 'x', strength: 0.62 }),
      ...genCylinderStipple({ x0: 88, x1: 136, y0: 174, y1: 194, step: 3.2, axis: 'y', strength: 0.68 }),
    ];

    return { radomeShell: shell, lobePath: lPath, stipple: dots };
  }, []);

  return (
    <g stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <CadHatchDefs uid={uid} />

      {/* Steered AESA radiation pattern (array factor main + side lobes) */}
      <path d={lobePath} fill={tint} fillOpacity="0.09" strokeWidth="1.0" strokeOpacity="0.72" />
      {[56, 104, 152].map((r) => (
        <path
          key={r}
          d={`M ${140 + r * Math.cos(-0.85)} ${116 + r * Math.sin(-0.85)} A ${r} ${r} 0 0 1 ${140 + r * Math.cos(0.55)} ${116 + r * Math.sin(0.55)}`}
          strokeWidth="0.6"
          strokeDasharray="2 3"
          strokeOpacity="0.3"
        />
      ))}
      {/* Boresight & steered beam axis */}
      <line x1="140" y1="116" x2="314" y2="66" strokeWidth="0.7" strokeDasharray="10 3 2 3" strokeOpacity="0.55" />
      {/* Target lock reticle */}
      <g transform="translate(292, 72)">
        <circle cx="0" cy="0" r="6" strokeWidth="0.9" />
        <circle cx="0" cy="0" r="1.5" fill="currentColor" stroke="none" />
        <line x1="-10" y1="0" x2="-4" y2="0" strokeWidth="0.7" />
        <line x1="4" y1="0" x2="10" y2="0" strokeWidth="0.7" />
        <line x1="0" y1="-10" x2="0" y2="-4" strokeWidth="0.7" />
        <line x1="0" y1="4" x2="0" y2="10" strokeWidth="0.7" />
      </g>

      {/* Rear housing concave stipple */}
      <g stroke="none">
        {stipple.map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill="currentColor" fillOpacity={d.o} />
        ))}
      </g>

      {/* Machined rear bulkhead & enclosure walls (cut plane z = 0) */}
      <path d="M 62 68 H 118 V 73.5 H 68 V 170.5 H 118 V 176 H 62 Z" fill={`url(#h45-${uid})`} strokeWidth="1.15" />

      {/* A-sandwich fiberglass radome dome wall */}
      <path d={radomeShell} fill={`url(#hfine-${uid})`} strokeWidth="1.15" />

      {/* Tilted planar AESA antenna array + 8 T/R waveguide elements */}
      <g transform="translate(132, 118) rotate(-14)">
        {/* Finned aluminum cold-plate heatsink */}
        <rect x="-24" y="-34" width="10" height="68" fill={`url(#h135-${uid})`} strokeWidth="0.95" />
        {[-28, -20, -12, -4, 4, 12, 20, 28].map((fy) => (
          <line key={fy} x1="-32" y1={fy} x2="-24" y2={fy} strokeWidth="0.85" />
        ))}
        {/* RF phase-shifter backplane PCB */}
        <rect x="-14" y="-34" width="8" height="68" fill={tint} fillOpacity="0.18" strokeWidth="0.9" />
        {/* 8 T/R patch / waveguide dipole elements */}
        {[-28, -20, -12, -4, 4, 12, 20, 28].map((ey) => (
          <g key={ey}>
            <rect x="-6" y={ey - 2.4} width="10" height="4.8" fill={tint} fillOpacity="0.28" strokeWidth="0.75" />
            <line x1="4" y1={ey} x2="9" y2={ey} strokeWidth="0.85" />
            <line x1="9" y1={ey - 2.6} x2="9" y2={ey + 2.6} strokeWidth="1.1" />
          </g>
        ))}
      </g>

      {/* Elevation trunnion & azimuth slip-ring pedestal */}
      <rect x="86" y="176" width="52" height="16" fill={`url(#h135-${uid})`} strokeWidth="1.05" />
      <rect x="98" y="176" width="28" height="16" fill="var(--surface, #16161a)" strokeWidth="0.85" />
      <line x1="112" y1="168" x2="112" y2="198" strokeWidth="0.6" strokeDasharray="8 2 2 2" strokeOpacity="0.45" />
      <rect x="76" y="192" width="72" height="5" fill={`url(#h45-${uid})`} strokeWidth="1.0" />

      {/* ASME callouts */}
      <g fontSize="7.2" fill="currentColor" stroke="none" letterSpacing="0.06em">
        <text x="14" y="18" fillOpacity="0.55">SECTION B–B</text>
        <text x="346" y="18" textAnchor="end" fillOpacity="0.45">X-BAND 10GHZ · 16-EL AESA</text>

        <polyline points="154,82 178,44 252,44" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="154" cy="82" r="1.2" />
        <text x="180" y="39.5" fillOpacity="0.88">A-SANDWICH RADOME</text>

        <polyline points="104,104 68,54 14,54" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="104" cy="104" r="1.2" />
        <text x="14" y="49.5" fillOpacity="0.88">COLD-PLATE SINK</text>

        <polyline points="138,118 194,166 286,166" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="138" cy="118" r="1.2" />
        <text x="286" y="161.5" textAnchor="end" fillOpacity="0.88">T/R PHASED ARRAY</text>

        <polyline points="292,72 308,46 346,46" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <text x="346" y="41.5" textAnchor="end" fillOpacity="0.88">STEERED θ₀</text>

        <polyline points="138,184 188,196 284,196" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="138" cy="184" r="1.2" />
        <text x="284" y="191.5" textAnchor="end" fillOpacity="0.88">AZIMUTH SLIP-RING</text>
      </g>
    </g>
  );
}

/* ============================================================================
 * FIG_003: UAV Systems & Control — Quadcopter Hub & Brushless Outrunner Cutaway
 * ========================================================================== */
export function CadCutawayUav({ uid, tint }) {
  const stipple = useMemo(
    () => [
      ...genCylinderStipple({ x0: 76, x1: 140, y0: 109, y1: 119, step: 2.8, axis: 'x', strength: 0.65 }),
      ...genCylinderStipple({ x0: 220, x1: 284, y0: 109, y1: 119, step: 2.8, axis: 'x', strength: 0.65 }),
      ...genCylinderStipple({ x0: 148, x1: 212, y0: 132, y1: 152, step: 3.0, axis: 'x', strength: 0.62 }),
    ],
    [],
  );

  const renderMotor = (mx) => (
    <g key={mx} transform={`translate(${mx}, 102)`}>
      {/* Momentum-theory rotor downwash slipstream lines */}
      <path d="M -42 -20 C -36 10, -30 34, -26 68" strokeWidth="0.6" strokeDasharray="3 3" strokeOpacity="0.32" />
      <path d="M 42 -20 C 36 10, 30 34, 26 68" strokeWidth="0.6" strokeDasharray="3 3" strokeOpacity="0.32" />
      {/* Propeller disc & NACA airfoil blade cross-sections */}
      <path d="M -46 -19 Q -22 -24 0 -19 Q 22 -14 46 -19 Q 22 -17 0 -19 Q -22 -21 -46 -19 Z" fill={tint} fillOpacity="0.22" strokeWidth="0.95" />
      {/* Spinner nut & prop hub */}
      <path d="M -5 -19 L 0 -27 L 5 -19 Z" fill={tint} fillOpacity="0.3" strokeWidth="0.85" />
      {/* Sliced brushless outrunner bell housing */}
      <path d="M -14 14 V -10 H 14 V 14 H 10.5 V -6.5 H -10.5 V 14 Z" fill={`url(#h45-${uid})`} strokeWidth="1.05" />
      {/* Copper stator coil windings */}
      <rect x="-8.5" y="-4" width="5.5" height="14" fill={`url(#h135-${uid})`} strokeWidth="0.8" />
      <rect x="3" y="-4" width="5.5" height="14" fill={`url(#h135-${uid})`} strokeWidth="0.8" />
      {/* Central stainless motor shaft & bearings */}
      <rect x="-2" y="-19" width="4" height="36" fill={tint} fillOpacity="0.32" strokeWidth="0.8" />
      {/* Motor mount clamp on boom */}
      <rect x="-15" y="14" width="30" height="5" fill={`url(#h135-${uid})`} strokeWidth="0.95" />
    </g>
  );

  return (
    <g stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <CadHatchDefs uid={uid} />

      {/* Centerline datum */}
      <line x1="180" y1="30" x2="180" y2="196" strokeWidth="0.55" strokeDasharray="10 3 2 3" strokeOpacity="0.3" />
      <line x1="36" y1="114" x2="324" y2="114" strokeWidth="0.55" strokeDasharray="10 3 2 3" strokeOpacity="0.28" />

      {/* Inner tube & battery bay stipple */}
      <g stroke="none">
        {stipple.map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill="currentColor" fillOpacity={d.o} />
        ))}
      </g>

      {/* Hollow carbon-fiber tubular boom arms (sliced at z = 0) */}
      <rect x="74" y="106" width="68" height="3.2" fill={`url(#h45-${uid})`} strokeWidth="0.95" />
      <rect x="74" y="118.8" width="68" height="3.2" fill={`url(#h45-${uid})`} strokeWidth="0.95" />
      <rect x="218" y="106" width="68" height="3.2" fill={`url(#h45-${uid})`} strokeWidth="0.95" />
      <rect x="218" y="118.8" width="68" height="3.2" fill={`url(#h45-${uid})`} strokeWidth="0.95" />
      {/* Internal 3-phase ESC motor wires inside booms */}
      <line x1="88" y1="113" x2="144" y2="113" strokeWidth="0.7" strokeOpacity="0.6" />
      <line x1="88" y1="115.5" x2="144" y2="115.5" strokeWidth="0.7" strokeOpacity="0.45" />
      <line x1="216" y1="113" x2="272" y2="113" strokeWidth="0.7" strokeOpacity="0.6" />
      <line x1="216" y1="115.5" x2="272" y2="115.5" strokeWidth="0.7" strokeOpacity="0.45" />

      {/* Left & right sliced brushless outrunner motors */}
      {renderMotor(68)}
      {renderMotor(292)}

      {/* Central CNC carbon chassis twin plates & aluminum standoffs */}
      <rect x="138" y="96" width="84" height="4" fill={`url(#h45-${uid})`} strokeWidth="1.05" />
      <rect x="138" y="124" width="84" height="4" fill={`url(#h45-${uid})`} strokeWidth="1.05" />
      {[144, 216].map((sx) => (
        <rect key={sx} x={sx - 2} y="100" width="4" height="24" fill={`url(#h135-${uid})`} strokeWidth="0.8" />
      ))}

      {/* Vibration-damped Flight Controller / IMU + EKF compute stack */}
      <rect x="152" y="104" width="56" height="4.5" fill={tint} fillOpacity="0.22" strokeWidth="0.8" />
      <rect x="154" y="114" width="52" height="5" fill={tint} fillOpacity="0.28" strokeWidth="0.8" />
      {/* Silicone vibration grommets */}
      {[155, 205].map((gx) => (
        <circle key={gx} cx={gx} cy="111.2" r="2.2" fill={tint} fillOpacity="0.35" strokeWidth="0.75" />
      ))}

      {/* GPS / Magnetometer mast & puck */}
      <rect x="178.2" y="72" width="3.6" height="24" fill={tint} fillOpacity="0.22" strokeWidth="0.8" />
      <path d="M 164 72 C 164 62, 196 62, 196 72 Z" fill={`url(#hfine-${uid})`} strokeWidth="1.0" />
      <rect x="170" y="68" width="20" height="3.5" fill={tint} fillOpacity="0.3" strokeWidth="0.7" />

      {/* Underslung 4S LiPo battery pack + landing skids */}
      <rect x="148" y="131" width="64" height="21" rx="2" fill={tint} fillOpacity="0.08" strokeWidth="1.0" />
      {[136, 141, 146].map((ly) => (
        <line key={ly} x1="151" y1={ly} x2="209" y2={ly} strokeWidth="0.65" strokeOpacity="0.5" />
      ))}
      <path d="M 142 128 L 130 166 H 122 M 218 128 L 230 166 H 238" strokeWidth="1.2" />

      {/* ASME callouts */}
      <g fontSize="7.2" fill="currentColor" stroke="none" letterSpacing="0.06em">
        <text x="14" y="18" fillOpacity="0.55">SECTION A–A</text>
        <text x="346" y="18" textAnchor="end" fillOpacity="0.45">SCALE 1:5 · 450MM FRAME</text>

        <polyline points="68,94 88,46 14,46" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="68" cy="94" r="1.2" />
        <text x="14" y="41.5" fillOpacity="0.88">OUTRUNNER STATOR</text>

        <polyline points="196,68 230,44 346,44" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="196" cy="68" r="1.2" />
        <text x="346" y="39.5" textAnchor="end" fillOpacity="0.88">GNSS / MAG MAST</text>

        <polyline points="106,108 94,174 14,174" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="106" cy="108" r="1.2" />
        <text x="14" y="169.5" fillOpacity="0.88">CARBON BOOM</text>

        <polyline points="180,152 180,196 266,196" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="180" cy="152" r="1.2" />
        <text x="184" y="191.5" fillOpacity="0.88">4S LIPO + IMU/EKF</text>

        <polyline points="292,83 314,62 346,62" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="292" cy="83" r="1.2" />
        <text x="346" y="57.5" textAnchor="end" fillOpacity="0.88">AIRFOIL PROP</text>
      </g>
    </g>
  );
}

/* ============================================================================
 * FIG_004: AI-SAFARI — 6U CubeSat Bus, Optical Baffle & Reaction-Wheel Cutaway
 * ========================================================================== */
export function CadCutawaySat({ uid, tint }) {
  const stipple = useMemo(
    () => [
      // Spherical propellant tank stipple
      ...genCylinderStipple({ x0: 96, x1: 132, y0: 92, y1: 128, step: 2.8, axis: 'sphere', strength: 0.74 }),
      // Optical baffle cylinder concave shading
      ...genCylinderStipple({ x0: 204, x1: 256, y0: 93, y1: 127, step: 3.0, axis: 'x', strength: 0.62 }),
    ],
    [],
  );

  return (
    <g stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <CadHatchDefs uid={uid} />

      {/* Optical axis centerline */}
      <line x1="48" y1="110" x2="338" y2="110" strokeWidth="0.55" strokeDasharray="10 3 2 3" strokeOpacity="0.3" />

      {/* Incoming nominal + adversarial (+δ) optical/sensor ray cone */}
      <path d="M 258 110 L 344 74 V 146 Z" fill={tint} fillOpacity="0.05" stroke="none" />
      <line x1="258" y1="100" x2="342" y2="82" strokeWidth="0.75" strokeOpacity="0.55" />
      <line x1="258" y1="120" x2="342" y2="138" strokeWidth="0.75" strokeOpacity="0.55" />
      {/* Perturbed trajectory ray */}
      <path d="M 342 96 C 314 96, 294 103, 258 106" strokeWidth="0.95" strokeDasharray="3 2.5" strokeOpacity="0.8" />
      <circle cx="316" cy="97" r="7" strokeDasharray="2 2" strokeWidth="0.75" strokeOpacity="0.7" />

      {/* Deployed top & bottom solar array wings */}
      <g strokeWidth="0.85">
        <rect x="148" y="34" width="38" height="36" fill={tint} fillOpacity="0.08" />
        {[46, 58].map((sy) => <line key={sy} x1="148" y1={sy} x2="186" y2={sy} strokeOpacity="0.45" />)}
        {[160, 174].map((sx) => <line key={sx} x1={sx} y1="34" x2={sx} y2="70" strokeOpacity="0.45" />)}
        <rect x="163" y="70" width="8" height="6" fill={`url(#h135-${uid})`} />

        <rect x="148" y="150" width="38" height="36" fill={tint} fillOpacity="0.08" />
        {[162, 174].map((sy) => <line key={sy} x1="148" y1={sy} x2="186" y2={sy} strokeOpacity="0.45" />)}
        {[160, 174].map((sx) => <line key={sx} x1={sx} y1="150" x2={sx} y2="186" strokeOpacity="0.45" />)}
        <rect x="163" y="144" width="8" height="6" fill={`url(#h135-${uid})`} />
      </g>

      {/* 3D spherical tank & baffle stipple */}
      <g stroke="none">
        {stipple.map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill="currentColor" fillOpacity={d.o} />
        ))}
      </g>

      {/* 6U Aluminum Honeycomb Chassis Walls (sliced at z = 0) */}
      <path
        d="M 86 76 H 260 V 88 H 254 V 82 H 92 V 138 H 254 V 132 H 260 V 144 H 86 Z"
        fill={`url(#h45-${uid})`}
        strokeWidth="1.15"
      />
      {/* Internal MLI structural bulkheads */}
      <rect x="138" y="82" width="4.5" height="56" fill={`url(#h135-${uid})`} strokeWidth="0.9" />
      <rect x="196" y="82" width="4.5" height="56" fill={`url(#h135-${uid})`} strokeWidth="0.9" />

      {/* Aft Bay: Spherical propellant tank + Hall/cold-gas thruster nozzle */}
      <circle cx="114" cy="110" r="18" strokeWidth="1.0" />
      <path d="M 86 105 L 66 98 V 122 L 86 115 Z" fill={`url(#h135-${uid})`} strokeWidth="1.0" />
      <line x1="96" y1="110" x2="86" y2="110" strokeWidth="1.3" />

      {/* Mid Bay: 3-Axis Reaction Wheel Flywheel + Radiation-Hardened RL Policy OBC */}
      <g strokeWidth="0.85">
        {/* Reaction wheel assembly */}
        <circle cx="169" cy="101" r="13" fill={tint} fillOpacity="0.12" />
        <circle cx="169" cy="101" r="8.5" strokeOpacity="0.6" />
        <circle cx="169" cy="101" r="3" fill={tint} fillOpacity="0.35" />
        {/* OBC / RL policy compute stack */}
        <rect x="148" y="121" width="42" height="5" fill={tint} fillOpacity="0.22" />
        <rect x="148" y="129" width="42" height="5" fill={tint} fillOpacity="0.18" />
      </g>

      {/* Fore Bay: Star-Tracker / Optical Payload Cassegrain Baffle */}
      <g strokeWidth="0.85">
        {/* Optical baffle vanes */}
        {[214, 224, 234, 244].map((vx) => (
          <g key={vx}>
            <line x1={vx} y1="90" x2={vx} y2="98" strokeWidth="1.05" />
            <line x1={vx} y1="130" x2={vx} y2="122" strokeWidth="1.05" />
          </g>
        ))}
        {/* Primary parabolic mirror + focal plane detector */}
        <path d="M 206 94 Q 212 110 206 126" strokeWidth="1.35" />
        <rect x="201" y="104" width="4" height="12" fill={tint} fillOpacity="0.35" />
        <line x1="252" y1="90" x2="252" y2="130" strokeWidth="0.6" strokeOpacity="0.45" />
      </g>

      {/* ASME callouts */}
      <g fontSize="7.2" fill="currentColor" stroke="none" letterSpacing="0.06em">
        <text x="14" y="18" fillOpacity="0.55">SECTION C–C</text>
        <text x="346" y="18" textAnchor="end" fillOpacity="0.45">6U CUBESAT · LEO 550KM</text>

        <polyline points="114,92 92,50 14,50" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="114" cy="92" r="1.2" />
        <text x="14" y="45.5" fillOpacity="0.88">PROPELLANT TANK</text>

        <polyline points="234,92 254,48 346,48" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="234" cy="92" r="1.2" />
        <text x="346" y="43.5" textAnchor="end" fillOpacity="0.88">OPTICAL BAFFLE</text>

        <polyline points="72,118 54,174 14,174" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="72" cy="118" r="1.2" />
        <text x="14" y="169.5" fillOpacity="0.88">HALL NOZZLE</text>

        <polyline points="178,131 206,174 346,174" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="178" cy="131" r="1.2" />
        <text x="346" y="169.5" textAnchor="end" fillOpacity="0.88">ADCS + RL POLICY OBC</text>

        <text x="316" y="85" textAnchor="middle" fillOpacity="0.82">+δ</text>
      </g>
    </g>
  );
}

/* ============================================================================
 * FIG_005: Intro to RL — 3D Voxel Airspace Elevation Slice & Multi-Agent Swarm
 * ========================================================================== */
export function CadCutawaySwarm({ uid, tint }) {
  const stipple = useMemo(
    () => [
      // Recessed 3D corridor background depth shading
      ...genCylinderStipple({ x0: 148, x1: 218, y0: 66, y1: 162, step: 3.8, axis: 'y', strength: 0.5 }),
    ],
    [],
  );

  const renderDrone = (x, y, label) => (
    <g key={label} transform={`translate(${x}, ${y})`}>
      {/* Safety envelope sphere slice */}
      <circle cx="0" cy="0" r="14" strokeWidth="0.65" strokeDasharray="2.5 2.5" strokeOpacity="0.52" />
      {/* Micro-UAV cross-section */}
      <line x1="-9" y1="0" x2="9" y2="0" strokeWidth="1.2" />
      <rect x="-4" y="-2.5" width="8" height="5" rx="1" fill={tint} fillOpacity="0.35" strokeWidth="0.85" />
      <line x1="-11" y1="-3.5" x2="-5" y2="-3.5" strokeWidth="1.05" />
      <line x1="5" y1="-3.5" x2="11" y2="-3.5" strokeWidth="1.05" />
    </g>
  );

  return (
    <g stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <CadHatchDefs uid={uid} />

      {/* Ground datum slab (sliced concrete/terrain foundation) */}
      <rect x="20" y="168" width="320" height="8" fill={`url(#h45-${uid})`} strokeWidth="1.05" />

      {/* Background corridor stipple */}
      <g stroke="none">
        {stipple.map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill="currentColor" fillOpacity={d.o} />
        ))}
      </g>

      {/* Sliced 3D Voxel Obstacles (ASME architectural section cut) */}
      {/* Left-mid monolith */}
      <rect x="108" y="88" width="34" height="80" fill={`url(#h135-${uid})`} strokeWidth="1.15" />
      <line x1="108" y1="108" x2="142" y2="108" strokeWidth="0.6" strokeOpacity="0.4" />
      <line x1="108" y1="138" x2="142" y2="138" strokeWidth="0.6" strokeOpacity="0.4" />

      {/* Upper-center overhang baffle */}
      <rect x="168" y="42" width="46" height="44" fill={`url(#h45-${uid})`} strokeWidth="1.15" />

      {/* Right-mid tower */}
      <rect x="224" y="106" width="30" height="62" fill={`url(#h135-${uid})`} strokeWidth="1.15" />

      {/* Goal value-function contour rings around dropzone */}
      {[20, 34, 50].map((r) => (
        <path
          key={r}
          d={`M ${306 - r} 168 A ${r} ${r} 0 0 1 ${306 + r} 168`}
          strokeWidth="0.6"
          strokeDasharray="2 3"
          strokeOpacity="0.32"
        />
      ))}
      {/* Dropzone helipad */}
      <rect x="290" y="162" width="32" height="6" fill={tint} fillOpacity="0.28" strokeWidth="1.0" />

      {/* Optimal minimum-snap RL trajectories weaving through the voxel slice */}
      <path d="M 62 114 C 92 64, 146 66, 178 118 C 204 156, 250 76, 306 162" strokeWidth="1.1" strokeDasharray="4 2.5" strokeOpacity="0.8" />
      <path d="M 62 138 C 96 76, 152 104, 196 134 C 228 156, 266 94, 306 162" strokeWidth="0.85" strokeDasharray="2 3" strokeOpacity="0.52" />

      {/* V2V mesh link between agents */}
      <line x1="62" y1="114" x2="180" y2="120" strokeWidth="0.65" strokeOpacity="0.4" />
      <line x1="180" y1="120" x2="262" y2="96" strokeWidth="0.65" strokeOpacity="0.4" />

      {/* 3 Autonomous Micro-UAV agents */}
      {renderDrone(62, 114, 'A1')}
      {renderDrone(180, 120, 'A2')}
      {renderDrone(262, 96, 'A3')}

      {/* ASME callouts */}
      <g fontSize="7.2" fill="currentColor" stroke="none" letterSpacing="0.06em">
        <text x="14" y="18" fillOpacity="0.55">SECTION A–A</text>
        <text x="346" y="18" textAnchor="end" fillOpacity="0.45">3D VOXEL SLICE · MARL</text>

        <polyline points="62,100 78,48 14,48" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="62" cy="100" r="1.2" />
        <text x="14" y="43.5" fillOpacity="0.88">SAFETY ENVELOPE</text>

        <polyline points="214,64 248,46 346,46" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="214" cy="64" r="1.2" />
        <text x="346" y="41.5" textAnchor="end" fillOpacity="0.88">VOXEL OBSTACLE</text>

        <polyline points="180,134 166,196 86,196" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="180" cy="134" r="1.2" />
        <text x="14" y="191.5" fillOpacity="0.88">MIN-SNAP TRAJ π*</text>

        <polyline points="306,162 316,196 248,196" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="306" cy="162" r="1.2" />
        <text x="346" y="191.5" textAnchor="end" fillOpacity="0.88">GOAL V(s)</text>
      </g>
    </g>
  );
}

/* ============================================================================
 * FIG_006: AI For Robotics — 6-DOF Harmonic-Drive Manipulator & RGB-D Cutaway
 * ========================================================================== */
export function CadCutawayArm({ uid, tint }) {
  const stipple = useMemo(
    () => [
      ...genCylinderStipple({ x0: 66, x1: 106, y0: 148, y1: 176, step: 3.0, axis: 'y', strength: 0.65 }),
    ],
    [],
  );

  return (
    <g stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <CadHatchDefs uid={uid} />

      {/* Optical bench datum plate */}
      <rect x="28" y="178" width="304" height="7" fill={`url(#h45-${uid})`} strokeWidth="1.05" />

      {/* Base pedestal stipple */}
      <g stroke="none">
        {stipple.map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill="currentColor" fillOpacity={d.o} />
        ))}
      </g>

      {/* Overhead CNN RGB-D Vision Camera & Frustum */}
      <g>
        <rect x="234" y="34" width="32" height="14" rx="1.5" fill={`url(#h135-${uid})`} strokeWidth="1.0" />
        <rect x="243" y="48" width="14" height="5" fill={tint} fillOpacity="0.3" strokeWidth="0.85" />
        {/* Vision frustum cone to calibration block */}
        <path d="M 250 53 L 210 178 H 290 Z" fill={tint} fillOpacity="0.05" stroke="none" />
        <line x1="250" y1="53" x2="210" y2="178" strokeWidth="0.65" strokeDasharray="3 3" strokeOpacity="0.45" />
        <line x1="250" y1="53" x2="290" y2="178" strokeWidth="0.65" strokeDasharray="3 3" strokeOpacity="0.45" />
      </g>

      {/* Cast-Aluminum Rotary Base Pedestal (cut plane z = 0) */}
      <path d="M 62 178 V 144 H 110 V 178 H 102 V 150 H 70 V 178 Z" fill={`url(#h45-${uid})`} strokeWidth="1.1" />
      {/* Base harmonic drive & cross-roller bearing */}
      <rect x="74" y="156" width="24" height="14" fill={`url(#h135-${uid})`} strokeWidth="0.85" />
      <line x1="86" y1="132" x2="86" y2="188" strokeWidth="0.55" strokeDasharray="8 2 2 2" strokeOpacity="0.38" />

      {/* Link 1 (Hollow cast upper arm: Base (86,138) -> Elbow (148,78)) */}
      <g>
        <path d="M 79 131 L 141 71 L 155 85 L 93 145 Z" fill={tint} fillOpacity="0.06" strokeWidth="1.15" />
        {/* Cutaway shell walls */}
        <line x1="83" y1="135" x2="145" y2="75" strokeWidth="0.7" strokeOpacity="0.5" />
        <line x1="89" y1="141" x2="151" y2="81" strokeWidth="0.7" strokeOpacity="0.5" />
        {/* Internal CAN / motor cable harness */}
        <path d="M 86 138 Q 114 106 148 78" strokeWidth="1.1" strokeDasharray="4 2" strokeOpacity="0.75" />
      </g>

      {/* Link 2 (Forearm: Elbow (148,78) -> Wrist (226,118)) */}
      <g>
        <path d="M 152 70 L 230 110 L 222 126 L 144 86 Z" fill={tint} fillOpacity="0.06" strokeWidth="1.15" />
        {/* Internal cable harness */}
        <path d="M 148 78 Q 186 96 226 118" strokeWidth="1.0" strokeDasharray="4 2" strokeOpacity="0.7" />
      </g>

      {/* Joint 1 (Shoulder) & Joint 2 (Elbow) — Harmonic Drive Flexsplines & Encoders */}
      {[
        { cx: 86, cy: 138, r: 12 },
        { cx: 148, cy: 78, r: 11 },
        { cx: 226, cy: 118, r: 8.5 },
      ].map((j, idx) => (
        <g key={idx}>
          <circle cx={j.cx} cy={j.cy} r={j.r} fill="var(--surface, #16161a)" strokeWidth="1.15" />
          <circle cx={j.cx} cy={j.cy} r={j.r * 0.7} fill={`url(#h135-${uid})`} strokeWidth="0.8" />
          <circle cx={j.cx} cy={j.cy} r={j.r * 0.3} fill={tint} fillOpacity="0.35" strokeWidth="0.8" />
        </g>
      ))}

      {/* Wrist servo & parallel-jaw gripper engaging target block */}
      <g>
        <rect x="234" y="124" width="22" height="10" rx="1" fill={`url(#h45-${uid})`} strokeWidth="0.95" />
        <line x1="226" y1="118" x2="245" y2="124" strokeWidth="1.15" />
        {/* Parallel fingers */}
        <path d="M 237 134 V 158 H 241 V 134" fill={tint} fillOpacity="0.22" strokeWidth="0.9" />
        <path d="M 253 134 V 158 H 249 V 134" fill={tint} fillOpacity="0.22" strokeWidth="0.9" />
        {/* Target calibration block + CNN bounding box */}
        <rect x="241" y="156" width="18" height="22" fill={`url(#h135-${uid})`} strokeWidth="1.05" />
        <rect x="236" y="151" width="28" height="27" strokeWidth="0.7" strokeDasharray="2 2" strokeOpacity="0.65" />
      </g>

      {/* Kinematic angle arc θ₂ */}
      <path d="M 164 62 A 22 22 0 0 1 168 88" strokeWidth="0.75" strokeOpacity="0.65" />
      <text x="174" y="75" fontSize="7.2" fill="currentColor" stroke="none">θ₂</text>

      {/* ASME callouts */}
      <g fontSize="7.2" fill="currentColor" stroke="none" letterSpacing="0.06em">
        <text x="14" y="18" fillOpacity="0.55">SECTION A–A</text>
        <text x="346" y="18" textAnchor="end" fillOpacity="0.45">6-DOF · HARMONIC DRIVE</text>

        <polyline points="148,67 128,44 14,44" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="148" cy="67" r="1.2" />
        <text x="14" y="39.5" fillOpacity="0.88">FLEXSPLINE / ENC</text>

        <polyline points="266,41 284,41 346,41" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="266" cy="41" r="1.2" />
        <text x="346" y="36.5" textAnchor="end" fillOpacity="0.88">CNN RGB-D CAM</text>

        <polyline points="74,162 52,150 14,150" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="74" cy="162" r="1.2" />
        <text x="14" y="145.5" fillOpacity="0.88">HARMONIC BASE</text>

        <polyline points="256,144 282,144 346,144" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.72" />
        <circle cx="256" cy="144" r="1.2" />
        <text x="346" y="139.5" textAnchor="end" fillOpacity="0.88">PARALLEL GRIPPER</text>
      </g>
    </g>
  );
}
