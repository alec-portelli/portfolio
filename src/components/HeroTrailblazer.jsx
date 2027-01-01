import React, { useEffect, useRef } from 'react';
import { useTheme } from '../theme/ThemeContext';

const deg2rad = (d) => (d * Math.PI) / 180;

// Deterministic 2D hash + smooth value noise for realistic fractal topography
function hash2(ix, iz) {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

// Multi-octave fBm in [-1, 1]
function fbm(x, z, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * (valueNoise2D(x * freq, z * freq) * 2 - 1);
    freq *= 2.04;
    amp *= 0.5;
  }
  return val;
}

// Ridged multifractal noise for sharp mountain spurs & eroded valleys
function ridgedFbm(x, z, octaves = 4) {
  let val = 0;
  let amp = 0.52;
  let freq = 1;
  let weight = 1;
  for (let i = 0; i < octaves; i++) {
    let n = 1 - Math.abs(valueNoise2D(x * freq, z * freq) * 2 - 1);
    n = n * n * weight;
    weight = Math.min(1, Math.max(0.2, n * 1.8));
    val += n * amp;
    freq *= 2.08;
    amp *= 0.48;
  }
  return val;
}

// 4 primary radar-tower summit seeds arranged across a twin-peninsula island
const PEAKS = [
  { x: -0.72, z: -1.08, h: 1.18, sx: 0.92, sz: 0.88 },
  { x: -0.96, z:  0.66, h: 1.10, sx: 1.02, sz: 0.84 },
  { x:  1.10, z: -0.64, h: 1.00, sx: 1.04, sz: 0.88 },
  { x:  1.42, z:  1.06, h: 0.78, sx: 0.82, sz: 0.82 },
];

const RIDGES = [
  { x: -1.92, z:  0.90, h: 0.48, sx: 0.95, sz: 0.76 },
  { x: -1.58, z: -0.48, h: 0.52, sx: 0.86, sz: 0.84 },
  { x:  0.18, z: -0.92, h: 0.44, sx: 0.94, sz: 0.66 },
  { x:  2.18, z: -0.14, h: 0.44, sx: 0.94, sz: 0.88 },
  { x:  1.84, z:  1.78, h: 0.36, sx: 0.86, sz: 0.76 },
  { x: -2.25, z: -0.05, h: 0.32, sx: 0.72, sz: 0.78 },
];

function terrainHeight(x, z) {
  // Domain warp coordinates so peaks, spurs, and valleys look organically eroded
  const wx = x + 0.42 * fbm(x * 0.72 + 1.7, z * 0.72 - 2.3, 3);
  const wz = z + 0.42 * fbm(x * 0.72 - 4.1, z * 0.72 + 3.1, 3);

  // Continuous rolling mountain range baseline across the entire theater
  const macroHills = 0.42 + 0.34 * fbm(wx * 0.36 + 2.1, wz * 0.36 - 1.4, 3);
  const ridgeField = 0.36 * ridgedFbm(wx * 0.68 + 7.4, wz * 0.68 - 3.2, 4);
  const microDetail = 0.085 * fbm(x * 1.9 - 1.5, z * 1.9 + 2.7, 3);

  let h = Math.max(0.08, macroHills + ridgeField + microDetail);

  // 4 prominent central summits for the radar towers
  for (const p of PEAKS) {
    const dx = (wx - p.x) / p.sx;
    const dz = (wz - p.z) / p.sz;
    h += p.h * 0.88 * Math.exp(-(dx * dx + dz * dz));
  }

  // Flanking mountain spurs extending outward toward the horizon
  for (const r of RIDGES) {
    const dx = (wx - r.x) / r.sx;
    const dz = (wz - r.z) / r.sz;
    h += r.h * 0.72 * Math.exp(-(dx * dx + dz * dz));
  }

  return Math.max(0.05, h);
}

