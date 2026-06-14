/** Production-build smoke test: loads dist on :4173, exercises the cart and
 *  language toggle, fails loudly on any console error. */
import puppeteer from 'puppeteer-core';
import { join } from 'node:path';

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--hide-scrollbars', '--force-device-scale-factor=1'],
});
const page = await browser.newPage();
const errors = [];
page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
page.on('pageerror', (err) => errors.push(String(err)));

await page.setViewport({ width: 1440, height: 900 });
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle2' });
await page.waitForFunction(() => !document.getElementById('preloader'), { timeout: 20000 });
await new Promise((r) => setTimeout(r, 1500));
await page.screenshot({ path: join(import.meta.dirname, '..', '.shots', 'dist-hero.png') });

// Add to cart → count badge updates.
await page.evaluate(() => document.querySelector('.product-card .icon-btn')?.click());
await new Promise((r) => setTimeout(r, 500));
const cartCount = await page.$eval('#cart-count', (el) => el.textContent);

// Toggle language → dir flips, title translates.
await page.click('#lang-toggle');
await new Promise((r) => setTimeout(r, 400));
const state = await page.evaluate(() => ({
  dir: document.documentElement.dir,
  lang: document.documentElement.lang,
  title: document.title,
  heroTitle: document.querySelector('.hero__title')?.textContent,
  jsonLd: document.querySelectorAll('script[type="application/ld+json"]').length,
}));

console.log(JSON.stringify({ cartCount, ...state, consoleErrors: errors }, null, 2));
await browser.close();
process.exit(errors.length ? 1 : 0);
