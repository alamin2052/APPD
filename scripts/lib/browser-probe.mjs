// Launches Playwright Chromium and renders a page. Prints one JSON line.
// Used by scripts/doctor.mjs for the CAP_BROWSER capability flag.
import { chromium } from 'playwright';

try {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const version = browser.version();
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await page.setContent('<main><h1 id="probe">doctor</h1></main>');
  const text = await page.textContent('#probe');
  const fontFamily = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  await browser.close();
  process.stdout.write(
    `${JSON.stringify({ ok: text === 'doctor', version, fontFamily })}\n`,
  );
  process.exit(text === 'doctor' ? 0 : 1);
} catch (error) {
  process.stdout.write(`${JSON.stringify({ ok: false, error: String(error?.message ?? error) })}\n`);
  process.exit(1);
}
