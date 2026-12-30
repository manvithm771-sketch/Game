/**
 * GameX Design System Tokens
 *
 * 60% Neutral Canvas: Deep charcoal backgrounds (#0E0F12, #14161B)
 * 30% Structural Surfaces: Elevated neutral cards (#1A1D24, #22262F) & hairlines
 * 10% High-Intent Accent: Warm Electric Coral (#FF5A36) + Emerald state (#22C58B)
 */

export const colors = {
  // Backgrounds & Surfaces
  canvas: '#000000',
  canvasDeep: '#000000',
  surface: '#000000',
  surfaceRaised: '#121215',
  surfaceHover: '#1B1B20',
  surfacePressed: '#232329',
  overlay: 'rgba(0, 0, 0, 0.85)',
  overlayStrong: 'rgba(0, 0, 0, 0.95)',

  // Borders
  borderSubtle: 'rgba(255, 255, 255, 0.07)',
  borderDefault: 'rgba(255, 255, 255, 0.12)',
  borderStrong: 'rgba(255, 255, 255, 0.22)',

  // Typography
  textPrimary: '#F5F6F8',
  textSecondary: '#A8B0BE',
  textMuted: '#727A8A',
  textInverse: '#0E0F12',

  // Accents
  accent: '#FF5A36',
  accentHover: '#FF704F',
  accentSoft: 'rgba(255, 90, 54, 0.14)',
  accentBorder: 'rgba(255, 90, 54, 0.35)',

  // Semantic States
  success: '#22C58B',
  successSoft: 'rgba(34, 197, 139, 0.14)',
  warning: '#F5B041',
  warningSoft: 'rgba(245, 176, 65, 0.14)',
  danger: '#EF5350',
  dangerSoft: 'rgba(239, 83, 80, 0.14)',

  // Story Ring Hues
  storyActive: '#FF5A36',
  storyAccent: '#F5B041',
  storySeen: '#363C48',

  // Pure
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;

export const fonts = {
  display: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 44,
} as const;

export const radii = {
  xs: 6,
  sm: 10,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const layout = {
  headerHeight: 56,
  tabBarHeight: 62,
  sidebarWidth: 248,
  feedMaxWidth: 600,
  exploreMaxWidth: 960,
  profileMaxWidth: 880,
  touchTarget: 44,
  desktopBreakpoint: 1024,
  tabletBreakpoint: 720,
} as const;
