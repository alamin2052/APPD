#!/usr/bin/env node
// R6: real-PostgreSQL evidence. No mocks, no in-memory database.
// Requires psql and DATABASE_URL. Proves that a conditional decrement cannot
// oversell under two concurrent transactions, and that the CHECK constraint holds.
import { spawn } from 'node:child_process';
import { heading, loadEnvFiles, pass, fail } from './lib/run.mjs';

loadEnvFiles();

const url = process.env.DATABASE_URL;
if (!url) {
  fail('DATABASE_URL is not set. This suite needs a real PostgreSQL 17+ database (R6).');
  process.exit(1);
}

const SCHEMA = 'novacart_check';

function psql(sql, options = {}) {
  return new Promise((resolve) => {
    const child = spawn(
      'psql',
      [url, '-v', 'ON_ERROR_STOP=1', '-X', '-q', '-c', sql],
      { env: { ...process.env, PGCONNECT_TIMEOUT: '10' } },
    );
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('close', (code) => resolve({ ok: code === 0, code, stdout, stderr }));
    child.on('error', (error) => resolve({ ok: false, code: -1, stdout, stderr: String(error.message) }));
  });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function updatedRows(result) {
  const match = /UPDATE (\d+)/.exec(result.stdout);
  return match ? Number(match[1]) : 0;
}

heading('Real PostgreSQL suite (R6)');

const version = await psql('show server_version');
if (!version.ok) {
  fail(`cannot query PostgreSQL: ${(version.stderr || version.stdout).split('\n')[0]}`);
  process.exit(1);
}
const serverVersion = version.stdout.trim();
if (Number.parseInt(serverVersion, 10) < 17) {
  fail(`PostgreSQL ${serverVersion} is older than 17`);
  process.exit(1);
}
pass(`PostgreSQL ${serverVersion} reachable`);

const setup = await psql(`
  DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE;
  CREATE SCHEMA ${SCHEMA};
  CREATE TABLE ${SCHEMA}.inventory (
    sku text PRIMARY KEY,
    qty integer NOT NULL CHECK (qty >= 0)
  );
  INSERT INTO ${SCHEMA}.inventory (sku, qty) VALUES ('TEST-1', 1);
`);
if (!setup.ok) {
  fail(`setup failed: ${setup.stderr.split('\n')[0]}`);
  process.exit(1);
}
pass('isolated schema and CHECK constraint created');

// Two concurrent conditional decrements against a single unit of stock.
// The first holds the row lock inside a transaction; the second must wait and
// then re-evaluate "qty >= 1", matching zero rows. Exactly one may succeed.
const slow = psql(`
  BEGIN;
  UPDATE ${SCHEMA}.inventory SET qty = qty - 1 WHERE sku = 'TEST-1' AND qty >= 1;
  SELECT pg_sleep(1.0);
  COMMIT;
`);
await sleep(200);
const fast = psql(`
  BEGIN;
  UPDATE ${SCHEMA}.inventory SET qty = qty - 1 WHERE sku = 'TEST-1' AND qty >= 1;
  COMMIT;
`);

const [first, second] = await Promise.all([slow, fast]);
if (!first.ok || !second.ok) {
  fail(`concurrent update failed: ${(first.stderr || second.stderr).split('\n')[0]}`);
  process.exit(1);
}
const successes = updatedRows(first) + updatedRows(second);
const finalQty = await psql(`SELECT qty FROM ${SCHEMA}.inventory WHERE sku = 'TEST-1'`);
const remaining = Number((finalQty.stdout.match(/-?\d+/g) ?? ['NaN']).pop());

let failures = 0;
if (successes !== 1) {
  fail(`expected exactly 1 successful decrement, got ${successes} (oversell)`);
  failures += 1;
} else {
  pass('exactly one of two concurrent decrements committed');
}
if (remaining !== 0) {
  fail(`expected final qty 0, got ${remaining}`);
  failures += 1;
} else {
  pass('final quantity is 0 — no oversell');
}

const negative = await psql(`UPDATE ${SCHEMA}.inventory SET qty = -1 WHERE sku = 'TEST-1'`);
if (negative.ok) {
  fail('CHECK constraint accepted a negative quantity');
  failures += 1;
} else if (/check constraint/i.test(negative.stderr)) {
  pass('CHECK constraint rejects negative stock');
} else {
  fail(`negative update failed for an unexpected reason: ${negative.stderr.split('\n')[0]}`);
  failures += 1;
}

await psql(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);

if (failures > 0) {
  fail(`${failures} real-database check(s) failed`);
  process.exit(1);
}
pass('real-database suite complete');
