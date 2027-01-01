import React, { useState } from 'react';
import { useAuvDataUrl } from './useAuvDataUrl';
import './AspenDiagrams.css';

/* Shared Bayer-inspired dot-stipple patterns + faceted rock formation helper
 * so terrain matches the stippled drafting style of the UUV. */
function StipplePatternDefs({ prefix }) {
  return (
    <defs>
      <pattern id={`${prefix}-stipple-light`} width="6" height="6" patternUnits="userSpaceOnUse">
        <circle cx="1.5" cy="1.5" r="0.7" fill="currentColor" fillOpacity="0.28" />
        <circle cx="4.5" cy="4.5" r="0.7" fill="currentColor" fillOpacity="0.22" />
      </pattern>
      <pattern id={`${prefix}-stipple-med`} width="4.5" height="4.5" patternUnits="userSpaceOnUse">
        <circle cx="1.1" cy="1.1" r="0.78" fill="currentColor" fillOpacity="0.52" />
        <circle cx="3.3" cy="3.3" r="0.78" fill="currentColor" fillOpacity="0.46" />
        <circle cx="3.3" cy="1.1" r="0.5" fill="currentColor" fillOpacity="0.22" />
      </pattern>
      <pattern id={`${prefix}-stipple-dark`} width="3.4" height="3.4" patternUnits="userSpaceOnUse">
        <circle cx="0.9" cy="0.9" r="0.82" fill="currentColor" fillOpacity="0.78" />
        <circle cx="2.5" cy="2.5" r="0.82" fill="currentColor" fillOpacity="0.72" />
        <circle cx="2.5" cy="0.9" r="0.62" fill="currentColor" fillOpacity="0.45" />
      </pattern>
    </defs>
  );
}

/**
 * Faceted stipple-shaded underwater rock / seamount formation.
 * Matches top-left lighting of the Bayer-stippled UUV:
 *   - Left slope: lit (clean / light stipple)
 *   - Center facet: mid-tone stipple
 *   - Right slope: dense dark stipple shadow
 */
function StippledRock({
  x = 0,
  y = 0,
  width = 120,
  height = 80,
  prefix = 'rock',
  variant = 0,
  baseFill = 'var(--plate-bg)',
}) {
  const w = width;
  const h = height;
  // Slightly vary peak & shoulder ratios across variants so rocks never look copy-pasted
  const peaks = [
    { px: 0.48, py: 0.0, sxL: 0.22, syL: 0.48, sxR: 0.78, syR: 0.42, midX: 0.54, midY: 0.54 },
    { px: 0.38, py: 0.04, sxL: 0.16, syL: 0.44, sxR: 0.74, syR: 0.34, midX: 0.48, midY: 0.56 },
    { px: 0.58, py: 0.02, sxL: 0.26, syL: 0.38, sxR: 0.84, syR: 0.52, midX: 0.56, midY: 0.50 },
  ];
  const p = peaks[variant % peaks.length];

  const pt = (fx, fy) => `${(x + fx * w).toFixed(1)},${(y + fy * h).toFixed(1)}`;

  const baseL = pt(0, 1);
  const shL = pt(p.sxL, p.syL);
  const peak = pt(p.px, p.py);
  const shR = pt(p.sxR, p.syR);
  const baseR = pt(1, 1);
  const mid = pt(p.midX, p.midY);
  const baseMid = pt(p.midX - 0.06, 1);
  const baseMidR = pt(p.midX + 0.18, 1);

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* Opaque base silhouette mask */}
      <polygon points={`${baseL} ${shL} ${peak} ${shR} ${baseR}`} fill={baseFill} />

      {/* Lit left-upper facet */}
      <polygon
        points={`${baseL} ${shL} ${peak} ${mid} ${baseMid}`}
        fill={`url(#${prefix}-stipple-light)`}
      />

      {/* Mid-tone lower-center facet */}
      <polygon
        points={`${baseMid} ${mid} ${baseMidR}`}
        fill={`url(#${prefix}-stipple-med)`}
      />

      {/* Shaded right-upper slope */}
      <polygon
        points={`${peak} ${shR} ${mid}`}
        fill={`url(#${prefix}-stipple-med)`}
      />

      {/* Deep shaded right-lower slope */}
      <polygon
        points={`${mid} ${shR} ${baseR} ${baseMidR}`}
        fill={`url(#${prefix}-stipple-dark)`}
      />

      {/* Internal ridge creases */}
      <g stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.8" fill="none">
        <polyline points={`${peak} ${mid} ${baseMid}`} />
        <line x1={x + p.sxL * w} y1={y + p.syL * h} x2={x + p.midX * w} y2={y + p.midY * h} />
        <line x1={x + p.midX * w} y1={y + p.midY * h} x2={x + p.sxR * w} y2={y + p.syR * h} />
        <line x1={x + p.midX * w} y1={y + p.midY * h} x2={x + (p.midX + 0.18) * w} y2={y + h} />
      </g>

      {/* Crisp outer silhouette */}
      <polygon
        points={`${baseL} ${shL} ${peak} ${shR} ${baseR}`}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.85"
        strokeWidth="1.15"
      />
    </g>
  );
}

/* ============================================================================
 * 1. Aspen Convergence Venn Diagram (Minimal, borderless)
 * ========================================================================== */
const VENN_PILLARS = [
  {
    id: 'twins',
    cx: 440,
    cy: 162,
    labelX: 440,
    labelY: 116,
    title: 'Digital Twins',
    sub: 'Synthetic Data',
  },
  {
    id: 'drl',
    cx: 364,
    cy: 294,
    labelX: 298,
    labelY: 332,
    title: 'Deep RL',
    sub: 'PPO Autonomy',
  },
  {
    id: 'physics',
    cx: 516,
    cy: 294,
    labelX: 582,
    labelY: 332,
    title: '6-DOF Physics',
    sub: 'Hydrodynamics',
  },
];

