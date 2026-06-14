/** Capture the veil-reveal stages: greeting → eye-slit → opened → body. */
import puppeteer from 'puppeteer-core';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
const shots = join(import.meta.dirname, '..', '.shots');
mkdirSync(shots, { recursive: true });
const port = process.argv[2] ?? '5181';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--hide-scrollbars', '--force-device-scale-factor=1', '--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const p = await b.newPage();
const errors = [];
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
p.on('pageerror', (e) => errors.push(String(e)));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

await p.setViewport({ width: 1440, height: 900 });
await p.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await wait(900);
await p.screenshot({ path: join(shots, 'rv-greeting.png') }); // mid greeting cycle
await wait(8000);
await p.screenshot({ path: join(shots, 'rv-slit.png') });     // eye-slit (no scroll)

// Scroll to open the veil fully (pin spans ~130vh).
await p.evaluate(() => window.lenis ? window.lenis.scrollTo(window.innerHeight * 1.45, { duration: 1.6 }) : window.scrollTo(0, window.innerHeight * 1.45));
await wait(2600);
await p.screenshot({ path: join(shots, 'rv-open.png') });

// Continue into the body (collection) to check the palette.
await p.evaluate(() => { const el = document.getElementById('collection'); window.lenis ? window.lenis.scrollTo(el, { duration: 1.4 }) : el.scrollIntoView(); });
await wait(2400);
await p.screenshot({ path: join(shots, 'rv-collection.png') });

// Mobile slit
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' });
await wait(8800);
await p.screenshot({ path: join(shots, 'rv-mobile-slit.png') });

if (process.argv.includes('--og')) {
  await p.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await p.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' });
  await wait(8200);
  await p.evaluate(() => window.lenis ? window.lenis.scrollTo(window.innerHeight * 1.45, { duration: 1.3 }) : window.scrollTo(0, window.innerHeight * 1.45));
  await wait(2400);
  await p.screenshot({ path: join(shots, '..', 'public', 'og.png') });
}

console.log(JSON.stringify({ consoleErrors: errors.slice(0, 6) }, null, 2));
await b.close();
