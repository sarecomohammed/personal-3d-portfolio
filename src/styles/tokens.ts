/**
 * Design tokens — single source of truth.
 *
 * Mirrors DESIGN_SYSTEM.md §3 (color), §4 (typography), §5 (layout), §5.4
 * (radius/shadow), §5.5 (z-index), §6 (breakpoints), §12.2 (motion).
 * Values are exposed as CSS variables (tokens.css) AND as TypeScript constants
 * for code paths that need them (e.g. dialog z-index, animation timing).
 */

export const motion = {
  instant: "80ms",
  fast: "140ms",
  base: "220ms",
  slow: "360ms",
  easeStandard: "cubic-bezier(.2,.8,.2,1)",
  easeEnter: "cubic-bezier(.16,1,.3,1)",
  easeExit: "cubic-bezier(.4,0,1,1)",
} as const;

export const zIndex = {
  base: 0,
  canvas: 10,
  content: 20,
  sticky: 40,
  header: 50,
  dropdown: 70,
  overlay: 80,
  modal: 90,
  toast: 100,
  debug: 999,
} as const;

export const breakpoints = {
  sm: "30rem", // 480
  md: "48rem", // 768
  lg: "64rem", // 1024
  xl: "80rem", // 1280
  "2xl": "96rem", // 1536
} as const;

export const containers = {
  reading: "46rem",
  content: "76rem",
  wide: "92rem",
  admin: "100rem",
} as const;

export const radius = {
  none: "0",
  xs: "0.25rem",
  sm: "0.5rem",
  md: "0.75rem",
  pill: "999px",
} as const;

export const space = {
  0: "0",
  1: "0.25rem",
  2: "0.5rem",
  3: "0.75rem",
  4: "1rem",
  5: "1.25rem",
  6: "1.5rem",
  8: "2rem",
  10: "2.5rem",
  12: "3rem",
  16: "4rem",
  20: "5rem",
  24: "6rem",
  32: "8rem",
  40: "10rem",
} as const;

export type SpaceToken = keyof typeof space;