import React, { useMemo } from 'react';

/**
 * True 3D-to-2D CAD longitudinal section cut (SECTION A-A) of the Aspen UUV.
 *
 * Geometry is defined in 3D hull coordinates (mm) and sliced at z = 0:
 *  - Axisymmetric outer & inner pressure hull shells via analytical profile r(x)
 *  - Ellipsoidal acrylic nose dome with real wall thickness
 *  - Machined fore/aft bulkheads with O-ring grooves & penetrator glands
 *  - NACA-0015 airfoil Kort nozzle shroud around a skewed 3-blade propeller
 *  - Cylindrical inner-wall halftone stippling shaded by true 3D surface normal (z = sqrt(R^2 - y^2))
 *  - Internal avionics rack, 21700 battery cell pack, BLDC motor & LiDAR optics
 */

// ViewBox mapping: 3D (x_mm, y_mm) -> SVG (sx, sy) inside 360x220
const CX = 158;
const CY = 114;
const SCALE = 1.05; // px per mm

const px = (x) => +(CX + x * SCALE).toFixed(2);
const py = (y) => +(CY - y * SCALE).toFixed(2);

/** Outer radius of main torpedo / UUV pressure hull along x ∈ [-88, 66] mm */
function outerHullR(x) {
  // Hemispherical / ellipsoidal nose dome: x ∈ [44, 66]
  if (x >= 44) {
    const t = Math.min(1, (x - 44) / 22);
    return 24 * Math.sqrt(Math.max(0, 1 - t * t));
  }
  // Cylindrical mid-body pressure vessel: x ∈ [-42, 44]
  if (x >= -42) {
    return 24;
  }
  // Smooth cubic ogive stern taper: x ∈ [-88, -42]
  const u = (-42 - x) / 46; // 0 -> 1
  const s = 3 * u * u - 2 * u * u * u;
  return 24 - 18.5 * s;
}

/** Inner cavity radius (wall thickness 3.2mm on aluminum hull, 2.8mm on acrylic dome) */
function innerHullR(x) {
  if (x >= 44) {
    const t = Math.min(1, (x - 44) / 19.2);
    if (t >= 1) return 0;
    return 20.8 * Math.sqrt(Math.max(0, 1 - t * t));
  }
  if (x >= -42) {
    return 20.8;
  }
  const u = (-42 - x) / 41;
  if (u >= 1) return 0;
  const s = 3 * u * u - 2 * u * u * u;
  return Math.max(0, 20.8 - 17.6 * s);
}

/** Generate closed SVG path for a sliced shell wall (top or bottom half) */
function shellWallPath(xStart, xEnd, rOutFn, rInFn, sign = 1, steps = 40) {
  const outerPts = [];
  const innerPts = [];
  for (let i = 0; i <= steps; i++) {
    const x = xStart + ((xEnd - xStart) * i) / steps;
    outerPts.push([px(x), py(sign * rOutFn(x))]);
  }
  for (let i = steps; i >= 0; i--) {
    const x = xStart + ((xEnd - xStart) * i) / steps;
    innerPts.push([px(x), py(sign * rInFn(x))]);
  }
  const all = [...outerPts, ...innerPts];
  return (
    all.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ') + ' Z'
  );
}

/** Closed NACA-0018 airfoil section for Kort nozzle ring at z = 0 */
function nacaShroudPath(xLead, chord, yCenter, sign = 1, steps = 18) {
  const t = 0.22;
  const upper = [];
  const lower = [];
  for (let i = 0; i <= steps; i++) {
    const xc = i / steps;
    const yt =
      5 *
      t *
      (0.2969 * Math.sqrt(xc) -
        0.126 * xc -
        0.3516 * xc * xc +
        0.2843 * xc * xc * xc -
        0.1015 * xc * xc * xc * xc);
    const x = xLead - xc * chord; // leading edge faces right (+x)
    const camber = 0.04 * Math.sin(Math.PI * xc) * sign;
    upper.push([px(x), py(yCenter + (yt + camber) * chord)]);
    lower.push([px(x), py(yCenter + (-yt + camber) * chord)]);
  }
  const pts = [...upper, ...lower.reverse()];
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ') + ' Z';
}

