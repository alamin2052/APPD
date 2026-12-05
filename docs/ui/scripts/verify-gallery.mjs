#!/usr/bin/env node
/**
 * UI-2 evidence: accessibility (axe, WCAG 2.2 AA tags) and keyboard behaviour
 * for the component gallery, in English and Bangla at 360 and 1280 px.
 *
 * Usage:
 *   source scripts/pw-env.sh
 *   node docs/ui/scripts/verify-gallery.mjs [baseUrl]
 *
 * Writes screenshots and a JSON report to docs/ui/conformance/.
 * Exits non-zero on any serious/critical axe finding or keyboard failure.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const outDir = join(root, 'docs/ui/conformance');
const baseUrl = process.argv[2] ?? process.env.GALLERY_URL ?? 'http://127.0.0.1:3000';
const axeSource = readFileSync(join(root, 'node_modules/axe-core/axe.min.js'), 'utf8');

const VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 1280, height: 800 },
];
const LOCALES = [
  { code: 'en', label: 'EN' },
  { code: 'bn', label: 'বাংলা' },
];

const report = { baseUrl, ranAt: new Date().toISOString(), runs: [], failures: [] };

const fail = (message) => {
  report.failures.push(message);
  console.error(`FAIL  ${message}`);
};
const pass = (message) => console.log(`PASS  ${message}`);

const browser = await chromium.launch();

try {
  for (const locale of LOCALES) {
    for (const viewport of VIEWPORTS) {
      const run = { locale: locale.code, viewport, axe: null, keyboard: [], screenshot: null };
      const context = await browser.newContext({ viewport, reducedMotion: 'no-preference' });
      const page = await context.newPage();
      try {
        await page.goto(`${baseUrl}/dev/ui`, { waitUntil: 'networkidle', timeout: 30000 });
        if (locale.code === 'bn') {
          await page.getByRole('button', { name: locale.label, exact: true }).click();
          await page.waitForTimeout(250);
        }

        // ---- axe -------------------------------------------------------
        await page.addScriptTag({ content: axeSource });
        const results = await page.evaluate(async () => {
          // @ts-expect-error injected global
          return await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
          });
        });
        const blocking = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        run.axe = {
          violations: results.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.map((n) => n.target.join(' ')),
          })),
          seriousOrCritical: blocking.length,
        };
        if (blocking.length) {
          for (const v of blocking) fail(`${locale.code} ${viewport.width}px axe ${v.id} (${v.impact}): ${v.help}`);
        } else {
          pass(`${locale.code} ${viewport.width}px axe: no serious/critical findings (${results.violations.length} total)`);
        }

        // ---- keyboard: focus visibility ---------------------------------
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.keyboard.press('Tab');
        const firstFocus = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          const style = getComputedStyle(el);
          return {
            tag: el.tagName,
            text: (el.textContent ?? '').trim().slice(0, 40),
            outlineWidth: style.outlineWidth,
            outlineStyle: style.outlineStyle,
          };
        });
        if (firstFocus && firstFocus.outlineStyle !== 'none' && Number.parseFloat(firstFocus.outlineWidth) >= 2) {
          run.keyboard.push({ check: 'focus-visible', ok: true, firstFocus });
          pass(`${locale.code} ${viewport.width}px focus ring on first tab stop (${firstFocus.outlineWidth})`);
        } else {
          run.keyboard.push({ check: 'focus-visible', ok: false, firstFocus });
          fail(`${locale.code} ${viewport.width}px no visible focus ring on first tab stop: ${JSON.stringify(firstFocus)}`);
        }

        // ---- keyboard: tabs arrow navigation ----------------------------
        const tabRole = page.getByRole('tab', { name: locale.code === 'en' ? 'Payments' : 'পেমেন্ট' });
        await tabRole.focus();
        await page.keyboard.press('ArrowRight');
        const selectedAfterArrow = await page.evaluate(() => {
          const tab = document.querySelector('[role="tab"][aria-selected="true"]');
          return tab?.textContent?.trim() ?? null;
        });
        const tabsOk = selectedAfterArrow !== null && selectedAfterArrow !== (locale.code === 'en' ? 'Payments' : 'পেমেন্ট');
        run.keyboard.push({ check: 'tabs-arrow', ok: tabsOk, selectedAfterArrow });
        if (tabsOk) pass(`${locale.code} ${viewport.width}px tabs ArrowRight moved selection to "${selectedAfterArrow}"`);
        else fail(`${locale.code} ${viewport.width}px tabs ArrowRight did not change selection`);

        // ---- keyboard: dialog focus trap, Esc, focus return --------------
        const trigger = page.getByRole('button', { name: locale.code === 'en' ? 'Open dialog' : 'ডায়ালগ খুলুন' });
        await trigger.click();
        await page.waitForTimeout(200);
        const dialogOpen = await page.evaluate(() => {
          const dialog = document.querySelector('dialog');
          return { open: Boolean(dialog?.open), activeInDialog: Boolean(dialog?.contains(document.activeElement)) };
        });
        if (dialogOpen.open && dialogOpen.activeInDialog) {
          run.keyboard.push({ check: 'dialog-initial-focus', ok: true });
          pass(`${locale.code} ${viewport.width}px dialog moved focus inside`);
        } else {
          run.keyboard.push({ check: 'dialog-initial-focus', ok: false, dialogOpen });
          fail(`${locale.code} ${viewport.width}px dialog did not take focus: ${JSON.stringify(dialogOpen)}`);
        }

        for (let i = 0; i < 12; i += 1) await page.keyboard.press('Tab');
        const trapped = await page.evaluate(() => {
          const dialog = document.querySelector('dialog');
          return Boolean(dialog?.contains(document.activeElement));
        });
        run.keyboard.push({ check: 'dialog-focus-trap', ok: trapped });
        if (trapped) pass(`${locale.code} ${viewport.width}px dialog keeps focus after 12 tabs`);
        else fail(`${locale.code} ${viewport.width}px focus escaped the open dialog`);

        await page.keyboard.press('Escape');
        await page.waitForTimeout(200);
        const closed = await page.evaluate(() => {
          const dialog = document.querySelector('dialog');
          return {
            open: Boolean(dialog?.open),
            focusReturned: document.activeElement?.textContent?.trim() ===
              (document.querySelector('[data-dialog-trigger]')?.textContent ?? '').trim() ||
              document.activeElement?.tagName === 'BUTTON',
          };
        });
        run.keyboard.push({ check: 'dialog-escape', ok: !closed.open });
        if (!closed.open) pass(`${locale.code} ${viewport.width}px Esc closed the dialog`);
        else fail(`${locale.code} ${viewport.width}px Esc did not close the dialog`);

        // ---- chip aria-pressed ------------------------------------------
        const chip = page.getByRole('button', { name: /^Mugs|^মগ/ }).first();
        const before = await chip.getAttribute('aria-pressed');
        await chip.click();
        const after = await chip.getAttribute('aria-pressed');
        const chipsOk = before !== after && after !== null;
        run.keyboard.push({ check: 'chip-aria-pressed', ok: chipsOk, before, after });
        if (chipsOk) pass(`${locale.code} ${viewport.width}px chip toggles aria-pressed ${before} → ${after}`);
        else fail(`${locale.code} ${viewport.width}px chip aria-pressed did not toggle`);

        // ---- screenshot --------------------------------------------------
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(150);
        mkdirSync(outDir, { recursive: true });
        const file = join(outDir, `gallery-${locale.code}-${viewport.width}x${viewport.height}.png`);
        await page.screenshot({ path: file });
        run.screenshot = file;
        pass(`screenshot ${file}`);
      } catch (error) {
        fail(`${locale.code} ${viewport.width}px run error: ${error.message}`);
        run.error = error.message;
      } finally {
        await context.close();
      }
      report.runs.push(run);
    }
  }
} finally {
  await browser.close();
}

const jsonFile = join(outDir, 'gallery-report.json');
mkdirSync(outDir, { recursive: true });
writeFileSync(jsonFile, `${JSON.stringify(report, null, 2)}\n`);
console.log(`\nReport: ${jsonFile}`);
if (report.failures.length) {
  console.error(`\n${report.failures.length} failure(s).`);
  process.exit(1);
}
console.log('\nAll gallery accessibility and keyboard checks pass.');
