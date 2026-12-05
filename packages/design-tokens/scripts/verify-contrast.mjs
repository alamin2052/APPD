#!/usr/bin/env node
/**
 * Contrast verification for every semantic colour pair used by the UI.
 * Fails the build when a pair drops below its WCAG 2.2 AA target.
 * Text pairs need 4.5:1; focus indicators 3:1; decorative borders are not text.
 *
 * Run: npm run verify:contrast
 */
import { contrast, loadCssTokens } from './contrast.mjs';

const tokens = loadCssTokens();

const pairs = [
  ['text', 'bg', 4.5, 'body text on page'],
  ['text', 'surface-solid', 4.5, 'body text on menus'],
  ['text', 'surface-deep', 4.5, 'body text on bands'],
  ['text-muted', 'bg', 4.5, 'secondary text on page'],
  ['text-muted', 'surface-solid', 4.5, 'secondary text on menus'],
  ['on-primary', 'primary', 4.5, 'button label, corrected stop'],
  ['on-primary', 'primary-end', 4.5, 'button label, corrected gradient end'],
  ['accent-ink', 'accent', 4.5, 'tag text on cyan'],
  ['accent-ink', 'success-soft', 4.5, 'tag text on soft mint'],
  ['success', 'bg', 4.5, 'success text on page'],
  ['warning', 'bg', 4.5, 'warning text on page'],
  ['error', 'bg', 4.5, 'error text on page'],
  ['info', 'bg', 4.5, 'info text on page'],
  ['accent', 'bg', 4.5, 'accent text on page'],
  ['highlight', 'bg', 3, 'focus ring on page'],
  ['border-strong', 'bg', 1.2, 'decorative strong border (non-text, informational)'],
];

let failed = 0;
console.log('Contrast verification (WCAG 2.2 AA)\n');
for (const [fgVar, bgVar, min, label] of pairs) {
  const fg = tokens[fgVar];
  const bg = tokens[bgVar];
  if (!fg || !bg) {
    console.log(`FAIL  ${fgVar} on ${bgVar}: token missing`);
    failed += 1;
    continue;
  }
  const ratio = contrast(fg, bg);
  const ok = ratio >= min;
  if (!ok) failed += 1;
  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${ratio.toFixed(2)}:1 (min ${min})  ${fgVar} on ${bgVar} — ${label}`,
  );
}

if (failed > 0) {
  console.error(`\n${failed} contrast pair(s) below target.`);
  process.exit(1);
}
console.log(`\nAll ${pairs.length} pairs pass.`);
