import React, { useEffect, useRef } from 'react';
import { useTheme } from '../theme/ThemeContext';

const TWO_PI = Math.PI * 2;
const DEG = Math.PI / 180;

/* 4x4 Bayer ordered dithering threshold matrix (0..1) */
const BAYER4 = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

/* Minimal 3D vector math */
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

function makeBox(sx, sy, sz, cx, cy, cz) {
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const verts = [
    [cx - hx, cy - hy, cz - hz],
    [cx + hx, cy - hy, cz - hz],
    [cx + hx, cy + hy, cz - hz],
    [cx - hx, cy + hy, cz - hz],
    [cx - hx, cy - hy, cz + hz],
    [cx + hx, cy - hy, cz + hz],
    [cx + hx, cy + hy, cz + hz],
    [cx - hx, cy + hy, cz + hz],
  ];
  const faces = [
    [0, 3, 2, 1],
    [4, 5, 6, 7],
    [0, 1, 5, 4],
    [3, 7, 6, 2],
    [0, 4, 7, 3],
    [1, 2, 6, 5],
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  return { verts, faces, edges };
}

/* Compact 3D quadcopter mesh centered at origin */
function buildMiniDroneMesh(scale = 1) {
  const s = scale;
  const parts = [
    makeBox(0.46 * s, 0.14 * s, 0.46 * s, 0, 0, 0),
    makeBox(0.28 * s, 0.08 * s, 0.28 * s, 0, 0.1 * s, 0),
    // 4 arms
    makeBox(0.88 * s, 0.06 * s, 0.08 * s, 0, 0, 0),
    makeBox(0.08 * s, 0.06 * s, 0.88 * s, 0, 0, 0),
    // 4 motor pods
    makeBox(0.14 * s, 0.12 * s, 0.14 * s, 0.42 * s, 0.03 * s, 0),
    makeBox(0.14 * s, 0.12 * s, 0.14 * s, -0.42 * s, 0.03 * s, 0),
    makeBox(0.14 * s, 0.12 * s, 0.14 * s, 0, 0.03 * s, 0.42 * s),
    makeBox(0.14 * s, 0.12 * s, 0.14 * s, 0, 0.03 * s, -0.42 * s),
  ];
  return parts;
}

const DRONE_MESH = buildMiniDroneMesh(0.88);

/* Voxel city buildings on an 8x8 floor grid (x, z in -3.5..3.5, floor at y = -1.25) */
const FLOOR_Y = -1.25;
const BUILDINGS = [
  { x: -2.5, z: -2.2, w: 0.95, h: 1.55, d: 0.95 },
  { x: -0.6, z: -2.4, w: 0.8, h: 1.15, d: 1.1 },
  { x: 1.8, z: -2.1, w: 1.1, h: 1.75, d: 0.95 },
  { x: -2.6, z: 0.4, w: 0.9, h: 1.1, d: 1.2 },
  { x: 0.1, z: -0.1, w: 0.95, h: 1.4, d: 0.95 },
  { x: 2.5, z: 0.3, w: 0.85, h: 1.3, d: 1.15 },
  { x: -1.8, z: 2.3, w: 1.05, h: 1.25, d: 0.85 },
  { x: 0.9, z: 2.2, w: 0.85, h: 0.95, d: 0.95 },
  { x: 2.6, z: 2.4, w: 0.75, h: 1.45, d: 0.75 },
].map((b) => ({
  ...b,
  mesh: makeBox(b.w, b.h, b.d, b.x, FLOOR_Y + b.h / 2, b.z),
}));

/* Waypoint loops for 2 cooperating delivery drones */
const PATH_A = [
  [-1.4, 0.25, -1.2],
  [0.95, 0.35, -1.2],
  [1.15, 0.55, 1.1],
  [-0.95, 0.3, 1.1],
];

const PATH_B = [
  [1.45, 0.65, 1.25],
  [-1.25, 0.55, 1.25],
  [-1.35, 0.45, -1.05],
  [0.85, 0.7, -1.15],
];

function sampleLoop(pts, t) {
  const n = pts.length;
  const u = ((t % 1) + 1) % 1;
  const seg = u * n;
  const i0 = Math.floor(seg) % n;
  const i1 = (i0 + 1) % n;
  const f = seg - Math.floor(seg);
  // Smoothstep for clean voxel-to-voxel glide
  const s = f * f * (3 - 2 * f);
  return [
    pts[i0][0] + (pts[i1][0] - pts[i0][0]) * s,
    pts[i0][1] + (pts[i1][1] - pts[i0][1]) * s,
    pts[i0][2] + (pts[i1][2] - pts[i0][2]) * s,
  ];
}

/* Raycast cardinal LiDAR ray against BUILDINGS AABBs */
function raycastBuildings(origin, dir, maxDist = 2.4) {
  let best = maxDist;
  let hit = false;
  for (const b of BUILDINGS) {
    const minX = b.x - b.w / 2;
    const maxX = b.x + b.w / 2;
    const minY = FLOOR_Y;
    const maxY = FLOOR_Y + b.h;
    const minZ = b.z - b.d / 2;
    const maxZ = b.z + b.d / 2;
    if (origin[1] < minY || origin[1] > maxY) continue;

    if (dir[0] !== 0) {
      if (origin[2] >= minZ && origin[2] <= maxZ) {
        const t = dir[0] > 0 ? minX - origin[0] : origin[0] - maxX;
        if (t > 0.15 && t < best) {
          best = t;
          hit = true;
        }
      }
    } else if (dir[2] !== 0) {
      if (origin[0] >= minX && origin[0] <= maxX) {
        const t = dir[2] > 0 ? minZ - origin[2] : origin[2] - maxZ;
        if (t > 0.15 && t < best) {
          best = t;
          hit = true;
        }
      }
    }
  }
  return { dist: best, hit };
}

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

export default function HeroSwarm({ width = 680, height = 420 }) {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const orbitRef = useRef({
    yaw: 0.62,
    pitch: 0.44,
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
      orbitRef.current.pitch = Math.max(0.16, Math.min(0.92, orbitRef.current.pitch + dy * 0.006));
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

    const lightDir = norm([0.55, 0.85, 0.42]);

    function render(now) {
      const elapsed = (now - startTime) * 0.001;
      const orb = orbitRef.current;

      if (!orb.dragging) {
        orb.yaw += 0.0022 + orb.velYaw;
        orb.pitch = Math.max(0.16, Math.min(0.92, orb.pitch + orb.velPitch));
        orb.velYaw *= 0.92;
        orb.velPitch *= 0.92;
      }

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
      const cy = height * 0.55;
      const baseScale = Math.min(width, height) * 0.145;

      const proj = (v) => {
        const c = toCam(v);
        const persp = 1 / (1 - c[2] * 0.048);
        return [cx + c[0] * baseScale * persp, cy - c[1] * baseScale * persp, c[2]];
      };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const inkHex = themeRef.current.droneInk || themeRef.current.plateInk || '#1d4ed8';
      const [ir, ig, ib] = parseHexRgb(inkHex);
      const inkCss = `rgb(${ir}, ${ig}, ${ib})`;

      // --- 1. Voxel City Floor Grid ---
      ctx.save();
      ctx.strokeStyle = inkCss;
      ctx.lineWidth = 0.75;
      ctx.globalAlpha = 0.22;
      const gridMin = -4;
      const gridMax = 4;
      for (let g = gridMin; g <= gridMax; g += 1) {
        const p1 = proj([g, FLOOR_Y, gridMin]);
        const p2 = proj([g, FLOOR_Y, gridMax]);
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();

        const p3 = proj([gridMin, FLOOR_Y, g]);
        const p4 = proj([gridMax, FLOOR_Y, g]);
        ctx.beginPath();
        ctx.moveTo(p3[0], p3[1]);
        ctx.lineTo(p4[0], p4[1]);
        ctx.stroke();
      }
      ctx.restore();

      // --- 2. Delivery Pad Beacons on Floor ---
      const pads = [
        [-1.4, -1.2],
        [1.15, 1.1],
      ];
      ctx.save();
      ctx.strokeStyle = inkCss;
      for (const [px, pz] of pads) {
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          const rad = 0.28 + rIdx * 0.2 + ((elapsed * 0.35 + rIdx * 0.5) % 0.25);
          ctx.globalAlpha = Math.max(0.08, 0.52 - rIdx * 0.22);
          ctx.lineWidth = rIdx === 0 ? 1.3 : 0.9;
          ctx.beginPath();
          for (let s = 0; s <= 24; s++) {
            const a = (s / 24) * TWO_PI;
            const pt = proj([px + Math.cos(a) * rad, FLOOR_Y + 0.02, pz + Math.sin(a) * rad]);
            if (s === 0) ctx.moveTo(pt[0], pt[1]);
            else ctx.lineTo(pt[0], pt[1]);
          }
          ctx.stroke();
        }
      }
      ctx.restore();

      // --- 3. Collect all Bayer-stippled 3D Faces (Buildings + 2 Drones) ---
      const posA = sampleLoop(PATH_A, elapsed * 0.085);
      const posB = sampleLoop(PATH_B, elapsed * 0.075 + 0.35);
      const bobA = Math.sin(elapsed * 3.1) * 0.06;
      const bobB = Math.cos(elapsed * 2.8) * 0.06;
      posA[1] += bobA;
      posB[1] += bobB;

      const drawFaces = [];
      const pushMesh = (mesh, offset = [0, 0, 0], edgeAlpha = 0.55, stippleBoost = 0) => {
        const wVerts = mesh.verts.map((v) => [v[0] + offset[0], v[1] + offset[1], v[2] + offset[2]]);
        const cVerts = wVerts.map(toCam);
        const pVerts = wVerts.map(proj);

        for (const idxs of mesh.faces) {
          const v0 = cVerts[idxs[0]];
          const v1 = cVerts[idxs[1]];
          const v2 = cVerts[idxs[2]];
          const n = norm(cross(sub(v1, v0), sub(v2, v0)));
          if (n[2] <= 0) continue; // backface cull
          const avgZ = idxs.reduce((acc, idx) => acc + cVerts[idx][2], 0) / idxs.length;
          const ndl = Math.max(0, dot(n, lightDir));
          const shade = Math.min(1, Math.max(0.08, 1 - ndl * 0.75 + stippleBoost));
          drawFaces.push({
            poly: idxs.map((idx) => pVerts[idx]),
            z: avgZ,
            shade,
            edgeAlpha,
          });
        }
      };

      for (const b of BUILDINGS) {
        pushMesh(b.mesh, [0, 0, 0], 0.42, -0.1);
      }
      for (const part of DRONE_MESH) {
        pushMesh(part, posA, 0.85, 0.14);
        pushMesh(part, posB, 0.85, 0.14);
      }

      // Painter's algorithm sort (far to near)
      drawFaces.sort((a, b) => a.z - b.z);

      const dotStep = 3.2;
      ctx.save();
      for (const f of drawFaces) {
        // Fill subtle background occlusion so closer voxel blocks occlude further ones
        ctx.fillStyle = themeRef.current.bg || '#ffffff';
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        f.poly.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
        ctx.closePath();
        ctx.fill();

        // Ordered Bayer dot stipple inside polygon bbox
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
        ctx.globalAlpha = 0.82;
        for (let py = y0; py <= maxY; py += dotStep) {
          const by = ((Math.round(py / dotStep) % 4) + 4) % 4;
          for (let px = x0; px <= maxX; px += dotStep) {
            const bx = ((Math.round(px / dotStep) % 4) + 4) % 4;
            if (f.shade > BAYER4[by][bx] && pointInPoly(px, py, f.poly)) {
              ctx.fillRect(px - 0.8, py - 0.8, 1.65, 1.65);
            }
          }
        }

        // Crisp wireframe contour
        ctx.strokeStyle = inkCss;
        ctx.globalAlpha = f.edgeAlpha;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        f.poly.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();

      // --- 4. Cardinal LiDAR Rays + Spinning Rotor Rings + Multi-Agent Link ---
      const drones = [posA, posB];
      const dirs = [
        [1, 0, 0],
        [-1, 0, 0],
        [0, 0, 1],
        [0, 0, -1],
      ];

      ctx.save();
      ctx.strokeStyle = inkCss;
      ctx.fillStyle = inkCss;

      for (const pos of drones) {
        const pOrigin = proj(pos);
        // 4 cardinal LiDAR rays
        for (const d of dirs) {
          const { dist, hit } = raycastBuildings(pos, d, 1.9);
          const end = [pos[0] + d[0] * dist, pos[1], pos[2] + d[2] * dist];
          const pEnd = proj(end);
          ctx.globalAlpha = hit ? 0.85 : 0.34;
          ctx.lineWidth = hit ? 1.45 : 0.95;
          ctx.setLineDash(hit ? [] : [3, 4]);
          ctx.beginPath();
          ctx.moveTo(pOrigin[0], pOrigin[1]);
          ctx.lineTo(pEnd[0], pEnd[1]);
          ctx.stroke();

          if (hit) {
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.arc(pEnd[0], pEnd[1], 3, 0, TWO_PI);
            ctx.fill();
          }
        }

        // Subtle rotor discs on each arm
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 0.9;
        for (const [rx, rz] of [
          [0.37, 0],
          [-0.37, 0],
          [0, 0.37],
          [0, -0.37],
        ]) {
          ctx.beginPath();
          for (let s = 0; s <= 14; s++) {
            const a = (s / 14) * TWO_PI + elapsed * 14;
            const pt = proj([
              pos[0] + rx + Math.cos(a) * 0.19,
              pos[1] + 0.09,
              pos[2] + rz + Math.sin(a) * 0.19,
            ]);
            if (s === 0) ctx.moveTo(pt[0], pt[1]);
            else ctx.lineTo(pt[0], pt[1]);
          }
          ctx.stroke();
        }
      }

      // Dashed inter-agent coordination vector between Drone A and Drone B
      const pA = proj(posA);
      const pB = proj(posB);
      ctx.globalAlpha = 0.48;
      ctx.lineWidth = 1.05;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(pA[0], pA[1]);
      ctx.lineTo(pB[0], pB[1]);
      ctx.stroke();
      ctx.restore();

      // --- 5. Soft Radial Edge Fade (clean in both Light & Dark modes) ---
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      const fadeGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.52,
        Math.min(width, height) * 0.36,
        width * 0.5,
        height * 0.52,
        Math.max(width, height) * 0.54
      );
      fadeGrad.addColorStop(0, 'rgba(0,0,0,0)');
      fadeGrad.addColorStop(0.75, 'rgba(0,0,0,0)');
      fadeGrad.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.fillStyle = fadeGrad;
      ctx.fillRect(0, 0, width, height);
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
      aria-label="Interactive 3D multi-agent UAV swarm navigating a voxel city environment"
    />
  );
}
