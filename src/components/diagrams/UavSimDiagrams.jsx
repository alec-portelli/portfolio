import React, { useState } from 'react';
import './AspenDiagrams.css';

/* ============================================================================
 * Shared Stipple & Arrow Defs for UAV Swarm / Curriculum RL Diagrams
 * ========================================================================== */
function SwarmDefs({ prefix }) {
  return (
    <defs>
      <pattern id={`${prefix}-dots-light`} width="4.2" height="4.2" patternUnits="userSpaceOnUse">
        <circle cx="1.1" cy="1.1" r="0.55" fill="currentColor" fillOpacity="0.2" />
        <circle cx="3.2" cy="3.2" r="0.45" fill="currentColor" fillOpacity="0.13" />
      </pattern>
      <pattern id={`${prefix}-dots-med`} width="3.5" height="3.5" patternUnits="userSpaceOnUse">
        <circle cx="0.9" cy="0.9" r="0.65" fill="currentColor" fillOpacity="0.35" />
        <circle cx="2.65" cy="2.65" r="0.58" fill="currentColor" fillOpacity="0.25" />
      </pattern>
      <pattern id={`${prefix}-dots-dense`} width="3" height="3" patternUnits="userSpaceOnUse">
        <circle cx="0.8" cy="0.8" r="0.72" fill="currentColor" fillOpacity="0.5" />
        <circle cx="2.3" cy="2.3" r="0.66" fill="currentColor" fillOpacity="0.38" />
      </pattern>
      <pattern id={`${prefix}-dots-accent`} width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="0.6" fill="var(--accent)" fillOpacity="0.32" />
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

/* Compact 2D top-down stippled quadcopter glyph */
function TopDownDrone({ x, y, scale = 1, accent = false }) {
  const stroke = accent ? 'var(--accent)' : 'currentColor';
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <line x1="-11" y1="-11" x2="11" y2="11" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
      <line x1="-11" y1="11" x2="11" y2="-11" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
      {[
        [-11, -11],
        [11, -11],
        [-11, 11],
        [11, 11],
      ].map(([rx, ry], i) => (
        <g key={i}>
          <circle cx={rx} cy={ry} r="5.5" fill="var(--plate-bg)" fillOpacity="0.7" stroke={stroke} strokeWidth="1" strokeDasharray="2.5 2" />
          <circle cx={rx} cy={ry} r="1.6" fill={stroke} />
        </g>
      ))}
      <rect x="-4.5" y="-4.5" width="9" height="9" rx="2" fill="var(--plate-bg)" stroke={stroke} strokeWidth="1.35" />
      <circle cx="0" cy="0" r="1.6" fill={stroke} />
    </g>
  );
}

/* ============================================================================
 * 1. Hierarchical RL Setpoint -> PID Control Architecture (replaces RLArch.svg)
 * ========================================================================== */
export function RlPidArchDiagram() {
  const [hovered, setHovered] = useState(null);
  const stroke = (id, isAccent = false) =>
    hovered === id || isAccent ? 'var(--accent)' : 'var(--plate-border)';

  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 800 230" role="img" aria-label="Hierarchical control architecture where discrete PPO chooses setpoints for a low-level PID controller">
        <SwarmDefs prefix="rlpid" />

        {/* Stage 1: Discrete PPO Decision Layer */}
        <g className="arch-node" onMouseEnter={() => setHovered('ppo')} onMouseLeave={() => setHovered(null)}>
          <rect x="24" y="42" width="198" height="86" rx="6" fill="var(--plate-bg)" stroke={stroke('ppo', true)} strokeWidth="1.45" />
          <text x="123" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent)">
            RL POLICY · DISCRETE PPO
          </text>
          <text x="123" y="88" textAnchor="middle" fontSize="9.3" fill="currentColor" fillOpacity="0.75">
            High-Level Navigation
          </text>
          <text x="123" y="105" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.6">
            Selects discrete voxel step
          </text>
        </g>

        {/* Arrow PPO -> PID */}
        <line x1="222" y1="85" x2="296" y2="85" stroke="var(--accent)" strokeWidth="1.5" className="signal-flow-slow" markerEnd="url(#rlpid-arrow-accent)" />
        <text x="259" y="74" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="var(--accent)">
          Setpoint p_ref
        </text>

        {/* Stage 2: Low-Level PID Controller */}
        <g className="arch-node" onMouseEnter={() => setHovered('pid')} onMouseLeave={() => setHovered(null)}>
          <rect x="300" y="42" width="196" height="86" rx="6" fill="var(--plate-bg)" stroke={stroke('pid')} strokeWidth="1.25" />
          <text x="398" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="currentColor">
            PID FLIGHT CONTROLLER
          </text>
          <text x="398" y="88" textAnchor="middle" fontSize="9.3" fill="currentColor" fillOpacity="0.75">
            Low-Level Stabilization
          </text>
          <text x="398" y="105" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.6">
            Tracks position &amp; attitude
          </text>
        </g>

        {/* Arrow PID -> Plant */}
        <line x1="496" y1="85" x2="570" y2="85" stroke="currentColor" strokeWidth="1.4" className="signal-flow-slow" markerEnd="url(#rlpid-arrow)" />
        <text x="533" y="74" textAnchor="middle" fontSize="9.2" fill="currentColor" fillOpacity="0.75">
          Control u(t)
        </text>

        {/* Stage 3: Unity UAV Environment */}
        <g className="arch-node" onMouseEnter={() => setHovered('uav')} onMouseLeave={() => setHovered(null)}>
          <rect x="574" y="42" width="202" height="86" rx="6" fill="var(--plate-bg)" stroke={stroke('uav')} strokeWidth="1.25" />
          <text x="675" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="currentColor">
            UNITY VOXEL WORLD
          </text>
          <text x="675" y="88" textAnchor="middle" fontSize="9.3" fill="currentColor" fillOpacity="0.75">
            Multi-Agent UAV Plant
          </text>
          <text x="675" y="105" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.6">
            36×36×5 Grid · LiDAR
          </text>
        </g>

        {/* Inner PID Feedback Loop */}
        <path
          d="M 642 128 L 642 158 Q 642 168 632 168 L 408 168 Q 398 168 398 158 L 398 132"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeOpacity="0.72"
          className="signal-flow-slow"
          markerEnd="url(#rlpid-arrow)"
        />
        <text x="520" y="160" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.72">
          Fast inner state feedback (pose, velocity)
        </text>

        {/* Outer RL Observation + Reward Loop */}
        <path
          d="M 706 128 L 706 196 Q 706 206 696 206 L 133 206 Q 123 206 123 196 L 123 132"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.35"
          className="signal-flow-slow"
          markerEnd="url(#rlpid-arrow-accent)"
        />
        <rect x="282" y="194" width="268" height="22" rx="4" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1" />
        <text x="416" y="208.5" textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--accent)">
          1×13 STATE (XYZ + PEER + GOAL + 4×LiDAR) &amp; REWARD
        </text>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 2. Interactive 36×36×5 Voxel City Grid & Curriculum Density (replaces voxel.png)
 * ========================================================================== */
