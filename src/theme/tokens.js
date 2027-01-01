/**
 * Single source of truth for all Light & Dark mode color tokens.
 * Edit values here to update both CSS stylesheets and Canvas/3D components.
 */
export const THEMES = {
  dark: {
    bg: '#0d0d0f',
    surface: '#16161a',
    surfaceHover: '#222228',
    border: '#2e2e35',
    text: '#e4e4e7',
    textMuted: '#a1a1aa',
    linkHover: '#71717a',
    accent: '#e4e4e7',
    accentContrast: '#0d0d0f',

    // 3D Hero Drone & Isometric Layer Stack
    droneInk: '#e4e4e7',
    dronePlaneFill: 'rgba(22, 22, 26, 0.90)',
    droneTopPlaneFill: 'rgba(22, 22, 26, 0.88)',
    droneNodeBg: '#16161a',
    dronePlaneBorderAlpha: 0.28,

    // Solid Editorial Project Plate
    plateBg: '#16161a',
    plateBorder: '#2e2e35',
    plateBorderHover: '#a1a1aa',
    plateInk: '#e4e4e7',
    plateTitle: '#e4e4e7',
    plateDesc: '#a1a1aa',
    plateBgHover: '#e4e4e7',
    plateInkHover: '#0d0d0f',
    plateTitleHover: '#0d0d0f',
    plateDescHover: 'rgba(13, 13, 15, 0.72)',
    plateGlow: '0 0 28px rgba(228, 228, 231, 0.14)',
  },
  light: {
    bg: '#f8fafc',
    surface: '#ffffff',
    surfaceHover: '#f1f5f9',
    border: '#1d4ed8',
    text: '#0f172a',
    textMuted: '#64748b',
    linkHover: '#1d4ed8',
    accent: '#1d4ed8',
    accentContrast: '#f8fafc',

    // 3D Hero Drone & Isometric Layer Stack
    droneInk: '#1d4ed8',
    dronePlaneFill: 'rgba(255, 255, 255, 0.88)',
    droneTopPlaneFill: 'rgba(255, 255, 255, 0.86)',
    droneNodeBg: '#ffffff',
    dronePlaneBorderAlpha: 0.42,

    // Solid Editorial Project Plate (inverted: white card, cobalt ink)
    plateBg: '#ffffff',
    plateBorder: 'rgba(29, 78, 216, 0.25)',
    plateBorderHover: '#1d4ed8',
    plateInk: '#1d4ed8',
    plateTitle: '#1d4ed8',
    plateDesc: 'rgba(29, 78, 216, 0.72)',
    plateBgHover: '#1d4ed8',
    plateInkHover: '#ffffff',
    plateTitleHover: '#ffffff',
    plateDescHover: 'rgba(255, 255, 255, 0.82)',
    plateGlow: '0 0 28px rgba(29, 78, 216, 0.22)',
  },
};

export const DEFAULT_THEME = 'dark';

const CSS_VAR_MAP = {
  bg: '--bg',
  surface: '--surface',
  surfaceHover: '--surface-hover',
  border: '--border',
  text: '--text',
  textMuted: '--text-muted',
  linkHover: '--link-hover',
  accent: '--accent',
  accentContrast: '--accent-contrast',
  plateBg: '--plate-bg',
  plateBorder: '--plate-border',
  plateBorderHover: '--plate-border-hover',
  plateInk: '--plate-ink',
  plateTitle: '--plate-title',
  plateDesc: '--plate-desc',
  plateBgHover: '--plate-bg-hover',
  plateInkHover: '--plate-ink-hover',
  plateTitleHover: '--plate-title-hover',
  plateDescHover: '--plate-desc-hover',
  plateGlow: '--plate-glow',
};

export function setBrowserThemeColor(color) {
  if (typeof document === 'undefined') return;
  let meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', color);
}

export function applyThemeToDom(mode) {
  const tokens = THEMES[mode] || THEMES[DEFAULT_THEME];
  const root = document.documentElement;
  root.dataset.theme = mode;
  for (const [key, cssVar] of Object.entries(CSS_VAR_MAP)) {
    root.style.setProperty(cssVar, tokens[key]);
  }
  setBrowserThemeColor(tokens.bg);
}
