import { gsap } from '../motion.js';
import { prefersReducedMotion } from '../utils/device.js';

/** A greeting in many tongues, each fading through, settling on Arabic. */
const GREETINGS = [
  { t: 'Hello', dir: 'ltr' },
  { t: 'Bonjour', dir: 'ltr' },
  { t: 'Hola', dir: 'ltr' },
  { t: 'Ciao', dir: 'ltr' },
  { t: 'Olá', dir: 'ltr' },
  { t: 'こんにちは', dir: 'ltr' },
  { t: 'Привет', dir: 'ltr' },
  { t: 'नमस्ते', dir: 'ltr' },
  { t: 'Merhaba', dir: 'ltr' },
  { t: 'مرحبًا', dir: 'rtl' },
];

/**
 * Runs the greeting sequence, then lifts the preloader to reveal the closed
 * veil behind it. Resolves once the stage is clear so the veil/hero can begin.
 */
export function runPreloader(readyPromise) {
  const el = document.getElementById('preloader');
  const hello = document.getElementById('preload-hello');

  if (prefersReducedMotion) {
    const last = GREETINGS[GREETINGS.length - 1];
    hello.textContent = last.t;
    hello.setAttribute('dir', last.dir);
    return readyPromise.then(() => el.remove());
  }

  const cycle = gsap.timeline();
  GREETINGS.forEach((g, i) => {
    const last = i === GREETINGS.length - 1;
    cycle
      .call(() => { hello.textContent = g.t; hello.setAttribute('dir', g.dir); })
      .fromTo(hello, { opacity: 0, y: 11 }, { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' });
    if (!last) cycle.to(hello, { opacity: 0, y: -9, duration: 0.1, ease: 'power2.in' }, '+=0.07');
    else cycle.to({}, { duration: 0.55 }); // hold on the Arabic greeting
  });

  const greetingDone = new Promise((resolve) => cycle.eventCallback('onComplete', resolve));

  return Promise.all([readyPromise, greetingDone]).then(
    () =>
      new Promise((resolve) => {
        gsap
          .timeline({ onComplete: () => { el.remove(); resolve(); } })
          .to('.preloader__inner', { opacity: 0, y: -26, duration: 0.45, ease: 'power2.in' })
          .to(el, { opacity: 0, duration: 0.55, ease: 'power2.inOut' }, '-=0.1');
      })
  );
}
