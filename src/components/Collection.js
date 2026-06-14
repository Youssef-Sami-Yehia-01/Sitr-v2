import { gsap } from '../motion.js';
import { PRODUCTS, COLORS } from '../data/products.js';
import { t, getLang, formatPrice } from '../i18n/index.js';
import { createEl, svgIcon } from '../utils/dom.js';
import { prefersReducedMotion } from '../utils/device.js';
import { getThumb } from './thumbs.js';
import { openQuickView } from './QuickView.js';
import { addToCart } from './Cart.js';

export function initCollection() {
  const grid = document.getElementById('product-grid');
  let firstRender = true;

  function buildCard(product, lang) {
    const defaultColor = product.colors[0];

    const img = createEl('img', {
      src: getThumb(product, defaultColor),
      alt: `${product.name[lang]} — ${product.fabric[lang]}`,
      width: 480,
      height: 600,
      loading: 'lazy',
      decoding: 'async',
    });

    const viewBtn = createEl('button', { class: 'product-card__view', type: 'button' }, t('collection.view'));
    viewBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openQuickView(product, defaultColor);
    });

    const media = createEl('div', { class: 'product-card__media' }, [
      img,
      product.badge && createEl('span', { class: 'product-card__badge' }, product.badge[lang]),
      viewBtn,
    ]);

    const swatches = createEl(
      'div',
      { class: 'swatches' },
      product.colors.map((c) => {
        const swatch = createEl('button', {
          class: 'swatch',
          type: 'button',
          style: `--swatch:${COLORS[c].hex}`,
          'aria-label': COLORS[c][lang],
          title: COLORS[c][lang],
        });
        swatch.addEventListener('click', (e) => {
          e.stopPropagation();
          openQuickView(product, c);
        });
        return swatch;
      })
    );

    const addBtn = createEl(
      'button',
      { class: 'icon-btn', type: 'button', 'aria-label': t('collection.add'), title: t('collection.add') },
      svgIcon('icon-bag')
    );
    addBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(product.id, defaultColor, 1);
    });

    const card = createEl('article', { class: 'product-card' }, [
      media,
      createEl('div', { class: 'product-card__body' }, [
        createEl('h3', { class: 'product-card__name' }, product.name[lang]),
        createEl('p', { class: 'product-card__fabric' }, product.fabric[lang]),
        createEl('div', { class: 'product-card__row' }, [
          createEl('p', { class: 'product-card__price' }, formatPrice(product.price)),
          createEl('div', { style: 'display:flex;gap:0.6rem;align-items:center' }, [swatches, addBtn]),
        ]),
      ]),
    ]);
    card.addEventListener('click', () => openQuickView(product, defaultColor));
    return createEl('li', {}, card);
  }

  const render = () => {
    const lang = getLang();
    grid.replaceChildren(...PRODUCTS.map((p) => buildCard(p, lang)));

    if (firstRender && !prefersReducedMotion) {
      gsap.from(grid.children, {
        y: 52,
        opacity: 0,
        duration: 1,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: grid, start: 'top 85%', once: true },
      });
    }
    firstRender = false;
  };

  render();
  window.addEventListener('langchange', render);
}
