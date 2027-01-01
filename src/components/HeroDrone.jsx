import React, { useEffect, useRef } from 'react';
import { useTheme } from '../theme/ThemeContext';

const BAYER_4X4 = [
  [ 0,  8,  2, 10],
  [12,  4, 14,  6],
  [ 3, 11,  1,  9],
  [15,  7, 13,  5],
];

// Clean, iconic Quadcopter UAV — bold readable silhouette with refined mechanical details
const DRONE_3D_PARTS = [
  // Core chassis & underslung battery
  { type: 'box', size: [1.05, 0.34, 0.92], position: [0, -0.4, -0.05] },
  { type: 'box', size: [1.62, 0.14, 1.72], position: [0, -0.15, 0] },
  { type: 'box', size: [1.14, 0.14, 1.24], position: [0,  0.03, 0] },
  { type: 'box', size: [1.52, 0.12, 1.62], position: [0,  0.22, 0] },

  // Sleek front camera pod & lens (+Z)
  { type: 'box', size: [0.56, 0.34, 0.42], position: [0, -0.22, 0.98] },
  { type: 'cylinder', radius: 0.15, height: 0.24, segments: 18, position: [0, -0.22, 1.26], rotation: [90, 0, 0] },

  // Two-tier top LiDAR dome
  { type: 'cylinder', radiusTop: 0.34, radiusBottom: 0.4, height: 0.16, segments: 20, position: [0, 0.36, 0.05] },
  { type: 'cylinder', radiusTop: 0.28, radiusBottom: 0.33, height: 0.22, segments: 20, position: [0, 0.54, 0.05] },

  // 4 diagonal carbon booms
  { type: 'box', size: [4.95, 0.14, 0.22], position: [0, 0.03, 0], rotation: [0,  45, 0] },
  { type: 'box', size: [4.95, 0.14, 0.22], position: [0, 0.03, 0], rotation: [0, -45, 0] },

  // 4 brushless motors + spinner cones + clean rotor discs
  ...[[-1.68, 1.68], [1.68, 1.68], [-1.68, -1.68], [1.68, -1.68]].flatMap(([mx, mz]) => [
    { type: 'cylinder', radius: 0.28, height: 0.38, segments: 20, position: [mx, 0.2, mz] },
    { type: 'cylinder', radiusTop: 0.06, radiusBottom: 0.14, height: 0.16, segments: 14, position: [mx, 0.48, mz] },
    { type: 'cylinder', radius: 0.98, height: 0.04, segments: 26, position: [mx, 0.44, mz] },
  ]),
];

const deg2rad = (d) => (d * Math.PI) / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function rotateEuler(v, rotDeg) {
  const [rx, ry, rz] = (rotDeg || [0, 0, 0]).map(deg2rad);
  let [x, y, z] = v;
  if (rx) { const c = Math.cos(rx), s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c]; }
  if (ry) { const c = Math.cos(ry), s = Math.sin(ry); [x, z] = [x * c + z * s, -x * s + z * c]; }
  if (rz) { const c = Math.cos(rz), s = Math.sin(rz); [x, y] = [x * c - y * s, x * s + y * c]; }
  return [x, y, z];
}

function buildBox(p) {
  const [w, h, d] = p.size || [1, 1, 1];
  const x = w / 2, y = h / 2, z = d / 2;
  return {
    vertices: [[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z]],
    faces: [[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7],[3,2,6,7],[4,5,1,0]],
  };
}

function buildCylinder(p) {
  const rt = p.radiusTop ?? p.radius ?? 0.5;
  const rb = p.radiusBottom ?? p.radius ?? 0.5;
  const hy = (p.height ?? 1) / 2;
  const segs = p.segments ?? 20;
  const vertices = [], faces = [], bCap = [], tCap = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    vertices.push([rb * Math.cos(a), -hy, rb * Math.sin(a)]);
    vertices.push([rt * Math.cos(a),  hy, rt * Math.sin(a)]);
  }
  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    faces.push([2 * i, 2 * i + 1, 2 * n + 1, 2 * n]);
    bCap.push(2 * i);
    tCap.unshift(2 * i + 1);
  }
  if (rb > 1e-6) faces.push(bCap);
  if (rt > 1e-6) faces.push(tCap);
  return { vertices, faces };
}

