import React, { useState } from 'react';
import './AspenDiagrams.css';

/* ============================================================================
 * Shared Stipple & Arrow Defs for AI For Robotics Diagrams
 * ========================================================================== */
function ArmDefs({ prefix }) {
  return (
    <defs>
      <pattern id={`${prefix}-dots-light`} width="4.2" height="4.2" patternUnits="userSpaceOnUse">
        <circle cx="1.1" cy="1.1" r="0.55" fill="currentColor" fillOpacity="0.22" />
        <circle cx="3.2" cy="3.2" r="0.45" fill="currentColor" fillOpacity="0.14" />
      </pattern>
      <pattern id={`${prefix}-dots-med`} width="3.5" height="3.5" patternUnits="userSpaceOnUse">
        <circle cx="0.9" cy="0.9" r="0.65" fill="currentColor" fillOpacity="0.35" />
        <circle cx="2.65" cy="2.65" r="0.58" fill="currentColor" fillOpacity="0.25" />
      </pattern>
      <pattern id={`${prefix}-dots-dense`} width="3" height="3" patternUnits="userSpaceOnUse">
        <circle cx="0.8" cy="0.8" r="0.72" fill="currentColor" fillOpacity="0.5" />
        <circle cx="2.3" cy="2.3" r="0.66" fill="currentColor" fillOpacity="0.38" />
      </pattern>
      <pattern id={`${prefix}-dots-accent`} width="4.4" height="4.4" patternUnits="userSpaceOnUse">
        <circle cx="2.2" cy="2.2" r="0.62" fill="var(--accent)" fillOpacity="0.28" />
      </pattern>
      <marker
        id={`${prefix}-arrow`}
        viewBox="0 0 10 10"
        refX="8.5"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="currentColor" />
      </marker>
      <marker
        id={`${prefix}-arrow-accent`}
        viewBox="0 0 10 10"
        refX="8.5"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent)" />
      </marker>
    </defs>
  );
}

/* Helper to draw a stipple-shaded 2D robotic link between (x1,y1) and (x2,y2) */
function StippledLink({ x1, y1, x2, y2, width = 18, prefix, fill = 'med' }) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const r = width / 2;
  return (
    <g transform={`translate(${x1}, ${y1}) rotate(${deg})`}>
      <rect
        x={0}
        y={-r}
        width={len}
        height={width}
        rx={r}
        fill="var(--plate-bg)"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect
        x={0}
        y={-r}
        width={len}
        height={width}
        rx={r}
        fill={`url(#${prefix}-dots-${fill})`}
      />
      <line x1={r} y1={0} x2={len - r} y2={0} stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.85" strokeDasharray="3 3" />
    </g>
  );
}

/* ============================================================================
 * 1. 3-DOF Robotic Arm 2D Side Profile (replaces ArmDiagram.svg)
 * ========================================================================== */
