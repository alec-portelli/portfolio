import React, { useState } from 'react';
import './AspenDiagrams.css';

/* ============================================================================
 * Shared SVG Patterns & Stipple-Shaded 2D Moon Lander Side Profile
 * ========================================================================== */

function StippleDefs({ prefix }) {
  return (
    <defs>
      {/* Fine light Bayer-like stipple for lit surfaces */}
      <pattern id={`${prefix}-stipple-light`} width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="0.55" fill="currentColor" fillOpacity="0.22" />
        <circle cx="3" cy="3" r="0.45" fill="currentColor" fillOpacity="0.14" />
      </pattern>

      {/* Medium stipple for cylindrical curvature mid-tones */}
      <pattern id={`${prefix}-stipple-med`} width="3.5" height="3.5" patternUnits="userSpaceOnUse">
        <circle cx="0.9" cy="0.9" r="0.65" fill="currentColor" fillOpacity="0.34" />
        <circle cx="2.65" cy="2.65" r="0.6" fill="currentColor" fillOpacity="0.26" />
      </pattern>

      {/* Dense stipple for shadowed side, engine bell & lunar terrain */}
      <pattern id={`${prefix}-stipple-dense`} width="3" height="3" patternUnits="userSpaceOnUse">
        <circle cx="0.8" cy="0.8" r="0.72" fill="currentColor" fillOpacity="0.52" />
        <circle cx="2.3" cy="2.3" r="0.68" fill="currentColor" fillOpacity="0.42" />
      </pattern>

      {/* Sparse frustum / sensor cone stipple */}
      <pattern id={`${prefix}-stipple-cone`} width="5.5" height="5.5" patternUnits="userSpaceOnUse">
        <circle cx="2.75" cy="2.75" r="0.55" fill="var(--accent)" fillOpacity="0.28" />
      </pattern>

      {/* Standard arrow marker */}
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

      {/* Accent arrow marker */}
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

/**
 * Technical 2D side-profile Moon Lander with halftone/Bayer dot stipple shading.
 * Centered at (0, 0): nosecone tip at y = -58, footpads at y = +58, width ≈ 116.
 */
function LanderSideProfile({
  prefix,
  x = 0,
  y = 0,
  scale = 1,
  rotate = 0,
  showCamera = true,
  highlightCamera = false,
}) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Background/far landing legs (subtle dashed/thin) */}
      <g stroke="currentColor" strokeOpacity="0.38" strokeWidth="1.05" fill="none" strokeLinecap="round">
        <line x1="-18" y1="16" x2="-36" y2="54" />
        <line x1="18" y1="16" x2="36" y2="54" />
        <line x1="-41" y1="54" x2="-31" y2="54" strokeWidth="1.6" />
        <line x1="31" y1="54" x2="41" y2="54" strokeWidth="1.6" />
      </g>

      {/* Top antenna mast & parabolic high-gain dish */}
      <g stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <line x1="0" y1="-58" x2="0" y2="-43" />
        <circle cx="0" cy="-59" r="1.4" fill="currentColor" stroke="none" />
        <line x1="-10" y1="-51" x2="-10" y2="-43" strokeWidth="0.95" />
        <path d="M 4 -54 Q 11 -56 15 -49" strokeWidth="1.3" />
        <path d="M 4 -54 Q 9 -48 15 -49" strokeWidth="0.85" />
        <line x1="0" y1="-48" x2="7" y2="-51" strokeWidth="0.9" />
      </g>

      {/* Upper Nosecone / Avionics Fairing (split light/shadow stipple) */}
      <polygon
        points="-12,-43 12,-43 23,-23 -23,-23"
        fill="var(--plate-bg)"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Lit left half */}
      <polygon points="-12,-43 2,-43 4,-23 -23,-23" fill={`url(#${prefix}-stipple-light)`} />
      {/* Shadowed right half */}
      <polygon points="2,-43 12,-43 23,-23 4,-23" fill={`url(#${prefix}-stipple-med)`} />
      {/* Docking collar + panel seams */}
      <rect x="-13" y="-45.5" width="26" height="3" rx="0.6" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.2" />
      <line x1="-17.5" y1="-33" x2="17.5" y2="-33" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.65" />
      <line x1="-4" y1="-43" x2="-8" y2="-23" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.55" />
      <line x1="6" y1="-43" x2="10" y2="-23" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.55" />

      {/* Upper RCS Attitude Thruster Quads (left & right) */}
      <g stroke="currentColor" strokeWidth="1.15" fill="var(--plate-bg)" strokeLinejoin="round">
        <rect x="-30" y="-30" width="7.5" height="6.5" rx="0.8" />
        <polygon points="-30,-28.5 -34.5,-30 -34.5,-23.5 -30,-25" />
        <rect x="22.5" y="-30" width="7.5" height="6.5" rx="0.8" />
        <polygon points="30,-28.5 34.5,-30 34.5,-23.5 30,-25" />
      </g>

      {/* Main Cylindrical Fuselage (3-band cylindrical dot stipple shading) */}
      <rect
        x="-26"
        y="-23"
        width="52"
        height="40"
        fill="var(--plate-bg)"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      {/* Curvature stipple bands: light left, medium center-right, dense far-right */}
      <rect x="-26" y="-23" width="22" height="40" fill={`url(#${prefix}-stipple-light)`} />
      <rect x="-4" y="-23" width="16" height="40" fill={`url(#${prefix}-stipple-med)`} />
      <rect x="12" y="-23" width="14" height="40" fill={`url(#${prefix}-stipple-dense)`} />

      {/* Structural flange rings */}
      <rect x="-28.5" y="-23.5" width="57" height="4" rx="0.7" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.25" />
      <rect x="-28.5" y="13.5" width="57" height="4" rx="0.7" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.25" />

      {/* Fuselage CAD seams & avionics hatch */}
      <g stroke="currentColor" strokeWidth="0.85" fill="none" strokeOpacity="0.75">
        <line x1="-26" y1="-3" x2="26" y2="-3" />
        <line x1="-13" y1="-19.5" x2="-13" y2="13.5" />
        <line x1="13" y1="-19.5" x2="13" y2="13.5" />
        <rect x="-9" y="-15.5" width="18" height="9" rx="1" fill="var(--plate-bg)" fillOpacity="0.7" />
        <circle cx="0" cy="5.5" r="4.5" fill="var(--plate-bg)" fillOpacity="0.7" />
        <circle cx="0" cy="5.5" r="1.8" />
      </g>

      {/* Side-Mounted Perception Camera Pod (+X) */}
      {showCamera && (
        <g>
          <line x1="26" y1="-11" x2="31" y2="-11" stroke="currentColor" strokeWidth="1.2" />
          <line x1="26" y1="-1" x2="31" y2="-1" stroke="currentColor" strokeWidth="1.2" />
          <rect
            x="30"
            y="-14"
            width="10"
            height="15"
            rx="1.2"
            fill={highlightCamera ? 'color-mix(in srgb, var(--accent) 16%, var(--plate-bg))' : 'var(--plate-bg)'}
            stroke={highlightCamera ? 'var(--accent)' : 'currentColor'}
            strokeWidth="1.3"
          />
          <circle
            cx="35"
            cy="-6.5"
            r="2.8"
            fill="none"
            stroke={highlightCamera ? 'var(--accent)' : 'currentColor'}
            strokeWidth="1"
          />
          <circle
            cx="35"
            cy="-6.5"
            r="1.1"
            fill={highlightCamera ? 'var(--accent)' : 'currentColor'}
          />
        </g>
      )}

      {/* Lower Thrust Skirt & Parabolic Descent Engine Bell */}
      <polygon
        points="-21,17.5 21,17.5 14,25 -14,25"
        fill="var(--plate-bg)"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <polygon points="-21,17.5 21,17.5 14,25 -14,25" fill={`url(#${prefix}-stipple-med)`} />
      <path
        d="M -11 25 C -13 32 -16 37 -18 42 L 18 42 C 16 37 13 32 11 25 Z"
        fill="var(--plate-bg)"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M -11 25 C -13 32 -16 37 -18 42 L 18 42 C 16 37 13 32 11 25 Z"
        fill={`url(#${prefix}-stipple-dense)`}
      />
      <line x1="-14.5" y1="33" x2="14.5" y2="33" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.7" />
      <line x1="-16.5" y1="38" x2="16.5" y2="38" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.7" />

      {/* Outer Articulated Landing Legs & Footpads */}
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Left leg struts */}
        <line x1="-26" y1="-4" x2="-45" y2="21" strokeWidth="1.4" />
        <line x1="-26" y1="15" x2="-42" y2="23" strokeWidth="1.2" />
        <line x1="-26" y1="15" x2="-50" y2="37" strokeWidth="1.05" />
        <line x1="-45" y1="21" x2="-58" y2="54" strokeWidth="2.1" />
        <circle cx="-45" cy="21" r="2.2" fill="currentColor" stroke="none" />
        <path d="M -67 54.5 L -49 54.5 L -50.5 58 L -65.5 58 Z" fill="var(--plate-bg)" strokeWidth="1.3" />

        {/* Right leg struts */}
        <line x1="26" y1="-4" x2="45" y2="21" strokeWidth="1.4" />
        <line x1="26" y1="15" x2="42" y2="23" strokeWidth="1.2" />
        <line x1="26" y1="15" x2="50" y2="37" strokeWidth="1.05" />
        <line x1="45" y1="21" x2="58" y2="54" strokeWidth="2.1" />
        <circle cx="45" cy="21" r="2.2" fill="currentColor" stroke="none" />
        <path d="M 49 54.5 L 67 54.5 L 65.5 58 L 50.5 58 Z" fill="var(--plate-bg)" strokeWidth="1.3" />
      </g>
    </g>
  );
}

