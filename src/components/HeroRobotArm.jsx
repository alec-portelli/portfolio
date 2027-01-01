import React, { useEffect, useRef } from 'react';
import { useTheme } from '../theme/ThemeContext';

const TWO_PI = Math.PI * 2;

/* 4x4 Bayer ordered dithering threshold matrix (0..1) */
const BAYER4 = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

function makeBox(sx, sy, sz, cx = 0, cy = 0, cz = 0) {
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  return {
    verts: [
      [cx - hx, cy - hy, cz - hz],
      [cx + hx, cy - hy, cz - hz],
      [cx + hx, cy + hy, cz - hz],
      [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz],
      [cx + hx, cy - hy, cz + hz],
      [cx + hx, cy + hy, cz + hz],
      [cx - hx, cy + hy, cz + hz],
    ],
    faces: [
      [0, 3, 2, 1],
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [3, 7, 6, 2],
      [0, 4, 7, 3],
      [1, 2, 6, 5],
    ],
  };
}

function makeCylinder(rTop, rBot, h, segs = 14, cy = 0) {
  const verts = [];
  const faces = [];
  const hy = h / 2;
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * TWO_PI;
    verts.push([Math.cos(a) * rBot, cy - hy, Math.sin(a) * rBot]);
  }
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * TWO_PI;
    verts.push([Math.cos(a) * rTop, cy + hy, Math.sin(a) * rTop]);
  }
  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    faces.push([i, n, segs + n, segs + i]);
  }
  const topCap = [];
  const botCap = [];
  for (let i = 0; i < segs; i++) {
    topCap.push(segs + i);
    botCap.push(segs - 1 - i);
  }
  faces.push(topCap);
  faces.push(botCap);
  return { verts, faces };
}

/* Transform a mesh's vertices by a function */
function transformMesh(mesh, fn) {
  return {
    verts: mesh.verts.map(fn),
    faces: mesh.faces,
  };
}

const rotZ = (v, a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
};

const rotY = (v, a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
};

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

function pointInPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function parseHexRgb(hex) {
  const clean = (hex || '#1d4ed8').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/* Arm physical parameters (in scene units, ground plane at y = -1.15) */
const FLOOR_Y = -1.15;
const SHOULDER_Y = FLOOR_Y + 0.62;
const L1 = 1.65;
const L2 = 1.5;

/* Static base pedestal & turret meshes */
const BASE_PEDESTAL = makeCylinder(0.68, 0.78, 0.24, 16, FLOOR_Y + 0.12);
const TURRET_RING = makeCylinder(0.44, 0.52, 0.34, 14, FLOOR_Y + 0.41);
const SHOULDER_YOKE = makeBox(0.36, 0.32, 0.48, 0, SHOULDER_Y, 0);
const LINK1_LOCAL = makeBox(L1, 0.22, 0.24, L1 / 2, 0, 0);
const ELBOW_HUB_LOCAL = makeBox(0.28, 0.28, 0.34, 0, 0, 0);
const LINK2_LOCAL = makeBox(L2, 0.17, 0.19, L2 / 2, 0, 0);
const END_EFFECTOR_LOCAL = makeBox(0.22, 0.26, 0.22, L2 + 0.08, -0.06, 0);
const TARGET_CUBE_LOCAL = makeBox(0.34, 0.34, 0.34, 0, 0.17, 0);

/* Target waypoints around the reachable annulus */
const TARGETS = [
  [1.95, 0.85],
  [0.55, 2.15],
  [-1.75, 1.35],
  [-1.9, -1.05],
  [0.85, -2.0],
  [2.15, -0.55],
];

/* Solve analytical 3-DOF elbow-up IK for target (tx, ty, tz) */
function solveIK(tx, ty, tz) {
  const theta0 = Math.atan2(-tz, tx); // yaw around Y
  const r = Math.hypot(tx, tz);
  const dy = ty - SHOULDER_Y;
  const distSq = Math.min((L1 + L2 - 0.08) ** 2, Math.max((L1 - L2 + 0.15) ** 2, r * r + dy * dy));
  const cosT2 = Math.max(-1, Math.min(1, (distSq - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
  const theta2 = -Math.acos(cosT2); // elbow-up
  const k1 = L1 + L2 * Math.cos(theta2);
  const k2 = L2 * Math.sin(theta2);
  const theta1 = Math.atan2(dy, r) - Math.atan2(k2, k1);
  return { theta0, theta1, theta2 };
}

export default function HeroRobotArm({ width = 680, height = 420 }) {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const orbitRef = useRef({
    yaw: 0.58,
    pitch: 0.42,
    dragging: false,
    lastX: 0,
    lastY: 0,
    velYaw: 0,
    velPitch: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    let rafId = 0;
    const startTime = performance.now();

    const onDown = (e) => {
      const pt = e.touches ? e.touches[0] : e;
      orbitRef.current.dragging = true;
      orbitRef.current.lastX = pt.clientX;
      orbitRef.current.lastY = pt.clientY;
    };
    const onMove = (e) => {
      if (!orbitRef.current.dragging) return;
      const pt = e.touches ? e.touches[0] : e;
      const dx = pt.clientX - orbitRef.current.lastX;
      const dy = pt.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = pt.clientX;
      orbitRef.current.lastY = pt.clientY;
      orbitRef.current.yaw += dx * 0.007;
      orbitRef.current.pitch = Math.max(0.14, Math.min(0.92, orbitRef.current.pitch + dy * 0.006));
      orbitRef.current.velYaw = dx * 0.0025;
      orbitRef.current.velPitch = dy * 0.002;
    };
    const onUp = () => {
      orbitRef.current.dragging = false;
    };

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);

    const lightDir = norm([0.52, 0.86, 0.4]);

    // Smoothly interpolated joint angles (mimicking joint PID tracking)
    let curT0 = 0;
    let curT1 = 0.85;
    let curT2 = -1.3;

    function render(now) {
      const elapsed = Math.max(0, (now - startTime) * 0.001);
      const orb = orbitRef.current;

      if (!orb.dragging) {
        orb.yaw += 0.002 + orb.velYaw;
        orb.pitch = Math.max(0.14, Math.min(0.92, orb.pitch + orb.velPitch));
        orb.velYaw *= 0.92;
        orb.velPitch *= 0.92;
      }

      // Cycle through targets every 3.2 seconds
      const cycle = elapsed / 3.2;
      const idx = ((Math.floor(cycle) % TARGETS.length) + TARGETS.length) % TARGETS.length;
      const phase = cycle - Math.floor(cycle);
      const [tx, tz] = TARGETS[idx];
      // Approach from slightly above then dip onto target cube
      const reachY = phase < 0.35 ? FLOOR_Y + 0.82 : FLOOR_Y + 0.34;
      const goal = solveIK(tx, reachY, tz);

      // Shortest angular difference for yaw
      let d0 = goal.theta0 - curT0;
      while (d0 > Math.PI) d0 -= TWO_PI;
      while (d0 < -Math.PI) d0 += TWO_PI;
      curT0 += d0 * 0.08;
      curT1 += (goal.theta1 - curT1) * 0.08;
      curT2 += (goal.theta2 - curT2) * 0.08;

      const cosY = Math.cos(orb.yaw);
      const sinY = Math.sin(orb.yaw);
      const cosP = Math.cos(orb.pitch);
      const sinP = Math.sin(orb.pitch);

      const toCam = (v) => {
        const x1 = v[0] * cosY + v[2] * sinY;
        const z1 = -v[0] * sinY + v[2] * cosY;
        const y2 = v[1] * cosP - z1 * sinP;
        const z2 = v[1] * sinP + z1 * cosP;
        return [x1, y2, z2];
      };

      const cx = width * 0.5;
      const cy = height * 0.46;
      const baseScale = Math.min(width, height) * 0.185;

      const proj = (v) => {
        const c = toCam(v);
        const persp = 1 / (1 - c[2] * 0.055);
        return [cx + c[0] * baseScale * persp, cy - c[1] * baseScale * persp, c[2]];
      };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const inkHex = themeRef.current.droneInk || themeRef.current.plateInk || '#1d4ed8';
      const [ir, ig, ib] = parseHexRgb(inkHex);
      const inkCss = `rgb(${ir}, ${ig}, ${ib})`;

      // --- 1. Workspace Annulus Rings (R_min & R_max) + Polar Grid ---
      ctx.save();
      ctx.strokeStyle = inkCss;
      for (const [rad, alpha, dash] of [
        [1.1, 0.35, [3, 4]],
        [1.85, 0.18, [2, 5]],
        [2.65, 0.45, []],
      ]) {
        ctx.globalAlpha = alpha;
        ctx.lineWidth = rad === 2.65 ? 1.1 : 0.85;
        ctx.setLineDash(dash);
        ctx.beginPath();
        for (let s = 0; s <= 48; s++) {
          const a = (s / 48) * TWO_PI;
          const pt = proj([Math.cos(a) * rad, FLOOR_Y, Math.sin(a) * rad]);
          if (s === 0) ctx.moveTo(pt[0], pt[1]);
          else ctx.lineTo(pt[0], pt[1]);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 0.75;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TWO_PI;
        const p1 = proj([Math.cos(a) * 1.1, FLOOR_Y, Math.sin(a) * 1.1]);
        const p2 = proj([Math.cos(a) * 2.65, FLOOR_Y, Math.sin(a) * 2.65]);
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
      }

      // Target detection reticle on floor around cube
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const a = (s / 24) * TWO_PI;
        const pt = proj([tx + Math.cos(a) * 0.42, FLOOR_Y + 0.01, tz + Math.sin(a) * 0.42]);
        if (s === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      }
      ctx.stroke();
      ctx.restore();

      // --- 2. Assemble 3-DOF Articulated Arm & Target Cube Meshes ---
      const shoulderPos = [0, SHOULDER_Y, 0];
      const elbowLocal = rotZ([L1, 0, 0], curT1);
      const elbowWorld = add(rotY(elbowLocal, curT0), shoulderPos);

      const yokeMesh = transformMesh(SHOULDER_YOKE, (v) =>
        add(rotY([v[0], v[1] - SHOULDER_Y, v[2]], curT0), shoulderPos)
      );
      const link1Mesh = transformMesh(LINK1_LOCAL, (v) =>
        add(rotY(rotZ(v, curT1), curT0), shoulderPos)
      );
      const elbowMesh = transformMesh(ELBOW_HUB_LOCAL, (v) =>
        add(rotY(rotZ(v, curT1 + curT2), curT0), elbowWorld)
      );
      const link2Mesh = transformMesh(LINK2_LOCAL, (v) =>
        add(rotY(rotZ(v, curT1 + curT2), curT0), elbowWorld)
      );
      const eeMesh = transformMesh(END_EFFECTOR_LOCAL, (v) =>
        add(rotY(rotZ(v, curT1 + curT2), curT0), elbowWorld)
      );
      const targetMesh = transformMesh(TARGET_CUBE_LOCAL, (v) => [
        v[0] + tx,
        v[1] + FLOOR_Y,
        v[2] + tz,
      ]);

      const meshes = [
        { mesh: BASE_PEDESTAL, edgeAlpha: 0.65, boost: -0.04 },
        { mesh: TURRET_RING, edgeAlpha: 0.65, boost: 0.0 },
        { mesh: yokeMesh, edgeAlpha: 0.78, boost: 0.06 },
        { mesh: link1Mesh, edgeAlpha: 0.85, boost: 0.04 },
        { mesh: elbowMesh, edgeAlpha: 0.85, boost: 0.1 },
        { mesh: link2Mesh, edgeAlpha: 0.85, boost: 0.04 },
        { mesh: eeMesh, edgeAlpha: 0.9, boost: 0.18 },
        { mesh: targetMesh, edgeAlpha: 0.9, boost: 0.12 },
      ];

      const drawFaces = [];
      for (const { mesh, edgeAlpha, boost } of meshes) {
        const cVerts = mesh.verts.map(toCam);
        const pVerts = mesh.verts.map(proj);
        for (const idxs of mesh.faces) {
          const v0 = cVerts[idxs[0]];
          const v1 = cVerts[idxs[1]];
          const v2 = cVerts[idxs[2]];
          const n = norm(cross(sub(v1, v0), sub(v2, v0)));
          if (n[2] <= 0) continue;
          const avgZ = idxs.reduce((acc, idx) => acc + cVerts[idx][2], 0) / idxs.length;
          const ndl = Math.max(0, dot(n, lightDir));
          const shade = Math.min(1, Math.max(0.08, 1 - ndl * 0.76 + boost));
          drawFaces.push({
            poly: idxs.map((idx) => pVerts[idx]),
            z: avgZ,
            shade,
            edgeAlpha,
          });
        }
      }

      drawFaces.sort((a, b) => a.z - b.z);

      const dotStep = 3.2;
      ctx.save();
      for (const f of drawFaces) {
        ctx.fillStyle = themeRef.current.bg || '#ffffff';
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        f.poly.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
        ctx.closePath();
        ctx.fill();

        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        for (const pt of f.poly) {
          if (pt[0] < minX) minX = pt[0];
          if (pt[0] > maxX) maxX = pt[0];
          if (pt[1] < minY) minY = pt[1];
          if (pt[1] > maxY) maxY = pt[1];
        }
        const x0 = Math.floor(minX / dotStep) * dotStep;
        const y0 = Math.floor(minY / dotStep) * dotStep;

        ctx.fillStyle = inkCss;
        ctx.globalAlpha = 0.84;
        for (let py = y0; py <= maxY; py += dotStep) {
          const by = ((Math.round(py / dotStep) % 4) + 4) % 4;
          for (let px = x0; px <= maxX; px += dotStep) {
            const bx = ((Math.round(px / dotStep) % 4) + 4) % 4;
            if (f.shade > BAYER4[by][bx] && pointInPoly(px, py, f.poly)) {
              ctx.fillRect(px - 0.8, py - 0.8, 1.65, 1.65);
            }
          }
        }

        ctx.strokeStyle = inkCss;
        ctx.globalAlpha = f.edgeAlpha;
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        f.poly.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();

      rafId = requestAnimationFrame(render);
    }

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      canvas.removeEventListener('touchstart', onDown);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        maxWidth: width,
        height: 'auto',
        aspectRatio: `${width} / ${height}`,
        display: 'block',
        margin: '0 auto',
        cursor: 'grab',
        userSelect: 'none',
        touchAction: 'pan-y',
      }}
      aria-label="Interactive 3D 3-DOF robotic arm tracking targets with analytical inverse kinematics"
    />
  );
}
