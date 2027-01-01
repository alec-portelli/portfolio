import React, { useEffect, useRef } from 'react';
import { useTheme } from '../theme/ThemeContext';

const BAYER_4X4 = [
  [ 0,  8,  2, 10],
  [12,  4, 14,  6],
  [ 3, 11,  1,  9],
  [15,  7, 13,  5],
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

function buildTorpedoHull() {
  const segs = 22;
  const R = 0.44;
  const stations = [
    [ 2.55, 0.04],
    [ 2.46, 0.16],
    [ 2.28, 0.29],
    [ 2.02, 0.39],
    [ 1.68, R],
    [ 0.90, R],
    [ 0.05, R],
    [-0.85, R],
    [-1.40, 0.38],
    [-1.88, 0.27],
    [-2.28, 0.14],
    [-2.48, 0.09],
  ];

  const vertices = [];
  const faces = [];
  for (const [x, r] of stations) {
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      vertices.push([x, r * Math.sin(a), r * Math.cos(a)]);
    }
  }
  for (let s = 0; s < stations.length - 1; s++) {
    const o0 = s * segs;
    const o1 = (s + 1) * segs;
    for (let i = 0; i < segs; i++) {
      const n = (i + 1) % segs;
      faces.push([o0 + i, o0 + n, o1 + n, o1 + i]);
    }
  }
  const noseCap = [];
  const sternCap = [];
  const lastOff = (stations.length - 1) * segs;
  for (let i = 0; i < segs; i++) {
    noseCap.unshift(i);
    sternCap.push(lastOff + i);
  }
  faces.push(noseCap, sternCap);
  return { vertices, faces };
}

function buildKortNozzle() {
  const segs = 22;
  const x0 = -2.18, x1 = -2.56;
  const rOut = 0.40, rIn = 0.33;
  const vertices = [];
  const faces = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const sy = Math.sin(a), cz = Math.cos(a);
    vertices.push([x0, rOut * sy, rOut * cz]);
    vertices.push([x1, rOut * sy, rOut * cz]);
    vertices.push([x1, rIn * sy,  rIn * cz]);
    vertices.push([x0, rIn * sy,  rIn * cz]);
  }
  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    const a = i * 4, b = n * 4;
    faces.push([a + 0, a + 1, b + 1, b + 0]);
    faces.push([a + 1, a + 2, b + 2, b + 1]);
    faces.push([a + 2, a + 3, b + 3, b + 2]);
    faces.push([a + 3, a + 0, b + 0, b + 3]);
  }
  return { vertices, faces };
}

const AUV_STATIC_PARTS = [
  { type: 'hull' },
  { type: 'nozzle' },
  { type: 'cylinder', radius: 0.21, height: 0.14, segments: 18, position: [2.48, 0, 0], rotation: [0, 0, 90] },
  ...[1.55, 0.58, -0.35, -1.15].map((fx) => ({
    type: 'cylinder',
    radius: 0.465,
    height: 0.075,
    segments: 22,
    position: [fx, 0, 0],
    rotation: [0, 0, 90],
  })),
  { type: 'box', size: [1.35, 0.14, 0.10], position: [0.18, -0.05,  0.46] },
  { type: 'box', size: [1.35, 0.14, 0.10], position: [0.18, -0.05, -0.46] },
  { type: 'box', size: [0.88, 0.34, 0.12], position: [0.62, 0.52, 0] },
  { type: 'cylinder', radius: 0.045, height: 0.46, segments: 12, position: [0.82, 0.90, 0] },
  { type: 'cylinder', radius: 0.068, height: 0.10, segments: 14, position: [0.82, 1.15, 0] },
  { type: 'cylinder', radius: 0.032, height: 0.26, segments: 10, position: [0.44, 0.80, 0] },
  { type: 'cylinder', radius: 0.17, height: 0.14, segments: 16, position: [0.85, -0.46, 0] },
  { type: 'box', size: [0.56, 0.12, 0.20], position: [-0.65, -0.45, 0] },
  { type: 'box', size: [0.54, 0.52, 0.055], position: [-1.72,  0.46, 0], rotation: [0, 0, 14] },
  { type: 'box', size: [0.54, 0.52, 0.055], position: [-1.72, -0.46, 0], rotation: [0, 0, -14] },
  { type: 'box', size: [0.54, 0.055, 0.52], position: [-1.72, 0,  0.46], rotation: [0, -14, 0] },
  { type: 'box', size: [0.54, 0.055, 0.52], position: [-1.72, 0, -0.46], rotation: [0,  14, 0] },
  ...[45, 135, 225, 315].map((ang) => ({
    type: 'box',
    size: [0.09, 0.34, 0.04],
    position: [-2.26, Math.cos(deg2rad(ang)) * 0.19, Math.sin(deg2rad(ang)) * 0.19],
    rotation: [ang, 0, 0],
  })),
];

