import ar from './ar.js';
import en from './en.js';

const DICTS = { ar, en };
const STORAGE_KEY = 'sitr-lang';

/** Resolve initial language: URL param > saved preference > Arabic default. */
function resolveInitialLang() {
  const param = new URLSearchParams(location.search).get('lang');
  if (param && DICTS[param]) return param;
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && DICTS[saved]) return saved;
  return 'ar';
}

let current = resolveInitialLang();

export function getLang() {
  return current;
}

export function isRTL() {
  return current === 'ar';
}

/** Look up a key like "cart.noteRemain", interpolating {placeholders}. */
export function t(key, params = {}) {
  const value = key.split('.').reduce((node, part) => node?.[part], DICTS[current]);
  if (typeof value !== 'string') return key;
  return value.replace(/\{(\w+)\}/g, (_, name) => params[name] ?? '');
}

/** Localized number / EGP currency formatting (Eastern Arabic numerals in ar). */
export function formatPrice(amount) {
  return new Intl.NumberFormat(current === 'ar' ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency: 'EGP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(value) {
  return new Intl.NumberFormat(current === 'ar' ? 'ar-EG' : 'en-US').format(value);
}

/** Apply the current dictionary to every annotated element in the DOM. */
function applyDict() {
  document.documentElement.lang = current;
  document.documentElement.dir = isRTL() ? 'rtl' : 'ltr';

  document.title = t('meta.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const text = t(el.dataset.i18n);
    el.textContent = text;
    // Empty translations (e.g. the verse translation in Arabic) collapse away.
    el.toggleAttribute('hidden', text === '');
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });

  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.textContent = t('nav.langBtn');
    langBtn.setAttribute('aria-label', t('nav.langLabel'));
  }
}

export function setLang(lang) {
  if (!DICTS[lang] || lang === current) return;
  current = lang;
  localStorage.setItem(STORAGE_KEY, lang);

  // Keep the URL shareable / crawlable per language without a reload.
  const url = new URL(location.href);
  if (lang === 'ar') url.searchParams.delete('lang');
  else url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);

  applyDict();
  // Components that render dynamic content (cards, cart, tabs) re-render on this.
  window.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
}

/** Initial pass + toggle wiring. */
export function initI18n() {
  applyDict();
  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    setLang(current === 'ar' ? 'en' : 'ar');
  });
}