export function ArmKinematics2DDiagram() {
  const baseX = 210;
  const floorY = 238;
  const shX = baseX;
  const shY = 188;
  const elX = 324;
  const elY = 86;
  const eeX = 468;
  const eeY = 158;

  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 740 278" role="img" aria-label="2D side profile of the 3-DOF robotic arm showing rotating base, shoulder, elbow, links L1 and L2, and end effector">
        <ArmDefs prefix="arm2d" />

        {/* Ground Plane */}
        <line x1="60" y1={floorY} x2="640" y2={floorY} stroke="currentColor" strokeWidth="1.25" />
        <rect x="60" y={floorY} width="580" height="16" fill="url(#arm2d-dots-light)" />

        {/* Rotating Base Turret */}
        <rect x={baseX - 54} y={floorY - 18} width="108" height="18" rx="3" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.4" />
        <rect x={baseX - 54} y={floorY - 18} width="108" height="18" rx="3" fill="url(#arm2d-dots-dense)" />
        <rect x={baseX - 30} y={floorY - 50} width="60" height="32" rx="3" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.35" />
        <rect x={baseX - 30} y={floorY - 50} width="60" height="32" rx="3" fill="url(#arm2d-dots-med)" />

        {/* Base Azimuth Rotation Arc θ₀ */}
        <path
          d={`M ${baseX - 42} ${floorY - 30} Q ${baseX} ${floorY - 18} ${baseX + 42} ${floorY - 30}`}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.35"
          markerEnd="url(#arm2d-arrow-accent)"
        />
        <text x={baseX - 66} y={floorY - 26} textAnchor="end" fontSize="10" fontWeight="700" fill="var(--accent)">
          DOF 1 · Base θ₀
        </text>
        <text x={baseX - 66} y={floorY - 13} textAnchor="end" fontSize="8.8" fill="currentColor" fillOpacity="0.65">
          Azimuth Yaw
        </text>

        {/* Reference horizontal dashed lines for angles */}
        <line x1={shX} y1={shY} x2={shX + 100} y2={shY} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 3" />
        <line x1={elX} y1={elY} x2={elX + 74} y2={elY - 66} stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="3 3" />

        {/* Link 1 (L1) & Link 2 (L2) */}
        <StippledLink x1={shX} y1={shY} x2={elX} y2={elY} width={22} prefix="arm2d" fill="med" />
        <StippledLink x1={elX} y1={elY} x2={eeX} y2={eeY} width={17} prefix="arm2d" fill="light" />

        {/* Shoulder Joint Hub */}
        <circle cx={shX} cy={shY} r="13" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.5" />
        <circle cx={shX} cy={shY} r="5" fill="var(--accent)" />

        {/* Elbow Joint Hub */}
        <circle cx={elX} cy={elY} r="11" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.5" />
        <circle cx={elX} cy={elY} r="4.5" fill="var(--accent)" />

        {/* End Effector Tip */}
        <g transform={`translate(${eeX}, ${eeY})`}>
          <rect x="-8" y="-8" width="16" height="16" rx="3" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1.45" />
          <circle cx="0" cy="0" r="3" fill="var(--accent)" />
        </g>

        {/* Angle Arcs θ₁ and θ₂ */}
        <path d={`M ${shX + 46} ${shY} A 46 46 0 0 0 ${shX + 34} ${shY - 31}`} fill="none" stroke="var(--accent)" strokeWidth="1.4" />
        <text x={shX + 54} y={shY - 12} fontSize="10.5" fontWeight="700" fill="var(--accent)">θ₁ (DOF 2)</text>

        <path d={`M ${elX + 36} ${elY - 32} A 48 48 0 0 1 ${elX + 44} ${elY + 22}`} fill="none" stroke="var(--accent)" strokeWidth="1.4" />
        <text x={elX + 52} y={elY - 8} fontSize="10.5" fontWeight="700" fill="var(--accent)">θ₂ (DOF 3)</text>

        {/* Link Labels */}
        <text x="252" y="126" fontSize="11" fontWeight="700" fill="currentColor">L₁</text>
        <text x="410" y="114" fontSize="11" fontWeight="700" fill="currentColor">L₂</text>

        {/* End Effector Callout */}
        <line x1={eeX + 12} y1={eeY} x2="548" y2={eeY} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
        <text x="556" y={eeY - 4} fontSize="10" fontWeight="700" fill="currentColor">END EFFECTOR</text>
        <text x="556" y={eeY + 11} fontSize="8.8" fill="currentColor" fillOpacity="0.65">Target Contact Collider</text>

        {/* Ground Target Cube */}
        <rect x={eeX - 11} y={floorY - 22} width="22" height="22" rx="2" fill="url(#arm2d-dots-accent)" stroke="var(--accent)" strokeWidth="1.35" />
        <line x1={eeX} y1={eeY + 10} x2={eeX} y2={floorY - 26} stroke="var(--accent)" strokeWidth="1.2" className="signal-flow-slow" markerEnd="url(#arm2d-arrow-accent)" />
        <text x={eeX} y={floorY + 28} textAnchor="middle" fontSize="9.2" fontWeight="600" fill="var(--accent)">
          TARGET (y = 0)
        </text>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 2. Vision-to-Arm Autonomy Pipeline (replaces Cam2Arm.svg)
 * ========================================================================== */
export function VisionToArmPipelineDiagram() {
  const [hovered, setHovered] = useState(null);

  const stages = [
    { id: 'cam', step: '01', title: 'OVERHEAD CAM', sub1: '256×256 RGB', sub2: 'Unity Capture', x: 16 },
    { id: 'cnn', step: '02', title: 'PYTORCH CNN', sub1: 'Target Detector', sub2: 'Pixel (u, v)', x: 214, accent: true },
    { id: 'ik', step: '03', title: '3-DOF IK SOLVER', sub1: 'Pixel → XYZ', sub2: 'Elbow-Up (θ₀,θ₁,θ₂)', x: 412 },
    { id: 'pid', step: '04', title: 'JOINT PIDs', sub1: '3× Error Loops', sub2: 'Arm Actuation', x: 610 },
  ];

  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 800 148" role="img" aria-label="Four-stage autonomy pipeline from overhead camera to PyTorch CNN, 3-DOF inverse kinematics, and joint PID controllers">
        <ArmDefs prefix="pipe" />

        {[184, 382, 580].map((x) => (
          <line
            key={x}
            x1={x}
            y1="74"
            x2={x + 26}
            y2="74"
            stroke="currentColor"
            strokeWidth="1.4"
            className="signal-flow-slow"
            markerEnd="url(#pipe-arrow)"
          />
        ))}

        {stages.map((s) => {
          const hot = hovered === s.id || s.accent;
          return (
            <g
              key={s.id}
              className="arch-node"
              onMouseEnter={() => setHovered(s.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <rect
                x={s.x}
                y="20"
                width="168"
                height="108"
                rx="6"
                fill="var(--plate-bg)"
                stroke={hot ? 'var(--accent)' : 'var(--plate-border)'}
                strokeWidth={hovered === s.id ? '1.7' : '1.2'}
              />
              <text x={s.x + 14} y="42" fontSize="9.2" fontWeight="700" fill={s.accent ? 'var(--accent)' : 'currentColor'} fillOpacity={s.accent ? 1 : 0.55}>
                STAGE {s.step}
              </text>
              <line x1={s.x + 14} y1="50" x2={s.x + 154} y2="50" stroke="var(--plate-border)" strokeWidth="0.9" />
              <text x={s.x + 14} y="72" fontSize="11" fontWeight="700" fill={s.accent ? 'var(--accent)' : 'currentColor'}>
                {s.title}
              </text>
              <text x={s.x + 14} y="93" fontSize="9.2" fill="currentColor" fillOpacity="0.72">{s.sub1}</text>
              <text x={s.x + 14} y="110" fontSize="9.2" fill="currentColor" fillOpacity="0.58">{s.sub2}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
 * 3. Distributed Unity <-> Python TCP/JSON Architecture (replaces AI4Diagram.svg)
 * ========================================================================== */
export function DistributedSystemArchDiagram() {
  const [hovered, setHovered] = useState(null);
  const stroke = (id) => (hovered === id ? 'var(--accent)' : 'var(--plate-border)');
  const sw = (id) => (hovered === id ? '1.65' : '1.15');

  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 820 294" role="img" aria-label="Distributed system architecture connecting Unity C# simulation and Python autonomy backend over bidirectional TCP JSON socket">
        <ArmDefs prefix="dist" />

        {/* Pillar Headers */}
        <text x="174" y="22" textAnchor="middle" fontSize="11.5" fontWeight="700" letterSpacing="0.06em" fill="currentColor">
          UNITY SIMULATION (C#)
        </text>
        <line x1="28" y1="32" x2="320" y2="32" stroke="var(--plate-border)" strokeWidth="1" />

        <text x="646" y="22" textAnchor="middle" fontSize="11.5" fontWeight="700" letterSpacing="0.06em" fill="var(--accent)">
          PYTHON AUTONOMY BACKEND
        </text>
        <line x1="500" y1="32" x2="792" y2="32" stroke="var(--plate-border)" strokeWidth="1" />

        {/* Left Pillar: Unity */}
        <g className="arch-node" onMouseEnter={() => setHovered('ucam')} onMouseLeave={() => setHovered(null)}>
          <rect x="20" y="48" width="308" height="62" rx="6" fill="var(--plate-bg)" stroke={stroke('ucam')} strokeWidth={sw('ucam')} />
          <text x="36" y="72" fontSize="10.5" fontWeight="700" fill="currentColor">OVERHEAD CAMERA SENSOR</text>
          <text x="36" y="92" fontSize="8.8" fill="currentColor" fillOpacity="0.65">256×256 RGB frames &amp; synthetic labels</text>
        </g>

        <g className="arch-node" onMouseEnter={() => setHovered('upid')} onMouseLeave={() => setHovered(null)}>
          <rect x="20" y="128" width="308" height="62" rx="6" fill="var(--plate-bg)" stroke={stroke('upid')} strokeWidth={sw('upid')} />
          <text x="36" y="152" fontSize="10.5" fontWeight="700" fill="currentColor">JOINT PID CONTROLLERS (×3)</text>
          <text x="36" y="172" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Tracks [θ₀, θ₁, θ₂] each physics step</text>
        </g>

        <g className="arch-node" onMouseEnter={() => setHovered('uarm')} onMouseLeave={() => setHovered(null)}>
          <rect x="20" y="208" width="308" height="62" rx="6" fill="var(--plate-bg)" stroke={stroke('uarm')} strokeWidth={sw('uarm')} />
          <text x="36" y="232" fontSize="10.5" fontWeight="700" fill="currentColor">3-DOF ARTICULATED ARM &amp; TARGET</text>
          <text x="36" y="252" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Rigid-body arm · End-effector collider</text>
        </g>

        <line x1="174" y1="190" x2="174" y2="206" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#dist-arrow)" />

        {/* Center Bidirectional TCP/JSON Socket */}
        <line x1="328" y1="79" x2="488" y2="79" stroke="var(--accent)" strokeWidth="1.5" className="signal-flow-slow" markerEnd="url(#dist-arrow-accent)" />
        <rect x="348" y="64" width="124" height="24" rx="4" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1" />
        <text x="410" y="79.5" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="var(--accent)">TCP/JSON · FRAME</text>

        <line x1="492" y1="159" x2="332" y2="159" stroke="currentColor" strokeWidth="1.4" className="signal-flow-slow" markerEnd="url(#dist-arrow)" />
        <rect x="344" y="144" width="132" height="24" rx="4" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1" />
        <text x="410" y="159.5" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="currentColor">TCP/JSON · ANGLES</text>

        {/* Right Pillar: Python */}
        <g className="arch-node" onMouseEnter={() => setHovered('pcnn')} onMouseLeave={() => setHovered(null)}>
          <rect x="492" y="48" width="308" height="62" rx="6" fill="var(--plate-bg)" stroke={stroke('pcnn')} strokeWidth={sw('pcnn')} />
          <text x="508" y="72" fontSize="10.5" fontWeight="700" fill="var(--accent)">PYTORCH CNN DETECTOR</text>
          <text x="508" y="92" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Regresses target pixel coords (u, v)</text>
        </g>

        <g className="arch-node" onMouseEnter={() => setHovered('pproj')} onMouseLeave={() => setHovered(null)}>
          <rect x="492" y="128" width="308" height="62" rx="6" fill="var(--plate-bg)" stroke={stroke('pproj')} strokeWidth={sw('pproj')} />
          <text x="508" y="152" fontSize="10.5" fontWeight="700" fill="currentColor">PIXEL → WORLD + 3-DOF IK</text>
          <text x="508" y="172" fontSize="8.8" fill="currentColor" fillOpacity="0.65">(u, v) → ground (x,0,z) → elbow-up IK</text>
        </g>

        <g className="arch-node" onMouseEnter={() => setHovered('ptcp')} onMouseLeave={() => setHovered(null)}>
          <rect x="492" y="208" width="308" height="62" rx="6" fill="var(--plate-bg)" stroke={stroke('ptcp')} strokeWidth={sw('ptcp')} />
          <text x="508" y="232" fontSize="10.5" fontWeight="700" fill="currentColor">GENERIC ROBOT BACKEND</text>
          <text x="508" y="252" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Modular TCP server for robot control</text>
        </g>

        <line x1="646" y1="110" x2="646" y2="126" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#dist-arrow)" />
        <line x1="646" y1="190" x2="646" y2="206" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#dist-arrow)" />
      </svg>
    </div>
  );
}

/* ============================================================================
 * 4. Interactive Reachable Workspace Annulus (replaces target.png)
 * ========================================================================== */
export function SyntheticWorkspaceDiagram() {
  const [target, setTarget] = useState({ angle: 2.35, radius: 98 });
  const cx = 220;
  const cy = 155;
  const rMin = 56;
  const rMax = 128;

  const tx = cx + Math.cos(target.angle) * target.radius;
  const ty = cy - Math.sin(target.angle) * target.radius;

  // Map SVG workspace coordinates to Unity world & 256×256 pixel coordinates
  const worldX = (((tx - cx) / rMax) * 9.5).toFixed(2);
  const worldZ = (((cy - ty) / rMax) * 9.5).toFixed(2);
  const pixU = Math.round(128 + ((tx - cx) / rMax) * 110);
  const pixV = Math.round(128 + ((ty - cy) / rMax) * 110);

  const randomize = () => {
    const a = Math.random() * Math.PI * 2;
    const r = rMin + 12 + Math.random() * (rMax - rMin - 24);
    setTarget({ angle: a, radius: r });
  };

  const handleSvgClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 760;
    const my = ((e.clientY - rect.top) / rect.height) * 310;
    const dx = mx - cx;
    const dy = cy - my;
    const dist = Math.hypot(dx, dy);
    if (dist >= rMin && dist <= rMax) {
      setTarget({ angle: Math.atan2(dy, dx), radius: dist });
    }
  };

  return (
    <div className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 760 310"
        role="img"
        aria-label="Interactive top-down reachable workspace annulus for synthetic target data generation"
        onClick={handleSvgClick}
        style={{ cursor: 'crosshair' }}
      >
        <ArmDefs prefix="ws" />

        {/* Overhead 256×256 Camera Frame */}
        <rect x="64" y="12" width="312" height="286" rx="6" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1.15" />

        {/* Reachable Workspace Annulus (R_min..R_max) */}
        <circle cx={cx} cy={cy} r={rMax} fill="url(#ws-dots-accent)" stroke="var(--accent)" strokeWidth="1.5" />

        {/* Inner Unreachable Dead Zone (< R_min) */}
        <circle cx={cx} cy={cy} r={rMin} fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.25" strokeDasharray="4 3" />
        <circle cx={cx} cy={cy} r={rMin} fill="url(#ws-dots-dense)" fillOpacity="0.55" />

        {/* Top-down Robot Base at Center */}
        <circle cx={cx} cy={cy} r="20" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.4" />
        <rect x={cx - 12} y={cy - 7} width="24" height="14" rx="2" fill="url(#ws-dots-med)" stroke="currentColor" strokeWidth="1.2" />

        {/* Radius Dimension Callouts */}
        <line x1={cx} y1={cy} x2={cx + rMin} y2={cy} stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
        <text x={cx + 28} y={cy - 5} textAnchor="middle" fontSize="8.8" fontWeight="600" fill="currentColor">R_min</text>
        <line x1={cx} y1={cy} x2={cx + rMax} y2={cy} stroke="var(--accent)" strokeWidth="1" strokeOpacity="0.55" />
        <text x={cx + 94} y={cy - 5} textAnchor="middle" fontSize="8.8" fontWeight="700" fill="var(--accent)">R_max</text>

        {/* Azimuth line to Target Cube */}
        <line x1={cx} y1={cy} x2={tx} y2={ty} stroke="var(--accent)" strokeWidth="1.2" strokeDasharray="4 3" />

        {/* Spawned Target Cube (ground plane y=0) */}
        <g transform={`translate(${tx}, ${ty})`}>
          <rect x="-9" y="-9" width="18" height="18" rx="2" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1.8" />
          <circle cx="0" cy="0" r="2.5" fill="var(--accent)" />
        </g>

        {/* Right Info Card */}
        <rect x="412" y="28" width="320" height="252" rx="6" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1.15" />
        <text x="432" y="56" fontSize="11" fontWeight="700" fill="currentColor">SYNTHETIC DATA GENERATOR</text>
        <line x1="432" y1="66" x2="712" y2="66" stroke="var(--plate-border)" strokeWidth="0.9" />

        <text x="432" y="88" fontSize="9.2" fill="currentColor" fillOpacity="0.7">
          Click inside the shaded annulus to spawn a target:
        </text>

        <text x="432" y="118" fontSize="9.5" fontWeight="700" fill="var(--accent)">UNITY WORLD POSITION (y = 0)</text>
        <text x="432" y="136" fontSize="10.5" fill="currentColor">
          x: {worldX}   y: 0.00   z: {worldZ}
        </text>

        <text x="432" y="168" fontSize="9.5" fontWeight="700" fill="var(--accent)">AUTO-LABELED PIXEL COORDS (256×256)</text>
        <text x="432" y="186" fontSize="10.5" fill="currentColor">
          u: {pixU} px   v: {pixV} px
        </text>

        <text x="432" y="218" fontSize="9" fill="currentColor" fillOpacity="0.68">
          • 2,000+ auto-labeled RGB + JSON pairs
        </text>
        <text x="432" y="234" fontSize="9" fill="currentColor" fillOpacity="0.68">
          • Ground constraint eliminates depth ambiguity
        </text>

        {/* Randomize button inside SVG */}
        <g
          style={{ cursor: 'pointer' }}
          onClick={(e) => {
            e.stopPropagation();
            randomize();
          }}
        >
          <rect x="432" y="246" width="142" height="24" rx="4" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1.2" />
          <text x="503" y="261.5" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--accent)">
            RANDOMIZE TARGET
          </text>
        </g>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 5. PyTorch CNN Target Detector Architecture (replaces CNNArch.svg)
 * ========================================================================== */
export function CnnTargetDetectorDiagram() {
  const [hovered, setHovered] = useState(null);

  const layers = [
    { id: 'in', title: 'RGB INPUT', shape: '3 × 256 × 256', sub: 'Synthetic Frame', x: 14, w: 112 },
    { id: 'c1', title: 'CONV2D + POOL', shape: '16 × 128 × 128', sub: 'ReLU · 3×3', x: 152, w: 114 },
    { id: 'c2', title: 'CONV2D + POOL', shape: '32 × 64 × 64', sub: 'ReLU · 3×3', x: 292, w: 114 },
    { id: 'c3', title: 'CONV2D + POOL', shape: '64 × 32 × 32', sub: 'Flatten', x: 432, w: 114 },
    { id: 'fc', title: 'FC LAYERS', shape: 'Linear + ReLU', sub: '50 Epochs', x: 572, w: 102 },
    { id: 'out', title: 'PIXEL (u, v)', shape: '1 × 2', sub: 'MSE Loss', x: 700, w: 92, accent: true },
  ];

  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 806 160" role="img" aria-label="PyTorch CNN architecture mapping 256 by 256 RGB image to target pixel coordinates u and v">
        <ArmDefs prefix="cnn" />

        {layers.slice(0, -1).map((l, i) => (
          <line
            key={l.id}
            x1={l.x + l.w}
            y1="80"
            x2={layers[i + 1].x - 4}
            y2="80"
            stroke="currentColor"
            strokeWidth="1.3"
            className="signal-flow-slow"
            markerEnd="url(#cnn-arrow)"
          />
        ))}

        {layers.map((l) => {
          const hot = hovered === l.id || l.accent;
          return (
            <g
              key={l.id}
              className="arch-node"
              onMouseEnter={() => setHovered(l.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <rect
                x={l.x}
                y="26"
                width={l.w}
                height="108"
                rx="6"
                fill="var(--plate-bg)"
                stroke={hot ? 'var(--accent)' : 'var(--plate-border)'}
                strokeWidth={hovered === l.id ? '1.7' : '1.2'}
              />
              {l.id === 'in' && (
                <rect x={l.x + 12} y="36" width={l.w - 24} height="22" rx="2" fill="url(#cnn-dots-med)" stroke="currentColor" strokeWidth="0.85" />
              )}
              <text
                x={l.x + l.w / 2}
                y={l.id === 'in' ? 76 : 58}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill={l.accent ? 'var(--accent)' : 'currentColor'}
              >
                {l.title}
              </text>
              <text
                x={l.x + l.w / 2}
                y={l.id === 'in' ? 96 : 82}
                textAnchor="middle"
                fontSize="8.8"
                fontWeight="600"
                fill="var(--accent)"
              >
                {l.shape}
              </text>
              <text
                x={l.x + l.w / 2}
                y={l.id === 'in' ? 116 : 106}
                textAnchor="middle"
                fontSize="8.5"
                fill="currentColor"
                fillOpacity="0.62"
              >
                {l.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
 * 6. Analytical 3-DOF Elbow-Up Inverse Kinematics + Borderless Serif Math
 *    (replaces IK.svg)
 * ========================================================================== */
export function InverseKinematicsEquationDiagram() {
  // Interactive radial reach r (in units where L1 = 120, L2 = 105)
  const L1 = 120;
  const L2 = 105;
  const [reach, setReach] = useState({ r: 165, y: 18 });

  const baseX = 110;
  const baseY = 178;
  const dy = reach.y;
  const distSq = Math.min((L1 + L2 - 6) ** 2, Math.max((L1 - L2 + 12) ** 2, reach.r * reach.r + dy * dy));
  const cosT2 = Math.max(-1, Math.min(1, (distSq - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
  const t2 = -Math.acos(cosT2); // elbow-up
  const t1 = Math.atan2(dy, reach.r) - Math.atan2(L2 * Math.sin(t2), L1 + L2 * Math.cos(t2));

  const elX = baseX + L1 * Math.cos(t1);
  const elY = baseY - L1 * Math.sin(t1);
  const eeX = elX + L2 * Math.cos(t1 + t2);
  const eeY = elY - L2 * Math.sin(t1 + t2);

  const deg1 = ((t1 * 180) / Math.PI).toFixed(1);
  const deg2 = ((t2 * 180) / Math.PI).toFixed(1);

  return (
    <div className="diagram-plate">
      {/* Interactive 2D Elbow-Up IK Sandbox */}
      <svg
        className="diagram-svg"
        viewBox="0 0 760 220"
        role="img"
        aria-label="Interactive 2D elbow-up inverse kinematics solver"
        style={{ cursor: 'crosshair', marginBottom: 18 }}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const mx = ((e.clientX - rect.left) / rect.width) * 760;
          const my = ((e.clientY - rect.top) / rect.height) * 220;
          const nr = Math.max(45, Math.min(215, mx - baseX));
          const ny = Math.max(-15, Math.min(130, baseY - my));
          setReach({ r: nr, y: ny });
        }}
      >
        <ArmDefs prefix="ik2d" />

        {/* Ground line */}
        <line x1="40" y1={baseY + 14} x2="380" y2={baseY + 14} stroke="currentColor" strokeWidth="1.15" />
        <rect x="40" y={baseY + 14} width="340" height="12" fill="url(#ik2d-dots-light)" />

        {/* Base mount */}
        <rect x={baseX - 24} y={baseY} width="48" height="14" rx="2" fill="url(#ik2d-dots-dense)" stroke="currentColor" strokeWidth="1.3" />

        {/* Links */}
        <StippledLink x1={baseX} y1={baseY} x2={elX} y2={elY} width={16} prefix="ik2d" fill="med" />
        <StippledLink x1={elX} y1={elY} x2={eeX} y2={eeY} width={13} prefix="ik2d" fill="light" />

        {/* Joints */}
        <circle cx={baseX} cy={baseY} r="8" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.4" />
        <circle cx={elX} cy={elY} r="7" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.4" />
        <circle cx={eeX} cy={eeY} r="5.5" fill="var(--accent)" />

        {/* Live Readout Panel (Right) */}
        <rect x="414" y="20" width="322" height="184" rx="6" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1.15" />
        <text x="434" y="46" fontSize="10.5" fontWeight="700" fill="currentColor">ELBOW-UP IK SOLVER (CLICK LEFT)</text>
        <line x1="434" y1="56" x2="716" y2="56" stroke="var(--plate-border)" strokeWidth="0.9" />

        <text x="434" y="82" fontSize="9.8" fill="currentColor" fillOpacity="0.72">
          Target Planar Coords:  r = {reach.r.toFixed(0)}   y = {reach.y.toFixed(0)}
        </text>
        <text x="434" y="112" fontSize="11" fontWeight="700" fill="var(--accent)">
          Shoulder θ₁ = {deg1}°
        </text>
        <text x="434" y="136" fontSize="11" fontWeight="700" fill="var(--accent)">
          Elbow    θ₂ = {deg2}°  (elbow-up)
        </text>
        <text x="434" y="168" fontSize="9" fill="currentColor" fillOpacity="0.65">
          Azimuth base angle θ₀ = atan2(z, x) aligns the
        </text>
        <text x="434" y="183" fontSize="9" fill="currentColor" fillOpacity="0.65">
          planar 2-link arm with the 3D target vector.
        </text>
      </svg>

      {/* Borderless Centered Serif Math Equations */}
      <div
        style={{
          fontFamily: '"Times New Roman", "STIX Two Math", Georgia, serif',
          color: 'var(--plate-ink)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          padding: '8px 4px',
        }}
      >
        <div style={{ fontSize: 'clamp(17px, 2.2vw, 22px)', letterSpacing: '0.01em' }}>
          <i>θ</i>
          <sub style={{ fontSize: '0.68em' }}>0</sub> = atan2(<i>z</i>, <i>x</i>)
          <span style={{ display: 'inline-block', width: 28 }} />
          <i>r</i> = √(<i>x</i>
          <sup style={{ fontSize: '0.68em' }}>2</sup> + <i>z</i>
          <sup style={{ fontSize: '0.68em' }}>2</sup>)
        </div>

        <div style={{ fontSize: 'clamp(17px, 2.2vw, 22px)', letterSpacing: '0.01em' }}>
          <i>θ</i>
          <sub style={{ fontSize: '0.68em' }}>2</sub> = −arccos
          <span style={{ fontSize: '1.15em' }}>(</span>
          <span style={{ display: 'inline-flex', flexDirection: 'column', verticalAlign: 'middle', fontSize: '0.82em', lineHeight: 1.15, padding: '0 4px' }}>
            <span style={{ borderBottom: '1px solid currentColor', paddingBottom: 2 }}>
              <i>r</i>² + <i>y</i>² − <i>L</i>₁² − <i>L</i>₂²
            </span>
            <span style={{ paddingTop: 2 }}>
              2 <i>L</i>₁ <i>L</i>₂
            </span>
          </span>
          <span style={{ fontSize: '1.15em' }}>)</span>
        </div>

        <div style={{ fontSize: 'clamp(17px, 2.2vw, 22px)', letterSpacing: '0.01em' }}>
          <i>θ</i>
          <sub style={{ fontSize: '0.68em' }}>1</sub> = atan2(<i>y</i>, <i>r</i>) − atan2(<i>L</i>₂ sin <i>θ</i>₂, <i>L</i>₁ + <i>L</i>₂ cos <i>θ</i>₂)
        </div>
      </div>
    </div>
  );
}
