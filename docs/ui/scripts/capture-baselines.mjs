#!/usr/bin/env node
/**
 * Capture UI baselines from the owner-approved sample.
 *
 * The sample is a hash-routed single page. Routes, viewports and the
 * state-dependent routes are scripted below so the baselines are reproducible.
 * Animation is paused at a fixed time before each shot; a second reduced-motion
 * set is captured too. Never compare unpaused screenshots.
 *
 * Usage:
 *   npm i -D playwright && npx playwright install chromium
 *   node docs/ui/scripts/capture-baselines.mjs
 *
 * Output: docs/ui/baseline/<route>-<width>x<height>.png
 *         docs/ui/baseline/reduced/<route>-<width>x<height>.png
 *         docs/ui/baseline/_manifest.json (fonts actually rendered, sha256)
 *
 * If Playwright or its browsers are unavailable, the script exits non-zero with
 * a clear message: record baselines as NOT CAPTURED in PROGRESS.md rather than
 * pretending they exist.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const sample = join(root, 'docs/ui/approved/novacart.html');
const outDir = join(root, 'docs/ui/baseline');
const reducedDir = join(outDir, 'reduced');

const ROUTES = [
  'home', 'store', 'product', 'cart', 'checkout', 'success',
  'dashboard', 'orders', 'order', 'products', 'add-product',
  'shoppers', 'analytics', 'marketing', 'store-settings',
  'signin', 'notfound',
];
// This sandbox's Chromium build crashes on any <select> (verified with a
// minimal data: URL), so the sample's `orders` route is captured from the
// cloud browser instead. Set SKIP_ROUTES=orders to run the local pass.
const SKIP = new Set((process.env.SKIP_ROUTES ?? '').split(',').filter(Boolean));

const VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
  { width: 1536, height: 864 },
];

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}

// The sample links Google Fonts. This sandbox blocks that request, so the two
// faces are injected from the self-hosted @fontsource files for the capture
// only (the sample is never edited). Recorded in _manifest.json.
const fontFile = (pkg, file) =>
  readFileSync(join(root, 'node_modules', pkg, 'files', file)).toString('base64');
const FONT_CSS = `
@font-face{font-family:'Sora';font-style:normal;font-weight:100 900;font-display:block;
  src:url(data:font/woff2;base64,${fontFile('@fontsource-variable/sora', 'sora-latin-wght-normal.woff2')}) format('woff2');}
@font-face{font-family:'Manrope';font-style:normal;font-weight:200 800;font-display:block;
  src:url(data:font/woff2;base64,${fontFile('@fontsource-variable/manrope', 'manrope-latin-wght-normal.woff2')}) format('woff2');}
`;

async function installLocalFonts(page) {
  await page.addStyleTag({ content: FONT_CSS });
  await page.evaluate(() => document.fonts.ready);
}

const hash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

async function prepareState(page, route) {
  await page.goto(`${pathToFileURL(sample).href}#${route}`, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  await installLocalFonts(page);

  if (route === 'cart' || route === 'checkout' || route === 'success') {
    // Add a demo product first so cart/checkout/success are not empty.
    await page.goto(`${pathToFileURL(sample).href}#store`, { waitUntil: 'load' });
    const add = page.locator('button', { hasText: /add to cart/i }).first();
    if (await add.count()) await add.click();
    await page.waitForTimeout(150);
    await page.goto(`${pathToFileURL(sample).href}#${route}`, { waitUntil: 'load' });
    await page.waitForTimeout(300);
  }

  if (route === 'order') {
    // Direct detail route: the sample falls back to its first order, and the
    // orders table (which contains a <select>) crashes this sandbox's Chromium.
    await page.goto(`${pathToFileURL(sample).href}#order`, { waitUntil: 'load' });
    await page.waitForTimeout(300);
  }

  if (route === 'success') {
    const pay = page.locator('button', { hasText: /place order|pay/i }).first();
    if (await pay.count()) await pay.click();
    await page.waitForTimeout(400);
  }
}

async function freezeMotion(page) {
  await page.addStyleTag({
    content: '*,*::before,*::after{animation-play-state:paused!important;animation-delay:-1s!important;transition:none!important}',
  });
}

let browser = await chromium.launch();
const manifest = { capturedAt: new Date().toISOString(), sampleSha256: hash(sample), shots: [] };

try {
  for (const reduced of [false, true]) {
    const dir = reduced ? reducedDir : outDir;
    mkdirSync(dir, { recursive: true });
    for (const viewport of VIEWPORTS) {
      for (const route of ROUTES) {
        if (SKIP.has(route)) continue;
        // A page per shot keeps a renderer crash from poisoning later routes.
        let attempt = 0;
        let done = false;
        while (attempt < 2 && !done) {
          attempt += 1;
          const context = await browser.newContext({
            viewport,
            deviceScaleFactor: 1,
            reducedMotion: reduced ? 'reduce' : 'no-preference',
          });
          const page = await context.newPage();
          try {
            await prepareState(page, route);
            if (!reduced) await freezeMotion(page);
            const fonts = await page.evaluate(() =>
              [...document.fonts].filter((face) => face.status === 'loaded').map((face) => `${face.family} ${face.weight}`),
            );
            const file = join(dir, `${route}-${viewport.width}x${viewport.height}.png`);
            await page.screenshot({ path: file, fullPage: false });
            manifest.shots.push({ route, viewport, reduced, file, fonts: [...new Set(fonts)] });
            console.log(`captured ${file}`);
            done = true;
          } catch (error) {
            console.error(`FAILED ${route} @ ${viewport.width}x${viewport.height} (attempt ${attempt}): ${error.message}`);
            if (attempt === 2) manifest.shots.push({ route, viewport, reduced, error: error.message });
            // A crashed browser cannot serve later contexts; start a new one.
            await context.close().catch(() => {});
            await browser.close().catch(() => {});
            browser = await chromium.launch();
          } finally {
            await context.close().catch(() => {});
          }
        }
      }
    }
  }
} finally {
  await browser.close();
}

writeFileSync(join(outDir, '_manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`\nManifest: ${join(outDir, '_manifest.json')}`);
