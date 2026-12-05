#!/usr/bin/env node
/**
 * Secret scan for tracked files. Dependency-free so it runs before every commit
 * and in CI. Exits 1 on a likely credential.
 *
 * Run: npm run secret-scan
 * (gitleaks is the preferred tool per workplan P5; it is not installed in this
 * sandbox, so this deterministic scan is the current gate. Recorded in
 * DECISIONS.md.)
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const MAX_BYTES = 2_000_000;
const SKIP = [
  /^package-lock\.json$/,
  /^docs\/ui\/baseline\//,
  /^docs\/ui\/conformance\/.*\.png$/,
  /\.(png|jpg|jpeg|gif|webp|woff2?|ico|pdf)$/i,
  /^node_modules\//,
];

const patterns = [
  { name: 'private key block', re: /-----BEGIN (RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/ },
  { name: 'AWS access key id', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { name: 'GitHub fine-grained token', re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: 'Slack token', re: /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/ },
  { name: 'Stripe live key', re: /\bsk_live_[A-Za-z0-9]{16,}\b/ },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'JWT', re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/ },
  {
    name: 'assigned secret',
    re: /\b(api[_-]?key|secret|password|passwd|token|client[_-]?secret)\b\s*[:=]\s*["'][^"'\s]{12,}["']/i,
    allow: [/example/i, /placeholder/i, /your[_-]/i, /<[^>]+>/, /process\.env/, /\.\.\./],
  },
];

// Include untracked, non-ignored files so the scan also covers work that has
// not been committed yet (the state a commit is made from).
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean)
  .filter((file) => !SKIP.some((re) => re.test(file)));

let findings = 0;
for (const file of files) {
  let stats;
  try {
    stats = statSync(file);
  } catch {
    continue;
  }
  if (!stats.isFile() || stats.size > MAX_BYTES) continue;
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  if (text.includes('\0')) continue; // binary
  text.split('\n').forEach((line, index) => {
    for (const pattern of patterns) {
      if (!pattern.re.test(line)) continue;
      if (pattern.allow?.some((allow) => allow.test(line))) continue;
      findings += 1;
      console.error(`POSSIBLE SECRET  ${file}:${index + 1}  [${pattern.name}]`);
      console.error(`  ${line.trim().slice(0, 160)}`);
    }
  });
}

if (findings) {
  console.error(`\n${findings} possible secret(s) found. Do not commit.`);
  process.exit(1);
}
console.log(`Secret scan clean: ${files.length} tracked text files checked.`);
