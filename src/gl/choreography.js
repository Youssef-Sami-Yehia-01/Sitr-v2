import { gsap } from '../motion.js';
import { prefersReducedMotion } from '../utils/device.js';

/**
 * The scroll story, told through the WebGL scene:
 *
 *  hero        — the veil fills the frame, breathing, lit from above
 *  story       — camera pulls back, the veil settles low like a curtain
 *                while the gold star lattice is drawn behind it
 *  collection  — the scene dims to a whisper so the products lead
 *  fabrics     — the veil returns, closer and livelier (tabs re-dye it)
 *  footer      — everything calms; the lattice completes
 *
 * Each transition lives in the scroll gap before its section, so scrubbed
 * tweens never fight over the same uniform.
 */
export function initChoreography(experience) {
  const { silk, pattern, dust, camera } = experience;

  if (prefersReducedMotion) {
    // No scrubbing: settle the scene into a readable mid-state.
    silk.uniforms.uDim.value = 0.45;
    pattern.uniforms.uReveal.value = 0.7;
    return;
  }

  const scrub = (trigger, start, end) => ({
    scrollTrigger: { trigger, start, end, scrub: 1.2 },
    defaults: { ease: 'none', immediateRender: false },
  });

  // (The hero is pinned by the veil reveal, so it no longer drifts on scroll.)

  // hero → story: pull back, lower the curtain, draw the lattice.
  gsap.timeline(scrub('#story', 'top bottom', 'center 55%'))
    .to(silk.uniforms.uAmp, { value: 0.55 }, 0)
    .to(silk.mesh.position, { y: -0.78 }, 0)
    .to(silk.mesh.rotation, { x: -0.72 }, 0)
    .to(camera.position, { z: 2.95, y: 0.12 }, 0)
    .to(silk.uniforms.uDim, { value: 0.55 }, 0)
    .to(pattern.uniforms.uReveal, { value: 0.85 }, 0.15);

  // story → collection: near-blackout so the cards own the stage.
  gsap.timeline(scrub('#collection', 'top 95%', 'top 35%'))
    .to(silk.uniforms.uDim, { value: 0.3 }, 0)
    .to(pattern.uniforms.uOpacity, { value: 0.08 }, 0)
    .to(dust.uniforms.uOpacity, { value: 0.45 }, 0);

  // collection → fabrics: the veil steps forward to be touched.
  gsap.timeline(scrub('#fabrics', 'top 95%', 'top 35%'))
    .to(silk.uniforms.uDim, { value: 0.8 }, 0)
    .to(silk.uniforms.uAmp, { value: 0.9 }, 0)
    .to(silk.mesh.position, { y: -0.45 }, 0)
    .to(camera.position, { z: 2.6 }, 0)
    .to(dust.uniforms.uOpacity, { value: 0.8 }, 0);

  // fabrics → testimonials/faq: quiet backdrop for reading.
  gsap.timeline(scrub('#testimonials', 'top 95%', 'top 35%'))
    .to(silk.uniforms.uDim, { value: 0.4 }, 0)
    .to(silk.uniforms.uAmp, { value: 0.65 }, 0);

  // → footer: the lattice completes its circle. السلام.
  gsap.timeline(scrub('#contact', 'top bottom', 'top 55%'))
    .to(pattern.uniforms.uReveal, { value: 1.4 }, 0)
    .to(pattern.uniforms.uOpacity, { value: 0.2 }, 0)
    .to(silk.uniforms.uDim, { value: 0.5 }, 0);
}