/**
 * Compute deterministic 3D cylindrical inner-wall stipple dots.
 * Uses true surface normal nz = sqrt(1 - (y/R)^2) of the concave rear wall (z > 0)
 * plus a Bayer 4x4 threshold matrix so curvature reads like machined anodized aluminum.
 */
const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function buildCylinderStipple() {
  const dots = [];
  const stepX = 3.2;
  const stepY = 3.0;
  let ix = 0;
  for (let x = -72; x <= 60; x += stepX, ix++) {
    const rIn = innerHullR(x);
    if (rIn < 4) continue;
    let iy = 0;
    for (let y = -rIn + 1.5; y <= rIn - 1.5; y += stepY, iy++) {
      // Cylindrical concavity shading: darker toward top/bottom edges, lighter near center
      const ny = y / rIn;
      const nz = Math.sqrt(Math.max(0, 1 - ny * ny));
      // Simulated top-left directional CAD studio light
      const light = 0.62 * nz + 0.28 * (-ny * 0.5 + 0.5);
      const darkness = Math.max(0, Math.min(1, 0.72 - light * 0.72));
      const threshold = (BAYER4[iy & 3][ix & 3] + 0.5) / 16;
      if (darkness > threshold) {
        dots.push({
          cx: px(x),
          cy: py(y),
          r: +(0.48 + darkness * 0.34).toFixed(2),
          o: +(0.18 + darkness * 0.34).toFixed(2),
        });
      }
    }
  }
  return dots;
}

