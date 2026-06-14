import { gsap, ScrollTrigger } from '../motion.js';
import { prefersReducedMotion } from '../utils/device.js';

// Openness: 0 = fully closed, SLIT = the eye-slit, 1 = fully open.
const SLIT = 0.13;

/**
 * The niqab reveal. After the preloader, two dark panels part from the centre
 * to an eye-slit (auto), then open fully as the hero is pinned and scrolled —
 * a soft light glowing in the slit like the eyes.
 */
export function initVeil() {
  const veil = document.getElementById('veil');
  const top = veil?.querySelector('.veil__panel--top');
  const bottom = veil?.querySelector('.veil__panel--bottom');
  const eye = veil?.querySelector('.veil__eye');
  if (!top) return;

  const apply = (p) => {
    top.style.transform = `translateY(${-p * 50}vh)`;
    bottom.style.transform = `translateY(${p * 50}vh)`;
    if (eye) eye.style.opacity = String(p <= SLIT ? p / SLIT : Math.max(0, (1 - p) / (1 - SLIT)));
  };

  if (prefersReducedMotion) {
    apply(1);
    veil.style.display = 'none';
    return;
  }

  apply(0); // closed

  // Intro: part to the eye-slit, then wire the scroll-driven full open.
  gsap.to({ p: 0 }, {
    p: SLIT,
    duration: 1.4,
    ease: 'power3.inOut',
    delay: 0.15,
    onUpdate() { apply(this.targets()[0].p); },
    onComplete() {
      ScrollTrigger.create({
        trigger: '#hero',
        start: 'top top',
        end: '+=130%',
        pin: true,
        scrub: 1,
        onUpdate: (self) => apply(SLIT + (1 - SLIT) * self.progress),
      });
      ScrollTrigger.refresh();
    },
  });
}
