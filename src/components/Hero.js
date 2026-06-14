import { gsap } from '../motion.js';
import { prefersReducedMotion } from '../utils/device.js';

/**
 * The unveiling. Runs once the preloader lifts: the silk fills with motion
 * while the headline, copy and CTAs rise in sequence. Text animates as
 * whole blocks (clip + lift) — never per-letter, which would break Arabic
 * ligatures.
 */
export function heroIntro(experience) {
  if (prefersReducedMotion) {
    if (experience) {
      experience.silk.uniforms.uAmp.value = 0.6;
      experience.dust.uniforms.uOpacity.value = 0.6;
    }
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (experience) {
    tl.to(experience.silk.uniforms.uAmp, { value: 1, duration: 2.4, ease: 'power2.inOut' }, 0)
      .to(experience.dust.uniforms.uOpacity, { value: 0.85, duration: 1.8 }, 0.7);
  }

  tl.from('.hero__kicker', { y: 26, opacity: 0, duration: 0.8 }, 0.15)
    .from(
      '.hero__title',
      { clipPath: 'inset(0 0 100% 0)', y: 70, opacity: 0, duration: 1.15, ease: 'power4.out' },
      0.3
    )
    .from('.hero__sub', { y: 32, opacity: 0, duration: 0.9 }, 0.62)
    .from('.hero__cta .btn', { y: 26, opacity: 0, stagger: 0.12, duration: 0.8 }, 0.82)
    // Fade the header in with opacity only — a transform here would leave an
    // inline transform on #header that creates a containing block and traps the
    // fixed mobile menu overlay inside the bar. clearProps keeps it pristine.
    .from('#header', { opacity: 0, duration: 0.8, clearProps: 'opacity' }, 1)
    .from('.hero__scroll', { opacity: 0, duration: 1.2 }, 1.25);

  return tl;
}
