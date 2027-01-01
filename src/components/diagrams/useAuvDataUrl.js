import { useMemo } from 'react';
import { useTheme } from '../../theme/ThemeContext';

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

const AUV_PARTS = [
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
  ...[0, 72, 144, 216, 288].map((ang) => ({
    type: 'box',
    size: [0.045, 0.25, 0.11],
    position: [-2.44, Math.cos(deg2rad(ang)) * 0.16, Math.sin(deg2rad(ang)) * 0.16],
    rotation: [ang, 22, 0],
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

const BAKED_AUV = AUV_PARTS.map(bakePart);
const LIGHT_DIR = norm([0.45, 0.8, 0.55]);
const CREASE_COS = Math.cos(deg2rad(25));
const SPRITE_CACHE = new Map();

function renderAuvDataUrl({
  width = 360,
  height = 200,
  yaw = -0.58,
  pitch = 0.32,
  tiltDeg = 0,
  dotSize = 1.8,
  inkColor = '#1d4ed8',
  bgMaskColor = '#ffffff',
}) {
  if (typeof document === 'undefined') return '';
  const key = `${width}x${height}_${yaw}_${pitch}_${tiltDeg}_${dotSize}_${inkColor}_${bgMaskColor}`;
  if (SPRITE_CACHE.has(key)) return SPRITE_CACHE.get(key);

  const dpr = 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const offCtx = off.getContext('2d', { willReadFrequently: true });

  const cx = width / 2;
  const cy = height * 0.52;
  const scale = Math.min(width / 5.9, height / 2.9);

  const cY = Math.cos(yaw), sY = Math.sin(yaw);
  const cP = Math.cos(pitch), sP = Math.sin(pitch);
  const tilt = deg2rad(tiltDeg);
  const cT = Math.cos(tilt), sT = Math.sin(tilt);

  const toCam = (v) => {
    // Optional pitch tilt in vehicle body frame (nose up = positive tiltDeg)
    const bx = v[0] * cT - v[1] * sT;
    const by = v[0] * sT + v[1] * cT;
    const bz = v[2];
    const x1 = bx * cY + bz * sY;
    const z1 = -bx * sY + bz * cY;
    return [x1, by * cP - z1 * sP, by * sP + z1 * cP];
  };

  const polys = [];
  const edges = [];

  for (const bp of BAKED_AUV) {
    const camVerts = bp.worldVerts.map(toCam);
    const pts2dAll = camVerts.map((c) => [cx + c[0] * scale, cy - c[1] * scale]);
    const faceFront = [];
    const faceNorms = [];

    bp.faces.forEach((idxs, fi) => {
      const c0 = camVerts[idxs[0]], c1 = camVerts[idxs[1]], c2 = camVerts[idxs[2]];
      const n = norm(cross(sub(c1, c0), sub(c2, c0)));
      const front = n[2] > 0;
      faceFront[fi] = front;
      faceNorms[fi] = n;
      if (!front) return;
      let zAvg = 0;
      for (const idx of idxs) zAvg += camVerts[idx][2];
      zAvg /= idxs.length;
      const diffuse = Math.max(0, dot(n, LIGHT_DIR));
      const shade = Math.min(1, Math.max(0.06, 0.22 + 0.78 * diffuse));
      polys.push({ pts: idxs.map((idx) => pts2dAll[idx]), z: zAvg, shade });
    });

    const drawn = new Set();
    bp.faces.forEach((idxs, fi) => {
      if (!faceFront[fi]) return;
      for (let i = 0; i < idxs.length; i++) {
        const a = idxs[i];
        const b = idxs[(i + 1) % idxs.length];
        const k = a < b ? `${a}_${b}` : `${b}_${a}`;
        if (drawn.has(k)) continue;
        const adj = bp.edgeAdjacency.get(k);
        let isSilhouette = false;
        let isCrease = false;
        if (!adj || adj.length < 2) {
          isSilhouette = true;
        } else {
          const other = adj[0] === fi ? adj[1] : adj[0];
          if (!faceFront[other]) isSilhouette = true;
          else if (dot(faceNorms[fi], faceNorms[other]) < CREASE_COS) isCrease = true;
        }
        if (isSilhouette || isCrease) {
          drawn.add(k);
          edges.push({ p0: pts2dAll[a], p1: pts2dAll[b], silhouette: isSilhouette });
        }
      }
    });
  }

  polys.sort((a, b) => a.z - b.z);

  // Offscreen luminance buffer for Bayer 4x4 stippling
  offCtx.clearRect(0, 0, width, height);
  for (const poly of polys) {
    const lum = Math.round(poly.shade * 255);
    offCtx.fillStyle = `rgb(${lum},${lum},${lum})`;
    offCtx.beginPath();
    offCtx.moveTo(poly.pts[0][0], poly.pts[0][1]);
    for (let i = 1; i < poly.pts.length; i++) offCtx.lineTo(poly.pts[i][0], poly.pts[i][1]);
    offCtx.closePath();
    offCtx.fill();
  }

  // Opaque hull silhouette mask so lines behind the AUV stay cleanly occluded
  ctx.fillStyle = bgMaskColor;
  for (const poly of polys) {
    ctx.beginPath();
    ctx.moveTo(poly.pts[0][0], poly.pts[0][1]);
    for (let i = 1; i < poly.pts.length; i++) ctx.lineTo(poly.pts[i][0], poly.pts[i][1]);
    ctx.closePath();
    ctx.fill();
  }

  // Bayer 4x4 ordered dither stipple
  const img = offCtx.getImageData(0, 0, width, height).data;
  const sp = dotSize;
  ctx.fillStyle = inkColor;
  ctx.beginPath();
  for (let gy = 0, y = sp / 2; y < height; gy++, y += sp) {
    const py = Math.min(height - 1, Math.round(y));
    const bRow = BAYER_4X4[gy & 3];
    for (let gx = 0, x = sp / 2; x < width; gx++, x += sp) {
      const px = Math.min(width - 1, Math.round(x));
      const idx = (py * width + px) * 4;
      if (img[idx + 3] < 128) continue;
      const darkness = 1 - img[idx] / 255;
      const threshold = (bRow[gx & 3] + 0.5) / 16;
      if (darkness > threshold) {
        const r = sp * 0.44;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
    }
  }
  ctx.fill();

  // Crisp silhouette & crease edges
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 1.05;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  for (const e of edges) {
    if (!e.silhouette) continue;
    ctx.moveTo(e.p0[0], e.p0[1]);
    ctx.lineTo(e.p1[0], e.p1[1]);
  }
  ctx.stroke();

  ctx.lineWidth = 0.65;
  ctx.globalAlpha = 0.42;
  ctx.beginPath();
  for (const e of edges) {
    if (e.silhouette) continue;
    ctx.moveTo(e.p0[0], e.p0[1]);
    ctx.lineTo(e.p1[0], e.p1[1]);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;

  const url = canvas.toDataURL('image/png');
  SPRITE_CACHE.set(key, url);
  return url;
}

export function useAuvDataUrl({
  width = 360,
  height = 200,
  yaw = -0.58,
  pitch = 0.32,
  tiltDeg = 0,
  dotSize = 1.8,
  surface = 'bg',
} = {}) {
  const { theme } = useTheme();
  const bgMaskColor = surface === 'plate' ? theme.plateBg : theme.bg;
  return useMemo(
    () =>
      renderAuvDataUrl({
        width,
        height,
        yaw,
        pitch,
        tiltDeg,
        dotSize,
        inkColor: theme.droneInk,
        bgMaskColor,
      }),
    [width, height, yaw, pitch, tiltDeg, dotSize, theme.droneInk, bgMaskColor]
  );
}
