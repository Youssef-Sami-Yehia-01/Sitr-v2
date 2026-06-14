import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { prefersReducedMotion } from './utils/device.js';

gsap.registerPlugin(ScrollTrigger);

/** Shared smooth-scroll instance (null when the user prefers reduced motion). */
export let lenis = null;

export function initMotion() {
  if (prefersReducedMotion) return;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  if (import.meta.env.DEV) window.lenis = lenis; // scriptable scrolling in dev
  lenis.on('scroll', ScrollTrigger.update);
  // Single clock: GSAP's ticker drives Lenis so scrub + shaders stay in sync.
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

export { gsap, ScrollTrigger };