export default function CadCutawayUuv({ uid, arrowId, tint }) {
  const hatch45Id = `hatch-45-${uid}`;
  const hatch135Id = `hatch-135-${uid}`;
  const hatchFineId = `hatch-fine-${uid}`;

  const geometry = useMemo(() => {
    // Main aluminum hull cut walls (x ∈ [-86, 44])
    const hullTop = shellWallPath(-86, 44, outerHullR, innerHullR, 1, 48);
    const hullBot = shellWallPath(-86, 44, outerHullR, innerHullR, -1, 48);

    // Acrylic nose dome cut walls (x ∈ [44, 66])
    const domeTop = shellWallPath(44, 66, outerHullR, innerHullR, 1, 24);
    const domeBot = shellWallPath(44, 66, outerHullR, innerHullR, -1, 24);

    // Kort nozzle NACA shroud cut sections (top & bottom of annular duct)
    const shroudTop = nacaShroudPath(-76, 17, 17.5, 1, 18);
    const shroudBot = nacaShroudPath(-76, 17, -17.5, -1, 18);

    // 3D inner cylinder stipple shading
    const stipple = buildCylinderStipple();

    // Full outer silhouette for clean perimeter weight
    const fullOuter = [];
    for (let i = 0; i <= 56; i++) {
      const x = -88 + (154 * i) / 56;
      fullOuter.push([px(x), py(outerHullR(x))]);
    }
    for (let i = 56; i >= 0; i--) {
      const x = -88 + (154 * i) / 56;
      fullOuter.push([px(x), py(-outerHullR(x))]);
    }
    const outerSilhouette =
      fullOuter.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ') + ' Z';

    return { hullTop, hullBot, domeTop, domeBot, shroudTop, shroudBot, stipple, outerSilhouette };
  }, []);

  return (
    <g
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        {/* 45° ASME cross-hatch for aluminum pressure hull */}
        <pattern
          id={hatch45Id}
          width="4.5"
          height="4.5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="4.5" stroke="currentColor" strokeWidth="0.65" strokeOpacity="0.65" />
        </pattern>

        {/* -45° cross-hatch for adjacent bulkheads & flanges */}
        <pattern
          id={hatch135Id}
          width="4.5"
          height="4.5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-45)"
        >
          <line x1="0" y1="0" x2="0" y2="4.5" stroke="currentColor" strokeWidth="0.65" strokeOpacity="0.55" />
        </pattern>

        {/* Fine cross-hatch for acrylic dome & syntactic foam */}
        <pattern
          id={hatchFineId}
          width="3.2"
          height="3.2"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="3.2" stroke="currentColor" strokeWidth="0.45" strokeOpacity="0.4" />
        </pattern>
      </defs>

      {/* === 1. FORWARD LIDAR / ACOUSTIC BEAM FAN (refraction from optics bay) === */}
      <g>
        <path
          d={`M ${px(60)} ${py(0)} L ${px(164)} ${py(48)} A 118 118 0 0 1 ${px(164)} ${py(-48)} Z`}
          fill={tint}
          fillOpacity="0.045"
          stroke="none"
        />
        <line x1={px(60)} y1={py(0)} x2={px(162)} y2={py(46)} strokeWidth="0.7" strokeDasharray="3 3" strokeOpacity="0.45" />
        <line x1={px(60)} y1={py(0)} x2={px(162)} y2={py(-46)} strokeWidth="0.7" strokeDasharray="3 3" strokeOpacity="0.45" />
        <line x1={px(60)} y1={py(0)} x2={px(166)} y2={py(19)} strokeWidth="0.5" strokeDasharray="2 4" strokeOpacity="0.25" />
        <line x1={px(60)} y1={py(0)} x2={px(166)} y2={py(-19)} strokeWidth="0.5" strokeDasharray="2 4" strokeOpacity="0.25" />
        {/* Range arcs */}
        <path d={`M ${px(106)} ${py(21)} A 52 52 0 0 1 ${px(106)} ${py(-21)}`} strokeWidth="0.65" strokeOpacity="0.35" />
        <path d={`M ${px(136)} ${py(35)} A 84 84 0 0 1 ${px(136)} ${py(-35)}`} strokeWidth="0.65" strokeDasharray="2 3" strokeOpacity="0.4" />
        {/* Simulated seabed / obstacle point-cloud returns */}
        {[
          [148, 28], [151, 20], [153, 12], [150, 4], [147, -5], [149, -14], [154, -22], [152, -31],
        ].map(([rx, ry], i) => (
          <circle key={i} cx={px(rx)} cy={py(ry)} r="1.1" fill="currentColor" stroke="none" fillOpacity="0.55" />
        ))}
      </g>

      {/* === 2. DATUM CENTERLINE (CL) === */}
      <line
        x1={px(-112)}
        y1={py(0)}
        x2={px(168)}
        y2={py(0)}
        strokeWidth="0.55"
        strokeDasharray="12 3 2 3"
        strokeOpacity="0.32"
      />

      {/* === 3. CONCAVE 3D INNER PRESSURE HULL SHADING (z > 0 rear wall) === */}
      <g stroke="none">
        {geometry.stipple.map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill="currentColor" fillOpacity={d.o} />
        ))}
      </g>

      {/* === 4. EXTERNAL SYNTACTIC FOAM BUOYANCY FAIRING (top conformal cap) === */}
      <g>
        <path
          d={`M ${px(-34)} ${py(24)} L ${px(-26)} ${py(35)} L ${px(30)} ${py(35)} L ${px(38)} ${py(24)} Z`}
          fill={`url(#${hatchFineId})`}
          strokeWidth="1.05"
        />
        {/* Recessed lifting lug & acoustic beacon */}
        <rect x={px(-6)} y={py(39)} width="12" height="4.2" rx="1" fill={tint} fillOpacity="0.18" strokeWidth="0.8" />
        <line x1={px(0)} y1={py(39)} x2={px(0)} y2={py(43)} strokeWidth="0.8" />
        <circle cx={px(0)} cy={py(44)} r="1.2" fill="currentColor" stroke="none" />
      </g>

      {/* === 5. INTERNAL 3D SUBSYSTEMS (behind cut plane z = 0) === */}

      {/* 5A. Fore Optics Bay: LiDAR / Stereo Camera Gimbal inside dome */}
      <g strokeWidth="0.8">
        {/* Mounting bracket */}
        <rect x={px(40)} y={py(10)} width="5.5" height={20 * SCALE} fill={tint} fillOpacity="0.14" />
        {/* Optical barrel */}
        <rect x={px(45.5)} y={py(7.5)} width="10.5" height={15 * SCALE} rx="1" fill={tint} fillOpacity="0.1" />
        {/* Recessed glass element & internal lens curves */}
        <path d={`M ${px(55.5)} ${py(6)} Q ${px(59)} ${py(0)} ${px(55.5)} ${py(-6)}`} strokeWidth="0.95" />
        <line x1={px(50.5)} y1={py(7.5)} x2={px(50.5)} y2={py(-7.5)} strokeOpacity="0.6" />
        <line x1={px(53)} y1={py(7.5)} x2={px(53)} y2={py(-7.5)} strokeOpacity="0.6" />
        {/* Camera sensor PCB */}
        <line x1={px(47.2)} y1={py(5.5)} x2={px(47.2)} y2={py(-5.5)} strokeWidth="1.4" />
      </g>

      {/* 5B. Mid-Body Avionics & Compute Stack (Jetson + Flight Controller PCBs) */}
      <g strokeWidth="0.75">
        {/* Structural aluminum tray & standoffs */}
        <line x1={px(-32)} y1={py(13.5)} x2={px(32)} y2={py(13.5)} strokeWidth="1.0" />
        <line x1={px(-32)} y1={py(3.5)} x2={px(32)} y2={py(3.5)} strokeWidth="1.0" />
        {[-26, -2, 26].map((sx) => (
          <g key={sx}>
            <line x1={px(sx)} y1={py(18.5)} x2={px(sx)} y2={py(3.5)} strokeWidth="0.65" strokeOpacity="0.65" />
          </g>
        ))}
        {/* Upper board ICs / heatsink fins */}
        <rect x={px(-22)} y={py(18)} width="16" height="4.5" fill={tint} fillOpacity="0.22" />
        <rect x={px(-1)} y={py(17)} width="11" height="3.5" fill={tint} fillOpacity="0.16" />
        <rect x={px(14)} y={py(16.5)} width="9" height="3" fill={tint} fillOpacity="0.14" />
        {/* Lower board IMU / ESC modules */}
        <rect x={px(-24)} y={py(9.5)} width="12" height="5.5" fill={tint} fillOpacity="0.16" />
        <rect x={px(-8)} y={py(10)} width="18" height="6" fill={tint} fillOpacity="0.24" />
        <rect x={px(14)} y={py(9)} width="10" height="5" fill={tint} fillOpacity="0.14" />
        {/* Curved wiring harness from avionics to optics bay */}
        <path
          d={`M ${px(32)} ${py(8)} C ${px(38)} ${py(8)}, ${px(39)} ${py(4)}, ${px(45)} ${py(4)}`}
          strokeWidth="0.85"
          strokeOpacity="0.7"
        />
        <path
          d={`M ${px(32)} ${py(5.5)} C ${px(38)} ${py(5.5)}, ${px(39)} ${py(-3)}, ${px(45)} ${py(-3)}`}
          strokeWidth="0.65"
          strokeOpacity="0.5"
        />
      </g>

      {/* 5C. Lower Battery Bay: 6S 21700 Li-Ion Cell Array */}
      <g strokeWidth="0.75">
        <rect
          x={px(-30)}
          y={py(-3)}
          width={58 * SCALE}
          height={15 * SCALE}
          rx="1.5"
          fill={tint}
          fillOpacity="0.06"
        />
        {/* 6 cylindrical cells in cross-section */}
        {[-24, -15, -6, 3, 12, 21].map((cxCell) => (
          <g key={cxCell}>
            <rect
              x={px(cxCell - 3.4)}
              y={py(-5)}
              width={6.8 * SCALE}
              height={11 * SCALE}
              rx="1.2"
              fill={tint}
              fillOpacity="0.16"
            />
            {/* Positive terminal cap */}
            <line x1={px(cxCell - 1.6)} y1={py(-4.5)} x2={px(cxCell + 1.6)} y2={py(-4.5)} strokeWidth="1.1" />
          </g>
        ))}
      </g>

      {/* 5D. Aft Propulsion Bay: BLDC Motor + Drive Shaft + Shaft Seal + 3-Blade Prop */}
      <g strokeWidth="0.8">
        {/* Brushless motor housing */}
        <rect x={px(-68)} y={py(8.5)} width={18 * SCALE} height={17 * SCALE} rx="1.5" fill={tint} fillOpacity="0.16" />
        {/* Stator coil windings */}
        <rect x={px(-65)} y={py(6.5)} width={12 * SCALE} height={3.5 * SCALE} fill={`url(#${hatch135Id})`} />
        <rect x={px(-65)} y={py(-3)} width={12 * SCALE} height={3.5 * SCALE} fill={`url(#${hatch135Id})`} />
        {/* Stainless drive shaft */}
        <rect x={px(-95)} y={py(1.8)} width={28 * SCALE} height={3.6 * SCALE} fill={tint} fillOpacity="0.28" />
        {/* Aft propeller spinner cone */}
        <path
          d={`M ${px(-86)} ${py(4.2)} L ${px(-97)} ${py(0)} L ${px(-86)} ${py(-4.2)} Z`}
          fill={tint}
          fillOpacity="0.22"
        />
        {/* Skewed propeller blades inside Kort nozzle */}
        <path
          d={`M ${px(-85)} ${py(3.5)} C ${px(-89)} ${py(9)}, ${px(-84)} ${py(14.5)}, ${px(-81)} ${py(14.5)} C ${px(-79)} ${py(11)}, ${px(-81)} ${py(6)}, ${px(-82)} ${py(3.5)} Z`}
          fill={tint}
          fillOpacity="0.26"
        />
        <path
          d={`M ${px(-85)} ${py(-3.5)} C ${px(-89)} ${py(-9)}, ${px(-84)} ${py(-14.5)}, ${px(-81)} ${py(-14.5)} C ${px(-79)} ${py(-11)}, ${px(-81)} ${py(-6)}, ${px(-82)} ${py(-3.5)} Z`}
          fill={tint}
          fillOpacity="0.26"
        />
        {/* Far-side inner wall of Kort nozzle ring (curved arcs behind cut plane) */}
        <line x1={px(-76)} y1={py(15.2)} x2={px(-76)} y2={py(-15.2)} strokeWidth="0.6" strokeOpacity="0.32" />
        <line x1={px(-93)} y1={py(15.5)} x2={px(-93)} y2={py(-15.5)} strokeWidth="0.6" strokeOpacity="0.32" />
      </g>

      {/* === 6. MACHINED BULKHEADS & O-RING FLANGES (cut plane z = 0) === */}
      <g>
        {/* Fore optical bulkhead at x = 39..44 */}
        <rect
          x={px(39)}
          y={py(23.8)}
          width={5 * SCALE}
          height={47.6 * SCALE}
          fill={`url(#${hatch135Id})`}
          strokeWidth="1.05"
        />
        {/* Cutout aperture in fore bulkhead for camera cable pass-through */}
        <rect x={px(39)} y={py(5)} width={5 * SCALE} height={10 * SCALE} fill="var(--surface, #16161a)" strokeWidth="0.7" />
        {/* Dual O-ring grooves */}
        <circle cx={px(41.5)} cy={py(22.2)} r="1.15" fill="currentColor" stroke="none" />
        <circle cx={px(41.5)} cy={py(-22.2)} r="1.15" fill="currentColor" stroke="none" />

        {/* Aft bulkhead at x = -46..-41 */}
        <rect
          x={px(-46)}
          y={py(23.5)}
          width={5 * SCALE}
          height={47 * SCALE}
          fill={`url(#${hatch135Id})`}
          strokeWidth="1.05"
        />
        {/* Waterproof shaft/power penetrator gland */}
        <rect x={px(-47.5)} y={py(3)} width={8 * SCALE} height={6 * SCALE} fill={tint} fillOpacity="0.2" strokeWidth="0.8" />
        <circle cx={px(-43.5)} cy={py(21.8)} r="1.15" fill="currentColor" stroke="none" />
        <circle cx={px(-43.5)} cy={py(-21.8)} r="1.15" fill="currentColor" stroke="none" />
      </g>

      {/* === 7. SLICED SOLID WALLS AT CUT PLANE z = 0 (heavy section weight + 45° hatch) === */}
      <g>
        {/* Main aluminum pressure hull walls */}
        <path d={geometry.hullTop} fill={`url(#${hatch45Id})`} strokeWidth="1.25" />
        <path d={geometry.hullBot} fill={`url(#${hatch45Id})`} strokeWidth="1.25" />

        {/* Acrylic optical nose dome walls */}
        <path d={geometry.domeTop} fill={`url(#${hatchFineId})`} strokeWidth="1.15" />
        <path d={geometry.domeBot} fill={`url(#${hatchFineId})`} strokeWidth="1.15" />

        {/* Kort nozzle NACA airfoil walls */}
        <path d={geometry.shroudTop} fill={`url(#${hatch135Id})`} strokeWidth="1.15" />
        <path d={geometry.shroudBot} fill={`url(#${hatch135Id})`} strokeWidth="1.15" />

        {/* Lower keel skid rail */}
        <path
          d={`M ${px(-32)} ${py(-24)} L ${px(-28)} ${py(-31)} L ${px(28)} ${py(-31)} L ${px(32)} ${py(-24)}`}
          strokeWidth="1.05"
        />
      </g>

      {/* === 8. ASME TECHNICAL CALLOUTS & LEADER LINES === */}
      <g fontSize="7.2" fill="currentColor" stroke="none" letterSpacing="0.06em">
        {/* Corner section stamp */}
        <text x="14" y="18" fillOpacity="0.55">SECTION A–A</text>
        <text x="346" y="18" textAnchor="end" fillOpacity="0.45">SCALE 1:8 · Ø192MM</text>

        {/* Top-left: Kort nozzle */}
        <polyline
          points={`${px(-84)},${py(20)} 56,56 14,56`}
          fill="none"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeOpacity="0.72"
        />
        <circle cx={px(-84)} cy={py(20)} r="1.2" />
        <text x="14" y="51.5" textAnchor="start" fillOpacity="0.88">KORT NOZZLE</text>

        {/* Top-center: Syntactic fairing */}
        <polyline
          points={`${px(6)},${py(35)} 178,42 260,42`}
          fill="none"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeOpacity="0.72"
        />
        <circle cx={px(6)} cy={py(35)} r="1.2" />
        <text x="180" y="37.5" textAnchor="start" fillOpacity="0.88">SYNTACTIC FAIRING</text>

        {/* Top-right: Optics dome & LiDAR */}
        <polyline
          points={`${px(57)},${py(14)} 244,64 346,64`}
          fill="none"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeOpacity="0.72"
        />
        <circle cx={px(57)} cy={py(14)} r="1.2" />
        <text x="346" y="59.5" textAnchor="end" fillOpacity="0.88">OPTICS / LIDAR</text>

        {/* Bottom-left: BLDC drive */}
        <polyline
          points={`${px(-58)},${py(-8)} 74,178 14,178`}
          fill="none"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeOpacity="0.72"
        />
        <circle cx={px(-58)} cy={py(-8)} r="1.2" />
        <text x="14" y="173.5" textAnchor="start" fillOpacity="0.88">BLDC DRIVE</text>

        {/* Bottom-center: Battery pack */}
        <polyline
          points={`${px(-6)},${py(-16)} 152,198 228,198`}
          fill="none"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeOpacity="0.72"
        />
        <circle cx={px(-6)} cy={py(-16)} r="1.2" />
        <text x="154" y="193.5" textAnchor="start" fillOpacity="0.88">6S 21700 LI-ION</text>

        {/* Bottom-right: Fore bulkhead */}
        <polyline
          points={`${px(41.5)},${py(-22)} 234,172 346,172`}
          fill="none"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeOpacity="0.72"
        />
        <circle cx={px(41.5)} cy={py(-22)} r="1.2" />
        <text x="346" y="167.5" textAnchor="end" fillOpacity="0.88">O-RING BULKHEAD</text>
      </g>
    </g>
  );
}
