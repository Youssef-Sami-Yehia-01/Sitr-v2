import { gsap } from '../motion.js';
import { prefersReducedMotion } from '../utils/device.js';
import { qsa } from '../utils/dom.js';

/**
 * One reveal system for every [data-reveal] element. Initial states are set
 * from JS (not CSS) so content stays visible without JS or with reduced
 * motion — nothing is ever hidden from crawlers or screen readers.
 */
export function initReveal() {
  if (prefersReducedMotion) return;
  qsa('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 44,
      opacity: 0,
      duration: 1.05,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
}
