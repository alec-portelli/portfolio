import React, { useState } from 'react';
import './AspenDiagrams.css';

/* ============================================================================
 * 1. Unity Capabilities Venn Diagram (4-circle convergence, borderless)
 * ========================================================================== */
const UNITY_PILLARS = [
  {
    id: 'physics',
    cx: 440,
    cy: 170,
    r: 146,
    labelX: 440,
    labelY: 94,
    lines: ['Physics and', 'Simulation'],
  },
  {
    id: 'ui',
    cx: 540,
    cy: 256,
    r: 146,
    labelX: 626,
    labelY: 250,
    lines: ['UI', 'Support'],
  },
  {
    id: 'graphics',
    cx: 440,
    cy: 342,
    r: 146,
    labelX: 440,
    labelY: 414,
    lines: ['Rendering', 'and Graphics'],
  },
  {
    id: 'hardware',
    cx: 340,
    cy: 256,
    r: 146,
    labelX: 254,
    labelY: 238,
    lines: ['Network &', 'Hardware', 'Support'],
  },
];

export function UnityVennDiagram() {
  const [active, setActive] = useState(null);

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 512"
        role="img"
        aria-label="Venn diagram showing Unity at the intersection of Physics and Simulation, UI Support, Rendering and Graphics, and Network and Hardware Support"
      >
        {UNITY_PILLARS.map((p) => {
          const isActive = active === p.id;
          const isDimmed = active && !isActive;
          return (
            <g
              key={p.id}
              className="venn-group"
              style={{ opacity: isDimmed ? 0.28 : 1 }}
              onMouseEnter={() => setActive(p.id)}
              onMouseLeave={() => setActive(null)}
            >
              <circle
                className="venn-circle"
                cx={p.cx}
                cy={p.cy}
                r={p.r}
                fill="var(--accent)"
                fillOpacity={isActive ? 0.14 : 0.05}
                stroke="currentColor"
                strokeWidth={isActive ? 2 : 1.35}
                strokeOpacity={isActive ? 1 : 0.7}
              />

              {p.lines.map((line, i) => (
                <text
                  key={line}
                  x={p.labelX}
                  y={p.labelY + i * 19}
                  textAnchor="middle"
                  fill="currentColor"
                  fontSize="14.5"
                  fontWeight="600"
                  letterSpacing="-0.2"
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}

        {/* Central Unity badge */}
        <g style={{ pointerEvents: 'none' }}>
          <rect
            x="398"
            y="240"
            width="84"
            height="32"
            rx="16"
            fill="var(--bg)"
            stroke="var(--accent)"
            strokeWidth="1.5"
          />
          <text
            x="440"
            y="261"
            textAnchor="middle"
            fill="currentColor"
            fontSize="14"
            fontWeight="700"
            letterSpacing="0.4"
          >
            Unity
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 2. Trailblazer Isometric Hub-and-Spoke Software Architecture
 * ========================================================================== */
const ISO_COS = 0.8660254;
const ISO_SIN = 0.5;

function isoPt(ox, oy, u, v, h = 0) {
  return [ox + (u - v) * ISO_COS, oy + (u + v) * ISO_SIN - h];
}

function pts(list) {
  return list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

/** Draw an axis-aligned isometric box from (u0,v0,h0) to (u1,v1,h1) */
function IsoBox({ ox, oy, u0, v0, h0, u1, v1, h1, stroke = 'currentColor', strokeWidth = 1.4 }) {
  const p = (u, v, h) => isoPt(ox, oy, u, v, h);
  const top = [p(u0, v0, h1), p(u1, v0, h1), p(u1, v1, h1), p(u0, v1, h1)];
  const left = [p(u0, v1, h1), p(u1, v1, h1), p(u1, v1, h0), p(u0, v1, h0)];
  const right = [p(u1, v0, h1), p(u1, v1, h1), p(u1, v1, h0), p(u1, v0, h0)];

  return (
    <g stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round">
      <polygon points={pts(left)} fill="var(--plate-bg)" />
      <polygon points={pts(left)} fill="var(--accent)" fillOpacity="0.06" stroke="none" />
      <polygon points={pts(right)} fill="var(--plate-bg)" />
      <polygon points={pts(right)} fill="var(--accent)" fillOpacity="0.13" stroke="none" />
      <polygon points={pts(top)} fill="var(--bg)" />
      <polygon points={pts(left)} fill="none" />
      <polygon points={pts(right)} fill="none" />
      <polygon points={pts(top)} fill="none" />
    </g>
  );
}

/** Central beveled/chamfered isometric cube (Simulation Hub) */
function IsoBeveledHub({ ox, oy, stroke }) {
  const s = 58;
  const c = 15; // corner chamfer
  const p = (u, v, h) => isoPt(ox, oy, u, v, h);

  // Top octagon (chamfered corners at top face)
  const topFace = [
    p(c, 0, s),
    p(s - c, 0, s),
    p(s, c, s),
    p(s, s - c, s),
    p(s - c, s, s),
    p(c, s, s),
    p(0, s - c, s),
    p(0, c, s),
  ];

  // Left visible face (v = s)
  const leftFace = [
    p(0, s, s - c),
    p(c, s, s),
    p(s - c, s, s),
    p(s, s, s - c),
    p(s, s, 0),
    p(0, s, 0),
  ];

  // Right visible face (u = s)
  const rightFace = [
    p(s, s, s - c),
    p(s, s - c, s),
    p(s, c, s),
    p(s, 0, s - c),
    p(s, 0, 0),
    p(s, s, 0),
  ];

  // Visible triangular corner bevels
  const bevelFront = [p(s - c, s, s), p(s, s - c, s), p(s, s, s - c)];
  const bevelLeft = [p(0, s - c, s), p(c, s, s), p(0, s, s - c)];
  const bevelRight = [p(s - c, 0, s), p(s, c, s), p(s, 0, s - c)];

  return (
    <g stroke={stroke} strokeWidth="1.75" strokeLinejoin="round">
      <polygon points={pts(leftFace)} fill="var(--plate-bg)" />
      <polygon points={pts(leftFace)} fill="var(--accent)" fillOpacity="0.06" stroke="none" />
      <polygon points={pts(rightFace)} fill="var(--plate-bg)" />
      <polygon points={pts(rightFace)} fill="var(--accent)" fillOpacity="0.14" stroke="none" />
      <polygon points={pts(topFace)} fill="var(--bg)" />
      <polygon points={pts(bevelFront)} fill="var(--bg)" />
      <polygon points={pts(bevelLeft)} fill="var(--plate-bg)" />
      <polygon points={pts(bevelRight)} fill="var(--plate-bg)" />
      {/* Crisp outlines */}
      <polygon points={pts(leftFace)} fill="none" />
      <polygon points={pts(rightFace)} fill="none" />
      <polygon points={pts(topFace)} fill="none" />
      <polygon points={pts(bevelFront)} fill="none" />
      <polygon points={pts(bevelLeft)} fill="none" />
      <polygon points={pts(bevelRight)} fill="none" />
    </g>
  );
}

/** Isometric octagonal server cylinder (Terrain / OSM Server) */
function IsoOctaServer({ ox, oy, radius = 34, height = 36, stroke }) {
  const ring = (h) => {
    const out = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      out.push(isoPt(ox, oy, Math.cos(a) * radius, Math.sin(a) * radius, h));
    }
    return out;
  };
  const top = ring(height);
  const bot = ring(0);

  // Visible front facets in iso projection (spanning right-most to left-most facing viewer)
  const frontIndices = [7, 0, 1, 2];
  const shades = [0.16, 0.11, 0.06, 0.03];

  return (
    <g stroke={stroke} strokeWidth="1.4" strokeLinejoin="round">
      {frontIndices.map((idx, k) => {
        const next = (idx + 1) % 8;
        const quad = [top[idx], top[next], bot[next], bot[idx]];
        return (
          <g key={idx}>
            <polygon points={pts(quad)} fill="var(--plate-bg)" stroke="none" />
            <polygon
              points={pts(quad)}
              fill="var(--accent)"
              fillOpacity={shades[k]}
              stroke={stroke}
            />
          </g>
        );
      })}
      <polygon points={pts(top)} fill="var(--bg)" />
    </g>
  );
}

/** Isometric stacked 3-tier SQLite database rack (centered on base ox, oy) */
function IsoDatabaseRack({ ox, oy, stroke }) {
  const tiers = [0, 23, 46];
  const p = (u, v, h) => isoPt(ox, oy, u, v, h);

  return (
    <g>
      {tiers.map((baseH, idx) => (
        <g key={idx}>
          <IsoBox
            ox={ox}
            oy={oy}
            u0={-27}
            v0={-22}
            h0={baseH}
            u1={27}
            v1={22}
            h1={baseH + 19}
            stroke={stroke}
            strokeWidth={1.45}
          />
          {/* Front-left status slot */}
          <polygon
            points={pts([
              p(-21, 22, baseH + 13),
              p(-7, 22, baseH + 13),
              p(-7, 22, baseH + 8),
              p(-21, 22, baseH + 8),
            ])}
            fill="var(--accent)"
            fillOpacity="0.65"
          />
          {/* Drive bay line */}
          <line
            x1={p(-1, 22, baseH + 10.5)[0]}
            y1={p(-1, 22, baseH + 10.5)[1]}
            x2={p(19, 22, baseH + 10.5)[0]}
            y2={p(19, 22, baseH + 10.5)[1]}
            stroke={stroke}
            strokeWidth="1.2"
            strokeOpacity="0.55"
          />
        </g>
      ))}
    </g>
  );
}

/** Isometric lattice RF antenna tower (Interfaces to external hardware) */
function IsoAntennaTower({ ox, oy, stroke }) {
  const tiers = 6;
  const totalH = 128;
  const baseR = 15;
  const topR = 5.5;
  const p = (u, v, h) => isoPt(ox, oy, u, v, h);

  const ring = (t) => {
    const r = baseR + (topR - baseR) * t;
    const h = totalH * t;
    return [p(-r, -r, h), p(r, -r, h), p(r, r, h), p(-r, r, h)];
  };

  const segs = [];
  for (let i = 0; i < tiers; i++) {
    const r0 = ring(i / tiers);
    const r1 = ring((i + 1) / tiers);
    for (let c = 0; c < 4; c++) {
      const n = (c + 1) % 4;
      segs.push([r0[c], r1[c]]);
      segs.push([r1[c], r1[n]]);
      segs.push([r0[c], r1[n]]);
      segs.push([r0[n], r1[c]]);
    }
  }
  const baseRing = ring(0);
  const deck = [p(-11, -11, totalH), p(11, -11, totalH), p(11, 11, totalH), p(-11, 11, totalH)];
  const mastBot = p(0, 0, totalH);
  const mastTop = p(0, 0, totalH + 22);
  const dish1 = p(-12, 4, totalH * 0.72);
  const dish2 = p(10, 6, totalH * 0.56);

  return (
    <g stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
      {/* Base footprint */}
      <polygon points={pts(baseRing)} fill="var(--accent)" fillOpacity="0.08" strokeWidth="1.2" />

      {/* Lattice truss */}
      {segs.map(([a, b], i) => (
        <line
          key={i}
          x1={a[0]}
          y1={a[1]}
          x2={b[0]}
          y2={b[1]}
          strokeWidth={i % 4 === 0 ? 1.45 : 0.9}
          strokeOpacity={i % 4 === 0 ? 0.95 : 0.65}
        />
      ))}

      {/* Crown deck + mast */}
      <polygon points={pts(deck)} fill="var(--bg)" strokeWidth="1.35" />
      <line x1={mastBot[0]} y1={mastBot[1]} x2={mastTop[0]} y2={mastTop[1]} strokeWidth="1.6" />
      <circle cx={mastTop[0]} cy={mastTop[1]} r="2.6" fill="var(--accent)" stroke="none" />

      {/* Subtle RF emission arcs */}
      <path
        d={`M ${mastTop[0] - 9} ${mastTop[1] - 6} A 11 11 0 0 1 ${mastTop[0] + 9} ${mastTop[1] - 6}`}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.15"
        strokeOpacity="0.7"
      />
      <path
        d={`M ${mastTop[0] - 15} ${mastTop[1] - 10} A 18 18 0 0 1 ${mastTop[0] + 15} ${mastTop[1] - 10}`}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1"
        strokeOpacity="0.4"
      />

      {/* Microwave relay dishes */}
      <ellipse
        cx={dish1[0]}
        cy={dish1[1]}
        rx="7"
        ry="9.5"
        transform={`rotate(-18 ${dish1[0]} ${dish1[1]})`}
        fill="var(--bg)"
        strokeWidth="1.4"
      />
      <ellipse
        cx={dish1[0] - 1.2}
        cy={dish1[1]}
        rx="3.2"
        ry="4.8"
        transform={`rotate(-18 ${dish1[0]} ${dish1[1]})`}
        fill="var(--accent)"
        fillOpacity="0.22"
        stroke="none"
      />
      <ellipse
        cx={dish2[0]}
        cy={dish2[1]}
        rx="6.2"
        ry="8.4"
        transform={`rotate(20 ${dish2[0]} ${dish2[1]})`}
        fill="var(--bg)"
        strokeWidth="1.4"
      />
      <ellipse
        cx={dish2[0] + 1}
        cy={dish2[1]}
        rx="2.8"
        ry="4.2"
        transform={`rotate(20 ${dish2[0]} ${dish2[1]})`}
        fill="var(--accent)"
        fillOpacity="0.22"
        stroke="none"
      />
    </g>
  );
}

/** Isometric Factory building with twin smokestacks (RF Physics Library & Factory DLL) */
function IsoPhysicsFactory({ ox, oy, stroke }) {
  const p = (u, v, h) => isoPt(ox, oy, u, v, h);

  const stack = (su, sv, height) => {
    const r = 6.5;
    const base = p(su, sv, 22);
    const top = p(su, sv, 22 + height);
    return (
      <g>
        <path
          d={`M ${base[0] - r} ${base[1]} L ${top[0] - r * 0.85} ${top[1]} A ${r * 0.85} ${r * 0.48} 0 0 1 ${top[0] + r * 0.85} ${top[1]} L ${base[0] + r} ${base[1]} A ${r} ${r * 0.55} 0 0 1 ${base[0] - r} ${base[1]} Z`}
          fill="var(--plate-bg)"
          stroke={stroke}
          strokeWidth="1.35"
        />
        <ellipse
          cx={top[0]}
          cy={top[1]}
          rx={r * 0.85}
          ry={r * 0.48}
          fill="var(--bg)"
          stroke={stroke}
          strokeWidth="1.35"
        />
        {/* Collar stripe near top */}
        <path
          d={`M ${top[0] - r * 0.88} ${top[1] + 9} A ${r * 0.88} ${r * 0.5} 0 0 0 ${top[0] + r * 0.88} ${top[1] + 9}`}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.6"
        />
      </g>
    );
  };

  const puffOrigin = p(16, 12, 108);

  return (
    <g strokeLinejoin="round">
      {/* Left smokestack annex */}
      <IsoBox ox={ox} oy={oy} u0={0} v0={6} h0={0} u1={32} v1={52} h1={22} stroke={stroke} strokeWidth={1.4} />

      {/* Twin smokestacks */}
      {stack(16, 16, 70)}
      {stack(16, 36, 56)}

      {/* Subtle drifting smoke puff */}
      <path
        d={`M ${puffOrigin[0] + 6} ${puffOrigin[1]}
            C ${puffOrigin[0] + 4} ${puffOrigin[1] - 11}, ${puffOrigin[0] + 18} ${puffOrigin[1] - 16}, ${puffOrigin[0] + 24} ${puffOrigin[1] - 10}
            C ${puffOrigin[0] + 32} ${puffOrigin[1] - 14}, ${puffOrigin[0] + 42} ${puffOrigin[1] - 6}, ${puffOrigin[0] + 36} ${puffOrigin[1] + 3}
            C ${puffOrigin[0] + 30} ${puffOrigin[1] + 9}, ${puffOrigin[0] + 14} ${puffOrigin[1] + 8}, ${puffOrigin[0] + 6} ${puffOrigin[1]} Z`}
        fill="var(--plate-bg)"
        stroke={stroke}
        strokeWidth="1.25"
        strokeOpacity="0.7"
      />

      {/* Main factory hall */}
      <IsoBox ox={ox} oy={oy} u0={32} v0={0} h0={0} u1={78} v1={64} h1={40} stroke={stroke} strokeWidth={1.45} />

      {/* Ribbed roof stripes */}
      {[12, 24, 36, 48].map((v) => {
        const a = p(32, v, 40);
        const b = p(78, v, 40);
        return (
          <line
            key={v}
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            stroke={stroke}
            strokeWidth="0.9"
            strokeOpacity="0.35"
          />
        );
      })}

      {/* Roof vent hatches */}
      <IsoBox ox={ox} oy={oy} u0={46} v0={10} h0={40} u1={56} v1={20} h1={46} stroke={stroke} strokeWidth={1.15} />
      <IsoBox ox={ox} oy={oy} u0={60} v0={10} h0={40} u1={70} v1={20} h1={46} stroke={stroke} strokeWidth={1.15} />

      {/* Right-wall bay doors / louvers */}
      {[14, 38].map((v) => (
        <g key={v}>
          <polygon
            points={pts([
              p(78, v, 24),
              p(78, v + 16, 24),
              p(78, v + 16, 5),
              p(78, v, 5),
            ])}
            fill="var(--bg)"
            stroke={stroke}
            strokeWidth="1.15"
          />
          {[19, 14, 9].map((lh) => {
            const a = p(78, v + 2.5, lh);
            const b = p(78, v + 13.5, lh);
            return (
              <line
                key={lh}
                x1={a[0]}
                y1={a[1]}
                x2={b[0]}
                y2={b[1]}
                stroke={stroke}
                strokeWidth="0.9"
                strokeOpacity="0.55"
              />
            );
          })}
        </g>
      ))}
    </g>
  );
}

export function TrailblazerArchDiagram() {
  const [active, setActive] = useState(null);

  const isHi = (id) => active === id || active === 'hub';
  const strokeFor = (id) => (isHi(id) ? 'var(--accent)' : 'currentColor');
  const dimFor = (id) => (active && active !== id && active !== 'hub' ? 0.36 : 1);

  // Exact isometric ground-plane center of the Simulation Hub (ox=445, oy=238, s=58 -> base center u=29, v=29)
  const hubX = 445;
  const hubY = 267;
  const onPlane = (u, v) => isoPt(hubX, hubY, u, v, 0);

  // Peripheral node ground-plane anchors along the 4 true isometric axes (±u, ±v)
  const hwPos = onPlane(-200, 0);       // Top-Left  (-u axis)
  const dbPos = onPlane(0, -196);       // Top-Right (-v axis)
  const physPos = onPlane(196, 0);      // Bot-Right (+u axis)

  // Symmetric isometric fork along +v axis to the two octagonal servers
  const forkMid = onPlane(0, 146);
  const forkA = onPlane(-48, 146);
  const forkB = onPlane(48, 146);
  const srv1 = onPlane(-48, 200);
  const srv2 = onPlane(48, 200);

  // Shift factory origin so its base center (u=39, v=32) lands cleanly on physPos
  const factoryOx = physPos[0] - (39 - 32) * ISO_COS;
  const factoryOy = physPos[1] - (39 + 32) * ISO_SIN;

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 540"
        role="img"
        aria-label="Isometric Trailblazer software architecture showing the central Simulation Hub connected to Interfaces to external hardware, SQLite Database, 3D Terrain and OpenStreetMap Servers, and RF Physics Library and Factory DLL"
      >
        {/* Isometric dashed links radiating from exact hub base center */}
        {/* 1. Hub -> Hardware Tower (-u axis) */}
        <line
          x1={hubX}
          y1={hubY}
          x2={hwPos[0]}
          y2={hwPos[1]}
          className="signal-flow-slow"
          stroke={isHi('hardware') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={isHi('hardware') ? 0.95 : 0.45}
          strokeWidth={isHi('hardware') ? 2 : 1.45}
        />

        {/* 2. Hub -> SQLite Database (-v axis) */}
        <line
          x1={hubX}
          y1={hubY}
          x2={dbPos[0]}
          y2={dbPos[1]}
          className="signal-flow-slow"
          stroke={isHi('db') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={isHi('db') ? 0.95 : 0.45}
          strokeWidth={isHi('db') ? 2 : 1.45}
        />

        {/* 3. Hub -> 3D Terrain & OSM Servers (symmetric isometric fork on +v axis) */}
        <g
          stroke={isHi('terrain') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={isHi('terrain') ? 0.95 : 0.45}
          strokeWidth={isHi('terrain') ? 2 : 1.45}
          fill="none"
        >
          <line x1={hubX} y1={hubY} x2={forkMid[0]} y2={forkMid[1]} className="signal-flow-slow" />
          <polyline
            points={pts([srv1, forkA, forkB, srv2])}
            className="signal-flow-slow"
          />
        </g>

        {/* 4. Hub -> RF Physics Factory (+u axis) */}
        <line
          x1={hubX}
          y1={hubY}
          x2={physPos[0]}
          y2={physPos[1]}
          className="signal-flow-slow"
          stroke={isHi('physics') ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={isHi('physics') ? 0.95 : 0.45}
          strokeWidth={isHi('physics') ? 2 : 1.45}
        />

        {/* NODE 1: Interfaces to external hardware (Top-Left) */}
        <g
          style={{ opacity: dimFor('hardware'), transition: 'opacity 180ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('hardware')}
          onMouseLeave={() => setActive(null)}
        >
          <IsoAntennaTower ox={hwPos[0]} oy={hwPos[1]} stroke={strokeFor('hardware')} />
          <text
            x="228"
            y="108"
            textAnchor="end"
            fill="currentColor"
            fontSize="14"
            fontWeight="600"
            letterSpacing="-0.2"
          >
            Interfaces to
          </text>
          <text
            x="228"
            y="127"
            textAnchor="end"
            fill="currentColor"
            fontSize="14"
            fontWeight="600"
            letterSpacing="-0.2"
          >
            external hardware
          </text>
          <text x="228" y="145" textAnchor="end" fill="currentColor" fontSize="10.5" opacity="0.58">
            Channel Emulator · HIL
          </text>
        </g>

        {/* NODE 2: SQLite Database (Top-Right) */}
        <g
          style={{ opacity: dimFor('db'), transition: 'opacity 180ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('db')}
          onMouseLeave={() => setActive(null)}
        >
          <IsoDatabaseRack ox={dbPos[0]} oy={dbPos[1]} stroke={strokeFor('db')} />
          <text
            x="678"
            y="148"
            textAnchor="start"
            fill="currentColor"
            fontSize="14"
            fontWeight="600"
            letterSpacing="-0.2"
          >
            SQLite Database
          </text>
          <text x="678" y="166" textAnchor="start" fill="currentColor" fontSize="10.5" opacity="0.58">
            DAO · Serverless Schema
          </text>
        </g>

        {/* NODE 3: 3D Terrain & OpenStreetMap Servers (Bottom-Left) */}
        <g
          style={{ opacity: dimFor('terrain'), transition: 'opacity 180ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('terrain')}
          onMouseLeave={() => setActive(null)}
        >
          <IsoOctaServer ox={srv1[0]} oy={srv1[1]} radius={36} height={36} stroke={strokeFor('terrain')} />
          <IsoOctaServer ox={srv2[0]} oy={srv2[1]} radius={36} height={36} stroke={strokeFor('terrain')} />
          <text
            x="64"
            y="456"
            textAnchor="start"
            fill="currentColor"
            fontSize="14"
            fontWeight="600"
            letterSpacing="-0.2"
          >
            3D Terrain Server &amp;
          </text>
          <text
            x="64"
            y="475"
            textAnchor="start"
            fill="currentColor"
            fontSize="14"
            fontWeight="600"
            letterSpacing="-0.2"
          >
            OpenStreetMap Server
          </text>
          <text x="64" y="493" textAnchor="start" fill="currentColor" fontSize="10.5" opacity="0.58">
            DTED 2 Elevation · OSM Tiles
          </text>
        </g>

        {/* NODE 4: RF Physics Library and Factory DLL (Bottom-Right) */}
        <g
          style={{ opacity: dimFor('physics'), transition: 'opacity 180ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('physics')}
          onMouseLeave={() => setActive(null)}
        >
          <IsoPhysicsFactory ox={factoryOx} oy={factoryOy} stroke={strokeFor('physics')} />
          <text
            x="664"
            y="456"
            textAnchor="start"
            fill="currentColor"
            fontSize="14"
            fontWeight="600"
            letterSpacing="-0.2"
          >
            RF Physics Library
          </text>
          <text
            x="664"
            y="475"
            textAnchor="start"
            fill="currentColor"
            fontSize="14"
            fontWeight="600"
            letterSpacing="-0.2"
          >
            and Factory DLL
          </text>
          <text x="664" y="493" textAnchor="start" fill="currentColor" fontSize="10.5" opacity="0.58">
            TrailblazerMath · Path Loss · Doppler
          </text>
        </g>

        {/* CENTRAL NODE: Simulation Hub */}
        <g
          style={{ opacity: 1, cursor: 'pointer' }}
          onMouseEnter={() => setActive('hub')}
          onMouseLeave={() => setActive(null)}
        >
          <text
            x="445"
            y="148"
            textAnchor="middle"
            fill="currentColor"
            fontSize="15"
            fontWeight="700"
            letterSpacing="-0.2"
          >
            Simulation Hub
          </text>
          <text x="445" y="165" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.6">
            Unity 3D Runtime &amp; UI
          </text>
          <IsoBeveledHub ox={445} oy={238} stroke={active === 'hub' ? 'var(--accent)' : 'currentColor'} />
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 3. Quadtree Spatial Partitioning & Synchronized Tree Diagram
 * ========================================================================== */
const QUAD_CELLS = [
  // Level 2 coarse leaves (NE, SE)
  { id: 'NE', x: 140, y: 0, w: 140, h: 140, level: 2, label: 'NE' },
  { id: 'SE', x: 140, y: 140, w: 140, h: 140, level: 2, label: 'SE' },

  // Level 3 leaves inside NW (NW, NE, SW) — SE subdivides to Level 4
  { id: 'NW-NW', x: 0, y: 0, w: 70, h: 70, level: 3 },
  { id: 'NW-NE', x: 70, y: 0, w: 70, h: 70, level: 3 },
  { id: 'NW-SW', x: 0, y: 70, w: 70, h: 70, level: 3 },

  // Level 4 leaves inside NW-SE (User's location is NW-SE-NE)
  { id: 'NW-SE-NW', x: 70, y: 70, w: 35, h: 35, level: 4 },
  { id: 'NW-SE-NE', x: 105, y: 70, w: 35, h: 35, level: 4, isUser: true },
  { id: 'NW-SE-SW', x: 70, y: 105, w: 35, h: 35, level: 4 },
  { id: 'NW-SE-SE', x: 105, y: 105, w: 35, h: 35, level: 4 },

  // Level 3 leaves inside SW
  { id: 'SW-NW', x: 0, y: 140, w: 70, h: 70, level: 3 },
  { id: 'SW-NE', x: 70, y: 140, w: 70, h: 70, level: 3 },
  { id: 'SW-SW', x: 0, y: 210, w: 70, h: 70, level: 3 },
  { id: 'SW-SE', x: 70, y: 210, w: 70, h: 70, level: 3 },
];

const TREE_NODES = [
  { id: 'ROOT', x: 586, y: 74, kind: 'branch', parent: null },
  // Level 2
  { id: 'NE', x: 432, y: 150, kind: 'leaf', parent: 'ROOT', tag: 'NE' },
  { id: 'NW', x: 526, y: 150, kind: 'branch', parent: 'ROOT', tag: 'NW' },
  { id: 'SW', x: 668, y: 150, kind: 'branch', parent: 'ROOT', tag: 'SW' },
  { id: 'SE', x: 748, y: 150, kind: 'leaf', parent: 'ROOT', tag: 'SE' },
  // Level 3 under NW
  { id: 'NW-NW', x: 446, y: 226, kind: 'leaf', parent: 'NW' },
  { id: 'NW-NE', x: 482, y: 226, kind: 'leaf', parent: 'NW' },
  { id: 'NW-SW', x: 518, y: 226, kind: 'leaf', parent: 'NW' },
  { id: 'NW-SE', x: 564, y: 226, kind: 'branch', parent: 'NW' },
  // Level 3 under SW
  { id: 'SW-NW', x: 616, y: 226, kind: 'leaf', parent: 'SW' },
  { id: 'SW-NE', x: 650, y: 226, kind: 'leaf', parent: 'SW' },
  { id: 'SW-SW', x: 686, y: 226, kind: 'leaf', parent: 'SW' },
  { id: 'SW-SE', x: 722, y: 226, kind: 'leaf', parent: 'SW' },
  // Level 4 under NW-SE
  { id: 'NW-SE-NW', x: 510, y: 302, kind: 'leaf', parent: 'NW-SE' },
  { id: 'NW-SE-NE', x: 546, y: 302, kind: 'leaf', parent: 'NW-SE', isUser: true },
  { id: 'NW-SE-SW', x: 582, y: 302, kind: 'leaf', parent: 'NW-SE' },
  { id: 'NW-SE-SE', x: 618, y: 302, kind: 'leaf', parent: 'NW-SE' },
];

const NODE_BY_ID = Object.fromEntries(TREE_NODES.map((n) => [n.id, n]));

function getAncestors(id) {
  const set = new Set();
  let cur = id;
  while (cur) {
    set.add(cur);
    cur = NODE_BY_ID[cur]?.parent || null;
  }
  return set;
}

export function QuadTreeDiagram() {
  const [hovered, setHovered] = useState(null);
  const focusId = hovered || 'NW-SE-NE';
  const activeChain = getAncestors(focusId);

  const gridOx = 52;
  const gridOy = 52;

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 374"
        role="img"
        aria-label="Quadtree spatial terrain partitioning diagram mapping a 4-level subdivided world grid to its hierarchical tree structure"
      >
        {/* LEFT: Spatial World Grid */}
        <g transform={`translate(${gridOx}, ${gridOy})`}>
          {/* Outer grid plate */}
          <rect
            x="0"
            y="0"
            width="280"
            height="280"
            fill="var(--plate-bg)"
            stroke="var(--plate-border)"
            strokeWidth="1.5"
          />

          {QUAD_CELLS.map((cell) => {
            const isSelected = focusId === cell.id;
            const isUserCell = cell.isUser;
            const isSubtree =
              hovered &&
              NODE_BY_ID[hovered]?.kind === 'branch' &&
              (hovered === 'ROOT' || cell.id.startsWith(`${hovered}-`));

            const hi = isSelected || isSubtree;
            return (
              <rect
                key={cell.id}
                x={cell.x}
                y={cell.y}
                width={cell.w}
                height={cell.h}
                fill={
                  isSelected
                    ? 'var(--accent)'
                    : isUserCell
                    ? 'var(--accent)'
                    : isSubtree
                    ? 'var(--accent)'
                    : 'transparent'
                }
                fillOpacity={isSelected ? 0.34 : isUserCell ? 0.16 : isSubtree ? 0.12 : 0}
                stroke={hi ? 'var(--accent)' : 'currentColor'}
                strokeOpacity={hi ? 0.95 : 0.45}
                strokeWidth={hi ? 1.6 : 1}
                style={{ cursor: 'pointer', transition: 'fill-opacity 140ms ease, stroke 140ms ease' }}
                onMouseEnter={() => setHovered(cell.id)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}

          {/* Crisp user location marker inside NW-SE-NE */}
          <g style={{ pointerEvents: 'none' }}>
            <circle cx="122.5" cy="87.5" r="4" fill="var(--accent)" />
            <circle
              cx="122.5"
              cy="87.5"
              r="9"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.2"
              strokeOpacity="0.6"
            />
            {/* Callout to User's location */}
            <line
              x1="138"
              y1="87.5"
              x2="162"
              y2="87.5"
              stroke="var(--accent)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <text
              x="168"
              y="84"
              fill="currentColor"
              fontSize="12.5"
              fontWeight="600"
              letterSpacing="-0.1"
            >
              User&apos;s
            </text>
            <text
              x="168"
              y="100"
              fill="currentColor"
              fontSize="12.5"
              fontWeight="600"
              letterSpacing="-0.1"
            >
              location
            </text>
            <text x="168" y="116" fill="currentColor" fontSize="10" opacity="0.58">
              Max LOD · L4
            </text>
          </g>

          {/* Subtle grid caption */}
          <text x="140" y="302" textAnchor="middle" fill="currentColor" fontSize="11" opacity="0.6">
            Spatial Terrain Grid (Hover tiles to trace LOD)
          </text>
        </g>

        {/* RIGHT: Synchronized Quadtree Hierarchy */}
        <g>
          {/* Level guide rules & labels */}
          {[
            { lvl: 'Level 1', y: 74 },
            { lvl: 'Level 2', y: 150 },
            { lvl: 'Level 3', y: 226 },
            { lvl: 'Level 4', y: 302 },
          ].map((row) => (
            <g key={row.lvl}>
              <line
                x1="408"
                y1={row.y}
                x2="780"
                y2={row.y}
                stroke="currentColor"
                strokeOpacity="0.08"
                strokeDasharray="3 4"
              />
              <text
                x="794"
                y={row.y + 4}
                fill="currentColor"
                fontSize="11.5"
                fontWeight="500"
                opacity="0.65"
                style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
              >
                {row.lvl}
              </text>
            </g>
          ))}

          {/* Edges */}
          {TREE_NODES.filter((n) => n.parent).map((n) => {
            const par = NODE_BY_ID[n.parent];
            const inChain = activeChain.has(n.id) && activeChain.has(par.id);
            return (
              <line
                key={`${par.id}-${n.id}`}
                x1={par.x}
                y1={par.y + 12}
                x2={n.x}
                y2={n.y - 11}
                stroke={inChain ? 'var(--accent)' : 'currentColor'}
                strokeOpacity={inChain ? 0.95 : 0.34}
                strokeWidth={inChain ? 2 : 1.15}
                style={{ transition: 'stroke 150ms ease, stroke-opacity 150ms ease' }}
              />
            );
          })}

          {/* Nodes */}
          {TREE_NODES.map((n) => {
            const inChain = activeChain.has(n.id);
            const isTarget = focusId === n.id;

            return (
              <g
                key={n.id}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHovered(n.id)}
                onMouseLeave={() => setHovered(null)}
              >
                {n.kind === 'branch' ? (
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={n.id === 'ROOT' ? 13 : 10.5}
                    fill={inChain ? 'var(--accent)' : 'var(--bg)'}
                    fillOpacity={inChain ? 0.16 : 1}
                    stroke={inChain ? 'var(--accent)' : 'currentColor'}
                    strokeWidth={inChain ? 1.85 : 1.3}
                    strokeOpacity={inChain ? 1 : 0.65}
                  />
                ) : (
                  <rect
                    x={n.x - 10}
                    y={n.y - 10}
                    width="20"
                    height="20"
                    rx="3"
                    fill={isTarget || n.isUser ? 'var(--accent)' : 'var(--bg)'}
                    fillOpacity={isTarget ? 0.38 : n.isUser ? 0.18 : 1}
                    stroke={inChain ? 'var(--accent)' : 'currentColor'}
                    strokeWidth={inChain ? 1.85 : 1.25}
                    strokeOpacity={inChain ? 1 : 0.65}
                  />
                )}

                {n.tag && (
                  <text
                    x={n.x - 17}
                    y={n.y + 4}
                    textAnchor="end"
                    fill={inChain ? 'var(--accent)' : 'currentColor'}
                    fontSize="11.5"
                    fontWeight="600"
                    opacity={inChain ? 1 : 0.72}
                  >
                    {n.tag}
                  </text>
                )}
              </g>
            );
          })}

          {/* Legend */}
          <g transform="translate(432, 344)">
            <circle cx="0" cy="0" r="5.5" fill="var(--bg)" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
            <text x="12" y="4" fill="currentColor" fontSize="10.5" opacity="0.62">
              Subdivided Node
            </text>
            <rect
              x="130"
              y="-5.5"
              width="11"
              height="11"
              rx="2"
              fill="var(--bg)"
              stroke="currentColor"
              strokeWidth="1.2"
              opacity="0.7"
            />
            <text x="148" y="4" fill="currentColor" fontSize="10.5" opacity="0.62">
              Loaded Terrain Tile (Leaf)
            </text>
          </g>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 4. Map Tile + DTED 2 Heightmap -> 3D Extruded Terrain Mesh
 * ========================================================================== */
function tileElevation(u, v) {
  // Smooth multi-peak alpine relief normalized roughly to [0, 1]
  const p1 = 0.86 * Math.exp(-(((u - 0.28) / 0.24) ** 2 + ((v - 0.30) / 0.24) ** 2));
  const p2 = 0.72 * Math.exp(-(((u - 0.74) / 0.22) ** 2 + ((v - 0.66) / 0.25) ** 2));
  const ridge = 0.34 * Math.exp(-(((u - 0.56) / 0.28) ** 2 + ((v - 0.24) / 0.16) ** 2));
  const valley = -0.22 * Math.exp(-(((u - 0.50) / 0.20) ** 2 + ((v - 0.52) / 0.22) ** 2));
  const ripple = 0.055 * Math.sin(u * 13.5 + v * 4.2) * Math.cos(v * 11.2 - u * 3.1);
  return Math.max(0.03, Math.min(1, 0.14 + p1 + p2 + ridge + valley + ripple));
}

function buildExtrudedMesh() {
  const N = 13;
  const ox = 612;
  const oy = 186;
  const span = 186;
  const amp = 78;

  const project = (u, v, h) => {
    const x = (u - 0.5) * span;
    const y = (v - 0.5) * span;
    return [ox + (x - y) * 0.866, oy + (x + y) * 0.44 - h * amp];
  };

  const verts = Array.from({ length: N + 1 }, (_, iv) =>
    Array.from({ length: N + 1 }, (_, iu) => {
      const u = iu / N;
      const v = iv / N;
      const h = tileElevation(u, v);
      const [px, py] = project(u, v, h);
      return { u, v, h, px, py };
    })
  );

  // Build painter-ordered quads (back-to-front: increasing iu + iv)
  const quads = [];
  for (let iv = 0; iv < N; iv++) {
    for (let iu = 0; iu < N; iu++) {
      const a = verts[iv][iu];
      const b = verts[iv][iu + 1];
      const c = verts[iv + 1][iu + 1];
      const d = verts[iv + 1][iu];
      const avgH = (a.h + b.h + c.h + d.h) / 4;
      // Directional slope shading (lit from top-left)
      const slope = (b.h - a.h) * 0.65 + (d.h - a.h) * 0.35;
      const shade = Math.max(0.03, Math.min(0.32, 0.14 - slope * 0.75 + avgH * 0.08));
      quads.push({
        key: `${iu}-${iv}`,
        depth: iu + iv,
        pts: `${a.px.toFixed(1)},${a.py.toFixed(1)} ${b.px.toFixed(1)},${b.py.toFixed(1)} ${c.px.toFixed(1)},${c.py.toFixed(1)} ${d.px.toFixed(1)},${d.py.toFixed(1)}`,
        diag: `${a.px.toFixed(1)},${a.py.toFixed(1)} ${c.px.toFixed(1)},${c.py.toFixed(1)}`,
        shade,
        avgH,
      });
    }
  }
  quads.sort((p, q) => p.depth - q.depth);

  // Draped OSM road + river polylines projected onto the 3D surface
  const sampleCurve = (fn, steps = 28) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      const [u, v] = fn(t);
      const h = tileElevation(u, v) + 0.015;
      const [px, py] = project(u, v, h);
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    }).join(' ');

  const river3D = sampleCurve((t) => [t, 0.62 - 0.18 * Math.sin(t * Math.PI * 1.35)]);
  const road3D = sampleCurve((t) => [0.22 + 0.56 * t, 0.14 + 0.72 * t + 0.08 * Math.sin(t * Math.PI * 2)]);

  // Front-left & front-right skirt edges down to datum h = 0
  const baseDrop = (vtx) => {
    const [bx, by] = project(vtx.u, vtx.v, 0);
    return `${bx.toFixed(1)},${by.toFixed(1)}`;
  };
  const skirtLeft = [
    ...Array.from({ length: N + 1 }, (_, iu) => `${verts[N][iu].px.toFixed(1)},${verts[N][iu].py.toFixed(1)}`),
    ...Array.from({ length: N + 1 }, (_, iu) => baseDrop(verts[N][N - iu])),
  ].join(' ');
  const skirtRight = [
    ...Array.from({ length: N + 1 }, (_, iv) => `${verts[iv][N].px.toFixed(1)},${verts[iv][N].py.toFixed(1)}`),
    ...Array.from({ length: N + 1 }, (_, iv) => baseDrop(verts[N - iv][N])),
  ].join(' ');

  return { quads, river3D, road3D, skirtLeft, skirtRight };
}

const BAKED_TILE_MESH = buildExtrudedMesh();

// Precomputed 12x12 DTED 2 heightmap cells for the bottom-left 2D elevation tile
const DTED_CELLS = (() => {
  const G = 12;
  const cells = [];
  for (let iy = 0; iy < G; iy++) {
    for (let ix = 0; ix < G; ix++) {
      const h = tileElevation((ix + 0.5) / G, (iy + 0.5) / G);
      cells.push({ ix, iy, h });
    }
  }
  return cells;
})();

export function MapTileExtrusionDiagram() {
  const [focus, setFocus] = useState(null); // 'osm' | 'dted' | 'mesh' | null

  const hiOsm = focus === 'osm' || focus === 'mesh';
  const hiDted = focus === 'dted' || focus === 'mesh';

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 390"
        role="img"
        aria-label="Pipeline combining a 2D OpenStreetMap texture tile and a DTED 2 elevation heightmap into an extruded 3D terrain mesh"
      >
        {/* LEFT TOP: OpenStreetMap 2D Texture Tile */}
        <g
          transform="translate(56, 22)"
          style={{ cursor: 'pointer', opacity: focus && !hiOsm ? 0.42 : 1, transition: 'opacity 160ms ease' }}
          onMouseEnter={() => setFocus('osm')}
          onMouseLeave={() => setFocus(null)}
        >
          <rect
            x="0"
            y="0"
            width="144"
            height="144"
            rx="6"
            fill="var(--plate-bg)"
            stroke={hiOsm ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth={hiOsm ? 1.75 : 1.3}
          />
          <clipPath id="tbz-osm-clip">
            <rect x="1" y="1" width="142" height="142" rx="5" />
          </clipPath>
          <g clipPath="url(#tbz-osm-clip)">
            {/* Subtle city / map grid blocks */}
            {[24, 48, 72, 96, 120].map((v) => (
              <g key={v} stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.9">
                <line x1={v} y1="0" x2={v} y2="144" />
                <line x1="0" y1={v} x2="144" y2={v} />
              </g>
            ))}
            {/* Park / landuse patches */}
            <rect x="16" y="18" width="38" height="28" rx="3" fill="var(--accent)" fillOpacity="0.09" />
            <rect x="92" y="96" width="36" height="30" rx="3" fill="var(--accent)" fillOpacity="0.09" />

            {/* Meandering river */}
            <path
              d="M 0 90 Q 40 62, 76 74 T 144 98"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="4.5"
              strokeOpacity="0.34"
              strokeLinecap="round"
            />
            <path
              d="M 0 90 Q 40 62, 76 74 T 144 98"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.35"
              strokeOpacity="0.88"
            />

            {/* Primary & secondary OSM road network */}
            <path
              d="M 32 20 C 52 54, 78 68, 112 124"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeOpacity="0.78"
              strokeLinecap="round"
            />
            <path
              d="M 12 46 L 134 38 M 20 122 L 128 112"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeOpacity="0.42"
            />
          </g>
          <text x="158" y="64" fill="currentColor" fontSize="13.5" fontWeight="600" letterSpacing="-0.2">
            OSM Texture
          </text>
          <text x="158" y="82" fill="currentColor" fontSize="10.5" opacity="0.6">
            OpenStreetMap Tile
          </text>
          <text x="158" y="98" fill="currentColor" fontSize="10" opacity="0.48">
            Roads · Water · Labels
          </text>
        </g>

        {/* LEFT BOTTOM: DTED 2 Elevation Heightmap Tile */}
        <g
          transform="translate(56, 212)"
          style={{ cursor: 'pointer', opacity: focus && !hiDted ? 0.42 : 1, transition: 'opacity 160ms ease' }}
          onMouseEnter={() => setFocus('dted')}
          onMouseLeave={() => setFocus(null)}
        >
          <rect
            x="0"
            y="0"
            width="144"
            height="144"
            rx="6"
            fill="var(--plate-bg)"
            stroke={hiDted ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth={hiDted ? 1.75 : 1.3}
          />
          <clipPath id="tbz-dted-clip">
            <rect x="2" y="2" width="140" height="140" rx="4" />
          </clipPath>
          <g clipPath="url(#tbz-dted-clip)">
            {DTED_CELLS.map((c) => (
              <rect
                key={`${c.ix}-${c.iy}`}
                x={2 + c.ix * (140 / 12)}
                y={2 + c.iy * (140 / 12)}
                width={140 / 12 + 0.4}
                height={140 / 12 + 0.4}
                fill="currentColor"
                fillOpacity={0.05 + c.h * 0.62}
              />
            ))}
            {/* Peak elevation crosshair rings */}
            <circle cx="40" cy="43" r="14" fill="none" stroke="var(--bg)" strokeWidth="1" strokeOpacity="0.6" />
            <circle cx="40" cy="43" r="26" fill="none" stroke="var(--bg)" strokeWidth="0.9" strokeOpacity="0.38" />
            <circle cx="106" cy="95" r="13" fill="none" stroke="var(--bg)" strokeWidth="1" strokeOpacity="0.58" />
            <circle cx="106" cy="95" r="24" fill="none" stroke="var(--bg)" strokeWidth="0.9" strokeOpacity="0.35" />
          </g>
          <text x="158" y="64" fill="currentColor" fontSize="13.5" fontWeight="600" letterSpacing="-0.2">
            DTED 2 Heightmap
          </text>
          <text x="158" y="82" fill="currentColor" fontSize="10.5" opacity="0.6">
            30m Elevation Grid
          </text>
          <text x="158" y="98" fill="currentColor" fontSize="10" opacity="0.48">
            Z-Vertex Displacement
          </text>
        </g>

        {/* CENTER: Merging Extrusion Connectors */}
        <g fill="none">
          <path
            d="M 336 94 C 368 94, 368 194, 398 194"
            className="signal-flow-slow"
            stroke={hiOsm ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiOsm ? 0.95 : 0.42}
            strokeWidth={hiOsm ? 1.9 : 1.35}
          />
          <path
            d="M 336 284 C 368 284, 368 194, 398 194"
            className="signal-flow-slow"
            stroke={hiDted ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiDted ? 0.95 : 0.42}
            strokeWidth={hiDted ? 1.9 : 1.35}
          />
          <line
            x1="414"
            y1="194"
            x2="452"
            y2="194"
            className="signal-flow-slow"
            stroke={focus ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={focus ? 0.95 : 0.5}
            strokeWidth={focus ? 1.9 : 1.4}
          />
          <polygon
            points="450,189 459,194 450,199"
            fill={focus ? 'var(--accent)' : 'currentColor'}
            fillOpacity={focus ? 0.95 : 0.6}
          />
          {/* Plus fusion badge */}
          <circle
            cx="404"
            cy="194"
            r="11"
            fill="var(--bg)"
            stroke={focus ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth="1.4"
          />
          <text x="404" y="198.5" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="700">
            +
          </text>
          <text x="404" y="220" textAnchor="middle" fill="currentColor" fontSize="9.5" opacity="0.58">
            EXTRUDE
          </text>
        </g>

        {/* RIGHT: 3D Extruded Terrain Mesh */}
        <g
          style={{ cursor: 'pointer' }}
          onMouseEnter={() => setFocus('mesh')}
          onMouseLeave={() => setFocus(null)}
        >
          {/* Datum base skirts */}
          <polygon
            points={BAKED_TILE_MESH.skirtLeft}
            fill="var(--plate-bg)"
            stroke="currentColor"
            strokeOpacity="0.32"
            strokeWidth="1"
          />
          <polygon
            points={BAKED_TILE_MESH.skirtRight}
            fill="var(--plate-bg)"
            stroke="currentColor"
            strokeOpacity="0.32"
            strokeWidth="1"
          />
          <polygon
            points={BAKED_TILE_MESH.skirtRight}
            fill="var(--accent)"
            fillOpacity="0.08"
            stroke="none"
          />

          {/* Triangulated elevation facets */}
          {BAKED_TILE_MESH.quads.map((q) => (
            <g key={q.key}>
              <polygon points={q.pts} fill="var(--bg)" stroke="none" />
              <polygon
                points={q.pts}
                fill="var(--accent)"
                fillOpacity={hiDted ? q.shade * 1.45 : q.shade}
                stroke={hiDted ? 'var(--accent)' : 'currentColor'}
                strokeOpacity={hiDted ? 0.55 : 0.34}
                strokeWidth="0.75"
                strokeLinejoin="round"
              />
              <polyline
                points={q.diag}
                fill="none"
                stroke={hiDted ? 'var(--accent)' : 'currentColor'}
                strokeOpacity={hiDted ? 0.28 : 0.16}
                strokeWidth="0.6"
              />
            </g>
          ))}

          {/* Draped OSM river & road vectors on the 3D terrain */}
          <polyline
            points={BAKED_TILE_MESH.river3D}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={hiOsm ? 3.2 : 2.1}
            strokeOpacity={hiOsm ? 0.95 : 0.65}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={BAKED_TILE_MESH.road3D}
            fill="none"
            stroke="currentColor"
            strokeWidth={hiOsm ? 2.2 : 1.45}
            strokeOpacity={hiOsm ? 0.95 : 0.72}
            strokeDasharray="5 3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <text x="612" y="346" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="600">
            3D Extruded Terrain Tile
          </text>
          <text x="612" y="364" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.58">
            Textured Mesh · Draped OSM Vectors · DTED 2 Relief
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 5. Waypoints -> Timestep Kinematics -> JSON Export Pipeline
 * ========================================================================== */
function interpolateSegment(a, b, count) {
  const ptsOut = [];
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    ptsOut.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return ptsOut;
}

function samplePath(waypoints, perSeg) {
  const out = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    out.push(...interpolateSegment(waypoints[i], waypoints[i + 1], perSeg[i] ?? 2));
  }
  return out;
}

/** Crisp top-down 2D aircraft silhouette rotated to headingDeg */
function AircraftGlyph({ x, y, headingDeg = 0 }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${headingDeg})`}>
      <path
        d="M 0 -13 L 2.2 -4 L 12 1 L 12 3.5 L 2.2 1.2 L 1.8 8.5 L 5.5 11 L 5.5 12.8 L 0 11.2 L -5.5 12.8 L -5.5 11 L -1.8 8.5 L -2.2 1.2 L -12 3.5 L -12 1 L -2.2 -4 Z"
        fill="var(--bg)"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </g>
  );
}

const JSON_PATH_A = [
  [54, 186],
  [76, 152],
  [48, 108],
  [72, 68],
  [86, 30],
];
const JSON_PATH_B = [
  [162, 198],
  [152, 134],
  [174, 98],
  [162, 22],
];
const JSON_SAMPLES_A = samplePath(JSON_PATH_A, [2, 3, 2, 2]);
const JSON_SAMPLES_B = samplePath(JSON_PATH_B, [3, 2, 5]);

export function RfJsonPipelineDiagram() {
  const [active, setActive] = useState(null);

  const cardStroke = (id) => (active === id ? 'var(--accent)' : 'var(--plate-border)');
  const cardWidth = 236;
  const cardHeight = 230;
  const cardY = 20;

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 318"
        role="img"
        aria-label="Three-stage pipeline: User lays down waypoints, RF kinematics are calculated at each timestep, and results are exported to a JSON file"
      >
        {/* Stage connectors */}
        <g fill="none">
          <line
            x1="286"
            y1="135"
            x2="322"
            y2="135"
            className="signal-flow-slow"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <polygon points="320,130.5 328,135 320,139.5" fill="currentColor" fillOpacity="0.6" />

          <line
            x1="564"
            y1="135"
            x2="600"
            y2="135"
            className="signal-flow-slow"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <polygon points="598,130.5 606,135 598,139.5" fill="currentColor" fillOpacity="0.6" />
        </g>

        {/* STAGE 1: User lays down waypoints */}
        <g
          transform={`translate(44, ${cardY})`}
          style={{ cursor: 'pointer' }}
          onMouseEnter={() => setActive('wp')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width={cardWidth}
            height={cardHeight}
            rx="10"
            fill="var(--plate-bg)"
            stroke={cardStroke('wp')}
            strokeWidth={active === 'wp' ? 1.75 : 1.25}
          />
          <polyline
            points={pts(JSON_PATH_A)}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeOpacity="0.82"
          />
          <polyline
            points={pts(JSON_PATH_B)}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeOpacity="0.82"
          />
          {[...JSON_PATH_A, ...JSON_PATH_B].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="5"
              fill="var(--accent)"
              stroke="var(--bg)"
              strokeWidth="1.4"
            />
          ))}
          <AircraftGlyph x={60} y={88} headingDeg={31} />
          <AircraftGlyph x={157} y={166} headingDeg={-9} />

          <text x={cardWidth / 2} y={cardHeight + 28} textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="600">
            User lays down
          </text>
          <text x={cardWidth / 2} y={cardHeight + 46} textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="600">
            waypoints
          </text>
        </g>

        {/* STAGE 2: RF Kinematics calculated at each timestep */}
        <g
          transform={`translate(322, ${cardY})`}
          style={{ cursor: 'pointer' }}
          onMouseEnter={() => setActive('kin')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width={cardWidth}
            height={cardHeight}
            rx="10"
            fill="var(--plate-bg)"
            stroke={cardStroke('kin')}
            strokeWidth={active === 'kin' ? 1.75 : 1.25}
          />
          {/* Subtle RF link rays across corresponding timesteps */}
          {[
            [JSON_SAMPLES_A[2], JSON_SAMPLES_B[2]],
            [JSON_SAMPLES_A[5], JSON_SAMPLES_B[5]],
            [JSON_SAMPLES_A[7], JSON_SAMPLES_B[8]],
          ].map(([a, b], i) => (
            <line
              key={i}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          ))}
          <polyline
            points={pts(JSON_PATH_A)}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.4"
            strokeOpacity="0.65"
          />
          <polyline
            points={pts(JSON_PATH_B)}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.4"
            strokeOpacity="0.65"
          />
          {[...JSON_PATH_A, ...JSON_PATH_B].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="5" fill="var(--accent)" stroke="var(--bg)" strokeWidth="1.3" />
          ))}
          {[...JSON_SAMPLES_A, ...JSON_SAMPLES_B].map(([x, y], i) => (
            <circle
              key={`s-${i}`}
              cx={x}
              cy={y}
              r="3.2"
              fill="var(--bg)"
              stroke="currentColor"
              strokeWidth="1.35"
            />
          ))}

          <text x={cardWidth / 2} y={cardHeight + 28} textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="600">
            RF kinematics sampled
          </text>
          <text x={cardWidth / 2} y={cardHeight + 46} textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="600">
            at each timestep
          </text>
        </g>

        {/* STAGE 3: Exported to JSON */}
        <g
          transform={`translate(600, ${cardY})`}
          style={{ cursor: 'pointer' }}
          onMouseEnter={() => setActive('json')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width={cardWidth}
            height={cardHeight}
            rx="10"
            fill="var(--plate-bg)"
            stroke={cardStroke('json')}
            strokeWidth={active === 'json' ? 1.75 : 1.25}
          />

          {/* Folded-corner JSON file icon */}
          <g transform="translate(74, 34)">
            <path
              d="M 8 0 L 64 0 L 88 24 L 88 104 A 8 8 0 0 1 80 112 L 8 112 A 8 8 0 0 1 0 104 L 0 8 A 8 8 0 0 1 8 0 Z"
              fill="var(--bg)"
              stroke="var(--accent)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M 64 0 L 64 24 L 88 24"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <text
              x="22"
              y="34"
              fill="var(--accent)"
              fontSize="16"
              fontWeight="600"
              style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
            >
              {'{i}'}
            </text>
            {/* JSON ribbon pill */}
            <rect
              x="-8"
              y="50"
              width="104"
              height="32"
              rx="6"
              fill="var(--plate-bg)"
              stroke="var(--accent)"
              strokeWidth="1.5"
            />
            <text
              x="44"
              y="71"
              textAnchor="middle"
              fill="currentColor"
              fontSize="15"
              fontWeight="700"
              letterSpacing="1.6"
              style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
            >
              JSON
            </text>
          </g>

          {/* Mini kinematic telemetry preview */}
          <text
            x={cardWidth / 2}
            y="176"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10"
            opacity="0.62"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
          >
            {'"t": 0.1s · "fspl": -94.2 dB'}
          </text>
          <text
            x={cardWidth / 2}
            y="194"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10"
            opacity="0.62"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
          >
            {'"doppler": +142.8 Hz'}
          </text>

          <text x={cardWidth / 2} y={cardHeight + 28} textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="600">
            Results recorded &amp;
          </text>
          <text x={cardWidth / 2} y={cardHeight + 46} textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="600">
            exported to JSON
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 6. Radial Velocity Interpolation Diagram
 * ========================================================================== */
const RAD_WAYPOINTS = [
  { p: [84, 198], speed: '1 m/s', side: 'right' },
  { p: [112, 162], speed: '8 m/s', side: 'left' },
  { p: [76, 114], speed: '10 m/s', side: 'right' },
  { p: [108, 70], speed: '6 m/s', side: 'right' },
  { p: [124, 28], speed: '4 m/s', side: 'right' },
];
const RAD_PTS = RAD_WAYPOINTS.map((w) => w.p);
const RAD_SAMPLES = samplePath(RAD_PTS, [2, 3, 2, 2]);

export function RadialVelocityDiagram() {
  const [active, setActive] = useState(null);
  const cardStroke = (id) => (active === id ? 'var(--accent)' : 'var(--plate-border)');

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 318"
        role="img"
        aria-label="Three-step radial velocity computation: save locations and velocities from user, interpolate position using velocity and sample frequency, and output radial velocities"
      >
        {/* Connectors */}
        <g fill="none">
          <line
            x1="274"
            y1="134"
            x2="306"
            y2="134"
            className="signal-flow-slow"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <polygon points="304,129.5 312,134 304,138.5" fill="currentColor" fillOpacity="0.6" />

          <line
            x1="538"
            y1="134"
            x2="570"
            y2="134"
            className="signal-flow-slow"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <polygon points="568,129.5 576,134 568,138.5" fill="currentColor" fillOpacity="0.6" />
        </g>

        {/* STEP 1: Save locations & velocities */}
        <g
          transform="translate(44, 20)"
          style={{ cursor: 'pointer' }}
          onMouseEnter={() => setActive('s1')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="230"
            height="228"
            rx="10"
            fill="var(--plate-bg)"
            stroke={cardStroke('s1')}
            strokeWidth={active === 's1' ? 1.75 : 1.25}
          />
          <polyline points={pts(RAD_PTS)} fill="none" stroke="var(--accent)" strokeWidth="1.75" />
          {RAD_WAYPOINTS.map((w, i) => (
            <g key={i}>
              <circle cx={w.p[0]} cy={w.p[1]} r="5.2" fill="var(--accent)" stroke="var(--bg)" strokeWidth="1.4" />
              <text
                x={w.side === 'right' ? w.p[0] + 14 : w.p[0] - 14}
                y={w.p[1] + 4}
                textAnchor={w.side === 'right' ? 'start' : 'end'}
                fill="currentColor"
                fontSize="12"
                fontWeight="600"
                style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
              >
                {w.speed}
              </text>
            </g>
          ))}
          <text x="115" y="256" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="600">
            Save locations &amp;
          </text>
          <text x="115" y="274" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="600">
            velocities from user
          </text>
        </g>

        {/* STEP 2: Interpolate positions */}
        <g
          transform="translate(312, 20)"
          style={{ cursor: 'pointer' }}
          onMouseEnter={() => setActive('s2')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="226"
            height="228"
            rx="10"
            fill="var(--plate-bg)"
            stroke={cardStroke('s2')}
            strokeWidth={active === 's2' ? 1.75 : 1.25}
          />
          <g transform="translate(8, 0)">
            <polyline points={pts(RAD_PTS)} fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeOpacity="0.72" />
            {RAD_PTS.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="5.2" fill="var(--accent)" stroke="var(--bg)" strokeWidth="1.4" />
            ))}
            {RAD_SAMPLES.map(([x, y], i) => (
              <circle
                key={`rs-${i}`}
                cx={x}
                cy={y}
                r="3.4"
                fill="var(--bg)"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            ))}
          </g>
          <text x="113" y="256" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="600">
            Interpolate position by
          </text>
          <text x="113" y="274" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="600">
            velocity &amp; sample rate
          </text>
        </g>

        {/* STEP 3: Output List<Velocity> */}
        <g
          transform="translate(576, 20)"
          style={{ cursor: 'pointer' }}
          onMouseEnter={() => setActive('s3')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="260"
            height="228"
            rx="10"
            fill="var(--plate-bg)"
            stroke={cardStroke('s3')}
            strokeWidth={active === 's3' ? 1.75 : 1.25}
          />

          {/* Compact trajectory on left of card */}
          <g transform="translate(-32, 20) scale(0.84)">
            <polyline points={pts(RAD_PTS)} fill="none" stroke="var(--accent)" strokeWidth="1.7" />
            {RAD_PTS.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="5" fill="var(--accent)" />
            ))}
            {RAD_SAMPLES.map(([x, y], i) => (
              <circle key={`rs2-${i}`} cx={x} cy={y} r="3.2" fill="var(--bg)" stroke="currentColor" strokeWidth="1.4" />
            ))}
          </g>

          {/* Inner arrow */}
          <line x1="88" y1="114" x2="112" y2="114" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.4" />
          <polygon points="110,110 117,114 110,118" fill="currentColor" fillOpacity="0.7" />

          {/* List<Velocity> output pill */}
          <rect
            x="122"
            y="92"
            width="124"
            height="44"
            rx="7"
            fill="var(--bg)"
            stroke="var(--accent)"
            strokeWidth="1.5"
          />
          <text
            x="184"
            y="118.5"
            textAnchor="middle"
            fill="currentColor"
            fontSize="12.5"
            fontWeight="600"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
          >
            {'List<Velocity>'}
          </text>

          <text
            x="184"
            y="158"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10.5"
            opacity="0.6"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
          >
            v_r = (v₂ − v₁) · r̂
          </text>

          <text x="130" y="256" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="600">
            Calculate radial velocities
          </text>
          <text x="130" y="274" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="600">
            from positions &amp; velocities
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 7. Final RF Calculation: 5 Inputs -> Free-Space Path Loss & Doppler
 * ========================================================================== */
const RF_INPUTS = [
  { id: 'radv', label: 'Radial Velocity', sub: 'v_r · m/s', y: 42, feeds: ['doppler'] },
  { id: 'freq', label: 'Frequency', sub: 'f_c · Hz', y: 108, feeds: ['fspl', 'doppler'] },
  { id: 'tx', label: 'TX / RX Role', sub: 'Link Direction', y: 174, feeds: ['fspl', 'doppler'] },
  { id: 'ant', label: 'Antenna Pattern', sub: 'Gain · G(θ, φ)', y: 240, feeds: ['fspl'] },
  { id: 'ypr', label: 'Yaw, Pitch, Roll', sub: '3D Attitude', y: 306, feeds: ['fspl'] },
];

const RF_OUTPUTS = [
  { id: 'fspl', label: 'Free-Space Path Loss', sub: 'FSPL · dB attenuation', y: 136 },
  { id: 'doppler', label: 'Doppler Shift', sub: 'Δf = (v_r / c) · f_c', y: 212 },
];

export function RfFinalCalcDiagram() {
  const [hovered, setHovered] = useState(null); // input id | output id | null

  const isInputActive = (inp) => {
    if (!hovered) return false;
    if (hovered === inp.id) return true;
    return inp.feeds.includes(hovered);
  };

  const isOutputActive = (out) => {
    if (!hovered) return false;
    if (hovered === out.id) return true;
    const match = RF_INPUTS.find((i) => i.id === hovered);
    return match ? match.feeds.includes(out.id) : false;
  };

  const inX = 68;
  const inW = 246;
  const inH = 50;
  const busX = 398;
  const hubX = 466;
  const outX = 564;
  const outW = 250;
  const outH = 58;

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 390"
        role="img"
        aria-label="RF physics calculation combining Radial Velocity, Frequency, TX/RX Role, Antenna Pattern, and Yaw Pitch Roll into Free-Space Path Loss and Doppler Shift"
      >
        {/* Left collector bus */}
        <line
          x1={busX}
          y1={RF_INPUTS[0].y + inH / 2}
          x2={busX}
          y2={RF_INPUTS[RF_INPUTS.length - 1].y + inH / 2}
          stroke={hovered ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hovered ? 0.85 : 0.35}
          strokeWidth="1.5"
        />

        {/* Input branches */}
        {RF_INPUTS.map((inp) => {
          const hi = isInputActive(inp);
          const cy = inp.y + inH / 2;
          return (
            <line
              key={`in-l-${inp.id}`}
              x1={inX + inW}
              y1={cy}
              x2={busX}
              y2={cy}
              className="signal-flow-slow"
              stroke={hi ? 'var(--accent)' : 'currentColor'}
              strokeOpacity={hi ? 0.95 : hovered ? 0.18 : 0.42}
              strokeWidth={hi ? 2 : 1.35}
            />
          );
        })}

        {/* Bus -> Hub -> Output split */}
        <line
          x1={busX}
          y1={199}
          x2={hubX - 42}
          y2={199}
          className="signal-flow-slow"
          stroke={hovered ? 'var(--accent)' : 'currentColor'}
          strokeOpacity={hovered ? 0.95 : 0.45}
          strokeWidth={hovered ? 2 : 1.45}
        />

        {/* Right splitter */}
        {RF_OUTPUTS.map((out) => {
          const hi = isOutputActive(out);
          const cy = out.y + outH / 2;
          return (
            <g key={`out-l-${out.id}`}>
              <path
                d={`M ${hubX + 42} 199 L ${hubX + 64} 199 L ${hubX + 64} ${cy} L ${outX - 6} ${cy}`}
                fill="none"
                className="signal-flow-slow"
                stroke={hi ? 'var(--accent)' : 'currentColor'}
                strokeOpacity={hi ? 0.95 : hovered ? 0.18 : 0.45}
                strokeWidth={hi ? 2 : 1.4}
              />
              <polygon
                points={`${outX - 8},${cy - 4.5} ${outX},${cy} ${outX - 8},${cy + 4.5}`}
                fill={hi ? 'var(--accent)' : 'currentColor'}
                fillOpacity={hi ? 0.95 : hovered ? 0.2 : 0.6}
              />
            </g>
          );
        })}

        {/* Center TrailblazerMath DLL Pill */}
        <g>
          <rect
            x={hubX - 42}
            y={179}
            width="84"
            height="40"
            rx="8"
            fill="var(--bg)"
            stroke={hovered ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth="1.5"
          />
          <text
            x={hubX}
            y={197}
            textAnchor="middle"
            fill="currentColor"
            fontSize="10.5"
            fontWeight="700"
            letterSpacing="0.3"
          >
            RF DLL
          </text>
          <text x={hubX} y={211} textAnchor="middle" fill="currentColor" fontSize="9" opacity="0.58">
            Factory
          </text>
        </g>

        {/* Left: 5 Input Parameter Cards */}
        {RF_INPUTS.map((inp) => {
          const hi = isInputActive(inp);
          const dim = hovered && !hi;
          return (
            <g
              key={inp.id}
              style={{ opacity: dim ? 0.35 : 1, transition: 'opacity 150ms ease', cursor: 'pointer' }}
              onMouseEnter={() => setHovered(inp.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <rect
                x={inX}
                y={inp.y}
                width={inW}
                height={inH}
                rx="8"
                fill="var(--plate-bg)"
                stroke={hi ? 'var(--accent)' : 'var(--plate-border)'}
                strokeWidth={hi ? 1.75 : 1.25}
              />
              <text
                x={inX + 18}
                y={inp.y + 23}
                fill="currentColor"
                fontSize="13.5"
                fontWeight="600"
                letterSpacing="-0.2"
              >
                {inp.label}
              </text>
              <text
                x={inX + 18}
                y={inp.y + 39}
                fill="currentColor"
                fontSize="10.5"
                opacity="0.58"
                style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
              >
                {inp.sub}
              </text>
            </g>
          );
        })}

        {/* Right: 2 Output Result Cards */}
        {RF_OUTPUTS.map((out) => {
          const hi = isOutputActive(out);
          const dim = hovered && !hi;
          return (
            <g
              key={out.id}
              style={{ opacity: dim ? 0.35 : 1, transition: 'opacity 150ms ease', cursor: 'pointer' }}
              onMouseEnter={() => setHovered(out.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <rect
                x={outX}
                y={out.y}
                width={outW}
                height={outH}
                rx="9"
                fill="var(--plate-bg)"
                stroke={hi ? 'var(--accent)' : 'var(--plate-border)'}
                strokeWidth={hi ? 1.85 : 1.35}
              />
              <text
                x={outX + 18}
                y={out.y + 26}
                fill="currentColor"
                fontSize="14"
                fontWeight="650"
                letterSpacing="-0.2"
              >
                {out.label}
              </text>
              <text
                x={outX + 18}
                y={out.y + 44}
                fill="currentColor"
                fontSize="10.5"
                opacity="0.62"
                style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
              >
                {out.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 8. Hardware-in-the-Loop Interface Pipeline (User -> Git -> Linux -> Emulator)
 * ========================================================================== */
export function HardwareInterfaceDiagram() {
  const [active, setActive] = useState(null); // 'user' | 'git' | 'linux' | 'hil' | null

  const hiNode = (id) => active === id;
  const hiLink = (a, b) => active === a || active === b;
  const nodeStroke = (id) => (hiNode(id) ? 'var(--accent)' : 'var(--plate-border)');
  const nodeOpacity = (id) => (active && active !== id ? 0.42 : 1);

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 356"
        role="img"
        aria-label="Hardware-in-the-loop pipeline: User Machine generates JSON and pushes via SSH script to a Git Repo, Linux Host polls and pulls updates, and streams JSON over DDS pub/sub to the RF Channel Emulator"
      >
        {/* LINK 1: User Machine -> Git Repo (SSH push) */}
        <g>
          <path
            d="M 140 166 L 140 76 L 268 76"
            fill="none"
            className="signal-flow-slow"
            stroke={hiLink('user', 'git') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiLink('user', 'git') ? 0.95 : 0.45}
            strokeWidth={hiLink('user', 'git') ? 2 : 1.4}
          />
          <polygon
            points="266,71.5 274,76 266,80.5"
            fill={hiLink('user', 'git') ? 'var(--accent)' : 'currentColor'}
            fillOpacity={hiLink('user', 'git') ? 0.95 : 0.6}
          />
          {/* Pill label */}
          <rect
            x="64"
            y="96"
            width="152"
            height="34"
            rx="7"
            fill="var(--bg)"
            stroke={hiLink('user', 'git') ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth="1.2"
          />
          <text
            x="140"
            y="111"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10.5"
            fontWeight="600"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
          >
            .sh → git push
          </text>
          <text x="140" y="124" textAnchor="middle" fill="currentColor" fontSize="9.5" opacity="0.58">
            via SSH key
          </text>
        </g>

        {/* LINK 2: Git Repo -> Linux Host (poll & pull) */}
        <g>
          <path
            d="M 434 76 L 520 76 L 520 158"
            fill="none"
            className="signal-flow-slow"
            stroke={hiLink('git', 'linux') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiLink('git', 'linux') ? 0.95 : 0.45}
            strokeWidth={hiLink('git', 'linux') ? 2 : 1.4}
          />
          <polygon
            points="515.5,156 520,164 524.5,156"
            fill={hiLink('git', 'linux') ? 'var(--accent)' : 'currentColor'}
            fillOpacity={hiLink('git', 'linux') ? 0.95 : 0.6}
          />
          {/* Pill label */}
          <rect
            x="442"
            y="96"
            width="156"
            height="34"
            rx="7"
            fill="var(--bg)"
            stroke={hiLink('git', 'linux') ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth="1.2"
          />
          <text
            x="520"
            y="111"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10.5"
            fontWeight="600"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
          >
            .sh → git pull
          </text>
          <text x="520" y="124" textAnchor="middle" fill="currentColor" fontSize="9.5" opacity="0.58">
            polls for updates
          </text>
        </g>

        {/* LINK 3: Linux Host -> Channel Emulator (DDS pub/sub) */}
        <g>
          <line
            x1="560"
            y1="236"
            x2="650"
            y2="236"
            className="signal-flow-slow"
            stroke={hiLink('linux', 'hil') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiLink('linux', 'hil') ? 0.95 : 0.45}
            strokeWidth={hiLink('linux', 'hil') ? 2 : 1.45}
          />
          <polygon
            points="648,231.5 656,236 648,240.5"
            fill={hiLink('linux', 'hil') ? 'var(--accent)' : 'currentColor'}
            fillOpacity={hiLink('linux', 'hil') ? 0.95 : 0.6}
          />
          <rect
            x="568"
            y="252"
            width="78"
            height="30"
            rx="6"
            fill="var(--bg)"
            stroke={hiLink('linux', 'hil') ? 'var(--accent)' : 'var(--plate-border)'}
            strokeWidth="1.2"
          />
          <text
            x="607"
            y="265"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10"
            fontWeight="600"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
          >
            DDS
          </text>
          <text x="607" y="277" textAnchor="middle" fill="currentColor" fontSize="9" opacity="0.58">
            pub / sub
          </text>
        </g>

        {/* NODE TOP-CENTER: Git Repository */}
        <g
          transform="translate(276, 36)"
          style={{ opacity: nodeOpacity('git'), transition: 'opacity 160ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('git')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="158"
            height="78"
            rx="10"
            fill="var(--plate-bg)"
            stroke={nodeStroke('git')}
            strokeWidth={hiNode('git') ? 1.8 : 1.3}
          />
          {/* Crisp Git branch glyph */}
          <g transform="translate(24, 21)" stroke="var(--accent)" strokeWidth="1.7" fill="none">
            <circle cx="8" cy="7" r="4" fill="var(--bg)" />
            <circle cx="8" cy="29" r="4" fill="var(--bg)" />
            <circle cx="24" cy="14" r="4" fill="var(--bg)" />
            <line x1="8" y1="11" x2="8" y2="25" />
            <path d="M 8 25 C 8 18, 24 22, 24 18" />
          </g>
          <text x="64" y="38" fill="currentColor" fontSize="13.5" fontWeight="650" letterSpacing="-0.2">
            Git Repo
          </text>
          <text x="64" y="55" fill="currentColor" fontSize="10.5" opacity="0.58">
            JSON Sync Hub
          </text>
        </g>

        {/* NODE 1 (Bottom-Left): User Machine */}
        <g
          transform="translate(46, 166)"
          style={{ opacity: nodeOpacity('user'), transition: 'opacity 160ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('user')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="188"
            height="140"
            rx="10"
            fill="var(--plate-bg)"
            stroke={nodeStroke('user')}
            strokeWidth={hiNode('user') ? 1.8 : 1.3}
          />
          {/* Workstation monitor glyph */}
          <g transform="translate(56, 20)" stroke="currentColor" strokeWidth="1.4" fill="none">
            <rect x="0" y="0" width="76" height="48" rx="4" fill="var(--bg)" />
            {/* Tiny JSON code lines inside screen */}
            <line x1="10" y1="13" x2="36" y2="13" stroke="var(--accent)" strokeWidth="1.6" />
            <line x1="14" y1="22" x2="56" y2="22" strokeOpacity="0.45" />
            <line x1="14" y1="30" x2="48" y2="30" strokeOpacity="0.45" />
            <line x1="10" y1="38" x2="28" y2="38" stroke="var(--accent)" strokeWidth="1.6" />
            {/* Stand */}
            <line x1="38" y1="48" x2="38" y2="56" />
            <line x1="24" y1="56" x2="52" y2="56" />
          </g>
          <text x="94" y="102" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="650">
            User Machine
          </text>
          <text x="94" y="120" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.58">
            Generates scenario JSON
          </text>
        </g>

        {/* NODE 2 (Bottom-Center): Linux Host */}
        <g
          transform="translate(372, 166)"
          style={{ opacity: nodeOpacity('linux'), transition: 'opacity 160ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('linux')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="188"
            height="140"
            rx="10"
            fill="var(--plate-bg)"
            stroke={nodeStroke('linux')}
            strokeWidth={hiNode('linux') ? 1.8 : 1.3}
          />
          {/* Linux terminal window glyph */}
          <g transform="translate(56, 20)" stroke="currentColor" strokeWidth="1.4" fill="none">
            <rect x="0" y="0" width="76" height="48" rx="4" fill="var(--bg)" />
            <line x1="0" y1="11" x2="76" y2="11" strokeOpacity="0.3" />
            <circle cx="8" cy="5.5" r="1.5" fill="currentColor" stroke="none" opacity="0.5" />
            <circle cx="14" cy="5.5" r="1.5" fill="currentColor" stroke="none" opacity="0.5" />
            <text
              x="9"
              y="26"
              fill="var(--accent)"
              stroke="none"
              fontSize="10"
              fontWeight="700"
              style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
            >
              {'$ ./run.sh'}
            </text>
            <line x1="9" y1="36" x2="54" y2="36" strokeOpacity="0.45" />
            <line x1="38" y1="48" x2="38" y2="56" />
            <line x1="24" y1="56" x2="52" y2="56" />
          </g>
          <text x="94" y="102" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="650">
            Linux Host
          </text>
          <text x="94" y="120" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.58">
            Hardware interface bridge
          </text>
        </g>

        {/* NODE 3 (Bottom-Right): Channel Emulator (HIL) */}
        <g
          transform="translate(658, 166)"
          style={{ opacity: nodeOpacity('hil'), transition: 'opacity 160ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('hil')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="180"
            height="140"
            rx="10"
            fill="var(--plate-bg)"
            stroke={nodeStroke('hil')}
            strokeWidth={hiNode('hil') ? 1.8 : 1.3}
          />
          {/* Rackmount RF Channel Emulator chassis */}
          <g transform="translate(36, 20)" stroke="currentColor" strokeWidth="1.35" fill="none">
            <rect x="0" y="0" width="108" height="54" rx="4" fill="var(--bg)" />
            {/* Mini RF waveform screen */}
            <rect x="8" y="8" width="52" height="24" rx="2" strokeOpacity="0.45" />
            <path
              d="M 11 21 Q 18 11, 24 20 T 38 19 T 56 20"
              stroke="var(--accent)"
              strokeWidth="1.5"
            />
            {/* SMA RF connector jacks */}
            <circle cx="76" cy="14" r="4" />
            <circle cx="76" cy="14" r="1.3" fill="var(--accent)" stroke="none" />
            <circle cx="92" cy="14" r="4" />
            <circle cx="92" cy="14" r="1.3" fill="var(--accent)" stroke="none" />
            <circle cx="76" cy="28" r="4" />
            <circle cx="76" cy="28" r="1.3" fill="currentColor" stroke="none" opacity="0.5" />
            <circle cx="92" cy="28" r="4" />
            <circle cx="92" cy="28" r="1.3" fill="currentColor" stroke="none" opacity="0.5" />
            {/* Bottom vent & status bar */}
            <line x1="8" y1="42" x2="60" y2="42" strokeOpacity="0.35" strokeDasharray="4 3" />
            <circle cx="92" cy="42" r="2.6" fill="var(--accent)" stroke="none" />
          </g>
          <text x="90" y="102" textAnchor="middle" fill="currentColor" fontSize="13.5" fontWeight="650">
            Channel Emulator
          </text>
          <text x="90" y="120" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.58">
            HIL simulation active
          </text>
        </g>
      </svg>
    </figure>
  );
}

/* ============================================================================
 * 9. Trailblazer Model-View-Controller (MVC) Architecture
 * ========================================================================== */
export function TrailblazerMvcDiagram() {
  const [active, setActive] = useState(null); // 'controller' | 'view' | 'model' | 'user' | null

  const hiNode = (id) => active === id;
  const hiEdge = (a, b) => active === a || active === b;
  const nodeStroke = (id) => (hiNode(id) ? 'var(--accent)' : 'var(--plate-border)');
  const nodeOpacity = (id) => (active && active !== id ? 0.38 : 1);

  return (
    <figure className="diagram-plate">
      <svg
        className="diagram-svg"
        viewBox="0 0 880 420"
        role="img"
        aria-label="Trailblazer Model-View-Controller architecture showing Request from User to Controller, bidirectional data flow between Controller and Model, Send Data from Controller to View, and Response from View to User"
      >
        <defs>
          <marker
            id="tbz-mvc-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="currentColor" />
          </marker>
          <marker
            id="tbz-mvc-arrow-accent"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--accent)" />
          </marker>
        </defs>

        {/* EDGE 1: User -> Controller (Request) */}
        <g>
          <line
            x1="440"
            y1="336"
            x2="440"
            y2="122"
            className="signal-flow-slow"
            stroke={hiEdge('user', 'controller') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiEdge('user', 'controller') ? 0.95 : 0.48}
            strokeWidth={hiEdge('user', 'controller') ? 2 : 1.45}
            markerEnd={hiEdge('user', 'controller') ? 'url(#tbz-mvc-arrow-accent)' : 'url(#tbz-mvc-arrow)'}
          />
          <text
            x="426"
            y="236"
            textAnchor="end"
            fill="currentColor"
            fontSize="12"
            fontStyle="italic"
            opacity={hiEdge('user', 'controller') ? 0.95 : 0.68}
          >
            Request
          </text>
        </g>

        {/* EDGE 2: Controller -> View (Send Data) */}
        <g>
          <line
            x1="316"
            y1="82"
            x2="206"
            y2="180"
            className="signal-flow-slow"
            stroke={hiEdge('controller', 'view') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiEdge('controller', 'view') ? 0.95 : 0.48}
            strokeWidth={hiEdge('controller', 'view') ? 2 : 1.45}
            markerEnd={hiEdge('controller', 'view') ? 'url(#tbz-mvc-arrow-accent)' : 'url(#tbz-mvc-arrow)'}
          />
          <text
            x="244"
            y="118"
            textAnchor="end"
            fill="currentColor"
            fontSize="12"
            fontStyle="italic"
            opacity={hiEdge('controller', 'view') ? 0.95 : 0.68}
          >
            Send data
          </text>
        </g>

        {/* EDGE 3: View -> User (Response) */}
        <g>
          <line
            x1="216"
            y1="274"
            x2="352"
            y2="362"
            className="signal-flow-slow"
            stroke={hiEdge('view', 'user') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiEdge('view', 'user') ? 0.95 : 0.48}
            strokeWidth={hiEdge('view', 'user') ? 2 : 1.45}
            markerEnd={hiEdge('view', 'user') ? 'url(#tbz-mvc-arrow-accent)' : 'url(#tbz-mvc-arrow)'}
          />
          <text
            x="264"
            y="334"
            textAnchor="end"
            fill="currentColor"
            fontSize="12"
            fontStyle="italic"
            opacity={hiEdge('view', 'user') ? 0.95 : 0.68}
          >
            Response
          </text>
        </g>

        {/* EDGE 4 & 5: Controller <-> Model (Request data / Response data) */}
        <g>
          {/* Controller -> Model (lower diagonal) */}
          <line
            x1="564"
            y1="88"
            x2="664"
            y2="180"
            className="signal-flow-slow"
            stroke={hiEdge('controller', 'model') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiEdge('controller', 'model') ? 0.95 : 0.48}
            strokeWidth={hiEdge('controller', 'model') ? 2 : 1.45}
            markerEnd={hiEdge('controller', 'model') ? 'url(#tbz-mvc-arrow-accent)' : 'url(#tbz-mvc-arrow)'}
          />
          {/* Model -> Controller (upper parallel diagonal) */}
          <line
            x1="678"
            y1="168"
            x2="578"
            y2="76"
            className="signal-flow-slow"
            stroke={hiEdge('controller', 'model') ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={hiEdge('controller', 'model') ? 0.95 : 0.48}
            strokeWidth={hiEdge('controller', 'model') ? 2 : 1.45}
            markerEnd={hiEdge('controller', 'model') ? 'url(#tbz-mvc-arrow-accent)' : 'url(#tbz-mvc-arrow)'}
          />
          <text
            x="654"
            y="108"
            textAnchor="start"
            fill="currentColor"
            fontSize="12"
            fontStyle="italic"
            opacity={hiEdge('controller', 'model') ? 0.95 : 0.68}
          >
            Response data
          </text>
          <text
            x="598"
            y="156"
            textAnchor="end"
            fill="currentColor"
            fontSize="12"
            fontStyle="italic"
            opacity={hiEdge('controller', 'model') ? 0.95 : 0.68}
          >
            Request data
          </text>
        </g>

        {/* TOP NODE: Controller */}
        <g
          transform="translate(318, 26)"
          style={{ opacity: nodeOpacity('controller'), transition: 'opacity 160ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('controller')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="244"
            height="88"
            rx="10"
            fill="var(--plate-bg)"
            stroke={nodeStroke('controller')}
            strokeWidth={hiNode('controller') ? 1.85 : 1.3}
          />
          <text x="122" y="34" textAnchor="middle" fill="currentColor" fontSize="15.5" fontWeight="700">
            Controller
          </text>
          <text x="122" y="54" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.62">
            Middleware between backend,
          </text>
          <text x="122" y="69" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.62">
            Unity APIs, and UI
          </text>
        </g>

        {/* LEFT NODE: View */}
        <g
          transform="translate(86, 184)"
          style={{ opacity: nodeOpacity('view'), transition: 'opacity 160ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('view')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="216"
            height="86"
            rx="10"
            fill="var(--plate-bg)"
            stroke={nodeStroke('view')}
            strokeWidth={hiNode('view') ? 1.85 : 1.3}
          />
          <text x="108" y="39" textAnchor="middle" fill="currentColor" fontSize="15.5" fontWeight="700">
            View
          </text>
          <text x="108" y="59" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.62">
            Unity UI Component Library
          </text>
        </g>

        {/* RIGHT NODE: Model */}
        <g
          transform="translate(578, 184)"
          style={{ opacity: nodeOpacity('model'), transition: 'opacity 160ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('model')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="216"
            height="86"
            rx="10"
            fill="var(--plate-bg)"
            stroke={nodeStroke('model')}
            strokeWidth={hiNode('model') ? 1.85 : 1.3}
          />
          <text x="108" y="34" textAnchor="middle" fill="currentColor" fontSize="15.5" fontWeight="700">
            Model
          </text>
          <text x="108" y="54" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.62">
            SQLite database, RF physics,
          </text>
          <text x="108" y="69" textAnchor="middle" fill="currentColor" fontSize="10.5" opacity="0.62">
            and JSON generation
          </text>
        </g>

        {/* BOTTOM NODE: User */}
        <g
          transform="translate(358, 340)"
          style={{ opacity: nodeOpacity('user'), transition: 'opacity 160ms ease', cursor: 'pointer' }}
          onMouseEnter={() => setActive('user')}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x="0"
            y="0"
            width="164"
            height="54"
            rx="27"
            fill="var(--plate-bg)"
            stroke={nodeStroke('user')}
            strokeWidth={hiNode('user') ? 1.85 : 1.3}
          />
          <text x="82" y="32" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="700">
            User
          </text>
        </g>
      </svg>
    </figure>
  );
}
