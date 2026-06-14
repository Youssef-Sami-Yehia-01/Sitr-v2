import './styles/main.css';

import { initI18n } from './i18n/index.js';
import { initMotion } from './motion.js';
import { injectStructuredData } from './utils/seo.js';
import { supportsWebGL } from './utils/device.js';

import { Experience } from './gl/Experience.js';
import { initChoreography } from './gl/choreography.js';

import { runPreloader } from './components/Preloader.js';
import { initNavbar } from './components/Navbar.js';
import { initMarquee } from './components/Marquee.js';
import { initReveal } from './components/Reveal.js';
import { initCollection } from './components/Collection.js';
import { initQuickView } from './components/QuickView.js';
import { initCart } from './components/Cart.js';
import { initFabrics } from './components/Fabrics.js';
import { heroIntro } from './components/Hero.js';
import { initVeil } from './components/Veil.js';
import { initCursor } from './components/Cursor.js';
import { ScrollTrigger } from './motion.js';

// ---- Foundation: language, smooth scroll, structured data ----
initI18n();
initMotion();
injectStructuredData();

// ---- WebGL stage (graceful CSS fallback when unavailable) ----
let experience = null;
if (supportsWebGL) {
  experience = new Experience(document.getElementById('gl'));
  if (import.meta.env.DEV) window.__xp = experience; // shader tuning in dev
} else {
  document.body.classList.add('no-webgl');
}

// ---- UI components ----
initNavbar();
initMarquee();
initCollection();
initQuickView(experience);
initCart();
initFabrics(experience);
initCursor();

// ---- Curtain up: wait for fonts + window load (5s safety cap), then intro ----
const ready = Promise.all([
  document.fonts?.ready ?? Promise.resolve(),
  new Promise((resolve) => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve, { once: true });
  }),
]);
const safeReady = Promise.race([ready, new Promise((r) => setTimeout(r, 5000))]);

runPreloader(safeReady).then(() => {
  heroIntro(experience);
  initReveal();
  if (experience) initChoreography(experience);
  initVeil(); // niqab reveal: intro split → scroll opens (pins #hero)
  ScrollTrigger.refresh();
});
