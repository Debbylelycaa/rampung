export const POINTER_MOTION_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export function canUsePointerMotion() {
  return window.matchMedia(POINTER_MOTION_QUERY).matches;
}