export function AspenVennDiagram() {
  const [active, setActive] = useState(null);

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 448"
        role="img"
        aria-label="Venn diagram showing Project Aspen at the intersection of Digital Twins and Synthetic Data, Deep Reinforcement Learning, and 6-DOF Physics Simulation"
      >
        {/* Three overlapping circles */}
        {VENN_PILLARS.map((p) => {
          const isActive = active === p.id;
          const isDimmed = active && !isActive;
          return (
            <g
              key={p.id}
              className="venn-group"
              style={{ opacity: isDimmed ? 0.3 : 1 }}
              onMouseEnter={() => setActive(p.id)}
              onMouseLeave={() => setActive(null)}
            >
              <circle
                className="venn-circle"
                cx={p.cx}
                cy={p.cy}
                r="138"
                fill="var(--accent)"
                fillOpacity={isActive ? 0.14 : 0.055}
                stroke="currentColor"
                strokeWidth={isActive ? 2 : 1.4}
                strokeOpacity={isActive ? 1 : 0.72}
              />

              <text
                x={p.labelX}
                y={p.labelY}
                textAnchor="middle"
                fill="currentColor"
                fontSize="15.5"
                fontWeight="600"
                letterSpacing="-0.2"
              >
                {p.title}
              </text>
              <text
                x={p.labelX}
                y={p.labelY + 20}
                textAnchor="middle"
                fill="currentColor"
                fontSize="11"
                opacity="0.68"
              >
                {p.sub}
              </text>
            </g>
          );
        })}

        {/* Central Aspen badge */}
        <g style={{ pointerEvents: 'none' }}>
          <rect
            x="398"
            y="234"
            width="84"
            height="32"
            rx="16"
            fill="var(--accent)"
          />
          <text
            x="440"
            y="254"
            textAnchor="middle"
            fill="var(--accent-contrast)"
            fontSize="13.5"
            fontWeight="600"
            letterSpacing="0.8"
          >
            Aspen
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 2. Closed-Loop DRL Simulation Architecture Diagram (Minimal, borderless)
 * ========================================================================== */
const MLP_LAYERS = [
  { x: 374, ys: [248, 270, 292] },
  { x: 424, ys: [238, 259, 281, 302] },
  { x: 474, ys: [238, 259, 281, 302] },
  { x: 524, ys: [258, 282] },
];

export function AspenArchDiagram() {
  const [active, setActive] = useState(null);
  const isHighlighted = (ids) => !active || ids.includes(active);
  const miniAuvUrl = useAuvDataUrl({
    width: 240,
    height: 120,
    yaw: 0,
    pitch: 0,
    dotSize: 1.5,
    surface: 'plate',
  });

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 510"
        role="img"
        aria-label="Closed-loop deep reinforcement learning architecture showing NVIDIA Isaac Sim digital twin environment sending observations and rewards to the MLP agent and Stable Baselines PPO optimizer, which send policy updates and actions back into the simulation"
      >
        <defs>
          <marker
            id="arch-arrow-accent"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
          </marker>
        </defs>

        {/* 1. REWARD BUS: Digital Twin -> RL Optimizer */}
        <g
          style={{
            opacity: isHighlighted(['env', 'ppo']) ? 1 : 0.22,
            transition: 'opacity 0.2s ease',
          }}
        >
          <path
            d="M 308 446 L 84 446 Q 72 446 72 434 L 72 80 Q 72 68 84 68 L 302 68"
            fill="none"
            stroke="var(--accent)"
            strokeOpacity="0.28"
            strokeWidth="1.5"
            markerEnd="url(#arch-arrow-accent)"
          />
          <path
            className="signal-flow-slow"
            d="M 308 446 L 84 446 Q 72 446 72 434 L 72 80 Q 72 68 84 68 L 300 68"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.8"
            strokeOpacity="0.9"
          />
          <rect
            x="24"
            y="241"
            width="96"
            height="28"
            rx="14"
            fill="var(--plate-bg)"
            stroke="var(--plate-border)"
            strokeWidth="1.1"
          />
          <text
            x="72"
            y="259"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="11"
            fontWeight="600"
          >
            Reward rₜ
          </text>
        </g>

        {/* 2. OBSERVATION BUS: Digital Twin -> Agent & RL Optimizer */}
        <g
          style={{
            opacity: isHighlighted(['env', 'agent', 'ppo']) ? 1 : 0.22,
            transition: 'opacity 0.2s ease',
          }}
        >
          <path
            d="M 308 404 L 210 404 Q 198 404 198 392 L 198 118 Q 198 106 210 106 L 302 106"
            fill="none"
            stroke="var(--accent)"
            strokeOpacity="0.28"
            strokeWidth="1.5"
            markerEnd="url(#arch-arrow-accent)"
          />
          <path
            className="signal-flow"
            d="M 308 404 L 210 404 Q 198 404 198 392 L 198 118 Q 198 106 210 106 L 300 106"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.8"
            strokeOpacity="0.9"
          />
          <path
            d="M 198 255 L 302 255"
            fill="none"
            stroke="var(--accent)"
            strokeOpacity="0.28"
            strokeWidth="1.5"
            markerEnd="url(#arch-arrow-accent)"
          />
          <path
            className="signal-flow"
            d="M 198 255 L 300 255"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.8"
            strokeOpacity="0.9"
          />
          <circle cx="198" cy="255" r="3.5" fill="var(--accent)" />
          <rect
            x="134"
            y="241"
            width="128"
            height="28"
            rx="14"
            fill="var(--plate-bg)"
            stroke="var(--plate-border)"
            strokeWidth="1.1"
          />
          <text
            x="198"
            y="259"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="11"
            fontWeight="600"
          >
            Observation sₜ
          </text>
        </g>

        {/* 3. POLICY UPDATE BUS: RL Optimizer -> Agent */}
        <g
          style={{
            opacity: isHighlighted(['ppo', 'agent']) ? 1 : 0.22,
            transition: 'opacity 0.2s ease',
          }}
        >
          <path
            d="M 730 88 L 792 88 Q 804 88 804 100 L 804 222 Q 804 234 792 234 L 736 234"
            fill="none"
            stroke="var(--accent)"
            strokeOpacity="0.28"
            strokeWidth="1.5"
            markerEnd="url(#arch-arrow-accent)"
          />
          <path
            className="signal-flow-slow"
            d="M 730 88 L 792 88 Q 804 88 804 100 L 804 222 Q 804 234 792 234 L 738 234"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.8"
            strokeOpacity="0.9"
          />
          <rect
            x="752"
            y="147"
            width="104"
            height="28"
            rx="14"
            fill="var(--plate-bg)"
            stroke="var(--plate-border)"
            strokeWidth="1.1"
          />
          <text
            x="804"
            y="165"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="11"
            fontWeight="600"
          >
            Weights Δθ
          </text>
        </g>

        {/* 4. ACTION BUS: Agent -> Digital Twin */}
        <g
          style={{
            opacity: isHighlighted(['agent', 'env']) ? 1 : 0.22,
            transition: 'opacity 0.2s ease',
          }}
        >
          <path
            d="M 730 278 L 792 278 Q 804 278 804 290 L 804 414 Q 804 426 792 426 L 736 426"
            fill="none"
            stroke="var(--accent)"
            strokeOpacity="0.28"
            strokeWidth="1.5"
            markerEnd="url(#arch-arrow-accent)"
          />
          <path
            className="signal-flow"
            d="M 730 278 L 792 278 Q 804 278 804 290 L 804 414 Q 804 426 792 426 L 738 426"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.8"
            strokeOpacity="0.9"
          />
          <rect
            x="758"
            y="338"
            width="92"
            height="28"
            rx="14"
            fill="var(--plate-bg)"
            stroke="var(--plate-border)"
            strokeWidth="1.1"
          />
          <text
            x="804"
            y="356"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="11"
            fontWeight="600"
          >
            Action aₜ
          </text>
        </g>

        {/* ================================================================
         * MODULE 1: REINFORCEMENT LEARNING
         * ============================================================== */}
        <g
          className="arch-node"
          style={{ opacity: isHighlighted(['ppo']) ? 1 : 0.35 }}
          onMouseEnter={() => setActive('ppo')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="308"
            y="20"
            width="422"
            height="134"
            rx="8"
            fill="var(--plate-bg)"
            stroke={active === 'ppo' ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth={active === 'ppo' ? 1.5 : 1.1}
          />
          <text
            x="332"
            y="48"
            fill="var(--accent)"
            fontSize="13"
            fontWeight="600"
          >
            Reinforcement Learning
          </text>
          <text
            x="706"
            y="48"
            textAnchor="end"
            fill="currentColor"
            fontSize="10.5"
            opacity="0.6"
          >
            Stable Baselines PPO
          </text>

          <text
            x="519"
            y="102"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="Times New Roman, Georgia, serif"
            fontStyle="italic"
            fontSize="23"
          >
            L
            <tspan fontSize="13" dy="-9" fontStyle="normal">
              PG
            </tspan>
            <tspan dy="9" fontStyle="normal">
              (θ) = E
            </tspan>
            <tspan fontSize="13" dy="5">
              t
            </tspan>
            <tspan dy="-5" fontStyle="normal">
              {' '}
              [ log π
            </tspan>
            <tspan fontSize="13" dy="5">
              θ
            </tspan>
            <tspan dy="-5" fontStyle="normal">
              (a
            </tspan>
            <tspan fontSize="13" dy="5">
              t
            </tspan>
            <tspan dy="-5" fontStyle="normal">
              {' '}
              | s
            </tspan>
            <tspan fontSize="13" dy="5">
              t
            </tspan>
            <tspan dy="-5" fontStyle="normal">
              ) · Â
            </tspan>
            <tspan fontSize="13" dy="5">
              t
            </tspan>
            <tspan dy="-5" fontStyle="normal">
              {' '}
              ]
            </tspan>
          </text>
        </g>

        {/* ================================================================
         * MODULE 2: AGENT
         * ============================================================== */}
        <g
          className="arch-node"
          style={{ opacity: isHighlighted(['agent']) ? 1 : 0.35 }}
          onMouseEnter={() => setActive('agent')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="308"
            y="188"
            width="422"
            height="134"
            rx="8"
            fill="var(--plate-bg)"
            stroke={active === 'agent' ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth={active === 'agent' ? 1.5 : 1.1}
          />
          <text
            x="332"
            y="216"
            fill="var(--accent)"
            fontSize="13"
            fontWeight="600"
          >
            Agent
          </text>
          <text
            x="706"
            y="216"
            textAnchor="end"
            fill="currentColor"
            fontSize="10.5"
            opacity="0.6"
          >
            Deep Neural Net (MLP)
          </text>

          {/* 4-layer MLP graph */}
          <g>
            {MLP_LAYERS.slice(0, -1).map((layer, li) => {
              const next = MLP_LAYERS[li + 1];
              return layer.ys.map((y1, i1) =>
                next.ys.map((y2, i2) => (
                  <line
                    key={`${li}-${i1}-${i2}`}
                    x1={layer.x}
                    y1={y1}
                    x2={next.x}
                    y2={y2}
                    stroke="currentColor"
                    strokeOpacity="0.22"
                    strokeWidth="0.9"
                  />
                ))
              );
            })}
            {MLP_LAYERS.map((layer, li) =>
              layer.ys.map((y, ni) => (
                <circle
                  key={`n-${li}-${ni}`}
                  cx={layer.x}
                  cy={y}
                  r="6"
                  fill="var(--plate-bg)"
                  stroke={li === 0 || li === MLP_LAYERS.length - 1 ? 'var(--accent)' : 'currentColor'}
                  strokeWidth="1.4"
                />
              ))
            )}
          </g>

          <g fontSize="10.5" fill="currentColor">
            <text x="566" y="256" fontWeight="600" fill="var(--accent)">
              π_θ(aₜ | sₜ)
            </text>
            <text x="566" y="278" opacity="0.74">
              In: pose, vel, sonar
            </text>
            <text x="566" y="296" opacity="0.74">
              Out: thrust &amp; fins
            </text>
          </g>
        </g>

        {/* ================================================================
         * MODULE 3: DIGITAL TWIN ENVIRONMENT
         * ============================================================== */}
        <g
          className="arch-node"
          style={{ opacity: isHighlighted(['env']) ? 1 : 0.35 }}
          onMouseEnter={() => setActive('env')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="308"
            y="356"
            width="422"
            height="134"
            rx="8"
            fill="var(--plate-bg)"
            stroke={active === 'env' ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth={active === 'env' ? 1.5 : 1.1}
          />
          <text
            x="332"
            y="384"
            fill="var(--accent)"
            fontSize="13"
            fontWeight="600"
          >
            Digital Twin Environment
          </text>
          <text
            x="706"
            y="384"
            textAnchor="end"
            fill="currentColor"
            fontSize="10.5"
            opacity="0.6"
          >
            NVIDIA Isaac Sim
          </text>

          {/* Isometric stippled AUV + Bathymetry + Sonar Cone */}
          <g transform="translate(330, 396)">
            <path
              d="M 10 68 Q 52 54, 96 63 T 174 56 T 206 66"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.4"
              strokeWidth="1.1"
            />
            <path
              d="M 10 76 Q 60 63, 108 71 T 206 74"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="0.9"
            />
            <path
              d="M 112 38 L 76 62 M 112 38 L 102 64 M 112 38 L 128 62 M 112 38 L 152 58"
              stroke="var(--accent)"
              strokeOpacity="0.5"
              strokeWidth="1"
              strokeDasharray="2.5 2.5"
            />
            {miniAuvUrl && (
              <image href={miniAuvUrl} x="16" y="-8" width="168" height="84" />
            )}
          </g>

          <g fontSize="10.5" fill="currentColor" opacity="0.76">
            <text x="558" y="424">· 6-DOF Fossen Physics</text>
            <text x="558" y="445">· Raycast Sonar / LiDAR</text>
            <text x="558" y="466">· Domain Randomization</text>
          </g>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 3. Fossen's 6-DOF Hydrodynamic Equation of Motion (Minimal, borderless)
 * ========================================================================== */
const FOSSEN_TERMS = [
  {
    id: 'mass',
    sym: '(M + Mₐ) ν̇',
    title: 'Inertia & Added Mass',
    desc: 'Rigid-body mass plus surrounding water accelerated with the hull.',
  },
  {
    id: 'coriolis',
    sym: '(C + Cₐ) ν',
    title: 'Coriolis & Centripetal',
    desc: 'Cross-axis coupling from the rotating body-fixed frame.',
  },
  {
    id: 'damping',
    sym: 'D(ν) ν',
    title: 'Hydrodynamic Drag',
    desc: 'Linear skin-friction and quadratic fluid damping.',
  },
  {
    id: 'restoring',
    sym: 'g(η)',
    title: 'Restoring Forces',
    desc: 'Gravity and buoyancy righting forces and moments.',
  },
  {
    id: 'control',
    sym: 'τ',
    title: 'Control Inputs',
    desc: 'Propeller thrust and control-surface fin forces.',
  },
];

export function FossenEquationDiagram() {
  const [hovered, setHovered] = useState(null);
  const [pinned, setPinned] = useState(null);
  const active = hovered ?? pinned;
  const activeTerm = FOSSEN_TERMS.find((t) => t.id === active);

  const termClass = (id) =>
    `fossen-term${active === id ? ' is-active' : ''}${
      active && active !== id ? ' is-dimmed' : ''
    }`;

  const bindTerm = (id) => ({
    className: termClass(id),
    onMouseEnter: () => setHovered(id),
    onMouseLeave: () => setHovered(null),
    onClick: () => setPinned((prev) => (prev === id ? null : id)),
  });

  return (
    <figure className="diagram-plate">
      <div className="fossen-equation-stage">
        <div
          className="fossen-equation-row"
          role="math"
          aria-label="(M + M_A) nu-dot + (C + C_A) nu + D(nu) nu + g(eta) = tau"
        >
          <span {...bindTerm('mass')}>
            (<span className="fossen-math-var">M</span>&nbsp;+&nbsp;
            <span className="fossen-math-var">M</span>
            <span className="fossen-math-sub">A</span>)&thinsp;
            <span className="fossen-dot">ν</span>
          </span>

          <span className="fossen-op">+</span>

          <span {...bindTerm('coriolis')}>
            (<span className="fossen-math-var">C</span>&nbsp;+&nbsp;
            <span className="fossen-math-var">C</span>
            <span className="fossen-math-sub">A</span>)&thinsp;
            <span className="fossen-math-var">ν</span>
          </span>

          <span className="fossen-op">+</span>

          <span {...bindTerm('damping')}>
            <span className="fossen-math-var">D</span>(
            <span className="fossen-math-var">ν</span>)&thinsp;
            <span className="fossen-math-var">ν</span>
          </span>

          <span className="fossen-op">+</span>

          <span {...bindTerm('restoring')}>
            <span className="fossen-math-var">g</span>(
            <span className="fossen-math-var">η</span>)
          </span>

          <span className="fossen-op">=</span>

          <span {...bindTerm('control')}>
            <span className="fossen-math-var">τ</span>
          </span>
        </div>
      </div>

      <div className="fossen-detail-slot" aria-live="polite">
        {activeTerm ? (
          <div key={activeTerm.id} className="fossen-detail-card">
            <div className="fossen-detail-header">
              <span className="fossen-card-sym">{activeTerm.sym}</span>
              <span className="fossen-card-title">{activeTerm.title}</span>
            </div>
            <div className="fossen-card-desc">{activeTerm.desc}</div>
          </div>
        ) : (
          <span className="fossen-detail-hint">Hover or click a term to inspect</span>
        )}
      </div>
    </figure>
  );
}

/* ============================================================================
 * 4. UUV Simulated Sonar / LiDAR Raycast Diagram (Isometric AUV)
 * ========================================================================== */
const FORWARD_RAYS = [
  [652, 162],
  [640, 180],
  [628, 198],
  [616, 216],
  [605, 234],
  [594, 252],
  [582, 268],
  [568, 282],
];

export function UuvSonarDiagram() {
  const auvUrl = useAuvDataUrl({
    width: 380,
    height: 190,
    yaw: 0,
    pitch: 0,
    dotSize: 1.75,
    surface: 'bg',
  });

  // Side-profile sprite at (120, 18) -> nose at (474, 117), ventral pod at (365, 150)
  const noseX = 474;
  const noseY = 117;
  const podX = 365;
  const podY = 150;

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 340"
        role="img"
        aria-label="Isometric UUV projecting a downward fathometer beam to the seabed and a forward convolved LiDAR raycast fan onto an underwater rock ridge"
      >
        {/* Stipple shading defs matching the Bayer-stippled UUV */}
        <StipplePatternDefs prefix="sonar" />

        {/* Subtle seabed horizon line */}
        <path
          d="M 110 296 Q 270 286, 430 296 T 770 290"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        />

        {/* Downward Fathometer beam */}
        <line
          x1={podX}
          y1={podY}
          x2={podX}
          y2="254"
          stroke="var(--accent)"
          strokeOpacity="0.32"
          strokeWidth="1.4"
        />
        <line
          className="signal-flow"
          x1={podX}
          y1={podY}
          x2={podX}
          y2="254"
          stroke="var(--accent)"
          strokeWidth="1.8"
          strokeOpacity="0.92"
        />
        <circle cx={podX} cy="254" r="3.5" fill="var(--accent)" />
        <circle
          cx={podX}
          cy="254"
          r="8"
          fill="none"
          stroke="var(--accent)"
          strokeOpacity="0.35"
          strokeWidth="1.1"
        />

        {/* Forward convolved LiDAR -> Sonar raycast fan */}
        <g>
          {FORWARD_RAYS.map(([rx, ry], i) => (
            <g key={i}>
              <line
                x1={noseX}
                y1={noseY}
                x2={rx}
                y2={ry}
                stroke="var(--accent)"
                strokeOpacity="0.36"
                strokeWidth="1.15"
              />
              <line
                className="signal-flow-slow"
                x1={noseX}
                y1={noseY}
                x2={rx}
                y2={ry}
                stroke="var(--accent)"
                strokeOpacity="0.72"
                strokeWidth="1.15"
              />
              <circle cx={rx} cy={ry} r="2.6" fill="var(--accent)" />
            </g>
          ))}
        </g>

        {/* Stipple-shaded seabed mound under fathometer */}
        <StippledRock
          x={306}
          y={246}
          width={126}
          height={48}
          prefix="sonar"
          variant={1}
          baseFill="var(--bg)"
        />
        <StippledRock
          x={376}
          y={264}
          width={68}
          height={30}
          prefix="sonar"
          variant={2}
          baseFill="var(--bg)"
        />

        {/* Stipple-shaded seamount ahead of nose sonar */}
        <StippledRock
          x={576}
          y={136}
          width={162}
          height={158}
          prefix="sonar"
          variant={0}
          baseFill="var(--bg)"
        />
        <StippledRock
          x={548}
          y={244}
          width={92}
          height={50}
          prefix="sonar"
          variant={2}
          baseFill="var(--bg)"
        />

        {/* Side-profile stippled AUV */}
        {auvUrl && <image href={auvUrl} x="120" y="18" width="380" height="190" />}

        {/* Clean minimal labels */}
        <g fontSize="11.5" fill="var(--accent)" fontWeight="600">
          <text x={podX - 16} y="220" textAnchor="end">
            Fathometer
          </text>
          <text
            x={podX - 16}
            y="236"
            textAnchor="end"
            fontSize="10.5"
            fontWeight="400"
            fill="currentColor"
            opacity="0.65"
          >
            Vertical depth ping
          </text>

          <text x="614" y="106" textAnchor="middle">
            Convolved LiDAR → Sonar
          </text>
          <text
            x="614"
            y="122"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="400"
            fill="currentColor"
            opacity="0.65"
          >
            Simulated acoustic raycast
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 5. ROS 2 Teleop Architecture Diagram (Isometric AUV)
 * ========================================================================== */
export function RosTeleopDiagram() {
  const auvUrl = useAuvDataUrl({
    width: 300,
    height: 150,
    yaw: 0,
    pitch: 0,
    dotSize: 1.65,
    surface: 'plate',
  });

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 256"
        role="img"
        aria-label="ROS 2 teleop architecture showing bidirectional communication between the Isaac Sim UUV and the ROS 2 Teleop Node"
      >
        <defs>
          <marker
            id="teleop-arrow"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
          </marker>
        </defs>

        {/* Left Card: Isaac Sim UUV */}
        <rect
          x="20"
          y="22"
          width="320"
          height="212"
          rx="8"
          fill="var(--plate-bg)"
          stroke="var(--plate-border)"
          strokeWidth="1.1"
        />
        <text
          x="44"
          y="50"
          fill="var(--accent)"
          fontSize="13"
          fontWeight="600"
        >
          Isaac Sim UUV
        </text>
        <text
          x="316"
          y="50"
          textAnchor="end"
          fill="currentColor"
          fontSize="10.5"
          opacity="0.6"
        >
          6-DOF Physics
        </text>
        {auvUrl && <image href={auvUrl} x="30" y="66" width="300" height="150" />}

        {/* Right Card: ROS 2 Teleop Node */}
        <rect
          x="540"
          y="22"
          width="320"
          height="212"
          rx="8"
          fill="var(--plate-bg)"
          stroke="var(--plate-border)"
          strokeWidth="1.1"
        />
        <text
          x="564"
          y="50"
          fill="var(--accent)"
          fontSize="13"
          fontWeight="600"
        >
          ROS 2 Teleop Node
        </text>
        <text
          x="836"
          y="50"
          textAnchor="end"
          fill="currentColor"
          fontSize="10.5"
          opacity="0.6"
        >
          ROS 2 Bridge
        </text>

        {/* Publishes block */}
        <text x="564" y="92" fill="var(--accent)" fontSize="10.5" fontWeight="600">
          PUBLISHES
        </text>
        <text x="564" y="112" fill="currentColor" fontSize="11.5" opacity="0.82">
          Thrust, rudder &amp; elevator
        </text>
        <text x="564" y="129" fill="currentColor" fontSize="11.5" opacity="0.82">
          actuator control inputs
        </text>

        {/* Subscribes block */}
        <text x="564" y="168" fill="var(--accent)" fontSize="10.5" fontWeight="600">
          SUBSCRIBES
        </text>
        <text x="564" y="188" fill="currentColor" fontSize="11.5" opacity="0.82">
          Linear &amp; angular velocity,
        </text>
        <text x="564" y="205" fill="currentColor" fontSize="11.5" opacity="0.82">
          3D position &amp; orientation
        </text>

        {/* Top Bus: Control inputs (Right -> Left) */}
        <g>
          <line
            x1="540"
            y1="96"
            x2="346"
            y2="96"
            stroke="var(--accent)"
            strokeOpacity="0.3"
            strokeWidth="1.5"
            markerEnd="url(#teleop-arrow)"
          />
          <line
            className="signal-flow"
            x1="540"
            y1="96"
            x2="348"
            y2="96"
            stroke="var(--accent)"
            strokeWidth="1.8"
            strokeOpacity="0.9"
          />
          <rect
            x="380"
            y="82"
            width="120"
            height="28"
            rx="14"
            fill="var(--plate-bg)"
            stroke="var(--plate-border)"
            strokeWidth="1.1"
          />
          <text
            x="440"
            y="100"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="10.5"
            fontWeight="600"
          >
            /cmd_control
          </text>
        </g>

        {/* Bottom Bus: Vehicle state (Left -> Right) */}
        <g>
          <line
            x1="340"
            y1="164"
            x2="534"
            y2="164"
            stroke="var(--accent)"
            strokeOpacity="0.3"
            strokeWidth="1.5"
            markerEnd="url(#teleop-arrow)"
          />
          <line
            className="signal-flow-slow"
            x1="340"
            y1="164"
            x2="532"
            y2="164"
            stroke="var(--accent)"
            strokeWidth="1.8"
            strokeOpacity="0.9"
          />
          <rect
            x="384"
            y="150"
            width="112"
            height="28"
            rx="14"
            fill="var(--plate-bg)"
            stroke="var(--plate-border)"
            strokeWidth="1.1"
          />
          <text
            x="440"
            y="168"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="10.5"
            fontWeight="600"
          >
            /odom · pose
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 6. ROS 2 OctoMap Real-Time Voxel Mapping Pipeline (2D Side-Profile Voxels)
 * ========================================================================== */
// 2D side-profile column heights matching the mound + rock ridge in Card 1
const VOXEL_COLS = [1, 2, 1, 1, 1, 2, 3, 5, 4];

export function RosOctoDiagram() {
  const auvUrl = useAuvDataUrl({
    width: 240,
    height: 120,
    yaw: 0,
    pitch: 0,
    dotSize: 1.6,
    surface: 'plate',
  });

  const cell = 14;
  const gap = 2;
  const step = cell + gap;
  const baseX = 702;
  const baseY = 224;
  const voxelCells = [];
  VOXEL_COLS.forEach((h, col) => {
    for (let row = 0; row < h; row++) {
      const op = 0.16 + (row / 4) * 0.68;
      voxelCells.push({
        key: `${col}-${row}`,
        x: baseX + col * step,
        y: baseY - (row + 1) * step,
        opacity: Math.min(0.92, op),
      });
    }
  });

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 276"
        role="img"
        aria-label="Pipeline showing Isaac Sim raycast sonar data flowing through ROS 2 into OctoMap to generate a real-time 3D voxel terrain map"
      >
        <defs>
          <marker
            id="octo-arrow"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
          </marker>
        </defs>

        <StipplePatternDefs prefix="octo" />

        {/* Card 1: Isaac Sim Raycast */}
        <rect
          x="14"
          y="22"
          width="284"
          height="232"
          rx="8"
          fill="var(--plate-bg)"
          stroke="var(--plate-border)"
          strokeWidth="1.1"
        />
        <text x="34" y="48" fill="var(--accent)" fontSize="12.5" fontWeight="600">
          Isaac Sim Raycast
        </text>

        {/* Mini raycast beams + stippled rock ridge inside Card 1 */}
        <g>
          {[
            [240, 150],
            [230, 166],
            [220, 182],
            [208, 196],
            [196, 208],
          ].map(([rx, ry], i) => (
            <g key={i}>
              <line
                x1="208"
                y1="112"
                x2={rx}
                y2={ry}
                stroke="var(--accent)"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <circle cx={rx} cy={ry} r="2" fill="var(--accent)" />
            </g>
          ))}
          <line
            x1="146"
            y1="130"
            x2="146"
            y2="206"
            stroke="var(--accent)"
            strokeOpacity="0.55"
            strokeWidth="1.1"
            strokeDasharray="3 3"
          />
          <circle cx="146" cy="206" r="2.5" fill="var(--accent)" />
          {/* Stippled seabed mound + ridge */}
          <StippledRock
            x={108}
            y={198}
            width={74}
            height={28}
            prefix="octo"
            variant={1}
          />
          <StippledRock
            x={186}
            y={136}
            width={98}
            height={90}
            prefix="octo"
            variant={0}
          />
        </g>
        {auvUrl && <image href={auvUrl} x="16" y="58" width="210" height="105" />}

        {/* Arrow 1 -> 2 */}
        <line
          x1="298"
          y1="138"
          x2="342"
          y2="138"
          stroke="var(--accent)"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          markerEnd="url(#octo-arrow)"
        />
        <line
          className="signal-flow"
          x1="298"
          y1="138"
          x2="340"
          y2="138"
          stroke="var(--accent)"
          strokeWidth="1.8"
          strokeOpacity="0.9"
        />

        {/* Card 2: ROS 2 -> OctoMap */}
        <rect
          x="348"
          y="64"
          width="184"
          height="148"
          rx="8"
          fill="var(--plate-bg)"
          stroke="var(--plate-border)"
          strokeWidth="1.1"
        />
        <text
          x="440"
          y="96"
          textAnchor="middle"
          fill="var(--accent)"
          fontSize="12.5"
          fontWeight="600"
        >
          ROS 2 OctoMap
        </text>
        <text
          x="440"
          y="126"
          textAnchor="middle"
          fill="currentColor"
          fontSize="10.5"
          opacity="0.72"
        >
          /lidar_points
        </text>
        <text
          x="440"
          y="146"
          textAnchor="middle"
          fill="var(--accent)"
          fontSize="11"
        >
          ↓
        </text>
        <text
          x="440"
          y="166"
          textAnchor="middle"
          fill="currentColor"
          fontSize="10.5"
          opacity="0.72"
        >
          3D Octree Grid
        </text>
        <text
          x="440"
          y="192"
          textAnchor="middle"
          fill="currentColor"
          fontSize="9.5"
          opacity="0.52"
        >
          Real-time SLAM input
        </text>

        {/* Arrow 2 -> 3 */}
        <line
          x1="532"
          y1="138"
          x2="576"
          y2="138"
          stroke="var(--accent)"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          markerEnd="url(#octo-arrow)"
        />
        <line
          className="signal-flow"
          x1="532"
          y1="138"
          x2="574"
          y2="138"
          stroke="var(--accent)"
          strokeWidth="1.8"
          strokeOpacity="0.9"
        />

        {/* Card 3: 3D Voxel Map */}
        <rect
          x="582"
          y="22"
          width="284"
          height="232"
          rx="8"
          fill="var(--plate-bg)"
          stroke="var(--plate-border)"
          strokeWidth="1.1"
        />
        <text x="602" y="48" fill="var(--accent)" fontSize="12.5" fontWeight="600">
          3D Voxel Map
        </text>

        {/* 2D elevation-shaded voxel grid */}
        <g>
          {voxelCells.map((c) => (
            <rect
              key={c.key}
              x={c.x}
              y={c.y}
              width={cell}
              height={cell}
              rx="1.5"
              fill="var(--accent)"
              fillOpacity={c.opacity}
              stroke="var(--accent)"
              strokeOpacity="0.6"
              strokeWidth="0.8"
            />
          ))}
        </g>

        {/* Side-profile stippled AUV cruising over the 2D voxel terrain */}
        {auvUrl && <image href={auvUrl} x="588" y="54" width="210" height="105" />}
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 7. PPO Hybrid Policy Network Diagram (Isometric AUV Observation -> Action)
 * ========================================================================== */
const POLICY_LAYERS = [
  { x: 344, ys: [96, 122, 148, 174, 200, 226] },
  { x: 408, ys: [78, 102, 126, 150, 174, 198, 222, 246] },
  { x: 472, ys: [78, 102, 126, 150, 174, 198, 222, 246] },
  { x: 536, ys: [110, 136, 162, 188, 214] },
];

export function AspenPolicyDiagram() {
  const auvDiveUrl = useAuvDataUrl({
    width: 240,
    height: 130,
    yaw: 0,
    pitch: 0,
    tiltDeg: -11,
    dotSize: 1.65,
    surface: 'bg',
  });
  const auvClimbUrl = useAuvDataUrl({
    width: 240,
    height: 130,
    yaw: 0,
    pitch: 0,
    tiltDeg: 13,
    dotSize: 1.65,
    surface: 'bg',
  });

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 326"
        role="img"
        aria-label="PPO neural network policy taking an obstacle-approaching UUV sonar observation and outputting continuous and discrete pitch-up avoidance actions"
      >
        <defs>
          <marker
            id="policy-arrow"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
          </marker>
        </defs>

        <StipplePatternDefs prefix="policy" />

        {/* LEFT: Observation (AUV pitching toward ridge) */}
        <g>
          <text
            x="128"
            y="38"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="12"
            fontWeight="600"
          >
            Observation sₜ
          </text>
          {/* Sonar rays hitting obstacle */}
          {[
            [208, 206],
            [196, 214],
            [184, 222],
            [172, 228],
          ].map(([rx, ry], i) => (
            <line
              key={i}
              x1="186"
              y1="168"
              x2={rx}
              y2={ry}
              stroke="var(--accent)"
              strokeOpacity="0.6"
              strokeWidth="1.1"
            />
          ))}
          {/* Stippled obstacle ridge */}
          <StippledRock
            x={134}
            y={196}
            width={106}
            height={48}
            prefix="policy"
            variant={0}
            baseFill="var(--bg)"
          />
          {auvDiveUrl && <image href={auvDiveUrl} x="8" y="88" width="214" height="116" />}
          <text
            x="128"
            y="272"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10.5"
            opacity="0.65"
          >
            Obstacle detected ahead
          </text>
        </g>

        {/* Arrow Left -> Center */}
        <line
          x1="242"
          y1="162"
          x2="286"
          y2="162"
          stroke="var(--accent)"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          markerEnd="url(#policy-arrow)"
        />
        <line
          className="signal-flow"
          x1="242"
          y1="162"
          x2="284"
          y2="162"
          stroke="var(--accent)"
          strokeWidth="1.8"
          strokeOpacity="0.9"
        />

        {/* CENTER: PPO Policy Network Card */}
        <g>
          <rect
            x="292"
            y="20"
            width="296"
            height="286"
            rx="8"
            fill="var(--plate-bg)"
            stroke="var(--plate-border)"
            strokeWidth="1.1"
          />
          <text
            x="440"
            y="48"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="12.5"
            fontWeight="600"
          >
            PPO Policy Network
          </text>

          {/* Synaptic connections */}
          {POLICY_LAYERS.slice(0, -1).map((layer, li) => {
            const next = POLICY_LAYERS[li + 1];
            return layer.ys.map((y1, i1) =>
              next.ys.map((y2, i2) => {
                const toActiveOut = li === 2 && i2 === 2;
                return (
                  <line
                    key={`${li}-${i1}-${i2}`}
                    x1={layer.x}
                    y1={y1}
                    x2={next.x}
                    y2={y2}
                    stroke={toActiveOut ? 'var(--accent)' : 'currentColor'}
                    strokeOpacity={toActiveOut ? 0.38 : 0.14}
                    strokeWidth={toActiveOut ? 1 : 0.75}
                  />
                );
              })
            );
          })}

          {/* Neurons */}
          {POLICY_LAYERS.map((layer, li) =>
            layer.ys.map((y, ni) => {
              const isSelectedOutput = li === 3 && ni === 2;
              return (
                <circle
                  key={`p-${li}-${ni}`}
                  cx={layer.x}
                  cy={y}
                  r={isSelectedOutput ? 8.5 : 7}
                  fill={isSelectedOutput ? 'var(--accent)' : 'var(--plate-bg)'}
                  stroke={
                    isSelectedOutput || li === 0 || li === 3
                      ? 'var(--accent)'
                      : 'currentColor'
                  }
                  strokeOpacity={isSelectedOutput ? 1 : 0.72}
                  strokeWidth={isSelectedOutput ? 2 : 1.25}
                />
              );
            })
          )}

          <text
            x="440"
            y="286"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10.5"
            opacity="0.65"
          >
            Continuous + discrete action heads
          </text>
        </g>

        {/* Arrow Center -> Right */}
        <line
          x1="588"
          y1="162"
          x2="632"
          y2="162"
          stroke="var(--accent)"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          markerEnd="url(#policy-arrow)"
        />
        <line
          className="signal-flow"
          x1="588"
          y1="162"
          x2="630"
          y2="162"
          stroke="var(--accent)"
          strokeWidth="1.8"
          strokeOpacity="0.9"
        />

        {/* RIGHT: Action (AUV pitching up to clear obstacle) */}
        <g>
          <text
            x="752"
            y="38"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="12"
            fontWeight="600"
          >
            Action aₜ
          </text>
          {/* Downward clearance rays */}
          {[
            [746, 212],
            [766, 218],
            [786, 226],
            [806, 232],
          ].map(([rx, ry], i) => (
            <line
              key={i}
              x1="782"
              y1="146"
              x2={rx}
              y2={ry}
              stroke="var(--accent)"
              strokeOpacity="0.45"
              strokeWidth="1.1"
              strokeDasharray="3 3"
            />
          ))}
          {/* Stippled obstacle ridge safely below */}
          <StippledRock
            x={708}
            y={196}
            width={106}
            height={48}
            prefix="policy"
            variant={0}
            baseFill="var(--bg)"
          />
          {auvClimbUrl && <image href={auvClimbUrl} x="646" y="76" width="214" height="116" />}
          <text
            x="752"
            y="272"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10.5"
            opacity="0.65"
          >
            Pitch up · clear obstacle
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 8. Parallel Training Environments & Domain Randomization (3x3 2D Side-Profile Grid)
 * ========================================================================== */
const RANDOM_ENVS = [
  {
    id: 0,
    tilt: 'up',
    subX: 28,
    subY: 22,
    target: { x: 234, y: 40 },
    seabed: 'M 0 124 Q 70 112, 138 118 T 278 106 L 278 142 L 0 142 Z',
    rocks: [
      { x: 174, y: 78, w: 82, h: 52, v: 0 },
      { x: 222, y: 102, w: 50, h: 28, v: 2 },
    ],
  },
  {
    id: 1,
    tilt: 'flat',
    subX: 48,
    subY: 16,
    target: { x: 242, y: 78 },
    seabed: 'M 0 114 Q 82 128, 166 108 T 278 122 L 278 142 L 0 142 Z',
    rocks: [{ x: 108, y: 88, w: 72, h: 42, v: 1 }],
  },
  {
    id: 2,
    tilt: 'down',
    subX: 18,
    subY: 14,
    target: { x: 230, y: 92 },
    seabed: 'M 0 126 Q 94 102, 178 124 T 278 118 L 278 142 L 0 142 Z',
    rocks: [
      { x: 58, y: 84, w: 68, h: 46, v: 2 },
      { x: 112, y: 102, w: 52, h: 28, v: 0 },
    ],
  },
  {
    id: 3,
    tilt: 'flat',
    subX: 84,
    subY: 36,
    target: { x: 246, y: 44 },
    seabed: 'M 0 110 Q 64 98, 140 122 T 278 112 L 278 142 L 0 142 Z',
    rocks: [{ x: 10, y: 72, w: 84, h: 58, v: 0 }],
  },
  {
    id: 4,
    tilt: 'up',
    subX: 38,
    subY: 38,
    target: { x: 228, y: 34 },
    seabed: 'M 0 122 Q 78 118, 152 100 T 278 124 L 278 142 L 0 142 Z',
    rocks: [
      { x: 162, y: 72, w: 86, h: 58, v: 1 },
      { x: 132, y: 100, w: 54, h: 30, v: 2 },
    ],
  },
  {
    id: 5,
    tilt: 'down',
    subX: 54,
    subY: 12,
    target: { x: 238, y: 84 },
    seabed: 'M 0 128 Q 92 116, 170 126 T 278 104 L 278 142 L 0 142 Z',
    rocks: [{ x: 204, y: 76, w: 74, h: 54, v: 2 }],
  },
  {
    id: 6,
    tilt: 'up',
    subX: 20,
    subY: 34,
    target: { x: 236, y: 38 },
    seabed: 'M 0 118 Q 74 130, 148 112 T 278 120 L 278 142 L 0 142 Z',
    rocks: [
      { x: 126, y: 78, w: 84, h: 52, v: 0 },
      { x: 192, y: 102, w: 48, h: 28, v: 1 },
    ],
  },
  {
    id: 7,
    tilt: 'down',
    subX: 36,
    subY: 14,
    target: { x: 232, y: 94 },
    seabed: 'M 0 116 Q 68 106, 144 126 T 278 114 L 278 142 L 0 142 Z',
    rocks: [{ x: 14, y: 84, w: 72, h: 46, v: 1 }],
  },
  {
    id: 8,
    tilt: 'flat',
    subX: 66,
    subY: 26,
    target: { x: 244, y: 56 },
    seabed: 'M 0 124 Q 88 108, 168 116 T 278 126 L 278 142 L 0 142 Z',
    rocks: [
      { x: 168, y: 84, w: 78, h: 46, v: 2 },
      { x: 136, y: 104, w: 48, h: 26, v: 0 },
    ],
  },
];

export function ParallelTrainingDiagram() {
  const [hovered, setHovered] = useState(null);

  const auvFlat = useAuvDataUrl({
    width: 170,
    height: 86,
    yaw: 0,
    pitch: 0,
    tiltDeg: 0,
    dotSize: 1.5,
    surface: 'plate',
  });
  const auvUp = useAuvDataUrl({
    width: 170,
    height: 86,
    yaw: 0,
    pitch: 0,
    tiltDeg: 10,
    dotSize: 1.5,
    surface: 'plate',
  });
  const auvDown = useAuvDataUrl({
    width: 170,
    height: 86,
    yaw: 0,
    pitch: 0,
    tiltDeg: -10,
    dotSize: 1.5,
    surface: 'plate',
  });

  const sprites = { flat: auvFlat, up: auvUp, down: auvDown };
  const tileW = 278;
  const tileH = 142;
  const gap = 18;

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 468"
        role="img"
        aria-label="3 by 3 grid of nine parallel domain-randomized 2D underwater environments with side-profile UUVs navigating varied seabed terrain, obstacles, and target waypoints"
      >
        <StipplePatternDefs prefix="par" />

        {RANDOM_ENVS.map((env, idx) => {
          const row = Math.floor(idx / 3);
          const col = idx % 3;
          const x = 5 + col * (tileW + gap);
          const y = 4 + row * (tileH + gap);
          const isHovered = hovered === env.id;
          const noseX = env.subX + 148;
          const noseY =
            env.subY + (env.tilt === 'up' ? 32 : env.tilt === 'down' ? 54 : 44);

          return (
            <g
              key={env.id}
              transform={`translate(${x}, ${y})`}
              style={{
                cursor: 'pointer',
                opacity: hovered !== null && !isHovered ? 0.55 : 1,
                transition: 'opacity 0.18s ease',
              }}
              onMouseEnter={() => setHovered(env.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <defs>
                <clipPath id={`env-clip-${env.id}`}>
                  <rect x="0" y="0" width={tileW} height={tileH} rx="6" />
                </clipPath>
              </defs>

              {/* Tile surface */}
              <rect
                x="0"
                y="0"
                width={tileW}
                height={tileH}
                rx="6"
                fill="var(--plate-bg)"
                stroke={isHovered ? 'var(--accent)' : 'var(--plate-border)'}
                strokeWidth="1.1"
              />

              <g clipPath={`url(#env-clip-${env.id})`}>
                {/* Stipple-shaded seabed terrain */}
                <path
                  d={env.seabed}
                  fill="url(#par-stipple-light)"
                  stroke="currentColor"
                  strokeOpacity="0.38"
                  strokeWidth="1.05"
                />

                {/* Stipple-shaded faceted obstacle ridges */}
                {env.rocks.map((rk, ri) => (
                  <StippledRock
                    key={ri}
                    x={rk.x}
                    y={rk.y}
                    width={rk.w}
                    height={rk.h}
                    prefix="par"
                    variant={rk.v}
                  />
                ))}

                {/* Subtle ray / path toward target waypoint */}
                <line
                  x1={noseX}
                  y1={noseY}
                  x2={env.target.x}
                  y2={env.target.y}
                  stroke="var(--accent)"
                  strokeOpacity="0.32"
                  strokeWidth="1.1"
                  strokeDasharray="3 4"
                />

                {/* Target waypoint beacon */}
                <circle
                  cx={env.target.x}
                  cy={env.target.y}
                  r="8"
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity="0.36"
                  strokeWidth="1.1"
                />
                <circle
                  cx={env.target.x}
                  cy={env.target.y}
                  r="3"
                  fill="var(--accent)"
                />

                {/* Side-profile stippled AUV */}
                {sprites[env.tilt] && (
                  <image
                    href={sprites[env.tilt]}
                    x={env.subX}
                    y={env.subY}
                    width="162"
                    height="82"
                  />
                )}
              </g>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 9. Distributed Command & Control (C2) Architecture Diagram (2D)
 * ========================================================================== */
const C2_CLIENTS = [
  { id: 0, label: 'Operator 01', y: 26 },
  { id: 1, label: 'Operator 02', y: 120 },
  { id: 2, label: 'Operator 03', y: 214 },
];

export function C2ArchDiagram() {
  const [hovered, setHovered] = useState(null);
  const auvUrl = useAuvDataUrl({
    width: 190,
    height: 96,
    yaw: 0,
    pitch: 0,
    dotSize: 1.55,
    surface: 'plate',
  });

  const isHighlighted = (ids) => !hovered || ids.includes(hovered);

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 310"
        role="img"
        aria-label="Distributed C2 architecture showing Machine A running NVIDIA Omniverse simulation streaming state over WebSocket to Machine B Node.js Server, which broadcasts JSON over WebSocket to user machines running the React.js and Three.js C2 UI"
      >
        <defs>
          <marker
            id="c2-arrow"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
          </marker>
        </defs>

        {/* MACHINE A: HPC Compute Cluster (Omniverse Sim) */}
        <g
          className="arch-node"
          style={{ opacity: isHighlighted(['sim']) ? 1 : 0.38 }}
          onMouseEnter={() => setHovered('sim')}
          onMouseLeave={() => setHovered(null)}
        >
          <rect
            x="14"
            y="48"
            width="216"
            height="214"
            rx="8"
            fill="var(--plate-bg)"
            stroke={hovered === 'sim' ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth="1.1"
          />
          <text x="34" y="76" fill="var(--accent)" fontSize="12.5" fontWeight="600">
            Machine A
          </text>
          <text x="34" y="94" fill="currentColor" fontSize="10.5" opacity="0.65">
            Omniverse Compute Cluster
          </text>

          {/* Side-profile AUV + subtle seabed line */}
          <path
            d="M 32 200 Q 84 188, 134 196 T 212 192"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1.1"
          />
          {auvUrl && <image href={auvUrl} x="27" y="108" width="190" height="96" />}

          <text
            x="122"
            y="242"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10"
            opacity="0.62"
          >
            Isaac Sim · 6-DOF State
          </text>
        </g>

        {/* BUS 1: Machine A -> Machine B (WebSocket) */}
        <g
          style={{
            opacity: isHighlighted(['sim', 'server']) ? 1 : 0.25,
            transition: 'opacity 0.2s ease',
          }}
        >
          <line
            x1="230"
            y1="155"
            x2="346"
            y2="155"
            stroke="var(--accent)"
            strokeOpacity="0.3"
            strokeWidth="1.5"
            markerEnd="url(#c2-arrow)"
          />
          <line
            className="signal-flow"
            x1="230"
            y1="155"
            x2="344"
            y2="155"
            stroke="var(--accent)"
            strokeWidth="1.8"
            strokeOpacity="0.9"
          />
          <rect
            x="246"
            y="141"
            width="86"
            height="28"
            rx="14"
            fill="var(--plate-bg)"
            stroke="var(--plate-border)"
            strokeWidth="1.1"
          />
          <text
            x="289"
            y="159"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="10.5"
            fontWeight="600"
          >
            WebSocket
          </text>
          <text
            x="289"
            y="186"
            textAnchor="middle"
            fill="currentColor"
            fontSize="9.5"
            opacity="0.58"
          >
            Sim state
          </text>
        </g>

        {/* MACHINE B: Node.js Server */}
        <g
          className="arch-node"
          style={{ opacity: isHighlighted(['server']) ? 1 : 0.38 }}
          onMouseEnter={() => setHovered('server')}
          onMouseLeave={() => setHovered(null)}
        >
          <rect
            x="352"
            y="64"
            width="186"
            height="182"
            rx="8"
            fill="var(--plate-bg)"
            stroke={hovered === 'server' ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth="1.1"
          />
          <text x="372" y="92" fill="var(--accent)" fontSize="12.5" fontWeight="600">
            Machine B
          </text>
          <text x="372" y="110" fill="currentColor" fontSize="10.5" opacity="0.65">
            Node.js Server
          </text>

          {/* Clean 2D 3-blade server stack */}
          {[0, 1, 2].map((b) => {
            const by = 128 + b * 28;
            return (
              <g key={b} transform={`translate(374, ${by})`}>
                <rect
                  x="0"
                  y="0"
                  width="142"
                  height="20"
                  rx="4"
                  fill="var(--accent)"
                  fillOpacity="0.06"
                  stroke="var(--plate-border)"
                  strokeWidth="1"
                />
                <circle cx="12" cy="10" r="2.6" fill="var(--accent)" />
                <line
                  x1="24"
                  y1="10"
                  x2="96"
                  y2="10"
                  stroke="currentColor"
                  strokeOpacity="0.3"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <circle cx="128" cy="10" r="2" fill="var(--accent)" fillOpacity="0.45" />
              </g>
            );
          })}

          <text
            x="445"
            y="230"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10"
            opacity="0.62"
          >
            State relay &amp; fan-out
          </text>
        </g>

        {/* BUS 2: Machine B -> Client Fan-out (WebSocket JSON) */}
        <g
          style={{
            opacity: isHighlighted(['server', 'clients']) ? 1 : 0.25,
            transition: 'opacity 0.2s ease',
          }}
        >
          {[62, 155, 248].map((cy, ci) => {
            const pathD =
              ci === 1
                ? `M 538 155 L 660 155`
                : `M 538 155 L 598 155 Q 608 155 608 ${cy < 155 ? 145 : 165} L 608 ${
                    cy < 155 ? cy + 10 : cy - 10
                  } Q 608 ${cy} 618 ${cy} L 660 ${cy}`;
            return (
              <g key={ci}>
                <path
                  d={pathD}
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity="0.3"
                  strokeWidth="1.4"
                  markerEnd="url(#c2-arrow)"
                />
                <path
                  className="signal-flow-slow"
                  d={pathD}
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity="0.88"
                  strokeWidth="1.65"
                />
              </g>
            );
          })}

          <rect
            x="556"
            y="141"
            width="92"
            height="28"
            rx="14"
            fill="var(--plate-bg)"
            stroke="var(--plate-border)"
            strokeWidth="1.1"
          />
          <text
            x="602"
            y="159"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="10.5"
            fontWeight="600"
          >
            WS · JSON
          </text>
        </g>

        {/* OPERATOR CLIENTS: User Machines running React.js + Three.js C2 */}
        <g
          className="arch-node"
          style={{ opacity: isHighlighted(['clients']) ? 1 : 0.38 }}
          onMouseEnter={() => setHovered('clients')}
          onMouseLeave={() => setHovered(null)}
        >
          {C2_CLIENTS.map((c) => (
            <g key={c.id} transform={`translate(666, ${c.y})`}>
              <rect
                x="0"
                y="0"
                width="200"
                height="72"
                rx="8"
                fill="var(--plate-bg)"
                stroke={hovered === 'clients' ? 'var(--accent)' : 'var(--plate-border)'}
                strokeWidth="1.1"
              />
              {/* Clean 2D monitor icon */}
              <g transform="translate(18, 17)" stroke="var(--accent)" fill="none" strokeWidth="1.25">
                <rect x="0" y="0" width="34" height="24" rx="3" fill="var(--accent)" fillOpacity="0.06" />
                <line x1="17" y1="24" x2="17" y2="31" />
                <line x1="9" y1="31" x2="25" y2="31" strokeLinecap="round" />
                {/* Tiny live viewport trace */}
                <polyline
                  points="5,15 12,10 19,14 29,8"
                  strokeOpacity="0.7"
                  strokeWidth="1"
                />
              </g>

              <text x="66" y="32" fill="var(--accent)" fontSize="12" fontWeight="600">
                {c.label}
              </text>
              <text x="66" y="50" fill="currentColor" fontSize="10.5" opacity="0.68">
                React.js · Three.js
              </text>
            </g>
          ))}
        </g>
      </svg>
    </figure>
  );
}