const BAKED_PARTS = DRONE_3D_PARTS.map((part) => {
  const geom = part.type === 'cylinder' ? buildCylinder(part) : buildBox(part);
  const pos = part.position || [0, 0, 0];
  const worldVerts = geom.vertices.map((v) => {
    const r = rotateEuler(v, part.rotation);
    return [r[0] + pos[0], r[1] + pos[1], r[2] + pos[2]];
  });

  const edgeAdjacency = new Map();
  geom.faces.forEach((idxs, fi) => {
    for (let i = 0; i < idxs.length; i++) {
      const a = idxs[i];
      const b = idxs[(i + 1) % idxs.length];
      const k = a < b ? `${a}_${b}` : `${b}_${a}`;
      if (!edgeAdjacency.has(k)) edgeAdjacency.set(k, []);
      edgeAdjacency.get(k).push(fi);
    }
  });

  return { worldVerts, faces: geom.faces, edgeAdjacency };
});

const LIGHT_DIR = norm([0.45, 0.8, 0.55]);
const CREASE_COS = Math.cos(deg2rad(25));
const TWO_PI = Math.PI * 2;
const MONO_FONT = '"ibm-plex-mono", ui-monospace, SFMono-Regular, Menlo, monospace';

// --- Canvas 2D Plane Artwork Renderers (in [-100..100]^2 local plane space) ---
function drawPcbElectrical(ctx, ink) {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;

  // Dashed silkscreen border
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 0.9;
  ctx.setLineDash([3, 3]);
  ctx.strokeRect(-82, -82, 164, 164);

  // Concentric LiDAR rings
  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 0.8;
  ctx.setLineDash([2, 3]);
  for (const r of [34, 54, 74]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TWO_PI);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Central Flight Controller IC + pins
  ctx.globalAlpha = 0.16;
  ctx.fillRect(-18, -18, 36, 36);
  ctx.globalAlpha = 0.95;
  ctx.lineWidth = 1.3;
  ctx.strokeRect(-18, -18, 36, 36);
  ctx.globalAlpha = 0.45;
  ctx.fillRect(-10, -10, 20, 20);

  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (let i = -12; i <= 12; i += 6) {
    ctx.moveTo(i, -24); ctx.lineTo(i, -18);
    ctx.moveTo(i,  18); ctx.lineTo(i,  24);
    ctx.moveTo(-24, i); ctx.lineTo(-18, i);
    ctx.moveTo( 18, i); ctx.lineTo( 24, i);
  }
  ctx.stroke();

  // 4 diagonal ESC modules + multi-lane bus traces + solder pads
  for (const [dx, dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]) {
    const ex = dx * 56, ey = dy * 56;
    for (const off of [-4, 0, 4]) {
      ctx.globalAlpha = off === 0 ? 0.9 : 0.55;
      ctx.lineWidth = off === 0 ? 1.4 : 0.85;
      ctx.beginPath();
      ctx.moveTo(dx * 22 + off * -dy * 0.7, dy * 22 + off * dx * 0.7);
      ctx.lineTo(ex + off * -dy * 0.7, ey + off * dx * 0.7);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.22;
    ctx.fillRect(ex - 11, ey - 11, 22, 22);
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(ex - 11, ey - 11, 22, 22);

    ctx.beginPath();
    for (const p of [-6, 0, 6]) {
      const px = ex + dx * 16 + p * -dy * 0.5;
      const py = ey + dy * 16 + p * dx * 0.5;
      ctx.moveTo(px + 2.2, py);
      ctx.arc(px, py, 2.2, 0, TWO_PI);
    }
    ctx.fill();
  }
  ctx.restore();
}

function drawFirmwareBinary(ctx, ink) {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;

  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 0.9;
  ctx.strokeRect(-86, -86, 172, 172);
  ctx.beginPath();
  ctx.moveTo(-86, -63); ctx.lineTo(86, -63);
  ctx.stroke();

  ctx.globalAlpha = 0.72;
  ctx.font = `600 8px ${MONO_FONT}`;
  ctx.fillText('0x00F4 // PWM_BUS · IMU_SPI', -78, -70);

  for (let r = 0; r < 8; r++) {
    const y = -48 + r * 14.5;
    for (let c = 0; c < 12; c++) {
      const x = -76 + c * 13.8;
      const active = hash2(c * 3.1 + 1.7, r * 4.3 + 2.9) > 0.46;
      if (active && hash2(c * 7.1, r * 2.3) > 0.68) {
        ctx.globalAlpha = 0.16;
        ctx.fillRect(x - 3.5, y - 8.5, 10.5, 11);
      }
      ctx.globalAlpha = active ? 0.92 : 0.34;
      ctx.font = `${active ? 700 : 400} 10.5px ${MONO_FONT}`;
      ctx.fillText(active ? '1' : '0', x, y);
    }
  }

  const pwm = [
    [-80, 74], [-68, 74], [-68, 64], [-54, 64], [-54, 74], [-40, 74], [-40, 64], [-22, 64], [-22, 74],
    [-10, 74], [-10, 64], [10, 64], [10, 74], [24, 74], [24, 64], [38, 64], [38, 74], [54, 74], [54, 64], [72, 64], [72, 74], [80, 74],
  ];
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  pwm.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  ctx.restore();
}

const CODE_LINES = [
  { ln: '01', indent: 0, text: 'void step(State& x, float dt) {', op: 1.0, bold: true },
  { ln: '02', indent: 1, text: 'auto z = lidar.scan(x.pose);', op: 0.88 },
  { ln: '03', indent: 1, text: 'x = ekf.predict_update(imu, z);', op: 0.96 },
  { ln: '04', indent: 1, text: 'auto wp = astar(octomap, goal);', op: 0.88 },
  { ln: '05', indent: 1, text: 'Vec3 err = wp.next() - x.pos;', op: 0.84 },
  { ln: '06', indent: 1, text: 'Vec4 u = pid.compute(err, dt);', op: 0.98, bold: true },
  { ln: '07', indent: 1, text: 'if (safety.check(x, u)) {', op: 0.88 },
  { ln: '08', indent: 2, text: 'esc.write_pwm(clamp(u));', op: 1.0, bold: true },
  { ln: '09', indent: 1, text: '}', op: 0.78 },
  { ln: '10', indent: 0, text: '}', op: 0.95, bold: true },
];

function drawSoftwareCode(ctx, ink) {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;

  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1;
  ctx.strokeRect(-86, -86, 172, 172);
  ctx.beginPath();
  ctx.moveTo(-86, -70); ctx.lineTo(86, -70);
  ctx.moveTo(-69, -70); ctx.lineTo(-69, 86);
  ctx.stroke();

  for (const [cx, op] of [[-75, 0.5], [-67, 0.35], [-59, 0.2]]) {
    ctx.globalAlpha = op;
    ctx.beginPath();
    ctx.arc(cx, -78, 2.2, 0, TWO_PI);
    ctx.fill();
  }

  ctx.globalAlpha = 0.65;
  ctx.font = `500 7.5px ${MONO_FONT}`;
  ctx.fillText('autonomy_loop.cpp', -48, -75);

  CODE_LINES.forEach((row, idx) => {
    const y = -54 + idx * 14.2;
    const x = -66 + row.indent * 9;
    ctx.globalAlpha = 0.32;
    ctx.font = `400 7.2px ${MONO_FONT}`;
    ctx.fillText(row.ln, -80, y);
    ctx.globalAlpha = row.op;
    ctx.font = `${row.bold ? 700 : 500} 7.8px ${MONO_FONT}`;
    ctx.fillText(row.text, x, y);
  });
  ctx.restore();
}

const RL_COLS = [
  { x: -66, count: 5, label: 's_t' },
  { x: -22, count: 7, label: 'h_1' },
  { x:  22, count: 7, label: 'h_2' },
  { x:  66, count: 4, label: 'a_t' },
];
const RL_NODES = RL_COLS.map((col) => {
  const pts = [];
  const span = (col.count - 1) * 21;
  for (let i = 0; i < col.count; i++) pts.push([col.x, -span / 2 + i * 21]);
  return pts;
});

function drawRlNetwork(ctx, ink, nodeBg = '#16161a') {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;

  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 0.9;
  ctx.setLineDash([3, 3]);
  ctx.strokeRect(-84, -84, 168, 168);
  ctx.setLineDash([]);

  // Synaptic edges
  for (let c = 0; c < RL_NODES.length - 1; c++) {
    for (let i = 0; i < RL_NODES[c].length; i++) {
      for (let j = 0; j < RL_NODES[c + 1].length; j++) {
        const w = hash2(c * 19 + i * 7.3, j * 11.7 + 3.1);
        if (w < 0.25) continue;
        ctx.globalAlpha = 0.12 + w * 0.55;
        ctx.lineWidth = 0.5 + w * 0.9;
        ctx.beginPath();
        ctx.moveTo(RL_NODES[c][i][0], RL_NODES[c][i][1]);
        ctx.lineTo(RL_NODES[c + 1][j][0], RL_NODES[c + 1][j][1]);
        ctx.stroke();
      }
    }
  }

  // Neurons
  ctx.textAlign = 'center';
  RL_NODES.forEach((pts, ci) => {
    pts.forEach(([nx, ny], ni) => {
      const act = 0.35 + 0.65 * hash2(ci * 13 + ni, ni * 5 + 2);
      ctx.globalAlpha = 1;
      ctx.fillStyle = nodeBg;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(nx, ny, 5.6, 0, TWO_PI);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = ink;
      ctx.globalAlpha = 0.45 + act * 0.55;
      ctx.beginPath();
      ctx.arc(nx, ny, 1.8 + act * 2.5, 0, TWO_PI);
      ctx.fill();
    });
    ctx.globalAlpha = 0.7;
    ctx.font = `600 8px ${MONO_FONT}`;
    ctx.fillText(RL_COLS[ci].label, RL_COLS[ci].x, 76);
  });
  ctx.restore();
}

const LOWER_LAYERS = [
  drawPcbElectrical,
  drawFirmwareBinary,
  drawSoftwareCode,
  drawRlNetwork,
];

export default function HeroDrone({
  width = 640,
  height = 580,
  dotSize = 2,
  elevation = 35.264,
  rotationSpeed = 9, // degrees per second
  explodeDurationMs = 1400, // smooth: sort of slow, not too slow
  enableExplode = true,
  showTerrain = false,
  onExplodeChange,
  onDroneClick,
}) {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const onExplodeChangeRef = useRef(onExplodeChange);
  onExplodeChangeRef.current = onExplodeChange;
  const onDroneClickRef = useRef(onDroneClick);
  onDroneClickRef.current = onDroneClick;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');

    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const offCtx = off.getContext('2d', { willReadFrequently: true });

    let azimuth = 42;
    let currentEl = elevation;
    let dragging = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let movedDist = 0;

    // Hover-to-explode animation state
    let explode = 0;
    let targetExplode = 0;
    let animStartVal = 0;
    let animStartTime = 0;
    let isAnimatingExplode = false;

    let lastTime = performance.now();
    const startTime = lastTime;
    let rafId = 0;

    const setExplodeTarget = (next) => {
      if (!enableExplode) return;
      if (targetExplode === next) return;
      targetExplode = next;
      animStartVal = explode;
      animStartTime = performance.now();
      isAnimatingExplode = true;
      if (onExplodeChangeRef.current) {
        onExplodeChangeRef.current(targetExplode > 0.5);
      }
    };

    const onPointerEnter = (e) => {
      if (e.pointerType === 'mouse') {
        setExplodeTarget(1);
      }
    };

    const onPointerLeave = (e) => {
      if (e.pointerType === 'mouse' && !dragging) {
        setExplodeTarget(0);
      }
    };

    const onPointerDown = (e) => {
      dragging = true;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      movedDist = 0;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDist += Math.hypot(dx, dy);
      if (movedDist > 5) {
        azimuth = (azimuth + dx * 0.5) % 360;
        currentEl = Math.max(12, Math.min(72, currentEl + dy * 0.4));
      }
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerUp = (e) => {
      if (!dragging) return;
      dragging = false;
      const totalDist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (totalDist < 6 && movedDist < 6) {
        // Clean click → jump straight to Projects
        if (onDroneClickRef.current) {
          onDroneClickRef.current();
        }
      }
    };

    const onPointerCancel = () => {
      dragging = false;
    };

    canvas.addEventListener('pointerenter', onPointerEnter);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);

    const cx = width / 2;
    const cy = height / 2;
    const worldPlaneHalf = 2.9;

    const renderFrame = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!dragging) {
        azimuth = (azimuth + rotationSpeed * dt) % 360;
      }

      if (isAnimatingExplode) {
        const progress = clamp01((now - animStartTime) / explodeDurationMs);
        explode = animStartVal + (targetExplode - animStartVal) * easeInOutCubic(progress);
        if (progress >= 1) {
          explode = targetExplode;
          isAnimatingExplode = false;
        }
      }

      const elapsed = (now - startTime) / 1000;
      const planeReveal = smoothstep(0.04, 0.35, explode);
      const baseScale = showTerrain
        ? Math.min(width, height) * 0.118
        : Math.min(width, height) * (0.14 - explode * 0.052);
      const layerGap = 1.65 * explode;
      const totalLayers = 5;
      const midY = ((totalLayers - 1) * layerGap) / 2;

      const azRad = deg2rad(azimuth);
      const elRad = deg2rad(currentEl);
      const ca = Math.cos(-azRad), sa = Math.sin(-azRad);
      const ce = Math.cos(elRad), se = Math.sin(elRad);

      const toCam = (v) => {
        const x1 = v[0] * ca + v[2] * sa;
        const y1 = v[1];
        const z1 = -v[0] * sa + v[2] * ca;
        return [x1, y1 * ce - z1 * se, y1 * se + z1 * ce];
      };
      const proj3 = (v) => {
        const c = toCam(v);
        return [cx + c[0] * baseScale, cy - c[1] * baseScale];
      };

      // Read live theme tokens from single source of truth (no animation reset on toggle)
      const t = themeRef.current;
      const inkColor = t.droneInk;
      const bgColor = t.bg;
      const planeFill = t.dronePlaneFill;
      const topPlaneFill = t.droneTopPlaneFill;
      const nodeBg = t.droneNodeBg;
      const planeBorderAlpha = t.dronePlaneBorderAlpha ?? 0.32;

      // --- Clear main HiDPI canvas ---
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);

      // --- 0. Optional live scrolling 3D topographic wireframe beneath the quadcopter ---
      const droneHoverLift = showTerrain ? 0.85 + 0.08 * Math.sin(elapsed * 2.2) : 0;
      if (showTerrain) {
        const zScroll = elapsed * 0.72;
        const terrainY = (wx, wz) => {
          const zs = wz + zScroll;
          const ridge1 = 0.42 * Math.sin(wx * 0.62 + 0.4) * Math.cos(zs * 0.54 - 0.3);
          const ridge2 = 0.28 * Math.sin((wx * 0.9 - zs * 0.75) * 0.85);
          const ridge3 = 0.16 * Math.cos(wx * 1.45 + zs * 1.15);
          const peak = 0.52 * Math.exp(-(((wx - 1.4) ** 2 + ((zs % 7.5 + 7.5) % 7.5 - 3.75) ** 2) * 0.28));
          return -1.55 + ridge1 + ridge2 + ridge3 + peak;
        };

        const gN = 22;
        const half = 5.4;
        const step = (half * 2) / gN;
        const gPts = Array.from({ length: gN + 1 }, (_, iz) => {
          const wz = -half + iz * step;
          return Array.from({ length: gN + 1 }, (_, ix) => {
            const wx = -half + ix * step;
            const wy = terrainY(wx, wz);
            const p2 = proj3([wx, wy, wz]);
            const dist = Math.hypot(wx, wz) / half;
            const fade = Math.max(0, 1 - smoothstep(0.55, 1.0, dist));
            return { x: p2[0], y: p2[1], fade };
          });
        });

        ctx.save();
        ctx.strokeStyle = inkColor;
        ctx.lineCap = 'round';
        ctx.lineWidth = 0.85;

        // Draw grid lines with smooth radial edge fade
        for (let iz = 0; iz <= gN; iz++) {
          for (let ix = 0; ix < gN; ix++) {
            const a = gPts[iz][ix];
            const b = gPts[iz][ix + 1];
            const alpha = Math.min(a.fade, b.fade) * 0.26;
            if (alpha < 0.01) continue;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        for (let ix = 0; ix <= gN; ix++) {
          for (let iz = 0; iz < gN; iz++) {
            const a = gPts[iz][ix];
            const b = gPts[iz + 1][ix];
            const alpha = Math.min(a.fade, b.fade) * 0.26;
            if (alpha < 0.01) continue;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Altitude nadir drop-line & ground-track reticle directly beneath CG
        const groundY = terrainY(0, 0);
        const nadirTop = proj3([0, droneHoverLift - 0.52, 0]);
        const nadirBot = proj3([0, groundY, 0]);

        ctx.globalAlpha = 0.45;
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(nadirTop[0], nadirTop[1]);
        ctx.lineTo(nadirBot[0], nadirBot[1]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Ground-track ring projected onto terrain plane
        ctx.globalAlpha = 0.42;
        ctx.lineWidth = 1.05;
        for (const r of [0.36, 0.72]) {
          ctx.beginPath();
          for (let s = 0; s <= 28; s++) {
            const ang = (s / 28) * TWO_PI;
            const rx = Math.cos(ang) * r;
            const rz = Math.sin(ang) * r;
            const rp = proj3([rx, terrainY(rx, rz) + 0.02, rz]);
            if (s === 0) ctx.moveTo(rp[0], rp[1]);
            else ctx.lineTo(rp[0], rp[1]);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = inkColor;
        ctx.beginPath();
        ctx.arc(nadirBot[0], nadirBot[1], 2.4, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      }

      // --- 1. Corner alignment guides (fade in on explode) ---
      if (planeReveal > 0.01) {
        const yTop = midY;
        const yBot = midY - (totalLayers - 1) * layerGap;
        ctx.save();
        ctx.strokeStyle = inkColor;
        ctx.globalAlpha = 0.18 * planeReveal;
        ctx.lineWidth = 0.9;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        for (const [sx, sz] of [
          [-worldPlaneHalf, -worldPlaneHalf],
          [ worldPlaneHalf,  worldPlaneHalf],
          [-worldPlaneHalf,  worldPlaneHalf],
          [ worldPlaneHalf, -worldPlaneHalf],
        ]) {
          const pT = proj3([sx, yTop, sz]);
          const pB = proj3([sx, yBot, sz]);
          ctx.moveTo(pT[0], pT[1]);
          ctx.lineTo(pB[0], pB[1]);
        }
        ctx.stroke();
        ctx.restore();
      }

      // --- 2. Lower 4 isometric glass engineering planes (bottom-to-top) ---
      if (planeReveal > 0.01) {
        for (let i = totalLayers - 1; i >= 1; i--) {
          const yPos = midY - i * layerGap;
          const O = proj3([0, yPos, 0]);
          const U = proj3([worldPlaneHalf, yPos, 0]);
          const V = proj3([0, yPos, worldPlaneHalf]);
          const a = (U[0] - O[0]) / 100, b = (U[1] - O[1]) / 100;
          const c = (V[0] - O[0]) / 100, d = (V[1] - O[1]) / 100;

          ctx.save();
          ctx.globalAlpha = planeReveal;
          ctx.transform(a, b, c, d, O[0], O[1]);

          // Frosted smoked-glass sheet
          ctx.fillStyle = planeFill;
          ctx.fillRect(-100, -100, 200, 200);
          ctx.strokeStyle = inkColor;
          ctx.globalAlpha = planeBorderAlpha * planeReveal;
          ctx.lineWidth = 1.4;
          ctx.strokeRect(-100, -100, 200, 200);

          // Layer engineering artwork
          ctx.globalAlpha = planeReveal;
          LOWER_LAYERS[i - 1](ctx, inkColor, nodeBg);
          ctx.restore();
        }

        // Top plane glass sheet underneath the 3D drone
        const yTop = midY;
        const O = proj3([0, yTop, 0]);
        const U = proj3([worldPlaneHalf, yTop, 0]);
        const V = proj3([0, yTop, worldPlaneHalf]);
        ctx.save();
        ctx.transform(
          (U[0] - O[0]) / 100, (U[1] - O[1]) / 100,
          (V[0] - O[0]) / 100, (V[1] - O[1]) / 100,
          O[0], O[1]
        );
        ctx.globalAlpha = planeReveal;
        ctx.fillStyle = topPlaneFill;
        ctx.fillRect(-100, -100, 200, 200);
        ctx.strokeStyle = inkColor;
        ctx.globalAlpha = planeBorderAlpha * planeReveal;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-100, -100, 200, 200);
        ctx.restore();
      }

      // --- 3. Top Layer: Stippled 3D Quadcopter ---
      const droneYOffset = midY + 0.42 * planeReveal + droneHoverLift;
      const visibleFaces = [];

      for (const bp of BAKED_PARTS) {
        const camVerts = bp.worldVerts.map((v) => toCam([v[0], v[1] + droneYOffset, v[2]]));
        const pts2dAll = camVerts.map((c) => [cx + c[0] * baseScale, cy - c[1] * baseScale]);

        const faceInfo = bp.faces.map((idxs) => {
          const n = norm(cross(sub(camVerts[idxs[1]], camVerts[idxs[0]]), sub(camVerts[idxs[2]], camVerts[idxs[0]])));
          const front = n[2] > 1e-4;
          let cz = 0;
          for (const i of idxs) cz += camVerts[i][2];
          return { idxs, n, front, cz: cz / idxs.length };
        });

        for (let fi = 0; fi < faceInfo.length; fi++) {
          const f = faceInfo[fi];
          if (!f.front) continue;
          const pts2d = f.idxs.map((i) => pts2dAll[i]);
          const featureEdges = [];
          const m = f.idxs.length;
          for (let i = 0; i < m; i++) {
            const a = f.idxs[i];
            const b = f.idxs[(i + 1) % m];
            const k = a < b ? `${a}_${b}` : `${b}_${a}`;
            const adj = bp.edgeAdjacency.get(k);
            let isFeat = adj.length < 2;
            if (!isFeat) {
              const f0 = faceInfo[adj[0]];
              const f1 = faceInfo[adj[1]];
              isFeat = f0.front !== f1.front || dot(f0.n, f1.n) < CREASE_COS;
            }
            if (isFeat) featureEdges.push([pts2d[i], pts2d[(i + 1) % m]]);
          }
          visibleFaces.push({
            cz: f.cz,
            ndotl: Math.max(0, dot(f.n, LIGHT_DIR)),
            pts2d,
            featureEdges,
          });
        }
      }

      visibleFaces.sort((a, b) => a.cz - b.cz);

      offCtx.clearRect(0, 0, width, height);
      for (const f of visibleFaces) {
        offCtx.beginPath();
        f.pts2d.forEach(([x, y], idx) => (idx === 0 ? offCtx.moveTo(x, y) : offCtx.lineTo(x, y)));
        offCtx.closePath();
        const lum = Math.round(35 + f.ndotl * 192);
        offCtx.fillStyle = `rgb(${lum},${lum},${lum})`;
        offCtx.fill();

        offCtx.strokeStyle = 'rgb(18,18,18)';
        offCtx.lineWidth = Math.max(1.0, dotSize * 0.32);
        for (const [p1, p2] of f.featureEdges) {
          offCtx.beginPath();
          offCtx.moveTo(p1[0], p1[1]);
          offCtx.lineTo(p2[0], p2[1]);
          offCtx.stroke();
        }
      }

      const img = offCtx.getImageData(0, 0, width, height).data;
      ctx.fillStyle = inkColor;
      ctx.beginPath();
      const sp = dotSize;
      for (let gy = 0, y = sp / 2; y < height; gy++, y += sp) {
        const py = Math.min(height - 1, Math.round(y));
        const rowOffset = py * width;
        const bayerRow = BAYER_4X4[gy & 3];
        for (let gx = 0, x = sp / 2; x < width; gx++, x += sp) {
          const idx = (rowOffset + Math.min(width - 1, Math.round(x))) * 4;
          if (img[idx + 3] < 40) continue;
          const darkness = 1 - img[idx] / 255;
          const boosted = Math.pow(darkness, 0.78);
          const thresh = (bayerRow[gx & 3] + 0.5) / 16;
          if (boosted > thresh * 0.9) {
            const r = sp * (0.24 + boosted * 0.2);
            ctx.moveTo(x + r, y);
            ctx.arc(x, y, r, 0, TWO_PI);
          }
        }
      }
      ctx.fill();
      ctx.restore();

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerenter', onPointerEnter);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
    };
  }, [width, height, dotSize, elevation, rotationSpeed, explodeDurationMs, enableExplode, showTerrain]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        maxWidth: `${width}px`,
        height: 'auto',
        aspectRatio: `${width} / ${height}`,
        display: 'block',
        cursor: enableExplode ? 'pointer' : 'grab',
        touchAction: 'none',
      }}
      title={
        enableExplode
          ? 'Hover to inspect layers · Click to view projects · Drag to orbit'
          : 'Drag to orbit'
      }
      aria-label={
        enableExplode
          ? 'Interactive rotating isometric stippled 3D quadcopter — hover to inspect layers, click to jump to projects'
          : 'Interactive rotating isometric stippled 3D quadcopter — drag to orbit'
      }
    />
  );
}
