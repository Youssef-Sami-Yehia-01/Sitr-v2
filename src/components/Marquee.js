import { t } from '../i18n/index.js';
import { createEl } from '../utils/dom.js';

/** Promise strip. Content is duplicated in two halves so the CSS
 *  translateX(±50%) keyframe loops seamlessly in both directions. */
export function initMarquee() {
  const track = document.getElementById('marquee-track');

  const render = () => {
    track.replaceChildren();
    const items = ['m1', 'm2', 'm3', 'm4'].map((k) => t(`marquee.${k}`));
    for (let half = 0; half < 2; half++) {
      for (let rep = 0; rep < 3; rep++) {
        items.forEach((text) => track.append(createEl('span', { class: 'marquee__item' }, text)));
      }
    }
  };

  render();
  window.addEventListener('langchange', render);
}