const CITY_BLOCKS = [
  // Level 1 (always present — sparse)
  { x: 2, y: 2, w: 3, h: 3, level: 1, kind: 'block' },
  { x: 11, y: 8, w: 3, h: 2, level: 1, kind: 'lshape' },
  { x: 16, y: 2, w: 2, h: 3, level: 1, kind: 'tower' },
  // Level 2
  { x: 6, y: 4, w: 2, h: 4, level: 2, kind: 'tower' },
  { x: 3, y: 9, w: 4, h: 2, level: 2, kind: 'block' },
  { x: 15, y: 10, w: 3, h: 3, level: 2, kind: 'courtyard' },
  // Level 3
  { x: 9, y: 1, w: 3, h: 3, level: 3, kind: 'block' },
  { x: 8, y: 11, w: 2, h: 2, level: 3, kind: 'small' },
  { x: 19, y: 5, w: 2, h: 4, level: 3, kind: 'tower' },
  { x: 1, y: 6, w: 2, h: 2, level: 3, kind: 'small' },
  // Level 4
  { x: 12, y: 4, w: 3, h: 2, level: 4, kind: 'lshape' },
  { x: 5, y: 12, w: 2, h: 2, level: 4, kind: 'small' },
  { x: 17, y: 7, w: 2, h: 2, level: 4, kind: 'block' },
  { x: 9, y: 6, w: 2, h: 2, level: 4, kind: 'tower' },
  // Level 5 (Full Density — 5x Level 1)
  { x: 14, y: 1, w: 2, h: 2, level: 5, kind: 'small' },
  { x: 6, y: 8, w: 2, h: 2, level: 5, kind: 'block' },
  { x: 12, y: 12, w: 2, h: 2, level: 5, kind: 'tower' },
  { x: 19, y: 11, w: 2, h: 2, level: 5, kind: 'small' },
  { x: 4, y: 5, w: 2, h: 2, level: 5, kind: 'small' },
];