// High-resolution marching-squares 3D contour extraction across a wide continuous terrain
function buildContours() {
  const N = 132;
  const xMin = -5.6, xMax = 5.6;
  const zMin = -5.2, zMax = 5.2;
  const dx = (xMax - xMin) / N;
  const dz = (zMax - zMin) / N;

  const grid = Array.from({ length: N + 1 }, (_, iz) => {
    const z = zMin + iz * dz;
    return Array.from({ length: N + 1 }, (_, ix) => terrainHeight(xMin + ix * dx, z));
  });

  let minH = Infinity;
  let maxH = 0;
  for (let iz = 0; iz <= N; iz++) {
    for (let ix = 0; ix <= N; ix++) {
      if (grid[iz][ix] < minH) minH = grid[iz][ix];
      if (grid[iz][ix] > maxH) maxH = grid[iz][ix];
    }
  }

  const numLevels = 32;
  const levels = [];
  for (let i = 0; i < numLevels; i++) {
    const h = minH + 0.04 + (i / (numLevels - 1)) * (maxH * 0.96 - (minH + 0.04));
    const segs = [];

    for (let iz = 0; iz < N; iz++) {
      const z0 = zMin + iz * dz;
      const z1 = z0 + dz;
      for (let ix = 0; ix < N; ix++) {
        const x0 = xMin + ix * dx;
        const x1 = x0 + dx;

        const v0 = grid[iz][ix];
        const v1 = grid[iz][ix + 1];
        const v2 = grid[iz + 1][ix + 1];
        const v3 = grid[iz + 1][ix];

        const idx =
          (v0 >= h ? 8 : 0) |
          (v1 >= h ? 4 : 0) |
          (v2 >= h ? 2 : 0) |
          (v3 >= h ? 1 : 0);

        if (idx === 0 || idx === 15) continue;

        const lerp = (a, b, va, vb) => {
          const d = vb - va;
          const t = Math.abs(d) < 1e-6 ? 0.5 : (h - va) / d;
          return a + (b - a) * Math.max(0, Math.min(1, t));
        };

        const e0 = [lerp(x0, x1, v0, v1), h, z0];
        const e1 = [x1, h, lerp(z0, z1, v1, v2)];
        const e2 = [lerp(x0, x1, v3, v2), h, z1];
        const e3 = [x0, h, lerp(z0, z1, v0, v3)];

        const table = {
          1:  [[e3, e2]],
          2:  [[e2, e1]],
          3:  [[e3, e1]],
          4:  [[e0, e1]],
          5:  [[e3, e0], [e2, e1]],
          6:  [[e0, e2]],
          7:  [[e3, e0]],
          8:  [[e3, e0]],
          9:  [[e0, e2]],
          10: [[e0, e1], [e3, e2]],
          11: [[e0, e1]],
          12: [[e3, e1]],
          13: [[e2, e1]],
          14: [[e3, e2]],
        };

        const pairs = table[idx];
        if (pairs) {
          for (const [p0, p1] of pairs) segs.push([p0, p1]);
        }
      }
    }

    levels.push({
      h,
      index: i,
      normH: i / (numLevels - 1),
      segs,
    });
  }

  return { levels, maxH };
}

const CONTOUR_DATA = buildContours();

// Locate exact local summit near each peak seed so every tower sits flush on its crest
function findSummit(seedX, seedZ) {
  let bx = seedX, bz = seedZ, bh = terrainHeight(seedX, seedZ);
  for (let step = 0.20; step >= 0.015; step *= 0.5) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const nx = bx + dx * step;
        const nz = bz + dz * step;
        const nh = terrainHeight(nx, nz);
        if (nh > bh) {
          bh = nh;
          bx = nx;
          bz = nz;
        }
      }
    }
  }
  return { x: bx, z: bz, y: bh };
}

function buildTower(seed, idx) {
  const summit = findSummit(seed.x, seed.z);
  const baseY = summit.y - 0.025;
  const height = 0.60;
  const tiers = 4;
  const rBottom = 0.105;
  const rTop = 0.032;

  const segs = [];
  const ring = (t) => {
    const r = rBottom + (rTop - rBottom) * t;
    const y = baseY + height * t;
    return [
      [summit.x - r, y, summit.z - r],
      [summit.x + r, y, summit.z - r],
      [summit.x + r, y, summit.z + r],
      [summit.x - r, y, summit.z + r],
    ];
  };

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

  const topY = baseY + height;
  segs.push([[summit.x, topY, summit.z], [summit.x, topY + 0.12, summit.z]]);

  return {
    x: summit.x,
    z: summit.z,
    baseY,
    height,
    topY: topY + 0.11,
    phase: idx * 1.45,
    segs,
  };
}

