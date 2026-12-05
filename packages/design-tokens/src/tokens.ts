/**
 * Semantic design tokens — single source of truth for colours, type, shape,
 * spacing and motion. Values come from the owner-approved UI sample
 * (docs/ui/approved/novacart.html) with the contrast corrections recorded in
 * DECISIONS.md (ADR UI-001 / UI-002).
 *
 * CSS mirrors live in tokens.css; this module is what tests and TS code read.
 * Never hard-code a colour in app code: import from here or use a CSS variable.
 */

export const color = {
  bg: '#0b0720',
  surfaceSolid: '#171033',
  surfaceDeep: '#150d38',
  surfaceCard: '#ffffff0a',
  text: '#f1edff',
  textMuted: '#aca3d4',
  border: '#ffffff1f',
  borderStrong: '#ffffff40',
  primary: '#7a5cf0',
  primaryEnd: '#a844cc',
  onPrimary: '#ffffff',
  accent: '#3de0ff',
  accentInk: '#171a45',
  highlight: '#ff5fd2',
  success: '#4cf0c0',
  successSoft: '#b6f0d8',
  warning: '#ffc933',
  error: '#ff8298',
  info: '#3de0ff',
} as const;

export const gradient = {
  primaryButton: `linear-gradient(100deg,${color.primary},${color.primaryEnd})`,
  band: 'linear-gradient(120deg,#2a1470,#0d3d66)',
  card: 'linear-gradient(150deg,#ffffff14,#ffffff05)',
  pageGlow:
    'radial-gradient(900px 600px at 85% -5%,#4a22b055,transparent), radial-gradient(800px 600px at -10% 45%,#0b6f9a44,transparent)',
} as const;

export const radius = {
  card: '18px',
  button: '12px',
  input: '10px',
  tag: '6px',
  pill: '99px',
  art: '12px',
} as const;

export const space = {
  cardPadding: '22px',
  sectionBlock: '64px',
  stackGap: '18px',
  container: '1160px',
  containerWide: '1440px',
  headerHeight: '68px',
  sidebar: '240px',
} as const;

export const type = {
  display: '"Sora", "Hind Siliguri", system-ui, sans-serif',
  body: '"Manrope", "Hind Siliguri", system-ui, sans-serif',
  h1: 'clamp(2.4rem, 5.6vw, 4.4rem)',
  h2: 'clamp(1.7rem, 3.4vw, 2.6rem)',
  h3: '1.25rem',
  bodySize: '16px',
  bodyLine: '1.6',
  h1Tracking: '-0.04em',
  h2Tracking: '-0.02em',
} as const;

export const motion = {
  fast: '150ms',
  base: '250ms',
  page: '450ms',
  easeOut: 'cubic-bezier(.2,.8,.2,1)',
  easePop: 'cubic-bezier(.2,1.4,.4,1)',
} as const;

export const focus = {
  width: '3px',
  offset: '2px',
  color: color.highlight,
} as const;

export const tokens = { color, gradient, radius, space, type, motion, focus } as const;
export type Tokens = typeof tokens;
