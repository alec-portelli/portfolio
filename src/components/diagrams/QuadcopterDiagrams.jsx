import React, { useState } from 'react';
import './AspenDiagrams.css';
import './QuadcopterDiagrams.css';

/* ============================================================================
 * 1. 12-State Quadcopter Equations of Motion (Matrix Form)
 * ========================================================================== */
export function QuadEomsDiagram() {
  return (
    <figure className="diagram-plate" aria-label="12-state quadcopter equations of motion in matrix form">
      <div className="quad-math-stack">
        {/* 1. Position Kinematics */}
        <div className="quad-eq-row">
          <div className="quad-eq-formula">
            <span className="q-mat">
              <span><span className="q-dot">p</span><sub>n</sub></span>
              <span><span className="q-dot">p</span><sub>e</sub></span>
              <span><span className="q-dot">p</span><sub>d</sub></span>
            </span>
            <span className="q-op">=</span>
            <span className="q-italic">R<sub>b</sub><sup>ned</sup></span>
            <span><span className="q-vec">v</span><sub>g</sub><sup>b</sup></span>
            <span className="q-op">=</span>
            <span>(<span className="q-italic">R<sub>ned</sub><sup>b</sup></span>)<sup>T</sup></span>
            <span><span className="q-vec">v</span><sub>g</sub><sup>b</sup></span>
          </div>
        </div>

        {/* 2. Translational Dynamics */}
        <div className="quad-eq-row">
          <div className="quad-eq-formula">
            <span className="q-mat">
              <span className="q-dot">u</span>
              <span className="q-dot">v</span>
              <span className="q-dot">w</span>
            </span>
            <span className="q-op">=</span>
            <span>−<span className="q-vec">ω</span><sub>b/i</sub><sup>b</sup></span>
            <span className="q-op">×</span>
            <span><span className="q-vec">v</span><sub>g</sub><sup>b</sup></span>
            <span className="q-op">+</span>
            <span className="q-frac">
              <span className="q-frac-num">1</span>
              <span className="q-frac-den">m</span>
            </span>
            <span><span className="q-vec">f</span><sup>b</sup></span>
          </div>
        </div>

        {/* 3. Attitude Kinematics */}
        <div className="quad-eq-row">
          <div className="quad-eq-formula">
            <span className="q-mat">
              <span className="q-dot">φ</span>
              <span className="q-dot">θ</span>
              <span className="q-dot">ψ</span>
            </span>
            <span className="q-op">=</span>
            <span className="q-mat q-mat-3">
              <span className="q-op">1</span>
              <span>sin φ tan θ</span>
              <span>cos φ tan θ</span>
              <span className="q-op">0</span>
              <span>cos φ</span>
              <span>−sin φ</span>
              <span className="q-op">0</span>
              <span>sin φ sec θ</span>
              <span>cos φ sec θ</span>
            </span>
            <span className="q-mat">
              <span>p</span>
              <span>q</span>
              <span>r</span>
            </span>
          </div>
        </div>

        {/* 4. Rotational Dynamics */}
        <div className="quad-eq-row">
          <div className="quad-eq-formula">
            <span className="q-mat">
              <span className="q-dot">p</span>
              <span className="q-dot">q</span>
              <span className="q-dot">r</span>
            </span>
            <span className="q-op">=</span>
            <span><span className="q-vec">J</span><sup>−1</sup></span>
            <span>[</span>
            <span>−<span className="q-vec">ω</span><sub>b/i</sub><sup>b</sup></span>
            <span className="q-op">×</span>
            <span>(<span className="q-vec">J</span> <span className="q-vec">ω</span><sub>b/i</sub><sup>b</sup>)</span>
            <span className="q-op">+</span>
            <span><span className="q-vec">m</span><sup>b</sup></span>
            <span>]</span>
          </div>
        </div>
      </div>
    </figure>
  );
}

/* ============================================================================
 * 2. Interactive Isometric Quadcopter Free-Body Diagram (FBD)
 * ========================================================================== */
const ISO_C = 0.8660254;
const ISO_S = 0.5;

function iso(ox, oy, x, y, z = 0) {
  // x: front-right (+Xb), y: front-left (+Yb), z: up (+Zb)
  return [ox + (x - y) * ISO_C, oy + (x + y) * ISO_S - z];
}