const BAKED_TOWERS = PEAKS.map((p, i) => buildTower(p, i));

const TOWER_LINKS = [
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 3],
  [1, 3],
];

export default function HeroTrailblazer({
  width = 720,
  height = 440,
  elevation = 30,
  rotationSpeed = 0.085,
}) {
  const canvasRef = useRef(null);
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, yawOffset: 0, pitchOffset: 0 });
  const { theme, mode } = useTheme();
  const themeRef = useRef({ theme, mode });
  themeRef.current = { theme, mode };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    let rafId = 0;
    const startTime = performance.now();
    const basePitch = deg2rad(elevation);
    const baseYaw = -0.35;

    const onDown = (e) => {
      dragRef.current.active = true;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      dragRef.current.yawOffset += dx * 0.008;
      dragRef.current.pitchOffset = Math.max(
        -0.36,
        Math.min(0.42, dragRef.current.pitchOffset + dy * 0.006)
      );
    };
    const onUp = () => {
      dragRef.current.active = false;
    };

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const cx = width / 2;
    const cy = height * 0.74;
    const scale = Math.min(width / 6.4, height / 4.0);

    const render = (now) => {
      const elapsed = (now - startTime) / 1000;
      const yaw = baseYaw + elapsed * rotationSpeed + dragRef.current.yawOffset;
      const pitch = basePitch + dragRef.current.pitchOffset;

      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const cP = Math.cos(pitch), sP = Math.sin(pitch);

      const toCam = (v) => {
        const x1 = v[0] * cY + v[2] * sY;
        const z1 = -v[0] * sY + v[2] * cY;
        return [x1, v[1] * cP - z1 * sP, v[1] * sP + z1 * cP];
      };
      const proj = (v) => {
        const c = toCam(v);
        return [cx + c[0] * scale, cy - c[1] * scale, c[2]];
      };

      const { theme: activeTheme } = themeRef.current;
      const ink = activeTheme.droneInk;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, width, height);

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // 1. Crisp 30-level 3D topographic contour lines (index contours every 5th level)
      ctx.strokeStyle = ink;
      for (const lvl of CONTOUR_DATA.levels) {
        const isIndex = lvl.index % 5 === 0;
        ctx.lineWidth = isIndex ? 1.15 : 0.68;
        ctx.globalAlpha = isIndex
          ? 0.42 + lvl.normH * 0.48
          : 0.18 + lvl.normH * 0.46;
        ctx.beginPath();
        for (const [p0, p1] of lvl.segs) {
          const a = proj(p0);
          const b = proj(p1);
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
        }
        ctx.stroke();
      }

      // 2. Line-of-sight RF relay links between the 4 summits
      ctx.strokeStyle = ink;
      ctx.lineWidth = 0.9;
      ctx.setLineDash([4, 6]);
      ctx.globalAlpha = 0.36;
      ctx.beginPath();
      for (const [ia, ib] of TOWER_LINKS) {
        const ta = BAKED_TOWERS[ia];
        const tb = BAKED_TOWERS[ib];
        const pa = proj([ta.x, ta.topY, ta.z]);
        const pb = proj([tb.x, tb.topY, tb.z]);
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Travelling RF packet pulses
      ctx.fillStyle = ink;
      for (let li = 0; li < TOWER_LINKS.length; li++) {
        const [ia, ib] = TOWER_LINKS[li];
        const ta = BAKED_TOWERS[ia];
        const tb = BAKED_TOWERS[ib];
        const t = ((elapsed * 0.38 + li * 0.23) % 1);
        const p2 = proj([
          ta.x + (tb.x - ta.x) * t,
          ta.topY + (tb.topY - ta.topY) * t,
          ta.z + (tb.z - ta.z) * t,
        ]);
        ctx.globalAlpha = Math.sin(t * Math.PI) * 0.88;
        ctx.beginPath();
        ctx.arc(p2[0], p2[1], 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Expanding 3D RF wavefront rings from each tower top
      ctx.strokeStyle = ink;
      for (const t of BAKED_TOWERS) {
        for (let ringIdx = 0; ringIdx < 2; ringIdx++) {
          const cycle = ((elapsed * 0.40 + t.phase * 0.25 + ringIdx * 0.5) % 1);
          const rad = 0.08 + cycle * 0.52;
          ctx.globalAlpha = (1 - cycle) * 0.38;
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          const steps = 28;
          for (let s = 0; s <= steps; s++) {
            const ang = (s / steps) * Math.PI * 2;
            const p = proj([t.x + Math.cos(ang) * rad, t.topY, t.z + Math.sin(ang) * rad]);
            if (s === 0) ctx.moveTo(p[0], p[1]);
            else ctx.lineTo(p[0], p[1]);
          }
          ctx.stroke();
        }
      }

      // 4. 3D Lattice Radar Towers + Dishes + Rotating Scanner
      for (const t of BAKED_TOWERS) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.05;
        ctx.globalAlpha = 0.94;
        ctx.beginPath();
        for (const [p0, p1] of t.segs) {
          const a = proj(p0);
          const b = proj(p1);
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
        }
        ctx.stroke();

        // Two microwave relay dishes
        const dishHeights = [t.baseY + t.height * 0.72, t.baseY + t.height * 0.55];
        const dishOffsets = [
          [-0.08, 0.04],
          [ 0.08, -0.04],
        ];
        for (let di = 0; di < 2; di++) {
          const dp = proj([t.x + dishOffsets[di][0], dishHeights[di], t.z + dishOffsets[di][1]]);
          ctx.globalAlpha = 1;
          ctx.fillStyle = activeTheme.bg;
          ctx.beginPath();
          ctx.arc(dp[0], dp[1], 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.25;
          ctx.stroke();
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.arc(dp[0], dp[1], 1.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Rotating crowning radar scanner
        const spin = elapsed * 1.9 + t.phase;
        const barLen = 0.13;
        const b0 = proj([t.x - Math.cos(spin) * barLen, t.topY, t.z - Math.sin(spin) * barLen]);
        const b1 = proj([t.x + Math.cos(spin) * barLen, t.topY, t.z + Math.sin(spin) * barLen]);
        const center = proj([t.x, t.topY, t.z]);

        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(b0[0], b0[1]);
        ctx.lineTo(b1[0], b1[1]);
        ctx.stroke();

        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(center[0], center[1], 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Soft alpha mask along all four borders so expanding topography dissolves into any theme background
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'destination-out';

      const topGrad = ctx.createLinearGradient(0, 0, 0, 44);
      topGrad.addColorStop(0, 'rgba(0,0,0,1)');
      topGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, width, 44);

      const botGrad = ctx.createLinearGradient(0, height - 56, 0, height);
      botGrad.addColorStop(0, 'rgba(0,0,0,0)');
      botGrad.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, height - 56, width, 56);

      const leftGrad = ctx.createLinearGradient(0, 0, 68, 0);
      leftGrad.addColorStop(0, 'rgba(0,0,0,1)');
      leftGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = leftGrad;
      ctx.fillRect(0, 0, 68, height);

      const rightGrad = ctx.createLinearGradient(width - 68, 0, width, 0);
      rightGrad.addColorStop(0, 'rgba(0,0,0,0)');
      rightGrad.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.fillStyle = rightGrad;
      ctx.fillRect(width - 68, 0, 68, height);

      ctx.globalCompositeOperation = 'source-over';

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [width, height, elevation, rotationSpeed]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        display: 'block',
        width: '100%',
        maxWidth: `${width}px`,
        height: 'auto',
        aspectRatio: `${width} / ${height}`,
        cursor: 'grab',
        touchAction: 'none',
        margin: '0 auto',
      }}
      aria-label="Interactive 3D topographic contour island with four lattice radar towers and live RF links"
    />
  );
}