function bakePart(part) {
  let geom;
  if (part.type === 'hull') geom = buildTorpedoHull();
  else if (part.type === 'nozzle') geom = buildKortNozzle();
  else if (part.type === 'cylinder') geom = buildCylinder(part);
  else geom = buildBox(part);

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
}

const BAKED_STATIC = AUV_STATIC_PARTS.map(bakePart);

const PROP_BLADES = [0, 72, 144, 216, 288].map((ang) =>
  bakePart({
    type: 'box',
    size: [0.045, 0.25, 0.11],
    position: [-2.44, Math.cos(deg2rad(ang)) * 0.16, Math.sin(deg2rad(ang)) * 0.16],
    rotation: [ang, 22, 0],
  })
);

const LIGHT_DIR = norm([0.45, 0.8, 0.55]);
const CREASE_COS = Math.cos(deg2rad(25));
const TWO_PI = Math.PI * 2;

// Procedural multi-octave underwater ridge/trench bathymetry heightfield
function seabedHeight(wx, wz) {
  return (
    Math.sin(wx * 0.65 + wz * 0.35) * 0.30 +
    Math.cos(wx * 0.42 - wz * 0.72) * 0.24 +
    Math.sin(wx * 1.35 + wz * 1.1) * 0.10 +
    Math.cos(wz * 1.65) * 0.08
  );
}

