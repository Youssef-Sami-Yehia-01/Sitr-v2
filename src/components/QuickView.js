import { lenis, gsap } from '../motion.js';
import { COLORS } from '../data/products.js';
import { t, getLang, formatPrice, formatNumber } from '../i18n/index.js';
import { createEl, qsa, svgIcon } from '../utils/dom.js';
import { getThumb } from './thumbs.js';
import { addToCart } from './Cart.js';
import { prefersReducedMotion } from '../utils/device.js';

let modal, host, info;
let current = null; // { product, colorId, qty }
let lastFocused = null;
let experience = null;

export function initQuickView(mainExperience) {
  experience = mainExperience;
  modal = document.getElementById('quickview');
  host = document.getElementById('quickview-canvas-host');
  info = document.getElementById('quickview-info');

  modal.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) close();
  });
  document.addEventListener('keydown', (e) => {
    if (modal.getAttribute('aria-hidden') !== 'false') return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') trapFocus(e);
  });
  window.addEventListener('langchange', () => current && renderInfo());
}

export function openQuickView(product, colorId) {
  current = { product, colorId, qty: 1 };
  renderInfo();

  const img = createEl('img', {
    class: 'quickview__photo',
    src: getThumb(product),
    alt: `${product.name[getLang()]} — ${product.fabric[getLang()]}`,
    width: 900,
    height: 1125,
    decoding: 'async',
  });
  host.replaceChildren(img);
  if (!prefersReducedMotion) {
    gsap.fromTo(img, { scale: 1.08, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: 'power3.out' });
  }

  lastFocused = document.activeElement;
  modal.setAttribute('aria-hidden', 'false');
  lenis?.stop();
  if (experience) experience.locked = true; // park the hero renderer while covered
  modal.querySelector('.quickview__close').focus();
}

function close() {
  modal.setAttribute('aria-hidden', 'true');
  lenis?.start();
  if (experience) experience.locked = false;
  lastFocused?.focus();
  current = null;
}

/** Keep Tab cycling inside the dialog while it is open. */
function trapFocus(e) {
  const focusables = qsa('button, [href], input, [tabindex]:not([tabindex="-1"])', modal)
    .filter((el) => !el.disabled && el.offsetParent !== null);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    last.focus();
    e.preventDefault();
  } else if (!e.shiftKey && document.activeElement === last) {
    first.focus();
    e.preventDefault();
  }
}

function renderInfo() {
  const lang = getLang();
  const { product } = current;

  const swatchRow = createEl(
    'div',
    { class: 'quickview__row', role: 'group', 'aria-label': t('modal.color') },
    product.colors.map((c) => {
      const swatch = createEl('button', {
        class: 'swatch',
        type: 'button',
        style: `--swatch:${COLORS[c].hex}`,
        'aria-pressed': String(c === current.colorId),
        'aria-label': COLORS[c][lang],
        title: COLORS[c][lang],
      });
      swatch.addEventListener('click', () => {
        current.colorId = c;
        qsa('.swatch', swatchRow).forEach((s) => s.setAttribute('aria-pressed', 'false'));
        swatch.setAttribute('aria-pressed', 'true');
      });
      return swatch;
    })
  );

  const qtyOut = createEl('output', {}, formatNumber(current.qty));
  const stepBtn = (icon, delta, label) => {
    const btn = createEl('button', { type: 'button', 'aria-label': label }, svgIcon(icon));
    btn.addEventListener('click', () => {
      current.qty = Math.min(9, Math.max(1, current.qty + delta));
      qtyOut.textContent = formatNumber(current.qty);
    });
    return btn;
  };

  const addBtn = createEl('button', { class: 'btn btn--solid', type: 'button' }, t('modal.add'));
  addBtn.addEventListener('click', () => addToCart(product.id, current.colorId, current.qty));

  info.replaceChildren(
    createEl('h3', {}, product.name[lang]),
    createEl('p', { class: 'quickview__fabric' }, product.fabric[lang]),
    createEl('p', { class: 'quickview__desc' }, product.desc[lang]),
    createEl('p', { class: 'quickview__price' }, formatPrice(product.price)),
    createEl('p', { class: 'quickview__label' }, t('modal.color')),
    swatchRow,
    createEl('p', { class: 'quickview__label' }, t('modal.qty')),
    createEl('div', { class: 'quickview__row' }, [
      createEl('div', { class: 'qty' }, [stepBtn('icon-minus', -1, t('cart.dec')), qtyOut, stepBtn('icon-plus', 1, t('cart.inc'))]),
      addBtn,
    ])
  );
}
