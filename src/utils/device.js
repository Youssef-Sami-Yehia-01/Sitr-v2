/** Environment capability checks, computed once. */

export const isTouch = matchMedia('(pointer: coarse)').matches;

export const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const supportsWebGL = (() => {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
})();