export default function HeroAuv({
  width = 720,
  height = 460,
  dotSize = 2,
  elevation = 24,
  rotationSpeed = 8,
}) {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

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

    let azimuth = 34;
    let currentEl = elevation;
    let propAngle = 0;
    let bathyScroll = 0;
    let elapsed = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let movedDist = 0;

    let lastTime = performance.now();
    let rafId = 0;

    const onPointerDown = (e) => {
      dragging = true;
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
      if (movedDist > 4) {
        azimuth = (azimuth + dx * 0.5) % 360;
        currentEl = Math.max(10, Math.min(64, currentEl + dy * 0.4));
      }
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerUp = () => {
      dragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    const cx = width / 2;
    const cy = height * 0.46;
    const baseScale = Math.min(width, height) * 0.185;

    // Bathymetry grid configuration (world units)
    const NX = 24;
    const NZ = 18;
    const HALF_X = 3.9;
    const HALF_Z = 2.85;
    const FLOOR_Y = -1.65;

    const renderFrame = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      if (!dragging) {
        azimuth = (azimuth + rotationSpeed * dt) % 360;
      }
      propAngle = (propAngle + 150 * dt) % 360;
      bathyScroll += 0.65 * dt;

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

      const t = themeRef.current;
      const inkColor = t.droneInk;
      const bgColor = t.bg;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);

      // --- 1. Live Scrolling 3D Seabed Bathymetry Wireframe ---
      const grid = [];
      for (let ix = 0; ix <= NX; ix++) {
        const row = [];
        const u = ix / NX;
        const x = -HALF_X + u * (HALF_X * 2);
        const edgeX = Math.sin(u * Math.PI);
        for (let iz = 0; iz <= NZ; iz++) {
          const v = iz / NZ;
          const z = -HALF_Z + v * (HALF_Z * 2);
          const edgeZ = Math.sin(v * Math.PI);
          const fade = Math.pow(edgeX * edgeZ, 0.55);
          const h = seabedHeight(x + bathyScroll, z) * fade;
          const y = FLOOR_Y + h;
          const p = proj3([x, y, z]);
          row.push({ p, fade, h, x, y, z });
        }
        grid.push(row);
      }

      ctx.save();
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 0.85;

      // Transverse cross-section profiles (along Z)
      for (let ix = 0; ix <= NX; ix++) {
        const u = ix / NX;
        const alpha = 0.08 + 0.26 * Math.sin(u * Math.PI);
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        for (let iz = 0; iz <= NZ; iz++) {
          const [px, py] = grid[ix][iz].p;
          if (iz === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Longitudinal contour profiles (along X)
      for (let iz = 0; iz <= NZ; iz++) {
        const v = iz / NZ;
        const alpha = 0.06 + 0.22 * Math.sin(v * Math.PI);
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        for (let ix = 0; ix <= NX; ix++) {
          const [px, py] = grid[ix][iz].p;
          if (ix === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Subtle seabed elevation node dots on ridges
      ctx.fillStyle = inkColor;
      for (let ix = 2; ix < NX - 1; ix += 2) {
        for (let iz = 2; iz < NZ - 1; iz += 2) {
          const cell = grid[ix][iz];
          if (cell.h > 0.05) {
            ctx.globalAlpha = 0.25 + Math.min(0.45, cell.h * 0.9);
            ctx.beginPath();
            ctx.arc(cell.p[0], cell.p[1], 1.15, 0, TWO_PI);
            ctx.fill();
          }
        }
      }

      // --- 2. Downward Side-Scan Sonar Fan from AUV to Seabed ---
      const heave = Math.sin(elapsed * 1.4) * 0.05;
      const auvY = 0.55 + heave;
      const sonarOrigin = proj3([0.55, auvY - 0.44, 0]);

      ctx.strokeStyle = inkColor;
      ctx.fillStyle = inkColor;
      ctx.setLineDash([3, 4]);
      ctx.lineWidth = 0.95;

      const scanPts = [];
      for (let s = -3; s <= 3; s++) {
        const sz = s * 0.52;
        const sx = 0.45;
        const sy = FLOOR_Y + seabedHeight(sx + bathyScroll, sz);
        const hit = proj3([sx, sy, sz]);
        scanPts.push(hit);

        ctx.globalAlpha = 0.26;
        ctx.beginPath();
        ctx.moveTo(sonarOrigin[0], sonarOrigin[1]);
        ctx.lineTo(hit[0], hit[1]);
        ctx.stroke();

        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(hit[0], hit[1], 1.8, 0, TWO_PI);
        ctx.fill();
      }

      // Highlighted active sonar swath line on seabed
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.58;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      scanPts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();
      ctx.restore();

      // --- 3. Stippled 3D Torpedo AUV + Spinning Stern Propeller ---
      const visibleFaces = [];
      const cp = Math.cos(deg2rad(propAngle));
      const spRad = Math.sin(deg2rad(propAngle));

      const pushPartFaces = (bp, spinProp) => {
        const camVerts = bp.worldVerts.map((v) => {
          let vx = v[0], vy = v[1], vz = v[2];
          if (spinProp) {
            const ry = vy * cp - vz * spRad;
            const rz = vy * spRad + vz * cp;
            vy = ry;
            vz = rz;
          }
          return toCam([vx, vy + auvY, vz]);
        });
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
      };

      for (const bp of BAKED_STATIC) pushPartFaces(bp, false);
      for (const bp of PROP_BLADES) pushPartFaces(bp, true);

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
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
    };
  }, [width, height, dotSize, elevation, rotationSpeed]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        maxWidth: `${width}px`,
        height: 'auto',
        aspectRatio: `${width} / ${height}`,
        display: 'block',
        margin: '0 auto',
        cursor: 'grab',
        touchAction: 'none',
      }}
      title="Drag to orbit AUV & seabed bathymetry"
      aria-label="Interactive rotating 3D stippled torpedo AUV scanning live seabed bathymetry"
    />
  );
}
