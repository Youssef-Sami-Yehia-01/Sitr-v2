let timer = null;

/** Transient confirmation pill (aria-live region lives in index.html). */
export function showToast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('is-visible'), 2400);
}
