#!/usr/bin/env node
/**
 * No raw hex colours in app or component code. Values belong in
 * packages/design-tokens/src/tokens.css (and tokens.ts), the print stylesheet
 * and the email templates, which are exempt.
 *
 * Run: npm run verify:tokens
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

const scan = [
  'apps/storefront/app',
  'apps/storefront/components',
  'packages/ui/src',
];

const exempt = [/packages\/design-tokens\/src\/tokens\.(css|ts)$/, /packages\/design-tokens\/src\/print\.css$/];

function walk(dir) {
  let out = [];
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry);
    const stats = statSync(full);
    if (stats.isDirectory()) out = out.concat(walk(full));
    else if (/\.(ts|tsx|css|js|jsx)$/.test(entry)) out.push(full);
  }
  return out;
}

const offenders = [];
for (const target of scan) {
  for (const file of walk(join(root, target))) {
    const rel = relative(root, file).replaceAll('\\', '/');
    if (exempt.some((pattern) => pattern.test(rel))) continue;
    const source = readFileSync(file, 'utf8');
    const lines = source.split('\n');
    lines.forEach((line, index) => {
      if (/#[0-9a-fA-F]{3,8}\b/.test(line)) {
        offenders.push(`${rel}:${index + 1}  ${line.trim()}`);
      }
    });
  }
}

if (offenders.length) {
  console.error(`Raw hex colours found (${offenders.length}):`);
  for (const line of offenders) console.error(`  ${line}`);
  console.error('\nUse a semantic token from @novacart/design-tokens instead.');
  process.exit(1);
}
console.log('No raw hex colours outside the token sources.');