function pStr(list) {
  return list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

const FBD_MODES = {
  hover: {
    label: 'Hover',
    note: 'Balanced thrust (F₁ = F₂ = F₃ = F₄ = mg / 4) · Zero net moment',
    thrust: [1.0, 1.0, 1.0, 1.0],
    axis: null,
  },
  roll: {
    label: 'Roll (φ)',
    note: 'Differential lateral thrust (F₂, F₃ > F₁, F₄) induces roll moment mₓ',
    thrust: [0.62, 1.38, 1.38, 0.62],
    axis: 'roll',
  },
  pitch: {
    label: 'Pitch (θ)',
    note: 'Differential longitudinal thrust (F₁, F₃ > F₂, F₄) induces pitch moment mᵧ',
    thrust: [1.38, 0.62, 1.38, 0.62],
    axis: 'pitch',
  },
  yaw: {
    label: 'Yaw (ψ)',
    note: 'Counter-rotating torque imbalance (CW > CCW) induces yaw moment m_z',
    thrust: [1.36, 1.36, 0.64, 0.64],
    axis: 'yaw',
  },
};

const MOTORS = [
  // Matching original FBD_1 numbering & spin directions
  { id: 'F1', x: 146, y: 0, spin: 'ccw', labelDx: -16 },
  { id: 'F2', x: 0, y: -146, spin: 'cw', labelDx: -16 }, // front-right-lower? Wait: let's match screen positions!
];

export function QuadFbdDiagram() {
  const [mode, setMode] = useState('hover');
  const active = FBD_MODES[mode];

  const ox = 460;
  const oy = 214;
  const pt = (x, y, z = 0) => iso(ox, oy, x, y, z);

  // Place the 4 arms along +X (upper-right), +Y (lower-right), -X (lower-left), -Y (upper-left)
  // Using custom screen-oriented iso: +x = upper-right, +y = upper-left, +z = up
  const qPt = (x, y, z = 0) => [
    ox + (x - y) * 0.88,
    oy + (-x - y) * 0.42 - z,
  ];

  const motors = [
    { id: 'F₁', pos: [148, 0], spin: 'ccw', tIdx: 0 },    // upper-right (+X)
    { id: 'F₂', pos: [0, -148], spin: 'cw', tIdx: 1 },    // lower-right (-Y)
    { id: 'F₃', pos: [-148, 0], spin: 'ccw', tIdx: 2 },   // lower-left  (-X)
    { id: 'F₄', pos: [0, 148], spin: 'cw', tIdx: 3 },     // upper-left  (+Y)
  ];

  // Center beveled body box
  const bw = 28;
  const bh = 14;
  const bodyTop = [qPt(bw, bw, bh), qPt(bw, -bw, bh), qPt(-bw, -bw, bh), qPt(-bw, bw, bh)];
  const bodyBot = [qPt(bw, bw, -bh), qPt(bw, -bw, -bh), qPt(-bw, -bw, -bh), qPt(-bw, bw, -bh)];

  // Inertial frame origin (bottom-left)
  const inX = 166;
  const inY = 398;

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 456"
        role="img"
        aria-label="Interactive isometric quadcopter free-body diagram showing rotor thrusts F1 through F4, gravity mg, body-frame Euler angles phi, theta, psi, and inertial reference frame"
      >
        <defs>
          <marker id="fbd-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="currentColor" />
          </marker>
          <marker id="fbd-arr-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
          </marker>
        </defs>

        {/* Inertial Reference Frame (bottom-left) + Position Vector to CG */}
        <g stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.35" fill="none">
          {/* Dashed position vector p from inertial origin to CG */}
          <line
            x1={inX}
            y1={inY}
            x2={ox}
            y2={oy}
            strokeDasharray="6 6"
            strokeOpacity="0.36"
          />
          <text
            x={(inX + ox) / 2 - 18}
            y={(inY + oy) / 2 + 12}
            fill="currentColor"
            stroke="none"
            fontSize="12"
            fontStyle="italic"
            opacity="0.58"
          >
            p (NED)
          </text>

          {/* Inertial axes */}
          <line x1={inX} y1={inY} x2={inX} y2={inY - 66} markerEnd="url(#fbd-arr)" />
          <line x1={inX} y1={inY} x2={inX + 64} y2={inY - 30} markerEnd="url(#fbd-arr)" />
          <line x1={inX} y1={inY} x2={inX - 64} y2={inY - 30} markerEnd="url(#fbd-arr)" />
          <text x={inX + 10} y={inY - 56} fill="currentColor" stroke="none" fontSize="13" fontStyle="italic">Zᵢ</text>
          <text x={inX + 70} y={inY - 26} fill="currentColor" stroke="none" fontSize="13" fontStyle="italic">Xᵢ</text>
          <text x={inX - 78} y={inY - 26} fill="currentColor" stroke="none" fontSize="13" fontStyle="italic">Yᵢ</text>
        </g>

        {/* Gravity Vector mg (straight down from CG O) */}
        <g>
          <line
            x1={ox}
            y1={oy + 16}
            x2={ox}
            y2={oy + 104}
            stroke="currentColor"
            strokeWidth="1.75"
            markerEnd="url(#fbd-arr)"
          />
          <text x={ox + 12} y={oy + 98} fill="currentColor" fontSize="14.5" fontWeight="600" fontStyle="italic">
            mg
          </text>
          <text x={ox + 12} y={oy + 24} fill="currentColor" fontSize="12.5" fontStyle="italic" opacity="0.65">
            O
          </text>
        </g>

        {/* Quadcopter Carbon Booms (X-frame) */}
        <g stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeOpacity="0.82">
          <line x1={qPt(-148, 0)[0]} y1={qPt(-148, 0)[1]} x2={qPt(148, 0)[0]} y2={qPt(148, 0)[1]} />
          <line x1={qPt(0, -148)[0]} y1={qPt(0, -148)[1]} x2={qPt(0, 148)[0]} y2={qPt(0, 148)[1]} />
        </g>
        <g stroke="var(--bg)" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.65">
          <line x1={qPt(-144, 0)[0]} y1={qPt(-144, 0)[1]} x2={qPt(144, 0)[0]} y2={qPt(144, 0)[1]} />
          <line x1={qPt(0, -144)[0]} y1={qPt(0, -144)[1]} x2={qPt(0, 144)[0]} y2={qPt(0, 144)[1]} />
        </g>

        {/* Center Isometric Chassis Hub */}
        <g stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round">
          <polygon points={pStr([bodyTop[1], bodyTop[2], bodyBot[2], bodyBot[1]])} fill="var(--plate-bg)" />
          <polygon points={pStr([bodyTop[2], bodyTop[3], bodyBot[3], bodyBot[2]])} fill="var(--plate-bg)" />
          <polygon points={pStr([bodyTop[1], bodyTop[2], bodyBot[2], bodyBot[1]])} fill="var(--accent)" fillOpacity="0.14" stroke="none" />
          <polygon points={pStr([bodyTop[2], bodyTop[3], bodyBot[3], bodyBot[2]])} fill="var(--accent)" fillOpacity="0.06" stroke="none" />
          <polygon points={pStr(bodyTop)} fill="var(--bg)" />
          <circle cx={ox} cy={oy - bh} r="5.5" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1.4" />
        </g>

        {/* Body Coordinate Axes (Xb, Yb, Zb) */}
        <g>
          {/* +Zb Up */}
          <line
            x1={ox}
            y1={oy - bh}
            x2={ox}
            y2={oy - 118}
            stroke={active.axis === 'yaw' ? 'var(--accent)' : 'currentColor'}
            strokeWidth={active.axis === 'yaw' ? 2.1 : 1.5}
            markerEnd={active.axis === 'yaw' ? 'url(#fbd-arr-accent)' : 'url(#fbd-arr)'}
          />
          <text x={ox + 10} y={oy - 112} fill={active.axis === 'yaw' ? 'var(--accent)' : 'currentColor'} fontSize="13.5" fontStyle="italic" fontWeight="600">
            Z_b
          </text>

          {/* +Xb Axis label & Roll arc (phi) */}
          <line
            x1={qPt(36, 0, 2)[0]}
            y1={qPt(36, 0, 2)[1]}
            x2={qPt(104, 0, 2)[0]}
            y2={qPt(104, 0, 2)[1]}
            stroke={active.axis === 'roll' ? 'var(--accent)' : 'currentColor'}
            strokeWidth={active.axis === 'roll' ? 2.1 : 1.4}
            markerEnd={active.axis === 'roll' ? 'url(#fbd-arr-accent)' : 'url(#fbd-arr)'}
          />
          <text x={qPt(106, -12, -10)[0]} y={qPt(106, -12, -10)[1]} fill={active.axis === 'roll' ? 'var(--accent)' : 'currentColor'} fontSize="13.5" fontStyle="italic" fontWeight="600">
            X_b
          </text>
          {/* Roll arc phi */}
          <path
            d={`M ${ox + 34} ${oy - 44} A 22 24 0 0 1 ${ox + 70} ${oy - 12}`}
            fill="none"
            stroke={active.axis === 'roll' ? 'var(--accent)' : 'currentColor'}
            strokeWidth={active.axis === 'roll' ? 2.2 : 1.35}
            markerEnd={active.axis === 'roll' ? 'url(#fbd-arr-accent)' : 'url(#fbd-arr)'}
          />
          <text x={ox + 74} y={oy - 40} fill={active.axis === 'roll' ? 'var(--accent)' : 'currentColor'} fontSize="15.5" fontStyle="italic" fontWeight="600">
            φ
          </text>

          {/* +Yb Axis label & Pitch arc (theta) */}
          <line
            x1={qPt(0, 36, 2)[0]}
            y1={qPt(0, 36, 2)[1]}
            x2={qPt(0, 104, 2)[0]}
            y2={qPt(0, 104, 2)[1]}
            stroke={active.axis === 'pitch' ? 'var(--accent)' : 'currentColor'}
            strokeWidth={active.axis === 'pitch' ? 2.1 : 1.4}
            markerEnd={active.axis === 'pitch' ? 'url(#fbd-arr-accent)' : 'url(#fbd-arr)'}
          />
          <text x={qPt(-12, 106, -10)[0]} y={qPt(-12, 106, -10)[1]} fill={active.axis === 'pitch' ? 'var(--accent)' : 'currentColor'} fontSize="13.5" fontStyle="italic" fontWeight="600">
            Y_b
          </text>
          {/* Pitch arc theta */}
          <path
            d={`M ${ox - 70} ${oy - 12} A 22 24 0 0 1 ${ox - 34} ${oy - 44}`}
            fill="none"
            stroke={active.axis === 'pitch' ? 'var(--accent)' : 'currentColor'}
            strokeWidth={active.axis === 'pitch' ? 2.2 : 1.35}
            markerEnd={active.axis === 'pitch' ? 'url(#fbd-arr-accent)' : 'url(#fbd-arr)'}
          />
          <text x={ox - 84} y={oy - 40} fill={active.axis === 'pitch' ? 'var(--accent)' : 'currentColor'} fontSize="15.5" fontStyle="italic" fontWeight="600">
            θ
          </text>

          {/* Yaw arc psi around Zb */}
          <path
            d={`M ${ox - 24} ${oy - 76} A 26 12 0 1 0 ${ox + 22} ${oy - 78}`}
            fill="none"
            stroke={active.axis === 'yaw' ? 'var(--accent)' : 'currentColor'}
            strokeWidth={active.axis === 'yaw' ? 2.2 : 1.35}
            markerEnd={active.axis === 'yaw' ? 'url(#fbd-arr-accent)' : 'url(#fbd-arr)'}
          />
          <text x={ox + 28} y={oy - 78} fill={active.axis === 'yaw' ? 'var(--accent)' : 'currentColor'} fontSize="15.5" fontStyle="italic" fontWeight="600">
            ψ
          </text>
        </g>

        {/* 4 Motors, Rotor Discs, Torque Arcs, and Dynamic Thrust Arrows */}
        {motors.map((m) => {
          const [mx, my] = qPt(m.pos[0], m.pos[1], 0);
          const scale = active.thrust[m.tIdx];
          const arrowLen = 58 * scale;
          const boosted = scale > 1.05;
          const reduced = scale < 0.95;

          return (
            <g key={m.id}>
              {/* Dashed rotor sweep ellipse */}
              <ellipse
                cx={mx}
                cy={my - 8}
                rx="54"
                ry="23"
                fill="var(--accent)"
                fillOpacity={boosted ? 0.1 : 0.04}
                stroke={boosted ? 'var(--accent)' : 'currentColor'}
                strokeOpacity={reduced ? 0.35 : 0.65}
                strokeWidth="1.25"
                strokeDasharray="7 5"
              />

              {/* Spin / torque direction arc inside rotor disc */}
              {m.spin === 'ccw' ? (
                <path
                  d={`M ${mx + 30} ${my - 4} A 32 13 0 0 0 ${mx - 28} ${my - 4}`}
                  fill="none"
                  stroke={active.axis === 'yaw' && boosted ? 'var(--accent)' : 'currentColor'}
                  strokeOpacity={reduced ? 0.35 : 0.72}
                  strokeWidth="1.3"
                  markerEnd={active.axis === 'yaw' && boosted ? 'url(#fbd-arr-accent)' : 'url(#fbd-arr)'}
                />
              ) : (
                <path
                  d={`M ${mx - 30} ${my - 4} A 32 13 0 0 1 ${mx + 28} ${my - 4}`}
                  fill="none"
                  stroke={active.axis === 'yaw' && boosted ? 'var(--accent)' : 'currentColor'}
                  strokeOpacity={reduced ? 0.35 : 0.72}
                  strokeWidth="1.3"
                  markerEnd={active.axis === 'yaw' && boosted ? 'url(#fbd-arr-accent)' : 'url(#fbd-arr)'}
                />
              )}

              {/* Motor bell */}
              <ellipse cx={mx} cy={my + 4} rx="9" ry="4.5" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.25" />
              <rect x={mx - 9} y={my - 8} width="18" height="12" fill="var(--plate-bg)" stroke="none" />
              <line x1={mx - 9} y1={my - 8} x2={mx - 9} y2={my + 4} stroke="currentColor" strokeWidth="1.25" />
              <line x1={mx + 9} y1={my - 8} x2={mx + 9} y2={my + 4} stroke="currentColor" strokeWidth="1.25" />
              <ellipse cx={mx} cy={my - 8} rx="9" ry="4.5" fill="var(--bg)" stroke="currentColor" strokeWidth="1.25" />

              {/* Dynamic Thrust Vector */}
              <line
                x1={mx}
                y1={my - 8}
                x2={mx}
                y2={my - 8 - arrowLen}
                stroke={boosted ? 'var(--accent)' : 'currentColor'}
                strokeOpacity={reduced ? 0.45 : 1}
                strokeWidth={boosted ? 2.4 : 1.75}
                markerEnd={boosted ? 'url(#fbd-arr-accent)' : 'url(#fbd-arr)'}
                style={{ transition: 'y2 220ms ease, stroke 180ms ease' }}
              />
              <text
                x={mx - 14}
                y={my - 12 - arrowLen}
                textAnchor="end"
                fill={boosted ? 'var(--accent)' : 'currentColor'}
                fontSize="14.5"
                fontWeight="700"
                opacity={reduced ? 0.55 : 1}
              >
                {m.id}
              </text>
            </g>
          );
        })}

        {/* Status annotation at bottom */}
        <text
          x="460"
          y="444"
          textAnchor="middle"
          fill="currentColor"
          fontSize="11.5"
          opacity="0.64"
          style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
        >
          {active.note}
        </text>
      </svg>

      {/* Interactive maneuver selector */}
      <div className="quad-fbd-controls" role="group" aria-label="Simulate quadcopter maneuver">
        {Object.entries(FBD_MODES).map(([key, cfg]) => (
          <button
            key={key}
            type="button"
            className={`quad-fbd-btn ${mode === key ? 'is-active' : ''}`}
            onClick={() => setMode(key)}
          >
            {cfg.label}
          </button>
        ))}
      </div>
    </figure>
  );
}