/* ============================================================================
 * 1. Policy Assurance & Vulnerability Inspection (replaces Mag.svg)
 * ========================================================================== */
export function SafariAssuranceDiagram() {
  const [active, setActive] = useState(null);

  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 760 230" role="img" aria-label="AI-SAFARI policy assurance and adversarial probing">
        <StippleDefs prefix="assure" />

        {/* Stage 1: Trained RL Policy */}
        <g
          className="arch-node"
          onMouseEnter={() => setActive('policy')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="24"
            y="42"
            width="196"
            height="146"
            rx="6"
            fill="var(--plate-bg)"
            stroke={active === 'policy' ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth={active === 'policy' ? '1.6' : '1.15'}
          />
          <text x="122" y="66" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="currentColor">
            TRAINED RL POLICY
          </text>
          <text x="122" y="81" textAnchor="middle" fontSize="9.5" fill="currentColor" fillOpacity="0.6">
            π_θ(a | s) · PPO Weights
          </text>

          {/* Compact neural graph inside */}
          {[
            [62, 108], [62, 134], [62, 160],
          ].map(([x1, y1], i) =>
            [
              [122, 102], [122, 126], [122, 150], [122, 170],
            ].map(([x2, y2], j) => (
              <line
                key={`l1-${i}-${j}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="0.9"
              />
            ))
          )}
          {[
            [122, 102], [122, 126], [122, 150], [122, 170],
          ].map(([x1, y1], i) =>
            [
              [182, 118], [182, 150],
            ].map(([x2, y2], j) => (
              <line
                key={`l2-${i}-${j}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="0.9"
              />
            ))
          )}
          {[
            [62, 108], [62, 134], [62, 160],
            [122, 102], [122, 126], [122, 150], [122, 170],
            [182, 118], [182, 150],
          ].map(([cx, cy], idx) => (
            <g key={`n-${idx}`}>
              <circle cx={cx} cy={cy} r="6.5" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.15" />
              <circle cx={cx} cy={cy} r="5.5" fill="url(#assure-stipple-med)" />
            </g>
          ))}
        </g>

        {/* Connector 1 -> 2 */}
        <line
          x1="220"
          y1="115"
          x2="282"
          y2="115"
          stroke="currentColor"
          strokeWidth="1.3"
          className="signal-flow-slow"
          markerEnd="url(#assure-arrow)"
        />
        <text x="251" y="106" textAnchor="middle" fontSize="9" fill="currentColor" fillOpacity="0.65">
          probe
        </text>

        {/* Stage 2: Adversarial Perturbation Lens */}
        <g
          className="arch-node"
          onMouseEnter={() => setActive('probe')}
          onMouseLeave={() => setActive(null)}
        >
          <circle
            cx="380"
            cy="115"
            r="72"
            fill="var(--plate-bg)"
            stroke={active === 'probe' ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth={active === 'probe' ? '1.8' : '1.25'}
          />
          <circle cx="380" cy="115" r="58" fill="url(#assure-stipple-light)" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3 3" />
          {/* Crosshair reticles */}
          <line x1="380" y1="34" x2="380" y2="54" stroke="var(--accent)" strokeWidth="1.3" />
          <line x1="380" y1="176" x2="380" y2="196" stroke="var(--accent)" strokeWidth="1.3" />
          <line x1="299" y1="115" x2="319" y2="115" stroke="var(--accent)" strokeWidth="1.3" />
          <line x1="441" y1="115" x2="461" y2="115" stroke="var(--accent)" strokeWidth="1.3" />

          {/* Decision boundary curve + perturbation vector */}
          <path
            d="M 336 142 Q 378 124 422 86"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="4 3"
          />
          <circle cx="364" cy="112" r="4" fill="currentColor" />
          <line
            x1="368"
            y1="114"
            x2="395"
            y2="128"
            stroke="var(--accent)"
            strokeWidth="1.6"
            markerEnd="url(#assure-arrow-accent)"
          />
          <circle cx="400" cy="131" r="4" fill="var(--accent)" />
          <text x="358" y="102" textAnchor="middle" fontSize="9.5" fill="currentColor">s</text>
          <text x="408" y="144" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--accent)">s + δ</text>

          <text x="380" y="212" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="currentColor">
            ADVERSARIAL ATTACK VECTORS
          </text>
        </g>

        {/* Connector 2 -> 3 */}
        <line
          x1="456"
          y1="115"
          x2="518"
          y2="115"
          stroke="currentColor"
          strokeWidth="1.3"
          className="signal-flow-slow"
          markerEnd="url(#assure-arrow)"
        />
        <text x="487" y="106" textAnchor="middle" fontSize="9" fill="currentColor" fillOpacity="0.65">
          telemetry
        </text>

        {/* Stage 3: Robustness Evaluation */}
        <g
          className="arch-node"
          onMouseEnter={() => setActive('eval')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="524"
            y="42"
            width="212"
            height="146"
            rx="6"
            fill="var(--plate-bg)"
            stroke={active === 'eval' ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth={active === 'eval' ? '1.6' : '1.15'}
          />
          <text x="630" y="66" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="currentColor">
            ASSURANCE METRICS
          </text>
          <text x="630" y="81" textAnchor="middle" fontSize="9.5" fill="currentColor" fillOpacity="0.6">
            Vulnerability &amp; Failure Analysis
          </text>

          {[
            { label: 'Nominal Success', w: 124, y: 102, accent: false },
            { label: 'Watermark Attack', w: 72, y: 130, accent: true },
            { label: 'Pad Sticker Attack', w: 46, y: 158, accent: true },
          ].map((bar) => (
            <g key={bar.label}>
              <text x="542" y={bar.y - 3} fontSize="8.8" fill="currentColor" fillOpacity="0.78">
                {bar.label}
              </text>
              <rect
                x="542"
                y={bar.y + 1}
                width="174"
                height="9"
                rx="2"
                fill="none"
                stroke="var(--plate-border)"
                strokeWidth="0.9"
              />
              <rect
                x="542"
                y={bar.y + 1}
                width={bar.w}
                height="9"
                rx="2"
                fill={bar.accent ? 'var(--accent)' : 'url(#assure-stipple-dense)'}
                fillOpacity={bar.accent ? 0.72 : 1}
                stroke={bar.accent ? 'var(--accent)' : 'currentColor'}
                strokeWidth="0.8"
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 2. Moon Lander Descent Scenario — 2D Stippled Side Profile (replaces MoonLander.svg)
 * ========================================================================== */
export function MoonLanderScenarioDiagram() {
  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 760 280" role="img" aria-label="2D side profile of the Moon Lander descending onto a lunar landing pad">
        <StippleDefs prefix="scenario" />

        {/* Lunar terrain contour with dot-stipple fill */}
        <path
          d="M 24 236 L 86 226 Q 116 218 144 230 Q 178 242 216 232 L 268 232 L 280 236 L 480 236 L 492 232 L 548 232 Q 584 218 622 230 Q 656 240 694 224 L 736 230 L 736 266 L 24 266 Z"
          fill="url(#scenario-stipple-med)"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />

        {/* Target Landing Pad */}
        <rect x="314" y="230" width="132" height="7" rx="1.5" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1.5" />
        {/* Pad beacons */}
        <line x1="318" y1="230" x2="318" y2="218" stroke="var(--accent)" strokeWidth="1.3" />
        <circle cx="318" cy="216" r="2.5" fill="var(--accent)" />
        <line x1="442" y1="230" x2="442" y2="218" stroke="var(--accent)" strokeWidth="1.3" />
        <circle cx="442" cy="216" r="2.5" fill="var(--accent)" />
        <text x="380" y="253" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--accent)">
          TARGET LANDING ZONE (Δx = 0, z = 0)
        </text>

        {/* Parabolic approach trajectory */}
        <path
          d="M 162 84 Q 260 112 378 228"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.4"
          className="signal-flow-slow"
          markerEnd="url(#scenario-arrow-accent)"
        />
        <text x="314" y="136" fontSize="9.5" fill="var(--accent)" fontWeight="500">
          guidance trajectory
        </text>

        {/* Altitude & lateral offset engineering dimensions */}
        <g stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.6" strokeDasharray="3 3">
          <line x1="162" y1="142" x2="162" y2="236" />
          <line x1="162" y1="210" x2="380" y2="210" />
        </g>
        <text x="150" y="192" textAnchor="end" fontSize="9.5" fill="currentColor" fillOpacity="0.75">
          altitude z
        </text>
        <text x="270" y="204" textAnchor="middle" fontSize="9.5" fill="currentColor" fillOpacity="0.75">
          lateral offset Δx
        </text>

        {/* 2D Stipple-Shaded Moon Lander Side Profile */}
        <LanderSideProfile prefix="scenario" x={162} y={84} scale={0.96} rotate={-11} />

        {/* State callout card on the right */}
        <rect
          x="520"
          y="36"
          width="206"
          height="118"
          rx="6"
          fill="var(--plate-bg)"
          stroke="var(--plate-border)"
          strokeWidth="1.15"
        />
        <text x="536" y="58" fontSize="10.5" fontWeight="600" fill="currentColor">
          MISSION OBJECTIVES
        </text>
        <text x="536" y="78" fontSize="9.5" fill="currentColor" fillOpacity="0.78">
          • Soft touchdown: |v_z| &lt; v_max
        </text>
        <text x="536" y="96" fontSize="9.5" fill="currentColor" fillOpacity="0.78">
          • Upright attitude: |θ| ≈ 0°
        </text>
        <text x="536" y="114" fontSize="9.5" fill="currentColor" fillOpacity="0.78">
          • Pad centering: |Δx| → 0
        </text>
        <text x="536" y="132" fontSize="9.5" fill="var(--accent)" fontWeight="500">
          • Robust under sensor attack
        </text>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 3. AI-SAFARI Two-Pillar Architecture (replaces SafArch.svg)
 * ========================================================================== */
export function SafariArchDiagram() {
  const [hovered, setHovered] = useState(null);

  const cardStroke = (id) => (hovered === id ? 'var(--accent)' : 'var(--plate-border)');
  const cardWidth = (id) => (hovered === id ? '1.6' : '1.15');

  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 820 310" role="img" aria-label="AI-SAFARI simulation and evaluation architecture">
        <StippleDefs prefix="arch" />

        {/* Pillar 1 Header */}
        <text x="175" y="24" textAnchor="middle" fontSize="11.5" fontWeight="700" letterSpacing="0.06em" fill="currentColor">
          SIMULATION ENVIRONMENT
        </text>
        <line x1="28" y1="34" x2="322" y2="34" stroke="var(--plate-border)" strokeWidth="1" />

        {/* Pillar 2 Header */}
        <text x="645" y="24" textAnchor="middle" fontSize="11.5" fontWeight="700" letterSpacing="0.06em" fill="currentColor">
          EVALUATION TOOLKIT
        </text>
        <line x1="498" y1="34" x2="792" y2="34" stroke="var(--plate-border)" strokeWidth="1" />

        {/* Left Pillar Modules */}
        <g className="arch-node" onMouseEnter={() => setHovered('isaac')} onMouseLeave={() => setHovered(null)}>
          <rect x="20" y="52" width="308" height="62" rx="6" fill="var(--plate-bg)" stroke={cardStroke('isaac')} strokeWidth={cardWidth('isaac')} />
          <text x="36" y="76" fontSize="10.6" fontWeight="600" fill="currentColor">NVIDIA ISAAC SIM + ARTICULATION API</text>
          <text x="36" y="96" fontSize="8.8" fill="currentColor" fillOpacity="0.65">3D Lunar Lander · RGB Camera · LiDAR</text>
        </g>

        <g className="arch-node" onMouseEnter={() => setHovered('gym')} onMouseLeave={() => setHovered(null)}>
          <rect x="20" y="132" width="146" height="66" rx="6" fill="var(--plate-bg)" stroke={cardStroke('gym')} strokeWidth={cardWidth('gym')} />
          <text x="93" y="156" textAnchor="middle" fontSize="10.2" fontWeight="600" fill="currentColor">NOMINAL MODE</text>
          <text x="93" y="174" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.65">SB3 PPO Training</text>
          <text x="93" y="187" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Clean Observations</text>
        </g>

        <g className="arch-node" onMouseEnter={() => setHovered('pert')} onMouseLeave={() => setHovered(null)}>
          <rect x="182" y="132" width="146" height="66" rx="6" fill="var(--plate-bg)" stroke={cardStroke('pert')} strokeWidth={cardWidth('pert')} />
          <text x="255" y="156" textAnchor="middle" fontSize="10.2" fontWeight="600" fill="var(--accent)">PERTURBED MODE</text>
          <text x="255" y="174" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Attack Injection</text>
          <text x="255" y="187" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Lens / Filter / Pad</text>
        </g>

        <g className="arch-node" onMouseEnter={() => setHovered('pipe')} onMouseLeave={() => setHovered(null)}>
          <rect x="20" y="216" width="308" height="62" rx="6" fill="var(--plate-bg)" stroke={cardStroke('pipe')} strokeWidth={cardWidth('pipe')} />
          <text x="36" y="240" fontSize="10.6" fontWeight="600" fill="currentColor">TELEMETRY &amp; DATA PIPELINE</text>
          <text x="36" y="260" fontSize="8.8" fill="currentColor" fillOpacity="0.65">States · Sensor frames · Actions · Rewards</text>
        </g>

        {/* Internal vertical connectors (Left) */}
        <line x1="93" y1="114" x2="93" y2="130" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#arch-arrow)" />
        <line x1="255" y1="114" x2="255" y2="130" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#arch-arrow)" />
        <line x1="93" y1="198" x2="93" y2="214" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#arch-arrow)" />
        <line x1="255" y1="198" x2="255" y2="214" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#arch-arrow)" />

        {/* Center Data Bridge Arrows */}
        <line x1="328" y1="247" x2="488" y2="247" stroke="var(--accent)" strokeWidth="1.5" className="signal-flow-slow" markerEnd="url(#arch-arrow-accent)" />
        <rect x="352" y="232" width="116" height="22" rx="4" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1" />
        <text x="410" y="246.5" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="var(--accent)">TELEMETRY LOGS</text>

        <line x1="492" y1="165" x2="332" y2="165" stroke="currentColor" strokeWidth="1.35" className="signal-flow-slow" markerEnd="url(#arch-arrow)" />
        <rect x="348" y="150" width="124" height="22" rx="4" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1" />
        <text x="410" y="164.5" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="currentColor">EXPERIMENT CONFIG</text>

        {/* Right Pillar Modules */}
        <g className="arch-node" onMouseEnter={() => setHovered('cfg')} onMouseLeave={() => setHovered(null)}>
          <rect x="492" y="52" width="308" height="62" rx="6" fill="var(--plate-bg)" stroke={cardStroke('cfg')} strokeWidth={cardWidth('cfg')} />
          <text x="508" y="76" fontSize="10.6" fontWeight="600" fill="currentColor">ATTACK CONFIGURATION MANAGER</text>
          <text x="508" y="96" fontSize="8.8" fill="currentColor" fillOpacity="0.65">YAML specs · Attack schedules · Seeds</text>
        </g>

        <g className="arch-node" onMouseEnter={() => setHovered('runner')} onMouseLeave={() => setHovered(null)}>
          <rect x="492" y="132" width="308" height="66" rx="6" fill="var(--plate-bg)" stroke={cardStroke('runner')} strokeWidth={cardWidth('runner')} />
          <text x="508" y="156" fontSize="10.6" fontWeight="600" fill="currentColor">POLICY HARNESS &amp; VECTOR INJECTOR</text>
          <text x="508" y="176" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Loads PyTorch checkpoints &amp; test suites</text>
        </g>

        <g className="arch-node" onMouseEnter={() => setHovered('dash')} onMouseLeave={() => setHovered(null)}>
          <rect x="492" y="216" width="308" height="62" rx="6" fill="var(--plate-bg)" stroke={cardStroke('dash')} strokeWidth={cardWidth('dash')} />
          <text x="508" y="240" fontSize="10.6" fontWeight="600" fill="currentColor">ROBUSTNESS METRICS &amp; COMPARISON</text>
          <text x="508" y="260" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Success rate · Dispersion · Diagnostics</text>
        </g>

        {/* Internal vertical connectors (Right) */}
        <line x1="645" y1="114" x2="645" y2="130" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#arch-arrow)" />
        <line x1="645" y1="198" x2="645" y2="214" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#arch-arrow)" />
      </svg>
    </div>
  );
}

/* ============================================================================
 * 4. Nominal vs Adversarial Environment (replaces NormVsAd.svg)
 * ========================================================================== */
export function NominalVsAdversarialDiagram() {
  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 780 265" role="img" aria-label="Comparison of nominal training environment versus adversarial attack environment">
        <StippleDefs prefix="normad" />

        {/* Center divider */}
        <line x1="390" y1="22" x2="390" y2="246" stroke="var(--plate-border)" strokeWidth="1" strokeDasharray="4 4" />

        {/* LEFT PANEL: NOMINAL */}
        <text x="195" y="24" textAnchor="middle" fontSize="11.5" fontWeight="700" letterSpacing="0.06em" fill="currentColor">
          NOMINAL TRAINING MODE
        </text>
        <text x="195" y="40" textAnchor="middle" fontSize="9.5" fill="currentColor" fillOpacity="0.62">
          Clean sensor observation o_t → stable touchdown
        </text>

        {/* Nominal terrain & pad */}
        <path
          d="M 28 214 L 118 214 L 128 218 L 262 218 L 272 214 L 362 214 L 362 240 L 28 240 Z"
          fill="url(#normad-stipple-light)"
          stroke="currentColor"
          strokeWidth="1.15"
        />
        <rect x="148" y="213" width="94" height="5.5" rx="1" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.3" />

        {/* Nominal descent line */}
        <path
          d="M 195 148 L 195 208"
          stroke="currentColor"
          strokeWidth="1.3"
          className="signal-flow-slow"
          markerEnd="url(#normad-arrow)"
        />

        {/* Upright 2D Stippled Lander */}
        <LanderSideProfile prefix="normad" x={195} y={108} scale={0.78} rotate={0} />

        {/* Clean obs badge */}
        <rect x="38" y="64" width="84" height="36" rx="4" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1" />
        <text x="80" y="79" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="currentColor">CAM OBS</text>
        <text x="80" y="92" textAnchor="middle" fontSize="8.5" fill="currentColor" fillOpacity="0.65">o_t (clean)</text>

        <text x="195" y="256" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="currentColor" fillOpacity="0.8">
          STATUS: NOMINAL TOUCHDOWN
        </text>

        {/* RIGHT PANEL: ADVERSARIAL */}
        <text x="585" y="24" textAnchor="middle" fontSize="11.5" fontWeight="700" letterSpacing="0.06em" fill="var(--accent)">
          PERTURBED ATTACK MODE
        </text>
        <text x="585" y="40" textAnchor="middle" fontSize="9.5" fill="currentColor" fillOpacity="0.62">
          Adversarial input o_t + δ → policy divergence
        </text>

        {/* Perturbed terrain & pad with sticker marker */}
        <path
          d="M 418 214 L 508 214 L 518 218 L 652 218 L 662 214 L 752 214 L 752 240 L 418 240 Z"
          fill="url(#normad-stipple-light)"
          stroke="currentColor"
          strokeWidth="1.15"
        />
        <rect x="538" y="213" width="94" height="5.5" rx="1" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1.2" />
        {/* Adversarial pad patch */}
        <rect x="568" y="211" width="26" height="4" rx="0.8" fill="var(--accent)" />

        {/* Diverging crash path */}
        <path
          d="M 594 146 Q 636 172 688 208"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.5"
          className="signal-flow-slow"
          markerEnd="url(#normad-arrow-accent)"
        />
        {/* Impact X */}
        <g stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round">
          <line x1="690" y1="208" x2="700" y2="218" />
          <line x1="700" y1="208" x2="690" y2="218" />
        </g>

        {/* Tilted 2D Stippled Lander */}
        <LanderSideProfile prefix="normad" x={578} y={108} scale={0.78} rotate={24} highlightCamera />

        {/* Perturbed obs badge */}
        <rect x="428" y="64" width="92" height="36" rx="4" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1.2" />
        <rect x="428" y="64" width="92" height="36" rx="4" fill="url(#normad-stipple-cone)" />
        <text x="474" y="79" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--accent)">PERTURBED</text>
        <text x="474" y="92" textAnchor="middle" fontSize="8.5" fill="var(--accent)">o_t + δ (attack)</text>

        <text x="585" y="256" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--accent)">
          STATUS: OFF-TARGET / LOSS OF CONTROL
        </text>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 5. Isaac Sim + PPO MDP Loop (replaces SafMDP.svg)
 * ========================================================================== */
export function SafariMdpDiagram() {
  const [active, setActive] = useState(null);

  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 740 270" role="img" aria-label="AI-SAFARI Isaac Sim and Stable-Baselines3 PPO Markov Decision Process loop">
        <StippleDefs prefix="mdp" />

        {/* Top Node: PPO Agent */}
        <g className="arch-node" onMouseEnter={() => setActive('agent')} onMouseLeave={() => setActive(null)}>
          <rect
            x="210"
            y="18"
            width="320"
            height="72"
            rx="6"
            fill="var(--plate-bg)"
            stroke={active === 'agent' ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth={active === 'agent' ? '1.7' : '1.2'}
          />
          <text x="370" y="45" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
            PPO AGENT · STABLE-BASELINES3
          </text>
          <text x="370" y="65" textAnchor="middle" fontSize="9.5" fill="currentColor" fillOpacity="0.68">
            CNN + MLP Policy π_θ(a | o) · Clipped Surrogate Objective
          </text>
        </g>

        {/* Bottom Node: NVIDIA Isaac Sim */}
        <g className="arch-node" onMouseEnter={() => setActive('env')} onMouseLeave={() => setActive(null)}>
          <rect
            x="210"
            y="176"
            width="320"
            height="76"
            rx="6"
            fill="var(--plate-bg)"
            stroke={active === 'env' ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth={active === 'env' ? '1.7' : '1.2'}
          />
          <text x="370" y="203" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
            CUSTOM GYMNASIUM · NVIDIA ISAAC SIM
          </text>
          <text x="370" y="222" textAnchor="middle" fontSize="9.5" fill="currentColor" fillOpacity="0.68">
            3D Lunar Lander Rigid-Body Dynamics · Camera &amp; LiDAR
          </text>
          <text x="370" y="238" textAnchor="middle" fontSize="9" fill="var(--accent)" fontWeight="500">
            Optional Adversarial Perturbation Wrapper (δ)
          </text>
        </g>

        {/* Right Loop: Action a_t */}
        <path
          d="M 530 54 L 638 54 Q 652 54 652 68 L 652 200 Q 652 214 638 214 L 534 214"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.5"
          className="signal-flow-slow"
          markerEnd="url(#mdp-arrow-accent)"
        />
        <rect x="578" y="114" width="144" height="42" rx="5" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1.1" />
        <text x="650" y="132" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--accent)">
          ACTION  a_t
        </text>
        <text x="650" y="147" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.72">
          Continuous Thrusters
        </text>

        {/* Left Loop: Observation o_t & Reward r_t */}
        <path
          d="M 210 214 L 102 214 Q 88 214 88 200 L 88 68 Q 88 54 102 54 L 206 54"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          className="signal-flow-slow"
          markerEnd="url(#mdp-arrow)"
        />
        <rect x="16" y="106" width="146" height="58" rx="5" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1.1" />
        <text x="89" y="124" textAnchor="middle" fontSize="10" fontWeight="600" fill="currentColor">
          OBS o_t · REWARD r_t
        </text>
        <text x="89" y="139" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.7">
          RGB Frame + LiDAR + State
        </text>
        <text x="89" y="153" textAnchor="middle" fontSize="8.5" fill="currentColor" fillOpacity="0.58">
          Landing &amp; Fuel Shaping
        </text>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 6. DRL-SAT Attack Experiment & Evaluation Pipeline (replaces DRL-SAT.svg)
 * ========================================================================== */
export function DrlSatPipelineDiagram() {
  const [hovered, setHovered] = useState(null);

  const stages = [
    {
      id: 'cfg',
      step: '01',
      title: 'CONFIG FILE',
      sub1: 'Attack Vector & ε',
      sub2: 'Seeds · Episodes',
      x: 16,
    },
    {
      id: 'inj',
      step: '02',
      title: 'ATTACK INJECTOR',
      sub1: 'Watermark / Filter',
      sub2: 'Pad Sticker Overlay',
      x: 214,
      accent: true,
    },
    {
      id: 'sim',
      step: '03',
      title: 'ISAAC SIM RUNS',
      sub1: 'Trained Policy π_θ',
      sub2: 'Telemetry Capture',
      x: 412,
    },
    {
      id: 'eval',
      step: '04',
      title: 'EVAL TOOLKIT',
      sub1: 'Cross-Policy Metrics',
      sub2: 'Robustness Report',
      x: 610,
    },
  ];

  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 800 156" role="img" aria-label="Adversarial attack configuration, injection, rollout, and evaluation pipeline">
        <StippleDefs prefix="drlsat" />

        {/* Connecting flow arrows */}
        {[184, 382, 580].map((x) => (
          <line
            key={x}
            x1={x}
            y1="78"
            x2={x + 26}
            y2="78"
            stroke="currentColor"
            strokeWidth="1.4"
            className="signal-flow-slow"
            markerEnd="url(#drlsat-arrow)"
          />
        ))}

        {stages.map((s) => {
          const isHot = hovered === s.id || s.accent;
          return (
            <g
              key={s.id}
              className="arch-node"
              onMouseEnter={() => setHovered(s.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <rect
                x={s.x}
                y="24"
                width="168"
                height="108"
                rx="6"
                fill="var(--plate-bg)"
                stroke={isHot ? 'var(--accent)' : 'var(--plate-border)'}
                strokeWidth={hovered === s.id ? '1.7' : '1.2'}
              />
              {/* Top step strip */}
              <text x={s.x + 14} y="46" fontSize="9.5" fontWeight="700" fill={s.accent ? 'var(--accent)' : 'currentColor'} fillOpacity={s.accent ? 1 : 0.55}>
                STEP {s.step}
              </text>
              <line x1={s.x + 14} y1="54" x2={s.x + 154} y2="54" stroke="var(--plate-border)" strokeWidth="0.9" />
              <text x={s.x + 14} y="76" fontSize="11" fontWeight="700" fill={s.accent ? 'var(--accent)' : 'currentColor'}>
                {s.title}
              </text>
              <text x={s.x + 14} y="97" fontSize="9.2" fill="currentColor" fillOpacity="0.72">
                {s.sub1}
              </text>
              <text x={s.x + 14} y="114" fontSize="9.2" fill="currentColor" fillOpacity="0.58">
                {s.sub2}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
 * 7. 3D Rocket Kinematics & Thruster FBD — 2D Side Profile (replaces RocketDiagram.svg)
 * ========================================================================== */
export function RocketKinematicsDiagram() {
  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 740 310" role="img" aria-label="2D side profile free-body and thruster diagram of the Moon Lander">
        <StippleDefs prefix="kin" />

        {/* Centerline datum */}
        <line x1="340" y1="22" x2="340" y2="288" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="4 4" />

        {/* 2D Stippled Moon Lander Side Profile */}
        <LanderSideProfile prefix="kin" x={340} y={142} scale={1.45} />

        {/* Center of Mass (CG) symbol + Body Axes */}
        <g transform="translate(340, 140)">
          <circle cx="0" cy="0" r="6" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1.3" />
          <path d="M 0 -6 A 6 6 0 0 1 6 0 L 0 0 Z" fill="var(--accent)" />
          <path d="M 0 6 A 6 6 0 0 1 -6 0 L 0 0 Z" fill="var(--accent)" />
          {/* Body X & Z axes */}
          <line x1="0" y1="0" x2="62" y2="0" stroke="var(--accent)" strokeWidth="1.35" markerEnd="url(#kin-arrow-accent)" />
          <line x1="0" y1="0" x2="0" y2="-66" stroke="var(--accent)" strokeWidth="1.35" markerEnd="url(#kin-arrow-accent)" />
          <text x="68" y="4" fontSize="10.5" fontWeight="600" fill="var(--accent)">x_b</text>
          <text x="8" y="-64" fontSize="10.5" fontWeight="600" fill="var(--accent)">z_b</text>
          <text x="-12" y="-10" textAnchor="end" fontSize="9.5" fontWeight="600" fill="var(--accent)">CG</text>
        </g>

        {/* Gravity Vector mg (downward from CG) */}
        <line x1="340" y1="148" x2="340" y2="214" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#kin-arrow)" />
        <text x="350" y="196" fontSize="10.5" fontWeight="600" fill="currentColor">m·g</text>

        {/* Main Descent Thrust Vector F_main (upward from nozzle) */}
        <line x1="340" y1="274" x2="340" y2="210" stroke="var(--accent)" strokeWidth="2.1" markerEnd="url(#kin-arrow-accent)" />
        <text x="352" y="270" fontSize="11" fontWeight="700" fill="var(--accent)">F_main (throttle ∈ [0, 1])</text>

        {/* Upper Left & Right RCS Thruster Forces */}
        <line x1="252" y1="103" x2="286" y2="103" stroke="var(--accent)" strokeWidth="1.6" markerEnd="url(#kin-arrow-accent)" />
        <text x="244" y="106" textAnchor="end" fontSize="10" fontWeight="600" fill="var(--accent)">F_RCS,L</text>

        <line x1="428" y1="103" x2="394" y2="103" stroke="var(--accent)" strokeWidth="1.6" markerEnd="url(#kin-arrow-accent)" />
        <text x="436" y="106" fontSize="10" fontWeight="600" fill="var(--accent)">F_RCS,R</text>

        {/* Pitch Torque Arc */}
        <path
          d="M 294 56 A 54 54 0 0 1 386 56"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="3 3"
          markerEnd="url(#kin-arrow)"
        />
        <text x="340" y="34" textAnchor="middle" fontSize="10" fontWeight="600" fill="currentColor">
          Attitude Torque τ_θ
        </text>

        {/* Engineering Callouts (Left & Right) */}
        <g stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.9">
          <line x1="186" y1="194" x2="262" y2="194" />
          <line x1="498" y1="133" x2="404" y2="133" />
          <line x1="498" y1="224" x2="428" y2="224" />
        </g>

        <text x="180" y="191" textAnchor="end" fontSize="9.8" fontWeight="600" fill="currentColor">ARTICULATED STRUTS</text>
        <text x="180" y="205" textAnchor="end" fontSize="8.8" fill="currentColor" fillOpacity="0.65">NVIDIA Articulation API</text>

        <text x="504" y="130" fontSize="9.8" fontWeight="600" fill="currentColor">SIDE CAMERA POD</text>
        <text x="504" y="144" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Fixed body-frame mount</text>

        <text x="504" y="221" fontSize="9.8" fontWeight="600" fill="currentColor">CONTACT FOOTPADS</text>
        <text x="504" y="235" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Ground touch sensors</text>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 8. Sensor Fusion & Adversarial Attack Surfaces (replaces CameraFrust.svg)
 * ========================================================================== */
export function SensorFusionDiagram() {
  const [attack, setAttack] = useState('watermark');

  const attacks = [
    { id: 'watermark', label: 'Lens Watermark', desc: 'Subtle semi-transparent overlay injected onto raw camera frame' },
    { id: 'filter', label: 'Image Filter', desc: 'Imperceptible color/contrast shift perturbing CNN feature maps' },
    { id: 'sticker', label: 'Pad Sticker', desc: 'Physical patch placed on landing pad to spoof visual alignment' },
  ];

  const current = attacks.find((a) => a.id === attack);

  return (
    <div className="diagram-plate">
      {/* Interactive attack-surface selector */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        {attacks.map((a) => {
          const isActive = a.id === attack;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => setAttack(a.id)}
              style={{
                fontFamily: '"ibm-plex-mono", monospace',
                fontSize: 11,
                padding: '5px 11px',
                borderRadius: 4,
                cursor: 'pointer',
                border: `1px solid ${isActive ? 'var(--accent)' : 'var(--plate-border)'}`,
                background: isActive ? 'color-mix(in srgb, var(--accent) 12%, var(--plate-bg))' : 'var(--plate-bg)',
                color: isActive ? 'var(--accent)' : 'var(--plate-ink)',
                fontWeight: isActive ? 600 : 500,
                transition: 'all 0.18s ease',
              }}
            >
              {a.label}
            </button>
          );
        })}
      </div>

      <svg className="diagram-svg" viewBox="0 0 760 285" role="img" aria-label="2D side profile showing side-mounted camera frustum, downward LiDAR altimeter, and adversarial attack surfaces">
        <StippleDefs prefix="fusion" />

        {/* Lunar Surface Profile */}
        <path
          d="M 24 236 L 160 236 Q 192 224 224 236 L 340 236 L 352 240 L 568 240 L 580 236 L 736 236 L 736 268 L 24 268 Z"
          fill="url(#fusion-stipple-med)"
          stroke="currentColor"
          strokeWidth="1.2"
        />

        {/* Target Landing Pad */}
        <rect x="386" y="234" width="146" height="6.5" rx="1.2" fill="var(--plate-bg)" stroke="currentColor" strokeWidth="1.35" />
        <text x="459" y="256" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="currentColor" fillOpacity="0.75">
          LANDING PAD
        </text>

        {/* Side-Mounted Camera Frustum Cone (from camera pod at x≈258, y≈104) */}
        <polygon
          points="258,104 374,234 558,234"
          fill="url(#fusion-stipple-cone)"
          stroke="var(--accent)"
          strokeWidth="1.25"
          strokeDasharray="4 3"
        />
        <text x="424" y="164" fontSize="10" fontWeight="600" fill="var(--accent)">
          CAMERA FOV FRUSTUM
        </text>

        {/* Highlight selected attack surface */}
        {attack === 'watermark' && (
          <g>
            <rect x="272" y="106" width="22" height="28" rx="2" fill="var(--plate-bg)" stroke="var(--accent)" strokeWidth="1.4" transform="rotate(-38 283 120)" />
            <line x1="276" y1="114" x2="290" y2="126" stroke="var(--accent)" strokeWidth="1.2" />
            <line x1="290" y1="114" x2="276" y2="126" stroke="var(--accent)" strokeWidth="1.2" />
            <text x="318" y="96" fontSize="9.5" fontWeight="600" fill="var(--accent)">
              ← Watermark Perturbation
            </text>
          </g>
        )}

        {attack === 'filter' && (
          <g>
            <polygon
              points="258,104 374,234 558,234"
              fill="var(--accent)"
              fillOpacity="0.12"
            />
            <line x1="330" y1="184" x2="466" y2="184" stroke="var(--accent)" strokeWidth="1.8" className="signal-flow-slow" />
            <text x="330" y="102" fontSize="9.5" fontWeight="600" fill="var(--accent)">
              Global Image Filter Shift (δ)
            </text>
          </g>
        )}

        {attack === 'sticker' && (
          <g>
            <rect x="436" y="229" width="44" height="7" rx="1.2" fill="var(--accent)" />
            <line x1="458" y1="227" x2="458" y2="202" stroke="var(--accent)" strokeWidth="1.3" />
            <text x="458" y="196" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--accent)">
              Adversarial Pad Sticker
            </text>
          </g>
        )}

        {/* Downward LiDAR Altimeter Beam */}
        <line
          x1="216"
          y1="158"
          x2="216"
          y2="232"
          stroke="currentColor"
          strokeWidth="1.5"
          className="signal-flow-slow"
          markerEnd="url(#fusion-arrow)"
        />
        <circle cx="216" cy="235" r="3.5" fill="currentColor" />
        <text x="204" y="204" textAnchor="end" fontSize="9.8" fontWeight="600" fill="currentColor">
          DOWNWARD LiDAR
        </text>
        <text x="204" y="218" textAnchor="end" fontSize="8.8" fill="currentColor" fillOpacity="0.65">
          Range d(z) to ground
        </text>

        {/* 2D Stippled Moon Lander Side Profile */}
        <LanderSideProfile prefix="fusion" x={216} y={110} scale={1.08} highlightCamera />

        {/* Attack description note */}
        <rect x="526" y="34" width="210" height="68" rx="6" fill="var(--plate-bg)" stroke="var(--plate-border)" strokeWidth="1.1" />
        <text x="540" y="54" fontSize="9.5" fontWeight="700" fill="var(--accent)">
          ATTACK SURFACE · {current.label.toUpperCase()}
        </text>
        <foreignObject x="540" y="60" width="184" height="38">
          <div
            xmlns="http://www.w3.org/1999/xhtml"
            style={{
              fontFamily: '"ibm-plex-mono", monospace',
              fontSize: '8.8px',
              lineHeight: 1.35,
              color: 'var(--plate-ink)',
              opacity: 0.78,
            }}
          >
            {current.desc}
          </div>
        </foreignObject>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 9. Sensor-Fusion CNN + MLP Policy Network (replaces SafNNArch.svg)
 * ========================================================================== */
export function SafariNnArchDiagram() {
  const [hovered, setHovered] = useState(null);
  const stroke = (id, accent = false) =>
    hovered === id || accent ? 'var(--accent)' : 'var(--plate-border)';

  return (
    <div className="diagram-plate">
      <svg className="diagram-svg" viewBox="0 0 820 270" role="img" aria-label="CNN and MLP sensor fusion neural network architecture for PPO rocket landing">
        <StippleDefs prefix="nn" />

        {/* UPPER BRANCH: VISUAL CNN */}
        <text x="20" y="24" fontSize="10" fontWeight="700" letterSpacing="0.06em" fill="var(--accent)">
          VISUAL PERCEPTION BRANCH (CNN)
        </text>

        {/* Camera Image Input */}
        <g className="arch-node" onMouseEnter={() => setHovered('cam')} onMouseLeave={() => setHovered(null)}>
          <rect x="20" y="38" width="108" height="72" rx="5" fill="var(--plate-bg)" stroke={stroke('cam')} strokeWidth="1.2" />
          <rect x="30" y="48" width="88" height="34" rx="2" fill="url(#nn-stipple-med)" stroke="currentColor" strokeWidth="0.9" />
          <text x="74" y="99" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="currentColor">RGB Frame I_t</text>
        </g>

        <line x1="128" y1="74" x2="156" y2="74" stroke="currentColor" strokeWidth="1.3" className="signal-flow-slow" markerEnd="url(#nn-arrow)" />

        {/* Conv Block 1 */}
        <g className="arch-node" onMouseEnter={() => setHovered('c1')} onMouseLeave={() => setHovered(null)}>
          <rect x="160" y="42" width="104" height="64" rx="5" fill="var(--plate-bg)" stroke={stroke('c1')} strokeWidth="1.2" />
          <text x="212" y="69" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="currentColor">Conv2D + ReLU</text>
          <text x="212" y="86" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Feature Maps</text>
        </g>

        <line x1="264" y1="74" x2="292" y2="74" stroke="currentColor" strokeWidth="1.3" className="signal-flow-slow" markerEnd="url(#nn-arrow)" />

        {/* Conv Block 2 + Flatten */}
        <g className="arch-node" onMouseEnter={() => setHovered('c2')} onMouseLeave={() => setHovered(null)}>
          <rect x="296" y="42" width="114" height="64" rx="5" fill="var(--plate-bg)" stroke={stroke('c2')} strokeWidth="1.2" />
          <text x="353" y="69" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="currentColor">Conv2D + Flatten</text>
          <text x="353" y="86" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Visual Embedding</text>
        </g>

        {/* LOWER BRANCH: KINEMATIC + LIDAR MLP */}
        <text x="20" y="158" fontSize="10" fontWeight="700" letterSpacing="0.06em" fill="currentColor" fillOpacity="0.8">
          KINEMATIC &amp; RANGE BRANCH (MLP)
        </text>

        {/* State Vector Input */}
        <g className="arch-node" onMouseEnter={() => setHovered('state')} onMouseLeave={() => setHovered(null)}>
          <rect x="20" y="172" width="108" height="72" rx="5" fill="var(--plate-bg)" stroke={stroke('state')} strokeWidth="1.2" />
          <text x="74" y="198" textAnchor="middle" fontSize="10" fontWeight="600" fill="currentColor">State + LiDAR</text>
          <text x="74" y="216" textAnchor="middle" fontSize="8.6" fill="currentColor" fillOpacity="0.65">[p, v, q, ω, d_z]</text>
          <text x="74" y="232" textAnchor="middle" fontSize="8.4" fill="currentColor" fillOpacity="0.55">Continuous Vector</text>
        </g>

        <line x1="128" y1="208" x2="156" y2="208" stroke="currentColor" strokeWidth="1.3" className="signal-flow-slow" markerEnd="url(#nn-arrow)" />

        {/* MLP Block 1 */}
        <g className="arch-node" onMouseEnter={() => setHovered('m1')} onMouseLeave={() => setHovered(null)}>
          <rect x="160" y="176" width="104" height="64" rx="5" fill="var(--plate-bg)" stroke={stroke('m1')} strokeWidth="1.2" />
          <text x="212" y="203" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="currentColor">Linear + ReLU</text>
          <text x="212" y="220" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.65">Dense Layer</text>
        </g>

        <line x1="264" y1="208" x2="292" y2="208" stroke="currentColor" strokeWidth="1.3" className="signal-flow-slow" markerEnd="url(#nn-arrow)" />

        {/* MLP Block 2 */}
        <g className="arch-node" onMouseEnter={() => setHovered('m2')} onMouseLeave={() => setHovered(null)}>
          <rect x="296" y="176" width="114" height="64" rx="5" fill="var(--plate-bg)" stroke={stroke('m2')} strokeWidth="1.2" />
          <text x="353" y="203" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="currentColor">Linear + ReLU</text>
          <text x="353" y="220" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.65">State Embedding</text>
        </g>

        {/* MERGE INTO CONCAT / FUSION */}
        <path d="M 410 74 L 444 74 Q 456 74 456 86 L 456 122" fill="none" stroke="var(--accent)" strokeWidth="1.4" className="signal-flow-slow" markerEnd="url(#nn-arrow-accent)" />
        <path d="M 410 208 L 444 208 Q 456 208 456 196 L 456 160" fill="none" stroke="currentColor" strokeWidth="1.4" className="signal-flow-slow" markerEnd="url(#nn-arrow)" />

        {/* Concat Node */}
        <g className="arch-node" onMouseEnter={() => setHovered('cat')} onMouseLeave={() => setHovered(null)}>
          <rect x="434" y="124" width="46" height="34" rx="5" fill="var(--plate-bg)" stroke={stroke('cat', true)} strokeWidth="1.4" />
          <text x="457" y="145" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent)">⊕</text>
        </g>

        <line x1="480" y1="141" x2="508" y2="141" stroke="currentColor" strokeWidth="1.4" className="signal-flow-slow" markerEnd="url(#nn-arrow)" />

        {/* Shared Fusion MLP */}
        <g className="arch-node" onMouseEnter={() => setHovered('fuse')} onMouseLeave={() => setHovered(null)}>
          <rect x="512" y="102" width="118" height="78" rx="6" fill="var(--plate-bg)" stroke={stroke('fuse')} strokeWidth="1.25" />
          <text x="571" y="131" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">FUSION MLP</text>
          <text x="571" y="149" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.68">Shared Latent</text>
          <text x="571" y="164" textAnchor="middle" fontSize="8.6" fill="currentColor" fillOpacity="0.58">FC + Tanh/ReLU</text>
        </g>

        {/* Split to Actor & Critic Heads */}
        <path d="M 630 128 L 652 128 Q 662 128 662 118 L 662 84 Q 662 74 672 74 L 680 74" fill="none" stroke="var(--accent)" strokeWidth="1.4" className="signal-flow-slow" markerEnd="url(#nn-arrow-accent)" />
        <path d="M 630 154 L 652 154 Q 662 154 662 164 L 662 198 Q 662 208 672 208 L 680 208" fill="none" stroke="currentColor" strokeWidth="1.4" className="signal-flow-slow" markerEnd="url(#nn-arrow)" />

        {/* Actor Head */}
        <g className="arch-node" onMouseEnter={() => setHovered('actor')} onMouseLeave={() => setHovered(null)}>
          <rect x="684" y="42" width="120" height="64" rx="6" fill="var(--plate-bg)" stroke={stroke('actor', true)} strokeWidth="1.35" />
          <text x="744" y="68" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--accent)">ACTOR π_θ</text>
          <text x="744" y="86" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.7">Continuous Thrust</text>
        </g>

        {/* Critic Head */}
        <g className="arch-node" onMouseEnter={() => setHovered('critic')} onMouseLeave={() => setHovered(null)}>
          <rect x="684" y="176" width="120" height="64" rx="6" fill="var(--plate-bg)" stroke={stroke('critic')} strokeWidth="1.2" />
          <text x="744" y="202" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">CRITIC V_φ(s)</text>
          <text x="744" y="220" textAnchor="middle" fontSize="8.8" fill="currentColor" fillOpacity="0.7">Value Estimate</text>
        </g>
      </svg>
    </div>
  );
}