export function VoxelWorldDiagram() {
  const [level, setLevel] = useState(3);
  const cols = 22;
  const rows = 14;
  const cell = 24;
  const ox = 24;
  const oy = 18;
  const visibleBlocks = CITY_BLOCKS.filter((b) => b.level <= level);

  return (
    <div className="diagram-plate">
      {/* Interactive Curriculum Stage Controls */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <span style={{ fontFamily: '"ibm-plex-mono", monospace', fontSize: 11, opacity: 0.65 }}>
          CURRICULUM STAGE:
        </span>
        {[1, 2, 3, 4, 5].map((lvl) => {
          const active = level === lvl;
          return (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              style={{
                fontFamily: '"ibm-plex-mono", monospace',
                fontSize: 11,
                padding: '4px 10px',
                borderRadius: 4,
                cursor: 'pointer',
                border: `1px solid ${active ? 'var(--accent)' : 'var(--plate-border)'}`,
                background: active ? 'color-mix(in srgb, var(--accent) 12%, var(--plate-bg))' : 'var(--plate-bg)',
                color: active ? 'var(--accent)' : 'var(--plate-ink)',
                fontWeight: active ? 600 : 500,
              }}
            >
              L{lvl}
            </button>
          );
        })}
      </div>

      <svg className="diagram-svg" viewBox="0 0 780 376" role="img" aria-label="2D voxel grid map showing randomly spawned building prefabs scaling across curriculum learning levels">
        <SwarmDefs prefix="vox" />

        {/* Voxel Grid Backdrop */}
        <rect
          x={ox}
          y={oy}
          width={cols * cell}
          height={rows * cell}
          rx="5"
          fill="var(--plate-bg)"
          stroke="var(--plate-border)"
          strokeWidth="1.2"
        />

        {/* Grid lines */}
        <g stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.75">
          {Array.from({ length: cols - 1 }, (_, i) => (
            <line key={`vx-${i}`} x1={ox + (i + 1) * cell} y1={oy} x2={ox + (i + 1) * cell} y2={oy + rows * cell} />
          ))}
          {Array.from({ length: rows - 1 }, (_, i) => (
            <line key={`vy-${i}`} x1={ox} y1={oy + (i + 1) * cell} x2={ox + cols * cell} y2={oy + (i + 1) * cell} />
          ))}
        </g>

        {/* Stippled Building Prefabs */}
        {visibleBlocks.map((b, idx) => {
          const fillUrl =
            b.kind === 'tower'
              ? 'url(#vox-dots-dense)'
              : b.kind === 'block' || b.kind === 'courtyard'
              ? 'url(#vox-dots-med)'
              : 'url(#vox-dots-light)';
          return (
            <g key={idx}>
              <rect
                x={ox + b.x * cell + 1.5}
                y={oy + b.y * cell + 1.5}
                width={b.w * cell - 3}
                height={b.h * cell - 3}
                rx="2"
                fill="var(--plate-bg)"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <rect
                x={ox + b.x * cell + 1.5}
                y={oy + b.y * cell + 1.5}
                width={b.w * cell - 3}
                height={b.h * cell - 3}
                rx="2"
                fill={fillUrl}
              />
            </g>
          );
        })}

        {/* Delivery Path + Two Cooperating Drones */}
        <polyline
          points={`${ox + 1.5 * cell},${oy + 11.5 * cell} ${ox + 8.5 * cell},${oy + 11.5 * cell} ${ox + 8.5 * cell},${oy + 5.5 * cell} ${ox + 15.5 * cell},${oy + 5.5 * cell} ${ox + 15.5 * cell},${oy + 9.5 * cell}`}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.5"
          className="signal-flow-slow"
        />
        <TopDownDrone x={ox + 1.5 * cell} y={oy + 11.5 * cell} scale={0.95} accent />
        <TopDownDrone x={ox + 19.5 * cell} y={oy + 2.5 * cell} scale={0.95} />

        {/* Target Goal Beacon */}
        <g transform={`translate(${ox + 15.5 * cell}, ${oy + 9.5 * cell})`}>
          <circle r="10" fill="none" stroke="var(--accent)" strokeWidth="1.2" strokeDasharray="3 3" />
          <circle r="4" fill="var(--accent)" />
        </g>

        {/* Right Side Legend & Grid Specs */}
        <rect x="574" y={oy} width="184" height="336" rx="6" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1.1" />
        <text x="590" y="46" fontSize="10.5" fontWeight="700" fill="currentColor">VOXEL ARENA SPECS</text>
        <line x1="590" y1="56" x2="742" y2="56" stroke="var(--plate-border)" strokeWidth="0.9" />

        <text x="590" y="78" fontSize="9.2" fill="currentColor" fillOpacity="0.72">Volume: 36 × 36 × 5</text>
        <text x="590" y="96" fontSize="9.2" fill="currentColor" fillOpacity="0.72">Prefabs: 5 Building Types</text>
        <text x="590" y="114" fontSize="9.2" fill="var(--accent)" fontWeight="600">
          Active Obstacles: {visibleBlocks.length} ({level}×)
        </text>

        <text x="590" y="148" fontSize="10" fontWeight="700" fill="currentColor">STIPPLE HEIGHT KEY</text>
        <line x1="590" y1="158" x2="742" y2="158" stroke="var(--plate-border)" strokeWidth="0.9" />

        {[
          { label: 'Tall Tower (4–5 vox)', fill: 'url(#vox-dots-dense)', y: 174 },
          { label: 'Mid Block (2–3 vox)', fill: 'url(#vox-dots-med)', y: 204 },
          { label: 'Low Obstacle (1 vox)', fill: 'url(#vox-dots-light)', y: 234 },
        ].map((item) => (
          <g key={item.label}>
            <rect x="590" y={item.y} width="18" height="14" rx="2" fill={item.fill} stroke="currentColor" strokeWidth="1" />
            <text x="616" y={item.y + 10.5} fontSize="9" fill="currentColor" fillOpacity="0.78">{item.label}</text>
          </g>
        ))}

        <text x="590" y="284" fontSize="10" fontWeight="700" fill="currentColor">CURRICULUM RULE</text>
        <line x1="590" y1="294" x2="742" y2="294" stroke="var(--plate-border)" strokeWidth="0.9" />
        <text x="590" y="313" fontSize="8.8" fill="currentColor" fillOpacity="0.7">Starts at 1/5 density.</text>
        <text x="590" y="328" fontSize="8.8" fill="currentColor" fillOpacity="0.7">Scales every 10k steps</text>
        <text x="590" y="343" fontSize="8.8" fill="currentColor" fillOpacity="0.7">as avg reward rises.</text>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 3. Drone Agent & 4-Cardinal LiDAR Schematic (replaces drone_agent.png)
 * ========================================================================== */
export function DroneLidarAgentDiagram() {
  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 760 250" role="img" aria-label="2D schematic of the quadcopter agent with four cardinal LiDAR rays and six discrete movement directions">
        <SwarmDefs prefix="lidar" />

        {/* LEFT: Top-down Quadcopter + 4 Cardinal LiDAR Rays */}
        <text x="220" y="22" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="0.06em" fill="currentColor">
          4-CARDINAL LiDAR OBSTACLE DETECTION
        </text>

        {/* Subtle voxel grid behind drone */}
        <rect x="44" y="38" width="352" height="192" rx="6" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1.15" />

        {/* Obstacle building block on the right (+X) */}
        <rect x="308" y="96" width="66" height="76" rx="3" fill="url(#lidar-dots-dense)" stroke="currentColor" strokeWidth="1.35" />
        <text x="341" y="186" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="currentColor" fillOpacity="0.75">
          OBSTACLE
        </text>

        {/* 4 Cardinal LiDAR Rays from (198, 134) */}
        {/* North (-Z) Clear */}
        <line x1="198" y1="116" x2="198" y2="52" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.55" strokeDasharray="4 4" markerEnd="url(#lidar-arrow)" />
        <text x="206" y="64" fontSize="8.8" fill="currentColor" fillOpacity="0.65">d_N (clear)</text>

        {/* South (+Z) Clear */}
        <line x1="198" y1="152" x2="198" y2="216" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.55" strokeDasharray="4 4" markerEnd="url(#lidar-arrow)" />
        <text x="206" y="212" fontSize="8.8" fill="currentColor" fillOpacity="0.65">d_S (clear)</text>

        {/* West (-X) Clear */}
        <line x1="180" y1="134" x2="64" y2="134" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.55" strokeDasharray="4 4" markerEnd="url(#lidar-arrow)" />
        <text x="112" y="125" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.65">d_W (clear)</text>

        {/* East (+X) HIT! */}
        <line x1="216" y1="134" x2="304" y2="134" stroke="var(--accent)" strokeWidth="2" className="signal-flow-slow" markerEnd="url(#lidar-arrow-accent)" />
        <circle cx="308" cy="134" r="4" fill="var(--accent)" />
        <text x="262" y="124" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="var(--accent)">
          d_E · HIT
        </text>

        {/* Quadcopter Agent */}
        <TopDownDrone x={198} y={134} scale={1.35} />

        {/* RIGHT: 6-Action Discrete Voxel Compass */}
        <text x="580" y="22" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="0.06em" fill="currentColor">
          DISCRETE 1×6 ACTION SPACE
        </text>
        <rect x="444" y="38" width="272" height="192" rx="6" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1.15" />

        {/* 6 directional action pills around center voxel */}
        <g transform="translate(580, 134)">
          <rect x="-18" y="-14" width="36" height="28" rx="4" fill="url(#lidar-dots-light)" stroke="var(--accent)" strokeWidth="1.35" />
          <text x="0" y="4" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--accent)">UAV</text>

          {/* Horizontal ±X */}
          <line x1="-22" y1="0" x2="-68" y2="0" stroke="currentColor" strokeWidth="1.35" markerEnd="url(#lidar-arrow)" />
          <text x="-76" y="4" textAnchor="end" fontSize="9.5" fontWeight="600" fill="currentColor">LEFT</text>

          <line x1="22" y1="0" x2="68" y2="0" stroke="currentColor" strokeWidth="1.35" markerEnd="url(#lidar-arrow)" />
          <text x="76" y="4" textAnchor="start" fontSize="9.5" fontWeight="600" fill="currentColor">RIGHT</text>

          {/* Vertical ±Y */}
          <line x1="0" y1="-18" x2="0" y2="-62" stroke="var(--accent)" strokeWidth="1.45" markerEnd="url(#lidar-arrow-accent)" />
          <text x="0" y="-70" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--accent)">UP (+Y)</text>

          <line x1="0" y1="18" x2="0" y2="62" stroke="var(--accent)" strokeWidth="1.45" markerEnd="url(#lidar-arrow-accent)" />
          <text x="0" y="78" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--accent)">DOWN (−Y)</text>

          {/* Depth ±Z (diagonal 2D projection) */}
          <line x1="16" y1="-12" x2="48" y2="-36" stroke="currentColor" strokeWidth="1.25" strokeDasharray="3 2.5" markerEnd="url(#lidar-arrow)" />
          <text x="56" y="-40" textAnchor="start" fontSize="9" fontWeight="600" fill="currentColor">FWD</text>

          <line x1="-16" y1="12" x2="-48" y2="36" stroke="currentColor" strokeWidth="1.25" strokeDasharray="3 2.5" markerEnd="url(#lidar-arrow)" />
          <text x="-56" y="46" textAnchor="end" fontSize="9" fontWeight="600" fill="currentColor">BACK</text>
        </g>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 4. Discrete PPO Neural Network (1×13 -> MLP -> 1×6) (replaces RLNN.svg)
 * ========================================================================== */
export function RlPolicyNetworkDiagram() {
  const [hovered, setHovered] = useState(null);

  const inputs = [
    { id: 'self', label: 'Agent XYZ', dim: '3', y: 42 },
    { id: 'peer', label: 'Other Drone XYZ', dim: '3', y: 94 },
    { id: 'goal', label: 'Goal XYZ', dim: '3', y: 146 },
    { id: 'lidar', label: '4× Cardinal LiDAR', dim: '4', y: 198 },
  ];

  const actions = ['Up (+Y)', 'Down (−Y)', 'Left (−X)', 'Right (+X)', 'Fwd (+Z)', 'Back (−Z)'];

  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 800 264" role="img" aria-label="Discrete PPO policy network mapping 1 by 13 observation vector to 1 by 6 voxel movement actions">
        <SwarmDefs prefix="rlnn" />

        {/* Input Column Header */}
        <text x="108" y="22" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">
          INPUT STATE (1×13)
        </text>
        {inputs.map((inp) => (
          <g key={inp.id} className="arch-node" onMouseEnter={() => setHovered(inp.id)} onMouseLeave={() => setHovered(null)}>
            <rect
              x="22"
              y={inp.y}
              width="172"
              height="38"
              rx="5"
              fill="var(--plate-bg)"
              stroke={hovered === inp.id ? 'var(--accent)' : 'var(--plate-border)'}
              strokeWidth={hovered === inp.id ? '1.6' : '1.15'}
            />
            <text x="34" y={inp.y + 23} fontSize="9.8" fontWeight="600" fill="currentColor">{inp.label}</text>
            <text x="182" y={inp.y + 23} textAnchor="end" fontSize="9" fontWeight="700" fill="var(--accent)">[{inp.dim}]</text>
            <line
              x1="194"
              y1={inp.y + 19}
              x2="262"
              y2="138"
              stroke={hovered === inp.id ? 'var(--accent)' : 'currentColor'}
              strokeOpacity={hovered === inp.id ? 0.9 : 0.3}
              strokeWidth="1.2"
              className="signal-flow-slow"
            />
          </g>
        ))}

        {/* Hidden MLP Layers */}
        <text x="398" y="22" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">
          PPO POLICY MLP (UNITY ML-AGENTS)
        </text>

        {/* Layer 1 */}
        <g className="arch-node" onMouseEnter={() => setHovered('h1')} onMouseLeave={() => setHovered(null)}>
          <rect x="266" y="48" width="112" height="180" rx="6" fill="var(--plate-bg)" stroke={hovered === 'h1' ? 'var(--accent)' : 'var(--plate-border)'} strokeWidth="1.2" />
          <text x="322" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">FC Layer 1</text>
          <text x="322" y="88" textAnchor="middle" fontSize="8.6" fill="currentColor" fillOpacity="0.6">Dense + Swish</text>
          {[112, 136, 160, 184, 208].map((ny) => (
            <g key={`h1-${ny}`}>
              <circle cx="322" cy={ny} r="7" fill="url(#rlnn-dots-med)" stroke="currentColor" strokeWidth="1.1" />
            </g>
          ))}
        </g>

        <line x1="378" y1="138" x2="414" y2="138" stroke="currentColor" strokeWidth="1.4" className="signal-flow-slow" markerEnd="url(#rlnn-arrow)" />

        {/* Layer 2 */}
        <g className="arch-node" onMouseEnter={() => setHovered('h2')} onMouseLeave={() => setHovered(null)}>
          <rect x="418" y="48" width="112" height="180" rx="6" fill="var(--plate-bg)" stroke={hovered === 'h2' ? 'var(--accent)' : 'var(--plate-border)'} strokeWidth="1.2" />
          <text x="474" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">FC Layer 2</text>
          <text x="474" y="88" textAnchor="middle" fontSize="8.6" fill="currentColor" fillOpacity="0.6">Dense + Softmax</text>
          {[112, 136, 160, 184, 208].map((ny) => (
            <g key={`h2-${ny}`}>
              <circle cx="474" cy={ny} r="7" fill="url(#rlnn-dots-med)" stroke="currentColor" strokeWidth="1.1" />
            </g>
          ))}
        </g>

        {/* Output Action Space (1×6) */}
        <text x="688" y="22" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--accent)">
          DISCRETE ACTIONS (1×6)
        </text>
        {actions.map((act, i) => {
          const ay = 40 + i * 33;
          return (
            <g key={act}>
              <line
                x1="530"
                y1="138"
                x2="598"
                y2={ay + 12}
                stroke="var(--accent)"
                strokeOpacity="0.45"
                strokeWidth="1.15"
                className="signal-flow-slow"
              />
              <rect x="602" y={ay} width="172" height="25" rx="4" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1.1" />
              <text x="688" y={ay + 16} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="currentColor">
                a_{i} · {act}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
 * 5. Borderless Serif Reward Equation (replaces RewEq.svg — matches Aspen Fossen)
 * ========================================================================== */
const REWARD_TERMS = [
  { id: 'goal', sym: 'R_goal', desc: 'Large positive terminal reward upon reaching the delivery target voxel.' },
  { id: 'col', sym: 'P_collision', desc: 'Heavy penalty for colliding with a building prefab or the other UAV.' },
  { id: 'oob', sym: 'P_oob', desc: 'Boundary penalty when flying outside the 36×36×5 voxel arena.' },
  { id: 'step', sym: 'P_step', desc: 'Small per-step time penalty encouraging shortest collision-free routes.' },
];

export function RlRewardEquationDiagram() {
  const [active, setActive] = useState('goal');
  const current = REWARD_TERMS.find((t) => t.id === active);

  return (
    <div className="diagram-plate">
      <div className="fossen-equation-stage">
        <div className="fossen-equation-row">
          <span>
            <i>R</i>
            <sub style={{ fontSize: '0.62em' }}>t</sub>
          </span>
          <span style={{ opacity: 0.65 }}>=</span>
          <span
            className={`fossen-term ${active === 'goal' ? 'is-active' : ''}`}
            onMouseEnter={() => setActive('goal')}
            onClick={() => setActive('goal')}
          >
            <i>R</i>
            <sub style={{ fontSize: '0.62em' }}>goal</sub>
          </span>
          <span style={{ opacity: 0.65 }}>−</span>
          <span
            className={`fossen-term ${active === 'col' ? 'is-active' : ''}`}
            onMouseEnter={() => setActive('col')}
            onClick={() => setActive('col')}
          >
            <i>P</i>
            <sub style={{ fontSize: '0.62em' }}>collision</sub>
          </span>
          <span style={{ opacity: 0.65 }}>−</span>
          <span
            className={`fossen-term ${active === 'oob' ? 'is-active' : ''}`}
            onMouseEnter={() => setActive('oob')}
            onClick={() => setActive('oob')}
          >
            <i>P</i>
            <sub style={{ fontSize: '0.62em' }}>oob</sub>
          </span>
          <span style={{ opacity: 0.65 }}>−</span>
          <span
            className={`fossen-term ${active === 'step' ? 'is-active' : ''}`}
            onMouseEnter={() => setActive('step')}
            onClick={() => setActive('step')}
          >
            <i>P</i>
            <sub style={{ fontSize: '0.62em' }}>step</sub>
          </span>
        </div>

        <div
          style={{
            marginTop: 14,
            fontFamily: '"ibm-plex-mono", monospace',
            fontSize: 12,
            opacity: 0.78,
            minHeight: 20,
          }}
        >
          <strong style={{ color: 'var(--accent)' }}>{current.sym}:</strong> {current.desc}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. 6 Parallel Training Environments — Aspen-style Grid (replaces training.png)
 * ========================================================================== */
const PARALLEL_ARENAS = [
  {
    id: 1,
    label: 'ENV_01',
    drones: [{ x: 42, y: 104 }, { x: 218, y: 42 }],
    goal: { x: 186, y: 108 },
    blocks: [
      { x: 96, y: 24, w: 32, h: 28, lvl: 1 },
      { x: 132, y: 78, w: 28, h: 36, lvl: 2 },
      { x: 54, y: 42, w: 24, h: 26, lvl: 3 },
      { x: 182, y: 54, w: 26, h: 22, lvl: 4 },
    ],
  },
  {
    id: 2,
    label: 'ENV_02',
    drones: [{ x: 56, y: 38 }, { x: 212, y: 106 }],
    goal: { x: 220, y: 38 },
    blocks: [
      { x: 118, y: 48, w: 34, h: 32, lvl: 1 },
      { x: 44, y: 82, w: 38, h: 26, lvl: 2 },
      { x: 174, y: 74, w: 24, h: 24, lvl: 3 },
      { x: 158, y: 20, w: 26, h: 22, lvl: 4 },
    ],
  },
  {
    id: 3,
    label: 'ENV_03',
    drones: [{ x: 38, y: 74 }, { x: 156, y: 112 }],
    goal: { x: 228, y: 72 },
    blocks: [
      { x: 98, y: 54, w: 28, h: 42, lvl: 1 },
      { x: 162, y: 24, w: 34, h: 28, lvl: 2 },
      { x: 64, y: 22, w: 24, h: 24, lvl: 3 },
      { x: 188, y: 92, w: 32, h: 26, lvl: 4 },
    ],
  },
  {
    id: 4,
    label: 'ENV_04',
    drones: [{ x: 224, y: 102 }, { x: 68, y: 108 }],
    goal: { x: 46, y: 36 },
    blocks: [
      { x: 130, y: 30, w: 30, h: 36, lvl: 1 },
      { x: 104, y: 86, w: 34, h: 26, lvl: 2 },
      { x: 184, y: 48, w: 26, h: 28, lvl: 3 },
      { x: 68, y: 56, w: 24, h: 24, lvl: 4 },
    ],
  },
  {
    id: 5,
    label: 'ENV_05',
    drones: [{ x: 44, y: 44 }, { x: 148, y: 36 }],
    goal: { x: 214, y: 104 },
    blocks: [
      { x: 112, y: 66, w: 36, h: 30, lvl: 1 },
      { x: 186, y: 34, w: 28, h: 32, lvl: 2 },
      { x: 46, y: 86, w: 30, h: 28, lvl: 3 },
      { x: 86, y: 24, w: 22, h: 22, lvl: 4 },
    ],
  },
  {
    id: 6,
    label: 'ENV_06',
    drones: [{ x: 218, y: 42 }, { x: 52, y: 108 }],
    goal: { x: 122, y: 106 },
    blocks: [
      { x: 142, y: 42, w: 32, h: 30, lvl: 1 },
      { x: 54, y: 32, w: 36, h: 28, lvl: 2 },
      { x: 192, y: 84, w: 28, h: 30, lvl: 3 },
      { x: 96, y: 64, w: 24, h: 24, lvl: 4 },
    ],
  },
];

export function ParallelCurriculumDiagram() {
  const [hovered, setHovered] = useState(null);
  const [mode, setMode] = useState('curriculum'); // 'curriculum' | 'baseline'
  const tileW = 276;
  const tileH = 138;
  const gap = 18;

  return (
    <div className="diagram-plate">
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        {[
          { id: 'curriculum', label: 'Curriculum (Progressive 1× → 4×)' },
          { id: 'baseline', label: 'Baseline (Full Density All Envs)' },
        ].map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              style={{
                fontFamily: '"ibm-plex-mono", monospace',
                fontSize: 11,
                padding: '5px 11px',
                borderRadius: 4,
                cursor: 'pointer',
                border: `1px solid ${active ? 'var(--accent)' : 'var(--plate-border)'}`,
                background: active ? 'color-mix(in srgb, var(--accent) 12%, var(--plate-bg))' : 'var(--plate-bg)',
                color: active ? 'var(--accent)' : 'var(--plate-ink)',
                fontWeight: active ? 600 : 500,
              }}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      <svg className="diagram-svg" viewBox="0 0 874 304" role="img" aria-label="2 by 3 grid of six parallel Unity voxel training environments comparing curriculum learning and baseline density">
        <SwarmDefs prefix="paruav" />

        {PARALLEL_ARENAS.map((env, idx) => {
          const row = Math.floor(idx / 3);
          const col = idx % 3;
          const x = 5 + col * (tileW + gap);
          const y = 5 + row * (tileH + gap);
          const isHovered = hovered === env.id;
          // In curriculum mode, show progressive difficulty across the 6 parallel stages
          const maxLvl = mode === 'baseline' ? 4 : Math.min(4, Math.floor(idx / 1.5) + 1);
          const activeBlocks = env.blocks.filter((b) => b.lvl <= maxLvl);

          return (
            <g
              key={env.id}
              transform={`translate(${x}, ${y})`}
              style={{
                cursor: 'pointer',
                opacity: hovered !== null && !isHovered ? 0.52 : 1,
                transition: 'opacity 0.18s ease',
              }}
              onMouseEnter={() => setHovered(env.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <rect
                x="0"
                y="0"
                width={tileW}
                height={tileH}
                rx="6"
                fill="var(--plate-bg)"
                stroke={isHovered ? 'var(--accent)' : 'var(--plate-border)'}
                strokeWidth={isHovered ? '1.5' : '1.1'}
              />

              {/* Subtle voxel grid lines */}
              <g stroke="currentColor" strokeOpacity="0.09" strokeWidth="0.7">
                {[46, 92, 138, 184, 230].map((gx) => (
                  <line key={gx} x1={gx} y1="0" x2={gx} y2={tileH} />
                ))}
                {[34, 69, 104].map((gy) => (
                  <line key={gy} x1="0" y1={gy} x2={tileW} y2={gy} />
                ))}
              </g>

              {/* Building blocks */}
              {activeBlocks.map((b, bi) => (
                <g key={bi}>
                  <rect
                    x={b.x}
                    y={b.y}
                    width={b.w}
                    height={b.h}
                    rx="2"
                    fill="var(--plate-bg)"
                    stroke="currentColor"
                    strokeOpacity="0.75"
                    strokeWidth="1.1"
                  />
                  <rect
                    x={b.x}
                    y={b.y}
                    width={b.w}
                    height={b.h}
                    rx="2"
                    fill={bi % 2 === 0 ? 'url(#paruav-dots-dense)' : 'url(#paruav-dots-med)'}
                  />
                </g>
              ))}

              {/* Path from Drone 0 to Goal */}
              <line
                x1={env.drones[0].x}
                y1={env.drones[0].y}
                x2={env.goal.x}
                y2={env.goal.y}
                stroke="var(--accent)"
                strokeOpacity="0.48"
                strokeWidth="1.15"
                strokeDasharray="3 4"
              />

              {/* Goal Beacon */}
              <circle cx={env.goal.x} cy={env.goal.y} r="7.5" fill="none" stroke="var(--accent)" strokeOpacity="0.4" strokeWidth="1.1" />
              <circle cx={env.goal.x} cy={env.goal.y} r="3" fill="var(--accent)" />

              {/* Two Drones */}
              <TopDownDrone x={env.drones[0].x} y={env.drones[0].y} scale={0.74} accent />
              <TopDownDrone x={env.drones[1].x} y={env.drones[1].y} scale={0.7} />

              {/* Corner badge */}
              <text x="10" y="16" fontSize="8.5" fontWeight="700" fill="currentColor" fillOpacity="0.58">
                {env.label} · {mode === 'baseline' ? 'FULL' : `L${maxLvl}`}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
 * 7. Interactive Training Results Charts (Loss, Episode Length, Reward)
 *    Faithfully traced from TensorBoard logs (0..500k steps)
 * ========================================================================== */
const STEPS = [20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340, 360, 380, 400, 420, 440, 460, 480, 500];

const METRICS = [
  {
    id: 'loss',
    title: 'Value Loss Over Time',
    yLabel: 'Value Loss',
    yMin: 0,
    yMax: 60,
    yTicks: [0, 15, 30, 45, 60],
    curriculum: [60, 45, 22.5, 12.2, 7.0, 3.8, 2.3, 2.1, 1.3, 0.8, 0.5, 0.4, 0.9, 0.4, 0.7, 1.6, 1.6, 1.0, 0.9, 0.8, 0.5, 0.4, 0.3, 0.8, 1.3],
    baseline: [60, 60, 55, 33, 19.5, 12.8, 8.2, 5.9, 3.8, 2.8, 2.2, 2.6, 3.0, 2.0, 1.9, 1.8, 1.8, 1.6, 1.6, 1.2, 3.8, 3.6, 3.8, 3.7, 2.8],
  },
  {
    id: 'epLen',
    title: 'Episode Length Over Time',
    yLabel: 'Steps / Ep',
    yMin: 500,
    yMax: 1020,
    yTicks: [500, 650, 800, 900, 1000],
    curriculum: [480, 515, 705, 842, 910, 948, 950, 946, 968, 962, 969, 982, 978, 987, 976, 948, 962, 940, 950, 938, 963, 963, 978, 982, 960],
    baseline: [490, 535, 745, 818, 858, 918, 898, 922, 935, 942, 928, 904, 920, 932, 940, 936, 925, 955, 920, 932, 874, 903, 894, 872, 862],
  },
  {
    id: 'reward',
    title: 'Cumulative Reward Over Time',
    yLabel: 'Reward',
    yMin: -28,
    yMax: 0,
    yTicks: [-25, -20, -15, -10, -5, 0],
    curriculum: [-25.8, -11.2, -9.0, -5.2, -3.5, -2.5, -2.2, -4.2, -3.0, -2.3, -2.0, -1.7, -3.2, -2.4, -3.8, -8.5, -7.3, -5.5, -5.8, -5.9, -3.9, -3.0, -2.2, -3.8, -8.4],
    baseline: [-28, -27.5, -19.8, -26.0, -21.2, -16.8, -15.8, -13.9, -10.5, -10.5, -10.4, -13.5, -13.9, -10.6, -10.5, -12.4, -13.2, -10.4, -11.8, -9.4, -18.2, -18.9, -17.5, -18.9, -15.4],
  },
];

function MetricChart({ metric }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const W = 760;
  const H = 205;
  const padL = 56;
  const padR = 24;
  const padT = 26;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xOf = (step) => padL + (step / 500) * plotW;
  const yOf = (val) => {
    const clamped = Math.max(metric.yMin, Math.min(metric.yMax, val));
    return padT + ((metric.yMax - clamped) / (metric.yMax - metric.yMin)) * plotH;
  };

  const toPath = (arr) =>
    arr.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(STEPS[i]).toFixed(1)} ${yOf(v).toFixed(1)}`).join(' ');

  return (
    <div style={{ marginBottom: 26 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6, flexWrap: 'wrap', gap: 8 }}>
        <span style={{ fontFamily: '"ibm-plex-mono", monospace', fontSize: 12, fontWeight: 700, color: 'var(--plate-ink)' }}>
          {metric.title}
        </span>
        {hoverIdx !== null ? (
          <span style={{ fontFamily: '"ibm-plex-mono", monospace', fontSize: 11, color: 'var(--plate-ink)', opacity: 0.85 }}>
            {STEPS[hoverIdx]}k steps ·{' '}
            <strong style={{ color: 'var(--accent)' }}>Curriculum: {metric.curriculum[hoverIdx]}</strong> ·{' '}
            <span>Baseline: {metric.baseline[hoverIdx]}</span>
          </span>
        ) : (
          <span style={{ fontFamily: '"ibm-plex-mono", monospace', fontSize: 10.5, opacity: 0.6 }}>
            Hover chart to inspect step values
          </span>
        )}
      </div>

      <svg
        className="diagram-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${metric.title} comparing curriculum learning against baseline from 0 to 500k steps`}
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const mx = ((e.clientX - rect.left) / rect.width) * W;
          const stepEst = ((mx - padL) / plotW) * 500;
          let best = 0;
          let bestD = Infinity;
          STEPS.forEach((s, i) => {
            const d = Math.abs(s - stepEst);
            if (d < bestD) {
              bestD = d;
              best = i;
            }
          });
          setHoverIdx(best);
        }}
      >
        {/* Plot frame */}
        <rect x={padL} y={padT} width={plotW} height={plotH} rx="3" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1" />

        {/* Horizontal gridlines & Y ticks */}
        {metric.yTicks.map((t) => {
          const y = yOf(t);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="currentColor" strokeOpacity="0.11" strokeWidth="0.8" />
              <text x={padL - 8} y={y + 3.5} textAnchor="end" fontSize="9.2" fill="currentColor" fillOpacity="0.65">
                {t}
              </text>
            </g>
          );
        })}

        {/* Vertical gridlines & X ticks */}
        {[0, 100, 200, 300, 400, 500].map((s) => {
          const x = xOf(s);
          return (
            <g key={s}>
              <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="currentColor" strokeOpacity="0.09" strokeWidth="0.8" />
              <text x={x} y={H - 12} textAnchor="middle" fontSize="9.2" fill="currentColor" fillOpacity="0.65">
                {s === 0 ? '0' : `${s}k`}
              </text>
            </g>
          );
        })}

        {/* Baseline curve (dashed ink) */}
        <path
          d={toPath(metric.baseline)}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.58"
          strokeWidth="1.75"
          strokeDasharray="5 3.5"
          strokeLinejoin="round"
        />

        {/* Curriculum curve (solid accent) */}
        <path
          d={toPath(metric.curriculum)}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />

        {/* Hover crosshair */}
        {hoverIdx !== null && (
          <g>
            <line
              x1={xOf(STEPS[hoverIdx])}
              y1={padT}
              x2={xOf(STEPS[hoverIdx])}
              y2={padT + plotH}
              stroke="currentColor"
              strokeOpacity="0.32"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <circle cx={xOf(STEPS[hoverIdx])} cy={yOf(metric.baseline[hoverIdx])} r="3.5" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.6" />
            <circle cx={xOf(STEPS[hoverIdx])} cy={yOf(metric.curriculum[hoverIdx])} r="4" fill="var(--accent)" stroke="var(--plate-bg)" strokeWidth="1.4" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function TrainingMetricsChartsDiagram() {
  return (
    <div className="diagram-plate">
      {/* Shared Legend */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 22, marginBottom: 18, fontFamily: '"ibm-plex-mono", monospace', fontSize: 11.5 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--accent)', fontWeight: 600 }}>
          <svg width="24" height="6"><line x1="0" y1="3" x2="24" y2="3" stroke="var(--accent)" strokeWidth="2.2" /></svg>
          Curriculum Learning
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, opacity: 0.75 }}>
          <svg width="24" height="6"><line x1="0" y1="3" x2="24" y2="3" stroke="currentColor" strokeWidth="1.8" strokeDasharray="5 3" /></svg>
          Baseline (No Curriculum)
        </span>
      </div>

      {METRICS.map((m) => (
        <MetricChart key={m.id} metric={m} />
      ))}
    </div>
  );
}