/* ============================================================================
 * 3. Sum of Forces and Moments Equations
 * ========================================================================== */
export function QuadForcesMomentsDiagram() {
  return (
    <figure className="diagram-plate" aria-label="Quadcopter sum of forces and sum of moments equations">
      <div className="quad-math-stack">
        {/* Forces */}
        <div className="quad-fm-group">
          <div className="quad-eq-formula">
            <span>∑<span className="q-vec">f</span></span>
            <span className="q-op">=</span>
            <span><span className="q-vec">f</span><sub>grav</sub></span>
            <span className="q-op">+</span>
            <span><span className="q-vec">f</span><sub>props</sub></span>
            <span className="q-op">+</span>
            <span><span className="q-vec">f</span><sub>drag</sub></span>
          </div>

          <div className="quad-fm-rows">
            <div className="quad-eq-formula">
              <span><span className="q-vec">f</span><sub>grav</sub><sup>b</sup></span>
              <span className="q-op">=</span>
              <span className="q-italic">m · R<sub>ned</sub><sup>b</sup></span>
              <span className="q-mat">
                <span className="q-op">0</span>
                <span className="q-op">0</span>
                <span>g</span>
              </span>
            </div>

            <div className="quad-eq-formula">
              <span><span className="q-vec">f</span><sub>props</sub><sup>b</sup></span>
              <span className="q-op">=</span>
              <span>−(<em>F<sub>p1</sub></em> + <em>F<sub>p2</sub></em> + <em>F<sub>p3</sub></em> + <em>F<sub>p4</sub></em>) <span className="q-vec">k̂</span></span>
            </div>

            <div className="quad-eq-formula">
              <span><span className="q-vec">f</span><sub>drag</sub><sup>b</sup></span>
              <span className="q-op">=</span>
              <span><span className="q-vec">f</span><sub>rotorDrag</sub><sup>b</sup></span>
            </div>
          </div>
        </div>

        <div className="quad-fm-divider" aria-hidden="true" />

        {/* Moments */}
        <div className="quad-fm-group">
          <div className="quad-eq-formula">
            <span>∑<span className="q-vec">m</span></span>
            <span className="q-op">=</span>
            <span><span className="q-vec">m</span><sub>x</sub></span>
            <span className="q-op">+</span>
            <span><span className="q-vec">m</span><sub>y</sub></span>
            <span className="q-op">+</span>
            <span><span className="q-vec">m</span><sub>z</sub></span>
          </div>

          <div className="quad-fm-rows">
            <div className="quad-eq-formula">
              <span><span className="q-vec">m</span><sub>x</sub></span>
              <span className="q-op">=</span>
              <span>[ Δ<em>y</em>(<em>F<sub>p3</sub></em> + <em>F<sub>p2</sub></em>) − Δ<em>y</em>(<em>F<sub>p1</sub></em> + <em>F<sub>p4</sub></em>) ] <span className="q-vec">î</span><sup>b</sup></span>
            </div>

            <div className="quad-eq-formula">
              <span><span className="q-vec">m</span><sub>y</sub></span>
              <span className="q-op">=</span>
              <span>[ Δ<em>x</em>(<em>F<sub>p1</sub></em> + <em>F<sub>p3</sub></em>) − Δ<em>x</em>(<em>F<sub>p2</sub></em> + <em>F<sub>p4</sub></em>) ] <span className="q-vec">ĵ</span><sup>b</sup></span>
            </div>

            <div className="quad-eq-formula">
              <span><span className="q-vec">m</span><sub>z</sub></span>
              <span className="q-op">=</span>
              <span>[ (<em>T<sub>p1</sub></em> + <em>T<sub>p2</sub></em>) − (<em>T<sub>p3</sub></em> + <em>T<sub>p4</sub></em>) ] <span className="q-vec">k̂</span><sup>b</sup></span>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

/* ============================================================================
 * 4. Closed-Loop Physics Engine (Forces & Moments -> EoMs -> Integrator -> x)
 * ========================================================================== */
export function QuadPhysicsLoopDiagram() {
  const [active, setActive] = useState(null); // 'fm' | 'eom' | 'int' | null

  const hi = (id) => active === id;
  const hiEdge = (a, b) => active === a || active === b;
  const strokeFor = (id) => (hi(id) ? 'var(--accent)' : 'var(--plate-border)');
  const dimFor = (id) => (active && active !== id ? 0.42 : 1);

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 330"
        role="img"
        aria-label="Closed-loop quadcopter physics engine connecting Forces and Moments, Equations of Motion, and an Integrator feeding state vector x back to both blocks"
      >
        <defs>
          <marker id="pl-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="currentColor" />
          </marker>
          <marker id="pl-arr-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
          </marker>
        </defs>

        {/* External inputs: v_w and control deflections */}
        <g>
          <line
            x1="88"
            y1="92"
            x2="152"
            y2="92"
            className="signal-flow-slow"
            stroke={hi('fm') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hi('fm') ? 0.95 : 0.52}
            strokeWidth={hi('fm') ? 1.9 : 1.4}
            markerEnd={hi('fm') ? 'url(#pl-arr-acc)' : 'url(#pl-arr)'}
          />
          <text x="78" y="96" textAnchor="end" fill="currentColor" fontSize="14.5" fontStyle="italic" fontWeight="600">
            v<tspan baselineShift="sub" fontSize="10">w</tspan>
          </text>

          <line
            x1="88"
            y1="148"
            x2="152"
            y2="148"
            className="signal-flow-slow"
            stroke={hi('fm') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hi('fm') ? 0.95 : 0.52}
            strokeWidth={hi('fm') ? 1.9 : 1.4}
            markerEnd={hi('fm') ? 'url(#pl-arr-acc)' : 'url(#pl-arr)'}
          />
          <text x="78" y="146" textAnchor="end" fill="currentColor" fontSize="13.5" fontStyle="italic" fontWeight="600">
            δₑ, δₐ
          </text>
          <text x="78" y="164" textAnchor="end" fill="currentColor" fontSize="13.5" fontStyle="italic" fontWeight="600">
            δᵣ, δₜ
          </text>
        </g>

        {/* Link: Forces & Moments -> EoMs (f^b, m^b) */}
        <g>
          <line
            x1="384"
            y1="138"
            x2="452"
            y2="138"
            className="signal-flow-slow"
            stroke={hiEdge('fm', 'eom') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiEdge('fm', 'eom') ? 0.95 : 0.52}
            strokeWidth={hiEdge('fm', 'eom') ? 2 : 1.45}
            markerEnd={hiEdge('fm', 'eom') ? 'url(#pl-arr-acc)' : 'url(#pl-arr)'}
          />
          <text x="418" y="126" textAnchor="middle" fill="currentColor" fontSize="14" fontStyle="italic" fontWeight="600">
            fᵇ, mᵇ
          </text>
        </g>

        {/* Link: EoMs -> Integrator (x_dot) */}
        <g>
          <line
            x1="684"
            y1="138"
            x2="736"
            y2="138"
            className="signal-flow-slow"
            stroke={hiEdge('eom', 'int') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiEdge('eom', 'int') ? 0.95 : 0.52}
            strokeWidth={hiEdge('eom', 'int') ? 2 : 1.45}
            markerEnd={hiEdge('eom', 'int') ? 'url(#pl-arr-acc)' : 'url(#pl-arr)'}
          />
          <text x="710" y="125" textAnchor="middle" fill="currentColor" fontSize="14.5" fontStyle="italic" fontWeight="600">
            ẋ
          </text>
        </g>

        {/* Feedback loop: Integrator output x -> bottom rail -> EoMs & Forces/Moments */}
        <g fill="none">
          <path
            d="M 812 138 L 840 138 L 840 288 L 116 288 L 116 198 L 152 198"
            className="signal-flow-slow"
            stroke={active ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={active ? 0.85 : 0.46}
            strokeWidth={active ? 1.85 : 1.4}
            markerEnd={active ? 'url(#pl-arr-acc)' : 'url(#pl-arr)'}
          />
          <path
            d="M 418 288 L 418 198 L 452 198"
            className="signal-flow-slow"
            stroke={hiEdge('eom', 'int') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiEdge('eom', 'int') ? 0.85 : 0.46}
            strokeWidth={hiEdge('eom', 'int') ? 1.85 : 1.4}
            markerEnd={hiEdge('eom', 'int') ? 'url(#pl-arr-acc)' : 'url(#pl-arr)'}
          />
          <circle cx="418" cy="288" r="3" fill={active ? 'var(--accent)' : 'currentColor'} opacity="0.65" />
          <text x="836" y="126" textAnchor="middle" fill="currentColor" fontSize="14.5" fontStyle="italic" fontWeight="600">
            x
          </text>
          <text x="134" y="188" textAnchor="middle" fill="currentColor" fontSize="13.5" fontStyle="italic" opacity="0.72">
            x
          </text>
          <text x="434" y="188" textAnchor="middle" fill="currentColor" fontSize="13.5" fontStyle="italic" opacity="0.72">
            x
          </text>
          <text x="480" y="308" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.56" style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
            12-State Feedback Vector x = [pₙ, pₑ, p<tspan baselineShift="sub" fontSize="8">d</tspan>, u, v, w, φ, θ, ψ, p, q, r]ᵀ
          </text>
        </g>

        {/* BLOCK 1: Forces & Moments */}
        <g
          transform="translate(158, 56)"
          style={{ opacity: dimFor('fm'), transition: 'opacity 160ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('fm')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="226"
            height="176"
            rx="10"
            fill="var(--plate-bg)"
            stroke={strokeFor('fm')}
            strokeWidth={hi('fm') ? 1.8 : 1.3}
          />
          <text x="113" y="30" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
            Forces &amp; Moments
          </text>
          <line x1="20" y1="42" x2="206" y2="42" stroke="var(--plate-border)" strokeWidth="1" />

          <text x="113" y="68" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.58" style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
            SUM OF FORCES
          </text>
          <text x="113" y="91" textAnchor="middle" fill="currentColor" fontSize="12.5" fontStyle="italic" style={{ fontFamily: 'Georgia, serif' }}>
            Σf = f<tspan baselineShift="sub" fontSize="9">grav</tspan> + f<tspan baselineShift="sub" fontSize="9">aero</tspan> + f<tspan baselineShift="sub" fontSize="9">prop</tspan>
          </text>

          <text x="113" y="128" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.58" style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
            SUM OF MOMENTS
          </text>
          <text x="113" y="151" textAnchor="middle" fill="currentColor" fontSize="12.5" fontStyle="italic" style={{ fontFamily: 'Georgia, serif' }}>
            Σm = m<tspan baselineShift="sub" fontSize="9">aero</tspan> + m<tspan baselineShift="sub" fontSize="9">prop</tspan>
          </text>
        </g>

        {/* BLOCK 2: Equations of Motion */}
        <g
          transform="translate(458, 56)"
          style={{ opacity: dimFor('eom'), transition: 'opacity 160ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('eom')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="226"
            height="176"
            rx="10"
            fill="var(--plate-bg)"
            stroke={strokeFor('eom')}
            strokeWidth={hi('eom') ? 1.8 : 1.3}
          />
          <text x="113" y="30" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
            Equations of Motion
          </text>
          <line x1="20" y1="42" x2="206" y2="42" stroke="var(--plate-border)" strokeWidth="1" />

          <g fill="currentColor" fontSize="12.5" fontStyle="italic" style={{ fontFamily: 'Georgia, serif' }}>
            <text x="113" y="70" textAnchor="middle">
              <tspan fontWeight="700">ṗ</tspan> = R<tspan baselineShift="sub" fontSize="9">b</tspan><tspan baselineShift="super" fontSize="8.5">ned</tspan> · v<tspan baselineShift="sub" fontSize="9">g</tspan><tspan baselineShift="super" fontSize="8.5">b</tspan>
            </text>
            <text x="113" y="98" textAnchor="middle">
              <tspan fontWeight="700">v̇</tspan> = −ω × v<tspan baselineShift="sub" fontSize="9">g</tspan><tspan baselineShift="super" fontSize="8.5">b</tspan> + f<tspan baselineShift="super" fontSize="8.5">b</tspan> / m
            </text>
            <text x="113" y="126" textAnchor="middle">
              <tspan fontWeight="700">Θ̇</tspan> = T(φ, θ) · ω
            </text>
            <text x="113" y="154" textAnchor="middle">
              <tspan fontWeight="700">ω̇</tspan> = J<tspan baselineShift="super" fontSize="8.5">−1</tspan>[−ω × (Jω) + m<tspan baselineShift="super" fontSize="8.5">b</tspan>]
            </text>
          </g>
        </g>

        {/* BLOCK 3: Integrator */}
        <g
          transform="translate(742, 108)"
          style={{ opacity: dimFor('int'), transition: 'opacity 160ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('int')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="70"
            height="60"
            rx="9"
            fill="var(--plate-bg)"
            stroke={strokeFor('int')}
            strokeWidth={hi('int') ? 1.8 : 1.3}
          />
          <text x="35" y="36" textAnchor="middle" fill="currentColor" fontSize="18" fontStyle="italic" fontWeight="600">
            ∫ ẋ dt
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 5. PI with Rate Feedback (PIR) Controller Block Diagram
 * ========================================================================== */
export function QuadPirControllerDiagram() {
  const [active, setActive] = useState(null); // 'p' | 'i' | 'd' | 'plant' | null

  const hi = (id) => active === id;
  const strokeFor = (id) => (hi(id) ? 'var(--accent)' : 'var(--plate-border)');
  const dimFor = (id) => (active && active !== id ? 0.38 : 1);

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 318"
        role="img"
        aria-label="Closed-loop PI with rate feedback control diagram with proportional, integral, and derivative rate branches feeding the quadcopter plant"
      >
        <defs>
          <marker id="pir-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="currentColor" />
          </marker>
          <marker id="pir-arr-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
          </marker>
        </defs>

        {/* Reference input r(t) -> Input Sum */}
        <line
          x1="46"
          y1="142"
          x2="112"
          y2="142"
          className="signal-flow-slow"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          markerEnd="url(#pir-arr)"
        />
        <text x="68" y="130" textAnchor="middle" fill="currentColor" fontSize="14.5" fontStyle="italic" fontWeight="600">
          r(t)
        </text>
        <text x="108" y="160" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="700" opacity="0.7">+</text>
        <text x="128" y="180" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="700" opacity="0.7">−</text>

        {/* Input Summing Junction */}
        <circle cx="140" cy="142" r="22" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1.4" />
        <text x="140" y="149" textAnchor="middle" fill="currentColor" fontSize="20" fontWeight="600">Σ</text>

        {/* Error signal e(t) -> Splitter */}
        <line x1="162" y1="142" x2="246" y2="142" className="signal-flow-slow" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" />
        <text x="204" y="130" textAnchor="middle" fill="currentColor" fontSize="14.5" fontStyle="italic" fontWeight="600">
          e(t)
        </text>
        <circle cx="246" cy="142" r="3" fill="currentColor" opacity="0.65" />

        {/* Parallel branch rails (P, I, D) */}
        {[
          { id: 'p', y: 58, sign: '+', signX: 540, signY: 112 },
          { id: 'i', y: 142, sign: '+', signX: 522, signY: 135 },
          { id: 'd', y: 226, sign: '−', signX: 540, signY: 178 },
        ].map((b) => {
          const isHi = hi(b.id);
          return (
            <g key={b.id} fill="none">
              <path
                d={`M 246 142 L 246 ${b.y} L 288 ${b.y}`}
                className="signal-flow-slow"
                stroke={isHi ? 'var(--accent)' : 'currentColor'}
                strokeOpacity={isHi ? 0.95 : 0.45}
                strokeWidth={isHi ? 1.9 : 1.35}
                markerEnd={isHi ? 'url(#pir-arr-acc)' : 'url(#pir-arr)'}
              />
              <path
                d={
                  b.id === 'i'
                    ? `M 476 ${b.y} L 530 ${b.y}`
                    : `M 476 ${b.y} L 556 ${b.y} L 556 ${b.id === 'p' ? 116 : 168}`
                }
                className="signal-flow-slow"
                stroke={isHi ? 'var(--accent)' : 'currentColor'}
                strokeOpacity={isHi ? 0.95 : 0.45}
                strokeWidth={isHi ? 1.9 : 1.35}
                markerEnd={isHi ? 'url(#pir-arr-acc)' : 'url(#pir-arr)'}
              />
              <text x={b.signX} y={b.signY} textAnchor="middle" fill="currentColor" stroke="none" fontSize="12.5" fontWeight="700" opacity="0.72">
                {b.sign}
              </text>
            </g>
          );
        })}

        {/* Output Summing Junction */}
        <circle cx="556" cy="142" r="22" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1.4" />
        <text x="556" y="149" textAnchor="middle" fill="currentColor" fontSize="20" fontWeight="600">Σ</text>

        {/* u(t) -> Plant -> y(t) */}
        <line
          x1="578"
          y1="142"
          x2="634"
          y2="142"
          className="signal-flow-slow"
          stroke={hi('plant') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hi('plant') ? 0.95 : 0.55}
          strokeWidth={hi('plant') ? 1.9 : 1.5}
          markerEnd={hi('plant') ? 'url(#pir-arr-acc)' : 'url(#pir-arr)'}
        />
        <text x="606" y="130" textAnchor="middle" fill="currentColor" fontSize="14.5" fontStyle="italic" fontWeight="600">
          u(t)
        </text>

        <line
          x1="774"
          y1="142"
          x2="836"
          y2="142"
          className="signal-flow-slow"
          stroke={hi('plant') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hi('plant') ? 0.95 : 0.55}
          strokeWidth={hi('plant') ? 1.9 : 1.5}
          markerEnd={hi('plant') ? 'url(#pir-arr-acc)' : 'url(#pir-arr)'}
        />
        <text x="812" y="130" textAnchor="middle" fill="currentColor" fontSize="14.5" fontStyle="italic" fontWeight="600">
          y(t)
        </text>

        {/* Unity Feedback Loop y(t) -> Input Sum */}
        <path
          d="M 804 142 L 804 286 L 140 286 L 140 168"
          fill="none"
          className="signal-flow-slow"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1.4"
          markerEnd="url(#pir-arr)"
        />
        <circle cx="804" cy="142" r="3" fill="currentColor" opacity="0.65" />

        {/* P, I, D Gain Blocks */}
        {[
          { id: 'p', y: 32, tag: 'P', formula: 'Kₚ · e(t)' },
          { id: 'i', y: 116, tag: 'I', formula: 'Kᵢ ∫ e(τ) dτ' },
          { id: 'd', y: 200, tag: 'D', formula: 'K_d · ẏ(t)' },
        ].map((blk) => (
          <g
            key={blk.id}
            transform={`translate(294, ${blk.y})`}
            style={{ opacity: dimFor(blk.id), transition: 'opacity 150ms ease', cursor: 'pointer' }}
            onMouseEnter={() => setActive(blk.id)}
            onMouseLeave={() => setActive(null)}
          >
            <rect
              x="0"
              y="0"
              width="182"
              height="52"
              rx="8"
              fill="var(--plate-bg)"
              stroke={strokeFor(blk.id)}
              strokeWidth={hi(blk.id) ? 1.8 : 1.3}
            />
            <text x="24" y="32" fill="var(--accent)" fontSize="16" fontWeight="700">
              {blk.tag}
            </text>
            <line x1="48" y1="12" x2="48" y2="40" stroke="var(--plate-border)" strokeWidth="1" />
            <text x="114" y="31" textAnchor="middle" fill="currentColor" fontSize="14.5" fontStyle="italic" style={{ fontFamily: 'Georgia, serif' }}>
              {blk.id === 'd' ? (
                <>
                  K<tspan baselineShift="sub" fontSize="10">d</tspan> · ẏ(t)
                </>
              ) : (
                blk.formula
              )}
            </text>
          </g>
        ))}

        {/* Plant / Process Block */}
        <g
          transform="translate(640, 108)"
          style={{ opacity: dimFor('plant'), transition: 'opacity 150ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('plant')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="134"
            height="68"
            rx="9"
            fill="var(--plate-bg)"
            stroke={strokeFor('plant')}
            strokeWidth={hi('plant') ? 1.8 : 1.3}
          />
          <text x="67" y="31" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="700">
            Plant /
          </text>
          <text x="67" y="49" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="700">
            Process
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 6. IMU Sensor Fusion Diagram (Accelerometer, Magnetometer, Gyroscope -> SE -> Controllers)
 * ========================================================================== */
const IMU_SENSORS = [
  { id: 'accel', label: 'Accelerometer', sub: 'Linear accel + gravity', y: 42 },
  { id: 'mag', label: 'Magnetometer', sub: 'Magnetic heading (North)', y: 126 },
  { id: 'gyro', label: 'Gyroscope', sub: 'Body angular rates (p, q, r)', y: 210 },
];

export function QuadSensorFusionDiagram() {
  const [active, setActive] = useState(null); // 'accel' | 'mag' | 'gyro' | 'se' | 'ctrl' | null

  const hi = (id) => active === id || active === 'se';
  const strokeFor = (id) => (hi(id) ? 'var(--accent)' : 'var(--plate-border)');
  const dimFor = (id) => (active && active !== id && active !== 'se' ? 0.38 : 1);

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 306"
        role="img"
        aria-label="Sensor fusion diagram combining Accelerometer, Magnetometer, and Gyroscope inputs into State Estimation (SE) which feeds the quadcopter Controllers"
      >
        <defs>
          <marker id="sf-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="currentColor" />
          </marker>
          <marker id="sf-arr-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
          </marker>
        </defs>

        {/* Sensor -> SE connectors */}
        {IMU_SENSORS.map((s) => {
          const isHi = hi(s.id);
          const sy = s.y + 28;
          const d =
            s.id === 'mag'
              ? 'M 300 154 L 418 154'
              : s.id === 'accel'
              ? `M 300 ${sy} L 464 ${sy} L 464 106`
              : `M 300 ${sy} L 464 ${sy} L 464 202`;
          return (
            <path
              key={`link-${s.id}`}
              d={d}
              fill="none"
              className="signal-flow-slow"
              stroke={isHi ? 'var(--accent)' : 'currentColor'}
              strokeOpacity={isHi ? 0.95 : 0.45}
              strokeWidth={isHi ? 2 : 1.4}
              markerEnd={isHi ? 'url(#sf-arr-acc)' : 'url(#sf-arr)'}
            />
          );
        })}

        {/* SE -> Controllers connector */}
        <line
          x1="506"
          y1="154"
          x2="612"
          y2="154"
          className="signal-flow-slow"
          stroke={active === 'se' || active === 'ctrl' ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={active === 'se' || active === 'ctrl' ? 0.95 : 0.5}
          strokeWidth={active === 'se' || active === 'ctrl' ? 2 : 1.5}
          markerEnd={active === 'se' || active === 'ctrl' ? 'url(#sf-arr-acc)' : 'url(#sf-arr)'}
        />
        <text x="559" y="142" textAnchor="middle" fill="currentColor" fontSize="13" fontStyle="italic" opacity="0.72">
          x̂ (state est.)
        </text>

        {/* Left: 3 IMU Sensor Cards */}
        {IMU_SENSORS.map((s) => (
          <g
            key={s.id}
            transform={`translate(76, ${s.y})`}
            style={{ opacity: dimFor(s.id), transition: 'opacity 150ms ease', cursor: 'pointer' }}
            onMouseEnter={() => setActive(s.id)}
            onMouseLeave={() => setActive(null)}
          >
            <rect
              x="0"
              y="0"
              width="224"
              height="56"
              rx="9"
              fill="var(--plate-bg)"
              stroke={strokeFor(s.id)}
              strokeWidth={hi(s.id) ? 1.8 : 1.3}
            />
            <text x="18" y="25" fill="currentColor" fontSize="13.5" fontWeight="650">
              {s.label}
            </text>
            <text x="18" y="42" fill="currentColor" fontSize="10.5" opacity="0.58">
              {s.sub}
            </text>
          </g>
        ))}

        {/* Center: State Estimation (SE) Node */}
        <g
          style={{ cursor: 'pointer' }}
          onMouseEnter={() => setActive('se')}
          onMouseLeave={() => setActive(null)}
        >
          <circle
            cx="464"
            cy="154"
            r="42"
            fill="var(--plate-bg)"
            stroke={active === 'se' ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth={active === 'se' ? 2 : 1.5}
          />
          <text x="464" y="153" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="700" letterSpacing="0.5">
            SE
          </text>
          <text x="464" y="170" textAnchor="middle" fill="currentColor" fontSize="9.5" opacity="0.58">
            Fusion
          </text>
        </g>

        {/* Right: Controllers Block */}
        <g
          transform="translate(618, 114)"
          style={{ opacity: dimFor('ctrl'), transition: 'opacity 150ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('ctrl')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="186"
            height="80"
            rx="10"
            fill="var(--plate-bg)"
            stroke={strokeFor('ctrl')}
            strokeWidth={hi('ctrl') ? 1.8 : 1.3}
          />
          <text x="93" y="36" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="700">
            Controllers
          </text>
          <text x="93" y="56" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.58">
            PIR Attitude &amp; Altitude
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 7. Recursive Kalman Filter State Estimation Loop
 * ========================================================================== */
export function QuadKalmanFilterDiagram() {
  const [active, setActive] = useState(null); // 'gain' | 'update' | 'cov' | 'proj' | null

  const hi = (id) => active === id;
  const hiEdge = (a, b) => active === a || active === b;
  const strokeFor = (id) => (hi(id) ? 'var(--accent)' : 'var(--plate-border)');
  const dimFor = (id) => (active && active !== id ? 0.4 : 1);

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 420"
        role="img"
        aria-label="Recursive Kalman filter loop: Kalman Gain, Update Estimate with Measurements, Update Covariance Matrix, and Project into Timestep k+1"
      >
        <defs>
          <marker id="kf-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="currentColor" />
          </marker>
          <marker id="kf-arr-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
          </marker>
        </defs>

        {/* LOOP EDGE 1: Kalman Gain -> Update Estimate */}
        <path
          d="M 543 74 L 668 74 L 668 162"
          fill="none"
          className="signal-flow-slow"
          stroke={hiEdge('gain', 'update') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hiEdge('gain', 'update') ? 0.95 : 0.48}
          strokeWidth={hiEdge('gain', 'update') ? 2 : 1.4}
          markerEnd={hiEdge('gain', 'update') ? 'url(#kf-arr-acc)' : 'url(#kf-arr)'}
        />

        {/* LOOP EDGE 2: Update Estimate -> Update Covariance Matrix */}
        <path
          d="M 668 252 L 668 344 L 549 344"
          fill="none"
          className="signal-flow-slow"
          stroke={hiEdge('update', 'cov') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hiEdge('update', 'cov') ? 0.95 : 0.48}
          strokeWidth={hiEdge('update', 'cov') ? 2 : 1.4}
          markerEnd={hiEdge('update', 'cov') ? 'url(#kf-arr-acc)' : 'url(#kf-arr)'}
        />

        {/* LOOP EDGE 3: Update Covariance Matrix -> Project into timestep (k+1) */}
        <path
          d="M 337 344 L 216 344 L 216 258"
          fill="none"
          className="signal-flow-slow"
          stroke={hiEdge('cov', 'proj') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hiEdge('cov', 'proj') ? 0.95 : 0.48}
          strokeWidth={hiEdge('cov', 'proj') ? 2 : 1.4}
          markerEnd={hiEdge('cov', 'proj') ? 'url(#kf-arr-acc)' : 'url(#kf-arr)'}
        />

        {/* LOOP EDGE 4: Project into timestep (k+1) -> Kalman Gain */}
        <path
          d="M 216 168 L 216 74 L 331 74"
          fill="none"
          className="signal-flow-slow"
          stroke={hiEdge('proj', 'gain') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hiEdge('proj', 'gain') ? 0.95 : 0.48}
          strokeWidth={hiEdge('proj', 'gain') ? 2 : 1.4}
          markerEnd={hiEdge('proj', 'gain') ? 'url(#kf-arr-acc)' : 'url(#kf-arr)'}
        />

        {/* External Input: Initial Estimate -> top-left branch */}
        <g>
          <path
            d="M 164 46 L 216 46 L 216 74"
            fill="none"
            stroke={hi('gain') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hi('gain') ? 0.9 : 0.42}
            strokeWidth="1.3"
            strokeDasharray="4 4"
          />
          <circle cx="216" cy="74" r="3" fill={hiEdge('proj', 'gain') ? 'var(--accent)' : 'currentColor'} opacity="0.7" />
          <text x="154" y="42" textAnchor="end" fill="currentColor" fontSize="12" fontWeight="600" opacity="0.76">
            Initial Estimate
          </text>
          <text x="154" y="57" textAnchor="end" fill="currentColor" fontSize="10" opacity="0.52" style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
            x̂₀, P₀
          </text>
        </g>

        {/* External Input: Measurements -> Update Estimate */}
        <g>
          <path
            d="M 816 104 L 816 210 L 776 210"
            fill="none"
            className="signal-flow-slow"
            stroke={hi('update') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hi('update') ? 0.95 : 0.48}
            strokeWidth={hi('update') ? 1.9 : 1.35}
            markerEnd={hi('update') ? 'url(#kf-arr-acc)' : 'url(#kf-arr)'}
          />
          <text x="816" y="80" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600" opacity="0.78">
            Measurements
          </text>
          <text x="816" y="95" textAnchor="middle" fill="currentColor" fontSize="10" opacity="0.52" style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
            IMU · zₖ
          </text>
        </g>

        {/* External Output: Updated State Estimates (bottom-right tap) */}
        <g>
          <path
            d="M 668 296 L 788 296 L 788 332"
            fill="none"
            stroke={hi('update') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hi('update') ? 0.9 : 0.45}
            strokeWidth="1.35"
            markerEnd={hi('update') ? 'url(#kf-arr-acc)' : 'url(#kf-arr)'}
          />
          <circle cx="668" cy="296" r="3" fill={hi('update') ? 'var(--accent)' : 'currentColor'} opacity="0.7" />
          <text x="788" y="352" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600" opacity="0.78">
            Updated State
          </text>
          <text x="788" y="368" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600" opacity="0.78">
            Estimates (x̂ₖ)
          </text>
        </g>

        {/* External Output: Projected Estimates (bottom-left tap) */}
        <g>
          <path
            d="M 126 210 L 86 210 L 86 332"
            fill="none"
            stroke={hi('proj') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hi('proj') ? 0.9 : 0.45}
            strokeWidth="1.35"
            markerEnd={hi('proj') ? 'url(#kf-arr-acc)' : 'url(#kf-arr)'}
          />
          <text x="86" y="352" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600" opacity="0.78">
            Projected
          </text>
          <text x="86" y="368" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="600" opacity="0.78">
            Estimates
          </text>
        </g>

        {/* TOP NODE: Kalman Gain */}
        <g
          transform="translate(337, 30)"
          style={{ opacity: dimFor('gain'), transition: 'opacity 150ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('gain')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="206"
            height="88"
            rx="10"
            fill="var(--plate-bg)"
            stroke={strokeFor('gain')}
            strokeWidth={hi('gain') ? 1.85 : 1.3}
          />
          <text x="103" y="38" textAnchor="middle" fill="currentColor" fontSize="14.5" fontWeight="700">
            Kalman Gain
          </text>
          <text x="103" y="59" textAnchor="middle" fill="currentColor" fontSize="10" opacity="0.6" style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
            Kₖ = Pₖ⁻ Hᵀ (HPₖ⁻ Hᵀ + R)⁻¹
          </text>
        </g>

        {/* RIGHT NODE: Update Estimate */}
        <g
          transform="translate(566, 168)"
          style={{ opacity: dimFor('update'), transition: 'opacity 150ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('update')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="204"
            height="84"
            rx="10"
            fill="var(--plate-bg)"
            stroke={strokeFor('update')}
            strokeWidth={hi('update') ? 1.85 : 1.3}
          />
          <text x="102" y="36" textAnchor="middle" fill="currentColor" fontSize="14.5" fontWeight="700">
            Update Estimate
          </text>
          <text x="102" y="57" textAnchor="middle" fill="currentColor" fontSize="10" opacity="0.6" style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
            x̂ₖ = x̂ₖ⁻ + Kₖ(zₖ − Hx̂ₖ⁻)
          </text>
        </g>

        {/* BOTTOM NODE: Update Covariance Matrix */}
        <g
          transform="translate(337, 300)"
          style={{ opacity: dimFor('cov'), transition: 'opacity 150ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('cov')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="206"
            height="88"
            rx="10"
            fill="var(--plate-bg)"
            stroke={strokeFor('cov')}
            strokeWidth={hi('cov') ? 1.85 : 1.3}
          />
          <text x="103" y="32" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
            Update Covariance
          </text>
          <text x="103" y="50" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
            Matrix
          </text>
          <text x="103" y="70" textAnchor="middle" fill="currentColor" fontSize="10" opacity="0.6" style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
            Pₖ = (I − Kₖ H) Pₖ⁻
          </text>
        </g>

        {/* LEFT NODE: Project into timestep (k+1) */}
        <g
          transform="translate(126, 168)"
          style={{ opacity: dimFor('proj'), transition: 'opacity 150ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('proj')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="180"
            height="84"
            rx="10"
            fill="var(--plate-bg)"
            stroke={strokeFor('proj')}
            strokeWidth={hi('proj') ? 1.85 : 1.3}
          />
          <text x="90" y="34" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
            Project into
          </text>
          <text x="90" y="52" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
            timestep (k + 1)
          </text>
          <text x="90" y="70" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.58" style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
            Predict x̂ₖ₊₁⁻, Pₖ₊₁⁻
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 8. Full Simulink Quadcopter Simulation Architecture
 * ========================================================================== */
export function QuadSimulinkArchDiagram() {
  const [active, setActive] = useState(null); // 'cmd' | 'ctrl' | 'se' | 'fm' | 'kd' | 'sens' | null

  const hi = (id) => active === id;
  const hiEdge = (a, b) => active === a || active === b;
  const strokeFor = (id) => (hi(id) ? 'var(--accent)' : 'var(--plate-border)');
  const dimFor = (id) => (active && active !== id ? 0.4 : 1);

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 340"
        role="img"
        aria-label="Complete Simulink quadcopter architecture connecting Commands to Autopilot (Control Algorithms and State Estimation) and Quad Model (Forces and Moments, Kinematics and Dynamics, and Sensors and Payloads)"
      >
        <defs>
          <marker id="qa-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="currentColor" />
          </marker>
          <marker id="qa-arr-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
          </marker>
        </defs>

        {/* Subsystem Dashed Boundary 1: Autopilot */}
        <g>
          <rect
            x="184"
            y="24"
            width="216"
            height="288"
            rx="12"
            fill="none"
            stroke="var(--plate-border)"
            strokeWidth="1.25"
            strokeDasharray="6 6"
          />
          <text
            x="292"
            y="296"
            textAnchor="middle"
            fill="currentColor"
            fontSize="11.5"
            fontWeight="650"
            letterSpacing="0.06em"
            opacity="0.65"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', textTransform: 'uppercase' }}
          >
            Autopilot
          </text>
        </g>

        {/* Subsystem Dashed Boundary 2: Quad Model */}
        <g>
          <rect
            x="458"
            y="24"
            width="386"
            height="288"
            rx="12"
            fill="none"
            stroke="var(--plate-border)"
            strokeWidth="1.25"
            strokeDasharray="6 6"
          />
          <text
            x="651"
            y="296"
            textAnchor="middle"
            fill="currentColor"
            fontSize="11.5"
            fontWeight="650"
            letterSpacing="0.06em"
            opacity="0.65"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', textTransform: 'uppercase' }}
          >
            Quad Model
          </text>

          {/* Inner 6-DOF Physics Plant frame around Forces & Moments + Kinematics & Dynamics */}
          <rect
            x="476"
            y="44"
            width="348"
            height="108"
            rx="10"
            fill="none"
            stroke="var(--plate-border)"
            strokeWidth="1.2"
          />
        </g>

        {/* SIGNAL LINKS */}
        {/* 1. Commands -> Control Algorithms */}
        <line
          x1="146"
          y1="88"
          x2="220"
          y2="88"
          className="signal-flow-slow"
          stroke={hiEdge('cmd', 'ctrl') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hiEdge('cmd', 'ctrl') ? 0.95 : 0.5}
          strokeWidth={hiEdge('cmd', 'ctrl') ? 2 : 1.45}
          markerEnd={hiEdge('cmd', 'ctrl') ? 'url(#qa-arr-acc)' : 'url(#qa-arr)'}
        />

        {/* 2. Control Algorithms -> 6-DOF Plant (Forces & Moments) */}
        <line
          x1="364"
          y1="98"
          x2="470"
          y2="98"
          className="signal-flow-slow"
          stroke={hiEdge('ctrl', 'fm') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hiEdge('ctrl', 'fm') ? 0.95 : 0.5}
          strokeWidth={hiEdge('ctrl', 'fm') ? 2 : 1.45}
          markerEnd={hiEdge('ctrl', 'fm') ? 'url(#qa-arr-acc)' : 'url(#qa-arr)'}
        />
        <text x="428" y="88" textAnchor="middle" fill="currentColor" fontSize="11.5" fontStyle="italic" opacity="0.65">
          u (motor cmd)
        </text>

        {/* 3. Forces & Moments -> Kinematics & Dynamics */}
        <line
          x1="636"
          y1="98"
          x2="660"
          y2="98"
          stroke={hiEdge('fm', 'kd') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hiEdge('fm', 'kd') ? 0.95 : 0.55}
          strokeWidth="1.4"
          markerEnd={hiEdge('fm', 'kd') ? 'url(#qa-arr-acc)' : 'url(#qa-arr)'}
        />

        {/* 4. 6-DOF Plant -> Sensors / Payloads */}
        <path
          d="M 824 98 L 836 98 L 836 226 L 758 226"
          fill="none"
          className="signal-flow-slow"
          stroke={hiEdge('kd', 'sens') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hiEdge('kd', 'sens') ? 0.95 : 0.5}
          strokeWidth={hiEdge('kd', 'sens') ? 2 : 1.45}
          markerEnd={hiEdge('kd', 'sens') ? 'url(#qa-arr-acc)' : 'url(#qa-arr)'}
        />

        {/* 5. Sensors / Payloads -> State Estimation */}
        <line
          x1="548"
          y1="226"
          x2="370"
          y2="226"
          className="signal-flow-slow"
          stroke={hiEdge('sens', 'se') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hiEdge('sens', 'se') ? 0.95 : 0.5}
          strokeWidth={hiEdge('sens', 'se') ? 2 : 1.45}
          markerEnd={hiEdge('sens', 'se') ? 'url(#qa-arr-acc)' : 'url(#qa-arr)'}
        />
        <text x="458" y="216" textAnchor="middle" fill="currentColor" fontSize="11.5" fontStyle="italic" opacity="0.65">
          z (IMU)
        </text>

        {/* 6. State Estimation -> Control Algorithms */}
        <path
          d="M 226 226 L 200 226 L 200 108 L 220 108"
          fill="none"
          className="signal-flow-slow"
          stroke={hiEdge('se', 'ctrl') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hiEdge('se', 'ctrl') ? 0.95 : 0.5}
          strokeWidth={hiEdge('se', 'ctrl') ? 2 : 1.45}
          markerEnd={hiEdge('se', 'ctrl') ? 'url(#qa-arr-acc)' : 'url(#qa-arr)'}
        />
        <text x="192" y="172" textAnchor="end" fill="currentColor" fontSize="12" fontStyle="italic" opacity="0.65">
          x̂
        </text>

        {/* NODE: Commands */}
        <g
          transform="translate(36, 62)"
          style={{ opacity: dimFor('cmd'), transition: 'opacity 150ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('cmd')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="110"
            height="52"
            rx="8"
            fill="var(--plate-bg)"
            stroke={strokeFor('cmd')}
            strokeWidth={hi('cmd') ? 1.8 : 1.3}
          />
          <text x="55" y="31" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="700">
            Commands
          </text>
        </g>

        {/* NODE: Control Algorithms */}
        <g
          transform="translate(226, 60)"
          style={{ opacity: dimFor('ctrl'), transition: 'opacity 150ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('ctrl')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="138"
            height="76"
            rx="9"
            fill="var(--plate-bg)"
            stroke={strokeFor('ctrl')}
            strokeWidth={hi('ctrl') ? 1.8 : 1.3}
          />
          <text x="69" y="34" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="700">
            Control
          </text>
          <text x="69" y="52" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="700">
            Algorithms
          </text>
        </g>

        {/* NODE: State Estimation */}
        <g
          transform="translate(226, 188)"
          style={{ opacity: dimFor('se'), transition: 'opacity 150ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('se')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="138"
            height="76"
            rx="9"
            fill="var(--plate-bg)"
            stroke={strokeFor('se')}
            strokeWidth={hi('se') ? 1.8 : 1.3}
          />
          <text x="69" y="34" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="700">
            State
          </text>
          <text x="69" y="52" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="700">
            Estimation
          </text>
        </g>

        {/* NODE: Forces & Moments */}
        <g
          transform="translate(492, 60)"
          style={{ opacity: dimFor('fm'), transition: 'opacity 150ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('fm')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="144"
            height="76"
            rx="9"
            fill="var(--plate-bg)"
            stroke={strokeFor('fm')}
            strokeWidth={hi('fm') ? 1.8 : 1.3}
          />
          <text x="72" y="34" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="700">
            Forces &amp;
          </text>
          <text x="72" y="52" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="700">
            Moments
          </text>
        </g>

        {/* NODE: Kinematics & Dynamics */}
        <g
          transform="translate(666, 60)"
          style={{ opacity: dimFor('kd'), transition: 'opacity 150ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('kd')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="144"
            height="76"
            rx="9"
            fill="var(--plate-bg)"
            stroke={strokeFor('kd')}
            strokeWidth={hi('kd') ? 1.8 : 1.3}
          />
          <text x="72" y="34" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="700">
            Kinematics &amp;
          </text>
          <text x="72" y="52" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="700">
            Dynamics
          </text>
        </g>

        {/* NODE: Sensors / Payloads */}
        <g
          transform="translate(548, 190)"
          style={{ opacity: dimFor('sens'), transition: 'opacity 150ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('sens')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="204"
            height="72"
            rx="9"
            fill="var(--plate-bg)"
            stroke={strokeFor('sens')}
            strokeWidth={hi('sens') ? 1.8 : 1.3}
          />
          <text x="102" y="34" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="700">
            Sensors / Payloads
          </text>
          <text x="102" y="53" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.58">
            Gyro · Accel · Mag + Noise
          </text>
        </g>
      </svg>
    </figure>
  );
}
