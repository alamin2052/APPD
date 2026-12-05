#!/usr/bin/env node
// R1/R2: verify the owner-supplied sources by SHA-256 and byte length.
// Never writes, regenerates or "fixes" a checksum. A mismatch is a BLOCKER.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { exists, heading, pass, fail, readText, repoRoot } from './lib/run.mjs';

const CHECKSUM_FILE = 'docs/SOURCES.sha256';

// R1: files the repository must contain, whether or not they carry a checksum.
const REQUIRED_FILES = [
  'WORKPLAN.md',
  'docs/ui/approved/novacart.html',
  'docs/ui/UI_ADOPTION_DIRECTIVE.md',
  'ENV_AND_DELIVERY_CONTRACT.md',
  CHECKSUM_FILE,
];

const LINE = /^([a-f0-9]{64})\s+(\d+)\s+(.+)$/;

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

const json = process.argv.includes('--json');
const rows = [];
let mismatched = 0;
let missing = 0;

const manifest = readText(CHECKSUM_FILE);
if (manifest === null) {
  missing += 1;
  rows.push({ path: CHECKSUM_FILE, status: 'MISSING', detail: 'checksum manifest not found' });
} else {
  const lines = manifest.split(/\r?\n/);
  let declared = 0;
  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const match = LINE.exec(line.trim());
    if (!match) {
      mismatched += 1;
      rows.push({
        path: CHECKSUM_FILE,
        status: 'MALFORMED',
        detail: `unparsable line: ${line.slice(0, 120)}`,
      });
      continue;
    }
    declared += 1;
    const [, expectedHash, expectedBytes, file] = match;
    const absolute = path.join(repoRoot, file);
    if (!fs.existsSync(absolute)) {
      missing += 1;
      rows.push({
        path: file,
        status: 'MISSING',
        detail: `expected ${expectedBytes} bytes, sha256 ${expectedHash}`,
      });
      continue;
    }
    const actualBytes = fs.statSync(absolute).size;
    const actualHash = sha256(absolute);
    if (actualBytes !== Number(expectedBytes) || actualHash !== expectedHash) {
      mismatched += 1;
      rows.push({
        path: file,
        status: 'MISMATCH',
        detail: `expected ${expectedBytes} bytes / ${expectedHash}, actual ${actualBytes} bytes / ${actualHash}`,
      });
      continue;
    }
    rows.push({
      path: file,
      status: 'OK',
      detail: `${actualBytes} bytes, sha256 ${actualHash}`,
    });
  }
  if (declared === 0) {
    mismatched += 1;
    rows.push({ path: CHECKSUM_FILE, status: 'EMPTY', detail: 'no checksum lines found' });
  }
}

for (const file of REQUIRED_FILES) {
  if (rows.some((row) => row.path === file)) continue;
  rows.push({
    path: file,
    status: exists(file) ? 'UNCHECKED' : 'MISSING',
    detail: exists(file) ? 'present but not listed in the checksum manifest' : 'required file absent',
  });
  if (!exists(file)) missing += 1;
}

const ok = mismatched === 0 && missing === 0;

if (json) {
  process.stdout.write(`${JSON.stringify({ ok, mismatched, missing, rows }, null, 2)}\n`);
} else {
  heading('Source integrity (R2)');
  for (const row of rows) {
    const line = `${row.status.padEnd(9)} ${row.path}\n          ${row.detail}`;
    if (row.status === 'OK' || row.status === 'UNCHECKED') process.stdout.write(`${line}\n`);
    else fail(line);
  }
  const checked = rows.filter((row) => row.status === 'OK').length;
  if (ok) {
    pass(`${checked} source file(s) match docs/SOURCES.sha256`);
  } else {
    fail(
      `${mismatched} mismatch(es), ${missing} missing. This is a BLOCKER: report it, do not edit the checksums.`,
    );
  }
}

// Exit 2 for missing files (recoverable, logged in BLOCKERS.md) and 1 for a mismatch.
process.exit(mismatched > 0 ? 1 : missing > 0 ? 2 : 0);
