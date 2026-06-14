/**
 * Dev verification harness: drives the real site in headless Chrome and
 * captures every section (desktop + mobile + English) to .shots/.
 * Also used to render the production og.png social card.
 *
 * Usage: node scripts/shoot.mjs [--og]
 */
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://127.0.0.1:5173/';
const OUT = join(import.meta.dirname, '..', '.shots');
mkdirSync(OUT, { recursive: true });

const ogOnly = process.argv.includes('--og');

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--hide-scrollbars', '--force-device-scale-factor=1'],
});

async function preparePage(width, height, lang = 'ar') {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  await page.goto(`${BASE}${lang === 'en' ? '?lang=en' : ''}`, { waitUntil: 'networkidle2' });
  // Wait for the preloader to finish its exit animation.
  await page.waitForFunction(() => !document.getElementById('preloader'), { timeout: 20000 });
  await new Promise((r) => setTimeout(r, 1200)); // let the hero intro settle
  return page;
}

async function shootSection(page, id, file) {
  await page.evaluate((sectionId) => {
    const el = document.getElementById(sectionId);
    const y = el.getBoundingClientRect().top + window.scrollY - 40;
    if (window.lenis) window.lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  }, id);
  await new Promise((r) => setTimeout(r, 900)); // reveals + scrub settle
  await page.screenshot({ path: join(OUT, file) });
  console.log('shot:', file);
}

if (ogOnly) {
  // Social card: hero at OG dimensions.
  const page = await preparePage(1200, 630);
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: join(import.meta.dirname, '..', 'public', 'og.png') });
  console.log('rendered public/og.png');
} else {
  const page = await preparePage(1440, 900);
  await page.screenshot({ path: join(OUT, '01-hero.png') });
  console.log('shot: 01-hero.png');
  for (const [id, file] of [
    ['story', '02-story.png'],
    ['collection', '03-collection.png'],
    ['fabrics', '04-fabrics.png'],
    ['testimonials', '05-testimonials.png'],
    ['faq', '06-faq.png'],
    ['contact', '07-footer.png'],
  ]) {
    await shootSection(page, id, file);
  }

  // Quick view dialog.
  await shootSection(page, 'collection', '_tmp.png');
  await page.click('.product-card');
  await new Promise((r) => setTimeout(r, 1400));
  await page.screenshot({ path: join(OUT, '08-quickview.png') });
  console.log('shot: 08-quickview.png');
  await page.keyboard.press('Escape');

  // Cart drawer with an item in it.
  await page.evaluate(() => document.querySelector('.product-card .icon-btn')?.click());
  await new Promise((r) => setTimeout(r, 400));
  await page.click('#cart-toggle');
  await new Promise((r) => setTimeout(r, 900));
  await page.screenshot({ path: join(OUT, '09-cart.png') });
  console.log('shot: 09-cart.png');
  await page.keyboard.press('Escape');

  // English / LTR pass.
  const en = await preparePage(1440, 900, 'en');
  await en.screenshot({ path: join(OUT, '10-hero-en.png') });
  console.log('shot: 10-hero-en.png');
  await shootSection(en, 'collection', '11-collection-en.png');

  // Mobile pass.
  const mob = await preparePage(390, 844);
  await mob.screenshot({ path: join(OUT, '12-mobile-hero.png') });
  console.log('shot: 12-mobile-hero.png');
  await shootSection(mob, 'collection', '13-mobile-collection.png');
  await shootSection(mob, 'contact', '14-mobile-footer.png');
}

await browser.close();
console.log('done');
