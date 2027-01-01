import React, { useEffect, useRef } from 'react';
import { useTheme } from '../theme/ThemeContext';

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

// Iconic 3D Lunar Lander / Reusable Vertical-Landing Rocket
const LANDER_3D_PARTS = [
  // Top nosecone & docking cap
  { type: 'cylinder', radiusTop: 0.08, radiusBottom: 0.28, height: 0.34, segments: 20, position: [0, 1.56, 0] },
  { type: 'cylinder', radiusTop: 0.28, radiusBottom: 0.44, height: 0.38, segments: 20, position: [0, 1.2, 0] },

  // Main cylindrical fuselage + structural tank collar rings
  { type: 'cylinder', radiusTop: 0.44, radiusBottom: 0.46, height: 1.38, segments: 24, position: [0, 0.32, 0] },
  { type: 'cylinder', radius: 0.49, height: 0.1, segments: 24, position: [0, 0.86, 0] },
  { type: 'cylinder', radius: 0.5, height: 0.12, segments: 24, position: [0, -0.32, 0] },

  // Flared main descent engine bell
  { type: 'cylinder', radiusTop: 0.18, radiusBottom: 0.32, height: 0.34, segments: 20, position: [0, -0.56, 0] },

  // Side-mounted perception camera pod (+X) — target of AI-SAFARI adversarial attacks
  { type: 'box', size: [0.26, 0.22, 0.24], position: [0.54, 0.18, 0] },
  { type: 'cylinder', radius: 0.09, height: 0.16, segments: 14, position: [0.68, 0.12, 0], rotation: [0, 0, -35] },

  // 4 upper RCS attitude thruster pods
  ...[
    [0.48, 0.86, 0],
    [-0.48, 0.86, 0],
    [0, 0.86, 0.48],
    [0, 0.86, -0.48],
  ].map(([x, y, z]) => ({
    type: 'box',
    size: [0.14, 0.14, 0.14],
    position: [x, y, z],
  })),

  // 4 angled landing legs + upper shock struts + circular lunar footpads
  ...[0, 90, 180, 270].flatMap((deg) => {
    const rad = (deg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [
      // Lower primary leg strut
      {
        type: 'box',
        size: [0.09, 0.96, 0.09],
        position: [c * 0.66, -0.62, s * 0.66],
        rotation: [s * 34, 0, -c * 34],
      },
      // Upper diagonal damper strut
      {
        type: 'box',
        size: [0.06, 0.68, 0.06],
        position: [c * 0.54, -0.22, s * 0.54],
        rotation: [s * 52, 0, -c * 52],
      },
      // Circular landing footpad
      {
        type: 'cylinder',
        radius: 0.18,
        height: 0.06,
        segments: 16,
        position: [c * 0.94, -1.04, s * 0.94],
      },
    ];
  }),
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

function rotateEuler(v, rotDeg) {
  const [rx, ry, rz] = (rotDeg || [0, 0, 0]).map(deg2rad);
  let [x, y, z] = v;
  if (rx) {
    const c = Math.cos(rx), s = Math.sin(rx);
    [y, z] = [y * c - z * s, y * s + z * c];
  }
  if (ry) {
    const c = Math.cos(ry), s = Math.sin(ry);
    [x, z] = [x * c + z * s, -x * s + z * c];
  }
  if (rz) {
    const c = Math.cos(rz), s = Math.sin(rz);
    [x, y] = [x * c - y * s, x * s + y * c];
  }
  return [x, y, z];
}

function buildBox(p) {
  const [w, h, d] = p.size || [1, 1, 1];
  const x = w / 2, y = h / 2, z = d / 2;
  return {
    vertices: [
      [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z],
      [-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z],
    ],
    faces: [
      [0, 1, 2, 3], [5, 4, 7, 6], [1, 5, 6, 2],
      [4, 0, 3, 7], [3, 2, 6, 7], [4, 5, 1, 0],
    ],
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
    vertices.push([rt * Math.cos(a), hy, rt * Math.sin(a)]);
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

const BAKED_LANDER = LANDER_3D_PARTS.map((p) => {
  const geom = p.type === 'box' ? buildBox(p) : buildCylinder(p);
  const pos = p.position || [0, 0, 0];
  const worldVerts = geom.vertices.map((v) => {
    const r = rotateEuler(v, p.rotation);
    return [r[0] + pos[0], r[1] + pos[1], r[2] + pos[2]];
  });
  const edgeAdjacency = new Map();
  geom.faces.forEach((idxs, fi) => {
    const m = idxs.length;
    for (let i = 0; i < m; i++) {
      const a = idxs[i];
      const b = idxs[(i + 1) % m];
      const k = a < b ? `${a}_${b}` : `${b}_${a}`;
      if (!edgeAdjacency.has(k)) edgeAdjacency.set(k, []);
      edgeAdjacency.get(k).push(fi);
    }
  });
  return { worldVerts, faces: geom.faces, edgeAdjacency };
});

// Cratered lunar surface heightfield (flat landing zone in the center)
function lunarHeight(x, z) {
  const r = Math.hypot(x, z);
  const padFlat = smoothstep(1.35, 2.35, r);
  const craters = [
    { cx: -2.4, cz: -1.6, cr: 1.05, d: 0.28 },
    { cx: 2.6, cz: 1.4, cr: 1.25, d: 0.34 },
    { cx: -1.9, cz: 2.4, cr: 0.9, d: 0.22 },
    { cx: 2.1, cz: -2.5, cr: 1.15, d: 0.3 },
  ];
  let h = 0.08 * Math.sin(x * 0.8) * Math.cos(z * 0.85);
  for (const c of craters) {
    const d = Math.hypot(x - c.cx, z - c.cz) / c.cr;
    if (d < 1.35) {
      // Bowl depression + raised crater rim
      const bowl = -c.d * Math.exp(-(d * d) * 2.4);
      const rim = c.d * 0.38 * Math.exp(-(((d - 1.0) / 0.22) ** 2));
      h += bowl + rim;
    }
  }
  return -2.28 + h * padFlat;
}

const LIGHT_DIR = norm([-0.55, 0.72, 0.42]);
const CREASE_COS = Math.cos(deg2rad(28));
const TWO_PI = Math.PI * 2;

export default function HeroSafari({
  width = 680,
  height = 420,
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
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const offCtx = off.getContext('2d', { willReadFrequently: true });

    let azimuth = -28;
    let currentEl = elevation;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      azimuth = (azimuth + dx * 0.5) % 360;
      currentEl = Math.max(10, Math.min(62, currentEl + dy * 0.38));
    };
    const onUp = () => {
      dragging = false;
    };

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const cx = width / 2;
    const cy = height * 0.44;
    const baseScale = Math.min(width, height) * 0.145;

    let lastTime = performance.now();
    const startTime = lastTime;
    let rafId = 0;

    const renderFrame = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      if (!dragging) {
        azimuth = (azimuth + rotationSpeed * dt) % 360;
      }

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
      const proj = (v) => {
        const c = toCam(v);
        return [cx + c[0] * baseScale, cy - c[1] * baseScale];
      };

      const inkColor = themeRef.current.droneInk;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Gentle hover descent bob
      const hoverY = 0.24 + 0.12 * Math.sin(elapsed * 1.8);

      // --- 1. Cratered Wireframe Lunar Surface ---
      const gN = 20;
      const half = 4.6;
      const step = (half * 2) / gN;
      const gPts = Array.from({ length: gN + 1 }, (_, iz) => {
        const wz = -half + iz * step;
        return Array.from({ length: gN + 1 }, (_, ix) => {
          const wx = -half + ix * step;
          const wy = lunarHeight(wx, wz);
          const p2 = proj([wx, wy, wz]);
          const dist = Math.hypot(wx, wz) / half;
          const fade = Math.max(0, 1 - smoothstep(0.55, 1.0, dist));
          return { x: p2[0], y: p2[1], fade };
        });
      });

      ctx.save();
      ctx.strokeStyle = inkColor;
      ctx.lineCap = 'round';
      ctx.lineWidth = 0.85;

      for (let iz = 0; iz <= gN; iz++) {
        for (let ix = 0; ix < gN; ix++) {
          const a = gPts[iz][ix];
          const b = gPts[iz][ix + 1];
          const alpha = Math.min(a.fade, b.fade) * 0.24;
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
          const alpha = Math.min(a.fade, b.fade) * 0.24;
          if (alpha < 0.01) continue;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // --- 2. Target Lunar Landing Pad (concentric rings + crosshair) ---
      const padY = lunarHeight(0, 0) + 0.01;
      for (const [r, alpha, lw] of [
        [1.25, 0.55, 1.3],
        [0.82, 0.35, 1.0],
        [0.34, 0.45, 1.0],
      ]) {
        ctx.globalAlpha = alpha;
        ctx.lineWidth = lw;
        ctx.beginPath();
        for (let s = 0; s <= 36; s++) {
          const a = (s / 36) * TWO_PI;
          const p2 = proj([Math.cos(a) * r, padY, Math.sin(a) * r]);
          if (s === 0) ctx.moveTo(p2[0], p2[1]);
          else ctx.lineTo(p2[0], p2[1]);
        }
        ctx.stroke();
      }
      // Landing pad H-crosshair ticks
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 1;
      for (const [a, b] of [
        [[-1.25, padY, 0], [-0.45, padY, 0]],
        [[0.45, padY, 0], [1.25, padY, 0]],
        [[0, padY, -1.25], [0, padY, -0.45]],
        [[0, padY, 0.45], [0, padY, 1.25]],
      ]) {
        const pa = proj(a), pb = proj(b);
        ctx.beginPath();
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
        ctx.stroke();
      }

      // --- 3. Downward LiDAR Altimeter Ray ---
      const lidarTop = proj([0, hoverY - 0.72, 0]);
      const lidarBot = proj([0, padY, 0]);
      ctx.globalAlpha = 0.45;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(lidarTop[0], lidarTop[1]);
      ctx.lineTo(lidarBot[0], lidarBot[1]);
      ctx.stroke();
      ctx.setLineDash([]);

      // --- 4. Side-Mounted Camera Frustum + Adversarial Perturbation Patch ---
      const camOrigin = [0.72, hoverY + 0.1, 0];
      const fCorners = [
        [0.95, padY + 0.02, -0.78],
        [2.35, padY + 0.02, -0.95],
        [2.35, padY + 0.02, 0.95],
        [0.95, padY + 0.02, 0.78],
      ];
      const pCam = proj(camOrigin);
      const pCorners = fCorners.map(proj);

      // Subtle adversarial perturbation pulse inside camera footprint
      const attackPulse = 0.5 + 0.5 * Math.sin(elapsed * 2.8);
      ctx.globalAlpha = 0.06 + attackPulse * 0.05;
      ctx.fillStyle = inkColor;
      ctx.beginPath();
      pCorners.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();

      // Frustum pyramid rays
      ctx.globalAlpha = 0.36;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.05;
      for (const pc of pCorners) {
        ctx.beginPath();
        ctx.moveTo(pCam[0], pCam[1]);
        ctx.lineTo(pc[0], pc[1]);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Frustum ground footprint border + subtle scanline
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      pCorners.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.stroke();

      // Animated perturbation scanline sweeping across the camera footprint
      const scanT = (elapsed * 0.55) % 1;
      const sx1 = 0.95 + (2.35 - 0.95) * scanT;
      const szSpan = 0.78 + (0.95 - 0.78) * scanT;
      const sA = proj([sx1, padY + 0.03, -szSpan]);
      const sB = proj([sx1, padY + 0.03, szSpan]);
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(sA[0], sA[1]);
      ctx.lineTo(sB[0], sB[1]);
      ctx.stroke();

      ctx.restore();

      // --- 5. Bayer-Stippled 3D Moon Lander ---
      const visibleFaces = [];
      for (const bp of BAKED_LANDER) {
        const camVerts = bp.worldVerts.map((v) => toCam([v[0], v[1] + hoverY, v[2]]));
        const pts2dAll = camVerts.map((c) => [cx + c[0] * baseScale, cy - c[1] * baseScale]);

        const faceInfo = bp.faces.map((idxs) => {
          const n = norm(
            cross(
              sub(camVerts[idxs[1]], camVerts[idxs[0]]),
              sub(camVerts[idxs[2]], camVerts[idxs[0]])
            )
          );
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
        const lum = Math.round(36 + f.ndotl * 194);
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

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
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
        cursor: 'grab',
        touchAction: 'none',
      }}
      title="Drag to orbit"
      aria-label="Interactive rotating Bayer-stippled 3D Moon Lander descending over a wireframe lunar landing pad with camera frustum and LiDAR altimeter"
    />
  );
}
