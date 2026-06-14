import { lenis, gsap } from '../motion.js';
import {
  PRODUCTS, COLORS, WHATSAPP_NUMBER, FREE_SHIPPING_THRESHOLD,
} from '../data/products.js';
import { t, getLang, formatPrice, formatNumber } from '../i18n/index.js';
import { createEl, svgIcon } from '../utils/dom.js';
import { getThumb } from './thumbs.js';
import { showToast } from './Toast.js';

const STORAGE_KEY = 'sitr-cart';

let items = loadItems(); // [{ id, colorId, qty }]
let drawer, itemsEl, footEl, countEl;

function loadItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
    // Drop anything that no longer matches the catalogue.
    return saved.filter((it) => PRODUCTS.some((p) => p.id === it.id && p.colors.includes(it.colorId)));
  } catch {
    return [];
  }
}

const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
const productOf = (item) => PRODUCTS.find((p) => p.id === item.id);
const subtotal = () => items.reduce((sum, it) => sum + productOf(it).price * it.qty, 0);

export function initCart() {
  drawer = document.getElementById('cart');
  itemsEl = document.getElementById('cart-items');
  footEl = document.getElementById('cart-foot');
  countEl = document.getElementById('cart-count');

  document.getElementById('cart-toggle').addEventListener('click', openCart);
  drawer.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeCart();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.getAttribute('aria-hidden') === 'false') closeCart();
  });
  window.addEventListener('langchange', render);
  render();
}

export function addToCart(productId, colorId, qty = 1) {
  const existing = items.find((it) => it.id === productId && it.colorId === colorId);
  if (existing) existing.qty = Math.min(9, existing.qty + qty);
  else items.push({ id: productId, colorId, qty });
  save();
  render();
  showToast(t('cart.toastAdded'));
  gsap.fromTo(countEl, { scale: 1.6 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' });
}

function setQty(item, qty) {
  if (qty < 1) items = items.filter((it) => it !== item);
  else item.qty = Math.min(9, qty);
  save();
  render();
}

export function openCart() {
  drawer.setAttribute('aria-hidden', 'false');
  lenis?.stop();
  drawer.querySelector('[data-close].icon-btn, .icon-btn[data-close]')?.focus();
}

function closeCart() {
  drawer.setAttribute('aria-hidden', 'true');
  lenis?.start();
  document.getElementById('cart-toggle').focus();
}

function buildItemRow(item, lang) {
  const product = productOf(item);
  const color = COLORS[item.colorId];

  const qtyOut = createEl('output', {}, formatNumber(item.qty));
  const stepBtn = (icon, delta, label) => {
    const btn = createEl('button', { type: 'button', 'aria-label': label }, svgIcon(icon));
    btn.addEventListener('click', () => setQty(item, item.qty + delta));
    return btn;
  };
  const removeBtn = createEl(
    'button',
    { class: 'cart-item__remove', type: 'button', 'aria-label': t('cart.remove') },
    svgIcon('icon-trash')
  );
  removeBtn.addEventListener('click', () => setQty(item, 0));

  return createEl('div', { class: 'cart-item' }, [
    createEl('img', {
      class: 'cart-item__thumb',
      src: getThumb(product, item.colorId),
      alt: product.name[lang],
      width: 64,
      height: 80,
    }),
    createEl('div', {}, [
      createEl('p', { class: 'cart-item__name' }, product.name[lang]),
      createEl('p', { class: 'cart-item__meta' }, [
        createEl('span', { class: 'swatch', style: `--swatch:${color.hex}` }),
        color[lang],
      ]),
      createEl('p', { class: 'cart-item__price' }, formatPrice(product.price * item.qty)),
    ]),
    createEl('div', { class: 'cart-item__side' }, [
      createEl('div', { class: 'qty' }, [stepBtn('icon-minus', -1, t('cart.dec')), qtyOut, stepBtn('icon-plus', 1, t('cart.inc'))]),
      removeBtn,
    ]),
  ]);
}

/** Build the prefilled WhatsApp order message — the realistic Egyptian
 *  small-store checkout (no payment backend needed). */
function checkoutUrl(lang) {
  const lines = [
    t('cart.waGreeting'),
    ...items.map((it) => {
      const p = productOf(it);
      return `• ${p.name[lang]} (${COLORS[it.colorId][lang]}) × ${formatNumber(it.qty)} — ${formatPrice(p.price * it.qty)}`;
    }),
    `${t('cart.waTotal')}: ${formatPrice(subtotal())}`,
  ];
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function render() {
  const lang = getLang();
  const count = items.reduce((n, it) => n + it.qty, 0);
  countEl.hidden = count === 0;
  countEl.textContent = formatNumber(count);

  if (!items.length) {
    const browseBtn = createEl('button', { class: 'btn btn--ghost btn--small', type: 'button' }, t('cart.browse'));
    browseBtn.addEventListener('click', () => {
      closeCart();
      document.getElementById('collection').scrollIntoView({ behavior: 'smooth' });
    });
    itemsEl.replaceChildren(
      createEl('div', { class: 'cart__empty' }, [
        svgIcon('icon-bag'),
        createEl('p', {}, t('cart.empty')),
        createEl('p', {}, t('cart.emptySub')),
        browseBtn,
      ])
    );
    footEl.replaceChildren();
    return;
  }

  itemsEl.replaceChildren(...items.map((it) => buildItemRow(it, lang)));

  const total = subtotal();
  const note = total >= FREE_SHIPPING_THRESHOLD
    ? t('cart.noteFree')
    : t('cart.noteRemain', { amount: formatPrice(FREE_SHIPPING_THRESHOLD - total) });

  footEl.replaceChildren(
    createEl('p', { class: 'cart__total' }, [
      createEl('span', {}, t('cart.subtotal')),
      createEl('strong', {}, formatPrice(total)),
    ]),
    createEl('p', { class: 'cart__note' }, note),
    createEl(
      'a',
      {
        class: 'btn btn--solid cart__checkout',
        href: checkoutUrl(lang),
        target: '_blank',
        rel: 'noopener',
      },
      t('cart.checkout')
    )
  );
}
