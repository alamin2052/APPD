// Shared helpers for the repository scripts. Node.js only, no dependencies.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const isWindows = process.platform === 'win32';
export const npmCmd = isWindows ? 'npm.cmd' : 'npm';

export function run(command, args = [], options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? repoRoot,
    encoding: 'utf8',
    timeout: options.timeout ?? 120_000,
    env: { ...process.env, ...(options.env ?? {}) },
    stdio: options.inherit ? 'inherit' : 'pipe',
    shell: isWindows && options.shell !== false,
  });
  return {
    ok: !result.error && result.status === 0,
    status: result.status,
    stdout: (result.stdout ?? '').trim(),
    stderr: (result.stderr ?? '').trim(),
    error: result.error,
    timedOut: result.error?.code === 'ETIMEDOUT',
  };
}

export function capture(command, args = [], options = {}) {
  const result = run(command, args, options);
  return { ...result, output: `${result.stdout}\n${result.stderr}`.trim() };
}

export function readText(relativePath) {
  try {
    return fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');
  } catch {
    return null;
  }
}

export function exists(relativePath) {
  return fs.existsSync(path.join(repoRoot, relativePath));
}

export function writeText(relativePath, content) {
  const absolute = path.join(repoRoot, relativePath);
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  fs.writeFileSync(absolute, content);
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

// Loads .env / .env.local for local runs without overriding real environment values.
// Values are never printed by any script.
export function loadEnvFiles() {
  for (const file of ['.env.local', '.env']) {
    const text = readText(file);
    if (!text) continue;
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq < 1) continue;
      const key = line.slice(0, eq).trim();
      if (process.env[key] !== undefined) continue;
      let value = line.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  }
}

export function heading(text) {
  process.stdout.write(`\n${text}\n${'-'.repeat(text.length)}\n`);
}

export function fail(message) {
  process.stderr.write(`FAIL  ${message}\n`);
}

export function pass(message) {
  process.stdout.write(`PASS  ${message}\n`);
}
