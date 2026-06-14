import { gsap } from '../motion.js';
import { isTouch, prefersReducedMotion } from '../utils/device.js';
import { createEl } from '../utils/dom.js';

/** Gold ring cursor that eases after the pointer and swells on anything
 *  interactive. Desktop fine-pointer only. */
export function initCursor() {
  if (isTouch || prefersReducedMotion) return;

  const el = createEl('div', { class: 'cursor', 'aria-hidden': 'true' });
  document.body.append(el);
  // Hide the OS cursor only now that we have a custom one (skipped on touch).
  document.documentElement.classList.add('has-cursor');

  const pos = { x: innerWidth / 2, y: innerHeight / 2 };
  const target = { ...pos };
  let seen = false;

  window.addEventListener(
    'pointermove',
    (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!seen) {
        seen = true;
        pos.x = target.x;
        pos.y = target.y;
        el.style.opacity = '1';
      }
    },
    { passive: true }
  );

  gsap.ticker.add(() => {
    pos.x += (target.x - pos.x) * 0.16;
    pos.y += (target.y - pos.y) * 0.16;
    el.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
  });

  document.addEventListener('pointerover', (e) => {
    el.classList.toggle(
      'is-active',
      !!e.target.closest('a, button, summary, .product-card, [data-cursor]')
    );
  });
}
